from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.auth import validate_phone_number


class UserProfileResponse(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    phone_number: str
    role: str
    is_active: bool
    is_email_verified: bool
    preferred_language: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UpdateProfileRequest(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    phone_number: str | None = Field(default=None, min_length=8, max_length=20)
    preferred_language: str | None = Field(default=None, pattern="^(en|ta)$")

    @field_validator("phone_number")
    @classmethod
    def check_phone(cls, v: str | None) -> str | None:
        return validate_phone_number(v) if v is not None else None


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v) or not any(c.islower() for c in v) or not any(
            c.isdigit() for c in v
        ):
            raise ValueError("Password must include uppercase, lowercase, and a digit")
        return v
