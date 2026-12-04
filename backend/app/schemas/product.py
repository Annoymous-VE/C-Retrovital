"""E-book & modular product catalogue schemas."""

from datetime import datetime
from pydantic import BaseModel, Field


class EbookOut(BaseModel):
    id: int
    title: str
    slug: str
    short_description: str
    description: str
    price_pence: int
    currency: str
    cover_image: str
    topic: str
    is_published: bool
    is_early_access: bool
    public_release_at: datetime | None
    product_type: str
    sku: str | None
    stock_quantity: int | None
    requires_shipping: bool
    impact_allocation_type: str
    funded_units_per_sale: int
    created_at: datetime

    model_config = {"from_attributes": True}


class EbookCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=200)
    short_description: str = Field(min_length=2, max_length=400)
    description: str
    price_pence: int = Field(default=199, ge=1)
    currency: str = Field(default="GBP", min_length=3, max_length=3)
    cover_image: str = ""
    file_key: str = "ebooks/calm-mind-workbook.txt"
    topic: str = "Mental Health"
    is_published: bool = True
    is_early_access: bool = False
    public_release_at: datetime | None = None
    product_type: str = Field(default="digital", pattern="^(digital|physical)$")
    sku: str | None = Field(default=None, max_length=80)
    stock_quantity: int | None = Field(default=None, ge=0)
    requires_shipping: bool = False
    impact_allocation_type: str = Field(default="none", pattern="^(none|buy_one_fund_one)$")
    funded_units_per_sale: int = Field(default=0, ge=0)


class EbookUpdate(BaseModel):
    title: str | None = None
    short_description: str | None = None
    description: str | None = None
    topic: str | None = None
    is_published: bool | None = None
    is_early_access: bool | None = None
    public_release_at: datetime | None = None
    stock_quantity: int | None = Field(default=None, ge=0)
