from typing import Any

from geoalchemy2 import Geography
from sqlalchemy.engine import Dialect
from sqlalchemy.types import TypeDecorator


class GeographyPoint(TypeDecorator):
    """PostGIS Geography(POINT, 4326) column type on PostgreSQL."""

    impl = Geography(geometry_type="POINT", srid=4326, spatial_index=False)
    cache_ok = True

    def load_dialect_impl(self, dialect: Dialect) -> Any:
        return dialect.type_descriptor(
            Geography(geometry_type="POINT", srid=4326, spatial_index=False)
        )

    def process_bind_param(self, value: Any, dialect: Dialect) -> Any:
        if value is None:
            return None
        if isinstance(value, tuple) and len(value) == 2:
            lon, lat = value
            return f"SRID=4326;POINT({lon} {lat})"
        return str(value)

    def process_result_value(self, value: Any, dialect: Dialect) -> Any:
        return value
