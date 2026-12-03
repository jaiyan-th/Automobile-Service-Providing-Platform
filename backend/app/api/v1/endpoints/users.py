from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.core.exceptions import AppException
from app.core.security import hash_password, verify_password
from app.db.session import get_db
from app.models.provider import ProviderProfile
from app.models.review import Review
from app.models.saved_provider import SavedProvider
from app.models.user import User
from app.schemas.common import MessageResponse
from app.schemas.user import ChangePasswordRequest, UpdateProfileRequest, UserProfileResponse

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=UserProfileResponse)
async def get_my_profile(current_user: User = Depends(get_current_user)) -> UserProfileResponse:
    return UserProfileResponse.model_validate(current_user)


@router.patch("/me", response_model=UserProfileResponse)
async def update_my_profile(
    payload: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserProfileResponse:
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.phone_number is not None:
        current_user.phone_number = payload.phone_number
    if payload.preferred_language is not None:
        current_user.preferred_language = payload.preferred_language

    await db.commit()
    await db.refresh(current_user)
    return UserProfileResponse.model_validate(current_user)


@router.post("/me/change-password", response_model=MessageResponse)
async def change_my_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    if not verify_password(payload.current_password, current_user.password_hash):
        raise AppException("Current password is incorrect", status_code=400, code="invalid_password")
    current_user.password_hash = hash_password(payload.new_password)
    await db.commit()
    return MessageResponse(message="Password changed successfully")


@router.delete("/me", response_model=MessageResponse)
async def delete_my_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    await db.delete(current_user)
    await db.commit()
    return MessageResponse(message="Account deleted successfully")


@router.get("/me/saved-providers")
async def get_my_saved_providers(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    stmt = (
        select(SavedProvider, ProviderProfile)
        .join(ProviderProfile, SavedProvider.provider_id == ProviderProfile.id)
        .where(SavedProvider.customer_id == current_user.id)
        .order_by(SavedProvider.created_at.desc())
    )
    rows = (await db.execute(stmt)).all()
    return [
        {
            "saved_id": sp.id,
            "provider_id": p.id,
            "business_name": p.business_name,
            "city": p.city,
            "state": p.state,
            "availability_status": p.availability_status.value,
            "verification_status": p.verification_status.value,
            "contact_number": p.contact_number,
            "whatsapp_number": p.whatsapp_number,
            "saved_at": sp.created_at.isoformat(),
        }
        for sp, p in rows
    ]


@router.get("/me/reviews")
async def get_my_reviews(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    stmt = (
        select(Review, ProviderProfile.business_name)
        .join(ProviderProfile, Review.provider_id == ProviderProfile.id)
        .where(Review.customer_id == current_user.id)
        .order_by(Review.created_at.desc())
    )
    rows = (await db.execute(stmt)).all()
    return [
        {
            "id": r.id,
            "provider_id": r.provider_id,
            "provider_name": bname,
            "rating": r.rating,
            "comment": r.comment,
            "moderation_status": r.moderation_status.value,
            "created_at": r.created_at.isoformat(),
            "updated_at": r.updated_at.isoformat(),
        }
        for r, bname in rows
    ]
