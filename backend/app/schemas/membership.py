"""Membership plan, subscription status, and bonus resource schemas."""

from datetime import datetime
from pydantic import BaseModel, Field


class MembershipPlanOut(BaseModel):
    id: int
    name: str
    slug: str
    description: str
    price_pence: int
    currency: str
    interval: str
    is_active: bool

    model_config = {"from_attributes": True}


class SubscriptionOut(BaseModel):
    id: int
    status: str
    current_period_end: datetime | None
    plan: MembershipPlanOut | None = None

    model_config = {"from_attributes": True}


class MemberResourceOut(BaseModel):
    id: int
    title: str
    slug: str
    description: str
    category: str
    is_published: bool

    model_config = {"from_attributes": True}


class MemberResourceCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=200)
    description: str
    category: str = "Mental Health"
    file_key: str = "ebooks/member-bonus-reflection-journal.txt"
    is_published: bool = True
