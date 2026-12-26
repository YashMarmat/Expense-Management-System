from datetime import date

from flask import Blueprint, request
from flask_jwt_extended import current_user, jwt_required

from ..models import Budget
from ..services import delete_record, find_owned
from ..services.budget_service import budgets, save
from ..utils.validators import body

bp = Blueprint("budgets", __name__, url_prefix="/api/budgets")
FIELDS = ["category_id", "limit", "month"]


@bp.get("")
@jwt_required()
def index():
    return {"items": budgets(request.args.get("month", date.today().isoformat()[:7]))}


@bp.post("")
@jwt_required()
def create():
    return save(Budget(user_id=current_user.id), body(FIELDS)), 201


@bp.put("/<int:identifier>")
@jwt_required()
def update(identifier):
    return save(find_owned(Budget, identifier), body([], FIELDS))


@bp.delete("/<int:identifier>")
@jwt_required()
def delete(identifier):
    return delete_record(find_owned(Budget, identifier))
