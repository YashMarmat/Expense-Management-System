# Ledgerly · Personal Expense Management System

React SPA for the M.Tech CSE personal expense management project. It connects to the existing Flask API through a same-origin /api proxy. No seed data or default accounts are required.

## Technology

React 18 with JavaScript, Vite, React Router DOM, Context, Fetch, plain CSS, Lucide icons, Recharts and locally bundled Manrope. ESLint checks source files. Playwright drives Chrome against an isolated Flask instance.

## Structure

```text
frontend/
  public/                 static files
  src/
    assets/               local assets
    components/common/    dialogs, record editors, pagination, loading and route protection
    components/dashboard/ totals, charts and transaction table
    components/layout/    app shell, sidebar and navigation
    context/              authentication and session lifecycle
    hooks/                useAuth
    pages/                financial pages and profile
      auth/               sign-in and registration
    services/             Fetch client and API resources
    styles/               CSS variables, layout and shared components
    utils/                INR and date formatting
    App.jsx               routes
    main.jsx              entry point
  tests/                  browser workflow and test-only Flask entry point
  vite.config.js          development server and proxy
  playwright.config.js    browser and test server settings
```

## Start locally

Use two terminals from the project root. On a fresh checkout, first follow the [backend setup](../backend/README.md) to create its virtual environment, install packages and generate a JWT secret. Keep the signing secret in the backend only.

**Terminal 1 — Flask**

```sh
cd backend
source .venv/bin/activate
python -m flask --app run init-db
python run.py
```

**Terminal 2 — React**

Use Node.js 20.19.0 as recorded in .nvmrc. If Node is already set to that version, skip the nvm commands. Run npm ci on first installation and whenever the lockfile changes.

```sh
cd frontend
nvm install
nvm use
npm ci
npm run dev
```

Open [Ledgerly](http://127.0.0.1:5173/login). Use Create account or sign in with an existing Flask account. Add an expense category and an income category under Categories or create one while adding a transaction. Choose the corresponding month on Dashboard and Budgets.

## Configuration

No frontend .env is needed for the default API at http://127.0.0.1:5001. To override it, copy .env.example to .env, set FLASK_URL to the server origin without /api or a trailing slash, then restart Vite. Test the connection with `curl http://127.0.0.1:5173/api/health`.

- Public routes are /login and /register. Protected routes are /dashboard, /transactions, /categories, /budgets, /analytics, /reports and /profile.
- The JWT lives in memory. Reloading the page, opening a new tab, logging out or reaching token expiry requires a new login. Client logout discards the token and unmounts private views.
- Forms submit rupee amounts as decimal strings. The API returns integer paise. Formatting uses Indian grouping. Dashboard totals, budget usage, chart values and report balances come from Flask.
- Transaction filters and date sorting run on the server. Description search covers the current page of 10 rows. Analytics includes months with records. Report weeks run Monday through Sunday.
- Print summary uses browser printing or Save as PDF for totals and category amounts. The paginated transaction table is omitted to avoid presenting one page as the full history.
- Creating a new category inside an editor and saving the financial record are separate API calls. If the second request fails, the new category may already exist.

## Verification and production build

From frontend with Node 20 active, run

```sh
npm run lint
npm test
npm run build
```

The browser test requires installed Google Chrome and the backend virtual environment. It starts Vite on port 5197 and Flask on 5057 with a separate secret and in-memory SQLite database. It checks protected routes, login and registration, CRUD, profile changes, totals, charts, reports and responsive navigation. Network interruption and a 401 are simulated for error recovery checks. Both test ports must be free.

The build produces dist/. Serve its files with an SPA fallback to index.html and proxy /api to Flask on the same origin. Keep /api out of the fallback. The Vite development proxy does not ship inside the static build.
