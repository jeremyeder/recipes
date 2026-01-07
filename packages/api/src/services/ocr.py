import io

from PIL import Image

from ..schemas import RecipeCreate
from .scraper import scraper_service


class OCRService:
    """Service for extracting text from images using Tesseract OCR."""

    def extract_text(self, image_data: bytes) -> str:
        """
        Extract text from image using Tesseract OCR.

        Image is processed in memory, never saved to disk.
        """
        try:
            import pytesseract
        except ImportError:
            raise RuntimeError(
                "pytesseract not installed. Install with: pip install pytesseract"
            )

        image = Image.open(io.BytesIO(image_data))

        # Pre-process for better OCR results
        # Convert to grayscale
        if image.mode != "L":
            image = image.convert("L")

        # Increase contrast
        from PIL import ImageEnhance

        enhancer = ImageEnhance.Contrast(image)
        image = enhancer.enhance(1.5)

        # Extract text
        text = pytesseract.image_to_string(image)
        return text.strip()

    def parse_recipe_from_text(self, raw_text: str) -> RecipeCreate:
        """
        Parse raw OCR text into structured recipe format.

        Uses the scraper service's text parsing logic.
        """
        return scraper_service.parse_raw_text(raw_text)


ocr_service = OCRService()
