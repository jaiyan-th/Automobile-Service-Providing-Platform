from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import get_current_user, get_optional_user
from app.core.exceptions import NotFoundException
from app.db.session import get_db
from app.models.contact_interaction import ContactInteraction, InteractionType
from app.models.provider import ProviderProfile
from app.models.report import ProviderReport
from app.models.review import ModerationStatus, Review
from app.models.user import User
from app.models.vehicle import Vehicle
from app.schemas.common import MessageResponse, PaginatedResponse
from app.schemas.provider import ProviderCardResponse, ProviderDetailResponse, ProviderServiceResponse
from app.schemas.vehicle import VehicleResponse
from app.services import provider_service

router = APIRouter(prefix="/providers", tags=["Providers"])


@router.get("", response_model=PaginatedResponse[ProviderCardResponse])
async def list_providers(
    q: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None),
    problem_type: str | None = Query(default=None),
    min_rating: float | None = Query(default=None, ge=0, le=5),
    availability: str | None = Query(default=None),
    on_site_only: bool = Query(default=False),
    verified_only: bool = Query(default=False),
    sort_by: str = Query(default="rating", pattern="^(distance|rating|availability)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[ProviderCardResponse]:
    data = await provider_service.search_providers(
        db,
        q=q,
        category_slug=category,
        problem_type=problem_type,
        min_rating=min_rating,
        availability=availability,
        on_site_only=on_site_only,
        verified_only=verified_only,
        sort_by=sort_by,
        page=page,
        page_size=page_size,
    )
    return PaginatedResponse[ProviderCardResponse](**data)


@router.get("/nearby", response_model=PaginatedResponse[ProviderCardResponse])
async def nearby_providers(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180),
    radius_km: float = Query(default=15.0, ge=1, le=200),
    q: str | None = Query(default=None, max_length=120),
    category: str | None = Query(default=None),
    problem_type: str | None = Query(default=None),
    min_rating: float | None = Query(default=None, ge=0, le=5),
    availability: str | None = Query(default=None),
    on_site_only: bool = Query(default=False),
    verified_only: bool = Query(default=False),
    sort_by: str = Query(default="distance", pattern="^(distance|rating|availability)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
) -> PaginatedResponse[ProviderCardResponse]:
    data = await provider_service.search_providers(
        db,
        q=q,
        category_slug=category,
        problem_type=problem_type,
        latitude=lat,
        longitude=lng,
        radius_km=radius_km,
        min_rating=min_rating,
        availability=availability,
        on_site_only=on_site_only,
        verified_only=verified_only,
        sort_by=sort_by,
        page=page,
        page_size=page_size,
    )
    return PaginatedResponse[ProviderCardResponse](**data)


@router.get("/{provider_id}", response_model=ProviderDetailResponse)
async def get_provider(
    provider_id: str,
    current_user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
) -> ProviderDetailResponse:
    return await provider_service.get_provider_detail(
        db, provider_id, current_user.id if current_user else None
    )


@router.get("/{provider_id}/services", response_model=list[ProviderServiceResponse])
async def get_provider_services(
    provider_id: str, db: AsyncSession = Depends(get_db)
) -> list[ProviderServiceResponse]:
    detail = await provider_service.get_provider_detail(db, provider_id)
    return detail.services


@router.get("/{provider_id}/vehicles", response_model=list[VehicleResponse])
async def get_provider_vehicles(
    provider_id: str, db: AsyncSession = Depends(get_db)
) -> list[VehicleResponse]:
    res = await db.execute(select(ProviderProfile).where(ProviderProfile.id == provider_id))
    provider = res.scalar_one_or_none()
    if provider is None:
        raise NotFoundException("Provider not found")
    vehicles = (
        await db.execute(select(Vehicle).where(Vehicle.provider_id == provider_id))
    ).scalars().all()
    return [
        VehicleResponse(
            id=v.id,
            provider_id=v.provider_id,
            provider_name=provider.business_name,
            provider_city=provider.city,
            provider_contact_number=provider.contact_number,
            provider_whatsapp_number=provider.whatsapp_number,
            provider_verification_status=provider.verification_status.value,
            vehicle_name=v.vehicle_name,
            vehicle_type=v.vehicle_type.value,
            seating_capacity=v.seating_capacity,
            transmission_type=v.transmission_type.value,
            rental_type=v.rental_type.value,
            indicative_hourly_price=float(v.indicative_hourly_price)
            if v.indicative_hourly_price is not None
            else None,
            indicative_daily_price=float(v.indicative_daily_price)
            if v.indicative_daily_price is not None
            else None,
            image_url=v.image_url,
            availability_status=v.availability_status,
        )
        for v in vehicles
    ]


@router.get("/{provider_id}/reviews")
async def get_provider_reviews(provider_id: str, db: AsyncSession = Depends(get_db)) -> list[dict]:
    stmt = (
        select(Review, User.full_name)
        .join(User, Review.customer_id == User.id)
        .where(
            Review.provider_id == provider_id,
            Review.moderation_status == ModerationStatus.PUBLISHED,
        )
        .order_by(Review.created_at.desc())
    )
    rows = (await db.execute(stmt)).all()
    return [
        {
            "id": r.id,
            "customer_id": r.customer_id,
            "customer_name": full_name,
            "provider_id": r.provider_id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat(),
            "updated_at": r.updated_at.isoformat(),
        }
        for r, full_name in rows
    ]


@router.post("/{provider_id}/contact-interactions", status_code=status.HTTP_201_CREATED)
async def record_contact_interaction(
    provider_id: str,
    interaction_type: InteractionType = Query(...),
    current_user: User | None = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await db.execute(select(ProviderProfile.id).where(ProviderProfile.id == provider_id))
    if res.scalar_one_or_none() is None:
        raise NotFoundException("Provider not found")
    db.add(
        ContactInteraction(
            customer_id=current_user.id if current_user else None,
            provider_id=provider_id,
            interaction_type=interaction_type,
        )
    )
    await db.commit()
    return MessageResponse(message="Contact interaction recorded")


@router.post("/{provider_id}/report", status_code=status.HTTP_201_CREATED)
async def report_provider(
    provider_id: str,
    reason: str = Query(..., min_length=3, max_length=120),
    description: str = Query(default="", max_length=1000),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    res = await db.execute(select(ProviderProfile.id).where(ProviderProfile.id == provider_id))
    if res.scalar_one_or_none() is None:
        raise NotFoundException("Provider not found")
    db.add(
        ProviderReport(
            reported_by=current_user.id,
            provider_id=provider_id,
            reason=reason.strip(),
            description=description.strip(),
        )
    )
    await db.commit()
    return MessageResponse(message="Report submitted for administrator review")
