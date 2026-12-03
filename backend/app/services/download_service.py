"""Permission-checked file download service for e-books, member guides, and free resources."""

from pathlib import Path
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.membership import MemberResource, Subscription
from app.models.order import Order, OrderItem
from app.models.product import Ebook
from app.models.resource import Resource


def user_has_active_membership(db: Session, user_id: int) -> bool:
    """Return True if the user has an active subscription."""
    sub = db.scalar(
        select(Subscription).where(
            Subscription.user_id == user_id,
            Subscription.status == "active",
        )
    )
    return sub is not None


def user_can_download_ebook(db: Session, user_id: int, ebook: Ebook) -> bool:
    """Check if user purchased the e-book OR has active membership for an early-access title."""
    paid_item = db.scalar(
        select(OrderItem)
        .join(Order, OrderItem.order_id == Order.id)
        .where(
            Order.user_id == user_id,
            Order.status == "paid",
            OrderItem.ebook_id == ebook.id,
        )
    )
    if paid_item is not None:
        return True

    if ebook.is_early_access and user_has_active_membership(db, user_id):
        return True

    return False


def resolve_storage_file(file_key: str) -> Path | None:
    """Resolve a file_key safely inside storage_dir, preventing path traversal."""
    settings = get_settings()
    base = settings.storage_dir.resolve()
    target = (base / file_key).resolve()
    if not str(target).startswith(str(base)) or not target.is_file():
        return None
    return target


def get_public_resource_file(db: Session, resource_id: int) -> tuple[Resource, Path] | None:
    """Return public resource and its local file path if published and present."""
    resource = db.scalar(
        select(Resource).where(Resource.id == resource_id, Resource.is_published.is_(True))
    )
    if not resource:
        return None
    path = resolve_storage_file(resource.file_key)
    if not path:
        return None
    return resource, path


def get_member_resource_file(db: Session, resource_id: int) -> tuple[MemberResource, Path] | None:
    """Return members-only resource and its local file path if published and present."""
    resource = db.scalar(
        select(MemberResource).where(
            MemberResource.id == resource_id, MemberResource.is_published.is_(True)
        )
    )
    if not resource:
        return None
    path = resolve_storage_file(resource.file_key)
    if not path:
        return None
    return resource, path
