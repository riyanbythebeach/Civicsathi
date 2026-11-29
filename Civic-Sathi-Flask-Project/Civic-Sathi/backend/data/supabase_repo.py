from datetime import datetime, timedelta, timezone
from werkzeug.security import check_password_hash, generate_password_hash
from supabase_client import get_supabase

CATEGORY_TO_DEPARTMENT = {
    "Pothole / Road damage": "Roads and Infrastructure",
    "Garbage accumulation": "Sanitation",
    "Water leakage": "Water Supply",
    "Drainage / Sewage": "Drainage",
    "Streetlight issue": "Street Lighting",
    "Infrastructure": "Public Works",
}

DEMO_PROFILES = [
    {"full_name": "Aarav Sharma", "email": "citizen@civicsathi.in", "password": "citizen123", "role": "citizen"},
    {"full_name": "Priya Verma", "email": "priya@civicsathi.in", "password": "citizen123", "role": "citizen"},
    {"full_name": "Rakesh Joshi", "email": "officer@imc.gov.in", "password": "officer123", "role": "authority"},
]

DEMO_COMPLAINTS = [
    ("Pothole / Road damage", "Vijay Nagar, Scheme 54", "2026-11-21", "Pending", "Road surface damaged near the main crossing.", "citizen@civicsathi.in", "High"),
    ("Garbage accumulation", "Palasia Square", "2026-11-20", "In Progress", "Waste collection required near the bus stop.", "priya@civicsathi.in", "Medium"),
    ("Streetlight issue", "Rau Main Road", "2026-11-19", "Resolved", "Streetlight not working near the public park.", "citizen@civicsathi.in", "Low"),
    ("Water leakage", "Bhawarkua, Main Road", "2026-11-18", "Pending", "Water leaking from roadside pipe.", "priya@civicsathi.in", "High"),
    ("Drainage / Sewage", "Annapurna Road", "2026-11-17", "In Progress", "Drainage cover needs attention.", "citizen@civicsathi.in", "Medium"),
    ("Garbage accumulation", "Sarafa Bazaar", "2026-11-15", "Resolved", "Overflowing dustbin near the food street.", "priya@civicsathi.in", "Low"),
    ("Pothole / Road damage", "AB Road, Geeta Bhawan", "2026-11-13", "Resolved", "Deep pothole slowing down traffic.", "citizen@civicsathi.in", "High"),
    ("Streetlight issue", "Mahalaxmi Nagar", "2026-11-10", "In Progress", "Two streetlights flicker on the inner road.", "priya@civicsathi.in", "Medium"),
    ("Infrastructure", "Old Palasia", "2026-11-08", "Rejected", "Request to repaint a private boundary wall.", "citizen@civicsathi.in", "Low"),
]

STATUS_NOTES = {
    "In Progress": "Assigned to the ward maintenance team.",
    "Resolved": "Work completed and verified on site.",
    "Rejected": "Outside municipal jurisdiction (private property).",
}


def db_role_to_api(role: str) -> str:
    """Map DB role ('authority') to frontend/API role ('municipal')."""
    return "municipal" if role == "authority" else "citizen"


def api_role_to_db(role: str) -> str | None:
    """Map frontend/API role ('municipal' or 'authority') to DB role."""
    if role in ("municipal", "authority"):
        return "authority"
    if role == "citizen":
        return "citizen"
    return None


def public_user(profile: dict) -> dict:
    return {
        "id": profile["id"],
        "role": db_role_to_api(profile["role"]),
        "name": profile["full_name"],
        "email": profile["email"],
    }


def list_departments() -> list[dict]:
    sb = get_supabase()
    res = sb.table("departments").select("id, name, description, created_at").order("name").execute()
    return res.data or []


def get_department_id_for_category(category: str) -> str | None:
    dept_name = CATEGORY_TO_DEPARTMENT.get(category)
    if not dept_name:
        return None
    sb = get_supabase()
    res = sb.table("departments").select("id").eq("name", dept_name).limit(1).execute()
    if res.data:
        return res.data[0]["id"]
    return None


def get_profile_by_email(email: str) -> dict | None:
    sb = get_supabase()
    res = sb.table("profiles").select("*").eq("email", email.strip().lower()).limit(1).execute()
    return res.data[0] if res.data else None


def get_profile_by_id(user_id: str) -> dict | None:
    sb = get_supabase()
    res = sb.table("profiles").select("*").eq("id", user_id).limit(1).execute()
    return res.data[0] if res.data else None


def create_profile(full_name: str, email: str, password: str, role: str = "citizen") -> dict:
    sb = get_supabase()
    payload = {
        "full_name": full_name.strip(),
        "email": email.strip().lower(),
        "password_hash": generate_password_hash(password),
        "role": api_role_to_db(role) or "citizen",
    }
    res = sb.table("profiles").insert(payload).execute()
    return res.data[0]


