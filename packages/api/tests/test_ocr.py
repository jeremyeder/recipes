import io
from unittest.mock import patch

from PIL import Image


class TestOCREndpoint:
    """Tests for the OCR endpoint."""

    def _create_test_image(self) -> bytes:
        """Create a simple test image."""
        img = Image.new("RGB", (100, 100), color="white")
        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)
        return buffer.read()

    def test_ocr_invalid_file_type(self, client):
        """Test OCR with invalid file type."""
        response = client.post(
            "/api/ocr",
            files={"image": ("test.txt", b"not an image", "text/plain")},
        )
        assert response.status_code == 200

        data = response.json()
        assert data["success"] is False
        assert "Invalid file type" in data["error"]

    @patch("src.services.ocr.ocr_service.extract_text")
    def test_ocr_success(self, mock_extract, client):
        """Test successful OCR extraction."""
        mock_extract.return_value = """
        Test Recipe
        Ingredients:
        1 cup flour
        Instructions:
        Mix well
        """

        image_data = self._create_test_image()

        response = client.post(
            "/api/ocr",
            files={"image": ("test.png", image_data, "image/png")},
        )
        assert response.status_code == 200

        data = response.json()
        assert data["success"] is True
        assert data["text"] is not None

    @patch("src.services.ocr.ocr_service.extract_text")
    def test_ocr_no_text_found(self, mock_extract, client):
        """Test OCR when no text is found."""
        mock_extract.return_value = ""

        image_data = self._create_test_image()

        response = client.post(
            "/api/ocr",
            files={"image": ("test.png", image_data, "image/png")},
        )
        assert response.status_code == 200

        data = response.json()
        assert data["success"] is False
        assert "No text found" in data["error"]
