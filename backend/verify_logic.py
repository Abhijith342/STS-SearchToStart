from app import create_app
from models import User, StudentProfile, SkillScore, Application
import datetime

app = create_app()

def test_api_logic():
    with app.app_context():
        # Mimic logic for a specific application that is ACCEPTED
        a = Application.query.get(1)
        if not a:
            print("App 1 not found")
            return
            
        student = User.query.get(a.student_id)
        profile = StudentProfile.query.filter_by(user_id=student.id).first()
        score_obj = SkillScore.query.filter_by(student_id=student.id, is_active=True).order_by(SkillScore.score.desc()).first()
        
        # This is the logic I implemented:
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
        
        if a.status == 'ACCEPTED':
            data["studentEmail"] = student.email
            data["studentPhone"] = student.phone
            
        print("API Response for ACCEPTED application:")
        import json
        print(json.dumps(data, indent=2))

if __name__ == '__main__':
    test_api_logic()
