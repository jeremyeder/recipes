import re
from typing import Optional

import httpx
from recipe_scrapers import scrape_html

from ..schemas import RecipeCreate


class RecipeScraperService:
    """Service for scraping recipes from URLs."""

    async def scrape_url(self, url: str) -> RecipeCreate:
        """
        Scrape recipe from URL.

        First tries recipe-scrapers library (handles 100+ sites).
        Falls back to generic extraction for unknown sites.
        """
        async with httpx.AsyncClient(follow_redirects=True, timeout=30.0) as client:
            response = await client.get(
                url, headers={"User-Agent": "Mozilla/5.0 (compatible; RecipeBot/1.0)"}
            )
            response.raise_for_status()
            html = response.text

        try:
            scraper = scrape_html(html, org_url=url)
            return RecipeCreate(
                title=scraper.title() or "Untitled Recipe",
                description=self._safe_call(scraper, "description"),
                source_url=url,
                servings=self._safe_call(scraper, "yields"),
                prep_time=self._format_time(self._safe_call(scraper, "prep_time")),
                cook_time=self._format_time(self._safe_call(scraper, "cook_time")),
                total_time=self._format_time(self._safe_call(scraper, "total_time")),
                ingredients=scraper.ingredients() or [],
                instructions=self._get_instructions(scraper),
                image_url=self._safe_call(scraper, "image"),
                raw_text=None,
            )
        except Exception:
            # Fallback to generic extraction
            return await self._generic_scrape(html, url)

    def _safe_call(self, scraper, method: str) -> Optional[str]:
        """Safely call a scraper method."""
        try:
            result = getattr(scraper, method, lambda: None)()
            return str(result) if result else None
        except Exception:
            return None

    def _format_time(self, time_val) -> Optional[str]:
        """Format time value to string."""
        if not time_val:
            return None
        if isinstance(time_val, int):
            hours, mins = divmod(time_val, 60)
            if hours:
                return f"{hours}h {mins}m" if mins else f"{hours}h"
            return f"{mins}m"
        return str(time_val)

    def _get_instructions(self, scraper) -> list[str]:
        """Get instructions as list."""
        try:
            instructions = scraper.instructions_list()
            if instructions:
                return instructions
        except Exception:
            pass

        try:
            instructions_text = scraper.instructions()
            if instructions_text:
                # Split by newlines or numbered steps
                steps = re.split(r"\n+|\d+\.\s*", instructions_text)
                return [s.strip() for s in steps if s.strip()]
        except Exception:
            pass

        return []

    async def _generic_scrape(self, html: str, url: str) -> RecipeCreate:
        """Generic extraction using trafilatura for unrecognized sites."""
        try:
            from trafilatura import extract

            text = extract(html)
            if text:
                return self.parse_raw_text(text, url)
        except Exception:
            pass

        raise ValueError("Could not extract recipe from URL")

    def parse_raw_text(
        self, raw_text: str, source_url: Optional[str] = None
    ) -> RecipeCreate:
        """
        Parse raw text into recipe structure.

        Uses heuristics to identify title, ingredients, and instructions.
        """
        lines = [line.strip() for line in raw_text.split("\n") if line.strip()]

        if not lines:
            raise ValueError("No text to parse")

        # First non-empty line is likely the title
        title = lines[0] if lines else "Untitled Recipe"

        # Find ingredients section
        ingredients = []
        instructions = []
        in_ingredients = False
        in_instructions = False

        ingredient_markers = [
            "ingredient",
            "you'll need",
            "you will need",
            "what you need",
        ]
        instruction_markers = [
            "instruction",
            "direction",
            "method",
            "step",
            "how to",
            "preparation",
        ]

        for i, line in enumerate(lines[1:], 1):
            lower = line.lower()

            # Check for section headers
            if any(marker in lower for marker in ingredient_markers):
                in_ingredients = True
                in_instructions = False
                continue
            elif any(marker in lower for marker in instruction_markers):
                in_ingredients = False
                in_instructions = True
                continue

            # Heuristics for ingredients vs instructions
            if in_ingredients:
                ingredients.append(line)
            elif in_instructions:
                # Remove leading numbers/bullets
                clean = re.sub(r"^[\d\.\)\-\*]+\s*", "", line)
                if clean:
                    instructions.append(clean)
            else:
                # Guess based on content
                # Ingredients often have measurements
                has_measurement = bool(
                    re.search(r"\d+\s*(cup|tbsp|tsp|oz|lb|g|kg|ml|l|inch|cm)", lower)
                )
                # Instructions often start with verbs
                starts_with_verb = bool(
                    re.match(
                        r"^(add|mix|stir|cook|bake|heat|pour|place|combine|chop|cut|slice|dice|mince|whisk|beat|fold|simmer|boil|fry|sauté|roast|grill|blend|puree|serve|garnish|let|allow|set|preheat|prepare|season|taste|adjust)",
                        lower,
                    )
                )

                if has_measurement:
                    ingredients.append(line)
                elif starts_with_verb:
                    clean = re.sub(r"^[\d\.\)\-\*]+\s*", "", line)
                    if clean:
                        instructions.append(clean)

        return RecipeCreate(
            title=title,
            source_url=source_url,
            ingredients=ingredients if ingredients else ["No ingredients found"],
            instructions=instructions if instructions else ["No instructions found"],
            raw_text=raw_text,
        )


scraper_service = RecipeScraperService()
