from flask import Flask, jsonify
from sqlalchemy.exc import IntegrityError
from werkzeug.exceptions import HTTPException

from .config import Config
from .extensions import db, jwt
from .models import User


def create_app(settings=None):
    app = Flask(__name__)
    app.config.from_object(Config)
    app.config.update(settings or {})
    if len(app.config["JWT_SECRET_KEY"] or "") < 32:
        raise RuntimeError("Set JWT_SECRET_KEY to at least 32 random characters")
    db.init_app(app)
    jwt.init_app(app)

    from .routes import auth_routes, category_routes, transaction_routes
    from .routes import budget_routes, dashboard_routes, report_routes
    for module in (auth_routes, category_routes, transaction_routes,
                   budget_routes, dashboard_routes, report_routes):
        app.register_blueprint(module.bp)

    @app.cli.command("init-db")
    def init_db():
        db.create_all()
        print("Database initialized")

    @app.get("/api/health")
    def health():
        db.session.execute(db.text("SELECT 1"))
        return {"status": "ok"}

    @jwt.user_lookup_loader
    def load_user(header, payload):
        return db.session.get(User, int(payload["sub"]))

    def error(message, status):
        return jsonify(error={"message": message, "status": status}), status

    @jwt.expired_token_loader
    def expired(*args):
        return error("Token expired", 401)

    @jwt.invalid_token_loader
    @jwt.unauthorized_loader
    @jwt.user_lookup_error_loader
    def unauthorized(*args):
        return error("Valid access token required", 401)

    @app.errorhandler(Exception)
    def handle_error(exc):
        db.session.rollback()
        if isinstance(exc, HTTPException):
            return error(exc.description, exc.code)
        if isinstance(exc, IntegrityError):
            return error("Duplicate record or reference conflict", 409)
        app.logger.exception("Request failed")
        return error("Internal server error", 500)

    return app
