"""Local browser test server. Never connect to the development database."""
import secrets
from app import create_app
from app.extensions import db

app = create_app({"SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
                  "JWT_SECRET_KEY": secrets.token_hex(32)})
with app.app_context():
    assert db.engine.url.database == ":memory:"
    db.create_all()
app.run(port=5057, threaded=False)
