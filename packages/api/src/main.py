from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import CORS_ORIGINS
from .database import init_db
from .routers import ocr, pdf, recipes, scrape


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan event handler for startup and shutdown."""
    # Startup
    init_db()
    yield
    # Shutdown (nothing to clean up)


app = FastAPI(
    title="Recipe Converter API",
    description="API for converting recipes from URLs, text, and images",
    version="0.1.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(recipes.router)
app.include_router(scrape.router)
app.include_router(ocr.router)
app.include_router(pdf.router)


@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "service": "recipes-api"}


@app.get("/")
def root():
    """Root endpoint."""
    return {
        "service": "Recipe Converter API",
        "version": "0.1.0",
        "docs": "/docs",
    }
