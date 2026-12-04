"""API v1 router aggregating all domain endpoints."""

from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin,
    articles,
    auth,
    checkout,
    contacts,
    health,
    memberships,
    products,
    resources,
    webhooks,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(products.router)
api_router.include_router(memberships.router)
api_router.include_router(articles.router)
api_router.include_router(resources.router)
api_router.include_router(checkout.router)
api_router.include_router(contacts.router)
api_router.include_router(webhooks.router)
api_router.include_router(admin.router)
