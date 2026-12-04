"""Stripe test-mode payment provider implementation."""

from typing import Any
import stripe

from app.core.config import get_settings
from app.core.logging import logger
from app.integrations.payments.base import (
    CheckoutLineItem,
    CheckoutSessionResult,
    PaymentProvider,
)


class StripePaymentProvider(PaymentProvider):
    """Stripe Checkout and Webhook verification adapter."""

    def __init__(self) -> None:
        self.settings = get_settings()
        stripe.api_key = self.settings.stripe_secret_key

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
        # Use local demo checkout when Stripe test keys are still placeholders.
        if not self.settings.stripe_secret_key or self.settings.stripe_secret_key.endswith("replace_me"):
            from app.integrations.payments.mock_provider import MockPaymentProvider

            return MockPaymentProvider("stripe").create_checkout_session(
                order_id=order_id,
                user_id=user_id,
                customer_email=customer_email,
                line_items=line_items,
                has_subscription=has_subscription,
                success_url=success_url,
                cancel_url=cancel_url,
                metadata=metadata,
            )

        mode = "subscription" if has_subscription else "payment"
        stripe_items: list[dict[str, Any]] = []

        for item in line_items:
            price_data: dict[str, Any] = {
                "currency": "gbp",
                "unit_amount": item.unit_price_pence,
                "product_data": {"name": item.title},
            }
            if item.is_recurring:
                price_data["recurring"] = {"interval": "month"}

            stripe_items.append({"price_data": price_data, "quantity": item.quantity})

        session_metadata = {
            "order_id": str(order_id),
            "user_id": str(user_id),
            **{k: v for k, v in metadata.items() if v},
        }

        session = stripe.checkout.Session.create(
            mode=mode,
            customer_email=customer_email,
            line_items=stripe_items,
            success_url=success_url,
            cancel_url=cancel_url,
            metadata=session_metadata,
        )
        logger.info("Created Stripe Checkout Session %s for order %s", session.id, order_id)
        return CheckoutSessionResult(session_id=session.id, checkout_url=session.url)

    def verify_webhook(self, payload: bytes, signature: str) -> dict[str, Any]:
        event = stripe.Webhook.construct_event(
            payload=payload,
            sig_header=signature,
            secret=self.settings.stripe_webhook_secret,
        )
        return dict(event)
