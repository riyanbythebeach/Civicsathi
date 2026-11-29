import unittest
from app import app


class CivicSathiApiTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.client.post("/api/demo/reset")

    def login(self, role, email, password):
        response = self.client.post(
            "/api/auth/login",
            json={"role": role, "email": email, "password": password},
        )
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        return data["token"], data["user"]

    @staticmethod
    def headers(token):
        return {"Authorization": f"Bearer {token}"}

    def test_health_is_public(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertTrue(data["success"])
        self.assertTrue(data["supabaseConfigured"])

    def test_frontend_is_served_and_traversal_blocked(self):
        index_res = self.client.get("/")
        self.assertEqual(index_res.status_code, 200)
        self.assertIn(b"Civic Sathi", index_res.data)
        js_res = self.client.get("/js/app.js")
        self.assertEqual(js_res.status_code, 200)
        css_res = self.client.get("/css/style.css")
        self.assertEqual(css_res.status_code, 200)
        blocked = self.client.get("/../backend/.env")
        self.assertEqual(blocked.status_code, 404)

    def test_departments_loaded(self):
        response = self.client.get("/api/departments")
        self.assertEqual(response.status_code, 200)
        depts = response.get_json()["departments"]
        self.assertGreaterEqual(len(depts), 6)

    def test_citizen_sees_only_own_complaints(self):
        token, user = self.login("citizen", "citizen@civicsathi.in", "citizen123")
        response = self.client.get("/api/complaints", headers=self.headers(token))
        self.assertEqual(response.status_code, 200)
        complaints = response.get_json()["complaints"]
        self.assertGreater(len(complaints), 0)
        self.assertTrue(all(c["citizenId"] == user["id"] for c in complaints))

    def test_citizen_cannot_update_status(self):
        token, _ = self.login("citizen", "citizen@civicsathi.in", "citizen123")
        complaints = self.client.get("/api/complaints", headers=self.headers(token)).get_json()["complaints"]
        cid = complaints[0]["id"]
        response = self.client.patch(
            f"/api/complaints/{cid}/status",
            json={"status": "Resolved"},
            headers=self.headers(token),
        )
        self.assertEqual(response.status_code, 403)

    def test_authority_update_is_visible_to_citizen(self):
        citizen_token, _ = self.login("citizen", "citizen@civicsathi.in", "citizen123")
        created = self.client.post(
            "/api/complaints",
            json={
                "title": "Test streetlight outage",
                "category": "Streetlight issue",
                "description": "Streetlight near the main gate has stopped working.",
                "area": "Vijay Nagar",
            },
            headers=self.headers(citizen_token),
        )
        self.assertEqual(created.status_code, 201)
        cid = created.get_json()["complaint"]["id"]

        authority_token, _ = self.login("municipal", "officer@imc.gov.in", "officer123")
        updated = self.client.patch(
            f"/api/complaints/{cid}/status",
            json={"status": "In Progress", "note": "Team assigned."},
            headers=self.headers(authority_token),
        )
        self.assertEqual(updated.status_code, 200)

        detail = self.client.get(f"/api/complaints/{cid}", headers=self.headers(citizen_token)).get_json()["complaint"]
        self.assertEqual(detail["status"], "In Progress")
        self.assertEqual(detail["history"][-1]["note"], "Team assigned.")

    def test_authority_can_assign_priority(self):
        authority_token, _ = self.login("municipal", "officer@imc.gov.in", "officer123")
        complaints = self.client.get("/api/complaints", headers=self.headers(authority_token)).get_json()["complaints"]
        cid = complaints[0]["id"]
        target_priority = "Low" if complaints[0]["priority"] != "Low" else "Medium"
        response = self.client.patch(
            f"/api/complaints/{cid}/priority",
            json={"priority": target_priority},
            headers=self.headers(authority_token),
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["complaint"]["priority"], target_priority)

    def test_cors_preflight_allows_options(self):
        response = self.client.open(
            "/api/complaints",
            method="OPTIONS",
            headers={
                "Origin": "http://127.0.0.1:8080",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "Authorization, Content-Type",
            },
        )
        self.assertEqual(response.status_code, 200)

    def test_validation_rejects_invalid_complaint(self):
        token, _ = self.login("citizen", "citizen@civicsathi.in", "citizen123")
        response = self.client.post(
            "/api/complaints",
            json={"title": "Hi", "category": "Invalid", "description": "short", "area": "A"},
            headers=self.headers(token),
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.get_json()["success"])

    def test_dashboards_are_role_scoped(self):
        cit_token, _ = self.login("citizen", "citizen@civicsathi.in", "citizen123")
        auth_token, _ = self.login("municipal", "officer@imc.gov.in", "officer123")
        cit_dash = self.client.get("/api/dashboard", headers=self.headers(cit_token)).get_json()
        auth_dash = self.client.get("/api/dashboard", headers=self.headers(auth_token)).get_json()
        self.assertTrue(cit_dash["success"] and auth_dash["success"])
        self.assertGreaterEqual(auth_dash["total"], cit_dash["total"])

    def test_logout_revokes_token(self):
        token, _ = self.login("citizen", "citizen@civicsathi.in", "citizen123")
        self.assertEqual(self.client.get("/api/auth/me", headers=self.headers(token)).status_code, 200)
        self.assertEqual(self.client.post("/api/auth/logout", headers=self.headers(token)).status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me", headers=self.headers(token)).status_code, 401)


if __name__ == "__main__":
    unittest.main(verbosity=2)
