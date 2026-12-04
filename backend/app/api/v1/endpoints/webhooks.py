"""Stripe, PayPal, and local demo webhook endpoints."""

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.db.session import get_db
from app.integrations.payments.paypal_provider import PayPalPaymentProvider
from app.integrations.payments.stripe_provider import StripePaymentProvider
from app.services.checkout_service import process_payment_webhook, process_stripe_event

router = APIRouter(prefix="/webhooks", tags=["webhooks"])


class DemoCompleteRequest(BaseModel):
    """Payload used by local demo checkout page to simulate payment completion."""

    order_id: int
    session_id: str


@router.post("/stripe")
async def stripe_webhook(
    request: Request,
    stripe_signature: str | None = Header(default=None, alias="Stripe-Signature"),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Verify Stripe webhook signature and process checkout/subscription events idempotently."""
    if not stripe_signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe-Signature header",
        )

    payload = await request.body()
    provider = StripePaymentProvider()
    try:
        event = provider.verify_webhook(payload, stripe_signature)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Webhook signature verification failed: {exc}",
        ) from exc

    result = process_stripe_event(db, event)
    return {"status": result}


@router.post("/paypal")
async def paypal_webhook(
    request: Request,
    paypal_signature: str | None = Header(default=None, alias="PayPal-Transmission-Sig"),
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Verify PayPal webhook signature and process payment/subscription events idempotently."""
    payload = await request.body()
    provider = PayPalPaymentProvider()
    try:
        event = provider.verify_webhook(payload, paypal_signature or "")
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"PayPal webhook verification failed: {exc}",
        ) from exc

    result = process_payment_webhook(db, provider="paypal", event=event)
    return {"status": result}


@router.post("/demo-complete")
def demo_complete_webhook(
    body: DemoCompleteRequest,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    """Simulate webhook fulfillment in development/test when live Stripe/PayPal keys are absent."""
    settings = get_settings()
    if settings.app_env not in ("development", "test"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo completion endpoint is only enabled in development/test environments.",
        )

    event = {
        "id": f"demo_evt_{body.session_id}_{body.order_id}",
        "type": "demo.checkout.completed",
        "data": {"order_id": body.order_id, "session_id": body.session_id},
    }
    result = process_payment_webhook(db, provider="demo", event=event)
    return {"status": result}
