import json
from functools import lru_cache
from typing import Any

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

DEFAULT_INSECURE_SECRET = "dev-insecure-secret-change-in-production-32chars"


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    APP_NAME: str = "RoadConnect"
    APP_ENV: str = "development"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "postgresql+asyncpg://user:password@ep-example.region.aws.neon.tech/roadconnect?ssl=require"
    DBURL: str = ""
    DATABASE_MIGRATION_URL: str = ""

    JWT_SECRET_KEY: str = DEFAULT_INSECURE_SECRET
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    FRONTEND_URL: str = "http://localhost:5173"
    CORS_ORIGINS: list[str] = ["http://localhost:5173"]

    OPENAI_API_KEY: str = ""
    OPENAI_MODEL: str = "gpt-4o-mini"
    AI_ENABLED: bool = False
    AI_MAX_OUTPUT_TOKENS: int = 1000

    EMAIL_ENABLED: bool = False
    EMAIL_API_KEY: str = ""
    EMAIL_FROM: str = "noreply@roadconnect.example"

    RATE_LIMIT_ENABLED: bool = True
    LOG_LEVEL: str = "INFO"

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: Any) -> list[str]:
        if isinstance(v, str):
            v = v.strip()
            if v.startswith("["):
                return json.loads(v)
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v

    @model_validator(mode="after")
    def resolve_database_url_aliases(self) -> "Settings":
        candidate = (self.DBURL or "").strip()
        if candidate and "ep-example.region.aws.neon.tech" in self.DATABASE_URL:
            if candidate.startswith("psql "):
                candidate = candidate[5:].strip()
            candidate = candidate.strip("'\"")
            self.DATABASE_URL = candidate
        return self

    @property
    def async_database_url(self) -> str:
        url = self.DATABASE_URL
        if url.startswith("postgres://"):
            url = "postgresql+asyncpg://" + url[len("postgres://") :]
        elif url.startswith("postgresql://"):
            url = "postgresql+asyncpg://" + url[len("postgresql://") :]
        if "asyncpg" in url:
            url = url.replace("sslmode=", "ssl=").replace("&channel_binding=require", "").replace(
                "channel_binding=require&", ""
            )
        return url

    @property
    def sync_migration_url(self) -> str:
        url = self.DATABASE_MIGRATION_URL or self.DATABASE_URL
        if url.startswith("postgres://"):
            url = "postgresql+psycopg://" + url[len("postgres://") :]
        elif url.startswith("postgresql+asyncpg://"):
            url = "postgresql+psycopg://" + url[len("postgresql+asyncpg://") :]
        elif url.startswith("postgresql://"):
            url = "postgresql+psycopg://" + url[len("postgresql://") :]
        return url

    @property
    def is_postgres(self) -> bool:
        return self.DATABASE_URL.startswith("postgresql") or self.DATABASE_URL.startswith("postgres://")

    @property
    def is_production(self) -> bool:
        return self.APP_ENV.lower() == "production"

    def validate_production_security(self) -> None:
        if self.is_production and (
            not self.JWT_SECRET_KEY or self.JWT_SECRET_KEY == DEFAULT_INSECURE_SECRET or len(self.JWT_SECRET_KEY) < 32
        ):
            raise RuntimeError("Production mode requires a strong JWT_SECRET_KEY (at least 32 characters).")


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
