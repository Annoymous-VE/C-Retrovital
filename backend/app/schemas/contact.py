"""Schemas for standalone GDPR marketing and newsletter capture."""

from pydantic import BaseModel, EmailStr, Field


class ContactCaptureRequest(BaseModel):
    """Request body for capturing consented newsletter/resource contacts."""

    full_name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    segment: str = Field(default="Supporter", max_length=80)
    postcode: str | None = Field(default=None, max_length=32)
    marketing_consent: bool = False
    consent_version: str = Field(default="demo-v1", max_length=50)


class ContactCaptureResponse(BaseModel):
    """Confirmation returned after storing a contact and syncing consented users."""

    id: int
    email: EmailStr
    segment: str
    postcode: str | None
    marketing_consent: bool
    synced_to_provider: bool
    message: str
