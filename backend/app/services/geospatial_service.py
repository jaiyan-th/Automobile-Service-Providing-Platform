import math
from datetime import UTC, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.provider import AvailabilityStatus, ProviderProfile, VerificationStatus

AVAILABILITY_STALE_HOURS = 24


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 2)


def is_availability_stale(updated_at: datetime | None) -> bool:
    if updated_at is None:
        return True
    if updated_at.tzinfo is None:
        updated_at = updated_at.replace(tzinfo=UTC)
    return datetime.now(UTC) - updated_at > timedelta(hours=AVAILABILITY_STALE_HOURS)


def effective_availability(status: AvailabilityStatus, updated_at: datetime | None) -> str:
    if is_availability_stale(updated_at):
        return AvailabilityStatus.UNKNOWN.value
    return status.value


async def find_providers_with_distance(
    db: AsyncSession,
    latitude: float | None = None,
    longitude: float | None = None,
    radius_km: float = 25.0,
) -> list[tuple[ProviderProfile, float | None]]:
    if latitude is not None and longitude is not None and settings.is_postgres:
        user_point = func.ST_SetSRID(func.ST_MakePoint(longitude, latitude), 4326)
        distance_expr = (func.ST_Distance(ProviderProfile.geographic_location, user_point) / 1000.0).label(
            "distance_km"
        )
        stmt = (
            select(ProviderProfile, distance_expr)
            .where(
                ProviderProfile.is_active.is_(True),
                ProviderProfile.verification_status == VerificationStatus.APPROVED,
                func.ST_DWithin(
                    ProviderProfile.geographic_location,
                    user_point,
                    radius_km * 1000.0,
                ),
            )
            .order_by(distance_expr.asc())
        )
        rows = (await db.execute(stmt)).all()
        return [(p, round(float(d), 2) if d is not None else None) for p, d in rows]

    stmt = select(ProviderProfile).where(
        ProviderProfile.is_active.is_(True),
        ProviderProfile.verification_status == VerificationStatus.APPROVED,
    )
    providers = (await db.execute(stmt)).scalars().all()
    results: list[tuple[ProviderProfile, float | None]] = []
    for p in providers:
        if latitude is not None and longitude is not None:
            dist = haversine_km(latitude, longitude, p.latitude, p.longitude)
            if dist <= radius_km:
                results.append((p, dist))
        else:
            results.append((p, None))

    if latitude is not None and longitude is not None:
        results.sort(key=lambda item: item[1] if item[1] is not None else 999999.0)
    return results
