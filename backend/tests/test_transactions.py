import pytest

URL = "/api/transactions"


def test_transactions(user, expense):
    created = user.post(URL, json=expense)
    assert created.status_code == 201
    path = URL + "/" + str(created.json["id"])
    assert user.get(path).json["amount_minor"] == 1015
    assert user.put(path, json={"amount": "0.01"}).json["amount_minor"] == 1
    assert user.put(path, json={"type": "income"}).status_code == 400
    user.post(URL, json=dict(expense, date="2024-01-01"))
    result = user.get(URL + "?sort=asc&per_page=1").json
    assert result["pages"] == 2 and result["items"][0]["date"] == "2024-01-01"
    query = f"?start_date=2024-02-01&type=expense&category_id={expense['category_id']}"
    assert user.get(URL + query).json["items"] == [user.get(path).json]
    assert user.get(URL + "?per_page=101").status_code == 400
    assert user.delete("/api/categories/" + str(expense["category_id"])).status_code == 409
    assert user.delete(path).status_code == 200
    assert user.get(path).status_code == 404


@pytest.mark.parametrize("value", ["0", "-1", "1.001", "NaN", "1e4", 1.2, True, None])
def test_invalid_amount(user, expense, value):
    assert user.post(URL, json=dict(expense, amount=value)).status_code == 400


def test_invalid_date(user, expense):
    assert user.post(URL, json=dict(expense, date="2023-02-29")).status_code == 400


def test_isolation(account, user, expense, budget):
    other = account("Bob")
    transaction = user.post(URL, json=expense).json
    plan = user.post("/api/budgets", json=budget).json
    for resource, identifier, change in [
        ("categories", expense["category_id"], {"name": "X"}),
        ("budgets", plan["id"], {"limit": "1"}),
        ("transactions", transaction["id"], {"amount": "1"}),
    ]:
        path = f"/api/{resource}"
        assert other.get(path + "?month=2024-02").json["items"] == []
        detail = path + "/" + str(identifier)
        assert other.put(detail, json=change).status_code == 404
        assert other.delete(detail).status_code == 404
    assert other.get(URL + "/" + str(transaction["id"])).status_code == 404
    assert other.post(URL, json=expense).status_code == 404
    assert other.post("/api/budgets", json=budget).status_code == 404
    assert other.get("/api/reports/summary").json["expenses_minor"] == 0
    assert other.get("/api/dashboard/summary?month=2024-02").json["categories"] == []
