from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models import db, User, StudentProfile, StartupProfile, StartupProject, Application, SkillScore, StudentProject, Rating, ProjectLike, Notification, VerificationRequest
from services import mock_score_resume
from utils.decorators import verified_startup_required, role_required
import datetime
import requests
import re
import base64

main_bp = Blueprint('main', __name__)

@main_bp.route('/profile/resume', methods=['POST'])
@jwt_required()
def upload_resume():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'STUDENT':
        return jsonify({"msg": "Only students can upload a resume"}), 403
        
    data = request.get_json()
    resume_text = data.get('resume_text', 'Mock resume text')
    
    student_profile = StudentProfile.query.filter_by(user_id=current_user['id']).first()
    
    # AI Scoring
    scores = mock_score_resume(resume_text)
    
    # Calculate avg to see if rejected (<20)
    avg_score = sum(scores.values()) / len(scores) if scores else 0
    if avg_score < 20:
        return jsonify({"msg": "Resume rejected: score below threshold (20)", "feedback": "Consider expanding your skills and experience section."}), 400

    # Archive old scores and insert new ones
    current_version = 1
    existing_scores = SkillScore.query.filter_by(student_id=current_user['id'], is_active=True).all()
    if existing_scores:
        current_version = existing_scores[0].resume_version + 1
        for es in existing_scores:
            es.is_active = False

    new_scores_list = []
    for domain, score in scores.items():
        sk = SkillScore(student_id=current_user['id'], domain=domain, score=score, resume_version=current_version)
        db.session.add(sk)
        new_scores_list.append({"domain": domain, "score": score})
        
    student_profile.resume_url = f"mock_url_v{current_version}.pdf"
    
    # Recalculate completeness
    student_profile.completeness_score = min(100, student_profile.completeness_score + 30) # 30 for resume
    db.session.commit()
    
    return jsonify({"msg": "Resume accepted and scored", "scores": new_scores_list}), 200



@main_bp.route('/projects/<int:project_id>/apply', methods=['POST'])
@jwt_required()
def apply_project(project_id):
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'STUDENT':
        return jsonify({"msg": "Only students can apply"}), 403
        
    project = StartupProject.query.get_or_404(project_id)
    student_profile = StudentProfile.query.filter_by(user_id=current_user['id']).first()
    
    if not student_profile.resume_url:
        return jsonify({"msg": "Must upload a resume before applying"}), 403
        
    # Check active applications count limit (max 3-5, let's enforce 5)
    active_apps = Application.query.filter(
        Application.student_id == current_user['id'],
        Application.status.in_(['PENDING', 'ACCEPTED'])
    ).count()
    
    if active_apps >= 5:
        return jsonify({"msg": "Max concurrent applications limit reached (5)"}), 403

    # Check skill score threshold
    top_score_obj = SkillScore.query.filter_by(student_id=current_user['id'], is_active=True).order_by(SkillScore.score.desc()).first()
    top_score = top_score_obj.score if top_score_obj else 0
    
    if top_score < project.min_skill_score:
        return jsonify({"msg": f"Skill score ({top_score}) below project requirement ({project.min_skill_score})"}), 403
        
    # Check for duplicates
    existing_app = Application.query.filter_by(student_id=current_user['id'], project_id=project_id).first()
    if existing_app:
        return jsonify({"msg": "You have already applied to this project"}), 409
        
    app = Application(student_id=current_user['id'], project_id=project_id)
    db.session.add(app)
    db.session.commit()
    
    return jsonify({"msg": "Application submitted successfully", "application_id": app.id}), 201



