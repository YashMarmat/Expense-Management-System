from flask import Blueprint
from flask_jwt_extended import create_access_token, current_user, jwt_required

from ..extensions import db
from ..services.auth_service import authenticate, register
from ..utils.validators import body, clean

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@bp.post("/register")
def signup():
    return register(body(["name", "email", "password"])).profile(), 201


@bp.post("/login")
def login():
    user = authenticate(body(["email", "password"]))
    return {"access_token": create_access_token(identity=str(user.id))}


@bp.get("/me")
@jwt_required()
def profile():
    return current_user.profile()


@bp.patch("/me")
@jwt_required()
def rename():
    current_user.name = clean(body(["name"])["name"])
    db.session.commit()
    return current_user.profile()
