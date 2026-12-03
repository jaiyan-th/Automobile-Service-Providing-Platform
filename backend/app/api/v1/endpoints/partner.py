from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_roles
from app.core.exceptions import ConflictException, NotFoundException
from app.db.session import get_db
from app.models.category import ServiceCategory
from app.models.contact_interaction import ContactInteraction
from app.models.operating_hours import OperatingHours
from app.models.provider import AvailabilityStatus, ProviderProfile, VerificationStatus
from app.models.service import ProviderService
from app.models.user import User, UserRole
from app.models.vehicle import RentalType, TransmissionType, Vehicle, VehicleType
from app.models.verification import VerificationDocument
from app.schemas.common import MessageResponse
from app.schemas.provider import (
    AvailabilityUpdateRequest,
    OperatingHoursItem,
    ProviderDetailResponse,
    ProviderProfileCreate,
    ProviderProfileUpdate,
    ProviderServiceCreate,
    ProviderServiceResponse,
    ProviderServiceUpdate,
)
from app.schemas.vehicle import VehicleCreate, VehicleResponse, VehicleUpdate
from app.services import provider_service

router = APIRouter(prefix="/partner", tags=["Service Provider Partner"])

LOCAL_DOC_DIR = Path("local_storage/verification_docs")


async def _get_partner_profile(db: AsyncSession, user_id: str) -> ProviderProfile:
    res = await db.execute(select(ProviderProfile).where(ProviderProfile.user_id == user_id))
    profile = res.scalar_one_or_none()
    if profile is None:
        raise NotFoundException("Provider business profile has not been created yet")
    return profile


