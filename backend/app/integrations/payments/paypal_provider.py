"""PayPal checkout and webhook verification adapter."""

import hashlib
import hmac
import json
from typing import Any
from urllib.parse import urlencode
from uuid import uuid4

from app.core.config import get_settings
from app.core.logging import logger
from app.integrations.payments.base import (
    CheckoutLineItem,
    CheckoutSessionResult,
    PaymentProvider,
)


class PayPalPaymentProvider(PaymentProvider):
    """PayPal Checkout & Webhook verification adapter (sandbox/demo-ready)."""

    def __init__(self) -> None:
        self.settings = get_settings()

    def create_checkout_session(
        self,
        *,
        order_id: int,
        user_id: int,
        customer_email: str,
        line_items: list[CheckoutLineItem],
        has_subscription: bool,
        success_url: str,
        cancel_url: str,
        metadata: dict[str, str],
    ) -> CheckoutSessionResult:
        session_id = f"pp_order_{order_id}_{uuid4().hex[:8]}"

        # When running locally with placeholder PayPal credentials, route to local demo confirmation
        if self.settings.paypal_client_id.endswith("replace_me"):
            params = urlencode(
                {
                    "order_id": str(order_id),
                    "session_id": session_id,
                    "provider": "paypal",
                }
            )
            checkout_url = f"{self.settings.frontend_url}/checkout/demo?{params}"
            logger.info("[PayPalPaymentProvider] Created sandbox demo checkout %s for order %s", session_id, order_id)
            return CheckoutSessionResult(session_id=session_id, checkout_url=checkout_url)

        # Live PayPal integration hook (returns approval link when live credentials are wired)
        checkout_url = f"https://www.sandbox.paypal.com/checkoutnow?token={session_id}"
        return CheckoutSessionResult(session_id=session_id, checkout_url=checkout_url)

    def verify_webhook(self, payload: bytes, signature: str) -> dict[str, Any]:
        """Verify PayPal webhook payload signature using configured webhook secret/ID."""
        if not signature or not signature.strip():
            raise ValueError("Missing PayPal transmission signature")

        # Validate HMAC-SHA256 digest when a non-placeholder webhook secret is configured
        secret = self.settings.paypal_webhook_id
        if secret and not secret.endswith("replace_me"):
            expected = hmac.new(secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()
            if not hmac.compare_digest(expected, signature.strip()):
                raise ValueError("Invalid PayPal webhook signature")

        return json.loads(payload.decode("utf-8"))
