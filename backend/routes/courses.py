from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy.exc import IntegrityError
from decimal import Decimal

from database import db
from model import Course, Module, Lesson, Enrollment, LessonProgress, User

courses_bp = Blueprint("courses", __name__)

# GET ALL COURSES (PUBLIC & FILTERABLE)
@courses_bp.route("/", methods=["GET"])
def get_courses():
    category = request.args.get("category")
    status = request.args.get("status")

    query = Course.query
    if category and category != "All":
        query = query.filter_by(category=category)
    if status and status != "All":
        query = query.filter_by(status=status)

    courses = query.order_by(Course.id.desc()).all()
    return jsonify([c.to_dict() for c in courses]), 200


# GET SINGLE COURSE WITH MODULES & LESSONS
@courses_bp.route("/<int:course_id>", methods=["GET"])
def get_course(course_id):
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    return jsonify(course.to_dict(include_modules=True)), 200


# CREATE COURSE (ADMIN)
@courses_bp.route("/", methods=["POST"])
@jwt_required()
def add_course():
    data = request.get_json() or {}
    name = data.get("name")
    code = data.get("code")
    category = data.get("category", "General")

    if not name or not code:
        return jsonify({"message": "Course name and code are required"}), 400

    course = Course(
        name=name.strip(),
        code=code.strip().upper(),
        category=category,
        duration=data.get("duration", "4 Weeks"),
        fee=Decimal(str(data.get("fee", 0))),
        thumbnail_url=data.get("thumbnail_url"),
        description=data.get("description", "Free course on StudentHub."),
        status=data.get("status", "Active")
    )

    try:
        db.session.add(course)
        db.session.commit()
        return jsonify({
            "message": "Course created successfully",
            "course": course.to_dict()
        }), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({"message": "Course code already exists"}), 409
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Failed to create course: {str(e)}"}), 500


# UPDATE COURSE (ADMIN)
@courses_bp.route("/<int:course_id>", methods=["PUT"])
@jwt_required()
def update_course(course_id):
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    data = request.get_json() or {}
    if "name" in data: course.name = data["name"]
    if "code" in data: course.code = data["code"].strip().upper()
    if "category" in data: course.category = data["category"]
    if "duration" in data: course.duration = data["duration"]
    if "description" in data: course.description = data["description"]
    if "thumbnail_url" in data: course.thumbnail_url = data["thumbnail_url"]
    if "status" in data: course.status = data["status"]
    if "fee" in data: course.fee = Decimal(str(data["fee"]))

    try:
        db.session.commit()
        return jsonify({
            "message": "Course updated successfully",
            "course": course.to_dict()
        }), 200
    except IntegrityError:
        db.session.rollback()
        return jsonify({"message": "Course code already exists"}), 409


# DELETE COURSE (ADMIN)
@courses_bp.route("/<int:course_id>", methods=["DELETE"])
@jwt_required()
def delete_course(course_id):
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    db.session.delete(course)
    db.session.commit()
    return jsonify({"message": "Course and related lessons deleted"}), 200


# --- MODULE MANAGEMENT ---

# ADD MODULE TO COURSE
@courses_bp.route("/<int:course_id>/modules", methods=["POST"])
@jwt_required()
def add_module(course_id):
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    data = request.get_json() or {}
    title = data.get("title")
    if not title:
        return jsonify({"message": "Module title is required"}), 400

    order_index = len(course.modules) + 1
    new_module = Module(
        course_id=course_id,
        title=title.strip(),
        description=data.get("description", ""),
        order_index=data.get("order_index", order_index)
    )

    try:
        db.session.add(new_module)
        db.session.commit()
        return jsonify({
            "message": "Module created",
            "module": new_module.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Failed to add module: {str(e)}"}), 500


# DELETE MODULE
@courses_bp.route("/modules/<int:module_id>", methods=["DELETE"])
@jwt_required()
def delete_module(module_id):
    mod = db.session.get(Module, module_id)
    if not mod:
        return jsonify({"message": "Module not found"}), 404

    db.session.delete(mod)
    db.session.commit()
    return jsonify({"message": "Module deleted"}), 200


# --- LESSON MANAGEMENT (Videos + PDF Notes) ---

# ADD LESSON TO MODULE
@courses_bp.route("/modules/<int:module_id>/lessons", methods=["POST"])
@jwt_required()
def add_lesson(module_id):
    mod = db.session.get(Module, module_id)
    if not mod:
        return jsonify({"message": "Module not found"}), 404

    data = request.get_json() or {}
    title = data.get("title")
    if not title:
        return jsonify({"message": "Lesson title is required"}), 400

    order_index = len(mod.lessons) + 1
    lesson = Lesson(
        module_id=module_id,
        title=title.strip(),
        content=data.get("content", ""),
        video_url=data.get("video_url", ""),
        pdf_url=data.get("pdf_url", ""),
        order_index=data.get("order_index", order_index)
    )

    try:
        db.session.add(lesson)
        db.session.commit()
        return jsonify({
            "message": "Lesson added successfully",
            "lesson": lesson.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": f"Failed to save lesson: {str(e)}"}), 500


# DELETE LESSON
@courses_bp.route("/lessons/<int:lesson_id>", methods=["DELETE"])
@jwt_required()
def delete_lesson(lesson_id):
    lesson = db.session.get(Lesson, lesson_id)
    if not lesson:
        return jsonify({"message": "Lesson not found"}), 404

    db.session.delete(lesson)
    db.session.commit()
    return jsonify({"message": "Lesson deleted"}), 200


# --- STUDENT LEARNING & PROGRESS ---

# MARK LESSON COMPLETED
@courses_bp.route("/lessons/<int:lesson_id>/complete", methods=["POST"])
@jwt_required()
def complete_lesson(lesson_id):
    user_id = int(get_jwt_identity())
    lesson = db.session.get(Lesson, lesson_id)
    if not lesson:
        return jsonify({"message": "Lesson not found"}), 404

    progress = LessonProgress.query.filter_by(
        user_id=user_id,
        lesson_id=lesson_id
    ).first()

    if not progress:
        progress = LessonProgress(user_id=user_id, lesson_id=lesson_id, completed=True)
        db.session.add(progress)
    else:
        progress.completed = True

    db.session.commit()

    # Recalculate enrollment progress
    course = lesson.module.course
    total_lessons = sum(len(m.lessons) for m in course.modules)
    if total_lessons > 0:
        lesson_ids = [l.id for m in course.modules for l in m.lessons]
        completed_count = LessonProgress.query.filter(
            LessonProgress.user_id == user_id,
            LessonProgress.lesson_id.in_(lesson_ids),
            LessonProgress.completed == True
        ).count()

        enrollment = Enrollment.query.filter_by(
            user_id=user_id,
            course_id=course.id
        ).first()

        if enrollment:
            enrollment.progress_percentage = int((completed_count / total_lessons) * 100)
            if enrollment.progress_percentage >= 100:
                enrollment.status = "Completed"
            db.session.commit()

    return jsonify({
        "message": "Lesson marked as completed",
        "completed": True
    }), 200


# GET USER PROGRESS FOR A COURSE
@courses_bp.route("/<int:course_id>/progress", methods=["GET"])
@jwt_required()
def get_course_progress(course_id):
    user_id = int(get_jwt_identity())
    course = db.session.get(Course, course_id)
    if not course:
        return jsonify({"message": "Course not found"}), 404

    lesson_ids = [l.id for m in course.modules for l in m.lessons]
    completed_progress = LessonProgress.query.filter(
        LessonProgress.user_id == user_id,
        LessonProgress.lesson_id.in_(lesson_ids),
        LessonProgress.completed == True
    ).all()

    completed_lesson_ids = [p.lesson_id for p in completed_progress]

    enrollment = Enrollment.query.filter_by(user_id=user_id, course_id=course_id).first()

    return jsonify({
        "course_id": course_id,
        "is_enrolled": enrollment is not None,
        "progress_percentage": enrollment.progress_percentage if enrollment else 0,
        "completed_lesson_ids": completed_lesson_ids
    }), 200
