import time
from collections import defaultdict

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings

_RATE_WINDOWS: dict[str, tuple[int, int]] = defaultdict(lambda: (0, 0))


class SecurityAndRateLimitMiddleware(BaseHTTPMiddleware):
    """Adds security headers and per-minute IP rate limiting on auth and AI routes."""

    async def dispatch(self, request: Request, call_next) -> Response:
        if settings.RATE_LIMIT_ENABLED:
            path = request.url.path
            limit = 0
            if path.startswith(f"{settings.API_V1_PREFIX}/auth/login") or path.startswith(
                f"{settings.API_V1_PREFIX}/auth/register"
            ) or path.startswith(f"{settings.API_V1_PREFIX}/auth/forgot-password"):
                limit = 20
            elif path.startswith(f"{settings.API_V1_PREFIX}/ai/chat"):
                limit = 30

            if limit > 0:
                ip = request.headers.get("x-forwarded-for") or (
                    request.client.host if request.client else "unknown"
                )
                key = f"{ip}:{path}"
                minute = int(time.time() // 60)
                win, count = _RATE_WINDOWS[key]
                new_count = count + 1 if win == minute else 1
                _RATE_WINDOWS[key] = (minute, new_count)
                if new_count > limit:
                    return JSONResponse(
                        status_code=429,
                        content={
                            "error": {
                                "code": "rate_limit_exceeded",
                                "message": "Too many requests. Please wait a minute and try again.",
                                "details": None,
                            }
                        },
                    )

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response
