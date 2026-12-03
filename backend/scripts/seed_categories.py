import asyncio

from sqlalchemy import select

import app.models  # noqa: F401
from app.db.base import Base
from app.db.session import AsyncSessionLocal, engine
from app.models.category import ServiceCategory

DEFAULT_CATEGORIES = [
    {
        "name": "Car Rentals",
        "slug": "car-rentals",
        "description": "Self-drive and chauffeur-driven rental vehicles from local agencies.",
        "icon": "car",
    },
    {
        "name": "Cab Services",
        "slug": "cab-services",
        "description": "Local and outstation cab providers for point-to-point and tourist travel.",
        "icon": "navigation",
    },
    {
        "name": "Roadside Assistance",
        "slug": "roadside-assistance",
        "description": "On-site breakdown support, tyre puncture, battery jump-start, and towing.",
        "icon": "wrench",
    },
    {
        "name": "Automobile Repair Shops",
        "slug": "repair-shops",
        "description": "Full-service workshops for engine, electrical, and mechanical repairs.",
        "icon": "settings",
    },
]


async def seed_categories() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        for item in DEFAULT_CATEGORIES:
            exists = (
                await db.execute(select(ServiceCategory).where(ServiceCategory.slug == item["slug"]))
            ).scalar_one_or_none()
            if exists is None:
                db.add(ServiceCategory(**item))
        await db.commit()
    print("Service categories seeded successfully.")


if __name__ == "__main__":
    asyncio.run(seed_categories())
