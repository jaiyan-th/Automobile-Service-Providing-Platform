# Security & Production-Readiness Checklist

- [x] Argon2id password hashing (`app/core/security.py`).
- [x] Short-lived JWT access tokens kept in memory (never `localStorage`).
- [x] Refresh token rotation with family revocation on reuse via `HttpOnly` cookies (`Secure=true` in `production`).
- [x] Public `/auth/register` rejects `admin` role at schema level.
- [x] Backend RBAC (`require_roles`) enforced on all partner and admin endpoints.
- [x] Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`) and rate limiting via `SecurityAndRateLimitMiddleware`.
- [x] Production startup fails fast if `JWT_SECRET_KEY` is left as the default insecure value.
- [x] Parameterized SQLAlchemy queries (no raw string SQL interpolation).
- [x] AI responses grounded in database records with deterministic fallback when OpenAI is disabled.
- [x] Email verification / password reset wired to Resend HTTP API (explicitly returns `503` when `EMAIL_ENABLED=false`).
- [ ] Set `DATABASE_URL` to Neon PostgreSQL, `OPENAI_API_KEY`, `EMAIL_API_KEY`, and strong `JWT_SECRET_KEY` in your production host.
- [ ] Review Privacy Policy and Terms & Conditions with legal counsel before public launch.
