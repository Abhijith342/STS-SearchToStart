from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, User, StudentProfile, StartupProfile, VerificationRequest, Notification

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')
    name = data.get('name')

    if not email or not password or role not in ['STUDENT', 'STARTUP']:
        return jsonify({"msg": "Invalid input"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"msg": "Email already exists"}), 400

    new_user = User(email=email, name=name, phone=data.get('phone'), role=role, is_verified=False)
    new_user.set_password(password)
    
    db.session.add(new_user)
    db.session.flush() # get new_user.id
    
    if role == 'STUDENT':
        profile = StudentProfile(user_id=new_user.id)
        db.session.add(profile)
    elif role == 'STARTUP':
        company_name = data.get('company_name', f'Startup_{new_user.id}')
        founded_year = data.get('founded_year', 2024)
        team_size = data.get('team_size', 1)
        domain = data.get('domain', '')
        
        # Classification Validation
        import datetime
        current_year = datetime.datetime.now().year
        if founded_year < (current_year - 10):
             db.session.rollback()
             return jsonify({"msg": "Big Companies are not allowed. Your company must be founded within the last 10 years to register as a Startup."}), 403
        if team_size > 200:
             db.session.rollback()
             return jsonify({"msg": "Your team size exceeds the Startup limits. Only companies with 200 or fewer employees can register."}), 403
             
        profile = StartupProfile(
            user_id=new_user.id, 
            company_name=company_name, 
            founded_year=founded_year, 
            team_size=team_size,
            domain=domain,
            verification_status='PENDING'  # Automatically set to PENDING on registration
        )
        db.session.add(profile)
        
        # Auto-create VerificationRequest
        verification_req = VerificationRequest(
            startup_user_id=new_user.id,
            status='PENDING'
        )
        db.session.add(verification_req)
        
        # Auto-create admin notification
        tier_label = 'Pending Assignment'
        admin_notif = Notification(
            user_id=0,  # Targeted at admin
            type='verification_request',
            message=f"New startup registration: {company_name} (Tier: {tier_label})"
        )
        db.session.add(admin_notif)
        
    db.session.commit()
    
    return jsonify({"msg": "User created successfully"}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()
    
    if not user or not user.check_password(password):
        return jsonify({"msg": "Bad email or password"}), 401

    # Include verification status in JWT claims for frontend gating
    additional_claims = {"role": user.role, "is_verified": user.is_verified}
    
    # For startups, also include verification_status from profile
    if user.role == 'STARTUP':
        profile = StartupProfile.query.filter_by(user_id=user.id).first()
        if profile:
            additional_claims["verification_status"] = profile.verification_status

    access_token = create_access_token(identity=str(user.id), additional_claims=additional_claims)
    return jsonify(access_token=access_token), 200

@auth_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    data = request.get_json()
    current_password = data.get('current_password')
    new_password = data.get('new_password')
    
    if not current_password or not new_password:
        return jsonify({"msg": "Missing password fields"}), 400
        
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    
    if not user.check_password(current_password):
        return jsonify({"msg": "Incorrect current password"}), 401
        
    user.set_password(new_password)
    db.session.commit()
    
    return jsonify({"msg": "Password updated successfully"}), 200