@router.post("/profile", response_model=ProviderDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_partner_profile(
    payload: ProviderProfileCreate,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> ProviderDetailResponse:
    existing = await db.execute(
        select(ProviderProfile).where(ProviderProfile.user_id == current_user.id)
    )
    if existing.scalar_one_or_none() is not None:
        raise ConflictException("Provider profile already exists")

    profile = ProviderProfile(
        user_id=current_user.id,
        business_name=payload.business_name.strip(),
        business_description=payload.business_description.strip(),
        contact_number=payload.contact_number,
        whatsapp_number=payload.whatsapp_number,
        business_address=payload.business_address.strip(),
        city=payload.city.strip(),
        state=payload.state.strip(),
        postal_code=payload.postal_code.strip(),
        latitude=payload.latitude,
        longitude=payload.longitude,
        geographic_location=(payload.longitude, payload.latitude),
        service_radius_km=payload.service_radius_km,
        availability_status=AvailabilityStatus.UNKNOWN,
        verification_status=VerificationStatus.PENDING,
        image_url=payload.image_url,
    )
    db.add(profile)
    await db.commit()
    await db.refresh(profile)
    return await provider_service.get_provider_detail(db, profile.id)


@router.get("/profile", response_model=ProviderDetailResponse)
async def get_my_partner_profile(
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> ProviderDetailResponse:
    profile = await _get_partner_profile(db, current_user.id)
    return await provider_service.get_provider_detail(db, profile.id)


@router.patch("/profile", response_model=ProviderDetailResponse)
async def update_my_partner_profile(
    payload: ProviderProfileUpdate,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> ProviderDetailResponse:
    profile = await _get_partner_profile(db, current_user.id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    if payload.latitude is not None or payload.longitude is not None:
        profile.geographic_location = (profile.longitude, profile.latitude)
    await db.commit()
    return await provider_service.get_provider_detail(db, profile.id)


@router.patch("/availability", response_model=ProviderDetailResponse)
async def update_availability(
    payload: AvailabilityUpdateRequest,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> ProviderDetailResponse:
    profile = await _get_partner_profile(db, current_user.id)
    profile.availability_status = AvailabilityStatus(payload.availability_status)
    profile.availability_updated_at = datetime.now(UTC)
    await db.commit()
    return await provider_service.get_provider_detail(db, profile.id)


@router.post("/services", response_model=ProviderServiceResponse, status_code=status.HTTP_201_CREATED)
async def add_partner_service(
    payload: ProviderServiceCreate,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> ProviderServiceResponse:
    profile = await _get_partner_profile(db, current_user.id)
    cat = (
        await db.execute(select(ServiceCategory).where(ServiceCategory.id == payload.category_id))
    ).scalar_one_or_none()
    if cat is None:
        raise NotFoundException("Service category not found")

    svc = ProviderService(
        provider_id=profile.id,
        category_id=cat.id,
        service_name=payload.service_name.strip(),
        description=payload.description.strip(),
        problem_type=payload.problem_type,
        supports_on_site_service=payload.supports_on_site_service,
        indicative_price=payload.indicative_price,
        is_active=payload.is_active,
    )
    db.add(svc)
    await db.commit()
    await db.refresh(svc)
    return ProviderServiceResponse(
        id=svc.id,
        provider_id=svc.provider_id,
        category_id=svc.category_id,
        category_slug=cat.slug,
        category_name=cat.name,
        service_name=svc.service_name,
        description=svc.description,
        problem_type=svc.problem_type,
        supports_on_site_service=svc.supports_on_site_service,
        indicative_price=float(svc.indicative_price) if svc.indicative_price is not None else None,
        is_active=svc.is_active,
    )


@router.patch("/services/{service_id}", response_model=ProviderServiceResponse)
async def update_partner_service(
    service_id: str,
    payload: ProviderServiceUpdate,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> ProviderServiceResponse:
    profile = await _get_partner_profile(db, current_user.id)
    svc = (
        await db.execute(
            select(ProviderService).where(
                ProviderService.id == service_id,
                ProviderService.provider_id == profile.id,
            )
        )
    ).scalar_one_or_none()
    if svc is None:
        raise NotFoundException("Service not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(svc, field, value)
    await db.commit()
    await db.refresh(svc)
    return ProviderServiceResponse(
        id=svc.id,
        provider_id=svc.provider_id,
        category_id=svc.category_id,
        service_name=svc.service_name,
        description=svc.description,
        problem_type=svc.problem_type,
        supports_on_site_service=svc.supports_on_site_service,
        indicative_price=float(svc.indicative_price) if svc.indicative_price is not None else None,
        is_active=svc.is_active,
    )


@router.delete("/services/{service_id}", response_model=MessageResponse)
async def delete_partner_service(
    service_id: str,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    profile = await _get_partner_profile(db, current_user.id)
    res = await db.execute(
        delete(ProviderService).where(
            ProviderService.id == service_id,
            ProviderService.provider_id == profile.id,
        )
    )
    if res.rowcount == 0:
        raise NotFoundException("Service not found")
    await db.commit()
    return MessageResponse(message="Service removed")


@router.post("/vehicles", response_model=VehicleResponse, status_code=status.HTTP_201_CREATED)
async def add_partner_vehicle(
    payload: VehicleCreate,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> VehicleResponse:
    profile = await _get_partner_profile(db, current_user.id)
    vehicle = Vehicle(
        provider_id=profile.id,
        vehicle_name=payload.vehicle_name.strip(),
        vehicle_type=VehicleType(payload.vehicle_type),
        seating_capacity=payload.seating_capacity,
        transmission_type=TransmissionType(payload.transmission_type),
        rental_type=RentalType(payload.rental_type),
        indicative_hourly_price=payload.indicative_hourly_price,
        indicative_daily_price=payload.indicative_daily_price,
        image_url=payload.image_url,
        availability_status=payload.availability_status,
    )
    db.add(vehicle)
    await db.commit()
    await db.refresh(vehicle)
    return VehicleResponse(
        id=vehicle.id,
        provider_id=vehicle.provider_id,
        provider_name=profile.business_name,
        vehicle_name=vehicle.vehicle_name,
        vehicle_type=vehicle.vehicle_type.value,
        seating_capacity=vehicle.seating_capacity,
        transmission_type=vehicle.transmission_type.value,
        rental_type=vehicle.rental_type.value,
        indicative_hourly_price=float(vehicle.indicative_hourly_price)
        if vehicle.indicative_hourly_price is not None
        else None,
        indicative_daily_price=float(vehicle.indicative_daily_price)
        if vehicle.indicative_daily_price is not None
        else None,
        image_url=vehicle.image_url,
        availability_status=vehicle.availability_status,
    )


@router.patch("/vehicles/{vehicle_id}", response_model=VehicleResponse)
async def update_partner_vehicle(
    vehicle_id: str,
    payload: VehicleUpdate,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> VehicleResponse:
    profile = await _get_partner_profile(db, current_user.id)
    vehicle = (
        await db.execute(
            select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.provider_id == profile.id)
        )
    ).scalar_one_or_none()
    if vehicle is None:
        raise NotFoundException("Vehicle not found")

    data = payload.model_dump(exclude_unset=True)
    if "vehicle_type" in data:
        data["vehicle_type"] = VehicleType(data["vehicle_type"])
    if "transmission_type" in data:
        data["transmission_type"] = TransmissionType(data["transmission_type"])
    if "rental_type" in data:
        data["rental_type"] = RentalType(data["rental_type"])
    for k, v in data.items():
        setattr(vehicle, k, v)
    await db.commit()
    await db.refresh(vehicle)
    return VehicleResponse(
        id=vehicle.id,
        provider_id=vehicle.provider_id,
        provider_name=profile.business_name,
        vehicle_name=vehicle.vehicle_name,
        vehicle_type=vehicle.vehicle_type.value,
        seating_capacity=vehicle.seating_capacity,
        transmission_type=vehicle.transmission_type.value,
        rental_type=vehicle.rental_type.value,
        indicative_hourly_price=float(vehicle.indicative_hourly_price)
        if vehicle.indicative_hourly_price is not None
        else None,
        indicative_daily_price=float(vehicle.indicative_daily_price)
        if vehicle.indicative_daily_price is not None
        else None,
        image_url=vehicle.image_url,
        availability_status=vehicle.availability_status,
    )


@router.delete("/vehicles/{vehicle_id}", response_model=MessageResponse)
async def delete_partner_vehicle(
    vehicle_id: str,
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    profile = await _get_partner_profile(db, current_user.id)
    res = await db.execute(
        delete(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.provider_id == profile.id)
    )
    if res.rowcount == 0:
        raise NotFoundException("Vehicle not found")
    await db.commit()
    return MessageResponse(message="Vehicle removed")


@router.put("/operating-hours", response_model=list[OperatingHoursItem])
async def upsert_operating_hours(
    items: list[OperatingHoursItem],
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> list[OperatingHoursItem]:
    profile = await _get_partner_profile(db, current_user.id)
    await db.execute(delete(OperatingHours).where(OperatingHours.provider_id == profile.id))
    for item in items:
        db.add(
            OperatingHours(
                provider_id=profile.id,
                day_of_week=item.day_of_week,
                opening_time=item.opening_time,
                closing_time=item.closing_time,
                is_closed=item.is_closed,
            )
        )
    await db.commit()
    return items


@router.post("/documents", status_code=status.HTTP_201_CREATED)
async def upload_verification_document(
    document_type: str = Form(..., min_length=2, max_length=80),
    file: UploadFile = File(...),
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> dict:
    profile = await _get_partner_profile(db, current_user.id)
    LOCAL_DOC_DIR.mkdir(parents=True, exist_ok=True)
    ext = Path(file.filename or "doc.pdf").suffix[:10]
    storage_key = f"{profile.id}/{uuid4()}{ext}"
    dest = LOCAL_DOC_DIR / storage_key
    dest.parent.mkdir(parents=True, exist_ok=True)
    content = await file.read()
    dest.write_bytes(content)

    doc = VerificationDocument(
        provider_id=profile.id,
        document_type=document_type.strip(),
        private_storage_key=storage_key,
        verification_status=VerificationStatus.PENDING,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return {
        "id": doc.id,
        "document_type": doc.document_type,
        "verification_status": doc.verification_status.value,
        "created_at": doc.created_at.isoformat(),
    }


@router.get("/analytics")
async def get_partner_analytics(
    current_user: User = Depends(require_roles(UserRole.PROVIDER)),
    db: AsyncSession = Depends(get_db),
) -> dict:
    profile = await _get_partner_profile(db, current_user.id)
    rows = (
        await db.execute(
            select(ContactInteraction.interaction_type, func.count(ContactInteraction.id))
            .where(ContactInteraction.provider_id == profile.id)
            .group_by(ContactInteraction.interaction_type)
        )
    ).all()
    counts = {itype.value: int(cnt) for itype, cnt in rows}
    return {
        "provider_id": profile.id,
        "verification_status": profile.verification_status.value,
        "availability_status": profile.availability_status.value,
        "profile_views": counts.get("profile_view", 0),
        "call_enquiries": counts.get("call", 0),
        "whatsapp_enquiries": counts.get("whatsapp", 0),
        "note": "Call and WhatsApp counts represent customer enquiry clicks, not confirmed bookings.",
    }
