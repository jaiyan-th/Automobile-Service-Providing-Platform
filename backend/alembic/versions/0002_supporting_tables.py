"""Add services, vehicles, reviews, auth tokens, AI, and audit tables."""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002_supporting_tables"
down_revision: str | None = "0001_initial_schema"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "email_verification_tokens",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("user_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(128), nullable=False, unique=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "password_reset_tokens",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("user_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(128), nullable=False, unique=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("used_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "refresh_sessions",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("user_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token_hash", sa.String(128), nullable=False, unique=True),
        sa.Column("family_id", sa.String(64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("replaced_by_token_hash", sa.String(128), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "provider_services",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("category_id", sa.Uuid(as_uuid=False), sa.ForeignKey("service_categories.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("service_name", sa.String(140), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("problem_type", sa.String(80), nullable=True),
        sa.Column("supports_on_site_service", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("indicative_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "vehicles",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("vehicle_name", sa.String(120), nullable=False),
        sa.Column("vehicle_type", sa.Enum("hatchback", "sedan", "suv", "mpv", "tempo_traveller", "cab", name="vehicle_type"), nullable=False),
        sa.Column("seating_capacity", sa.Integer(), nullable=False),
        sa.Column("transmission_type", sa.Enum("manual", "automatic", name="transmission_type"), nullable=False, server_default="manual"),
        sa.Column("rental_type", sa.Enum("self_drive", "chauffeur_driven", "both", name="rental_type"), nullable=False, server_default="both"),
        sa.Column("indicative_hourly_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("indicative_daily_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("image_url", sa.String(500), nullable=True),
        sa.Column("availability_status", sa.String(30), nullable=False, server_default="available"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "operating_hours",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("day_of_week", sa.Integer(), nullable=False),
        sa.Column("opening_time", sa.String(10), nullable=True),
        sa.Column("closing_time", sa.String(10), nullable=True),
        sa.Column("is_closed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.CheckConstraint("day_of_week >= 0 AND day_of_week <= 6", name="ck_day_of_week_range"),
        sa.UniqueConstraint("provider_id", "day_of_week", name="uq_provider_day_of_week"),
    )
    op.create_table(
        "reviews",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("customer_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("rating", sa.Integer(), nullable=False),
        sa.Column("comment", sa.Text(), nullable=False, server_default=""),
        sa.Column("moderation_status", sa.Enum("published", "hidden", "flagged", name="moderation_status"), nullable=False, server_default="published"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.CheckConstraint("rating >= 1 AND rating <= 5", name="ck_review_rating_range"),
        sa.UniqueConstraint("customer_id", "provider_id", name="uq_customer_provider_review"),
    )
    op.create_table(
        "saved_providers",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("customer_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("customer_id", "provider_id", name="uq_customer_saved_provider"),
    )
    op.create_table(
        "verification_documents",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("document_type", sa.String(80), nullable=False),
        sa.Column("private_storage_key", sa.String(500), nullable=False),
        sa.Column("verification_status", sa.Enum("pending", "approved", "rejected", "suspended", name="doc_verification_status"), nullable=False, server_default="pending"),
        sa.Column("rejection_reason", sa.Text(), nullable=True),
        sa.Column("reviewed_by", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "contact_interactions",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("customer_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("interaction_type", sa.Enum("call", "whatsapp", "profile_view", name="interaction_type"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "provider_reports",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("reported_by", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("provider_id", sa.Uuid(as_uuid=False), sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"), nullable=False),
        sa.Column("reason", sa.String(120), nullable=False),
        sa.Column("description", sa.Text(), nullable=False, server_default=""),
        sa.Column("status", sa.Enum("open", "under_review", "resolved", "dismissed", name="report_status"), nullable=False, server_default="open"),
        sa.Column("reviewed_by", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "ai_conversations",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("user_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(200), nullable=False, server_default="New Conversation"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "ai_messages",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("conversation_id", sa.Uuid(as_uuid=False), sa.ForeignKey("ai_conversations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("role", sa.String(20), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("tokens_used", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Uuid(as_uuid=False), primary_key=True),
        sa.Column("actor_id", sa.Uuid(as_uuid=False), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("resource_type", sa.String(80), nullable=False),
        sa.Column("resource_id", sa.String(80), nullable=False),
        sa.Column("details", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )


def downgrade() -> None:
    for table in [
        "audit_logs",
        "ai_messages",
        "ai_conversations",
        "provider_reports",
        "contact_interactions",
        "verification_documents",
        "saved_providers",
        "reviews",
        "operating_hours",
        "vehicles",
        "provider_services",
        "refresh_sessions",
        "password_reset_tokens",
        "email_verification_tokens",
    ]:
        op.drop_table(table)
