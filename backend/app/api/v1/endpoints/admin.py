"""Minimal Admin CMS endpoints protected by admin authentication."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_admin
from app.db.session import get_db
from app.models.article import Article
from app.models.customer import User
from app.models.membership import MemberResource
from app.models.order import Order
from app.models.product import Ebook
from app.models.resource import Resource
from app.schemas.article import ArticleCreate, ArticleOut, ArticleUpdate
from app.schemas.checkout import OrderOut
from app.schemas.membership import MemberResourceCreate, MemberResourceOut
from app.schemas.product import EbookCreate, EbookOut, EbookUpdate
from app.schemas.resource import ResourceCreate, ResourceOut

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/orders", response_model=list[OrderOut])
def admin_list_orders(
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> list[Order]:
    """List all orders with payment status and attribution for admin inspection."""
    return list(
        db.scalars(
            select(Order)
            .options(joinedload(Order.items))
            .order_by(Order.created_at.desc())
        ).unique()
    )


@router.post("/ebooks", response_model=EbookOut, status_code=status.HTTP_201_CREATED)
def admin_create_ebook(
    payload: EbookCreate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Ebook:
    ebook = Ebook(**payload.model_dump())
    db.add(ebook)
    db.commit()
    db.refresh(ebook)
    return ebook


@router.patch("/ebooks/{ebook_id}", response_model=EbookOut)
def admin_update_ebook(
    ebook_id: int,
    payload: EbookUpdate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Ebook:
    ebook = db.scalar(select(Ebook).where(Ebook.id == ebook_id))
    if not ebook:
        raise HTTPException(status_code=404, detail="E-book not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(ebook, field, value)
    db.commit()
    db.refresh(ebook)
    return ebook


@router.delete("/ebooks/{ebook_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_ebook(
    ebook_id: int,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> None:
    ebook = db.scalar(select(Ebook).where(Ebook.id == ebook_id))
    if not ebook:
        raise HTTPException(status_code=404, detail="E-book not found.")
    db.delete(ebook)
    db.commit()


@router.post("/articles", response_model=ArticleOut, status_code=status.HTTP_201_CREATED)
def admin_create_article(
    payload: ArticleCreate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Article:
    article = Article(**payload.model_dump())
    db.add(article)
    db.commit()
    db.refresh(article)
    return db.scalar(
        select(Article).options(joinedload(Article.category)).where(Article.id == article.id)
    )


@router.patch("/articles/{article_id}", response_model=ArticleOut)
def admin_update_article(
    article_id: int,
    payload: ArticleUpdate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Article:
    article = db.scalar(select(Article).where(Article.id == article_id))
    if not article:
        raise HTTPException(status_code=404, detail="Article not found.")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(article, field, value)
    db.commit()
    return db.scalar(
        select(Article).options(joinedload(Article.category)).where(Article.id == article.id)
    )


@router.delete("/articles/{article_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_article(
    article_id: int,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> None:
    article = db.scalar(select(Article).where(Article.id == article_id))
    if not article:
        raise HTTPException(status_code=404, detail="Article not found.")
    db.delete(article)
    db.commit()


@router.post("/resources", response_model=ResourceOut, status_code=status.HTTP_201_CREATED)
def admin_create_resource(
    payload: ResourceCreate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Resource:
    resource = Resource(**payload.model_dump())
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource


@router.delete("/resources/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_resource(
    resource_id: int,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> None:
    resource = db.scalar(select(Resource).where(Resource.id == resource_id))
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found.")
    db.delete(resource)
    db.commit()


@router.post("/member-resources", response_model=MemberResourceOut, status_code=status.HTTP_201_CREATED)
def admin_create_member_resource(
    payload: MemberResourceCreate,
    _: User = Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> MemberResource:
    resource = MemberResource(**payload.model_dump())
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource
