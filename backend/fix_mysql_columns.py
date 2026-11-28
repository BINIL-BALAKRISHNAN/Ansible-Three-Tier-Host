import pymysql

conn = pymysql.connect(
    host='127.0.0.1',
    user='root',
    password='binil@2003',
    database='student_management',
    port=3306
)
cur = conn.cursor()

# Check and add role
cur.execute("SHOW COLUMNS FROM users LIKE 'role'")
if not cur.fetchone():
    cur.execute("ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'student'")
    print("Added 'role' column to MySQL users table.")
else:
    print("'role' column already exists.")

# Check and add created_at
cur.execute("SHOW COLUMNS FROM users LIKE 'created_at'")
if not cur.fetchone():
    cur.execute("ALTER TABLE users ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP")
    print("Added 'created_at' column to MySQL users table.")
else:
    print("'created_at' column already exists.")

conn.commit()

cur.execute("DESCRIBE users")
print("Current columns in users table:")
for col in cur.fetchall():
    print(" ", col[0], col[1])

conn.close()
