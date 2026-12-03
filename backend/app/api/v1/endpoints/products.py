"""E-book store endpoints."""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.customer import User
from app.models.product import Ebook
from app.schemas.product import EbookOut
from app.services.download_service import resolve_storage_file, user_can_download_ebook

router = APIRouter(prefix="/ebooks", tags=["ebooks"])


@router.get("", response_model=list[EbookOut])
def list_ebooks(db: Session = Depends(get_db)) -> list[Ebook]:
    """List all published e-books."""
    return list(
        db.scalars(
            select(Ebook).where(Ebook.is_published.is_(True)).order_by(Ebook.created_at.desc())
        )
    )


@router.get("/{slug}", response_model=EbookOut)
def get_ebook(slug: str, db: Session = Depends(get_db)) -> Ebook:
    """Get a single published e-book by slug."""
    ebook = db.scalar(select(Ebook).where(Ebook.slug == slug, Ebook.is_published.is_(True)))
    if not ebook:
        raise HTTPException(status_code=404, detail="E-book not found.")
    return ebook


@router.get("/{ebook_id}/download")
def download_ebook(
    ebook_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> FileResponse:
    """Download an e-book if the user purchased it or has active early-access membership."""
    ebook = db.scalar(select(Ebook).where(Ebook.id == ebook_id))
    if not ebook:
        raise HTTPException(status_code=404, detail="E-book not found.")

    if not user_can_download_ebook(db, current_user.id, ebook):
        raise HTTPException(
            status_code=403,
            detail="Purchase or active membership required to download this e-book.",
        )

    file_path = resolve_storage_file(ebook.file_key)
    if not file_path:
        raise HTTPException(status_code=404, detail="E-book file is missing on server.")

    return FileResponse(path=file_path, filename=f"{ebook.slug}{file_path.suffix}")