def verify_profile_password(profile: dict, password: str) -> bool:
    stored = profile.get("password_hash") or ""
    if stored.startswith(("scrypt:", "pbkdf2:")):
        return check_password_hash(stored, password)
    return stored == password


def _build_complaint_dto(row: dict, profiles_by_id: dict, depts_by_id: dict, history_rows: list[dict]) -> dict:
    citizen = profiles_by_id.get(row["citizen_id"], {})
    dept = depts_by_id.get(row.get("department_id"), {})
    created_at = row["created_at"]

    history = [{"status": "Submitted", "at": created_at}, {"status": "Pending", "at": created_at}]
    latest_remark = ""
    for h in sorted(history_rows, key=lambda x: x["created_at"]):
        actor = profiles_by_id.get(h["changed_by"], {})
        remark = h.get("remark") or ""
        if remark:
            latest_remark = remark
        status_label = h.get("new_status") or row["status"]
        # Avoid duplicating initial Pending entry if it's just the submission log
        if h.get("old_status") is None and status_label == "Pending":
            continue
        entry = {
            "status": status_label,
            "at": h["created_at"],
        }
        if actor.get("full_name"):
            entry["by"] = actor["full_name"]
        if remark:
            entry["note"] = remark
        history.append(entry)

    return {
        "id": row["id"],
        "citizenId": row["citizen_id"],
        "citizenName": citizen.get("full_name", "Citizen"),
        "departmentId": row.get("department_id"),
        "departmentName": dept.get("name", ""),
        "title": row["title"],
        "category": row["category"],
        "description": row["description"],
        "area": row["area"],
        "lat": "" if row.get("latitude") is None else str(row["latitude"]),
        "lng": "" if row.get("longitude") is None else str(row["longitude"]),
        "photo": row.get("image_path") or "",
        "createdAt": created_at,
        "updatedAt": row.get("updated_at") or created_at,
        "priority": row["priority"],
        "status": row["status"],
        "authorityRemarks": latest_remark,
        "history": history,
    }


def _hydrate_complaints(rows: list[dict]) -> list[dict]:
    if not rows:
        return []
    sb = get_supabase()
    complaint_ids = [r["id"] for r in rows]

    history_res = (
        sb.table("complaint_history")
        .select("*")
        .in_("complaint_id", complaint_ids)
        .order("created_at")
        .execute()
    )
    history_rows = history_res.data or []
    history_by_cid: dict[str, list[dict]] = {}
    profile_ids = {r["citizen_id"] for r in rows if r.get("citizen_id")}
    for h in history_rows:
        history_by_cid.setdefault(h["complaint_id"], []).append(h)
        if h.get("changed_by"):
            profile_ids.add(h["changed_by"])

    profiles_res = sb.table("profiles").select("id, full_name, email, role").in_("id", list(profile_ids)).execute()
    profiles_by_id = {p["id"]: p for p in (profiles_res.data or [])}
    depts_by_id = {d["id"]: d for d in list_departments()}

    return [
        _build_complaint_dto(r, profiles_by_id, depts_by_id, history_by_cid.get(r["id"], []))
        for r in rows
    ]


def list_complaints(user: dict, q: str = "", category: str = "All", status: str = "All", location: str = "", priority: str = "All") -> list[dict]:
    sb = get_supabase()
    query = sb.table("complaints").select("*").order("created_at", desc=True)
    if user["role"] != "authority":
        query = query.eq("citizen_id", user["id"])
    if category != "All":
        query = query.eq("category", category)
    if status != "All":
        query = query.eq("status", status)
    if priority != "All":
        query = query.eq("priority", priority)

    rows = query.execute().data or []
    hydrated = _hydrate_complaints(rows)

    q_low = q.strip().lower()
    loc_low = location.strip().lower()
    if q_low:
        hydrated = [
            c for c in hydrated
            if q_low in " ".join(str(c.get(k, "")) for k in ("id", "title", "category", "area", "citizenName")).lower()
        ]
    if loc_low:
        hydrated = [c for c in hydrated if loc_low in c["area"].lower()]
    return hydrated


def get_complaint_by_id(complaint_id: str) -> dict | None:
    sb = get_supabase()
    res = sb.table("complaints").select("*").eq("id", complaint_id).limit(1).execute()
    if not res.data:
        return None
    return _hydrate_complaints(res.data)[0]


