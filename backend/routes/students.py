from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy.exc import IntegrityError
from datetime import datetime

from database import db
from model import Student, User, Enrollment

students_bp = Blueprint("students", __name__)

# GET ALL REGISTERED STUDENTS
@students_bp.route("/", methods=["GET"])
@jwt_required()
def get_students():
    # Return users whose role is student
    users = User.query.filter_by(role="student").order_by(User.id.desc()).all()
    user_list = []
    for u in users:
        u_dict = u.to_dict()
        # Find matching student record for phone, address, etc. if present
        s = Student.query.filter_by(email=u.email).first()
        if s:
            u_dict["phone"] = s.phone
            u_dict["gender"] = s.gender
            u_dict["date_of_birth"] = s.date_of_birth.isoformat() if s.date_of_birth else None
            u_dict["address"] = s.address
            u_dict["status"] = s.status
        else:
            u_dict["phone"] = None
            u_dict["gender"] = None
            u_dict["date_of_birth"] = None
            u_dict["address"] = None
            u_dict["status"] = "Active"
        user_list.append(u_dict)

    # Also include legacy student entries if not in User table
    legacy_students = Student.query.order_by(Student.id.desc()).all()
    for s in legacy_students:
        if not any(u["email"] == s.email for u in user_list):
            user_list.append(s.to_dict())

    return jsonify(user_list), 200


# GET SINGLE STUDENT BY ID
@students_bp.route("/<int:student_id>", methods=["GET"])
@jwt_required()
def get_student(student_id):
    user = db.session.get(User, student_id)
    if user:
        u_dict = user.to_dict()
        s = Student.query.filter_by(email=user.email).first()
        if s:
            u_dict["phone"] = s.phone
            u_dict["gender"] = s.gender
            u_dict["date_of_birth"] = s.date_of_birth.isoformat() if s.date_of_birth else None
            u_dict["address"] = s.address
            u_dict["status"] = s.status
        else:
            u_dict["phone"] = None
            u_dict["gender"] = None
            u_dict["date_of_birth"] = None
            u_dict["address"] = None
            u_dict["status"] = "Active"
        return jsonify(u_dict), 200

    student = db.session.get(Student, student_id)
    if student:
        return jsonify(student.to_dict()), 200

    return jsonify({"message": "Student not found"}), 404


# ADD STUDENT ACCOUNT (ADMIN)
@students_bp.route("/", methods=["POST"])
@jwt_required()
def add_student():
    data = request.get_json() or {}
    name = data.get("name")
    email = data.get("email")

    if not name or not email:
        return jsonify({"message": "Name and email are required"}), 400

    clean_email = email.strip().lower()

    existing_user = User.query.filter_by(email=clean_email).first()
    if existing_user:
        return jsonify({"message": "A student with this email already exists"}), 409

    dob = None
    if data.get("date_of_birth"):
        try:
            dob = datetime.strptime(data["date_of_birth"], "%Y-%m-%d").date()
        except ValueError:
            pass

    # 1. Create User account (login credentials)
    user = User(
        name=name.strip(),
        email=clean_email,
        role="student"
    )
    user.set_password(data.get("password", "student123"))
    db.session.add(user)

    # 2. Create Student profile entry
    student_profile = Student(
        name=name.strip(),
        email=clean_email,
        phone=data.get("phone"),
        gender=data.get("gender"),
        date_of_birth=dob,
        address=data.get("address"),
        status=data.get("status", "Active")
    )
    db.session.add(student_profile)

    try:
        db.session.commit()
        res_dict = user.to_dict()
        res_dict["phone"] = student_profile.phone
        res_dict["gender"] = student_profile.gender
        res_dict["status"] = student_profile.status
        return jsonify({
            "message": "Student account created successfully",
            "student": res_dict
        }), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({"message": "Email already exists"}), 409


# UPDATE STUDENT (ADMIN)
@students_bp.route("/<int:student_id>", methods=["PUT"])
@jwt_required()
def update_student(student_id):
    data = request.get_json() or {}
    user = db.session.get(User, student_id)
    student = db.session.get(Student, student_id)

    if not user and not student:
        return jsonify({"message": "Student not found"}), 404

    target_email = user.email if user else student.email

    # Update User account
    if user:
        if "name" in data and data["name"]: user.name = data["name"].strip()
        if "email" in data and data["email"]: user.email = data["email"].strip().lower()
        if "password" in data and data["password"]: user.set_password(data["password"])

    # Update Student details
    student_record = student or Student.query.filter_by(email=target_email).first()
    if not student_record and user:
        student_record = Student(name=user.name, email=user.email)
        db.session.add(student_record)

    if student_record:
        if "name" in data and data["name"]: student_record.name = data["name"].strip()
        if "email" in data and data["email"]: student_record.email = data["email"].strip().lower()
        if "phone" in data: student_record.phone = data["phone"]
        if "gender" in data: student_record.gender = data["gender"]
        if "address" in data: student_record.address = data["address"]
        if "status" in data: student_record.status = data["status"]
        if "date_of_birth" in data and data["date_of_birth"]:
            try:
                student_record.date_of_birth = datetime.strptime(data["date_of_birth"], "%Y-%m-%d").date()
            except ValueError:
                pass

    try:
        db.session.commit()
        return jsonify({"message": "Student updated successfully"}), 200
    except IntegrityError:
        db.session.rollback()
        return jsonify({"message": "Email already in use"}), 409


# DELETE STUDENT (ADMIN)
@students_bp.route("/<int:student_id>", methods=["DELETE"])
@jwt_required()
def delete_student(student_id):
    user = db.session.get(User, student_id)
    if user:
        # Also clean up student profile if exists
        student = Student.query.filter_by(email=user.email).first()
        if student:
            db.session.delete(student)
        db.session.delete(user)
        db.session.commit()
        return jsonify({"message": "Student account removed successfully"}), 200

    student = db.session.get(Student, student_id)
    if student:
        user = User.query.filter_by(email=student.email).first()
        if user:
            db.session.delete(user)
        db.session.delete(student)
        db.session.commit()
        return jsonify({"message": "Student account removed successfully"}), 200

    return jsonify({"message": "Student not found"}), 404