@main_bp.route('/rating', methods=['POST'])
@jwt_required()
def submit_rating():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    data = request.get_json()
    
    reviewee_id = data.get('reviewee_id')
    target_type = data.get('target_type') # 'STUDENT', 'STUDENT_PROJECT'
    target_id = data.get('target_id')
    feedback = data.get('feedback')
    
    if target_type == 'STUDENT_PROJECT' and current_user['role'] == 'STUDENT':
        return jsonify({"msg": "Only startups can formally review projects."}), 403
        
    # Gatekeeper: Unverified startups cannot rate
    if current_user['role'] == 'STARTUP':
        user = User.query.get(current_user['id'])
        if not user.is_verified:
            return jsonify({
                "success": False,
                "error": "Your startup account is pending admin verification. You cannot perform this action until your account is approved.",
                "code": "STARTUP_NOT_VERIFIED"
            }), 403
        
    tech = data.get('score_technical', 5)
    creat = data.get('score_creativity', 5)
    pres = data.get('score_presentation', 5)
    
    if current_user['role'] == 'STARTUP' and target_type in ['STUDENT', 'STUDENT_PROJECT']:
        overall = (tech + creat + pres) // 3
    else:
        # Students rating peer projects also use the 3-score system from RatingModal
        if target_type == 'STUDENT_PROJECT':
            overall = (tech + creat + pres) // 3
        else:
            overall = data.get('score_overall', 5)
            
    existing_rating = Rating.query.filter_by(reviewer_id=current_user['id'], target_type=target_type, target_id=target_id).first()
    
    if existing_rating:
        existing_rating.score_technical = tech
        existing_rating.score_creativity = creat
        existing_rating.score_presentation = pres
        existing_rating.score_overall = overall
        existing_rating.feedback = feedback
    else:
        rating = Rating(reviewer_id=current_user['id'], reviewee_id=reviewee_id, target_type=target_type, target_id=target_id,
                        score_technical=tech, score_creativity=creat, score_presentation=pres, score_overall=overall, feedback=feedback)
        db.session.add(rating)
        
    db.session.commit()
    
    # Recalculate reputation for Student
    if target_type == 'STUDENT':
        student_profile = StudentProfile.query.filter_by(user_id=reviewee_id).first()
        if student_profile:
            # Rebalance with weighted ratios: Startup reviews = High Value (5.0), Student peers = Low rating power (0.5)
            all_ratings = Rating.query.filter_by(reviewee_id=reviewee_id, target_type='STUDENT').all()
            total_weight = 0.0
            weighted_sum = 0.0
            for r in all_ratings:
                reviewer = User.query.get(r.reviewer_id)
                weight = 5.0 if reviewer.role == 'STARTUP' else 0.5
                weighted_sum += r.score_overall * weight
                total_weight += weight
            if total_weight > 0:
                student_profile.reputation_score = round(weighted_sum / total_weight, 2)
                db.session.commit()
                
    return jsonify({"msg": "Rating submitted successfully"}), 201


@main_bp.route('/user/me', methods=['GET'])
@jwt_required()
def get_me():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    user = User.query.get(current_user['id'])
    
    base_data = {
        "id": user.id,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "isVerified": user.is_verified
    }
    
    if user.role == 'STUDENT':
        profile = StudentProfile.query.filter_by(user_id=user.id).first()
        base_data.update({
            "name": user.name or user.email.split('@')[0].replace('.', ' ').title(),
            "gradYear": profile.grad_year if profile else None,
            "visibility": profile.visibility_mode if profile else "PUBLIC",
            "completeness": profile.completeness_score if profile else 0,
            "reputation": profile.reputation_score if profile else 0.0,
            "bio": profile.bio if profile else "",
            "interests": profile.interests.split(',') if profile and profile.interests else []
        })
        
        scores = SkillScore.query.filter_by(student_id=user.id, is_active=True).order_by(SkillScore.score.desc()).all()
        if scores:
            base_data["topDomain"] = scores[0].domain
            base_data["topScore"] = scores[0].score
            base_data["skillScores"] = [{"domain": s.domain, "score": s.score} for s in scores]
        else:
            base_data["topDomain"] = "N/A"
            base_data["topScore"] = 0
            base_data["skillScores"] = []
            
    elif user.role == 'STARTUP':
        profile = StartupProfile.query.filter_by(user_id=user.id).first()
        base_data.update({
            "name": profile.company_name if profile else "Startup",
            "tier": profile.tier if profile else "EARLY",
            "foundedYear": profile.founded_year if profile else None,
            "teamSize": profile.team_size if profile else 1,
            "domain": profile.domain if profile else "",
            "verificationStatus": profile.verification_status if profile else 'UNVERIFIED',
            "tierLimit": 2 if profile and profile.tier == 'EARLY' else 5,
            "activeProjectsCount": StartupProject.query.filter_by(startup_id=user.id, is_active=True).count() if user.role == 'STARTUP' else 0,
            "reputation": 5.0
        })
        
    elif user.role == 'ADMIN':
         base_data.update({"name": "System Admin"})
         
    return jsonify(base_data), 200

