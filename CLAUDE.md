# Recipe Converter

A self-hosted web app that converts recipe URLs, pasted text, or uploaded images into a personal recipe card format.

## Project Structure

```
recipes/
├── packages/
│   ├── web/          # Expo Web frontend
│   └── api/          # FastAPI backend
├── docker/           # Docker deployment config
└── .claude/skills/   # Recipe format skill
```

## Development

### Backend (FastAPI)

```bash
cd packages/api
uv venv
source .venv/bin/activate
uv pip install -r requirements.txt
uvicorn src.main:app --reload
```

### Frontend (Expo Web)

```bash
cd packages/web
pnpm install
pnpm expo start --web
```

### Full Stack (Docker)

```bash
cd docker
docker-compose up --build
```

## Linting

### Python (API)
```bash
cd packages/api
black src/ tests/
isort src/ tests/
flake8 src/ tests/ --ignore=E501,E203,W503
pytest
```

### TypeScript (Web)
```bash
cd packages/web
pnpm lint
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/recipes` | List all recipes |
| GET | `/api/recipes/{id}` | Get single recipe |
| POST | `/api/recipes` | Create recipe |
| PUT | `/api/recipes/{id}` | Update recipe |
| DELETE | `/api/recipes/{id}` | Delete recipe |
| POST | `/api/scrape` | Scrape recipe from URL |
| POST | `/api/ocr` | Extract text from image |
| GET | `/api/recipes/{id}/pdf` | Download PDF |

## Architecture Notes

- **Database**: SQLite stored at `data/recipes.db`
- **OCR**: Uses Tesseract for image text extraction
- **PDF**: Uses WeasyPrint for landscape recipe cards
- **Scraping**: Uses recipe-scrapers library (100+ sites) with trafilatura fallback
