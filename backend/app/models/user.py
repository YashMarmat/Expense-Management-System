from ..extensions import Created, db


class User(Created, db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(254), nullable=False, unique=True)
    password_hash = db.Column(db.Text, nullable=False)

    def profile(self):
        return dict(id=self.id, name=self.name, email=self.email)
