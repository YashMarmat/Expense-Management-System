from ..extensions import Tracked, db


class Transaction(Tracked, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    category_id = db.Column(db.Integer, nullable=False)
    amount_minor = db.Column(db.Integer, nullable=False)
    type = db.Column(db.String(7), nullable=False)
    date = db.Column(db.Date, nullable=False)
    description = db.Column(db.String(500), nullable=False, default="")
    user = db.relationship("User", backref="transactions")
    category = db.relationship("Category", viewonly=True)
    __table_args__ = (
        db.ForeignKeyConstraint(["user_id", "category_id"],
                                ["category.user_id", "category.id"]),
        db.Index("ix_transaction_date", "user_id", "date"),
        db.Index("ix_category_date", "user_id", "category_id", "date"),
        db.CheckConstraint("amount_minor > 0"),
        db.CheckConstraint("type IN ('income','expense')"),
    )

    def public(self):
        return dict(id=self.id, category_id=self.category_id, type=self.type,
                    date=self.date.isoformat(), description=self.description,
                    amount_minor=self.amount_minor)
