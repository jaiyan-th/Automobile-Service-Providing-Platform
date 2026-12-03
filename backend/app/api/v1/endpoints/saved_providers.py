from fastapi import APIRouter, Depends, status
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.core.exceptions import NotFoundException
from app.db.session import get_db
from app.models.provider import ProviderProfile
from app.models.saved_provider import SavedProvider
from app.models.user import User
from app.schemas.common import MessageResponse

router = APIRouter(prefix="/saved-providers", tags=["Saved Providers"])


@router.post("/{provider_id}", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def save_provider(
    provider_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    exists = (
        await db.execute(select(ProviderProfile.id).where(ProviderProfile.id == provider_id))
    ).scalar_one_or_none()
    if exists is None:
        raise NotFoundException("Provider not found")

    already = (
        await db.execute(
            select(SavedProvider).where(
                SavedProvider.customer_id == current_user.id,
                SavedProvider.provider_id == provider_id,
            )
        )
    ).scalar_one_or_none()
    if already is None:
        db.add(SavedProvider(customer_id=current_user.id, provider_id=provider_id))
        await db.commit()
    return MessageResponse(message="Provider saved")


@router.delete("/{provider_id}", response_model=MessageResponse)
async def remove_saved_provider(
    provider_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    await db.execute(
        delete(SavedProvider).where(
            SavedProvider.customer_id == current_user.id,
            SavedProvider.provider_id == provider_id,
        )
    )
    await db.commit()
    return MessageResponse(message="Provider removed from saved list")
