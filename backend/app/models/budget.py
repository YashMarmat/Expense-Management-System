from ..extensions import Tracked, db


class Budget(Tracked, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    category_id = db.Column(db.Integer, nullable=False)
    limit_minor = db.Column(db.Integer, nullable=False)
    month = db.Column(db.String(7), nullable=False)
    user = db.relationship("User", backref="budgets")
    category = db.relationship("Category", viewonly=True)
    __table_args__ = (
        db.ForeignKeyConstraint(["user_id", "category_id"],
                                ["category.user_id", "category.id"]),
        db.UniqueConstraint("user_id", "category_id", "month"),
        db.Index("ix_budget_month", "user_id", "month"),
        db.CheckConstraint("limit_minor > 0"),
    )