def create_complaint(citizen_id: str, title: str, category: str, description: str, area: str, lat: str = "", lng: str = "", photo: str = "") -> dict:
    sb = get_supabase()
    dept_id = get_department_id_for_category(category)
    now = datetime.now(timezone.utc).isoformat()
    payload = {
        "citizen_id": citizen_id,
        "department_id": dept_id,
        "title": title,
        "category": category,
        "description": description,
        "area": area,
        "latitude": float(lat) if lat.strip() else None,
        "longitude": float(lng) if lng.strip() else None,
        "status": "Pending",
        "priority": "Medium",
        "image_path": photo or None,
        "created_at": now,
        "updated_at": now,
    }
    res = sb.table("complaints").insert(payload).execute()
    created = res.data[0]
    sb.table("complaint_history").insert({
        "complaint_id": created["id"],
        "changed_by": citizen_id,
        "old_status": None,
        "new_status": "Pending",
        "old_priority": None,
        "new_priority": "Medium",
        "remark": "Complaint submitted",
        "created_at": now,
    }).execute()
    return get_complaint_by_id(created["id"])


def update_complaint_status(complaint_id: str, authority_id: str, new_status: str, note: str = "") -> dict | None:
    sb = get_supabase()
    res = sb.table("complaints").select("*").eq("id", complaint_id).limit(1).execute()
    if not res.data:
        return None
    current = res.data[0]
    now = datetime.now(timezone.utc).isoformat()
    if current["status"] != new_status or note:
        sb.table("complaints").update({"status": new_status, "updated_at": now}).eq("id", complaint_id).execute()
        sb.table("complaint_history").insert({
            "complaint_id": complaint_id,
            "changed_by": authority_id,
            "old_status": current["status"],
            "new_status": new_status,
            "old_priority": current["priority"],
            "new_priority": current["priority"],
            "remark": note or None,
            "created_at": now,
        }).execute()
    return get_complaint_by_id(complaint_id)


def update_complaint_priority(complaint_id: str, authority_id: str, new_priority: str, note: str = "") -> dict | None:
    sb = get_supabase()
    res = sb.table("complaints").select("*").eq("id", complaint_id).limit(1).execute()
    if not res.data:
        return None
    current = res.data[0]
    now = datetime.now(timezone.utc).isoformat()
    if current["priority"] != new_priority:
        sb.table("complaints").update({"priority": new_priority, "updated_at": now}).eq("id", complaint_id).execute()
        sb.table("complaint_history").insert({
            "complaint_id": complaint_id,
            "changed_by": authority_id,
            "old_status": current["status"],
            "new_status": current["status"],
            "old_priority": current["priority"],
            "new_priority": new_priority,
            "remark": note or f"Priority updated to {new_priority}",
            "created_at": now,
        }).execute()
    return get_complaint_by_id(complaint_id)


def get_dashboard_stats(user: dict) -> dict:
    rows = list_complaints(user)
    count = lambda st: sum(1 for c in rows if c["status"] == st)
    return {
        "total": len(rows),
        "pending": count("Pending"),
        "inProgress": count("In Progress"),
        "resolved": count("Resolved"),
        "rejected": count("Rejected"),
        "recent": rows[:4],
    }


def seed_demo_data_if_empty() -> dict:
    """Seed demo profiles and complaints only if those tables are currently empty."""
    sb = get_supabase()
    existing_profiles = sb.table("profiles").select("id, email, role").execute().data or []
    email_to_id = {p["email"].lower(): p["id"] for p in existing_profiles}

    if not existing_profiles:
        for p in DEMO_PROFILES:
            created = create_profile(p["full_name"], p["email"], p["password"], p["role"])
            email_to_id[created["email"].lower()] = created["id"]

    existing_complaints = sb.table("complaints").select("id").limit(1).execute().data or []
    if not existing_complaints and email_to_id:
        depts = {d["name"]: d["id"] for d in list_departments()}
        officer_id = email_to_id.get("officer@imc.gov.in") or next(iter(email_to_id.values()))
        for category, area, date_str, status, description, owner_email, priority in DEMO_COMPLAINTS:
            owner_id = email_to_id.get(owner_email.lower())
            if not owner_id:
                continue
            created_at = datetime.fromisoformat(date_str).replace(tzinfo=timezone.utc).isoformat()
            dept_id = depts.get(CATEGORY_TO_DEPARTMENT.get(category, ""))
            comp = sb.table("complaints").insert({
                "citizen_id": owner_id,
                "department_id": dept_id,
                "title": category,
                "category": category,
                "description": description,
                "area": area,
                "status": status,
                "priority": priority,
                "created_at": created_at,
                "updated_at": created_at,
            }).execute().data[0]
            if status != "Pending":
                follow_at = (datetime.fromisoformat(date_str) + timedelta(days=1)).replace(tzinfo=timezone.utc).isoformat()
                sb.table("complaint_history").insert({
                    "complaint_id": comp["id"],
                    "changed_by": officer_id,
                    "old_status": "Pending",
                    "new_status": status,
                    "old_priority": priority,
                    "new_priority": priority,
                    "remark": STATUS_NOTES.get(status, ""),
                    "created_at": follow_at,
                }).execute()

    return {"profiles_count": len(email_to_id), "seeded": not existing_complaints}
