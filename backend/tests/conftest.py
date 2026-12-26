import secrets

import pytest

from app import create_app
from app.extensions import db


@pytest.fixture
def app():
    application = create_app(dict(TESTING=True, JWT_SECRET_KEY=secrets.token_hex(32),
                                  SQLALCHEMY_DATABASE_URI="sqlite:///:memory:"))
    with application.app_context():
        assert db.engine.url.database == ":memory:"
        db.create_all()
        assert db.session.scalar(db.text("PRAGMA foreign_keys")) == 1
    yield application
    with application.app_context():
        db.session.remove()
        db.engine.dispose()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def account(app):
    def create(name):
        client = app.test_client()
        credentials = dict(email=name + "@example.org", password="secure123")
        response = client.post("/api/auth/register", json=dict(name=name, **credentials))
        assert response.status_code == 201
        assert "password_hash" not in response.json
        token = client.post("/api/auth/login", json=credentials).json["access_token"]
        client.environ_base["HTTP_AUTHORIZATION"] = "Bearer " + token
        return client
    return create


@pytest.fixture
def user(account):
    return account("Asha")


@pytest.fixture
def food(user):
    return user.post("/api/categories", json=dict(name="Food", type="expense")).json["id"]


@pytest.fixture
def expense(food):
    return dict(category_id=food, amount="10.15", date="2024-02-29", type="expense")


@pytest.fixture
def budget(food):
    return dict(category_id=food, month="2024-02", limit="20")
