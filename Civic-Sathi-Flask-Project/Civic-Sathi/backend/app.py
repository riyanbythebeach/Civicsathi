import os
from functools import wraps
from flask import Flask, request, jsonify, g, send_from_directory, abort
from flask_cors import CORS
from auth_utils import verify_token
from data import supabase_repo as repo
from routes.auth import auth_bp
from routes.complaints import complaints_bp
from routes.dashboard import dashboard_bp
from supabase_client import is_supabase_configured

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.abspath(os.path.join(BASE_DIR, "..", "frontend"))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY", "").strip() or "civic-sathi-dev-fallback-secret"
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["MAX_CONTENT_LENGTH"] = 7 * 1024 * 1024
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=False)

PUBLIC_API_PATHS = {
    "/api/auth/login",
    "/api/auth/register",
    "/api/demo/reset",
    "/api/health",
    "/api/departments",
}


@app.before_request
def load_current_user():
    g.current_user = None
    if request.method == "OPTIONS":
        return None
    if request.path.startswith("/api/") and request.path not in PUBLIC_API_PATHS:
        token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
        payload = verify_token(token)
        if payload:
            g.current_user = repo.get_profile_by_id(payload["uid"])


def require_auth(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not g.current_user:
            return jsonify(success=False, message="Please log in again."), 401
        return fn(*args, **kwargs)
    return wrapped


for blueprint in (auth_bp, complaints_bp, dashboard_bp):
    app.register_blueprint(blueprint)


@app.before_request
def enforce_auth():
    if request.method == "OPTIONS":
        return None
    if request.path.startswith("/api/") and request.path not in PUBLIC_API_PATHS:
        if not g.current_user:
            return jsonify(success=False, message="Please log in again."), 401


@app.get("/")
def serve_index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/<path:filename>")
def serve_frontend(filename):
    if filename == "api" or filename.startswith(("api/", "uploads/")):
        abort(404)
    target = os.path.abspath(os.path.join(FRONTEND_DIR, filename))
    if not target.startswith(FRONTEND_DIR + os.sep) or not os.path.isfile(target):
        abort(404)
    return send_from_directory(FRONTEND_DIR, filename)


@app.get("/uploads/<path:filename>")
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)


@app.get("/api/departments")
def get_departments():
    return jsonify(success=True, departments=repo.list_departments())


@app.post("/api/classify")
def classify():
    if not g.current_user:
        return jsonify(success=False, message="Please log in."), 401
    text = str((request.get_json(silent=True) or {}).get("text", "")).lower()
    rules = [
        ("Streetlight issue", ("streetlight", "street light", "lamp", "bulb", "dark")),
        ("Drainage / Sewage", ("drain", "sewage", "sewer", "manhole", "overflow")),
        ("Water leakage", ("leak", "pipe", "water", "tap")),
        ("Garbage accumulation", ("garbage", "waste", "trash", "litter", "dump", "dustbin")),
        ("Pothole / Road damage", ("pothole", "road", "crack", "crater")),
    ]
    category = next((name for name, words in rules if any(w in text for w in words)), None)
    return jsonify(success=True, category=category)


@app.post("/api/demo/reset")
def reset_demo():
    # Non-destructive: ensures demo accounts and sample complaints exist when tables are empty.
    result = repo.seed_demo_data_if_empty()
    return jsonify(success=True, message="Demo data is ready in Supabase.", **result)


@app.get("/api/health")
def health():
    return jsonify(
        success=True,
        service="Civic Sathi API",
        status="running",
        supabaseConfigured=is_supabase_configured(),
    )


@app.errorhandler(413)
def too_large(_):
    return jsonify(success=False, message="Request too large. Please use an image smaller than 5 MB."), 413


@app.errorhandler(404)
def not_found(_):
    if request.path.startswith("/api/"):
        return jsonify(success=False, message="API endpoint not found."), 404
    return jsonify(success=False, message="Not found."), 404


@app.errorhandler(Exception)
def handle_unexpected_error(exc):
    if request.path.startswith("/api/"):
        app.logger.exception("Unhandled API error: %s", exc)
        return jsonify(success=False, message="An unexpected server error occurred."), 500
    raise exc


def _seed_demo_on_startup():
    if is_supabase_configured():
        try:
            repo.seed_demo_data_if_empty()
        except Exception as exc:
            print(f"Warning: could not check/seed demo data on startup: {exc}")


_seed_demo_on_startup()

if __name__ == "__main__":
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "false").lower() in ("1", "true", "yes")
    app.run(host=host, port=port, debug=debug)
