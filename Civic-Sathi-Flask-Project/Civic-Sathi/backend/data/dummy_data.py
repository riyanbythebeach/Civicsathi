from datetime import datetime, timedelta, timezone

USERS = [
    {"id": "U-101", "role": "citizen", "name": "Aarav Sharma", "email": "citizen@civicsathi.in", "password": "citizen123"},
    {"id": "U-102", "role": "citizen", "name": "Priya Verma", "email": "priya@civicsathi.in", "password": "citizen123"},
    {"id": "M-001", "role": "municipal", "name": "Rakesh Joshi", "email": "officer@imc.gov.in", "password": "officer123"},
]

_seed = [
    ("CS-1028", "Pothole / Road damage", "Vijay Nagar, Scheme 54", "2026-11-21", "Pending", "Road surface damaged near the main crossing.", "U-101", "High"),
    ("CS-1027", "Garbage accumulation", "Palasia Square", "2026-11-20", "In Progress", "Waste collection required near the bus stop.", "U-102", "Medium"),
    ("CS-1026", "Streetlight issue", "Rau Main Road", "2026-11-19", "Resolved", "Streetlight not working near the public park.", "U-101", "Low"),
    ("CS-1025", "Water leakage", "Bhawarkua, Main Road", "2026-11-18", "Pending", "Water leaking from roadside pipe.", "U-102", "High"),
    ("CS-1024", "Drainage / Sewage", "Annapurna Road", "2026-11-17", "In Progress", "Drainage cover needs attention.", "U-101", "Medium"),
    ("CS-1023", "Garbage accumulation", "Sarafa Bazaar", "2026-11-15", "Resolved", "Overflowing dustbin near the food street.", "U-102", "Low"),
    ("CS-1022", "Pothole / Road damage", "AB Road, Geeta Bhawan", "2026-11-13", "Resolved", "Deep pothole slowing down traffic.", "U-101", "High"),
    ("CS-1021", "Streetlight issue", "Mahalaxmi Nagar", "2026-11-10", "In Progress", "Two streetlights flicker on the inner road.", "U-102", "Medium"),
    ("CS-1020", "Infrastructure", "Old Palasia", "2026-11-08", "Rejected", "Request to repaint a private boundary wall.", "U-101", "Low"),
]


def build_complaints():
    result = []
    for cid, category, area, date, status, description, owner, priority in _seed:
        user = next(u for u in USERS if u["id"] == owner)
        at = datetime.fromisoformat(date).replace(tzinfo=timezone.utc).isoformat()
        history = [{"status": "Submitted", "at": at}, {"status": "Pending", "at": at}]
        if status != "Pending":
            note = {
                "In Progress": "Assigned to the ward maintenance team.",
                "Resolved": "Work completed and verified on site.",
                "Rejected": "Outside municipal jurisdiction (private property).",
            }[status]
            history.append({"status": status, "at": (datetime.fromisoformat(date) + timedelta(days=1)).replace(tzinfo=timezone.utc).isoformat(), "by": "Municipal Authority", "note": note})
        result.append({
            "id": cid, "citizenId": owner, "citizenName": user["name"], "title": category,
            "category": category, "description": description, "area": area, "lat": "", "lng": "",
            "photo": "", "createdAt": at, "priority": priority, "status": status,
            "authorityRemarks": history[-1].get("note", ""), "history": history,
        })
    return result

COMPLAINTS = build_complaints()
TOKENS = {}
