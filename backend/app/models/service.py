from sqlalchemy import Boolean, ForeignKey, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class ProviderService(Base, UUIDPrimaryKeyMixin, TimestampMixin):
    __tablename__ = "provider_services"

    provider_id: Mapped[str] = mapped_column(
        ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False, index=True
    )
    category_id: Mapped[str] = mapped_column(
        ForeignKey("service_categories.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    service_name: Mapped[str] = mapped_column(String(140), nullable=False)
    description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    problem_type: Mapped[str | None] = mapped_column(String(80), nullable=True, index=True)
    supports_on_site_service: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    indicative_price: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    provider = relationship("ProviderProfile", back_populates="services")
    category = relationship("ServiceCategory", back_populates="provider_services")
