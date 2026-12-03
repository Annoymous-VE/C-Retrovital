"""Mock email-marketing provider for local demo use."""

from app.core.logging import logger
from app.integrations.marketing.base import MarketingProvider


class MockMarketingProvider(MarketingProvider):
    """Logs opted-in contacts without requiring external API credentials."""

    def sync_contact(self, *, email: str, full_name: str, segment: str) -> bool:
        logger.info(
            "[MockMarketingProvider] Synced opted-in contact: email=%s segment=%s",
            email,
            segment,
        )
        return True
