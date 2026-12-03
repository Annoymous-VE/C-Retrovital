"""Awareness Hub article and category endpoints."""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.db.session import get_db
from app.models.article import Article, ArticleCategory
from app.schemas.article import ArticleCategoryOut, ArticleOut

router = APIRouter(prefix="/articles", tags=["articles"])


@router.get("/categories", response_model=list[ArticleCategoryOut])
def list_categories(db: Session = Depends(get_db)) -> list[ArticleCategory]:
    """List the three Awareness Hub categories."""
    return list(db.scalars(select(ArticleCategory).order_by(ArticleCategory.id)))


@router.get("", response_model=list[ArticleOut])
def list_articles(
    category: str | None = Query(default=None, description="Filter by category slug"),
    featured: bool | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[Article]:
    """List published Awareness Hub articles with optional category filter."""
    stmt = (
        select(Article)
        .options(joinedload(Article.category))
        .where(Article.is_published.is_(True))
    )
    if category:
        stmt = stmt.join(ArticleCategory).where(ArticleCategory.slug == category)
    if featured is not None:
        stmt = stmt.where(Article.is_featured.is_(featured))

    stmt = stmt.order_by(Article.published_at.desc()).offset(offset).limit(limit)
    return list(db.scalars(stmt))


@router.get("/{slug}", response_model=ArticleOut)
def get_article(slug: str, db: Session = Depends(get_db)) -> Article:
    """Get a single published article by slug."""
    article = db.scalar(
        select(Article)
        .options(joinedload(Article.category))
        .where(Article.slug == slug, Article.is_published.is_(True))
    )
    if not article:
        raise HTTPException(status_code=404, detail="Article not found.")
    return article
