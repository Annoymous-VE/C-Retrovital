"""Membership plan, subscription status, and members-only bonus library endpoints."""

from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.models.customer import User
from app.models.membership import MemberResource, MembershipPlan, Subscription
from app.schemas.membership import MemberResourceOut, MembershipPlanOut, SubscriptionOut
from app.services.download_service import get_member_resource_file, user_has_active_membership

router = APIRouter(prefix="/membership", tags=["membership"])


@router.get("/plan", response_model=MembershipPlanOut)
def get_membership_plan(db: Session = Depends(get_db)) -> MembershipPlan:
    """Return the active £4.99/month membership plan."""
    plan = db.scalar(select(MembershipPlan).where(MembershipPlan.is_active.is_(True)))
    if not plan:
        raise HTTPException(status_code=404, detail="Membership plan not found.")
    return plan


@router.get("/status", response_model=SubscriptionOut | None)
def get_my_subscription(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Subscription | None:
    """Return the authenticated user's current subscription status."""
    return db.scalar(
        select(Subscription)
        .options(joinedload(Subscription.plan))
        .where(Subscription.user_id == current_user.id)
    )


@router.post("/subscribe", response_model=SubscriptionOut)
def demo_subscribe(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Subscription:
    """Activate the £4.99/month membership for the authenticated user in demo mode."""
    settings = get_settings()
    if settings.app_env not in ("development", "test"):
        raise HTTPException(
            status_code=403,
            detail="Direct demo activation is disabled outside development/test mode.",
        )

    plan = db.scalar(select(MembershipPlan).where(MembershipPlan.is_active.is_(True)))
    if not plan:
        raise HTTPException(status_code=404, detail="Membership plan not found.")

    sub = db.scalar(select(Subscription).where(Subscription.user_id == current_user.id))
    if not sub:
        sub = Subscription(user_id=current_user.id, plan_id=plan.id)
        db.add(sub)

    sub.status = "active"
    sub.current_period_end = datetime.now(timezone.utc) + timedelta(days=30)
    db.commit()

    return db.scalar(
        select(Subscription)
        .options(joinedload(Subscription.plan))
        .where(Subscription.id == sub.id)
    )


@router.get("/resources", response_model=list[MemberResourceOut])
def list_member_resources(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[MemberResource]:
    """List members-only bonus resources (requires active membership)."""
    if not user_has_active_membership(db, current_user.id):
        raise HTTPException(
            status_code=403,
            detail="Active £4.99/month membership required to access the bonus library.",
        )
    return list(
        db.scalars(
            select(MemberResource)
            .where(MemberResource.is_published.is_(True))
            .order_by(MemberResource.created_at.desc())
        )
    )


@router.get("/resources/{resource_id}/download")
def download_member_resource(
    resource_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FileResponse:
    """Download a members-only bonus guide."""
    if not user_has_active_membership(db, current_user.id):
        raise HTTPException(
            status_code=403,
            detail="Active £4.99/month membership required.",
        )
    found = get_member_resource_file(db, resource_id)
    if not found:
        raise HTTPException(status_code=404, detail="Member resource not found.")
    resource, path = found
    return FileResponse(path=path, filename=f"{resource.slug}{path.suffix}")
