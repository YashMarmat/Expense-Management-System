from flask import abort
from flask_jwt_extended import current_user

from ..extensions import db
from ..models import Category
from ..utils.validators import positive_id


def owned(model):
    return model.query.filter_by(user_id=current_user.id)


def find_owned(model, identifier):
    return owned(model).filter_by(id=positive_id(identifier)).first_or_404()


def match_category(identifier, expected):
    category = find_owned(Category, identifier)
    if category.type != expected:
        abort(400, "Category type mismatch")
    return category


def delete_record(record):
    db.session.delete(record)
    db.session.commit()
    return {"deleted": True}
