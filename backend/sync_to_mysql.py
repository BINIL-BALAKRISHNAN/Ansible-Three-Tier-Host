import sqlite3
import pymysql
import os
from urllib.parse import unquote

# 1. Connect to SQLite studenthub.db
sqlite_path = os.path.join(os.path.dirname(__file__), 'studenthub.db')
if not os.path.exists(sqlite_path):
    print("No SQLite database found to migrate.")
    exit(0)

s_conn = sqlite3.connect(sqlite_path)
s_cur = s_conn.cursor()

# 2. Connect to MySQL student_management
try:
    m_conn = pymysql.connect(
        host="localhost",
        port=3306,
        user="root",
        password="binil@2003",
        database="student_management",
        cursorclass=pymysql.cursors.DictCursor
    )
    m_cur = m_conn.cursor()
    print("Connected to MySQL student_management successfully!")
except Exception as e:
    print("Could not connect to MySQL from script:", e)
    exit(1)

# Check and add role column if missing in users table
try:
    m_cur.execute("SHOW COLUMNS FROM users LIKE 'role'")
    if not m_cur.fetchone():
        print("Adding 'role' column to MySQL users table...")
        m_cur.execute("ALTER TABLE users ADD COLUMN role VARCHAR(20) DEFAULT 'student'")
        m_conn.commit()
except Exception as e:
    print("Column check note:", e)

# Check and add created_at column if missing
try:
    m_cur.execute("SHOW COLUMNS FROM users LIKE 'created_at'")
    if not m_cur.fetchone():
        m_cur.execute("ALTER TABLE users ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP")
        m_conn.commit()
except Exception as e:
    pass

# Copy users
try:
    s_cur.execute("SELECT id, name, email, password_hash, role FROM users")
    users = s_cur.fetchall()
    for u in users:
        m_cur.execute(
            "INSERT INTO users (id, name, email, password_hash, role) VALUES (%s, %s, %s, %s, %s) "
            "ON DUPLICATE KEY UPDATE name=VALUES(name), password_hash=VALUES(password_hash), role=VALUES(role)",
            (u[0], u[1], u[2], u[3], u[4])
        )
    m_conn.commit()
    print(f"Migrated {len(users)} users to MySQL.")
except Exception as e:
    print("Error copying users:", e)

# Copy courses
try:
    s_cur.execute("SELECT id, name, code, category, duration, fee, description, status FROM courses")
    courses = s_cur.fetchall()
    for c in courses:
        m_cur.execute(
            "INSERT INTO courses (id, name, code, category, duration, fee, description, status) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s) "
            "ON DUPLICATE KEY UPDATE name=VALUES(name), category=VALUES(category), duration=VALUES(duration), description=VALUES(description)",
            (c[0], c[1], c[2], c[3], c[4], c[5], c[6], c[7])
        )
    m_conn.commit()
    print(f"Migrated {len(courses)} courses to MySQL.")
except Exception as e:
    print("Error copying courses:", e)

# Copy modules
try:
    s_cur.execute("SELECT id, course_id, title, description, order_index FROM modules")
    modules = s_cur.fetchall()
    for m in modules:
        m_cur.execute(
            "INSERT INTO modules (id, course_id, title, description, order_index) VALUES (%s, %s, %s, %s, %s) "
            "ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description)",
            (m[0], m[1], m[2], m[3], m[4])
        )
    m_conn.commit()
    print(f"Migrated {len(modules)} modules to MySQL.")
except Exception as e:
    print("Error copying modules:", e)

# Copy lessons
try:
    s_cur.execute("SELECT id, module_id, title, content, video_url, pdf_url, order_index FROM lessons")
    lessons = s_cur.fetchall()
    for l in lessons:
        m_cur.execute(
            "INSERT INTO lessons (id, module_id, title, content, video_url, pdf_url, order_index) VALUES (%s, %s, %s, %s, %s, %s, %s) "
            "ON DUPLICATE KEY UPDATE title=VALUES(title), content=VALUES(content), video_url=VALUES(video_url), pdf_url=VALUES(pdf_url)",
            (l[0], l[1], l[2], l[3], l[4], l[5], l[6])
        )
    m_conn.commit()
    print(f"Migrated {len(lessons)} lessons to MySQL.")
except Exception as e:
    print("Error copying lessons:", e)

# Copy enrollments
try:
    s_cur.execute("SELECT id, user_id, course_id, enrollment_date, progress_percentage, status FROM enrollments")
    enrollments = s_cur.fetchall()
    for en in enrollments:
        m_cur.execute(
            "INSERT INTO enrollments (id, user_id, course_id, enrollment_date, progress_percentage, status) VALUES (%s, %s, %s, %s, %s, %s) "
            "ON DUPLICATE KEY UPDATE progress_percentage=VALUES(progress_percentage), status=VALUES(status)",
            (en[0], en[1], en[2], en[3], en[4], en[5])
        )
    m_conn.commit()
    print(f"Migrated {len(enrollments)} enrollments to MySQL.")
except Exception as e:
    print("Error copying enrollments:", e)

s_conn.close()
m_conn.close()
print("All data successfully migrated to MySQL student_management!")
