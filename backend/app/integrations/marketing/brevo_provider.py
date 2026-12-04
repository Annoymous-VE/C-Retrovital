"""Brevo marketing platform adapter with UK postcode and GDPR attributes."""

import json
import urllib.error
import urllib.request

from app.core.config import get_settings
from app.core.logging import logger
from app.integrations.marketing.base import MarketingProvider


class BrevoMarketingProvider(MarketingProvider):
    """Sync consented contacts to Brevo CRM/Email API."""

    def __init__(self) -> None:
        self.settings = get_settings()

    def sync_contact(
        self,
        *,
        email: str,
        full_name: str,
        segment: str,
        postcode: str | None = None,
        consent_version: str = "demo-v1",
    ) -> bool:
        api_key = self.settings.brevo_api_key
        if not api_key or api_key.endswith("replace_me"):
            logger.info(
                "Brevo demo fallback sync: email=%s segment=%s postcode=%s consent=%s",
                email,
                segment,
                postcode,
                consent_version,
            )
            return True

        payload = {
            "email": email,
            "attributes": {
                "FULLNAME": full_name,
                "SEGMENT": segment,
                "POSTCODE": postcode or "",
                "CONSENT_VERSION": consent_version,
            },
            "updateEnabled": True,
        }
        req = urllib.request.Request(
            "https://api.brevo.com/v3/contacts",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "accept": "application/json",
                "content-type": "application/json",
                "api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                return 200 <= resp.status < 300
        except urllib.error.URLError as exc:
            logger.warning("Brevo contact sync failed for %s: %s", email, exc)
            return False
