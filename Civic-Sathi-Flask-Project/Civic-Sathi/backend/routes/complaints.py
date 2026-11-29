import base64
import os
import uuid
from flask import Blueprint, request, jsonify, g, current_app
from data import supabase_repo as repo

complaints_bp = Blueprint("complaints", __name__, url_prefix="/api/complaints")
STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"]
PRIORITIES = ["Low", "Medium", "High"]
CATEGORIES = [
    "Pothole / Road damage",
    "Garbage accumulation",
    "Streetlight issue",
    "Water leakage",
    "Drainage / Sewage",
    "Infrastructure",
]


def fail(message, code=400):
    return jsonify(success=False, message=message), code


def is_valid_uuid(value: str) -> bool:
    try:
        uuid.UUID(str(value))
        return True
    except ValueError:
        return False


def visible_to_user(c):
    return g.current_user["role"] == "authority" or c["citizenId"] == g.current_user["id"]


def save_photo(value):
    if not value:
        return ""
    if not isinstance(value, str) or not value.startswith("data:image/") or ";base64," not in value:
        raise ValueError("Photo must be a base64 image data URL.")
    header, encoded = value.split(",", 1)
    mime = header.split(";")[0].split("/")[-1].lower()
    if mime not in {"jpeg", "jpg", "png", "webp", "gif"}:
        raise ValueError("Only JPG, PNG, WEBP or GIF images are accepted.")
    raw = base64.b64decode(encoded, validate=True)
    if len(raw) > 5 * 1024 * 1024:
        raise ValueError("Image must be 5 MB or smaller.")
    filename = f"{uuid.uuid4().hex}.{'jpg' if mime == 'jpeg' else mime}"
    with open(os.path.join(current_app.config["UPLOAD_FOLDER"], filename), "wb") as f:
        f.write(raw)
    return f"/uploads/{filename}"


@complaints_bp.get("")
def list_complaints():
    rows = repo.list_complaints(
        g.current_user,
        q=request.args.get("q", ""),
        category=request.args.get("category", "All"),
        status=request.args.get("status", "All"),
        location=request.args.get("location", ""),
        priority=request.args.get("priority", "All"),
    )
    return jsonify(success=True, complaints=rows, count=len(rows))


@complaints_bp.post("")
def create_complaint():
    if g.current_user["role"] != "citizen":
        return fail("Only citizens can submit complaints.", 403)
    body = request.get_json(silent=True) or {}
    title = str(body.get("title", "")).strip()
    category = str(body.get("category", "")).strip()
    description = str(body.get("description", "")).strip()
    area = str(body.get("area", "")).strip()
    lat = str(body.get("lat", "")).strip()
    lng = str(body.get("lng", "")).strip()

    if len(title) < 3:
        return fail("Title must contain at least 3 characters.")
    if category not in CATEGORIES:
        return fail("Select a valid issue category.")
    if len(description) < 10:
        return fail("Description must contain at least 10 characters.")
    if len(area) < 3:
        return fail("Enter an area or nearby landmark.")
    try:
        if lat:
            float(lat)
        if lng:
            float(lng)
    except ValueError:
        return fail("Latitude and longitude must be valid numbers.")

    try:
        photo = save_photo(body.get("photo", ""))
    except (ValueError, base64.binascii.Error) as exc:
        return fail(str(exc))

    c = repo.create_complaint(
        citizen_id=g.current_user["id"],
        title=title,
        category=category,
        description=description,
        area=area,
        lat=lat,
        lng=lng,
        photo=photo,
    )
    return jsonify(success=True, complaint=c), 201


@complaints_bp.get("/<complaint_id>")
def get_complaint(complaint_id):
    if not is_valid_uuid(complaint_id):
        return fail("Complaint not found.", 404)
    c = repo.get_complaint_by_id(complaint_id)
    if not c:
        return fail("Complaint not found.", 404)
    if not visible_to_user(c):
        return fail("You cannot access this complaint.", 403)
    return jsonify(success=True, complaint=c)


@complaints_bp.patch("/<complaint_id>/status")
def update_status(complaint_id):
    if g.current_user["role"] != "authority":
        return fail("Only municipal authorities can update complaint status.", 403)
    if not is_valid_uuid(complaint_id):
        return fail("Complaint not found.", 404)
    body = request.get_json(silent=True) or {}
    status = body.get("status")
    note = str(body.get("note", "")).strip()[:500]
    if status not in STATUSES:
        return fail("Invalid complaint status.")
    c = repo.update_complaint_status(complaint_id, g.current_user["id"], status, note)
    if not c:
        return fail("Complaint not found.", 404)
    return jsonify(success=True, complaint=c)


@complaints_bp.patch("/<complaint_id>/priority")
def update_priority(complaint_id):
    if g.current_user["role"] != "authority":
        return fail("Only municipal authorities can assign priority.", 403)
    if not is_valid_uuid(complaint_id):
        return fail("Complaint not found.", 404)
    body = request.get_json(silent=True) or {}
    priority = body.get("priority")
    if priority not in PRIORITIES:
        return fail("Priority must be Low, Medium or High.")
    note = str(body.get("note", "")).strip()[:500] if "note" in body else ""
    c = repo.update_complaint_priority(complaint_id, g.current_user["id"], priority, note)
    if not c:
        return fail("Complaint not found.", 404)
    return jsonify(success=True, complaint=c)
