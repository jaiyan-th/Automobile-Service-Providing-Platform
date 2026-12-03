"""Export all SQLAlchemy models for Alembic autogenerate and metadata registration."""

from app.models.ai_conversation import AIConversation, AIMessage
from app.models.audit_log import AuditLog
from app.models.category import ServiceCategory
from app.models.contact_interaction import ContactInteraction, InteractionType
from app.models.operating_hours import OperatingHours
from app.models.provider import AvailabilityStatus, ProviderProfile, VerificationStatus
from app.models.refresh_session import RefreshSession
from app.models.report import ProviderReport, ReportStatus
from app.models.review import ModerationStatus, Review
from app.models.saved_provider import SavedProvider
from app.models.service import ProviderService
from app.models.user import EmailVerificationToken, PasswordResetToken, User, UserRole
from app.models.vehicle import RentalType, TransmissionType, Vehicle, VehicleType
from app.models.verification import VerificationDocument

__all__ = [
    "AIConversation",
    "AIMessage",
    "AuditLog",
    "AvailabilityStatus",
    "ContactInteraction",
    "EmailVerificationToken",
    "InteractionType",
    "ModerationStatus",
    "OperatingHours",
    "PasswordResetToken",
    "ProviderProfile",
    "ProviderReport",
    "ProviderService",
    "RefreshSession",
    "RentalType",
    "ReportStatus",
    "Review",
    "SavedProvider",
    "ServiceCategory",
    "TransmissionType",
    "User",
    "UserRole",
    "Vehicle",
    "VehicleType",
    "VerificationDocument",
    "VerificationStatus",
]
