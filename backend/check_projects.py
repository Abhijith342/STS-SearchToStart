import sqlite3

db_path = r'c:\Users\ABHI\OneDrive\Documents\SearchtoStart complete\backend\searchtostart.db'

try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("SELECT id, title, link FROM student_projects")
    projects = cursor.fetchall()
    
    print("Student Projects in DB:")
    for p in projects:
        print(f"ID: {p[0]}, Title: {p[1]}, Link: {p[2]}")
        
    conn.close()
except Exception as e:
    print(f"Error: {e}")
