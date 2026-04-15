import sqlite3

db_path = r'c:\Users\ABHI\OneDrive\Documents\SearchtoStart complete\backend\searchtostart.db'

try:
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Check if the column already exists
    cursor.execute("PRAGMA table_info(users)")
    columns = [column[1] for column in cursor.fetchall()]
    
    if 'phone' not in columns:
        print("Adding 'phone' column to 'users' table...")
        cursor.execute("ALTER TABLE users ADD COLUMN phone VARCHAR(20)")
        conn.commit()
        print("Column added successfully.")
    else:
        print("Column 'phone' already exists in 'users' table.")
        
    conn.close()
except Exception as e:
    print(f"Error: {e}")
