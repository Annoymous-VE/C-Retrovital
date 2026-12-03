"""Public free resource schemas."""

from pydantic import BaseModel, Field


class ResourceOut(BaseModel):
    id: int
    title: str
    slug: str
    description: str
    category: str
    is_published: bool

    model_config = {"from_attributes": True}


class ResourceCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=200)
    description: str
    category: str = "Mental Health"
    file_key: str = "resources/breathing-grounding-sheet.txt"
    is_published: bool = True
