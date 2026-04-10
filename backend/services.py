import random
import hashlib
from difflib import SequenceMatcher

def mock_score_resume(resume_text):
    """
    Mock AI function simulating resume parsing.
    Returns domain: score pairs.
    If the average score is below 20, the student is essentially rejected.
    """
    domains = ["Web Development", "Data Science", "Mobile App Dev", "AI/ML", "UI/UX"]
    
    # Randomly select 1-3 domains and assign scores
    selected_domains = random.sample(domains, random.randint(1, 3))
    
    scores = {}
    for d in selected_domains:
        # Generate a mock score. Some chance to generate very low scores simulating poor resumes
        scores[d] = random.randint(10, 95)
        
    return scores

def mock_check_idea_similarity(new_title, existing_titles):
    """
    Mock AI algorithm using difflib to find title similarity.
    Flags if match > 80%.
    Returns (True, max_score, closest_match) if too similar, else (False, max_score, None).
    """
    if not existing_titles:
        return False, 0.0, None
        
    max_ratio = 0.0
    closest = None
    
    for title in existing_titles:
        ratio = SequenceMatcher(None, new_title.lower(), title.lower()).ratio()
        if ratio > max_ratio:
            max_ratio = ratio
            closest = title
            
    is_too_similar = max_ratio > 0.80
    return is_too_similar, max_ratio, closest

def generate_idea_hash(student_id, title, timestamp_str):
    """
    Generates a cryptographic hash for an idea as proof of originality.
    """
    hash_str = f"{student_id}:{title}:{timestamp_str}"
    return hashlib.sha256(hash_str.encode('utf-8')).hexdigest()
