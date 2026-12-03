from fastapi import APIRouter, Depends, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user
from app.core.exceptions import ConflictException, ForbiddenException, NotFoundException
from app.db.session import get_db
from app.models.provider import ProviderProfile
from app.models.review import ModerationStatus, Review
from app.models.user import User, UserRole
from app.schemas.common import MessageResponse

router = APIRouter(tags=["Reviews"])


class ReviewCreateRequest(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(default="", max_length=1500)


class ReviewUpdateRequest(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)
    comment: str | None = Field(default=None, max_length=1500)


@router.post("/providers/{provider_id}/reviews", status_code=status.HTTP_201_CREATED)
async def create_review(
    provider_id: str,
    payload: ReviewCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    provider = (
        await db.execute(select(ProviderProfile).where(ProviderProfile.id == provider_id))
    ).scalar_one_or_none()
    if provider is None:
        raise NotFoundException("Service provider not found")
    if provider.user_id == current_user.id:
        raise ForbiddenException("You cannot review your own business")

    existing = (
        await db.execute(
            select(Review).where(
                Review.customer_id == current_user.id, Review.provider_id == provider_id
            )
        )
    ).scalar_one_or_none()
    if existing is not None:
        raise ConflictException(
            "You have already reviewed this provider. You can edit your existing review."
        )

    review = Review(
        customer_id=current_user.id,
        provider_id=provider_id,
        rating=payload.rating,
        comment=payload.comment.strip(),
        moderation_status=ModerationStatus.PUBLISHED,
    )
    db.add(review)
    await db.commit()
    await db.refresh(review)
    return {
        "id": review.id,
        "provider_id": review.provider_id,
        "customer_id": review.customer_id,
        "rating": review.rating,
        "comment": review.comment,
        "created_at": review.created_at.isoformat(),
    }


@router.patch("/reviews/{review_id}")
async def update_review(
    review_id: str,
    payload: ReviewUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> dict:
    review = (await db.execute(select(Review).where(Review.id == review_id))).scalar_one_or_none()
    if review is None:
        raise NotFoundException("Review not found")
    if review.customer_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise ForbiddenException("You can only edit your own review")

    if payload.rating is not None:
        review.rating = payload.rating
    if payload.comment is not None:
        review.comment = payload.comment.strip()
    await db.commit()
    await db.refresh(review)
    return {
        "id": review.id,
        "rating": review.rating,
        "comment": review.comment,
        "updated_at": review.updated_at.isoformat(),
    }


@router.delete("/reviews/{review_id}", response_model=MessageResponse)
async def delete_review(
    review_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    review = (await db.execute(select(Review).where(Review.id == review_id))).scalar_one_or_none()
    if review is None:
        raise NotFoundException("Review not found")
    if review.customer_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise ForbiddenException("You can only delete your own review")
    await db.delete(review)
    await db.commit()
    return MessageResponse(message="Review deleted")


@router.post("/reviews/{review_id}/report", response_model=MessageResponse)
async def flag_review(
    review_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    review = (await db.execute(select(Review).where(Review.id == review_id))).scalar_one_or_none()
    if review is None:
        raise NotFoundException("Review not found")
    review.moderation_status = ModerationStatus.FLAGGED
    await db.commit()
    return MessageResponse(message="Review flagged for moderation")
