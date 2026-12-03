import math

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.category import ServiceCategory
from app.models.operating_hours import OperatingHours
from app.models.provider import ProviderProfile
from app.models.review import ModerationStatus, Review
from app.models.saved_provider import SavedProvider
from app.models.service import ProviderService
from app.schemas.provider import (
    OperatingHoursItem,
    ProviderCardResponse,
    ProviderDetailResponse,
    ProviderServiceResponse,
)
from app.services.geospatial_service import (
    effective_availability,
    find_providers_with_distance,
    is_availability_stale,
)


async def _get_review_stats_map(
    db: AsyncSession, provider_ids: list[str]
) -> dict[str, tuple[float, int]]:
    if not provider_ids:
        return {}
    stmt = (
        select(
            Review.provider_id,
            func.avg(Review.rating),
            func.count(Review.id),
        )
        .where(
            Review.provider_id.in_(provider_ids),
            Review.moderation_status == ModerationStatus.PUBLISHED,
        )
        .group_by(Review.provider_id)
    )
    rows = (await db.execute(stmt)).all()
    return {pid: (round(float(avg or 0), 2), int(cnt or 0)) for pid, avg, cnt in rows}


async def _get_services_map(
    db: AsyncSession, provider_ids: list[str]
) -> dict[str, list[ProviderServiceResponse]]:
    if not provider_ids:
        return {}
    stmt = (
        select(ProviderService, ServiceCategory.slug, ServiceCategory.name)
        .join(ServiceCategory, ProviderService.category_id == ServiceCategory.id)
        .where(
            ProviderService.provider_id.in_(provider_ids),
            ProviderService.is_active.is_(True),
        )
    )
    rows = (await db.execute(stmt)).all()
    grouped: dict[str, list[ProviderServiceResponse]] = {pid: [] for pid in provider_ids}
    for svc, cat_slug, cat_name in rows:
        grouped[svc.provider_id].append(
            ProviderServiceResponse(
                id=svc.id,
                provider_id=svc.provider_id,
                category_id=svc.category_id,
                category_slug=cat_slug,
                category_name=cat_name,
                service_name=svc.service_name,
                description=svc.description,
                problem_type=svc.problem_type,
                supports_on_site_service=svc.supports_on_site_service,
                indicative_price=float(svc.indicative_price)
                if svc.indicative_price is not None
                else None,
                is_active=svc.is_active,
            )
        )
    return grouped


async def search_providers(
    db: AsyncSession,
    *,
    q: str | None = None,
    category_slug: str | None = None,
    problem_type: str | None = None,
    latitude: float | None = None,
    longitude: float | None = None,
    radius_km: float = 25.0,
    min_rating: float | None = None,
    availability: str | None = None,
    on_site_only: bool = False,
    verified_only: bool = False,
    sort_by: str = "distance",
    page: int = 1,
    page_size: int = 12,
) -> dict:
    geo_results = await find_providers_with_distance(
        db, latitude=latitude, longitude=longitude, radius_km=radius_km
    )
    provider_ids = [p.id for p, _ in geo_results]
    review_stats = await _get_review_stats_map(db, provider_ids)
    services_map = await _get_services_map(db, provider_ids)

    cards: list[ProviderCardResponse] = []
    q_lower = q.lower().strip() if q else None

    for provider, distance_km in geo_results:
        svcs = services_map.get(provider.id, [])
        avg_rating, review_count = review_stats.get(provider.id, (0.0, 0))
        eff_avail = effective_availability(
            provider.availability_status, provider.availability_updated_at
        )
        stale = is_availability_stale(provider.availability_updated_at)
        supports_on_site = any(s.supports_on_site_service for s in svcs)
        cat_slugs = list(dict.fromkeys([s.category_slug for s in svcs if s.category_slug]))
        cat_names = list(dict.fromkeys([s.category_name for s in svcs if s.category_name]))

        if q_lower:
            haystack = " ".join(
                [
                    provider.business_name,
                    provider.business_description,
                    provider.city,
                    provider.business_address,
                    *[s.service_name for s in svcs],
                ]
            ).lower()
            if q_lower not in haystack:
                continue

        if category_slug and category_slug not in cat_slugs:
            continue

        if problem_type:
            if not any(
                (s.problem_type or "").lower() == problem_type.lower()
                or problem_type.lower() in s.service_name.lower()
                for s in svcs
            ):
                continue

        if on_site_only and not supports_on_site:
            continue

        if availability and eff_avail != availability:
            continue

        if min_rating is not None and avg_rating < min_rating:
            continue

        if verified_only and provider.verification_status.value != "approved":
            continue

        cards.append(
            ProviderCardResponse(
                id=provider.id,
                business_name=provider.business_name,
                business_description=provider.business_description,
                contact_number=provider.contact_number,
                whatsapp_number=provider.whatsapp_number,
                business_address=provider.business_address,
                city=provider.city,
                state=provider.state,
                postal_code=provider.postal_code,
                latitude=provider.latitude,
                longitude=provider.longitude,
                service_radius_km=provider.service_radius_km,
                availability_status=eff_avail,
                availability_updated_at=provider.availability_updated_at,
                is_availability_stale=stale,
                verification_status=provider.verification_status.value,
                image_url=provider.image_url,
                distance_km=distance_km,
                average_rating=avg_rating,
                review_count=review_count,
                supports_on_site_service=supports_on_site,
                categories=cat_names,
                services=svcs,
            )
        )

    if sort_by == "rating":
        cards.sort(
            key=lambda c: (
                -c.average_rating,
                c.distance_km if c.distance_km is not None else 999999,
            )
        )
    elif sort_by == "availability":
        order = {"available": 0, "busy": 1, "unknown": 2, "unavailable": 3}
        cards.sort(
            key=lambda c: (
                order.get(c.availability_status, 4),
                c.distance_km if c.distance_km is not None else 999999,
            )
        )
    else:
        cards.sort(
            key=lambda c: (
                c.distance_km if c.distance_km is not None else 999999,
                -c.average_rating,
            )
        )

    total = len(cards)
    total_pages = max(1, math.ceil(total / page_size))
    start = (page - 1) * page_size
    end = start + page_size

    return {
        "items": cards[start:end],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": total_pages,
    }


