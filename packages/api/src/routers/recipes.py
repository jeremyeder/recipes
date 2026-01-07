import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Recipe
from ..schemas import RecipeCreate, RecipeResponse, RecipeUpdate

router = APIRouter(prefix="/api/recipes", tags=["recipes"])


def recipe_to_response(recipe: Recipe) -> RecipeResponse:
    """Convert database model to response schema."""
    return RecipeResponse(
        id=recipe.id,
        title=recipe.title,
        description=recipe.description,
        source_url=recipe.source_url,
        servings=recipe.servings,
        prep_time=recipe.prep_time,
        cook_time=recipe.cook_time,
        total_time=recipe.total_time,
        ingredients=json.loads(recipe.ingredients) if recipe.ingredients else [],
        instructions=json.loads(recipe.instructions) if recipe.instructions else [],
        notes=recipe.notes,
        tags=json.loads(recipe.tags) if recipe.tags else None,
        image_url=recipe.image_url,
        raw_text=recipe.raw_text,
        created_at=recipe.created_at,
        updated_at=recipe.updated_at,
    )


@router.get("", response_model=list[RecipeResponse])
def list_recipes(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """List all recipes with optional search and pagination."""
    query = db.query(Recipe)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Recipe.title.ilike(search_term))
            | (Recipe.description.ilike(search_term))
            | (Recipe.ingredients.ilike(search_term))
        )

    query = query.order_by(Recipe.updated_at.desc())
    recipes = query.offset(skip).limit(limit).all()
    return [recipe_to_response(r) for r in recipes]


@router.get("/{recipe_id}", response_model=RecipeResponse)
def get_recipe(recipe_id: int, db: Session = Depends(get_db)):
    """Get a single recipe by ID."""
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")
    return recipe_to_response(recipe)


@router.post("", response_model=RecipeResponse)
def create_recipe(recipe_data: RecipeCreate, db: Session = Depends(get_db)):
    """Create a new recipe."""
    recipe = Recipe(
        title=recipe_data.title,
        description=recipe_data.description,
        source_url=recipe_data.source_url,
        servings=recipe_data.servings,
        prep_time=recipe_data.prep_time,
        cook_time=recipe_data.cook_time,
        total_time=recipe_data.total_time,
        ingredients=json.dumps(recipe_data.ingredients),
        instructions=json.dumps(recipe_data.instructions),
        notes=recipe_data.notes,
        tags=json.dumps(recipe_data.tags) if recipe_data.tags else None,
        image_url=recipe_data.image_url,
        raw_text=recipe_data.raw_text,
    )
    db.add(recipe)
    db.commit()
    db.refresh(recipe)
    return recipe_to_response(recipe)


@router.put("/{recipe_id}", response_model=RecipeResponse)
def update_recipe(
    recipe_id: int, recipe_data: RecipeUpdate, db: Session = Depends(get_db)
):
    """Update an existing recipe."""
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")

    update_data = recipe_data.model_dump(exclude_unset=True)

    # Handle JSON fields
    if "ingredients" in update_data:
        update_data["ingredients"] = json.dumps(update_data["ingredients"])
    if "instructions" in update_data:
        update_data["instructions"] = json.dumps(update_data["instructions"])
    if "tags" in update_data:
        update_data["tags"] = (
            json.dumps(update_data["tags"]) if update_data["tags"] else None
        )

    for key, value in update_data.items():
        setattr(recipe, key, value)

    db.commit()
    db.refresh(recipe)
    return recipe_to_response(recipe)


@router.delete("/{recipe_id}")
def delete_recipe(recipe_id: int, db: Session = Depends(get_db)):
    """Delete a recipe."""
    recipe = db.query(Recipe).filter(Recipe.id == recipe_id).first()
    if not recipe:
        raise HTTPException(status_code=404, detail="Recipe not found")

    db.delete(recipe)
    db.commit()
    return {"success": True, "message": "Recipe deleted"}
