"""Product / E-book catalogue database model (engineered for future physical inventory)."""

from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Ebook(Base):
    """Digital e-book (£1.99 GBP) with modular columns for future physical 'Buy One, Fund One' SKUs."""

    __tablename__ = "ebooks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    slug: Mapped[str] = mapped_column(String(200), unique=True, index=True, nullable=False)
    short_description: Mapped[str] = mapped_column(String(400), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    price_pence: Mapped[int] = mapped_column(Integer, default=199, nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="GBP", nullable=False)
    cover_image: Mapped[str] = mapped_column(String(500), default="", nullable=False)
    file_key: Mapped[str] = mapped_column(String(500), nullable=False)
    topic: Mapped[str] = mapped_column(String(100), default="Mental Health", nullable=False)
    is_published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_early_access: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    public_release_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Modular fields reserved for future physical "Buy One, Fund One" inventory
    product_type: Mapped[str] = mapped_column(String(30), default="digital", nullable=False)
    sku: Mapped[str | None] = mapped_column(String(80), unique=True, nullable=True)
    stock_quantity: Mapped[int | None] = mapped_column(Integer, nullable=True)
    requires_shipping: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    impact_allocation_type: Mapped[str] = mapped_column(String(50), default="none", nullable=False)
    funded_units_per_sale: Mapped[int] = mapped_column(Integer, default=0, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
