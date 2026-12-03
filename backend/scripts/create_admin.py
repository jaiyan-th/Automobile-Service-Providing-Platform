import asyncio
import os

from sqlalchemy import select

import app.models  # noqa: F401
from app.core.security import hash_password
from app.db.base import Base
from app.db.session import AsyncSessionLocal, engine
from app.models.user import User, UserRole


async def create_admin() -> None:
    email = os.getenv("ADMIN_EMAIL", "admin@roadconnect.example").lower().strip()
    password = os.getenv("ADMIN_PASSWORD", "Admin@RoadConnect1")
    full_name = os.getenv("ADMIN_NAME", "RoadConnect Administrator")
    phone = os.getenv("ADMIN_PHONE", "+919876543210")

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        existing = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
        if existing is not None:
            print(f"Admin account {email} already exists.")
            return
        db.add(
            User(
                full_name=full_name,
                email=email,
                phone_number=phone,
                password_hash=hash_password(password),
                role=UserRole.ADMIN,
                is_active=True,
                is_email_verified=True,
            )
        )
        await db.commit()
    print(f"Admin account created for {email}.")


if __name__ == "__main__":
    asyncio.run(create_admin())
