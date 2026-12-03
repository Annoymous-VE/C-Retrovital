"""Abstract payment provider interface so PayPal or other providers can be added later."""

from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import Any


@dataclass
class CheckoutLineItem:
    title: str
    unit_price_pence: int
    quantity: int
    is_recurring: bool = False


@dataclass
class CheckoutSessionResult:
    session_id: str
    checkout_url: str


class PaymentProvider(ABC):
    """Interface for hosted checkout and webhook verification."""

    @abstractmethod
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
        """Create a hosted checkout session and return its ID and redirect URL."""

    @abstractmethod
    def verify_webhook(self, payload: bytes, signature: str) -> dict[str, Any]:
        """Verify webhook signature and return the parsed event dictionary."""
