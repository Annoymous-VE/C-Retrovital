"""Attribution service for UTM parameters and affiliate referral codes."""

import re
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.affiliate import Affiliate
from app.schemas.checkout import AttributionIn

AFFILIATE_CODE_PATTERN = re.compile(r"^[A-Za-z0-9_-]{2,50}$")


def validate_attribution(db: Session, attribution: AttributionIn | None) -> dict[str, str | None]:
    """Sanitize UTM fields and validate affiliate code against known active affiliates."""
    if not attribution:
        return {
            "utm_source": None,
            "utm_medium": None,
            "utm_campaign": None,
            "utm_term": None,
            "utm_content": None,
            "affiliate_code": None,
        }

    valid_affiliate_code: str | None = None
    if attribution.affiliate_code:
        code = attribution.affiliate_code.strip()
        if AFFILIATE_CODE_PATTERN.match(code):
            affiliate = db.scalar(
                select(Affiliate).where(Affiliate.code == code, Affiliate.is_active.is_(True))
            )
            if affiliate:
                valid_affiliate_code = affiliate.code

    return {
        "utm_source": attribution.utm_source.strip() if attribution.utm_source else None,
        "utm_medium": attribution.utm_medium.strip() if attribution.utm_medium else None,
        "utm_campaign": attribution.utm_campaign.strip() if attribution.utm_campaign else None,
        "utm_term": attribution.utm_term.strip() if attribution.utm_term else None,
        "utm_content": attribution.utm_content.strip() if attribution.utm_content else None,
        "affiliate_code": valid_affiliate_code,
    }
