# Retrovital — Demo Prototype

Working prototype of **Retrovital**, a UK social-impact publishing and membership website.
This prototype uses **sample content**, **non-quantified social-impact messaging**, and **Stripe test mode**.

## Architecture

- **Backend (`backend/`)**: Python, FastAPI, SQLAlchemy 2, Alembic, SQLite (local demo), `uv` package manager, Pytest.
- **Frontend (`frontend/`)**: React, TypeScript, Vite, Tailwind CSS, React Router, Zustand, Vitest.

## Setup & Run Instructions

### 1. Backend

```bash
cd backend
uv sync
uv run alembic upgrade head
uv run python scripts/seed_demo_data.py
uv run uvicorn app.main:app --reload --port 8000
```

API docs are available at `http://localhost:8000/docs` and health check at `http://localhost:8000/api/v1/health`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### 3. Demo Accounts (Seeded)

- **Member / Customer**: `member@retrovital.demo` / `member1234`
- **Admin**: `admin@retrovital.demo` / `retrovital-admin-demo`

### 4. Running Tests

Backend:
```bash
cd backend
uv run pytest -v
```

Frontend:
```bash
cd frontend
npm run test
npm run build
```

### 5. Stripe Test Mode & Webhooks

Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in `backend/.env`.
For local webhook testing with Stripe CLI:

```bash
stripe listen --forward-to localhost:8000/api/v1/webhooks/stripe
```

## Known Prototype Limitations

- Sample articles, e-books, resources, and crisis-support links are placeholders pending client approval.
- Email marketing uses `MockMarketingProvider` by default (logs opted-in contacts without external API credentials).
- Affiliate tracking records `ref` and UTM parameters for attribution only; commission calculations are out of scope.
