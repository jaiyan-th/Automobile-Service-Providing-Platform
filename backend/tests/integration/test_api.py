import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import hash_password
from app.models.category import ServiceCategory
from app.models.user import User, UserRole


@pytest.mark.asyncio
async def test_health_and_readiness(client: AsyncClient) -> None:
    res = await client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
    assert res.json()["backend"] == "Python FastAPI"


@pytest.mark.asyncio
async def test_auth_registration_login_refresh_and_rbac(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Arun Kumar",
            "email": "arun@example.com",
            "phone_number": "+919876543210",
            "password": "StrongPassword1",
            "role": "customer",
        },
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    assert reg.json()["user"]["role"] == "customer"

    admin_res = await client.get(
        "/api/v1/admin/dashboard", headers={"Authorization": f"Bearer {token}"}
    )
    assert admin_res.status_code == 403

    partner_res = await client.get(
        "/api/v1/partner/profile", headers={"Authorization": f"Bearer {token}"}
    )
    assert partner_res.status_code == 403

    bad_admin = await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Fake Admin",
            "email": "fakeadmin@example.com",
            "phone_number": "+919876543211",
            "password": "StrongPassword1",
            "role": "admin",
        },
    )
    assert bad_admin.status_code == 422

    refresh_res = await client.post("/api/v1/auth/refresh")
    assert refresh_res.status_code == 200
    assert refresh_res.json()["access_token"]


@pytest.mark.asyncio
async def test_provider_onboarding_admin_approval_nearby_search_reviews_and_ai(
    client: AsyncClient, db_session: AsyncSession
) -> None:
    cat = ServiceCategory(
        name="Roadside Assistance",
        slug="roadside-assistance",
        description="On-site breakdown help",
        icon="wrench",
    )
    admin = User(
        full_name="Admin User",
        email="admin@roadconnect.example",
        phone_number="+919000000001",
        password_hash=hash_password("AdminPass1"),
        role=UserRole.ADMIN,
        is_active=True,
        is_email_verified=True,
    )
    db_session.add_all([cat, admin])
    await db_session.commit()

    prov_reg = await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Murugan Mechanic",
            "email": "murugan@example.com",
            "phone_number": "+919842200001",
            "password": "PartnerPass1",
            "role": "provider",
        },
    )
    assert prov_reg.status_code == 201
    prov_token = prov_reg.json()["access_token"]

    profile_res = await client.post(
        "/api/v1/partner/profile",
        headers={"Authorization": f"Bearer {prov_token}"},
        json={
            "business_name": "Mettupalayam Auto Care",
            "business_description": "On-site tyre and battery help",
            "contact_number": "+919842200001",
            "business_address": "12 Ooty Road",
            "city": "Mettupalayam",
            "state": "Tamil Nadu",
            "postal_code": "641301",
            "latitude": 11.2995,
            "longitude": 76.9355,
            "service_radius_km": 25,
        },
    )
    assert profile_res.status_code == 201
    provider_id = profile_res.json()["id"]
    assert profile_res.json()["verification_status"] == "pending"

    svc_res = await client.post(
        "/api/v1/partner/services",
        headers={"Authorization": f"Bearer {prov_token}"},
        json={
            "category_id": cat.id,
            "service_name": "On-site Tyre Puncture",
            "problem_type": "tyre_puncture",
            "supports_on_site_service": True,
            "indicative_price": 450,
        },
    )
    assert svc_res.status_code == 201

    avail_res = await client.patch(
        "/api/v1/partner/availability",
        headers={"Authorization": f"Bearer {prov_token}"},
        json={"availability_status": "available"},
    )
    assert avail_res.status_code == 200

    nearby_before = await client.get("/api/v1/providers/nearby?lat=11.30&lng=76.94&radius_km=10")
    assert nearby_before.status_code == 200
    assert nearby_before.json()["total"] == 0

    admin_login = await client.post(
        "/api/v1/auth/login",
        json={"email": "admin@roadconnect.example", "password": "AdminPass1"},
    )
    assert admin_login.status_code == 200
    admin_token = admin_login.json()["access_token"]

    approve_res = await client.post(
        f"/api/v1/admin/providers/{provider_id}/approve",
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert approve_res.status_code == 200

    nearby_after = await client.get(
        "/api/v1/providers/nearby?lat=11.30&lng=76.94&radius_km=10&problem_type=tyre_puncture&on_site_only=true"
    )
    assert nearby_after.status_code == 200
    assert nearby_after.json()["total"] == 1
    assert nearby_after.json()["items"][0]["business_name"] == "Mettupalayam Auto Care"

    cust_reg = await client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Priya S",
            "email": "priya@example.com",
            "phone_number": "+919840099999",
            "password": "CustomerPass1",
            "role": "customer",
        },
    )
    cust_token = cust_reg.json()["access_token"]

    rev1 = await client.post(
        f"/api/v1/providers/{provider_id}/reviews",
        headers={"Authorization": f"Bearer {cust_token}"},
        json={"rating": 5, "comment": "Very fast roadside tyre repair!"},
    )
    assert rev1.status_code == 201

    rev_dup = await client.post(
        f"/api/v1/providers/{provider_id}/reviews",
        headers={"Authorization": f"Bearer {cust_token}"},
        json={"rating": 4, "comment": "Duplicate attempt"},
    )
    assert rev_dup.status_code == 409

    ai_res = await client.post(
        "/api/v1/ai/chat",
        headers={"Authorization": f"Bearer {cust_token}"},
        json={
            "message": "My car has a tyre puncture, find someone who can come to my location.",
            "latitude": 11.30,
            "longitude": 76.94,
        },
    )
    assert ai_res.status_code == 200
    assert len(ai_res.json()["recommended_providers"]) == 1
    assert ai_res.json()["recommended_providers"][0]["business_name"] == "Mettupalayam Auto Care"
