# RoadConnect

**Your Journey. Your Ride. Your Roadside Support.**

RoadConnect is a full-stack, location-based car rental, cab discovery, and emergency roadside assistance platform built with **React + TypeScript + Tailwind CSS + Framer Motion** (Professional Light UI), **Python + FastAPI**, **Neon PostgreSQL + PostGIS**, and **OpenAI API** (with a deterministic rule-based fallback).

---

## Why RoadConnect? (Core Product Differentiation)

Unlike generic business directories or navigation apps, RoadConnect is purpose-built for travellers facing transportation or vehicle breakdown challenges:

1. **Doorstep & On-Site Mechanic Discovery** — Filter mechanics who travel directly to your breakdown location rather than only showing fixed repair shops.
2. **Live Service Provider Availability** — Providers manually update their status (`Available`, `Busy`, `Unavailable`) with freshness timestamps so travellers know who can actually respond.
3. **Problem-Specific Roadside Search** — Select exact vehicle problems (`Tyre Puncture`, `Battery Failure`, `Engine Breakdown`, `Starting Issue`, `Towing`) instead of generic searches.
4. **Administrator-Verified Local Providers** — Providers submit business details and verification documents for administrator approval before appearing in public search.
5. **Continue Your Journey** — When a vehicle cannot be repaired immediately, travellers can seamlessly discover nearby rental cars and cab services from their current location.
6. **RoadConnect AI** — Natural-language service discovery and recommendations strictly grounded in real database listings (never fabricated), with automatic rule-based fallback.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React |
| **Routing & State** | React Router v7, TanStack Query, Zustand, React Hook Form + Zod |
| **Maps & i18n** | Leaflet + OpenStreetMap, `react-i18next` (English & Tamil) |
| **Backend** | Python 3.12+, FastAPI, SQLAlchemy 2.0 (async), Pydantic v2, Alembic |
| **Database & Geo** | Neon PostgreSQL + PostGIS (`ST_DWithin`, `ST_Distance`, GiST index), SQLite (`aiosqlite`) for local dev/tests |
| **Security** | Argon2id password hashing, short-lived JWT access tokens, `HttpOnly` refresh token rotation, rate limiting, RBAC |
| **AI & Email** | OpenAI Chat Completions API (with rule-based fallback), Resend email integration |
| **Testing & CI/CD** | Pytest, Ruff, Vitest, GitHub Actions, Docker |

---

## Monorepo Structure

```text
RoadConnect/
├── backend/
│   ├── alembic/                  # Database migrations (PostGIS + schema)
│   ├── app/
│   │   ├── api/v1/endpoints/     # Auth, Users, Categories, Providers, Vehicles, Partner, Reviews, AI, Admin
│   │   ├── core/                 # Settings, Argon2id/JWT security, exceptions, logging
│   │   ├── db/                   # Async SQLAlchemy session, Base, PostGIS GeographyPoint
│   │   ├── integrations/         # OpenAI assistant + fallback, Resend email adapter
│   │   ├── middleware/           # Security headers & IP rate limiting
│   │   ├── models/               # SQLAlchemy 2.0 ORM models
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   └── services/             # Auth, geospatial search, provider filtering
│   ├── scripts/                  # seed_categories.py, seed_demo_data.py, create_admin.py
│   ├── tests/                    # Pytest integration suite
│   ├── Dockerfile
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/           # UI primitives, Framer Motion wrappers, Leaflet map, Navbar, Footer
│   │   ├── config/               # Environment config, i18n setup
│   │   ├── locales/              # English (en.json) & Tamil (ta.json) translations
│   │   ├── pages/                # Public, Auth, Customer, Partner, and Admin pages
│   │   ├── routes/               # Lazy-loaded routes + ProtectedRoute + RoleBasedRoute
│   │   ├── services/             # Axios client with silent refresh interceptor & QueryClient
│   │   ├── store/                # Zustand auth & location stores
│   │   └── utils/                # E.164 phone normalization, tel: & wa.me link builders
│   └── tests/                    # Vitest unit tests
├── docs/                         # Architecture, ER diagram, deployment guide, security checklist
├── .github/workflows/            # Backend CI (Ruff + Pytest) & Frontend CI (Vitest + Vite build)
└── docker-compose.yml
```

---

## Quick Start (Local Development)

### 1. Backend (Python FastAPI)
```powershell
cd backend
copy .env.example .env
python -m venv .venv
.\.venv\Scripts\pip.exe install --prefer-binary -r requirements.txt

# Seed categories, sample Tamil Nadu providers, and admin account
.\.venv\Scripts\python.exe -m scripts.seed_demo_data
.\.venv\Scripts\python.exe -m scripts.create_admin

# Start API server
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
- **API Docs (Swagger UI)**: `http://localhost:8000/docs`
- **Health Check**: `http://localhost:8000/health`

### 2. Frontend (React + Vite)
```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```
- **App URL**: `http://localhost:5173`

### Default Local Admin Account
- **Email**: `admin@roadconnect.example`
- **Password**: `Admin@RoadConnect1`

---

## Testing & Code Quality

### Backend
```powershell
cd backend
.\.venv\Scripts\ruff.exe check app tests
.\.venv\Scripts\pytest.exe -v
```

### Frontend
```powershell
cd frontend
npm test
npm run build
```

---

## Production Deployment

1. **Neon PostgreSQL**: Provision a Neon database with PostGIS enabled, set `DATABASE_URL` and `DATABASE_MIGRATION_URL`, and run `alembic upgrade head`.
2. **Backend (Render / Docker)**: Deploy `backend/Dockerfile` with `APP_ENV=production`, a strong 32+ char `JWT_SECRET_KEY`, and `CORS_ORIGINS` set to your frontend origin.
3. **Frontend (Vercel)**: Deploy `frontend/` with `npm run build` and `VITE_API_BASE_URL` pointing to your backend `/api/v1` URL.

See [docs/deployment-guide.md](docs/deployment-guide.md) and [docs/security-checklist.md](docs/security-checklist.md) for full details.

---

## Project Scope Note
RoadConnect focuses on service discovery, direct Phone/WhatsApp communication, and AI-assisted recommendations. Bookings, pricing confirmations, and payments occur directly between customers and local providers.
