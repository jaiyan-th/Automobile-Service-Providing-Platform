# RoadConnect

**Your Journey. Your Ride. Your Roadside Support.**

RoadConnect is a full-stack, location-based car rental, cab discovery, and emergency roadside assistance platform built with **React + TypeScript + Tailwind CSS + Framer Motion** (Professional Light UI), **Java 21 + Spring Boot 3.4**, and **Neon PostgreSQL / H2**.

## Key Differentiators

- **Doorstep & On-Site Mechanic Discovery**: Filter mechanics who travel to your breakdown location.
- **Live Provider Availability**: Providers manually toggle `Available`, `Busy`, or `Unavailable` with staleness detection.
- **Problem-Specific Roadside Search**: Tyre puncture, battery failure, engine breakdown, starting issue, and towing.
- **Verified Local Providers**: Administrator review of business details and verification documents before public listing.
- **Continue Your Journey**: Seamless transition from roadside breakdown to nearby rental cars or cabs.
- **RoadConnect AI**: Natural-language search grounded in real database providers.

## Project Structure

- `frontend/` — React, TypeScript, Vite, Tailwind CSS, Framer Motion, TanStack Query, Zustand, Leaflet, i18next (English & Tamil).
- `backend/` — Java 21, Spring Boot 3.4, Spring Data JPA, Spring Security (BCrypt + JWT + HttpOnly refresh cookies), Swagger UI (`/docs`).
- `docs/` — Architecture, ER diagram, deployment guide, and security checklist.

## Quick Start (Local Development)

### 1. Backend (Java Spring Boot)
```powershell
cd backend
mvn spring-boot:run
```
On startup, `DataSeeder` automatically creates service categories, the admin account (`admin@roadconnect.example` / `Admin@RoadConnect1`), and 4 verified Tamil Nadu providers.

### 2. Frontend (React + Vite)
```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` (and Swagger UI at `http://localhost:8000/docs`).

## Running Automated Tests

- **Backend**: `cd backend && mvn test`
- **Frontend**: `cd frontend && npm test && npm run build`
