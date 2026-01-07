from sqlalchemy import Column, DateTime, Integer, String, Text, func

from .database import Base


class Recipe(Base):
    """Recipe database model."""

    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    source_url = Column(String(500))
    servings = Column(String(50))
    prep_time = Column(String(50))
    cook_time = Column(String(50))
    total_time = Column(String(50))
    ingredients = Column(Text, nullable=False)  # JSON array
    instructions = Column(Text, nullable=False)  # JSON array
    notes = Column(Text)
    tags = Column(Text)  # JSON array
    image_url = Column(String(500))
    raw_text = Column(Text)  # Original parsed text
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
