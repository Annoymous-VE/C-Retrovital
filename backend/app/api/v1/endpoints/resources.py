"""Public free resources endpoints (no login required)."""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.resource import Resource
from app.schemas.resource import ResourceOut
from app.services.download_service import get_public_resource_file

router = APIRouter(prefix="/resources", tags=["resources"])


@router.get("", response_model=list[ResourceOut])
def list_resources(db: Session = Depends(get_db)) -> list[Resource]:
    """List all published public free resources."""
    return list(
        db.scalars(
            select(Resource).where(Resource.is_published.is_(True)).order_by(Resource.created_at.desc())
        )
    )


@router.get("/{resource_id}/download")
def download_resource(resource_id: int, db: Session = Depends(get_db)) -> FileResponse:
    """Download a public free resource without authentication."""
    found = get_public_resource_file(db, resource_id)
    if not found:
        raise HTTPException(status_code=404, detail="Resource not found.")
    resource, path = found
    return FileResponse(path=path, filename=f"{resource.slug}{path.suffix}")