@main_bp.route('/user/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    data = request.get_json()
    
    if current_user['role'] == 'STUDENT':
        profile = StudentProfile.query.filter_by(user_id=current_user['id']).first()
        user = User.query.get(current_user['id'])
        if not profile:
            return jsonify({"msg": "Profile not found"}), 404
            
        if 'name' in data:
            user.name = data['name']
        if 'phone' in data:
            user.phone = data['phone']
        if 'gradYear' in data:
            profile.grad_year = data['gradYear']
        if 'interests' in data:
            profile.interests = ','.join(data['interests']) if isinstance(data['interests'], list) else data['interests']
            
        db.session.commit()
        return jsonify({"msg": "Profile updated successfully"}), 200
    
    if current_user['role'] == 'STARTUP':
        profile = StartupProfile.query.filter_by(user_id=current_user['id']).first()
        user = User.query.get(current_user['id'])
        if not profile:
            return jsonify({"msg": "Profile not found"}), 404
            
        if 'name' in data:
            user.name = data['name']
        if 'companyName' in data:
            profile.company_name = data['companyName']
        if 'foundedYear' in data:
            profile.founded_year = data['foundedYear']
        if 'teamSize' in data:
            profile.team_size = data['teamSize']
        if 'domain' in data:
            profile.domain = data['domain']
            
        db.session.commit()
        return jsonify({"msg": "Startup Profile updated successfully"}), 200
        
    return jsonify({"msg": "Profile update not supported for this role yet"}), 400

@main_bp.route('/user/verify-startup', methods=['POST'])
@jwt_required()
def verify_startup():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'STARTUP':
        return jsonify({"msg": "Only Startups can perform this action"}), 403
        
    user = User.query.get(current_user['id'])
    if user.is_verified:
        return jsonify({"msg": "Account is already verified"}), 400
        
    startup_profile = StartupProfile.query.filter_by(user_id=user.id).first()
    if startup_profile:
        startup_profile.verification_status = 'PENDING'
    db.session.commit()
    
    return jsonify({"msg": "Verification request submitted successfully"}), 200



# ============================
# Notifications
# ============================

@main_bp.route('/notifications', methods=['GET'])
@jwt_required()
def get_notifications():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    user_id = current_user['id']
    role = current_user['role']
    
    if role == 'ADMIN':
        # Admin sees admin-targeted notifications (user_id=0) and their own
        notifs = Notification.query.filter(
            (Notification.user_id == 0) | (Notification.user_id == user_id)
        ).order_by(Notification.created_at.desc()).all()
    else:
        notifs = Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()
    
    payload = []
    for n in notifs:
        payload.append({
            "id": n.id,
            "type": n.type,
            "message": n.message,
            "read": n.is_read,
            "timestamp": n.created_at.strftime('%b %d, %Y %H:%M') if n.created_at else ""
        })
    
    return jsonify(payload), 200


# ============================
# Admin Endpoints
# ============================

@main_bp.route('/admin/pending-startups', methods=['GET'])
@jwt_required()
def get_pending_startups():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'ADMIN':
        return jsonify({"msg": "Unauthorized"}), 403
        
    # Query startups with PENDING verification status
    pending_profiles = StartupProfile.query.filter_by(verification_status='PENDING').all()
    payload = []
    for p in pending_profiles:
        user = User.query.get(p.user_id)
        ver_req = VerificationRequest.query.filter_by(startup_user_id=p.user_id).first()
        payload.append({
            "userId": user.id,
            "email": user.email,
            "companyName": p.company_name,
            "domain": p.domain or "Not specified",
            "tier": p.tier or "Pending Assignment",
            "teamSize": p.team_size,
            "foundedYear": p.founded_year,
            "registrationDate": user.created_at.strftime('%b %d, %Y') if user.created_at else "",
            "documentUrl": ver_req.document_url if ver_req else None,
            "additionalContext": ver_req.additional_context if ver_req else None
        })
    return jsonify(payload), 200

@main_bp.route('/admin/resolve-verification/<int:user_id>', methods=['POST'])
@jwt_required()
def resolve_verification(user_id):
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'ADMIN':
        return jsonify({"msg": "Unauthorized"}), 403
        
    data = request.get_json()
    action = data.get('action') # 'APPROVE' or 'REJECT'
    
    user = User.query.get(user_id)
    startup_profile = StartupProfile.query.filter_by(user_id=user_id).first()
    
    if not user or not startup_profile:
        return jsonify({"msg": "User or Startup not found"}), 404
        
    if action == 'APPROVE':
        user.is_verified = True
        startup_profile.verification_status = 'VERIFIED'
        # Auto-assign tier based on team size
        if startup_profile.team_size <= 15:
            startup_profile.tier = 'EARLY'
        else:
            startup_profile.tier = 'GROWTH'
        
        # Update verification request
        ver_req = VerificationRequest.query.filter_by(startup_user_id=user_id).first()
        if ver_req:
            ver_req.status = 'APPROVED'
            ver_req.updated_at = datetime.datetime.utcnow()
        
        # Send in-app notification to the startup
        startup_notif = Notification(
            user_id=user_id,
            type='verification_approved',
            message="Your account has been verified. You can now access all platform features."
        )
        db.session.add(startup_notif)
        
    elif action == 'REJECT':
        rejection_reason = data.get('rejection_reason', '')
        if len(rejection_reason) < 10:
            return jsonify({"msg": "Rejection reason must be at least 10 characters"}), 400
        
        user.is_verified = False
        startup_profile.verification_status = 'REJECTED'
        
        # Update verification request
        ver_req = VerificationRequest.query.filter_by(startup_user_id=user_id).first()
        if ver_req:
            ver_req.status = 'REJECTED'
            ver_req.rejection_reason = rejection_reason
            ver_req.updated_at = datetime.datetime.utcnow()
        
        # Send in-app notification to the startup
        startup_notif = Notification(
            user_id=user_id,
            type='verification_rejected',
            message=f"Your verification was not approved. {rejection_reason}"
        )
        db.session.add(startup_notif)
    else:
        return jsonify({"msg": "Invalid action"}), 400
        
    db.session.commit()
    return jsonify({"msg": f"Startup {action}D successfully"}), 200

@main_bp.route('/admin/students', methods=['GET'])
@jwt_required()
def get_all_students():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'ADMIN':
        return jsonify({"msg": "Unauthorized"}), 403
        
    students = StudentProfile.query.all()
    payload = []
    for s in students:
        user = User.query.get(s.user_id)
        # Get top score
        top_score_obj = SkillScore.query.filter_by(student_id=user.id, is_active=True).order_by(SkillScore.score.desc()).first()
        payload.append({
            "userId": user.id,
            "email": user.email,
            "name": user.email.split('@')[0].replace('.', ' ').title(),
            "gradYear": s.grad_year,
            "completeness": s.completeness_score,
            "reputation": s.reputation_score,
            "topDomain": top_score_obj.domain if top_score_obj else "N/A",
            "topScore": top_score_obj.score if top_score_obj else 0,
            "registrationDate": user.created_at.strftime('%b %d, %Y') if user.created_at else ""
        })
    return jsonify(payload), 200

@main_bp.route('/admin/startups', methods=['GET'])
@jwt_required()
def get_all_startups():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'ADMIN':
        return jsonify({"msg": "Unauthorized"}), 403
        
    startups = StartupProfile.query.all()
    payload = []
    for s in startups:
        user = User.query.get(s.user_id)
        payload.append({
            "userId": user.id,
            "email": user.email,
            "companyName": s.company_name,
            "domain": s.domain,
            "tier": s.tier,
            "verificationStatus": s.verification_status,
            "teamSize": s.team_size,
            "registrationDate": user.created_at.strftime('%b %d, %Y') if user.created_at else ""
        })
    return jsonify(payload), 200


# ============================
# Projects & Applications
# ============================

@main_bp.route('/projects', methods=['GET'])
@jwt_required()
def list_projects():
    projects = StartupProject.query.filter_by(is_active=True).all()
    payload = []
    for p in projects:
        startup = User.query.get(p.startup_id)
        startup_profile = StartupProfile.query.filter_by(user_id=startup.id).first()
        
        payload.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "startup": startup_profile.company_name if startup_profile else "Unknown",
            "tier": startup_profile.tier if startup_profile else "EARLY",
            "domain": p.required_domains.split(',')[0] if p.required_domains else "General",
            "minScore": p.min_skill_score
        })
    return jsonify(payload), 200

