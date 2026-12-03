"""Development/testing fixture seeder for Tamil Nadu (Mettupalayam, Coimbatore, Ooty) sample data."""

import asyncio
from datetime import UTC, datetime

from sqlalchemy import select

import app.models  # noqa: F401
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import AsyncSessionLocal, engine
from app.models.category import ServiceCategory
from app.models.provider import AvailabilityStatus, ProviderProfile, VerificationStatus
from app.models.review import Review
from app.models.service import ProviderService
from app.models.user import User, UserRole
from app.models.vehicle import RentalType, TransmissionType, Vehicle, VehicleType
from scripts.seed_categories import seed_categories


async def seed_demo_data() -> None:
    await seed_categories()
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        cats = {c.slug: c for c in (await db.execute(select(ServiceCategory))).scalars().all()}

        demo_customer = (
            await db.execute(select(User).where(User.email == "customer@demo.roadconnect.example"))
        ).scalar_one_or_none()
        if demo_customer is None:
            demo_customer = User(
                full_name="Karthik Subramanian",
                email="customer@demo.roadconnect.example",
                phone_number="+919840011223",
                password_hash=hash_password("Customer@123"),
                role=UserRole.CUSTOMER,
                is_active=True,
                is_email_verified=True,
            )
            db.add(demo_customer)
            await db.flush()

        providers_spec = [
            {
                "email": "kovai.autocare@demo.roadconnect.example",
                "owner": "Muruganandam R",
                "phone": "+919842211001",
                "business_name": "Kovai Roadside & Auto Care",
                "desc": "24/7 on-site tyre puncture, battery jump-start, and engine breakdown support near Mettupalayam & Black Thunder.",
                "address": "42 Ooty Main Road, Mettupalayam",
                "city": "Mettupalayam",
                "postal": "641301",
                "lat": 11.2995,
                "lng": 76.9355,
                "avail": AvailabilityStatus.AVAILABLE,
                "services": [
                    ("roadside-assistance", "On-site Tyre Puncture & Tube Repair", "tyre_puncture", True, 450),
                    ("roadside-assistance", "Battery Jump-Start & Replacement", "battery_failure", True, 600),
                    ("roadside-assistance", "Engine Breakdown Diagnosis", "engine_breakdown", True, 900),
                ],
                "vehicles": [],
            },
            {
                "email": "nilgiri.rentals@demo.roadconnect.example",
                "owner": "Senthil Kumar",
                "phone": "+919842211002",
                "business_name": "Nilgiri Hills Car Rentals & Cabs",
                "desc": "Well-maintained hatchbacks, SUVs, and 7-seater MPVs for Ooty, Coonoor, and Coimbatore trips.",
                "address": "18 Bus Stand Road, Mettupalayam",
                "city": "Mettupalayam",
                "postal": "641301",
                "lat": 11.3021,
                "lng": 76.9389,
                "avail": AvailabilityStatus.AVAILABLE,
                "services": [
                    ("car-rentals", "Self-Drive & Chauffeur Car Rentals", None, False, 1800),
                    ("cab-services", "Hill Station & Airport Cab Service", None, False, 1200),
                ],
                "vehicles": [
                    ("Toyota Innova Crysta", VehicleType.MPV, 7, TransmissionType.MANUAL, RentalType.CHAUFFEUR_DRIVEN, 350, 3200),
                    ("Maruti Swift", VehicleType.HATCHBACK, 5, TransmissionType.MANUAL, RentalType.SELF_DRIVE, 180, 1600),
                ],
            },
            {
                "email": "ooty.recovery@demo.roadconnect.example",
                "owner": "Aravind Raj",
                "phone": "+919842211003",
                "business_name": "Ghat Road Towing & Recovery",
                "desc": "Specialized hill-road towing, starting issue support, and emergency mechanic dispatch.",
                "address": "77 Coonoor Road, Mettupalayam",
                "city": "Mettupalayam",
                "postal": "641305",
                "lat": 11.3105,
                "lng": 76.9250,
                "avail": AvailabilityStatus.BUSY,
                "services": [
                    ("roadside-assistance", "Flatbed Towing & Recovery", "towing", True, 2500),
                    ("roadside-assistance", "Starting & Ignition Repair", "starting_issue", True, 750),
                ],
                "vehicles": [],
            },
            {
                "email": "coimbatore.cabs@demo.roadconnect.example",
                "owner": "Prakash V",
                "phone": "+919842211004",
                "business_name": "Coimbatore Express Cabs",
                "desc": "Reliable local and outstation sedans and tempo travellers across Coimbatore and Nilgiris.",
                "address": "105 Avinashi Road, Peelamedu",
                "city": "Coimbatore",
                "postal": "641004",
                "lat": 11.0247,
                "lng": 77.0028,
                "avail": AvailabilityStatus.AVAILABLE,
                "services": [
                    ("cab-services", "Outstation & Local Cab Service", None, False, 1400),
                    ("car-rentals", "Family SUV & Tempo Traveller Rentals", None, False, 2400),
                ],
                "vehicles": [
                    ("Maruti Dzire", VehicleType.CAB, 4, TransmissionType.MANUAL, RentalType.CHAUFFEUR_DRIVEN, 200, 1800),
                    ("Force Traveller 12-Seater", VehicleType.TEMPO_TRAVELLER, 12, TransmissionType.MANUAL, RentalType.CHAUFFEUR_DRIVEN, 500, 4800),
                ],
            },
        ]

        for spec in providers_spec:
            existing_user = (
                await db.execute(select(User).where(User.email == spec["email"]))
            ).scalar_one_or_none()
            if existing_user is not None:
                continue

            u = User(
                full_name=spec["owner"],
                email=spec["email"],
                phone_number=spec["phone"],
                password_hash=hash_password("Partner@123"),
                role=UserRole.PROVIDER,
                is_active=True,
                is_email_verified=True,
            )
            db.add(u)
            await db.flush()

            p = ProviderProfile(
                user_id=u.id,
                business_name=spec["business_name"],
                business_description=spec["desc"],
                contact_number=spec["phone"],
                whatsapp_number=spec["phone"],
                business_address=spec["address"],
                city=spec["city"],
                state="Tamil Nadu",
                postal_code=spec["postal"],
                latitude=spec["lat"],
                longitude=spec["lng"],
                geographic_location=(spec["lng"], spec["lat"]),
                service_radius_km=25,
                availability_status=spec["avail"],
                availability_updated_at=datetime.now(UTC),
                verification_status=VerificationStatus.APPROVED,
                is_active=True,
            )
            db.add(p)
            await db.flush()

            for cat_slug, sname, ptype, onsite, price in spec["services"]:
                db.add(
                    ProviderService(
                        provider_id=p.id,
                        category_id=cats[cat_slug].id,
                        service_name=sname,
                        problem_type=ptype,
                        supports_on_site_service=onsite,
                        indicative_price=price,
                        is_active=True,
                    )
                )

            for vname, vtype, seats, trans, rtype, hprice, dprice in spec["vehicles"]:
                db.add(
                    Vehicle(
                        provider_id=p.id,
                        vehicle_name=vname,
                        vehicle_type=vtype,
                        seating_capacity=seats,
                        transmission_type=trans,
                        rental_type=rtype,
                        indicative_hourly_price=hprice,
                        indicative_daily_price=dprice,
                        availability_status="available",
                    )
                )

            db.add(
                Review(
                    customer_id=demo_customer.id,
                    provider_id=p.id,
                    rating=5,
                    comment="Prompt response and clear communication over phone.",
                )
            )

        await db.commit()
    print("Development demo data seeded successfully.")


if __name__ == "__main__":
    asyncio.run(seed_demo_data())
