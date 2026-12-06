# RoadConnect

**Your Journey. Your Ride. Your Roadside Support.**

RoadConnect is a full-stack, location-based car rental, cab discovery, and emergency roadside assistance platform. It runs as a **full-width responsive website on desktop** and an **installable mobile application (PWA)** on mobile devices, powered by **React + TypeScript + Tailwind CSS + Framer Motion**, **Python + FastAPI**, **Neon PostgreSQL + PostGIS**, and **OpenAI API** (with a deterministic rule-based fallback).

- **Live Application (Render):** `https://automobile-service-providing-platform.onrender.com`
- **Health Check:** `https://automobile-service-providing-platform.onrender.com/health`

---

## Key Features & Product Differentiation

1. **Dual Website & Installable Mobile App (PWA)** — Full-width Zoho-inspired enterprise web UI on desktop (`Navbar`, multi-column grids, full-width sections, multi-column footer) that automatically adapts into a native-like mobile app (`MobileBottomNav`, slide-down drawer, `manifest.webmanifest`, service worker `sw.js`, and Android/iOS install prompt) when opened on mobile.
2. **Doorstep & On-Site Mechanic Discovery** — Filter mechanics who travel directly to your breakdown location rather than only showing fixed repair shops.
3. **Live Service Provider Availability** — Providers manually update their status (`Available`, `Busy`, `Unavailable`) with freshness timestamps so travellers know who can actually respond.
4. **Problem-Specific Roadside Search** — Select exact vehicle problems (`Tyre Puncture`, `Battery Failure`, `Engine Breakdown`, `Starting Issue`, `Towing`) instead of generic searches.
5. **Administrator-Verified Local Providers** — Providers submit business details and verification documents for administrator approval before appearing in public search.
6. **Continue Your Journey** — When a vehicle cannot be repaired immediately, travellers can seamlessly discover nearby rental cars and cab services from their current location.
7. **RoadConnect AI** — Natural-language service discovery and recommendations strictly grounded in real database listings (never fabricated), with automatic rule-based fallback.
8. **Direct Call & WhatsApp (Zero Commission)** — Travellers contact providers directly via `tel:` or `wa.me` with optional GPS coordinate sharing.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React |
| **Mobile PWA** | Web App Manifest (`manifest.webmanifest`), Service Worker (`sw.js`), `PwaInstallPrompt`, App Icons |
| **Routing & State** | React Router v7, TanStack Query, Zustand, React Hook Form + Zod |
| **Maps & i18n** | Leaflet + OpenStreetMap, `react-i18next` (English & Tamil) |
| **Backend** | Python 3.12+, FastAPI, SQLAlchemy 2.0 (async), Pydantic v2, Alembic |
| **Database & Geo** | Neon PostgreSQL + PostGIS (`ST_DWithin`, `ST_Distance`, `Geography(POINT, 4326)`, GiST index) |
| **Security** | Argon2id password hashing, short-lived JWT access tokens, `HttpOnly` refresh token rotation, rate limiting, RBAC |
| **AI & Email** | OpenAI Chat Completions API (with rule-based fallback), Resend email integration |
| **Testing & CI/CD** | Pytest + PostGIS, Ruff, Vitest, GitHub Actions, Multi-stage Docker |

---

## Monorepo Structure