@main_bp.route('/student-projects', methods=['POST'])
@jwt_required()
def create_student_project():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'STUDENT':
        return jsonify({"msg": "Only students can post portfolio projects"}), 403
        
    data = request.get_json()
    title = data.get('title')
    description = data.get('description')
    tech_stack = data.get('tech_stack', '')
    link = data.get('link')
    
    project = StudentProject(student_id=current_user['id'], title=title, description=description,
                             tech_stack=tech_stack, link=link)
    db.session.add(project)
    db.session.commit()
    
    return jsonify({"msg": "Student project published", "project_id": project.id}), 201


@main_bp.route('/student-projects', methods=['GET'])
@jwt_required()
def list_student_projects():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    
    # Block unverified startups from browsing student projects
    if current_user['role'] == 'STARTUP':
        user = User.query.get(current_user['id'])
        if not user.is_verified:
            return jsonify({
                "success": False,
                "error": "Your startup account is pending admin verification. You cannot perform this action until your account is approved.",
                "code": "STARTUP_NOT_VERIFIED"
            }), 403
    
    # Accessible by STARTUPs (and other students for peer review)
    projects = StudentProject.query.all()
    payload = []
    for p in projects:
        student = User.query.get(p.student_id)
        score_obj = SkillScore.query.filter_by(student_id=student.id, is_active=True).order_by(SkillScore.score.desc()).first()
        
        project_ratings = Rating.query.filter_by(target_id=p.id, target_type='STUDENT_PROJECT').all()
        startup_comments = []
        startup_review_count = 0
        total_weight = 0.0
        weighted_sum = 0.0
        
        for r in project_ratings:
             reviewer = User.query.get(r.reviewer_id)
             weight = 5.0 if reviewer and reviewer.role == 'STARTUP' else 0.5
             weighted_sum += (r.score_overall or 0) * weight
             total_weight += weight
             
             if reviewer and reviewer.role == 'STARTUP':
                 startup_review_count += 1
                 if r.feedback:
                     startup_profile = StartupProfile.query.filter_by(user_id=reviewer.id).first()
                     cname = startup_profile.company_name if startup_profile else "A Startup"
                     startup_comments.append({"startup": cname, "comment": r.feedback})
                     
        avg_rating = round(weighted_sum / total_weight, 1) if total_weight > 0 else None
                     
        like_count = ProjectLike.query.filter_by(project_id=p.id).count()
        is_liked_by_me = ProjectLike.query.filter_by(project_id=p.id, user_id=current_user['id']).first() is not None
                     
        payload.append({
            "id": p.id,
            "studentId": p.student_id,
            "studentName": student.name or (student.email.split('@')[0].replace('.', ' ').title()),
            "studentEmail": student.email,
            "title": p.title,
            "description": p.description,
            "techStack": p.tech_stack.split(',') if p.tech_stack else [],
            # Link is now PROTECTED and never reaches the frontend in lists
            "githubUrl": None,
            "demoUrl": None,
            "domain": score_obj.domain if score_obj else "General",
            "startupReviewCount": startup_review_count,
            "startupComments": startup_comments,
            "avgRating": avg_rating,
            "likeCount": like_count,
            "isLikedByMe": is_liked_by_me
        })
    return jsonify(payload), 200

