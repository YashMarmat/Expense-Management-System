def test_categories(user, food):
    path = f"/api/categories/{food}"
    duplicate = dict(name=" food ", type="expense")
    assert user.post("/api/categories", json=duplicate).status_code == 409
    assert user.post("/api/categories", json=dict(duplicate, type="income")).status_code == 201
    assert user.put(path, json=dict(name="Rent", type="income")).status_code == 400
    assert user.put(path, json=dict(name="Rent")).json["name"] == "Rent"
    assert len(user.get("/api/categories").json["items"]) == 2
    assert user.delete(path).status_code == 200
    assert user.delete(path).status_code == 404
