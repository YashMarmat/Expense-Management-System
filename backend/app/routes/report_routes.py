from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from ..services.analytics_service import distribution, monthly, period, summary

bp = Blueprint("reports", __name__, url_prefix="/api")


@bp.get("/analytics/category-wise")
@jwt_required()
def categories():
    return {"items": distribution(period(request.args))}


@bp.get("/analytics/monthly-trends")
@jwt_required()
def trends():
    rows = monthly(period(request.args))
    return {"items": [dict(month=row["month"], expenses_minor=row["expenses_minor"])
                      for row in rows]}


@bp.get("/analytics/income-vs-expenses")
@jwt_required()
def comparison():
    return {"items": monthly(period(request.args))}


@bp.get("/reports/summary")
@jwt_required()
def report():
    return summary(period(request.args))
