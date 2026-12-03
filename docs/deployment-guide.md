# Deployment Guide (Vercel + Render + Neon PostgreSQL)

## 1. Neon PostgreSQL
1. Create a Neon project and database `roadconnect`.
2. Set:
   - `SPRING_DATASOURCE_URL=jdbc:postgresql://<neon-host>/roadconnect?sslmode=require`
   - `SPRING_DATASOURCE_USERNAME=<user>`
   - `SPRING_DATASOURCE_PASSWORD=<password>`

## 2. Backend on Render (Docker / Java 21)
- Root directory: `backend`
- Runtime: Docker (`backend/Dockerfile`)
- Set `APP_PRODUCTION=true`, strong `JWT_SECRET_KEY`, and `CORS_ORIGINS=https://your-vercel-app.vercel.app`.

## 3. Frontend on Vercel
- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_BASE_URL=https://your-render-backend.onrender.com/api/v1`.
