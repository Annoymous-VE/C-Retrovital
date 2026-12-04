"""Awareness Hub article and category endpoints."""

import re

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.models.article import Article, ArticleCategory
from app.models.customer import User
from app.schemas.article import ArticleCategoryOut, ArticleOut, ArticleUserCreate

router = APIRouter(prefix="/articles", tags=["articles"])


def _generate_unique_slug(db: Session, title: str) -> str:
    """Create a URL-safe unique slug from a post title."""
    base = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "community-story"
    candidate = base[:220]
    suffix = 2
    while db.scalar(select(Article.id).where(Article.slug == candidate)) is not None:
        candidate = f"{base[:210]}-{suffix}"
        suffix += 1
    return candidate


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


@router.post("", response_model=ArticleOut, status_code=status.HTTP_201_CREATED)
def create_user_article(
    payload: ArticleUserCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Article:
    """Allow an authenticated community member to post a blog story in Awareness Hub."""
    category = db.scalar(select(ArticleCategory).where(ArticleCategory.id == payload.category_id))
    if not category:
        raise HTTPException(status_code=404, detail="Article category not found.")

    settings = get_settings()
    requires_approval = settings.user_posts_require_approval
    slug = _generate_unique_slug(db, payload.title)

    article = Article(
        title=payload.title.strip(),
        slug=slug,
        summary=payload.summary.strip(),
        body=payload.body.strip(),
        author_name=current_user.full_name,
        author_user_id=current_user.id,
        cover_image=payload.cover_image.strip(),
        category_id=category.id,
        is_published=not requires_approval,
        is_featured=False,
        moderation_status="pending" if requires_approval else "published",
    )
    db.add(article)
    db.commit()
    return db.scalar(
        select(Article).options(joinedload(Article.category)).where(Article.id == article.id)
    )


@router.delete("/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user_article(
    article_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    """Allow the post author or an admin to delete a blog post."""
    article = db.scalar(select(Article).where(Article.id == article_id))
    if not article:
        raise HTTPException(status_code=404, detail="Article not found.")
    if article.author_user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own blog posts.",
        )
    db.delete(article)
    db.commit()
