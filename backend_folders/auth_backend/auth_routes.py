import hashlib
import secrets
import time
from flask import Blueprint, jsonify, request
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db
from models import User, LoginSession
auth_bp = Blueprint("auth", __name__)
SESSION_DURATION_SECONDS = 8 * 60 * 60
def public_user_details(user):
    return {"id": user.id, "username": user.username, "email": user.email, "role": user.role}
def hash_session_token(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()
def get_bearer_token():
    authorization = request.headers.get("Authorization", "")
    parts = authorization.split(None, 1)
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    return parts[1].strip()
def create_user_session(user):
    token = secrets.token_urlsafe(32)
    token_hash = hash_session_token(token)
    expires_at = int(time.time()) + SESSION_DURATION_SECONDS
    login_session = LoginSession(token_hash=token_hash, user_id=user.id, expires_at=expires_at)
    db.session.add(login_session)
    db.session.commit()
    return token
@auth_bp.post("/api/auth/register")
def register():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"detail": "Registration information is required."}), 400
    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    if not all(isinstance(value, str) for value in [username, email, password]):
        return jsonify({"detail": "Username, email, and password are required."}), 400
    username = username.strip().lower()
    email = email.strip().lower()
    if len(username) < 3 or len(username) > 30:
        return jsonify({"detail": "Username must be between 3 and 30 characters."}), 400
    if not username.replace("_", "").replace("-", "").isalnum():
        return jsonify({"detail": "Username can only contain letters, numbers, hyphens, and underscores."}), 400
    if len(email) > 255 or "@" not in email:
        return jsonify({"detail": "Please enter a valid email address."}), 400
    if len(password) < 8 or len(password) > 128:
        return jsonify({"detail": "Password must be between 8 and 128 characters."}), 400
    existing_user = User.query.filter(or_(User.username == username, User.email == email)).first()
    if existing_user:
        return jsonify({"detail": "Username or email is already registered."}), 409
    password_hash = generate_password_hash(password, method="pbkdf2:sha256:600000")
    new_user = User(username=username, email=email, password_hash=password_hash, role="customer")
    try:
        db.session.add(new_user)
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"detail": "Username or email is already registered."}), 409
    return jsonify({"message": "Account created successfully.", "user": public_user_details(new_user)}), 201
@auth_bp.post("/api/auth/login")
def login():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"detail": "Username and password are required."}), 400
    username = data.get("username")
    password = data.get("password")
    if not isinstance(username, str) or not isinstance(password, str):
        return jsonify({"detail": "Username and password are required."}), 400
    username = username.strip().lower()
    user = User.query.filter(or_(User.username == username, User.email == username)).first()
    if user is None or not check_password_hash(user.password_hash, password):
        return jsonify({"detail": "Invalid username or password."}), 401
    try:
        access_token = create_user_session(user)
    except Exception:
        db.session.rollback()
        return jsonify({"detail": "Unable to create login session."}), 500
    return jsonify({"message": "Login successful.", "access_token": access_token, "token_type": "bearer", "user": public_user_details(user)}), 200
@auth_bp.get("/api/auth/me")
def current_user():
    token = get_bearer_token()
    if not token:
        return jsonify({"detail": "Login required."}), 401
    token_hash = hash_session_token(token)
    login_session = LoginSession.query.filter_by(token_hash=token_hash).first()
    if login_session is None:
        return jsonify({"detail": "Invalid login session."}), 401
    if login_session.expires_at <= int(time.time()):
        db.session.delete(login_session)
        db.session.commit()
        return jsonify({"detail": "Login session has expired."}), 401
    return jsonify(public_user_details(login_session.user)), 200
@auth_bp.post("/api/auth/logout")
def logout():
    token = get_bearer_token()
    if not token:
        return jsonify({"detail": "Login required."}), 401
    token_hash = hash_session_token(token)
    login_session = LoginSession.query.filter_by(token_hash=token_hash).first()
    if login_session is None:
        return jsonify({"detail": "Invalid login session."}), 401
    db.session.delete(login_session)
    db.session.commit()
    return jsonify({"message": "Logged out successfully."}), 200
