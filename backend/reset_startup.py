from app import create_app
from models import db, User

app = create_app()

def reset_startup_password():
    with app.app_context():
        email = "techpark@gmail.com"
        user = User.query.filter_by(email=email).first()
        if user:
            user.set_password("startup123")
            user.is_verified = True
            db.session.commit()
            print(f"Password reset for: {email} / startup123")
        else:
            print(f"User not found: {email}")

if __name__ == '__main__':
    reset_startup_password()
