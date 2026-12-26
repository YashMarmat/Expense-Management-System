def test_budget(user, budget, expense, food):
    url = "/api/budgets"
    created = user.post(url, json=budget)
    assert created.status_code == 201 and created.json["spent_minor"] == 0
    assert user.delete(f"/api/categories/{food}").status_code == 409
    assert user.post(url, json=budget).status_code == 409
    user.post("/api/transactions", json=expense)
    user.post("/api/transactions", json=dict(expense, date="2024-03-01"))
    for kind in ("income", "expense"):
        category = user.post("/api/categories", json=dict(name="Other", type=kind)).json
        user.post("/api/transactions", json=dict(expense, type=kind, category_id=category["id"]))
        if kind == "income":
            assert user.post(url, json=dict(budget, category_id=category["id"])).status_code == 400
    row = user.get(url + "?month=2024-02").json["items"][0]
    assert row["spent_minor"] == 1015 and row["remaining_minor"] == 985
    assert row["percentage_utilised"] == 50.75 and not row["overspent"]
    path = url + "/" + str(row["id"])
    updated = user.put(path, json={"limit": "10"}).json
    assert updated["overspent"] and updated["remaining_minor"] == -15
    assert user.delete(path).status_code == 200
    assert user.get(url + "?month=2024-02").json["items"] == []
