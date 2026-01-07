# Recipe Converter

A self-hosted web app that converts recipe URLs, pasted text, or uploaded images into a personal recipe card format with print and PDF export.

## Features

- **URL Import**: Paste a recipe URL from 100+ supported sites (AllRecipes, Food Network, NYT Cooking, etc.)
- **Text Import**: Paste raw recipe text and let the parser extract ingredients and instructions
- **Image Import**: Upload a photo of a recipe card - OCR extracts the text
- **Recipe Cards**: Beautiful landscape-format recipe cards optimized for printing
- **PDF Export**: Download recipes as PDF files
- **SQLite Storage**: All recipes stored locally in a SQLite database

## Tech Stack

- **Frontend**: Expo Web (React Native for web) with Zustand state management
- **Backend**: FastAPI (Python) with SQLite
- **Scraping**: recipe-scrapers library with trafilatura fallback
- **OCR**: Tesseract via pytesseract
- **PDF**: WeasyPrint with Jinja2 templates
- **Deployment**: Docker Compose with nginx reverse proxy

## Quick Start

### Option 1: Docker (Recommended)

```bash
cd docker
docker-compose up --build
```

Then open http://localhost:8080

### Option 2: Local Development

**Backend:**
```bash
cd packages/api
uv venv
source .venv/bin/activate
uv pip install -r requirements.txt
uvicorn src.main:app --reload
```

**Frontend (separate terminal):**
```bash
cd packages/web
pnpm install
pnpm expo start --web
```

Then open http://localhost:8081

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recipes` | List all recipes |
| GET | `/api/recipes/{id}` | Get single recipe |
| POST | `/api/recipes` | Create recipe |
| PUT | `/api/recipes/{id}` | Update recipe |
| DELETE | `/api/recipes/{id}` | Delete recipe |
| POST | `/api/scrape` | Scrape recipe from URL |
| POST | `/api/parse` | Parse raw text into recipe |
| POST | `/api/ocr` | Extract text from image |
| GET | `/api/recipes/{id}/pdf` | Download PDF |
| GET | `/api/recipes/{id}/print` | Print preview HTML |

## Project Structure

```
recipes/
├── packages/
│   ├── web/                  # Expo Web frontend
│   │   ├── app/              # Expo Router screens
│   │   └── src/              # Components, services, types
│   └── api/                  # FastAPI backend
│       ├── src/              # Application code
│       │   ├── routers/      # API endpoints
│       │   ├── services/     # Business logic
│       │   └── templates/    # PDF templates
│       └── tests/            # API tests
├── docker/                   # Docker deployment
│   ├── docker-compose.yml
│   └── nginx.conf
└── .claude/skills/           # Recipe format skill
```

## Development

### Running Tests

```bash
cd packages/api
source .venv/bin/activate
pytest
```

### Linting

```bash
# Python
cd packages/api
black src/ tests/
isort src/ tests/
flake8 src/ tests/ --ignore=E501,E203,W503

# TypeScript
cd packages/web
pnpm lint
```

## Configuration

Environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///./data/recipes.db` | Database connection string |
| `CORS_ORIGINS` | `http://localhost:3000,http://localhost:8080` | Allowed CORS origins |
| `EXPO_PUBLIC_API_URL` | `http://localhost:8000` | API URL for frontend |

## License

MIT