@main_bp.route('/student-projects/<int:project_id>/like', methods=['POST'])
@jwt_required()
def toggle_like_project(project_id):
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'STUDENT':
        return jsonify({"msg": "Only Students can like student projects"}), 403
        
    project = StudentProject.query.get(project_id)
    if not project:
        return jsonify({"msg": "Project not found"}), 404
        
    if project.student_id == current_user['id']:
        return jsonify({"msg": "You cannot like your own project"}), 400
        
    existing_like = ProjectLike.query.filter_by(user_id=current_user['id'], project_id=project_id).first()
    if existing_like:
        db.session.delete(existing_like)
        db.session.commit()
        return jsonify({"msg": "Project unliked", "isLikedByMe": False}), 200
    else:
        new_like = ProjectLike(user_id=current_user['id'], project_id=project_id)
        db.session.add(new_like)
        db.session.commit()
        return jsonify({"msg": "Project liked", "isLikedByMe": True}), 201

@main_bp.route('/student-projects/me', methods=['GET'])
@jwt_required()
def list_my_student_projects():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if current_user['role'] != 'STUDENT':
        return jsonify({"msg": "Only students have personal projects"}), 403
        
    projects = StudentProject.query.filter_by(student_id=current_user['id']).all()
    payload = []
    for p in projects:
        payload.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "techStack": p.tech_stack.split(',') if p.tech_stack else [],
            # Link is now PROTECTED and never reaches the frontend in lists
            "githubUrl": None,
            "demoUrl": None,
            "domain": "Personal"
        })
    return jsonify(payload), 200


