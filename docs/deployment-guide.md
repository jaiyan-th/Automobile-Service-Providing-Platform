# Deployment Guide (Vercel + Render + Neon PostgreSQL)

## 1. Neon PostgreSQL + PostGIS
1. Create a Neon project and database `roadconnect`.
2. Set `DATABASE_URL` (`postgresql+asyncpg://...?ssl=require`) and `DATABASE_MIGRATION_URL` (`postgresql://...?sslmode=require`).
3. Run Alembic migrations:
   ```bash
   cd backend
   alembic upgrade head
   python -m scripts.seed_categories
   python -m scripts.create_admin
   ```

## 2. Backend on Render (Docker / Python FastAPI)
- Root directory: `backend`
- Runtime: Docker (`backend/Dockerfile`)
- Set `APP_ENV=production`, strong `JWT_SECRET_KEY` (32+ chars), `CORS_ORIGINS=["https://your-vercel-app.vercel.app"]`, and `FRONTEND_URL=https://your-vercel-app.vercel.app`.

## 3. Frontend on Vercel
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api/v1`.
