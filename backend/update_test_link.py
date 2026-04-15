import sqlite3

db_path = r'c:\Users\ABHI\OneDrive\Documents\SearchtoStart complete\backend\searchtostart.db'

try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("UPDATE student_projects SET link = ? WHERE id = 1", ('https://github.com/lucide-react/lucide',))
    conn.commit()
    print("Updated project 1 with a valid GitHub link.")
    
    conn.close()
except Exception as e:
    print(f"Error: {e}")
