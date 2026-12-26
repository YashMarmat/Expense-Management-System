import calendar
from datetime import date, timedelta

from flask import abort
from sqlalchemy import func

from . import owned
from ..models import Category, Transaction
from ..utils.validators import day, month


def month_range(value):
    start = day(month(value) + "-01")
    return start, start.replace(day=calendar.monthrange(start.year, start.month)[1])


def period(args):
    mode = args.get("period", "monthly" if "month" in args else "custom")
    if mode == "custom":
        if "month" in args or "date" in args:
            abort(400, "Use start_date and end_date for a custom period")
        start = day(args["start_date"]) if "start_date" in args else date.min
        end = day(args["end_date"]) if "end_date" in args else date.max
        if start > end:
            abort(400, "Invalid date range")
        return start, end
    if "start_date" in args or "end_date" in args:
        abort(400, "Conflicting period filters")
    if mode == "monthly" and "date" not in args:
        return month_range(args.get("month", date.today().isoformat()[:7]))
    if mode == "weekly" and "month" not in args:
        anchor = day(args.get("date", date.today().isoformat()))
        start = anchor - timedelta(days=anchor.weekday())
        return start, start + timedelta(days=min(6, (date.max - start).days))
    abort(400, "Invalid period or date parameters")


def transactions(bounds):
    return owned(Transaction).filter(Transaction.date.between(*bounds))


def totals(income, expenses):
    return dict(income_minor=income, expenses_minor=expenses,
                balance_minor=income - expenses)


def monthly(bounds):
    bucket = func.strftime("%Y-%m", Transaction.date)
    query = transactions(bounds).with_entities(
        bucket, Transaction.type, func.sum(Transaction.amount_minor)
    ).group_by(bucket, Transaction.type).order_by(bucket)
    values = {}
    for key, kind, amount in query:
        values.setdefault(key, {})[kind] = amount
    return [dict(month=key, **totals(row.get("income", 0), row.get("expense", 0)))
            for key, row in values.items()]


def summary(bounds):
    rows = monthly(bounds)
    return dict(start_date=bounds[0].isoformat(), end_date=bounds[1].isoformat(),
                **totals(sum(row["income_minor"] for row in rows),
                         sum(row["expenses_minor"] for row in rows)))


def distribution(bounds):
    amount = func.sum(Transaction.amount_minor)
    rows = (transactions(bounds).filter_by(type="expense").join(Transaction.category)
            .with_entities(Category.id, Category.name, amount)
            .group_by(Category.id, Category.name).order_by(amount.desc(), Category.id))
    return [dict(category_id=identifier, name=name, expenses_minor=value)
            for identifier, name, value in rows]
