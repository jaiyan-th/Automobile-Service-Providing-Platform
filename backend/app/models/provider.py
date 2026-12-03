import enum
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin
from app.db.types import GeographyPoint


class AvailabilityStatus(str, enum.Enum):
    AVAILABLE = "available"
    BUSY = "busy"
    UNAVAILABLE = "unavailable"
    UNKNOWN = "unknown"


class VerificationStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    SUSPENDED = "suspended"


class ProviderProfile(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "provider_profiles"

    user_id: Mapped[str] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    business_name: Mapped[str] = mapped_column(String(160), nullable=False, index=True)
    business_description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    contact_number: Mapped[str] = mapped_column(String(20), nullable=False)
    whatsapp_number: Mapped[str | None] = mapped_column(String(20), nullable=True)
    business_address: Mapped[str] = mapped_column(String(300), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    state: Mapped[str] = mapped_column(String(100), default="Tamil Nadu", nullable=False)
    postal_code: Mapped[str] = mapped_column(String(20), nullable=False)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    geographic_location: Mapped[str | None] = mapped_column(GeographyPoint, nullable=True)
    service_radius_km: Mapped[int] = mapped_column(Integer, default=15, nullable=False)
    availability_status: Mapped[AvailabilityStatus] = mapped_column(
        Enum(
            AvailabilityStatus,
            name="availability_status",
            values_callable=lambda x: [e.value for e in x],
        ),
        default=AvailabilityStatus.UNKNOWN,
        nullable=False,
    )
    availability_updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    verification_status: Mapped[VerificationStatus] = mapped_column(
        Enum(
            VerificationStatus,
            name="verification_status",
            values_callable=lambda x: [e.value for e in x],
        ),
        default=VerificationStatus.PENDING,
        nullable=False,
        index=True,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    user = relationship("User", back_populates="provider_profile")
    services = relationship(
        "ProviderService", back_populates="provider", cascade="all, delete-orphan"
    )
    vehicles = relationship("Vehicle", back_populates="provider", cascade="all, delete-orphan")
    operating_hours = relationship(
        "OperatingHours", back_populates="provider", cascade="all, delete-orphan"
    )
    reviews = relationship("Review", back_populates="provider", cascade="all, delete-orphan")
    verification_documents = relationship(
        "VerificationDocument", back_populates="provider", cascade="all, delete-orphan"
    )
