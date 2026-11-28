# Civic Sathi — Flask backend integration

This package contains the supplied Civic Sathi frontend, connected to a Python Flask REST API. The original two-profile design and existing dashboard workflows are retained; the frontend now uses API responses instead of localStorage complaint records.

## Project structure

```text
Civic-Sathi/
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── complaints.py
│   │   └── dashboard.py
│   ├── data/
│   │   ├── __init__.py
│   │   └── dummy_data.py
│   └── uploads/             # uploaded issue photos
└── README.md
```

## Requirements

- Python 3.10 or newer
- A modern browser
- VS Code Live Server (recommended) or another local static web server

## Run the backend

Open a terminal in `Civic-Sathi/backend`:

```bash
python -m venv .venv
```

Activate it:

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
source .venv/bin/activate
```

Install and run:

```bash
pip install -r requirements.txt
python app.py
```

The API will be available at `http://127.0.0.1:5000`. Check `http://127.0.0.1:5000/api/health` for the health response. Keep this terminal running.

## Run the frontend

Open `Civic-Sathi/frontend` in VS Code and launch `index.html` with Live Server. The frontend defaults to `http://127.0.0.1:5000/api` for its backend. If your Flask server uses another address, set `window.CIVIC_SATHI_API` before `js/app.js` loads, for example:

```html
<script>window.CIVIC_SATHI_API = "http://127.0.0.1:5000/api";</script>
<script src="js/app.js"></script>
```

Do not open the HTML with `file://`; use Live Server so browser requests work consistently.

## Demo accounts

| Profile | Email | Password |
|---|---|---|
| Citizen — Aarav Sharma | `citizen@civicsathi.in` | `citizen123` |
| Citizen — Priya Verma | `priya@civicsathi.in` | `citizen123` |
| Municipal authority — Rakesh Joshi | `officer@imc.gov.in` | `officer123` |

Citizens can also create a citizen account from the login screen. Authority accounts are provisioned as demo accounts; public registration cannot create an authority account.

## API documentation

All JSON responses include `success`. Protected endpoints require `Authorization: Bearer <token>` from login or registration. Send JSON with `Content-Type: application/json`.

| Method | Endpoint | Role | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a citizen |
| POST | `/api/auth/login` | Public | Login with `role`, `email`, `password` |
| GET | `/api/auth/me` | Both | Get current user |
| POST | `/api/auth/logout` | Both | Revoke current demo token |
| POST | `/api/complaints` | Citizen | Submit a complaint |
| GET | `/api/complaints` | Both | List own complaints (citizen) or all (authority) |
| GET | `/api/complaints/<id>` | Both | Get a complaint subject to role ownership |
| PATCH | `/api/complaints/<id>/status` | Authority | Update status and add a history remark |
| PATCH | `/api/complaints/<id>/priority` | Authority | Assign Low, Medium or High priority |
| GET | `/api/dashboard` | Both | Role-scoped dashboard statistics |
| POST | `/api/classify` | Both | Prototype keyword-based category suggestion |
| GET | `/api/health` | Public | Health check |
| POST | `/api/demo/reset` | Public | Reset in-memory demo data (development only) |

### Complaint submission JSON

```json
{
  "title": "Large pothole near the crossing",
  "category": "Pothole / Road damage",
  "description": "The road surface is damaged near the main crossing.",
  "area": "Vijay Nagar, Scheme 54",
  "lat": "22.7196",
  "lng": "75.8577",
  "photo": "data:image/jpeg;base64,..."
}
```

`photo` is optional. The frontend resizes uploaded photos before sending; the API validates image type and size and stores them in `backend/uploads/`. A complaint is created with `Pending` status and `Medium` priority.

### Example login response

```json
{
  "success": true,
  "user": {"id": "M-001", "role": "municipal", "name": "Rakesh Joshi", "email": "officer@imc.gov.in"},
  "token": "<demo-session-token>"
}
```

### Example complaint list response

```json
{
  "success": true,
  "count": 1,
  "complaints": [
    {
      "id": "CS-1028",
      "citizenId": "U-101",
      "citizenName": "Aarav Sharma",
      "title": "Pothole / Road damage",
      "category": "Pothole / Road damage",
      "description": "Road surface damaged near the main crossing.",
      "area": "Vijay Nagar, Scheme 54",
      "priority": "High",
      "status": "Pending",
      "history": [{"status": "Submitted", "at": "2026-11-21T00:00:00+00:00"}]
    }
  ]
}
```

### Authority status update JSON

```json
{
  "status": "In Progress",
  "note": "Assigned to the ward maintenance team."
}
```

### Priority update JSON

```json
{
  "priority": "High",
  "note": "Urgent due to traffic impact."
}
```

### Example using curl

```bash
# Register a citizen (optional)
curl -X POST http://127.0.0.1:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Demo Citizen","email":"newcitizen@example.in","password":"demo123"}'

# Login as municipal authority
curl -X POST http://127.0.0.1:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"role":"municipal","email":"officer@imc.gov.in","password":"officer123"}'

# Use the returned token in protected calls
curl http://127.0.0.1:5000/api/complaints \
  -H "Authorization: Bearer YOUR_TOKEN"

# Update a complaint
curl -X PATCH http://127.0.0.1:5000/api/complaints/CS-1028/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"In Progress","note":"Team assigned for inspection."}'
```

## Data and prototype limitations

- Users, sessions, complaints and history are held in Python memory. Restarting Flask resets them to the sample records; this is intentional because no database was requested.
- Uploaded photos are files in `backend/uploads/` and remain on disk across a server restart. The complaint records that refer to them are in memory and reset on restart.
- Passwords are plain-text demo passwords and tokens are in-memory. This is **not production authentication**. Do not deploy this prototype publicly. A production system needs password hashing, persistent storage, secure session handling, authorization hardening, rate limiting, CSRF strategy where applicable, and managed file storage.
- The `/api/demo/reset` endpoint is intentionally unauthenticated for local demonstrations. Remove or protect it before any deployment.
- Flask debug mode is enabled for local development only. Turn it off outside development.
- `GET /api/complaints` supports `q`, `category`, `location`, `status`, and `priority` query parameters. Citizens are always restricted to their own records by the backend, regardless of query parameters.

## Automated API tests

After installing the requirements, run these from the `backend` folder:

```bash
python -m unittest test_api.py -v
```

The tests cover citizen data isolation, citizen permission denial, authority status/priority updates, citizen-visible history synchronization, and the public health check.

## End-to-end demo flow

1. Start Flask and open the frontend using Live Server.
2. Log in as Aarav and submit a complaint with a title, category, description, area and optional photo.
3. Log out and log in as the municipal authority.
4. Open Manage complaints, view the complaint, set priority/status and add a remark.
5. Log out and sign in as Aarav again. The citizen's complaint tracking page shows the updated status and history.

The UI refreshes the active dashboard periodically so changes made in another session are picked up without a manual reload.
