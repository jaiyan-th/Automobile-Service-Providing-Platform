# Security & Production-Readiness Checklist

- [x] BCrypt password hashing (`SecurityConfig.java`).
- [x] Short-lived JWT access tokens kept in memory (never `localStorage`).
- [x] Refresh token rotation with family revocation on reuse via `HttpOnly` cookies (`Secure=true` in `prod`).
- [x] Public `/auth/register` rejects `admin` role at validation level.
- [x] Backend RBAC (`hasRole("PROVIDER")`, `hasRole("ADMIN")`) enforced on all partner and admin endpoints.
- [x] Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`).
- [x] Rate limiting on `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/forgot-password`, and `/api/v1/ai/chat`.
- [x] Flyway schema migrations (`V1__init_schema.sql`) and `ddl-auto: validate` in `application-prod.yml`.
- [x] Production startup fails fast if `JWT_SECRET_KEY` is left as the default insecure value.
- [x] Demo provider seeding disabled automatically when `APP_PRODUCTION=true`.
- [x] AI responses grounded in database records with deterministic fallback when OpenAI is disabled.
- [x] Email verification and password reset wired to Resend HTTP API (explicitly returns `503` when `EMAIL_ENABLED=false`).
- [ ] Set `SPRING_DATASOURCE_URL` to Neon PostgreSQL, `OPENAI_API_KEY`, `EMAIL_API_KEY`, and strong `JWT_SECRET_KEY` in your production host.
- [ ] Review Privacy Policy and Terms & Conditions with legal counsel before public launch.