async def get_provider_detail(
    db: AsyncSession, provider_id: str, current_user_id: str | None = None
) -> ProviderDetailResponse:
    res = await db.execute(select(ProviderProfile).where(ProviderProfile.id == provider_id))
    provider = res.scalar_one_or_none()
    if provider is None:
        raise NotFoundException("Service provider not found")

    svcs = (await _get_services_map(db, [provider.id])).get(provider.id, [])
    review_stats = await _get_review_stats_map(db, [provider.id])
    avg_rating, review_count = review_stats.get(provider.id, (0.0, 0))

    dist_rows = (
        await db.execute(
            select(Review.rating, func.count(Review.id))
            .where(
                Review.provider_id == provider.id,
                Review.moderation_status == ModerationStatus.PUBLISHED,
            )
            .group_by(Review.rating)
        )
    ).all()
    rating_dist = {i: 0 for i in range(1, 6)}
    for r_val, cnt in dist_rows:
        rating_dist[int(r_val)] = int(cnt)

    hours_rows = (
        await db.execute(
            select(OperatingHours)
            .where(OperatingHours.provider_id == provider.id)
            .order_by(OperatingHours.day_of_week)
        )
    ).scalars().all()
    hours = [
        OperatingHoursItem(
            day_of_week=h.day_of_week,
            opening_time=h.opening_time,
            closing_time=h.closing_time,
            is_closed=h.is_closed,
        )
        for h in hours_rows
    ]

    is_saved = False
    if current_user_id:
        saved_res = await db.execute(
            select(SavedProvider.id).where(
                SavedProvider.customer_id == current_user_id,
                SavedProvider.provider_id == provider.id,
            )
        )
        is_saved = saved_res.scalar_one_or_none() is not None

    eff_avail = effective_availability(
        provider.availability_status, provider.availability_updated_at
    )
    stale = is_availability_stale(provider.availability_updated_at)

    return ProviderDetailResponse(
        id=provider.id,
        business_name=provider.business_name,
        business_description=provider.business_description,
        contact_number=provider.contact_number,
        whatsapp_number=provider.whatsapp_number,
        business_address=provider.business_address,
        city=provider.city,
        state=provider.state,
        postal_code=provider.postal_code,
        latitude=provider.latitude,
        longitude=provider.longitude,
        service_radius_km=provider.service_radius_km,
        availability_status=eff_avail,
        availability_updated_at=provider.availability_updated_at,
        is_availability_stale=stale,
        verification_status=provider.verification_status.value,
        image_url=provider.image_url,
        distance_km=None,
        average_rating=avg_rating,
        review_count=review_count,
        supports_on_site_service=any(s.supports_on_site_service for s in svcs),
        categories=list(dict.fromkeys([s.category_name for s in svcs if s.category_name])),
        services=svcs,
        operating_hours=hours,
        rating_distribution=rating_dist,
        is_saved=is_saved,
    )
