import sqlite3

db_path = r'c:\Users\ABHI\OneDrive\Documents\SearchtoStart complete\backend\searchtostart.db'

try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    print("Applications in DB:")
    cursor.execute("SELECT id, student_id, project_id, status FROM applications")
    apps = cursor.fetchall()
    for a in apps:
        print(f"App ID: {a[0]}, Student ID: {a[1]}, Project ID: {a[2]}, Status: {a[3]}")
    
    conn.close()
except Exception as e:
    print(f"Error: {e}")
