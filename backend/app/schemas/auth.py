import re
from enum import Enum

from pydantic import BaseModel, EmailStr, Field, field_validator


class PublicRegisterRole(str, Enum):
    CUSTOMER = "customer"
    PROVIDER = "provider"


def validate_phone_number(v: str) -> str:
    cleaned = re.sub(r"[\s\-()]", "", v.strip())
    if not re.match(r"^\+?[1-9]\d{7,14}$", cleaned):
        raise ValueError("Phone number must be a valid phone number (8-15 digits, optional +)")
    return cleaned


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone_number: str = Field(..., min_length=8, max_length=20)
    password: str = Field(..., min_length=8, max_length=128)
    role: PublicRegisterRole = PublicRegisterRole.CUSTOMER
    preferred_language: str = Field(default="en", pattern="^(en|ta)$")

    @field_validator("phone_number")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return validate_phone_number(v)

    @field_validator("password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v) or not any(c.islower() for c in v) or not any(
            c.isdigit() for c in v
        ):
            raise ValueError(
                "Password must include uppercase, lowercase, and a digit"
            )
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserSummary(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    phone_number: str
    role: str
    is_active: bool
    is_email_verified: bool
    preferred_language: str

    model_config = {"from_attributes": True}


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserSummary


class VerifyEmailRequest(BaseModel):
    token: str = Field(..., min_length=10)


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=10)
    new_password: str = Field(..., min_length=8, max_length=128)

    @field_validator("new_password")
    @classmethod
    def check_password_strength(cls, v: str) -> str:
        if not any(c.isupper() for c in v) or not any(c.islower() for c in v) or not any(
            c.isdigit() for c in v
        ):
            raise ValueError("Password must include uppercase, lowercase, and a digit")
        return v
