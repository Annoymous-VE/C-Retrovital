"""Local demo payment provider when live Stripe/PayPal credentials are not configured."""

from typing import Any
from urllib.parse import urlencode
from uuid import uuid4
import json

from app.core.config import get_settings
from app.core.logging import logger
from app.integrations.payments.base import (
    CheckoutLineItem,
    CheckoutSessionResult,
    PaymentProvider,
)


class MockPaymentProvider(PaymentProvider):
    """Creates a local simulated checkout URL that triggers real backend webhook fulfillment."""

    def __init__(self, provider_label: str = "demo") -> None:
        self.settings = get_settings()
        self.provider_label = provider_label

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
        session_id = f"{self.provider_label}_sess_{order_id}_{uuid4().hex[:8]}"
        params = urlencode(
            {
                "order_id": str(order_id),
                "session_id": session_id,
                "provider": self.provider_label,
            }
        )
        checkout_url = f"{self.settings.frontend_url}/checkout/demo?{params}"
        logger.info(
            "[MockPaymentProvider:%s] Created demo checkout session %s for order %s",
            self.provider_label,
            session_id,
            order_id,
        )
        return CheckoutSessionResult(session_id=session_id, checkout_url=checkout_url)

    def verify_webhook(self, payload: bytes, signature: str) -> dict[str, Any]:
        return json.loads(payload.decode("utf-8"))
