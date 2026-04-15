from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from models import db, User, StartupProfile, StartupProject, VerificationRequest, Notification
from utils.decorators import verified_startup_required
import datetime

startup_bp = Blueprint('startup', __name__)

@startup_bp.route('/projects', methods=['POST'])
@jwt_required()
@verified_startup_required
def create_project():
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    startup_profile = StartupProfile.query.filter_by(user_id=current_user['id']).first()
        
    # Check Tier limits
    active_projects = StartupProject.query.filter_by(startup_id=current_user['id'], is_active=True).count()
    limit_map = {'EARLY': 2, 'GROWTH': 5}
    max_limit = limit_map.get(startup_profile.tier, 2) # Default to 2 for safety
    
    if active_projects >= max_limit:
        return jsonify({"msg": f"Tier limit reached ({max_limit} active projects max)"}), 403

    data = request.get_json()
    title = data.get('title')
    description = data.get('description')
    required_domains = data.get('required_domains')
    min_skill_score = data.get('min_skill_score', 20)
    
    project = StartupProject(startup_id=current_user['id'], title=title, description=description, 
                             required_domains=required_domains, min_skill_score=min_skill_score)
    db.session.add(project)
    db.session.commit()
    
    return jsonify({"msg": "Project created successfully", "project_id": project.id}), 201

@startup_bp.route('/verification-request', methods=['POST'])
@jwt_required()
def resubmit_verification():
    """
    Allows a REJECTED startup to resubmit verification documents.
    """
    current_user = {'id': int(get_jwt_identity()), **get_jwt()}
    if get_jwt().get('role') != 'STARTUP':
        return jsonify({"msg": "Only startups can submit verification requests"}), 403
    
    startup_profile = StartupProfile.query.filter_by(user_id=current_user['id']).first()
    if not startup_profile:
        return jsonify({"msg": "Startup profile not found"}), 404
    
    if startup_profile.verification_status != 'REJECTED':
        return jsonify({"msg": "Resubmission is only available for rejected verification requests"}), 400
    
    additional_context = ''
    document_url = None
    
    if request.content_type and 'multipart/form-data' in request.content_type:
        additional_context = request.form.get('additional_context', '')
        file = request.files.get('verification_document')
        if file:
            document_url = f"resubmit_{current_user['id']}_{file.filename}"
    else:
        data = request.get_json() or {}
        additional_context = data.get('additional_context', '')
        document_url = data.get('document_url', f"resubmit_doc_{current_user['id']}.pdf")
    
    ver_req = VerificationRequest.query.filter_by(startup_user_id=current_user['id']).first()
    if ver_req:
        ver_req.status = 'PENDING'
        ver_req.additional_context = additional_context
        if document_url:
            ver_req.document_url = document_url
        ver_req.rejection_reason = None
        ver_req.updated_at = datetime.datetime.utcnow()
    else:
        ver_req = VerificationRequest(
            startup_user_id=current_user['id'],
            status='PENDING',
            document_url=document_url,
            additional_context=additional_context
        )
        db.session.add(ver_req)
    
    startup_profile.verification_status = 'PENDING'
    
    admin_notif = Notification(
        user_id=0,
        type='verification_request',
        message=f"Verification documents resubmitted by: {startup_profile.company_name}"
    )
    db.session.add(admin_notif)
    db.session.commit()
    
    return jsonify({"msg": "Documents resubmitted. The admin team will review your submission shortly."}), 200
    
@startup_bp.route('/my-projects', methods=['GET'])
@jwt_required()
@verified_startup_required
def get_my_projects():
    current_user_id = int(get_jwt_identity())
    projects = StartupProject.query.filter_by(startup_id=current_user_id).order_by(StartupProject.created_at.desc()).all()
    
    payload = []
    for p in projects:
        payload.append({
            "id": p.id,
            "title": p.title,
            "description": p.description,
            "required_domains": p.required_domains,
            "min_skill_score": p.min_skill_score,
            "is_active": p.is_active,
            "created_at": p.created_at.strftime('%b %d, %Y')
        })
    return jsonify(payload), 200

@startup_bp.route('/projects/<int:project_id>/toggle-active', methods=['POST'])
@jwt_required()
@verified_startup_required
def toggle_project_active(project_id):
    current_user_id = int(get_jwt_identity())
    project = StartupProject.query.filter_by(id=project_id, startup_id=current_user_id).first_or_404()
    
    # If trying to activate, check tier limits
    if not project.is_active:
        startup_profile = StartupProfile.query.filter_by(user_id=current_user_id).first()
        active_count = StartupProject.query.filter_by(startup_id=current_user_id, is_active=True).count()
        
        limit_map = {'EARLY': 2, 'GROWTH': 5}
        max_limit = limit_map.get(startup_profile.tier, 2)
        
        if active_count >= max_limit:
            return jsonify({"msg": f"Cannot activate. Tier limit reached ({max_limit} active projects max)"}), 403
            
        project.is_active = True
        msg = "Project activated successfully"
    else:
        project.is_active = False
        msg = "Project archived successfully"
        
    db.session.commit()
    return jsonify({"msg": msg, "is_active": project.is_active}), 200
