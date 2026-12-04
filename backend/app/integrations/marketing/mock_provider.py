"""Mock email-marketing provider for local demo use."""

from app.core.logging import logger
from app.integrations.marketing.base import MarketingProvider


class MockMarketingProvider(MarketingProvider):
    """Logs opted-in contacts without requiring external API credentials."""

    def sync_contact(
        self,
        *,
        email: str,
        full_name: str,
        segment: str,
        postcode: str | None = None,
        consent_version: str = "demo-v1",
    ) -> bool:
        logger.info(
            "[MockMarketingProvider] Synced opted-in contact: email=%s segment=%s postcode=%s consent=%s",
            email,
            segment,
            postcode,
            consent_version,
        )
        return True
