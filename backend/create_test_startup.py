from app import create_app
from models import db, User, StartupProfile

app = create_app()

def create_test_startup():
    with app.app_context():
        email = "teststartup@searchtostart.com"
        user = User.query.filter_by(email=email).first()
        if not user:
            user = User(email=email, name="Test Startup Co", phone="555-9876", role="STARTUP", is_verified=True)
            user.set_password("startup123")
            db.session.add(user)
            db.session.commit()
            
            profile = StartupProfile(user_id=user.id, company_name="Test Startup Co", verification_status='APPROVED')
            db.session.add(profile)
            db.session.commit()
            print(f"Created startup user: {email} / startup123")
        else:
            print(f"Startup user already exists: {email}")

if __name__ == '__main__':
    create_test_startup()
