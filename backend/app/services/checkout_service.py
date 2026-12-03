"""Checkout validation, Stripe session creation, and idempotent webhook processing."""

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import logger
from app.integrations.payments.base import CheckoutLineItem, PaymentProvider
from app.integrations.payments.stripe_provider import StripePaymentProvider
from app.models.membership import MembershipPlan, Subscription
from app.models.order import Order, OrderItem
from app.models.product import Ebook
from app.models.webhook_event import WebhookEvent
from app.schemas.checkout import CheckoutSessionRequest, CheckoutSessionResponse
from app.services.attribution_service import validate_attribution
from app.services.contact_service import record_customer_contact
from app.services.impact_service import get_cart_impact_message


def create_checkout(
    db: Session,
    *,
    user_id: int,
    payload: CheckoutSessionRequest,
    payment_provider: PaymentProvider | None = None,
) -> CheckoutSessionResponse:
    """Validate cart items against DB, create pending Order, and start Stripe Checkout."""
    settings = get_settings()
    provider = payment_provider or StripePaymentProvider()

    line_items: list[CheckoutLineItem] = []
    order_items: list[OrderItem] = []
    total_pence = 0
    has_ebooks = False
    has_membership = False

    for item in payload.items:
        if item.item_type == "ebook":
            if not item.ebook_id:
                raise HTTPException(status_code=400, detail="ebook_id is required for e-book items.")
            ebook = db.scalar(
                select(Ebook).where(Ebook.id == item.ebook_id, Ebook.is_published.is_(True))
            )
            if not ebook:
                raise HTTPException(status_code=404, detail=f"E-book {item.ebook_id} not found.")
            has_ebooks = True
            total_pence += ebook.price_pence * item.quantity
            line_items.append(
                CheckoutLineItem(
                    title=ebook.title,
                    unit_price_pence=ebook.price_pence,
                    quantity=item.quantity,
                    is_recurring=False,
                )
            )
            order_items.append(
                OrderItem(
                    item_type="ebook",
                    ebook_id=ebook.id,
                    title=ebook.title,
                    unit_price_pence=ebook.price_pence,
                    quantity=item.quantity,
                )
            )
        elif item.item_type == "membership":
            plan = db.scalar(select(MembershipPlan).where(MembershipPlan.is_active.is_(True)))
            if not plan:
                raise HTTPException(status_code=404, detail="Active membership plan not found.")
            has_membership = True
            total_pence += plan.price_pence
            line_items.append(
                CheckoutLineItem(
                    title=plan.name,
                    unit_price_pence=plan.price_pence,
                    quantity=1,
                    is_recurring=True,
                )
            )
            order_items.append(
                OrderItem(
                    item_type="membership",
                    ebook_id=None,
                    title=plan.name,
                    unit_price_pence=plan.price_pence,
                    quantity=1,
                )
            )

    attr = validate_attribution(db, payload.attribution)

    order = Order(
        user_id=user_id,
        status="pending",
        total_pence=total_pence,
        currency="GBP",
        customer_name=payload.customer_name,
        customer_email=payload.customer_email,
        segment=payload.segment,
        postcode=payload.postcode.strip() if payload.postcode else None,
        marketing_consent=payload.marketing_consent,
        consent_timestamp=datetime.now(timezone.utc) if payload.marketing_consent else None,
        consent_version=payload.consent_version,
        **attr,
    )
    order.items = order_items
    db.add(order)
    db.flush()

    record_customer_contact(
        db,
        email=payload.customer_email,
        full_name=payload.customer_name,
        segment=payload.segment,
        postcode=payload.postcode,
        marketing_consent=payload.marketing_consent,
        consent_version=payload.consent_version,
    )

    session_result = provider.create_checkout_session(
        order_id=order.id,
        user_id=user_id,
        customer_email=payload.customer_email,
        line_items=line_items,
        has_subscription=has_membership,
        success_url=f"{settings.frontend_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}",
        cancel_url=f"{settings.frontend_url}/checkout/cancelled",
        metadata={
            "utm_source": attr["utm_source"] or "",
            "affiliate_code": attr["affiliate_code"] or "",
        },
    )

    order.stripe_checkout_session_id = session_result.session_id
    db.commit()

    return CheckoutSessionResponse(
        order_id=order.id,
        checkout_url=session_result.checkout_url,
        session_id=session_result.session_id,
        total_pence=total_pence,
        currency="GBP",
        impact_message=get_cart_impact_message(has_ebooks, has_membership),
    )


def process_stripe_event(db: Session, event: dict[str, Any]) -> str:
    """Idempotently process verified Stripe webhook events."""
    event_id = event.get("id")
    event_type = event.get("type", "")
    if not event_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing event id")

    existing = db.scalar(select(WebhookEvent).where(WebhookEvent.stripe_event_id == event_id))
    if existing:
        logger.info("Duplicate Stripe webhook event %s ignored", event_id)
        return "duplicate_ignored"

    db.add(WebhookEvent(stripe_event_id=event_id, event_type=event_type))

    data_object = event.get("data", {}).get("object", {})

    if event_type == "checkout.session.completed":
        session_id = data_object.get("id")
        order = db.scalar(select(Order).where(Order.stripe_checkout_session_id == session_id))
        if order:
            order.status = "paid"
            order.paid_at = datetime.now(timezone.utc)
            order.stripe_payment_intent_id = data_object.get("payment_intent")

            has_membership = any(i.item_type == "membership" for i in order.items)
            if has_membership:
                plan = db.scalar(select(MembershipPlan).where(MembershipPlan.is_active.is_(True)))
                if plan:
                    sub = db.scalar(select(Subscription).where(Subscription.user_id == order.user_id))
                    if not sub:
                        sub = Subscription(user_id=order.user_id, plan_id=plan.id)
                        db.add(sub)
                    sub.status = "active"
                    sub.stripe_customer_id = data_object.get("customer")
                    sub.stripe_subscription_id = data_object.get("subscription")

    elif event_type in ("customer.subscription.updated", "customer.subscription.deleted"):
        stripe_sub_id = data_object.get("id")
        if stripe_sub_id:
            sub = db.scalar(
                select(Subscription).where(Subscription.stripe_subscription_id == stripe_sub_id)
            )
            if sub:
                new_status = data_object.get("status", "canceled")
                if event_type == "customer.subscription.deleted":
                    new_status = "canceled"
                sub.status = new_status

    db.commit()
    return "processed"
