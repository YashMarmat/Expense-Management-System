from flask import Blueprint, abort, request
from flask_jwt_extended import current_user, jwt_required

from ..extensions import db
from ..models import Category
from ..services import delete_record, find_owned, owned
from ..utils.validators import body, clean, kind

bp = Blueprint("categories", __name__, url_prefix="/api/categories")


@bp.get("")
@jwt_required()
def categories():
    query = owned(Category)
    if "type" in request.args:
        query = query.filter_by(type=kind(request.args["type"]))
    return {"items": [item.public() for item in query.order_by(Category.name)]}


def save(category, name):
    category.name = clean(name, 80)
    for other in owned(Category).filter_by(type=category.type):
        if other.id != category.id and other.name.casefold() == category.name.casefold():
            abort(409, "Category already exists")
    db.session.add(category)
    db.session.commit()
    return category.public()


@bp.post("")
@jwt_required()
def create():
    data = body(["name", "type"])
    category = Category(user_id=current_user.id, type=kind(data["type"]))
    return save(category, data["name"]), 201


@bp.put("/<int:identifier>")
@jwt_required()
def update(identifier):
    category = find_owned(Category, identifier)
    data = body(["name"], ["type"])
    if data.get("type", category.type) != category.type:
        abort(400, "Category type cannot change")
    return save(category, data["name"])


@bp.delete("/<int:identifier>")
@jwt_required()
def delete(identifier):
    return delete_record(find_owned(Category, identifier))
