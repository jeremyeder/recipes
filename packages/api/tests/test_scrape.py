from unittest.mock import patch


class TestScrapeEndpoint:
    """Tests for the scrape endpoint."""

    def test_scrape_invalid_url(self, client):
        """Test scraping with invalid URL."""
        response = client.post("/api/scrape", json={"url": "not-a-url"})
        # Should return success=false with error, not 422
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is False
        assert data["error"] is not None

    @patch("src.services.scraper.scraper_service.scrape_url")
    def test_scrape_success(self, mock_scrape, client):
        """Test successful scraping."""
        from src.schemas import RecipeCreate

        mock_recipe = RecipeCreate(
            title="Mock Recipe",
            ingredients=["1 cup flour"],
            instructions=["Mix ingredients"],
            source_url="https://example.com/recipe",
        )
        mock_scrape.return_value = mock_recipe

        response = client.post(
            "/api/scrape", json={"url": "https://example.com/recipe"}
        )
        assert response.status_code == 200

        data = response.json()
        assert data["success"] is True
        assert data["recipe"]["title"] == "Mock Recipe"


class TestParseEndpoint:
    """Tests for the text parse endpoint."""

    def test_parse_text(self, client):
        """Test parsing raw text."""
        raw_text = """
        Chocolate Chip Cookies

        Ingredients:
        1 cup butter
        1 cup sugar
        2 eggs

        Instructions:
        Mix butter and sugar.
        Add eggs.
        Bake at 350F.
        """

        response = client.post("/api/parse", json={"raw_text": raw_text})
        assert response.status_code == 200

        data = response.json()
        assert data["success"] is True
        assert data["recipe"] is not None
        assert "Chocolate Chip Cookies" in data["recipe"]["title"]

    def test_parse_empty_text(self, client):
        """Test parsing empty text."""
        response = client.post("/api/parse", json={"raw_text": ""})
        assert response.status_code == 200

        data = response.json()
        assert data["success"] is False
        assert data["error"] is not None
