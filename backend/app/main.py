"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="Retrovital Demo API",
    version="0.1.0",
    description="Prototype backend for Retrovital UK social-impact publishing and membership.",
)

allowed_origins = list(
    dict.fromkeys(
        [
            settings.frontend_url.rstrip("/"),
            "https://c-retrovital.vercel.app",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https://.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
