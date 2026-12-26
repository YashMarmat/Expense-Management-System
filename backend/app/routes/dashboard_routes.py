from datetime import date

from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from ..models import Transaction
from ..services.analytics_service import distribution, month_range, summary, transactions
from ..services.budget_service import budgets

bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@bp.get("/summary")
@jwt_required()
def dashboard():
    month = request.args.get("month", date.today().isoformat()[:7])
    bounds = month_range(month)
    recent = transactions(bounds).order_by(Transaction.date.desc(), Transaction.id.desc())
    return dict(**summary(bounds), month=month, budgets=budgets(month),
                categories=distribution(bounds),
                recent_transactions=[row.public() for row in recent.limit(5)])
