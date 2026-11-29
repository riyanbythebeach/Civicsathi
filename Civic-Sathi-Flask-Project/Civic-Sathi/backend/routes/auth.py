from flask import Blueprint, request, jsonify, g
from auth_utils import issue_token, revoke_token
from data import supabase_repo as repo

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
def register():
    body = request.get_json(silent=True) or {}
    name, email, password = (str(body.get(k, "")).strip() for k in ("name", "email", "password"))
    if len(name) < 2 or "@" not in email or len(password) < 6:
        return jsonify(success=False, message="Enter a name, valid email and password of at least 6 characters."), 400
    if repo.get_profile_by_email(email):
        return jsonify(success=False, message="An account with this email already exists."), 409
    profile = repo.create_profile(name, email, password, role="citizen")
    token = issue_token(profile["id"], profile["role"])
    return jsonify(success=True, user=repo.public_user(profile), token=token), 201


@auth_bp.post("/login")
def login():
    body = request.get_json(silent=True) or {}
    db_role = repo.api_role_to_db(str(body.get("role", "")).strip())
    email = str(body.get("email", "")).strip().lower()
    password = str(body.get("password", ""))
    if not db_role or not email or not password:
        return jsonify(success=False, message="Incorrect email or password for this profile."), 401
    profile = repo.get_profile_by_email(email)
    if not profile or profile["role"] != db_role or not repo.verify_profile_password(profile, password):
        return jsonify(success=False, message="Incorrect email or password for this profile."), 401
    token = issue_token(profile["id"], profile["role"])
    return jsonify(success=True, user=repo.public_user(profile), token=token)


@auth_bp.get("/me")
def me():
    if not getattr(g, "current_user", None):
        return jsonify(success=False, message="Please log in."), 401
    return jsonify(success=True, user=repo.public_user(g.current_user))


@auth_bp.post("/logout")
def logout():
    token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
    revoke_token(token)
    return jsonify(success=True, message="Logged out.")
