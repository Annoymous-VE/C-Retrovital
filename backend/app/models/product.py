"""E-book catalogue database model."""

from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Ebook(Base):
    """Digital e-book sold by Retrovital at 199 pence (GBP)."""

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
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
