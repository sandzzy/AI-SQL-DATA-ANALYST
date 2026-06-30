.PHONY: help up down build logs shell-backend shell-frontend migrate test lint clean

help:
	@echo ""
	@echo "  AI SQL Analyst — Developer Commands"
	@echo "  ──────────────────────────────────"
	@echo "  make up           Start all services (docker compose)"
	@echo "  make down         Stop all services"
	@echo "  make build        Rebuild docker images"
	@echo "  make logs         Tail all logs"
	@echo "  make migrate      Run Alembic migrations"
	@echo "  make test         Run backend tests"
	@echo "  make lint         Lint frontend"
	@echo "  make clean        Remove volumes and containers"
	@echo ""

up:
	docker compose up -d
	@echo "✅  Services running. Frontend: http://localhost:3000  API docs: http://localhost:8000/api/docs"

down:
	docker compose down

build:
	docker compose build --no-cache

logs:
	docker compose logs -f

logs-backend:
	docker compose logs -f backend

shell-backend:
	docker compose exec backend bash

shell-frontend:
	docker compose exec frontend sh

migrate:
	docker compose exec backend alembic upgrade head

migrate-new:
	docker compose exec backend alembic revision --autogenerate -m "$(MSG)"

test:
	cd backend && python -m pytest ../../tests/backend -v

test-local:
	python -m pytest tests/backend -v

lint:
	cd frontend && npm run lint

format-backend:
	cd backend && black app/

install-local-backend:
	cd backend && python -m venv .venv && .venv/bin/pip install -r requirements.txt
	@echo "✅  Backend venv ready. Activate with: source backend/.venv/bin/activate"

install-local-frontend:
	cd frontend && npm install
	@echo "✅  Frontend deps ready. Run with: npm run dev"

dev-backend:
	cd backend && .venv/bin/uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-frontend:
	cd frontend && npm run dev

clean:
	docker compose down -v --remove-orphans
	@echo "🗑️  Volumes and containers removed"
