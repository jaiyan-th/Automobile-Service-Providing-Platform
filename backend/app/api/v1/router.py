from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin,
    ai,
    auth,
    categories,
    partner,
    providers,
    reviews,
    saved_providers,
    users,
    vehicles,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(categories.router)
api_router.include_router(providers.router)
api_router.include_router(vehicles.router)
api_router.include_router(partner.router)
api_router.include_router(reviews.router)
api_router.include_router(saved_providers.router)
api_router.include_router(ai.router)
api_router.include_router(admin.router)
