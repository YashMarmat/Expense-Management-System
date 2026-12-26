import re
from datetime import date
from decimal import Decimal

from flask import abort, request


def body(required, optional=()):
    data = request.get_json()
    allowed = set(required) | set(optional)
    if not isinstance(data, dict) or not data or data.keys() - allowed:
        abort(400, "Expected a nonempty object with supported fields")
    missing = set(required) - data.keys()
    if missing:
        abort(400, "Missing fields: " + ", ".join(sorted(missing)))
    return data


def clean(value, maximum=100, minimum=1):
    if not isinstance(value, str) or not minimum <= len(value.strip()) <= maximum:
        abort(400, f"Expected text of length {minimum} to {maximum}")
    return value.strip()


def kind(value):
    if value not in ("income", "expense"):
        abort(400, "Invalid type")
    return value


def positive_id(value):
    if type(value) is not int or not 0 < value < 2**63:
        abort(400, "Invalid ID")
    return value


def number(value, maximum=2**63 - 1):
    if not re.fullmatch(r"[0-9]{1,19}", value) or not 1 <= int(value) <= maximum:
        abort(400, f"Expected integer between 1 and {maximum}")
    return int(value)


def money(value):
    if not isinstance(value, str) or not re.fullmatch(r"[0-9]{1,12}(\.[0-9]{1,2})?", value):
        abort(400, "Expected INR decimal string with up to two decimal places")
    minor = int(Decimal(value) * 100)
    if minor <= 0:
        abort(400, "Amount must be positive")
    return minor


def day(value):
    if isinstance(value, str) and re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
        try:
            return date.fromisoformat(value)
        except ValueError:
            pass
    abort(400, "Expected valid YYYY-MM-DD")


def month(value):
    day(f"{value}-01")
    return value
