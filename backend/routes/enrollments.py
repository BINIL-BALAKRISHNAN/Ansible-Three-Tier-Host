from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy.exc import IntegrityError
from datetime import datetime, date

from database import db
from model import Enrollment, Course, User, Student

enrollments_bp = Blueprint("enrollments", __name__)

# GET ALL ENROLLMENTS (FOR ADMIN OR USER'S OWN)
@enrollments_bp.route("/", methods=["GET"])
@jwt_required()
def get_enrollments():
    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    # If student, return only their enrollments; if admin, return all
    if user and user.role == "student":
        enrollments = Enrollment.query.filter_by(user_id=user_id).order_by(Enrollment.id.desc()).all()
    else:
        enrollments = Enrollment.query.order_by(Enrollment.id.desc()).all()

    return jsonify([e.to_dict() for e in enrollments]), 200


# FREE COURSE ENROLLMENT (STUDENT & ADMIN)
@enrollments_bp.route("/", methods=["POST"])
@jwt_required()
def enroll():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}

    course_id = data.get("course_id")
    target_user_id = data.get("user_id") or user_id

    if not course_id:
        return jsonify({"message": "course_id is required"}), 400

    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    # Check if already enrolled
    existing = Enrollment.query.filter_by(
        user_id=target_user_id,
        course_id=course_id
    ).first()

    if existing:
        return jsonify({"message": "You are already enrolled in this course!", "enrollment": existing.to_dict()}), 200

    enrollment = Enrollment(
        user_id=target_user_id,
        course_id=course_id,
        enrollment_date=date.today(),
        progress_percentage=0,
        status="Active"
    )

    try:
        db.session.add(enrollment)
        db.session.commit()
        return jsonify({
            "message": f"Successfully enrolled in {course.name} for free!",
            "enrollment": enrollment.to_dict()
        }), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({"message": "Enrollment conflict"}), 409


# DELETE / UNENROLL
@enrollments_bp.route("/<int:enrollment_id>", methods=["DELETE"])
@jwt_required()
def delete_enrollment(enrollment_id):
    enrollment = db.session.get(Enrollment, enrollment_id)
    if not enrollment:
        return jsonify({"message": "Enrollment not found"}), 404

    db.session.delete(enrollment)
    db.session.commit()
    return jsonify({"message": "Enrollment removed successfully"}), 200
