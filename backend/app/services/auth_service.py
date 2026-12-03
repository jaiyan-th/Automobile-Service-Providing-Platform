from datetime import UTC, datetime, timedelta
from uuid import uuid4

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.exceptions import (
    AppException,
    ConflictException,
    ForbiddenException,
    UnauthorizedException,
)
from app.core.security import (
    create_access_token,
    generate_opaque_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.integrations.email.service import EmailDeliveryDisabledError, send_email
from app.models.refresh_session import RefreshSession
from app.models.user import EmailVerificationToken, PasswordResetToken, User, UserRole
from app.schemas.auth import RegisterRequest


def _ensure_utc(dt: datetime) -> datetime:
    return dt.replace(tzinfo=UTC) if dt.tzinfo is None else dt


async def register_user(db: AsyncSession, payload: RegisterRequest) -> tuple[User, bool]:
    email_lower = payload.email.lower().strip()
    existing = await db.execute(select(User).where(User.email == email_lower))
    if existing.scalar_one_or_none() is not None:
        raise ConflictException("An account with this email already exists")

    user = User(
        full_name=payload.full_name.strip(),
        email=email_lower,
        phone_number=payload.phone_number,
        password_hash=hash_password(payload.password),
        role=UserRole(payload.role.value),
        is_active=True,
        is_email_verified=False,
        preferred_language=payload.preferred_language,
    )
    db.add(user)
    await db.flush()

    email_sent = False
    if settings.EMAIL_ENABLED and settings.EMAIL_API_KEY:
        raw_token = generate_opaque_token()
        db.add(
            EmailVerificationToken(
                user_id=user.id,
                token_hash=hash_token(raw_token),
                expires_at=datetime.now(UTC) + timedelta(hours=24),
                created_at=datetime.now(UTC),
            )
        )
        verify_url = f"{settings.FRONTEND_URL}/verify-email?token={raw_token}"
        try:
            email_sent = await send_email(
                user.email,
                "Verify your RoadConnect email",
                f"<p>Hello {user.full_name},</p>"
                f"<p>Verify your email: <a href='{verify_url}'>{verify_url}</a></p>",
            )
        except EmailDeliveryDisabledError:
            email_sent = False

    await db.commit()
    await db.refresh(user)
    return user, email_sent


async def authenticate_user(db: AsyncSession, email: str, password: str) -> User:
    result = await db.execute(select(User).where(User.email == email.lower().strip()))
    user = result.scalar_one_or_none()
    if user is None or not verify_password(password, user.password_hash):
        raise UnauthorizedException("Invalid email or password")
    if not user.is_active:
        raise ForbiddenException("Your account has been suspended. Please contact support.")
    return user


async def issue_tokens(db: AsyncSession, user: User) -> tuple[str, str]:
    access_token = create_access_token(subject=user.id, role=user.role.value)
    raw_refresh = generate_opaque_token(48)
    session = RefreshSession(
        user_id=user.id,
        token_hash=hash_token(raw_refresh),
        family_id=str(uuid4()),
        expires_at=datetime.now(UTC) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )
    db.add(session)
    await db.commit()
    return access_token, raw_refresh


async def rotate_refresh_token(db: AsyncSession, raw_refresh: str) -> tuple[User, str, str]:
    token_hash_val = hash_token(raw_refresh)
    result = await db.execute(
        select(RefreshSession).where(RefreshSession.token_hash == token_hash_val)
    )
    session = result.scalar_one_or_none()
    if session is None:
        raise UnauthorizedException("Invalid refresh session")

    if session.revoked:
        await db.execute(
            update(RefreshSession)
            .where(RefreshSession.family_id == session.family_id)
            .values(revoked=True)
        )
        await db.commit()
        raise UnauthorizedException("Refresh token reuse detected. Please sign in again.")

    if _ensure_utc(session.expires_at) < datetime.now(UTC):
        session.revoked = True
        await db.commit()
        raise UnauthorizedException("Refresh session has expired")

    user_res = await db.execute(select(User).where(User.id == session.user_id))
    user = user_res.scalar_one_or_none()
    if user is None or not user.is_active:
        raise UnauthorizedException("User account is inactive")

    new_raw_refresh = generate_opaque_token(48)
    new_hash = hash_token(new_raw_refresh)
    session.revoked = True
    session.replaced_by_token_hash = new_hash

    db.add(
        RefreshSession(
            user_id=user.id,
            token_hash=new_hash,
            family_id=session.family_id,
            expires_at=datetime.now(UTC) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
    )
    await db.commit()

    access_token = create_access_token(subject=user.id, role=user.role.value)
    return user, access_token, new_raw_refresh


async def revoke_refresh_token(db: AsyncSession, raw_refresh: str | None) -> None:
    if not raw_refresh:
        return
    token_hash_val = hash_token(raw_refresh)
    await db.execute(
        update(RefreshSession)
        .where(RefreshSession.token_hash == token_hash_val)
        .values(revoked=True)
    )
    await db.commit()


async def verify_email_token(db: AsyncSession, raw_token: str) -> None:
    token_hash_val = hash_token(raw_token)
    res = await db.execute(
        select(EmailVerificationToken).where(EmailVerificationToken.token_hash == token_hash_val)
    )
    record = res.scalar_one_or_none()
    if (
        record is None
        or record.used_at is not None
        or _ensure_utc(record.expires_at) < datetime.now(UTC)
    ):
        raise AppException("Invalid or expired email verification token", status_code=400)

    record.used_at = datetime.now(UTC)
    await db.execute(update(User).where(User.id == record.user_id).values(is_email_verified=True))
    await db.commit()


async def request_password_reset(db: AsyncSession, email: str) -> None:
    if not settings.EMAIL_ENABLED or not settings.EMAIL_API_KEY:
        raise AppException(
            "Password reset via email is disabled because no email service is configured.",
            status_code=503,
            code="email_service_disabled",
        )

    res = await db.execute(select(User).where(User.email == email.lower().strip()))
    user = res.scalar_one_or_none()
    if user is None:
        return

    raw_token = generate_opaque_token()
    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=hash_token(raw_token),
            expires_at=datetime.now(UTC) + timedelta(hours=1),
            created_at=datetime.now(UTC),
        )
    )
    await db.commit()

    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={raw_token}"
    await send_email(
        user.email,
        "Reset your RoadConnect password",
        f"<p>Hello {user.full_name},</p>"
        f"<p>Reset your password: <a href='{reset_url}'>{reset_url}</a></p>",
    )


async def reset_password_with_token(db: AsyncSession, raw_token: str, new_password: str) -> None:
    token_hash_val = hash_token(raw_token)
    res = await db.execute(
        select(PasswordResetToken).where(PasswordResetToken.token_hash == token_hash_val)
    )
    record = res.scalar_one_or_none()
    if (
        record is None
        or record.used_at is not None
        or _ensure_utc(record.expires_at) < datetime.now(UTC)
    ):
        raise AppException("Invalid or expired password reset token", status_code=400)

    record.used_at = datetime.now(UTC)
    await db.execute(
        update(User)
        .where(User.id == record.user_id)
        .values(password_hash=hash_password(new_password))
    )
    await db.execute(
        update(RefreshSession).where(RefreshSession.user_id == record.user_id).values(revoked=True)
    )
    await db.commit()
