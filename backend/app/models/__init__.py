"""Import all ORM models so SQLAlchemy metadata is complete."""

from app.models.affiliate import Affiliate
from app.models.article import Article, ArticleCategory
from app.models.customer import MarketingContact, User
from app.models.membership import MemberResource, MembershipPlan, Subscription
from app.models.order import Order, OrderItem
from app.models.product import Ebook
from app.models.resource import Resource
from app.models.webhook_event import WebhookEvent

__all__ = [
    "Affiliate",
    "Article",
    "ArticleCategory",
    "Ebook",
    "MarketingContact",
    "MemberResource",
    "MembershipPlan",
    "Order",
    "OrderItem",
    "Resource",
    "Subscription",
    "User",
    "WebhookEvent",
]
