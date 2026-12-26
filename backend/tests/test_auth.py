from datetime import timedelta

from flask_jwt_extended import create_access_token


def test_account(user):
    assert user.get("/api/auth/me").json["name"] == "Asha"
    assert user.patch("/api/auth/me", json={"name": "Sam"}).json["name"] == "Sam"
    credentials = dict(email="ASHA@example.org", password="incorrect")
    assert user.post("/api/auth/register", json=dict(name="B", **credentials)).status_code == 409
    assert user.post("/api/auth/login", json=credentials).status_code == 401
    assert user.get("/api/auth/me").json["name"] == "Sam"


def test_protection(client, app):
    for path in ("auth/me", "categories", "transactions", "budgets", "dashboard/summary",
                 "reports/summary", "analytics/category-wise", "analytics/monthly-trends",
                 "analytics/income-vs-expenses"):
        assert client.get("/api/" + path).status_code == 401
    with app.app_context():
        expired = create_access_token(identity="1", expires_delta=timedelta(minutes=-2))
    for token in (expired, "invalid"):
        response = client.get("/api/auth/me", headers={"Authorization": "Bearer " + token})
        assert response.status_code == 401
        assert response.json["error"]["status"] == 401
    assert client.get("/api/health").json == {"status": "ok"}
