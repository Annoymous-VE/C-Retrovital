"""Customer contact capture and marketing consent service."""

from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import logger
from app.integrations.marketing.base import MarketingProvider
from app.integrations.marketing.brevo_provider import BrevoMarketingProvider
from app.integrations.marketing.mock_provider import MockMarketingProvider
from app.models.customer import MarketingContact


def record_customer_contact(
    db: Session,
    *,
    email: str,
    full_name: str,
    segment: str,
    postcode: str | None,
    marketing_consent: bool,
    consent_version: str,
    provider: MarketingProvider | None = None,
) -> MarketingContact:
    """Store customer contact & consent; sync to marketing provider only if opted in."""
    normalized_postcode = " ".join(postcode.strip().upper().split()) if postcode and postcode.strip() else None
    contact = MarketingContact(
        email=email,
        full_name=full_name,
        segment=segment,
        postcode=normalized_postcode,
        marketing_consent=marketing_consent,
        consent_timestamp=datetime.now(timezone.utc) if marketing_consent else None,
        consent_version=consent_version,
        synced_to_provider=False,
    )
    db.add(contact)
    db.flush()

    if marketing_consent:
        if provider is not None:
            active_provider = provider
        elif get_settings().marketing_provider == "brevo":
            active_provider = BrevoMarketingProvider()
        else:
            active_provider = MockMarketingProvider()
        try:
            synced = active_provider.sync_contact(
                email=email,
                full_name=full_name,
                segment=segment,
                postcode=normalized_postcode,
                consent_version=consent_version,
            )
            contact.synced_to_provider = synced
        except Exception as exc:
            # Never break checkout/order creation if marketing provider fails
            logger.warning("Marketing provider sync failed for %s: %s", email, exc)

    return contact
