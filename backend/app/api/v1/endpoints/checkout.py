"""Checkout session creation and customer order history endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.customer import User
from app.models.order import Order
from app.schemas.checkout import CheckoutSessionRequest, CheckoutSessionResponse, OrderOut
from app.services.checkout_service import create_checkout

router = APIRouter(tags=["checkout"])


@router.post("/checkout/session", response_model=CheckoutSessionResponse)
def create_checkout_session(
    payload: CheckoutSessionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CheckoutSessionResponse:
    """Validate cart and create a Stripe Checkout Session for the authenticated user."""
    return create_checkout(db, user_id=current_user.id, payload=payload)


@router.get("/orders/me", response_model=list[OrderOut])
def list_my_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Order]:
    """List orders belonging to the authenticated user."""
    return list(
        db.scalars(
            select(Order)
            .options(joinedload(Order.items))
            .where(Order.user_id == current_user.id)
            .order_by(Order.created_at.desc())
        ).unique()
    )
