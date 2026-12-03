# RoadConnect System Architecture

```mermaid
flowchart LR
  U[Customers / Providers / Admins] --> FE[React + TypeScript + Vite]
  FE -->|HTTPS REST JSON + HttpOnly Refresh Cookie| API[FastAPI Backend /api/v1]
  API --> AUTH[Auth & RBAC Layer]
  API --> GEO[Geospatial Service]
  API --> AI[AI Orchestrator + Fallback]
  GEO --> DB[(Neon PostgreSQL + PostGIS)]
  AUTH --> DB
  AI -->|Grounded Tool Queries| DB
  AI -->|Optional| OAI[OpenAI API]
```

## Layer Separation
1. **API Endpoints (`app/api/v1/endpoints/`)**: Request validation, dependency injection, HTTP status codes.
2. **Services (`app/services/`)**: Business logic, geospatial filtering, token rotation, provider search.
3. **Models (`app/models/`)**: SQLAlchemy 2.0 ORM tables with UUID primary keys and UTC timestamps.
4. **Integrations (`app/integrations/`)**: OpenAI assistant with deterministic fallback, Resend email adapter.
