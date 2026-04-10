import sys
from app import create_app
from models import db, User, StudentProfile, StartupProfile, SkillScore, StartupProject, Application

app = create_app()

def seed_db():
    with app.app_context():
        # Drop all tables to ensure clean slate
        db.drop_all()
        db.create_all()
        
        print("Database truncated and recreated safely.")

        # 1. Create Users
        admin = User(email="admin@searchtostart.com", role="ADMIN", is_verified=True)
        admin.set_password("admin123")

        student1 = User(email="alex.johnson@university.edu", role="STUDENT", is_verified=True)
        student1.set_password("student123")

        db.session.add_all([admin, student1])
        db.session.commit()

        # 2. Create Profiles
        sp1 = StudentProfile(user_id=student1.id, grad_year=2024, completeness_score=85, visibility_mode="PUBLIC", bio="Full-stack dev.", interests="Web Development, AI")
        
        db.session.add_all([sp1])
        db.session.commit()

        # No pending startups by default

        # 3. Create SkillScores
        ss1 = SkillScore(student_id=student1.id, domain="Web Development", score=92)
        ss2 = SkillScore(student_id=student1.id, domain="Data Science", score=65)

        db.session.add_all([ss1, ss2])
        db.session.commit()

        print("--- SEARCHTOSTART DATABASE SEED SUCCESSFUL ---")
        print(f"Users Output: {User.query.count()}")
        # print(f"Student Profiles Output: {StudentProfile.query.count()}")
        # print(f"Startup Profiles Output: {StartupProfile.query.count()}")

if __name__ == '__main__':
    seed_db()
