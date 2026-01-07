import os
import tempfile

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from src.database import Base, get_db
from src.main import app


@pytest.fixture(scope="function")
def test_db():
    """Create a temporary database for testing."""
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)

    engine = create_engine(
        f"sqlite:///{path}", connect_args={"check_same_thread": False}
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    Base.metadata.create_all(bind=engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db

    yield TestingSessionLocal()

    app.dependency_overrides.clear()
    os.unlink(path)


@pytest.fixture(scope="function")
def client(test_db):
    """Create a test client."""
    return TestClient(app)


@pytest.fixture
def sample_recipe():
    """Sample recipe data for testing."""
    return {
        "title": "Test Recipe",
        "description": "A test recipe for unit tests",
        "servings": "4 servings",
        "prep_time": "10 min",
        "cook_time": "20 min",
        "ingredients": ["1 cup flour", "2 eggs", "1/2 cup sugar"],
        "instructions": [
            "Mix dry ingredients",
            "Add wet ingredients",
            "Bake at 350F for 20 minutes",
        ],
        "notes": "Test notes",
        "tags": ["test", "sample"],
    }
