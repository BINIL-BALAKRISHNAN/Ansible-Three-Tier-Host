from datetime import date, datetime
from werkzeug.security import generate_password_hash, check_password_hash
from sqlalchemy import UniqueConstraint

from database import db

# USER MODEL (Supports role='student' or role='admin')
class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default="student")  # 'student' or 'admin'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    enrollments = db.relationship(
        "Enrollment",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    lesson_progress = db.relationship(
        "LessonProgress",
        back_populates="user",
        cascade="all, delete-orphan"
    )

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role or "student",
            "created_at": self.created_at.isoformat() if self.created_at else None
        }


# BACKWARD COMPATIBLE STUDENT MODEL (maps students table)
class Student(db.Model):
    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    gender = db.Column(db.String(20))
    date_of_birth = db.Column(db.Date)
    address = db.Column(db.Text)
    status = db.Column(db.String(20), default="Active")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "gender": self.gender,
            "date_of_birth": self.date_of_birth.isoformat() if self.date_of_birth else None,
            "address": self.address,
            "status": self.status
        }


# COURSE MODEL
class Course(db.Model):
    __tablename__ = "courses"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    code = db.Column(db.String(30), unique=True, nullable=False)
    category = db.Column(db.String(50), default="Technology") # AWS, DevOps, Python, etc.
    duration = db.Column(db.String(50))
    fee = db.Column(db.Numeric(10, 2), default=0) # 0 for Free
    thumbnail_url = db.Column(db.String(255))
    description = db.Column(db.Text)
    status = db.Column(db.String(20), default="Active") # 'Active', 'Published', 'Draft'

    modules = db.relationship(
        "Module",
        back_populates="course",
        cascade="all, delete-orphan",
        order_by="Module.order_index"
    )

    enrollments = db.relationship(
        "Enrollment",
        back_populates="course",
        cascade="all, delete-orphan"
    )

    def to_dict(self, include_modules=False):
        data = {
            "id": self.id,
            "name": self.name,
            "code": self.code,
            "category": self.category or "Technology",
            "duration": self.duration,
            "fee": float(self.fee or 0),
            "thumbnail_url": self.thumbnail_url,
            "description": self.description,
            "status": self.status,
            "total_modules": len(self.modules) if self.modules else 0
        }
        if include_modules and self.modules:
            data["modules"] = [m.to_dict(include_lessons=True) for m in self.modules]
        return data


# MODULE MODEL
class Module(db.Model):
    __tablename__ = "modules"

    id = db.Column(db.Integer, primary_key=True)
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text)
    order_index = db.Column(db.Integer, default=1)

    course = db.relationship("Course", back_populates="modules")

    lessons = db.relationship(
        "Lesson",
        back_populates="module",
        cascade="all, delete-orphan",
        order_by="Lesson.order_index"
    )

    def to_dict(self, include_lessons=False):
        data = {
            "id": self.id,
            "course_id": self.course_id,
            "title": self.title,
            "description": self.description,
            "order_index": self.order_index,
            "total_lessons": len(self.lessons) if self.lessons else 0
        }
        if include_lessons and self.lessons:
            data["lessons"] = [l.to_dict() for l in self.lessons]
        return data


# LESSON MODEL (Videos + PDF Notes + Learning Materials)
class Lesson(db.Model):
    __tablename__ = "lessons"

    id = db.Column(db.Integer, primary_key=True)
    module_id = db.Column(db.Integer, db.ForeignKey("modules.id"), nullable=False)
    title = db.Column(db.String(150), nullable=False)
    content = db.Column(db.Text) # Rich text or notes
    video_url = db.Column(db.String(255)) # YouTube / MP4 video link
    pdf_url = db.Column(db.String(255)) # Downloadable PDF notes / slides link
    order_index = db.Column(db.Integer, default=1)

    module = db.relationship("Module", back_populates="lessons")

    def to_dict(self):
        return {
            "id": self.id,
            "module_id": self.module_id,
            "title": self.title,
            "content": self.content,
            "video_url": self.video_url,
            "pdf_url": self.pdf_url,
            "order_index": self.order_index
        }


# ENROLLMENT MODEL (Links User/Student to Course)
class Enrollment(db.Model):
    __tablename__ = "enrollments"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id"), nullable=True) # compatibility
    course_id = db.Column(db.Integer, db.ForeignKey("courses.id"), nullable=False)
    enrollment_date = db.Column(db.Date, default=date.today)
    progress_percentage = db.Column(db.Integer, default=0)
    status = db.Column(db.String(20), default="Active") # 'Active', 'Completed'

    user = db.relationship("User", back_populates="enrollments")
    course = db.relationship("Course", back_populates="enrollments")

    def to_dict(self):
        student_name = None
        student_email = None
        if self.user:
            student_name = self.user.name
            student_email = self.user.email
        elif self.student_id:
            s = db.session.get(Student, self.student_id)
            if s:
                student_name = s.name
                student_email = s.email

        return {
            "id": self.id,
            "user_id": self.user_id,
            "course_id": self.course_id,
            "student_name": student_name,
            "student_email": student_email,
            "course_name": self.course.name if self.course else None,
            "course_category": self.course.category if self.course else None,
            "enrollment_date": self.enrollment_date.isoformat() if self.enrollment_date else None,
            "progress_percentage": self.progress_percentage or 0,
            "status": self.status
        }


# LESSON PROGRESS MODEL (Tracks student lesson completion)
class LessonProgress(db.Model):
    __tablename__ = "lesson_progress"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    lesson_id = db.Column(db.Integer, db.ForeignKey("lessons.id"), nullable=False)
    completed = db.Column(db.Boolean, default=True)
    completed_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship("User", back_populates="lesson_progress")

    __table_args__ = (
        UniqueConstraint("user_id", "lesson_id", name="unique_user_lesson"),
    )

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "lesson_id": self.lesson_id,
            "completed": self.completed,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None
        }
