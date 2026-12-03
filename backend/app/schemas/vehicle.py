from pydantic import BaseModel, Field


class VehicleCreate(BaseModel):
    vehicle_name: str = Field(..., min_length=2, max_length=120)
    vehicle_type: str = Field(..., pattern="^(hatchback|sedan|suv|mpv|tempo_traveller|cab)$")
    seating_capacity: int = Field(..., ge=1, le=50)
    transmission_type: str = Field(default="manual", pattern="^(manual|automatic)$")
    rental_type: str = Field(default="both", pattern="^(self_drive|chauffeur_driven|both)$")
    indicative_hourly_price: float | None = Field(default=None, ge=0)
    indicative_daily_price: float | None = Field(default=None, ge=0)
    image_url: str | None = Field(default=None, max_length=500)
    availability_status: str = Field(default="available", pattern="^(available|unavailable)$")


class VehicleUpdate(BaseModel):
    vehicle_name: str | None = Field(default=None, min_length=2, max_length=120)
    vehicle_type: str | None = Field(default=None, pattern="^(hatchback|sedan|suv|mpv|tempo_traveller|cab)$")
    seating_capacity: int | None = Field(default=None, ge=1, le=50)
    transmission_type: str | None = Field(default=None, pattern="^(manual|automatic)$")
    rental_type: str | None = Field(default=None, pattern="^(self_drive|chauffeur_driven|both)$")
    indicative_hourly_price: float | None = Field(default=None, ge=0)
    indicative_daily_price: float | None = Field(default=None, ge=0)
    image_url: str | None = Field(default=None, max_length=500)
    availability_status: str | None = Field(default=None, pattern="^(available|unavailable)$")


class VehicleResponse(BaseModel):
    id: str
    provider_id: str
    provider_name: str | None = None
    provider_city: str | None = None
    provider_contact_number: str | None = None
    provider_whatsapp_number: str | None = None
    provider_verification_status: str | None = None
    vehicle_name: str
    vehicle_type: str
    seating_capacity: int
    transmission_type: str
    rental_type: str
    indicative_hourly_price: float | None
    indicative_daily_price: float | None
    image_url: str | None
    availability_status: str
    distance_km: float | None = None

    model_config = {"from_attributes": True}
