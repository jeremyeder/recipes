import json

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import HTMLResponse, Response
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Recipe
from ..services.pdf import pdf_service

router = APIRouter(prefix="/api/recipes", tags=["pdf"])


def recipe_to_dict(recipe: Recipe) -> dict:
    """Convert database model to dict for template."""
    return {
        "id": recipe.id,
        "title": recipe.title,
        "description": recipe.description,
        "source_url": recipe.source_url,
        "servings": recipe.servings,
        "prep_time": recipe.prep_time,
        "cook_time": recipe.cook_time,
        "total_time": recipe.total_time,
        "ingredients": json.loads(recipe.ingredients) if recipe.ingredients else [],
        "instructions": json.loads(recipe.instructions) if recipe.instructions else [],
        "notes": recipe.notes,
        "tags": json.loads(recipe.tags) if recipe.tags else None,
        "image_url": recipe.image_url,
    }


@router.get("/{recipe_id}/pdf")
def download_pdf(recipe_id: int, db: Session = Depends(get_db)):
    """Generate and download PDF for a recipe."""
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")

    recipe_dict = recipe_to_dict(recipe)
    pdf_bytes = pdf_service.generate_pdf(recipe_dict)

    # Sanitize filename
    filename = "".join(c for c in recipe.title if c.isalnum() or c in " -_").strip()
    filename = filename[:50] or "recipe"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}.pdf"'},
    )


@router.get("/{recipe_id}/print", response_class=HTMLResponse)
def print_preview(recipe_id: int, db: Session = Depends(get_db)):
    """Get HTML for print preview."""
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")

    recipe_dict = recipe_to_dict(recipe)
    html = pdf_service.generate_html(recipe_dict)
    return HTMLResponse(content=html)
