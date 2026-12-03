from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.schemas.auth import validate_phone_number


class CategoryResponse(BaseModel):
    id: str
    name: str
    slug: str
    description: str
    icon: str
    is_active: bool

    model_config = {"from_attributes": True}


class OperatingHoursItem(BaseModel):
    day_of_week: int = Field(..., ge=0, le=6)
    opening_time: str | None = Field(default=None, pattern=r"^\d{2}:\d{2}$")
    closing_time: str | None = Field(default=None, pattern=r"^\d{2}:\d{2}$")
    is_closed: bool = False


class ProviderServiceCreate(BaseModel):
    category_id: str
    service_name: str = Field(..., min_length=2, max_length=140)
    description: str = Field(default="", max_length=1000)
    problem_type: str | None = Field(default=None, max_length=80)
    supports_on_site_service: bool = False
    indicative_price: float | None = Field(default=None, ge=0)
    is_active: bool = True


class ProviderServiceUpdate(BaseModel):
    service_name: str | None = Field(default=None, min_length=2, max_length=140)
    description: str | None = Field(default=None, max_length=1000)
    problem_type: str | None = Field(default=None, max_length=80)
    supports_on_site_service: bool | None = None
    indicative_price: float | None = Field(default=None, ge=0)
    is_active: bool | None = None


class ProviderServiceResponse(BaseModel):
    id: str
    provider_id: str
    category_id: str
    category_slug: str | None = None
    category_name: str | None = None
    service_name: str
    description: str
    problem_type: str | None
    supports_on_site_service: bool
    indicative_price: float | None
    is_active: bool

    model_config = {"from_attributes": True}


class ProviderProfileCreate(BaseModel):
    business_name: str = Field(..., min_length=2, max_length=160)
    business_description: str = Field(default="", max_length=2000)
    contact_number: str = Field(..., min_length=8, max_length=20)
    whatsapp_number: str | None = Field(default=None, min_length=8, max_length=20)
    business_address: str = Field(..., min_length=5, max_length=300)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(default="Tamil Nadu", min_length=2, max_length=100)
    postal_code: str = Field(..., min_length=4, max_length=20)
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    service_radius_km: int = Field(default=15, ge=1, le=200)
    image_url: str | None = Field(default=None, max_length=500)

    @field_validator("contact_number")
    @classmethod
    def check_contact(cls, v: str) -> str:
        return validate_phone_number(v)

    @field_validator("whatsapp_number")
    @classmethod
    def check_whatsapp(cls, v: str | None) -> str | None:
        return validate_phone_number(v) if v else None


class ProviderProfileUpdate(BaseModel):
    business_name: str | None = Field(default=None, min_length=2, max_length=160)
    business_description: str | None = Field(default=None, max_length=2000)
    contact_number: str | None = Field(default=None, min_length=8, max_length=20)
    whatsapp_number: str | None = Field(default=None, min_length=8, max_length=20)
    business_address: str | None = Field(default=None, min_length=5, max_length=300)
    city: str | None = Field(default=None, min_length=2, max_length=100)
    state: str | None = Field(default=None, min_length=2, max_length=100)
    postal_code: str | None = Field(default=None, min_length=4, max_length=20)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    service_radius_km: int | None = Field(default=None, ge=1, le=200)
    image_url: str | None = Field(default=None, max_length=500)

    @field_validator("contact_number")
    @classmethod
    def check_contact(cls, v: str | None) -> str | None:
        return validate_phone_number(v) if v else None

    @field_validator("whatsapp_number")
    @classmethod
    def check_whatsapp(cls, v: str | None) -> str | None:
        return validate_phone_number(v) if v else None


class AvailabilityUpdateRequest(BaseModel):
    availability_status: str = Field(..., pattern="^(available|busy|unavailable|unknown)$")


class ProviderCardResponse(BaseModel):
    id: str
    business_name: str
    business_description: str
    contact_number: str
    whatsapp_number: str | None
    business_address: str
    city: str
    state: str
    postal_code: str
    latitude: float
    longitude: float
    service_radius_km: int
    availability_status: str
    availability_updated_at: datetime | None
    is_availability_stale: bool = False
    verification_status: str
    image_url: str | None
    distance_km: float | None = None
    average_rating: float = 0.0
    review_count: int = 0
    supports_on_site_service: bool = False
    categories: list[str] = []
    services: list[ProviderServiceResponse] = []


class ProviderDetailResponse(ProviderCardResponse):
    operating_hours: list[OperatingHoursItem] = []
    rating_distribution: dict[int, int] = {}
    is_saved: bool = False
