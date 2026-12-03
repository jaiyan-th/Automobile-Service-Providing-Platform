from typing import Any

from geoalchemy2 import Geography
from sqlalchemy import String
from sqlalchemy.engine import Dialect
from sqlalchemy.types import TypeDecorator


class GeographyPoint(TypeDecorator):
    """PostGIS Geography(POINT, 4326) on PostgreSQL, WKT string fallback on SQLite."""

    impl = String(64)
    cache_ok = True

    def load_dialect_impl(self, dialect: Dialect) -> Any:
        if dialect.name == "postgresql":
            return dialect.type_descriptor(Geography(geometry_type="POINT", srid=4326))
        return dialect.type_descriptor(String(64))

    def process_bind_param(self, value: Any, dialect: Dialect) -> Any:
        if value is None:
            return None
        if isinstance(value, tuple) and len(value) == 2:
            lon, lat = value
            return f"SRID=4326;POINT({lon} {lat})"
        return str(value)

    def process_result_value(self, value: Any, dialect: Dialect) -> Any:
        return value
