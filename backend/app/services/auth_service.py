import re

from flask import abort
from werkzeug.security import check_password_hash, generate_password_hash

from ..extensions import db
from ..models import User
from ..utils.validators import clean


def credentials(data):
    email = clean(data["email"], 254).lower()
    password = data["password"]
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        abort(400, "Invalid email")
    if not isinstance(password, str) or not password.strip() or len(password) > 256:
        abort(400, "Invalid password")
    return email, password


def register(data):
    email, password = credentials(data)
    if len(password) < 8:
        abort(400, "Password requires at least 8 characters")
    user = User(name=clean(data["name"]), email=email,
                password_hash=generate_password_hash(password, method="pbkdf2:sha256:1000000"))
    db.session.add(user)
    db.session.commit()
    return user


def authenticate(data):
    email, password = credentials(data)
    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password_hash, password):
        abort(401, "Invalid credentials")
    return user
