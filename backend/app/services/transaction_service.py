from flask import abort

from . import match_category
from .analytics_service import period, transactions
from ..extensions import db
from ..models import Transaction
from ..utils.validators import clean, day, kind, money, number


def save(record, data):
    if "type" in data:
        record.type = kind(data["type"])
    if "category_id" in data:
        record.category_id = data["category_id"]
    with db.session.no_autoflush:
        match_category(record.category_id, record.type)
    if "amount" in data:
        record.amount_minor = money(data["amount"])
    if "date" in data:
        record.date = day(data["date"])
    if "description" in data:
        record.description = clean(data["description"], 500, 0)
    db.session.add(record)
    db.session.commit()
    return record.public()


def listing(args):
    query = transactions(period(args))
    if "type" in args:
        query = query.filter_by(type=kind(args["type"]))
    if "category_id" in args:
        query = query.filter_by(category_id=number(args["category_id"]))
    sort = args.get("sort", "desc")
    if sort not in ("asc", "desc"):
        abort(400, "Invalid sort")
    if sort == "asc":
        query = query.order_by(Transaction.date, Transaction.id)
    else:
        query = query.order_by(Transaction.date.desc(), Transaction.id.desc())
    result = query.paginate(page=number(args.get("page", "1"), 1000000),
                            per_page=number(args.get("per_page", "20"), 100),
                            error_out=False)
    return dict(items=[record.public() for record in result.items], total=result.total,
                page=result.page, pages=result.pages, per_page=result.per_page)
