# RoadConnect

**Your Journey. Your Ride. Your Roadside Support.**

RoadConnect is a full-stack, location-based car rental, cab discovery, and emergency roadside assistance platform built with **React + TypeScript + Tailwind CSS + Framer Motion** (Professional Light UI), **Python + FastAPI**, **Neon PostgreSQL + PostGIS**, and **OpenAI API** (with a deterministic rule-based fallback).

## Key Differentiators

- **Doorstep & On-Site Mechanic Discovery**: Filter mechanics who travel to your breakdown location.
- **Live Provider Availability**: Providers manually toggle `Available`, `Busy`, or `Unavailable` with staleness detection.
- **Problem-Specific Roadside Search**: Tyre puncture, battery failure, engine breakdown, starting issue, and towing.
- **Verified Local Providers**: Administrator review of business details and verification documents before public listing.
- **Continue Your Journey**: Seamless transition from roadside breakdown to nearby rental cars or cabs.
- **RoadConnect AI**: Natural-language search grounded in real database providers and vehicles.

## Project Structure

- `frontend/` — React, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack Query, Zustand, Leaflet, i18next (English & Tamil).
- `backend/` — Python, FastAPI, SQLAlchemy 2.0 async, Alembic, PostGIS geospatial queries, Argon2id + JWT + HttpOnly refresh cookies, OpenAI integration.
- `docs/` — Architecture, ER diagram, deployment guide, and security checklist.

## Quick Start (Local Development)

### 1. Backend (Python FastAPI)
```powershell
cd backend
.\.venv\Scripts\python.exe -m scripts.seed_demo_data
.\.venv\Scripts\python.exe -m scripts.create_admin
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` (and Swagger UI at `http://localhost:8000/docs`).

## Running Automated Tests

- **Backend**: `cd backend && .\.venv\Scripts\pytest.exe -v`
- **Frontend**: `cd frontend && npm test && npm run build`
