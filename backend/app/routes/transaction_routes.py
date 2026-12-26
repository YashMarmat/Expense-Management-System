from flask import Blueprint, request
from flask_jwt_extended import current_user, jwt_required

from ..models import Transaction
from ..services import delete_record, find_owned
from ..services.transaction_service import listing, save
from ..utils.validators import body

bp = Blueprint("transactions", __name__, url_prefix="/api/transactions")
FIELDS = ["category_id", "amount", "type", "date"]


@bp.get("")
@jwt_required()
def index():
    return listing(request.args)


@bp.post("")
@jwt_required()
def create():
    return save(Transaction(user_id=current_user.id), body(FIELDS, ["description"])), 201


@bp.get("/<int:identifier>")
@jwt_required()
def detail(identifier):
    return find_owned(Transaction, identifier).public()


@bp.put("/<int:identifier>")
@jwt_required()
def update(identifier):
    return save(find_owned(Transaction, identifier), body([], FIELDS + ["description"]))


@bp.delete("/<int:identifier>")
@jwt_required()
def delete(identifier):
    return delete_record(find_owned(Transaction, identifier))
