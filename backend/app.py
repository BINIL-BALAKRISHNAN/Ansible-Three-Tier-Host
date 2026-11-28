from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
import os

from config import Config
from database import db

# Import database models
from model import User, Student, Course, Module, Lesson, Enrollment, LessonProgress

# Import route blueprints
from routes.auth import auth_bp
from routes.students import students_bp
from routes.courses import courses_bp
from routes.enrollments import enrollments_bp
from routes.ai import ai_bp

# CREATE FLASK APPLICATION
app = Flask(__name__)

# LOAD CONFIGURATION
app.config.from_object(Config)

# ENABLE UNIVERSAL CORS
CORS(app, resources={r"/*": {"origins": "*"}})

# INITIALIZE DATABASE
db.init_app(app)

# INITIALIZE JWT AUTHENTICATION
jwt = JWTManager(app)

# REGISTER BLUEPRINTS
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(students_bp, url_prefix="/api/students")
app.register_blueprint(courses_bp, url_prefix="/api/courses")
app.register_blueprint(enrollments_bp, url_prefix="/api/enrollments")
app.register_blueprint(ai_bp, url_prefix="/api/ai")


# HOME ROUTE
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "StudentHub Free Online Learning Platform API is running",
        "database": app.config.get("SQLALCHEMY_DATABASE_URI", ""),
        "status": "success"
    }), 200


def seed_initial_data():
    with app.app_context():
        try:
            db.create_all()
            print(f"Connected to Database: {app.config.get('SQLALCHEMY_DATABASE_URI')}")

            # 1. Ensure Admin Account
            admin = User.query.filter_by(email="admin@studenthub.com").first()
            if not admin:
                admin = User(name="Administrator", email="admin@studenthub.com", role="admin")
                admin.set_password("admin123")
                db.session.add(admin)
            else:
                admin.role = "admin"
                admin.set_password("admin123")

            # 2. Ensure Student Account
            sample_student = User.query.filter_by(email="student@studenthub.com").first()
            if not sample_student:
                sample_student = User(name="Rahul Sharma", email="student@studenthub.com", role="student")
                sample_student.set_password("student123")
                db.session.add(sample_student)
            else:
                sample_student.role = "student"
                sample_student.set_password("student123")

            # 3. Seed Courses if table is empty
            if Course.query.count() == 0:
                courses_data = [
                    {
                        "name": "AWS Cloud Computing Essentials",
                        "code": "AWS-101",
                        "category": "AWS",
                        "duration": "6 Weeks",
                        "fee": 0,
                        "description": "Master core AWS services including EC2, S3, RDS, Lambda, VPC, and IAM with hands-on practice.",
                        "modules": [
                            {
                                "title": "Module 1: Getting Started with AWS Cloud",
                                "description": "Introduction to Cloud Computing and Global Infrastructure.",
                                "lessons": [
                                    {
                                        "title": "1.1 Cloud Concepts & Architecture",
                                        "content": "Cloud computing delivery models (IaaS, PaaS, SaaS) and deployment models. Why companies migrate to AWS.",
                                        "video_url": "https://www.youtube.com/embed/k1RI5locZE4",
                                        "pdf_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                                    },
                                    {
                                        "title": "1.2 Setting Up Your Free Tier AWS Account",
                                        "content": "Step-by-step walkthrough of creating an AWS account, MFA security, and IAM User setup.",
                                        "video_url": "https://www.youtube.com/embed/k1RI5locZE4",
                                        "pdf_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                                    }
                                ]
                            },
                            {
                                "title": "Module 2: Compute & Storage (EC2 & S3)",
                                "description": "Hands-on launching virtual servers and scalable object storage.",
                                "lessons": [
                                    {
                                        "title": "2.1 Launching an Amazon EC2 Linux Instance",
                                        "content": "Choosing AMI, Instance Types, Key Pairs, and connecting via SSH/Terminal.",
                                        "video_url": "https://www.youtube.com/embed/k1RI5locZE4",
                                        "pdf_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "name": "DevOps & CI/CD Pipeline Masterclass",
                        "code": "DEVOPS-201",
                        "category": "DevOps",
                        "duration": "8 Weeks",
                        "fee": 0,
                        "description": "Learn modern DevOps practices, Git workflows, Jenkins CI/CD pipelines, and infrastructure automation.",
                        "modules": [
                            {
                                "title": "Module 1: Introduction to DevOps",
                                "description": "DevOps culture, Git version control, and trunk-based development.",
                                "lessons": [
                                    {
                                        "title": "1.1 What is DevOps & CI/CD?",
                                        "content": "Understanding the software delivery lifecycle and continuous integration benefits.",
                                        "video_url": "https://www.youtube.com/embed/9pZ2xmsSDdo",
                                        "pdf_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "name": "Python for Beginners & Automation",
                        "code": "PYTHON-101",
                        "category": "Python",
                        "duration": "5 Weeks",
                        "fee": 0,
                        "description": "Learn Python from the ground up: syntax, OOP, libraries, file handling, and web scraping scripts.",
                        "modules": [
                            {
                                "title": "Module 1: Python Basics & Data Types",
                                "description": "Variables, lists, dictionaries, conditionals, and loops.",
                                "lessons": [
                                    {
                                        "title": "1.1 Python Setup & First Program",
                                        "content": "Installing Python, VS Code setup, writing scripts and running code.",
                                        "video_url": "https://www.youtube.com/embed/_uQrJ0TkZlc",
                                        "pdf_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        "name": "Docker & Kubernetes Containerization",
                        "code": "DOCKER-301",
                        "category": "Docker",
                        "duration": "6 Weeks",
                        "fee": 0,
                        "description": "Build containerized applications using Docker and orchestrate them at scale with Kubernetes clusters.",
                        "modules": [
                            {
                                "title": "Module 1: Docker Fundamentals",
                                "description": "Images, Containers, Dockerfiles, and Volumes.",
                                "lessons": [
                                    {
                                        "title": "1.1 Docker Containers vs Virtual Machines",
                                        "content": "Container runtime, OS-level virtualization, and packaging microservices.",
                                        "video_url": "https://www.youtube.com/embed/fqMOX6JJhGo",
                                        "pdf_url": "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                                    }
                                ]
                            }
                        ]
                    }
                ]

                for c_data in courses_data:
                    c = Course(
                        name=c_data["name"],
                        code=c_data["code"],
                        category=c_data["category"],
                        duration=c_data["duration"],
                        fee=c_data["fee"],
                        description=c_data["description"],
                        status="Active"
                    )
                    db.session.add(c)
                    db.session.flush()

                    for m_idx, m_data in enumerate(c_data["modules"], start=1):
                        m = Module(
                            course_id=c.id,
                            title=m_data["title"],
                            description=m_data["description"],
                            order_index=m_idx
                        )
                        db.session.add(m)
                        db.session.flush()

                        for l_idx, l_data in enumerate(m_data["lessons"], start=1):
                            l = Lesson(
                                module_id=m.id,
                                title=l_data["title"],
                                content=l_data["content"],
                                video_url=l_data["video_url"],
                                pdf_url=l_data["pdf_url"],
                                order_index=l_idx
                            )
                            db.session.add(l)

            db.session.commit()
            print("Database initialized and verified successfully!")
        except Exception as e:
            print(f"Database init note: {e}")

seed_initial_data()

# RUN APPLICATION
if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )
