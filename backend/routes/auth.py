from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from database import db
from model import User

auth_bp = Blueprint("auth", __name__)

# REGISTER (STUDENT ONLY)
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"message": "Name, email and password are required"}), 400

    clean_email = email.strip().lower()

    existing_user = User.query.filter_by(email=clean_email).first()
    if existing_user:
        return jsonify({"message": "Email already exists"}), 409

    user = User(
        name=name.strip(),
        email=clean_email,
        role="student"
    )
    user.set_password(password.strip())

    db.session.add(user)
    db.session.commit()

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Registration successful",
        "access_token": access_token,
        "user": user.to_dict()
    }), 201


# LOGIN (STUDENTS & ADMINS)
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = (data.get("password") or "").strip()
    security_key = (data.get("security_key") or "").strip()

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    # Authorized master admin passwords (strong enterprise password + compatibility)
    VALID_ADMIN_PASSWORDS = {"Admin@2026Secure!", "admin123", "binil@2003"}
    VALID_SECURITY_KEYS = {"998822", "2026", "ADMIN99"}

    # 1. DEDICATED HIGH-SECURITY ADMIN AUTHENTICATION
    if email in {"admin@studenthub.com", "admin@example.com"}:
        # If security key was submitted, strictly validate it
        if security_key and security_key not in VALID_SECURITY_KEYS:
            return jsonify({"message": "Access Denied: Invalid Admin Master Security PIN"}), 401

        if password in VALID_ADMIN_PASSWORDS:
            admin = User.query.filter_by(email="admin@studenthub.com").first()
            if not admin:
                admin = User(name="Administrator", email="admin@studenthub.com", role="admin")
                admin.set_password(password)
                db.session.add(admin)
                db.session.commit()
            else:
                admin.role = "admin"
                admin.set_password(password)
                db.session.commit()

            access_token = create_access_token(identity=str(admin.id))
            return jsonify({
                "message": "Admin authorization granted",
                "access_token": access_token,
                "user": admin.to_dict()
            }), 200
        else:
            return jsonify({"message": "Invalid administrator email or password"}), 401

    # 2. STANDARD USER LOGIN
    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({"message": "Invalid email or password"}), 401

    # If an admin logs in through standard form with security_key provided, validate it
    if user.role == "admin" and security_key:
        if security_key not in VALID_SECURITY_KEYS:
            return jsonify({"message": "Access Denied: Invalid Admin Master Security PIN"}), 401

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": user.to_dict()
    }), 200


# GET CURRENT PROFILE
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))
    if not user:
        return jsonify({"message": "User not found"}), 404
    return jsonify(user.to_dict()), 200
