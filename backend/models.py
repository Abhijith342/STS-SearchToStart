from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=True)
    phone = db.Column(db.String(20), nullable=True)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), nullable=False) # 'STUDENT', 'STARTUP', 'ADMIN'
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class StudentProfile(db.Model):
    __tablename__ = 'student_profiles'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    resume_url = db.Column(db.String(256), nullable=True)
    visibility_mode = db.Column(db.String(20), default='PUBLIC') # 'PUBLIC', 'STARTUPS_ONLY', 'HIDDEN'
    completeness_score = db.Column(db.Integer, default=0)
    reputation_score = db.Column(db.Float, default=0.0)
    grad_year = db.Column(db.Integer, nullable=True)
    bio = db.Column(db.Text, nullable=True)
    interests = db.Column(db.String(256), nullable=True) # comma separated domains

    user = db.relationship('User', backref=db.backref('student_profile', uselist=False))

class StartupProfile(db.Model):
    __tablename__ = 'startup_profiles'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    company_name = db.Column(db.String(100), nullable=False)
    tier = db.Column(db.String(20), nullable=True) # 'EARLY', 'GROWTH', 'SCALE'. Assigned after verification.
    founded_year = db.Column(db.Integer, nullable=False)
    team_size = db.Column(db.Integer, nullable=False)
    domain = db.Column(db.String(100), nullable=True)
    verification_docs = db.Column(db.String(256), nullable=True)
    verification_status = db.Column(db.String(20), default='UNVERIFIED') # 'UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED'

    user = db.relationship('User', backref=db.backref('startup_profile', uselist=False))

class SkillScore(db.Model):
    """
    Stores AI-generated domain-wise scores for a student.
    resume_version keeps track of historical scores for audit and reputation.
    """
    __tablename__ = 'skill_scores'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    domain = db.Column(db.String(50), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    resume_version = db.Column(db.Integer, nullable=False, default=1)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class StudentProject(db.Model):
    __tablename__ = 'student_projects'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=False)
    tech_stack = db.Column(db.String(256), nullable=False)
    link = db.Column(db.String(256), nullable=True) # github or demo

class ProjectLike(db.Model):
    __tablename__ = 'project_likes'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey('student_projects.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class StartupProject(db.Model):
    __tablename__ = 'startup_projects'
    id = db.Column(db.Integer, primary_key=True)
    startup_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=False)
    required_domains = db.Column(db.String(256), nullable=False) # comma separated
    min_skill_score = db.Column(db.Integer, default=20)
    deadline = db.Column(db.DateTime, nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Application(db.Model):
    __tablename__ = 'applications'
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey('startup_projects.id'), nullable=False)
    status = db.Column(db.String(20), default='PENDING') # 'PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN'
    
    # Required for rejections
    rejection_reason = db.Column(db.String(50), nullable=True) # 'SKILL_GAP', 'CAPACITY_FILLED', 'DOMAIN_MISMATCH'
    rejection_details = db.Column(db.Text, nullable=True)
    
    # State flags to enforce business rules
    viewed_by_startup = db.Column(db.Boolean, default=False)
    viewed_at = db.Column(db.DateTime, nullable=True)
    
    # Threading identifier after successful application
    communication_thread_id = db.Column(db.String(100), nullable=True)
    
    applied_at = db.Column(db.DateTime, default=datetime.utcnow)

class Rating(db.Model):
    """
    Handles bidirectional ratings: Startups rating Students AND Students rating Startups.
    """
    __tablename__ = 'ratings'
    id = db.Column(db.Integer, primary_key=True)
    reviewer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    reviewee_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    target_type = db.Column(db.String(20), nullable=False) # 'STUDENT', 'STARTUP_PROJECT', 'IDEA'
    target_id = db.Column(db.Integer, nullable=False) # E.g. Application ID or Project ID
    
    # Sub-scores (Startup rating Student -> Tech, Creativity, Presentation)
    score_technical = db.Column(db.Integer, nullable=True)
    score_creativity = db.Column(db.Integer, nullable=True)
    score_presentation = db.Column(db.Integer, nullable=True)
    
    # Single metric (Student rating Startup experience, or averaged overall score)
    score_overall = db.Column(db.Integer, nullable=False)
    
    feedback = db.Column(db.Text, nullable=True)
    is_flagged = db.Column(db.Boolean, default=False) # If the review is flagged as unfair
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Notification(db.Model):
    """
    In-app notifications for users.
    user_id=0 means targeted at all ADMIN users.
    Types: verification_request, verification_approved, verification_rejected, general
    """
    __tablename__ = 'notifications'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, default=0)  # 0 = admin-targeted
    type = db.Column(db.String(50), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class VerificationRequest(db.Model):
    """
    Tracks the startup verification lifecycle.
    Created automatically on registration. Can be resubmitted if REJECTED.
    """
    __tablename__ = 'verification_requests'
    id = db.Column(db.Integer, primary_key=True)
    startup_user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    status = db.Column(db.String(20), default='PENDING')  # PENDING, APPROVED, REJECTED
    document_url = db.Column(db.String(256), nullable=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    additional_context = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