@main_bp.route('/applications', methods=['GET'])
@jwt_required()
def list_applications():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    user_id = current_user['id']
    role = current_user['role']
    
    payload = []
    
    if role == 'STARTUP':
        # Block unverified startups from viewing applications
        user = User.query.get(user_id)
        if not user.is_verified:
            return jsonify({
                "success": False,
                "error": "Your startup account is pending admin verification. You cannot perform this action until your account is approved.",
                "code": "STARTUP_NOT_VERIFIED"
            }), 403
        
        projects = StartupProject.query.filter_by(startup_id=user_id).all()
        project_ids = [p.id for p in projects]
        apps = Application.query.filter(Application.project_id.in_(project_ids)).all()
        
        for a in apps:
            student = User.query.get(a.student_id)
            profile = StudentProfile.query.filter_by(user_id=student.id).first()
            score_obj = SkillScore.query.filter_by(student_id=student.id, is_active=True).order_by(SkillScore.score.desc()).first()
            
            data = {
                "id": a.id,
                "studentId": student.id,
                "studentName": student.name or (student.email.split('@')[0].replace('.', ' ').title()),
                "topDomain": score_obj.domain if score_obj else "N/A",
                "topScore": score_obj.score if score_obj else 0,
                "completeness": profile.completeness_score if profile else 0,
                "date": a.applied_at.strftime('%b %d, %Y'),
                "status": a.status
            }
            
            # Contact info stays restricted until accepted
            if a.status == 'ACCEPTED':
                data["studentEmail"] = student.email
                data["studentPhone"] = student.phone
                
            # Fetch student projects
            from models import StudentProject
            projects = StudentProject.query.filter_by(student_id=student.id).all()
            data["projects"] = [{
                "id": p.id,
                "title": p.title,
                "description": p.description,
                "techStack": p.tech_stack.split(',') if p.tech_stack else []
            } for p in projects]
                
            payload.append(data)
    elif role == 'STUDENT':
        apps = Application.query.filter_by(student_id=user_id).all()
        for a in apps:
            project = StartupProject.query.get(a.project_id)
            startup = StartupProfile.query.filter_by(user_id=project.startup_id).first()
            payload.append({
               "id": a.id,
               "projectTitle": project.title,
               "startupName": startup.company_name if startup else "Unknown",
               "status": a.status,
               "date": a.applied_at.strftime('%b %d, %Y'),
               "rejectionReason": a.rejection_reason,
               "rejectionDetails": a.rejection_details,
               "viewedByStartup": a.viewed_by_startup
            })
            
            
    return jsonify(payload), 200

@main_bp.route('/applications/<int:app_id>/<action>', methods=['POST'])
@jwt_required()
def process_application(app_id, action):
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    app = Application.query.get_or_404(app_id)
    project = StartupProject.query.get_or_404(app.project_id)
    
    if action == 'withdraw':
        if current_user['role'] != 'STUDENT' or app.student_id != current_user['id']:
            return jsonify({"msg": "Unauthorized to withdraw this application"}), 403
        if app.status not in ['PENDING']:
            return jsonify({"msg": "Can only withdraw pending applications"}), 400
        # Block withdrawal if viewed by startup
        if app.viewed_by_startup:
            return jsonify({"msg": "Cannot withdraw application that is under review by the startup"}), 400
        app.status = 'WITHDRAWN'
    else:
        if current_user['role'] != 'STARTUP' or project.startup_id != current_user['id']:
            return jsonify({"msg": "Unauthorized to modify this application"}), 403
        
        # Block unverified startups from accepting/rejecting
        user = User.query.get(current_user['id'])
        if not user.is_verified:
            return jsonify({
                "success": False,
                "error": "Your startup account is pending admin verification. You cannot perform this action until your account is approved.",
                "code": "STARTUP_NOT_VERIFIED"
            }), 403
            
        if action == 'accept':
            app.status = 'ACCEPTED'
        elif action == 'reject':
            app.status = 'REJECTED'
            data = request.get_json() or {}
            app.rejection_reason = data.get('reason', 'CANDIDATE_MISMATCH')
            app.rejection_details = data.get('details', '')
        else:
            return jsonify({"msg": "Invalid action"}), 400
        
        db.session.commit()

        # Build return payload for acceptance (or refresh info)
        student = User.query.get(app.student_id)
        profile = StudentProfile.query.filter_by(user_id=student.id).first()
        score_obj = SkillScore.query.filter_by(student_id=student.id, is_active=True).order_by(SkillScore.score.desc()).first()
        
        result = {
            "id": app.id,
            "status": app.status,
            "studentEmail": student.email if app.status == 'ACCEPTED' else None,
            "studentPhone": student.phone if app.status == 'ACCEPTED' else None
        }
        
        if app.status == 'ACCEPTED':
            from models import StudentProject
            projects = StudentProject.query.filter_by(student_id=student.id).all()
            result["projects"] = [{
                "id": p.id,
                "title": p.title,
                "description": p.description,
                "techStack": p.tech_stack.split(',') if p.tech_stack else []
            } for p in projects]

        return jsonify({"msg": f"Application {action}ed successfully", "application": result}), 200

