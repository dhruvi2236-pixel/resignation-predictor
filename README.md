# Human Resource Analytics POC

## Goal
Build a simple but modern HR analytics application that can analyze employee data, visualize workforce trends, and provide a dashboard-style interface for future business intelligence features.

## Architecture
The project is now organized into a clean full-stack structure:

- `backend/` – Python API, data processing, and analytics logic
- `frontend/` – Next.js + Tailwind UI
- `env/` – environment folder for local virtual environments and config
- root folder – startup and project-level setup only

## Backend structure
- `backend/app/api/` – API routes
- `backend/app/services/` – business logic and analytics services
- `backend/app/core/` – app configuration and shared settings
- `backend/app/models/` – data models
- `backend/app/schemas/` – request/response schemas
- `backend/app/utils/` – helper utilities
- `backend/app/modules/` – original analytics modules
- `backend/data/` – dataset files
- `backend/requirements.txt` – Python dependencies

## Frontend structure
- `frontend/app/` – main Next.js app pages
- `frontend/components/` – reusable UI components
- `frontend/lib/` – service helpers and utilities
- `frontend/package.json` – frontend dependencies and scripts

## Expected output
This POC is expected to provide:
- a working FastAPI backend
- a functional Next.js dashboard UI
- simple employee analytics endpoints
- a clean project setup ready for expansion

## Improvement roadmap
- connect the frontend to the backend API
- add real HR charts and KPI cards
- add dataset processing and reporting endpoints
- add authentication and role-based access
- add database storage and API validation
- add tests and deployment setup

## Short summary
This is a clean full-stack HR analytics POC built with FastAPI on the backend and Next.js + Tailwind on the frontend, structured to be easy to extend into a real product.
