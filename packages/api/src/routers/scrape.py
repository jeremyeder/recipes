from fastapi import APIRouter

from ..schemas import ScrapeRequest, ScrapeResponse, TextParseRequest
from ..services.scraper import scraper_service

router = APIRouter(prefix="/api", tags=["scrape"])


@router.post("/scrape", response_model=ScrapeResponse)
async def scrape_recipe(request: ScrapeRequest):
    """Scrape a recipe from a URL."""
    try:
        recipe = await scraper_service.scrape_url(str(request.url))
        return ScrapeResponse(success=True, recipe=recipe)
    except Exception as e:
        return ScrapeResponse(success=False, error=str(e))


@router.post("/parse", response_model=ScrapeResponse)
async def parse_text(request: TextParseRequest):
    """Parse raw text into a recipe structure."""
    try:
        recipe = scraper_service.parse_raw_text(request.raw_text)
        return ScrapeResponse(success=True, recipe=recipe)
    except Exception as e:
        return ScrapeResponse(success=False, error=str(e))
