import pymysql

conn = pymysql.connect(
    host='127.0.0.1',
    user='root',
    password='binil@2003',
    database='student_management',
    port=3306
)
cur = conn.cursor()

def add_column_if_missing(table, column, col_type):
    cur.execute(f"SHOW COLUMNS FROM {table} LIKE '{column}'")
    if not cur.fetchone():
        cur.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_type}")
        print(f"Added {column} to {table}")

# Courses table additions
add_column_if_missing('courses', 'category', 'VARCHAR(50) DEFAULT \"Technology\"')
add_column_if_missing('courses', 'thumbnail_url', 'VARCHAR(255)')

# Enrollments table additions
add_column_if_missing('enrollments', 'user_id', 'INT NULL')
add_column_if_missing('enrollments', 'progress_percentage', 'INT DEFAULT 0')

# Make student_id nullable if it exists on enrollments
try:
    cur.execute("ALTER TABLE enrollments MODIFY COLUMN student_id INT NULL")
except Exception as e:
    pass

conn.commit()
print("MySQL tables schema updated successfully!")
conn.close()
