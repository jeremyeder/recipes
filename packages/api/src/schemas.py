from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class RecipeBase(BaseModel):
    """Base recipe schema."""

    title: str
    description: Optional[str] = None
    source_url: Optional[str] = None
    servings: Optional[str] = None
    prep_time: Optional[str] = None
    cook_time: Optional[str] = None
    total_time: Optional[str] = None
    ingredients: list[str]
    instructions: list[str]
    notes: Optional[str] = None
    tags: Optional[list[str]] = None
    image_url: Optional[str] = None


class RecipeCreate(RecipeBase):
    """Schema for creating a recipe."""

    raw_text: Optional[str] = None


class RecipeUpdate(BaseModel):
    """Schema for updating a recipe."""

    title: Optional[str] = None
    description: Optional[str] = None
    source_url: Optional[str] = None
    servings: Optional[str] = None
    prep_time: Optional[str] = None
    cook_time: Optional[str] = None
    total_time: Optional[str] = None
    ingredients: Optional[list[str]] = None
    instructions: Optional[list[str]] = None
    notes: Optional[str] = None
    tags: Optional[list[str]] = None
    image_url: Optional[str] = None


class RecipeResponse(RecipeBase):
    """Schema for recipe response."""

    model_config = {"from_attributes": True}

    id: int
    raw_text: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class ScrapeRequest(BaseModel):
    """Schema for scrape request."""

    url: str


class ScrapeResponse(BaseModel):
    """Schema for scrape response."""

    success: bool
    recipe: Optional[RecipeCreate] = None
    error: Optional[str] = None


class TextParseRequest(BaseModel):
    """Schema for text parse request."""

    raw_text: str


class OCRResponse(BaseModel):
    """Schema for OCR response."""

    success: bool
    text: Optional[str] = None
    recipe: Optional[RecipeCreate] = None
    error: Optional[str] = None
