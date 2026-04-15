import sqlite3

db_path = r'c:\Users\ABHI\OneDrive\Documents\SearchtoStart complete\backend\searchtostart.db'

try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    cursor.execute("SELECT email, role FROM users WHERE role = 'STARTUP' LIMIT 1")
    user = cursor.fetchone()
    if user:
        print(f"Startup user found: {user[0]}")
    else:
        print("No startup user found.")
        
    conn.close()
except Exception as e:
    print(f"Error: {e}")
