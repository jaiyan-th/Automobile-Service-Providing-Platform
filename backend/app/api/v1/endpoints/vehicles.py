from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.provider import ProviderProfile, VerificationStatus
from app.models.vehicle import Vehicle
from app.schemas.vehicle import VehicleResponse
from app.services.geospatial_service import haversine_km

router = APIRouter(prefix="/vehicles", tags=["Vehicles"])


@router.get("", response_model=list[VehicleResponse])
async def list_vehicles(
    vehicle_type: str | None = Query(default=None),
    rental_type: str | None = Query(default=None),
    min_seating: int | None = Query(default=None, ge=1),
    max_daily_price: float | None = Query(default=None, ge=0),
    lat: float | None = Query(default=None, ge=-90, le=90),
    lng: float | None = Query(default=None, ge=-180, le=180),
    radius_km: float = Query(default=50.0, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
) -> list[VehicleResponse]:
    stmt = (
        select(Vehicle, ProviderProfile)
        .join(ProviderProfile, Vehicle.provider_id == ProviderProfile.id)
        .where(
            ProviderProfile.is_active.is_(True),
            ProviderProfile.verification_status == VerificationStatus.APPROVED,
            Vehicle.availability_status == "available",
        )
    )
    rows = (await db.execute(stmt)).all()
    results: list[VehicleResponse] = []
    for v, p in rows:
        if vehicle_type and v.vehicle_type.value != vehicle_type:
            continue
        if rental_type and v.rental_type.value not in (rental_type, "both"):
            continue
        if min_seating and v.seating_capacity < min_seating:
            continue
        if (
            max_daily_price is not None
            and v.indicative_daily_price is not None
            and float(v.indicative_daily_price) > max_daily_price
        ):
            continue

        dist: float | None = None
        if lat is not None and lng is not None:
            dist = haversine_km(lat, lng, p.latitude, p.longitude)
            if dist > radius_km:
                continue

        results.append(
            VehicleResponse(
                id=v.id,
                provider_id=v.provider_id,
                provider_name=p.business_name,
                provider_city=p.city,
                provider_contact_number=p.contact_number,
                provider_whatsapp_number=p.whatsapp_number,
                provider_verification_status=p.verification_status.value,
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
                distance_km=dist,
            )
        )

    if lat is not None and lng is not None:
        results.sort(key=lambda x: x.distance_km if x.distance_km is not None else 999999.0)
    return results
