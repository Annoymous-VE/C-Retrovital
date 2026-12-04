"""Checkout, cart validation, attribution, and order schemas."""

from datetime import datetime
from pydantic import BaseModel, EmailStr, Field


class CartItemIn(BaseModel):
    item_type: str = Field(pattern="^(ebook|membership)$")
    ebook_id: int | None = None
    quantity: int = Field(default=1, ge=1, le=20)


class AttributionIn(BaseModel):
    utm_source: str | None = Field(default=None, max_length=150)
    utm_medium: str | None = Field(default=None, max_length=150)
    utm_campaign: str | None = Field(default=None, max_length=150)
    utm_term: str | None = Field(default=None, max_length=150)
    utm_content: str | None = Field(default=None, max_length=150)
    affiliate_code: str | None = Field(default=None, max_length=100)


class CheckoutSessionRequest(BaseModel):
    items: list[CartItemIn] = Field(min_length=1)
    customer_name: str = Field(min_length=1, max_length=200)
    customer_email: EmailStr
    segment: str = Field(default="supporter", pattern="^(student|educator|supporter|other)$")
    postcode: str | None = Field(default=None, max_length=20)
    marketing_consent: bool = False
    consent_version: str = "demo-v1"
    payment_provider: str = Field(default="stripe", pattern="^(stripe|paypal)$")
    attribution: AttributionIn | None = None


class CheckoutSessionResponse(BaseModel):
    order_id: int
    checkout_url: str
    session_id: str
    payment_provider: str
    total_pence: int
    currency: str
    impact_message: str


class OrderItemOut(BaseModel):
    id: int
    item_type: str
    ebook_id: int | None
    title: str
    unit_price_pence: int
    quantity: int
    funded_units: int

    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    status: str
    payment_provider: str
    total_pence: int
    currency: str
    customer_name: str
    customer_email: str
    segment: str
    postcode: str | None
    marketing_consent: bool
    utm_source: str | None
    utm_medium: str | None
    utm_campaign: str | None
    affiliate_code: str | None
    created_at: datetime
    paid_at: datetime | None
    items: list[OrderItemOut] = []

    model_config = {"from_attributes": True}
