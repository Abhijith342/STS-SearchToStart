from app import create_app
from models import db
from sqlalchemy import text

app = create_app()

with app.app_context():
    # Execute raw SQL to add verification_status to startup_profiles
    try:
        db.session.execute(text('ALTER TABLE startup_profiles ADD COLUMN verification_status VARCHAR(20) DEFAULT "UNVERIFIED"'))
        db.session.commit()
        print("Successfully added verification_status column to startup_profiles")
    except Exception as e:
        print(f"Error occurred: {e}")
