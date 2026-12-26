from decimal import Decimal

from . import match_category, owned
from .analytics_service import distribution, month_range
from ..extensions import db
from ..models import Budget
from ..utils.validators import money, month


def usage(budget, spent):
    limit = budget.limit_minor
    return dict(id=budget.id, month=budget.month, category_id=budget.category_id,
                limit_minor=limit, spent_minor=spent, remaining_minor=limit - spent,
                percentage_utilised=float(round(Decimal(spent) * 100 / limit, 2)),
                overspent=spent > limit)


def budgets(value):
    amounts = {row["category_id"]: row["expenses_minor"]
               for row in distribution(month_range(value))}
    return [usage(item, amounts.get(item.category_id, 0))
            for item in owned(Budget).filter_by(month=value).order_by(Budget.id)]


def save(record, data):
    category_id = data.get("category_id", record.category_id)
    match_category(category_id, "expense")
    record.category_id = category_id
    if "month" in data:
        record.month = month(data["month"])
    if "limit" in data:
        record.limit_minor = money(data["limit"])
    db.session.add(record)
    db.session.commit()
    return next(row for row in budgets(record.month) if row["id"] == record.id)
