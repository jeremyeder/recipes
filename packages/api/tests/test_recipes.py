class TestRecipesCRUD:
    """Tests for recipe CRUD operations."""

    def test_create_recipe(self, client, sample_recipe):
        """Test creating a new recipe."""
        response = client.post("/api/recipes", json=sample_recipe)
        assert response.status_code == 200

        data = response.json()
        assert data["title"] == sample_recipe["title"]
        assert data["description"] == sample_recipe["description"]
        assert data["ingredients"] == sample_recipe["ingredients"]
        assert data["instructions"] == sample_recipe["instructions"]
        assert "id" in data
        assert "created_at" in data

    def test_get_recipes_empty(self, client):
        """Test getting recipes when database is empty."""
        response = client.get("/api/recipes")
        assert response.status_code == 200
        assert response.json() == []

    def test_get_recipes(self, client, sample_recipe):
        """Test getting all recipes."""
        # Create a recipe first
        client.post("/api/recipes", json=sample_recipe)

        response = client.get("/api/recipes")
        assert response.status_code == 200

        data = response.json()
        assert len(data) == 1
        assert data[0]["title"] == sample_recipe["title"]

    def test_get_recipe_by_id(self, client, sample_recipe):
        """Test getting a single recipe by ID."""
        # Create a recipe first
        create_response = client.post("/api/recipes", json=sample_recipe)
        recipe_id = create_response.json()["id"]

        response = client.get(f"/api/recipes/{recipe_id}")
        assert response.status_code == 200

        data = response.json()
        assert data["id"] == recipe_id
        assert data["title"] == sample_recipe["title"]

    def test_get_recipe_not_found(self, client):
        """Test getting a non-existent recipe."""
        response = client.get("/api/recipes/9999")
        assert response.status_code == 404

    def test_update_recipe(self, client, sample_recipe):
        """Test updating a recipe."""
        # Create a recipe first
        create_response = client.post("/api/recipes", json=sample_recipe)
        recipe_id = create_response.json()["id"]

        # Update it
        update_data = {"title": "Updated Title", "servings": "6 servings"}
        response = client.put(f"/api/recipes/{recipe_id}", json=update_data)
        assert response.status_code == 200

        data = response.json()
        assert data["title"] == "Updated Title"
        assert data["servings"] == "6 servings"
        # Original fields should be preserved
        assert data["description"] == sample_recipe["description"]

    def test_delete_recipe(self, client, sample_recipe):
        """Test deleting a recipe."""
        # Create a recipe first
        create_response = client.post("/api/recipes", json=sample_recipe)
        recipe_id = create_response.json()["id"]

        # Delete it
        response = client.delete(f"/api/recipes/{recipe_id}")
        assert response.status_code == 200

        # Verify it's gone
        get_response = client.get(f"/api/recipes/{recipe_id}")
        assert get_response.status_code == 404

    def test_search_recipes(self, client, sample_recipe):
        """Test searching recipes."""
        # Create recipes
        client.post("/api/recipes", json=sample_recipe)
        client.post("/api/recipes", json={**sample_recipe, "title": "Chocolate Cake"})

        # Search by title
        response = client.get("/api/recipes?search=chocolate")
        assert response.status_code == 200

        data = response.json()
        assert len(data) == 1
        assert data[0]["title"] == "Chocolate Cake"


class TestHealthCheck:
    """Tests for health check endpoint."""

    def test_health_check(self, client):
        """Test health check endpoint."""
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "healthy"

    def test_root_endpoint(self, client):
        """Test root endpoint."""
        response = client.get("/")
        assert response.status_code == 200
        assert "Recipe Converter API" in response.json()["service"]
