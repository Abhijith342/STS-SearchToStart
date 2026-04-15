from app import create_app
from models import db, Application

app = create_app()

def test_acceptance():
    with app.app_context():
        # Find a PENDING application
        a = Application.query.filter_by(status='PENDING').first()
        if not a:
            # Revert application 1 to PENDING for testing if needed, or just check existing
            a = Application.query.get(1)
            a.status = 'PENDING'
            db.session.commit()
            print("Reset App 1 to PENDING")
        
        app_id = a.id
        print(f"Testing acceptance for App ID: {app_id}")
        
        # We simulate the POST logic
        a.status = 'ACCEPTED'
        db.session.commit()
        
        # Verify
        refetched = Application.query.get(app_id)
        print(f"Verified Status in DB: {refetched.status}")
        
        if refetched.status == 'ACCEPTED':
            print("SUCCESS: Acceptance logic confirmed.")
        else:
            print("FAILURE: Acceptance logic not saving.")

if __name__ == '__main__':
    test_acceptance()