@main_bp.route('/student/projects/<int:project_id>/github-preview', methods=['GET'])
@jwt_required()
def get_github_preview(project_id):
    current_user_id = int(get_jwt_identity())
    user_claims = get_jwt()
    current_user_role = user_claims.get('role')

    project = StudentProject.query.get_or_404(project_id)
    
    # Permission Logic:
    # 1. Project Owner is allowed.
    # 2. Verified Startup is allowed.
    is_owner = project.student_id == current_user_id
    
    is_verified_startup = False
    if current_user_role == 'STARTUP':
        u = User.query.get(current_user_id)
        if u and u.is_verified:
            is_verified_startup = True
            
    if not (is_owner or is_verified_startup):
        return jsonify({"msg": "Unauthorized. Only project owners and verified startups can preview GitHub metadata."}), 403

    if not project.link or 'github.com' not in project.link:
        return jsonify({"msg": "Valid GitHub link not found for this project"}), 404

    # Extract owner and repo from URL
    # Format: https://github.com/owner/repo
    match = re.search(r'github\.com/([^/]+)/([^/]+)', project.link)
    if not match:
        return jsonify({"msg": "Could not parse GitHub repository from stored link"}), 400
    
    owner, repo = match.groups()
    repo = repo.replace('.git', '') # Clean .git suffix if present

    try:
        # 1. Fetch Repository Metadata
        repo_url = f"https://api.github.com/repos/{owner}/{repo}"
        headers = {"Accept": "application/vnd.github.v3+json"}
        # Optional: headers["Authorization"] = f"token {os.getenv('GITHUB_TOKEN')}"
        
        repo_resp = requests.get(repo_url, headers=headers, timeout=5)
        if repo_resp.status_code != 200:
            return jsonify({"msg": "Failed to fetch repository data from GitHub", "status": repo_resp.status_code}), repo_resp.status_code
        
        repo_data = repo_resp.json()

        # 2. Fetch README
        readme_url = f"https://api.github.com/repos/{owner}/{repo}/readme"
        readme_resp = requests.get(readme_url, headers=headers, timeout=5)
        readme_preview = "README not available."
        
        if readme_resp.status_code == 200:
            readme_data = readme_resp.json()
            # GitHub returns README as base64 encoded string
            content_b64 = readme_data.get('content', '')
            if content_b64:
                try:
                    content_bytes = base64.b64decode(content_b64)
                    full_readme = content_bytes.decode('utf-8', errors='ignore')
                    # Snip first 500 characters
                    readme_preview = full_readme[:500] + ("..." if len(full_readme) > 500 else "")
                except Exception:
                    readme_preview = "Error decoding README."

        return jsonify({
            "name": repo_data.get('name'),
            "description": repo_data.get('description'),
            "language": repo_data.get('language'),
            "stars": repo_data.get('stargazers_count'),
            "updated_at": repo_data.get('updated_at'),
            "readme_preview": readme_preview
        }), 200

    except requests.exceptions.RequestException as e:
        return jsonify({"msg": "Error communicating with GitHub API", "details": str(e)}), 502
