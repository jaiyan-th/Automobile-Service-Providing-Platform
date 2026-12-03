import httpx
import structlog

from app.core.config import settings

logger = structlog.get_logger(__name__)


class EmailDeliveryDisabledError(Exception):
    """Raised when email delivery is requested while EMAIL_ENABLED is false."""


async def send_email(to_email: str, subject: str, html_body: str) -> bool:
    if not settings.EMAIL_ENABLED or not settings.EMAIL_API_KEY:
        raise EmailDeliveryDisabledError(
            "Email delivery service is not configured on this server."
        )

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {settings.EMAIL_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "from": settings.EMAIL_FROM,
                "to": [to_email],
                "subject": subject,
                "html": html_body,
            },
        )
        if response.status_code >= 400:
            logger.error("email_delivery_failed", status_code=response.status_code)
            return False
    return True