```text
Automobile-Service-Providing-Platform/
├── Dockerfile                    # Unified multi-stage Docker build (Node frontend + Python FastAPI backend)
├── .dockerignore
├── docker-compose.yml            # Local PostGIS + FastAPI stack
├── backend/
│   ├── alembic/                  # Database migrations (PostGIS extension + schema)
│   ├── app/
│   │   ├── api/v1/endpoints/     # Auth, Users, Categories, Providers, Vehicles, Partner, Reviews, AI, Admin
│   │   ├── core/                 # Settings (DATABASE_URL / DBURL), Argon2id/JWT security, exceptions, logging
│   │   ├── db/                   # Async SQLAlchemy session, Base, PostGIS GeographyPoint
│   │   ├── integrations/         # OpenAI assistant + fallback, Resend email adapter
│   │   ├── middleware/           # Security headers & IP rate limiting
│   │   ├── models/               # SQLAlchemy 2.0 ORM models
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   └── services/             # Auth, geospatial search, provider filtering
│   ├── scripts/                  # seed_categories.py, seed_demo_data.py, create_admin.py
│   ├── tests/                    # Pytest integration suite (PostGIS)
│   ├── Dockerfile                # Backend-only Dockerfile
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   ├── icons/                # PWA icons (192x192, 512x512, apple-touch-icon)
│   │   ├── icon.svg
│   │   ├── manifest.webmanifest  # Standalone PWA manifest & shortcuts
│   │   └── sw.js                 # App-shell & static asset service worker
│   ├── src/
│   │   ├── components/           # UI primitives, LocationPicker, ProviderCard, PwaInstallPrompt, Navbar, Footer, MobileBottomNav
│   │   ├── config/               # Environment config (same-origin /api/v1 in prod), i18n setup
│   │   ├── locales/              # English (en.json) & Tamil (ta.json) translations
│   │   ├── pages/                # Public, Auth, Customer, Partner, and Admin pages
│   │   ├── routes/               # Lazy-loaded routes + ProtectedRoute + RoleBasedRoute
│   │   ├── services/             # Axios client with silent refresh & local fallback
│   │   ├── store/                # Zustand auth & location stores
│   │   └── utils/                # E.164 phone normalization, tel: & wa.me link builders
│   └── tests/                    # Vitest unit tests
├── docs/                         # Architecture, ER diagram, deployment guide, security checklist
└── .github/workflows/            # Backend CI (PostGIS + Ruff + Pytest) & Frontend CI (Vitest + Vite build)
```

---

## Quick Start (Local Development)

### 1. Database (Neon PostgreSQL or Docker PostGIS)
Provision a **Neon PostgreSQL** database (PostGIS is enabled automatically by Alembic) or start local PostGIS via Docker:
```powershell
docker compose up -d db
```

### 2. Backend (Python FastAPI)
```powershell
cd backend
copy .env.example .env
# Set DATABASE_URL (and DATABASE_MIGRATION_URL) in backend/.env to your Neon or local Postgres URL

python -m venv .venv
.\.venv\Scripts\pip.exe install --prefer-binary -r requirements.txt

# Run migrations and seed categories, sample providers, and admin account
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe -m scripts.seed_demo_data
.\.venv\Scripts\python.exe -m scripts.create_admin

# Start API server
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
- **API Docs (Swagger UI):** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/health`

### 3. Frontend (React + Vite)
```powershell
cd frontend
copy .env.example .env
npm install
npm run dev -- --host
```
- **Desktop Website:** `http://localhost:5173`
- **Mobile Testing (same Wi-Fi):** Use the Network URL printed by Vite (e.g. `http://<your-lan-ip>:5173`).

### Default Seeded Admin Account
- **Email:** `admin@roadconnect.example`
- **Password:** `Admin@RoadConnect1` (change in production via `ADMIN_EMAIL` / `ADMIN_PASSWORD`)

---

## Testing & Code Quality

### Backend
```powershell
cd backend
.\.venv\Scripts\ruff.exe check app tests
.\.venv\Scripts\pytest.exe -v
```
*(Backend tests require a PostgreSQL + PostGIS instance via `TEST_DATABASE_URL` or `DATABASE_URL`.)*

### Frontend
```powershell
cd frontend
npm test
npm run build
```

---

## Unified Single-Service Production Deployment (Render + Neon)

The root [Dockerfile](Dockerfile) builds both the React/Vite frontend and the Python FastAPI backend into a single container. FastAPI serves the built frontend static files (`/assets`, PWA files, and SPA fallback) alongside `/api/v1/*` on the same origin.

1. **Neon PostgreSQL:** Create a Neon project and copy your connection string (`postgresql://...`).
2. **Render Web Service:**
   - **Environment / Runtime:** `Docker`
   - **Root Directory:** *(leave blank)*
   - **Dockerfile Path:** `./Dockerfile`
   - **Environment Variables:**
     - `DATABASE_URL` (or `DBURL`) = your Neon PostgreSQL URL
     - `APP_ENV=production`
     - `JWT_SECRET_KEY` = strong 32+ character random secret
     - `API_V1_PREFIX=/api/v1`
     - `APP_NAME=RoadConnect`
3. On startup, the container runs `alembic upgrade head`, seeds categories & admin user, and starts `uvicorn` on `$PORT`.

See [docs/deployment-guide.md](docs/deployment-guide.md) and [docs/security-checklist.md](docs/security-checklist.md) for full details.

---

## Project Scope Note
RoadConnect focuses on service discovery, direct Phone/WhatsApp communication, and AI-assisted recommendations. Bookings, pricing confirmations, and payments occur directly between customers and local providers.
