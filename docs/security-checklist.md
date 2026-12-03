# Security & Production-Readiness Checklist

- [x] Argon2id password hashing (`app/core/security.py`).
- [x] Short-lived JWT access tokens kept in memory (never `localStorage`).
- [x] Refresh token rotation with family revocation on reuse via `HttpOnly` cookies.
- [x] Public `/auth/register` rejects `admin` role at schema level.
- [x] Backend RBAC (`require_roles`) enforced on all partner and admin endpoints.
- [x] Parameterized SQLAlchemy queries (no raw string SQL interpolation).
- [x] AI responses grounded in database records; provider text treated as untrusted data.
- [x] Email verification / password reset explicitly disabled when `EMAIL_ENABLED=false` (never faked).
- [ ] Configure production HTTPS, `APP_ENV=production`, strong `JWT_SECRET_KEY`, and private S3/R2 bucket for verification documents before public launch.
- [ ] Review Privacy Policy and Terms & Conditions with legal counsel before public launch.
