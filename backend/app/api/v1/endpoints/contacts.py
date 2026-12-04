"""Standalone contact capture endpoint for newsletter and CIC grant postcode signups."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.contact import ContactCaptureRequest, ContactCaptureResponse
from app.services.contact_service import record_customer_contact

router = APIRouter(prefix="/contacts", tags=["contacts"])


@router.post("", response_model=ContactCaptureResponse, status_code=status.HTTP_201_CREATED)
def capture_contact(
    payload: ContactCaptureRequest,
    db: Session = Depends(get_db),
) -> ContactCaptureResponse:
    """Capture newsletter/impact contact with GDPR consent and optional UK postcode."""
    contact = record_customer_contact(
        db,
        email=payload.email,
        full_name=payload.full_name,
        segment=payload.segment,
        postcode=payload.postcode,
        marketing_consent=payload.marketing_consent,
        consent_version=payload.consent_version,
    )
    db.commit()
    db.refresh(contact)

    message = (
        "Thank you — your preferences are saved and synced."
        if contact.synced_to_provider
        else "Preferences saved (email marketing sync skipped without consent)."
    )
    return ContactCaptureResponse(
        id=contact.id,
        email=contact.email,
        segment=contact.segment,
        postcode=contact.postcode,
        marketing_consent=contact.marketing_consent,
        synced_to_provider=contact.synced_to_provider,
        message=message,
    )
