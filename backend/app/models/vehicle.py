import enum

from sqlalchemy import Enum, ForeignKey, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class VehicleType(str, enum.Enum):
    HATCHBACK = "hatchback"
    SEDAN = "sedan"
    SUV = "suv"
    MPV = "mpv"
    TEMPO_TRAVELLER = "tempo_traveller"
    CAB = "cab"


class TransmissionType(str, enum.Enum):
    MANUAL = "manual"
    AUTOMATIC = "automatic"


class RentalType(str, enum.Enum):
    SELF_DRIVE = "self_drive"
    CHAUFFEUR_DRIVEN = "chauffeur_driven"
    BOTH = "both"


class Vehicle(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "vehicles"

    provider_id: Mapped[str] = mapped_column(
        ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    vehicle_name: Mapped[str] = mapped_column(String(120), nullable=False)
    vehicle_type: Mapped[VehicleType] = mapped_column(
        Enum(VehicleType, name="vehicle_type", values_callable=lambda x: [e.value for e in x]),
        nullable=False,
        index=True,
    )
    seating_capacity: Mapped[int] = mapped_column(Integer, nullable=False)
    transmission_type: Mapped[TransmissionType] = mapped_column(
        Enum(
            TransmissionType,
            name="transmission_type",
            values_callable=lambda x: [e.value for e in x],
        ),
        default=TransmissionType.MANUAL,
        nullable=False,
    )
    rental_type: Mapped[RentalType] = mapped_column(
        Enum(RentalType, name="rental_type", values_callable=lambda x: [e.value for e in x]),
        default=RentalType.BOTH,
        nullable=False,
    )
    indicative_hourly_price: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable=True)
    indicative_daily_price: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable=True)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    availability_status: Mapped[str] = mapped_column(String(30), default="available", nullable=False)

    provider = relationship("ProviderProfile", back_populates="vehicles")
