from ..extensions import Created, db


class Category(Created, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    name = db.Column(db.String(80, collation="NOCASE"), nullable=False)
    type = db.Column(db.String(7), nullable=False)
    user = db.relationship("User", backref="categories")
    __table_args__ = (
        db.UniqueConstraint("user_id", "type", "name"),
        db.UniqueConstraint("user_id", "id"),
        db.CheckConstraint("type IN ('income','expense')"),
    )

    def public(self):
        return dict(id=self.id, name=self.name, type=self.type)
