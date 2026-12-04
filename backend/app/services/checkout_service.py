"""Checkout validation, Stripe session creation, and idempotent webhook processing."""

from datetime import datetime, timezone
from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.logging import logger
from app.integrations.payments.base import CheckoutLineItem, PaymentProvider
from app.integrations.payments.paypal_provider import PayPalPaymentProvider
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
    """Validate cart items against DB, create pending Order, and start Checkout."""
    settings = get_settings()
    if payment_provider is not None:
        provider = payment_provider
    elif payload.payment_provider == "paypal":
        provider = PayPalPaymentProvider()
    else:
        provider = StripePaymentProvider()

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
            funded_units = (
                ebook.funded_units_per_sale * item.quantity
                if ebook.impact_allocation_type == "buy_one_fund_one"
                else 0
            )
            order_items.append(
                OrderItem(
                    item_type="ebook",
                    ebook_id=ebook.id,
                    title=ebook.title,
                    unit_price_pence=ebook.price_pence,
                    quantity=item.quantity,
                    funded_units=funded_units,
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
        payment_provider=payload.payment_provider,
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
        payment_provider=payload.payment_provider,
        total_pence=total_pence,
        currency="GBP",
        impact_message=get_cart_impact_message(has_ebooks, has_membership),
    )


def _fulfill_order(
    db: Session,
    order: Order,
    *,
    transaction_id: str | None = None,
    customer_id: str | None = None,
    subscription_id: str | None = None,
) -> None:
    """Mark an order paid and activate a user's membership if included."""
    order.status = "paid"
    order.paid_at = datetime.now(timezone.utc)
    if transaction_id:
        order.external_transaction_id = transaction_id
        order.stripe_payment_intent_id = transaction_id

    has_membership = any(i.item_type == "membership" for i in order.items)
    if not has_membership:
        return

    plan = db.scalar(select(MembershipPlan).where(MembershipPlan.is_active.is_(True)))
    if not plan:
        return

    sub = db.scalar(select(Subscription).where(Subscription.user_id == order.user_id))
    if not sub:
        sub = Subscription(user_id=order.user_id, plan_id=plan.id)
        db.add(sub)
    sub.status = "active"
    sub.stripe_customer_id = customer_id or sub.stripe_customer_id
    sub.stripe_subscription_id = subscription_id or sub.stripe_subscription_id


def _update_subscription_status(db: Session, external_sub_id: str | None, new_status: str) -> None:
    """Update subscription lifecycle status from a provider webhook."""
    if not external_sub_id:
        return
    sub = db.scalar(
        select(Subscription).where(Subscription.stripe_subscription_id == external_sub_id)
    )
    if sub:
        sub.status = new_status


def process_payment_webhook(db: Session, *, provider: str, event: dict[str, Any]) -> str:
    """Idempotently process Stripe, PayPal, or local demo webhook events."""
    event_id = event.get("id")
    event_type = event.get("type") or event.get("event_type") or ""
    if not event_id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Missing event id")

    existing = db.scalar(
        select(WebhookEvent).where(
            WebhookEvent.provider == provider,
            WebhookEvent.external_event_id == event_id,
        )
    )
    if existing:
        logger.info("Duplicate %s webhook event %s ignored", provider, event_id)
        return "duplicate_ignored"

    db.add(WebhookEvent(provider=provider, external_event_id=event_id, event_type=event_type))

    if provider == "stripe":
        data_object = event.get("data", {}).get("object", {})
        if event_type == "checkout.session.completed":
            session_id = data_object.get("id")
            order = db.scalar(select(Order).where(Order.stripe_checkout_session_id == session_id))
            if order:
                _fulfill_order(
                    db,
                    order,
                    transaction_id=data_object.get("payment_intent"),
                    customer_id=data_object.get("customer"),
                    subscription_id=data_object.get("subscription"),
                )
        elif event_type in ("customer.subscription.updated", "customer.subscription.deleted"):
            new_status = (
                "canceled"
                if event_type == "customer.subscription.deleted"
                else data_object.get("status", "canceled")
            )
            _update_subscription_status(db, data_object.get("id"), new_status)

    elif provider == "paypal":
        resource = event.get("resource", {})
        if event_type in ("PAYMENT.CAPTURE.COMPLETED", "CHECKOUT.ORDER.APPROVED"):
            custom_id = resource.get("custom_id")
            paypal_order_id = (
                resource.get("supplementary_data", {}).get("related_ids", {}).get("order_id")
                or resource.get("id")
            )
            order = None
            if custom_id and str(custom_id).isdigit():
                order = db.get(Order, int(custom_id))
            if not order and paypal_order_id:
                order = db.scalar(
                    select(Order).where(Order.stripe_checkout_session_id == paypal_order_id)
                )
            if order:
                _fulfill_order(
                    db,
                    order,
                    transaction_id=resource.get("id"),
                    customer_id=resource.get("payer", {}).get("payer_id"),
                    subscription_id=resource.get("billing_agreement_id"),
                )
        elif event_type in ("BILLING.SUBSCRIPTION.ACTIVATED", "BILLING.SUBSCRIPTION.CANCELLED"):
            new_status = "active" if event_type == "BILLING.SUBSCRIPTION.ACTIVATED" else "canceled"
            _update_subscription_status(db, resource.get("id"), new_status)

    elif provider == "demo":
        data_object = event.get("data", {})
        order_id = data_object.get("order_id")
        session_id = data_object.get("session_id")
        order = db.get(Order, int(order_id)) if order_id else None
        if not order and session_id:
            order = db.scalar(select(Order).where(Order.stripe_checkout_session_id == session_id))
        if order:
            _fulfill_order(
                db,
                order,
                transaction_id=f"demo_tx_{order.id}",
                customer_id=f"demo_cust_{order.user_id}",
                subscription_id=f"demo_sub_{order.user_id}",
            )

    db.commit()
    return "processed"


def process_stripe_event(db: Session, event: dict[str, Any]) -> str:
    """Idempotently process verified Stripe webhook events."""
    return process_payment_webhook(db, provider="stripe", event=event)
