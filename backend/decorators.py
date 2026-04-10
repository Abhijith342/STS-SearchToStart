from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, get_jwt, verify_jwt_in_request
from models import User, StartupProfile


def role_required(role):
    """
    Decorator that checks the JWT claims for the required role.
    Must be used after @jwt_required().
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            if claims.get('role') != role:
                return jsonify({"success": False, "error": f"Access restricted to {role} role."}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def verified_startup_required(fn):
    """
    Decorator that ensures:
    1. The authenticated user has the STARTUP role
    2. The startup's profile is verified (verification_status == 'VERIFIED')
    
    Must be used after @jwt_required().
    Returns 403 if the startup is not verified.
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        claims = get_jwt()
        user_id = int(get_jwt_identity())
        
        # Must be a STARTUP
        if claims.get('role') != 'STARTUP':
            return jsonify({"success": False, "error": "Access restricted to STARTUP role."}), 403
        
        # Check verification status
        user = User.query.get(user_id)
        if not user or not user.is_verified:
            return jsonify({
                "success": False,
                "error": "Your startup account is pending admin verification. You cannot perform this action until your account is approved.",
                "code": "STARTUP_NOT_VERIFIED"
            }), 403
        
        # Double-check profile verification status
        profile = StartupProfile.query.filter_by(user_id=user_id).first()
        if not profile or profile.verification_status != 'VERIFIED':
            return jsonify({
                "success": False,
                "error": "Your startup account is pending admin verification. You cannot perform this action until your account is approved.",
                "code": "STARTUP_NOT_VERIFIED"
            }), 403
        
        return fn(*args, **kwargs)
    return wrapper
