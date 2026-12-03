from datetime import UTC, datetime

from fastapi import APIRouter, Depends, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.dependencies import require_roles
from app.core.exceptions import NotFoundException
from app.db.session import get_db
from app.models.ai_conversation import AIMessage
from app.models.audit_log import AuditLog
from app.models.category import ServiceCategory
from app.models.contact_interaction import ContactInteraction
from app.models.provider import ProviderProfile, VerificationStatus
from app.models.report import ProviderReport, ReportStatus
from app.models.review import ModerationStatus, Review
from app.models.user import User, UserRole
from app.models.verification import VerificationDocument
from app.schemas.common import MessageResponse

router = APIRouter(prefix="/admin", tags=["Administration"])


class UserStatusUpdate(BaseModel):
    is_active: bool


class VerificationActionRequest(BaseModel):
    reason: str | None = Field(default=None, max_length=500)


class ReviewModerationRequest(BaseModel):
    moderation_status: ModerationStatus


class ReportUpdateRequest(BaseModel):
    status: ReportStatus


class CategoryCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    slug: str = Field(..., min_length=2, max_length=100)
    description: str = Field(default="", max_length=500)
    icon: str = Field(default="wrench", max_length=60)


class CategoryUpdateRequest(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    icon: str | None = Field(default=None, max_length=60)
    is_active: bool | None = None


async def _log_audit(
    db: AsyncSession,
    actor_id: str,
    action: str,
    resource_type: str,
    resource_id: str,
    details: dict | None = None,
) -> None:
    db.add(
        AuditLog(
            actor_id=actor_id,
            action=action,
            resource_type=resource_type,
            resource_id=resource_id,
            details=details or {},
        )
    )


@router.get("/dashboard")
async def admin_dashboard(
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> dict:
    total_users = (await db.execute(select(func.count(User.id)))).scalar() or 0
    total_providers = (await db.execute(select(func.count(ProviderProfile.id)))).scalar() or 0
    pending_verifications = (
        await db.execute(
            select(func.count(ProviderProfile.id)).where(
                ProviderProfile.verification_status == VerificationStatus.PENDING
            )
        )
    ).scalar() or 0
    approved_providers = (
        await db.execute(
            select(func.count(ProviderProfile.id)).where(
                ProviderProfile.verification_status == VerificationStatus.APPROVED
            )
        )
    ).scalar() or 0
    open_reports = (
        await db.execute(
            select(func.count(ProviderReport.id)).where(
                ProviderReport.status.in_([ReportStatus.OPEN, ReportStatus.UNDER_REVIEW])
            )
        )
    ).scalar() or 0
    total_reviews = (await db.execute(select(func.count(Review.id)))).scalar() or 0
    total_enquiries = (await db.execute(select(func.count(ContactInteraction.id)))).scalar() or 0

    return {
        "total_users": int(total_users),
        "total_providers": int(total_providers),
        "pending_verifications": int(pending_verifications),
        "approved_providers": int(approved_providers),
        "open_reports": int(open_reports),
        "total_reviews": int(total_reviews),
        "total_contact_interactions": int(total_enquiries),
    }


@router.get("/users")
async def list_users(
    role: str | None = Query(default=None),
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    stmt = select(User).order_by(User.created_at.desc())
    if role:
        stmt = stmt.where(User.role == UserRole(role))
    users = (await db.execute(stmt)).scalars().all()
    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "phone_number": u.phone_number,
            "role": u.role.value,
            "is_active": u.is_active,
            "is_email_verified": u.is_email_verified,
            "created_at": u.created_at.isoformat(),
        }
        for u in users
    ]


@router.patch("/users/{user_id}/status", response_model=MessageResponse)
async def update_user_status(
    user_id: str,
    payload: UserStatusUpdate,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if user is None:
        raise NotFoundException("User not found")
    user.is_active = payload.is_active
    await _log_audit(
        db, admin.id, "user.status_updated", "user", user.id, {"is_active": payload.is_active}
    )
    await db.commit()
    return MessageResponse(message="User status updated")


@router.get("/providers")
async def list_admin_providers(
    status_filter: str | None = Query(default=None, alias="status"),
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    stmt = select(ProviderProfile).order_by(ProviderProfile.created_at.desc())
    if status_filter:
        stmt = stmt.where(ProviderProfile.verification_status == VerificationStatus(status_filter))
    providers = (await db.execute(stmt)).scalars().all()
    return [
        {
            "id": p.id,
            "user_id": p.user_id,
            "business_name": p.business_name,
            "city": p.city,
            "state": p.state,
            "contact_number": p.contact_number,
            "verification_status": p.verification_status.value,
            "availability_status": p.availability_status.value,
            "is_active": p.is_active,
            "created_at": p.created_at.isoformat(),
        }
        for p in providers
    ]


@router.get("/verifications")
async def list_pending_verifications(
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    stmt = (
        select(ProviderProfile)
        .where(ProviderProfile.verification_status == VerificationStatus.PENDING)
        .order_by(ProviderProfile.created_at.asc())
    )
    providers = (await db.execute(stmt)).scalars().all()
    out = []
    for p in providers:
        docs = (
            await db.execute(
                select(VerificationDocument).where(VerificationDocument.provider_id == p.id)
            )
        ).scalars().all()
        out.append(
            {
                "id": p.id,
                "business_name": p.business_name,
                "city": p.city,
                "contact_number": p.contact_number,
                "business_address": p.business_address,
                "created_at": p.created_at.isoformat(),
                "documents": [
                    {
                        "id": d.id,
                        "document_type": d.document_type,
                        "verification_status": d.verification_status.value,
                        "created_at": d.created_at.isoformat(),
                    }
                    for d in docs
                ],
            }
        )
    return out


async def _set_provider_verification(
    db: AsyncSession,
    admin: User,
    provider_id: str,
    new_status: VerificationStatus,
    action: str,
    reason: str | None = None,
) -> MessageResponse:
    provider = (
        await db.execute(select(ProviderProfile).where(ProviderProfile.id == provider_id))
    ).scalar_one_or_none()
    if provider is None:
        raise NotFoundException("Provider not found")

    provider.verification_status = new_status
    if new_status == VerificationStatus.SUSPENDED:
        provider.is_active = False
    elif new_status == VerificationStatus.APPROVED:
        provider.is_active = True

    docs = (
        await db.execute(
            select(VerificationDocument).where(VerificationDocument.provider_id == provider.id)
        )
    ).scalars().all()
    for doc in docs:
        doc.verification_status = new_status
        doc.rejection_reason = reason
        doc.reviewed_by = admin.id
        doc.reviewed_at = datetime.now(UTC)

    await _log_audit(db, admin.id, action, "provider", provider.id, {"reason": reason})
    await db.commit()
    return MessageResponse(message=f"Provider status updated to {new_status.value}")


@router.post("/providers/{provider_id}/approve", response_model=MessageResponse)
async def approve_provider(
    provider_id: str,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    return await _set_provider_verification(
        db, admin, provider_id, VerificationStatus.APPROVED, "provider.approved"
    )


@router.post("/providers/{provider_id}/reject", response_model=MessageResponse)
async def reject_provider(
    provider_id: str,
    payload: VerificationActionRequest,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    return await _set_provider_verification(
        db, admin, provider_id, VerificationStatus.REJECTED, "provider.rejected", payload.reason
    )


@router.post("/providers/{provider_id}/suspend", response_model=MessageResponse)
async def suspend_provider(
    provider_id: str,
    payload: VerificationActionRequest,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    return await _set_provider_verification(
        db, admin, provider_id, VerificationStatus.SUSPENDED, "provider.suspended", payload.reason
    )


@router.get("/reviews")
async def list_admin_reviews(
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    stmt = (
        select(Review, User.full_name, ProviderProfile.business_name)
        .join(User, Review.customer_id == User.id)
        .join(ProviderProfile, Review.provider_id == ProviderProfile.id)
        .order_by(Review.created_at.desc())
    )
    rows = (await db.execute(stmt)).all()
    return [
        {
            "id": r.id,
            "customer_name": cname,
            "provider_name": pname,
            "rating": r.rating,
            "comment": r.comment,
            "moderation_status": r.moderation_status.value,
            "created_at": r.created_at.isoformat(),
        }
        for r, cname, pname in rows
    ]


@router.patch("/reviews/{review_id}/moderation", response_model=MessageResponse)
async def moderate_review(
    review_id: str,
    payload: ReviewModerationRequest,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    review = (await db.execute(select(Review).where(Review.id == review_id))).scalar_one_or_none()
    if review is None:
        raise NotFoundException("Review not found")
    review.moderation_status = payload.moderation_status
    await _log_audit(
        db,
        admin.id,
        "review.moderated",
        "review",
        review.id,
        {"status": payload.moderation_status.value},
    )
    await db.commit()
    return MessageResponse(message="Review moderation status updated")


@router.get("/reports")
async def list_reports(
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    stmt = (
        select(ProviderReport, ProviderProfile.business_name)
        .join(ProviderProfile, ProviderReport.provider_id == ProviderProfile.id)
        .order_by(ProviderReport.created_at.desc())
    )
    rows = (await db.execute(stmt)).all()
    return [
        {
            "id": rep.id,
            "provider_id": rep.provider_id,
            "provider_name": pname,
            "reason": rep.reason,
            "description": rep.description,
            "status": rep.status.value,
            "created_at": rep.created_at.isoformat(),
        }
        for rep, pname in rows
    ]


@router.patch("/reports/{report_id}", response_model=MessageResponse)
async def update_report(
    report_id: str,
    payload: ReportUpdateRequest,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    rep = (
        await db.execute(select(ProviderReport).where(ProviderReport.id == report_id))
    ).scalar_one_or_none()
    if rep is None:
        raise NotFoundException("Report not found")
    rep.status = payload.status
    rep.reviewed_by = admin.id
    await _log_audit(
        db, admin.id, "report.updated", "provider_report", rep.id, {"status": payload.status.value}
    )
    await db.commit()
    return MessageResponse(message="Report status updated")


@router.post("/categories", status_code=status.HTTP_201_CREATED)
async def create_category(
    payload: CategoryCreateRequest,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> dict:
    cat = ServiceCategory(
        name=payload.name.strip(),
        slug=payload.slug.strip().lower(),
        description=payload.description.strip(),
        icon=payload.icon.strip(),
    )
    db.add(cat)
    await _log_audit(db, admin.id, "category.created", "service_category", cat.slug)
    await db.commit()
    await db.refresh(cat)
    return {
        "id": cat.id,
        "name": cat.name,
        "slug": cat.slug,
        "description": cat.description,
        "icon": cat.icon,
        "is_active": cat.is_active,
    }


@router.patch("/categories/{category_id}", response_model=MessageResponse)
async def update_category(
    category_id: str,
    payload: CategoryUpdateRequest,
    admin: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> MessageResponse:
    cat = (
        await db.execute(select(ServiceCategory).where(ServiceCategory.id == category_id))
    ).scalar_one_or_none()
    if cat is None:
        raise NotFoundException("Category not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(cat, k, v)
    await _log_audit(db, admin.id, "category.updated", "service_category", cat.id)
    await db.commit()
    return MessageResponse(message="Category updated")


@router.get("/audit-logs")
async def get_audit_logs(
    limit: int = Query(default=50, ge=1, le=200),
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> list[dict]:
    logs = (
        await db.execute(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit))
    ).scalars().all()
    return [
        {
            "id": log.id,
            "actor_id": log.actor_id,
            "action": log.action,
            "resource_type": log.resource_type,
            "resource_id": log.resource_id,
            "details": log.details,
            "created_at": log.created_at.isoformat(),
        }
        for log in logs
    ]


@router.get("/ai-usage")
async def get_ai_usage(
    _: User = Depends(require_roles(UserRole.ADMIN)),
    db: AsyncSession = Depends(get_db),
) -> dict:
    total_messages = (
        await db.execute(select(func.count(AIMessage.id)).where(AIMessage.role == "assistant"))
    ).scalar() or 0
    total_tokens = (
        await db.execute(select(func.coalesce(func.sum(AIMessage.tokens_used), 0)))
    ).scalar() or 0
    return {
        "total_assistant_responses": int(total_messages),
        "total_tokens_used": int(total_tokens),
    }
