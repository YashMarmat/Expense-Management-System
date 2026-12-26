# Personal Expense Management System

M.Tech CSE project — Design and Development of a Personal Expense Management System Using React and Python Flask

This Flask REST API stores personal income, expenses, categories and monthly budgets in SQLite. A separate React SPA can consume the JSON endpoints. During frontend development, proxy /api to http://127.0.0.1:5001 to keep browser requests on the same origin.

## Layout

```text
backend/
  app/
    __init__.py       application factory, JWT callbacks and error handlers
    config.py         environment settings
    extensions.py     SQLAlchemy, JWT and SQLite foreign keys
    models/           User, Category, Transaction and Budget
    routes/           auth, category, transaction, budget, dashboard and report Blueprints
    services/         ownership checks, authentication, transactions, budgets and analytics
    utils/            input validation
  instance/           local expenses.db
  tests/              fixtures and API tests
  .env.example        configuration template
  .gitignore
  requirements.txt
  run.py              development entry point
```

## Local setup

Run these commands from the project root on macOS or Linux. Tested with Python 3.9.6. For the existing installation, skip environment creation and installation if already set up.

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

For a new installation, generate a private .env once. The guard preserves an existing file.

```sh
if [ ! -e .env ]; then
  (umask 077 && python -c 'import secrets; print("JWT_SECRET_KEY=" + secrets.token_hex(32))' > .env)
fi
```

JWT_SECRET_KEY must contain at least 32 random characters. Keep it private. Changing it invalidates existing tokens. JWT_ACCESS_MINUTES defaults to 60. Set it to a positive integer in .env to change the lifetime. Environment variables take precedence.

Initialize missing tables and start the local development server.

```sh
python -m flask --app run init-db
python run.py
```

The database is backend/instance/expenses.db. The initialization command creates missing tables and preserves existing rows. Schema changes to existing tables require a separate migration.

In another terminal, run `curl http://127.0.0.1:5001/api/health`. Expect HTTP 200 and `{"status":"ok"}`.

## API reference

All paths below use the /api prefix. Send JSON bodies with Content-Type application/json. Health, registration and login are public. Other routes require `Authorization: Bearer <access_token>`. Discard the token on logout. It remains valid until expiry. After a 401 for an expired token, sign in again.

| Method | Path | Input and result |
| --- | --- | --- |
| GET | /health | Server and database connectivity |
| POST | /auth/register | name, email, password (8–256 characters). Returns id, name and email |
| POST | /auth/login | email, password. Returns access_token |
| GET | /auth/me | Signed-in user's profile |
| PATCH | /auth/me | name. Returns updated profile |
| GET | /categories | Optional type filter. Returns items |
| POST | /categories | name (1–80 characters), type |
| PUT | /categories/{id} | name. Type is immutable |
| DELETE | /categories/{id} | Only unused categories can be deleted |
| GET | /transactions | Filtered items with page, per_page, pages and total |
| POST | /transactions | category_id, type, amount, date and optional description (up to 500 characters) |
| GET | /transactions/{id} | One transaction |
| PUT | /transactions/{id} | One or more creation fields |
| DELETE | /transactions/{id} | Delete a transaction |
| GET | /budgets | Optional month, defaults to current month. Returns items with usage |
| POST | /budgets | category_id, month, limit |
| PUT | /budgets/{id} | One or more creation fields |
| DELETE | /budgets/{id} | Delete a budget |
| GET | /dashboard/summary | Optional month, defaults to current month. Totals, five recent transactions, categories and budgets |
| GET | /analytics/category-wise | Expense items with category_id, name and expenses_minor |
| GET | /analytics/monthly-trends | Items with month and expenses_minor |
| GET | /analytics/income-vs-expenses | Monthly items with income_minor, expenses_minor and balance_minor |
| GET | /reports/summary | Inclusive date bounds, income, expenses and net balance |

### Conventions

- Use integer IDs, type `income` or `expense`, dates YYYY-MM-DD and months YYYY-MM. Users create their own categories. Category names are unique per user and type. Each expense category has at most one budget per month.
- Submit amount and limit as positive INR strings with up to 12 whole digits and two fractional digits. All monetary outputs use integer paise, including negative remaining budgets. Divide by 100 for display. Budget usage includes spent_minor, limit_minor, remaining_minor, percentage_utilised and overspent. Spending exactly the limit gives 100% and overspent false.
- Transactions accept type, category_id, page (default 1), per_page (default 20, maximum 100), sort (asc or desc, newest first by default) and the period filters below. Equal dates are ordered by ID.
- Transactions, analytics and reports default to all dates. Use `?month=2026-12`, `?period=monthly&month=2026-12`, `?period=weekly&date=2026-12-23` (Monday through Sunday) or `?start_date=2026-12-01&end_date=2026-12-15`. Weekly and monthly periods default to the server's current date when the anchor is omitted. Custom bounds are inclusive and either may be omitted. Open bounds use 0001-01-01 and 9999-12-31. Monthly series include months with records in ascending order.
- Balance equals recorded income minus recorded expenses within the selected dates. No opening balance is carried forward.
- Creation returns 201, other successful operations return 200, and deletion returns `{"deleted":true}`. Errors include 400 for validation, 401 for authentication, 404 for missing or inaccessible records, 409 for duplicates or references, 413 for bodies over 64 KiB and 415 for unsupported content types. Example error body `{"error":{"status":400,"message":"Amount must be positive"}}`.

## Example session

With the server running, register and log in from another terminal with Python 3 available.

```sh
API=http://127.0.0.1:5001/api
curl -s "$API/auth/register" -H 'Content-Type: application/json' \
  -d '{"name":"Asha","email":"asha@example.org","password":"example-pass-42"}'
TOKEN=$(curl -s "$API/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"asha@example.org","password":"example-pass-42"}' | \
  python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])')
AUTH="Authorization: Bearer $TOKEN"
curl -s "$API/categories" -H "$AUTH" -H 'Content-Type: application/json' \
  -d '{"name":"Food","type":"expense"}'
```

For a category response of `{"id":1,"name":"Food","type":"expense"}`, use category_id 1 below. Substitute the returned ID if different.

```sh
curl -s "$API/transactions" -H "$AUTH" -H 'Content-Type: application/json' \
  -d '{"category_id":1,"type":"expense","amount":"125.50","date":"2026-12-03","description":"Lunch"}'
curl -s "$API/budgets" -H "$AUTH" -H 'Content-Type: application/json' \
  -d '{"category_id":1,"month":"2026-12","limit":"500.00"}'
curl -s "$API/reports/summary?month=2026-12" -H "$AUTH"
```

With only that expense recorded, the summary is

```json
{
  "start_date": "2026-12-01",
  "end_date": "2026-12-31",
  "income_minor": 0,
  "expenses_minor": 12550,
  "balance_minor": -12550
}
```

## Tests

From backend with the virtual environment active, run `python -m pytest -q`. Each test creates a fresh in-memory SQLite database with foreign keys enabled and a separate JWT secret. No running server or development database is needed.
