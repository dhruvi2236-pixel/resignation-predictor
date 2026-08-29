# Backend

This folder contains the FastAPI backend for the HR analytics POC.

## Run locally
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## API docs
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
