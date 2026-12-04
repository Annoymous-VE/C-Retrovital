"""Awareness Hub article and category schemas."""

from datetime import datetime
from pydantic import BaseModel, Field


class ArticleCategoryOut(BaseModel):
    id: int
    name: str
    slug: str

    model_config = {"from_attributes": True}


class ArticleOut(BaseModel):
    id: int
    title: str
    slug: str
    summary: str
    body: str
    author_name: str
    author_user_id: int | None = None
    cover_image: str
    category_id: int
    category: ArticleCategoryOut
    is_published: bool
    is_featured: bool
    moderation_status: str = "published"
    published_at: datetime

    model_config = {"from_attributes": True}


class ArticleCreate(BaseModel):
    title: str = Field(min_length=2, max_length=250)
    slug: str = Field(min_length=2, max_length=250)
    summary: str = Field(min_length=2, max_length=500)
    body: str
    author_name: str = "Retrovital Editorial"
    cover_image: str = ""
    category_id: int
    is_published: bool = True
    is_featured: bool = False


class ArticleUserCreate(BaseModel):
    """Schema for authenticated community members publishing a blog story."""

    title: str = Field(min_length=4, max_length=250)
    summary: str = Field(min_length=10, max_length=500)
    body: str = Field(min_length=20)
    category_id: int
    cover_image: str = ""


class ArticleUpdate(BaseModel):
    title: str | None = None
    summary: str | None = None
    body: str | None = None
    category_id: int | None = None
    is_published: bool | None = None
    is_featured: bool | None = None
    moderation_status: str | None = None
