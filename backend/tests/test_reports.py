def test_reports(user, expense, budget):
    salary = user.post("/api/categories", json=dict(name="Salary", type="income")).json
    user.post("/api/budgets", json=budget)
    for row in [expense, dict(expense, date="2024-03-01"),
                dict(expense, category_id=salary["id"], type="income", amount="100")]:
        assert user.post("/api/transactions", json=row).status_code == 201
    dashboard = user.get("/api/dashboard/summary?month=2024-02").json
    assert dashboard["income_minor"] == 10000 and dashboard["expenses_minor"] == 1015
    assert dashboard["balance_minor"] == 8985 and len(dashboard["recent_transactions"]) == 2
    assert dashboard["budgets"][0]["spent_minor"] == 1015
    url = "/api/reports/summary"
    assert user.get(url + "?period=weekly&date=2024-02-29").json["expenses_minor"] == 2030
    assert user.get(url + "?period=monthly&month=2024-02").json["balance_minor"] == 8985
    assert user.get(url + "?start_date=2024-03-01&end_date=2024-03-01").json["balance_minor"] == -1015
    assert user.get(url + "?month=2024-13").status_code == 400
    assert user.get(url + "?start_date=2024-03-01&end_date=2024-02-01").status_code == 400
    analytics = "/api/analytics/"
    assert user.get(analytics + "category-wise?month=2024-02").json["items"] == dashboard["categories"]
    assert user.get(analytics + "monthly-trends").json["items"][1]["expenses_minor"] == 1015
    assert user.get(analytics + "income-vs-expenses").json["items"][0]["income_minor"] == 10000
