from fastapi import APIRouter, File, UploadFile

from ..schemas import OCRResponse
from ..services.ocr import ocr_service

router = APIRouter(prefix="/api", tags=["ocr"])


@router.post("/ocr", response_model=OCRResponse)
async def extract_text_from_image(image: UploadFile = File(...)):
    """
    Extract text from an uploaded image using OCR.

    The image is processed in memory and deleted after extraction.
    """
    # Validate file type
    allowed_types = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/bmp"]
    if image.content_type not in allowed_types:
        return OCRResponse(
            success=False,
            error=f"Invalid file type. Allowed: {', '.join(allowed_types)}",
        )

    try:
        # Read image data
        image_data = await image.read()

        # Extract text
        text = ocr_service.extract_text(image_data)

        if not text.strip():
            return OCRResponse(success=False, error="No text found in image")

        # Parse into recipe structure
        try:
            recipe = ocr_service.parse_recipe_from_text(text)
            return OCRResponse(success=True, text=text, recipe=recipe)
        except Exception:
            # Return raw text even if parsing fails
            return OCRResponse(success=True, text=text, recipe=None)

    except Exception as e:
        return OCRResponse(success=False, error=f"OCR failed: {str(e)}")
    finally:
        # Ensure file handle is closed (image deleted from memory)
        await image.close()
