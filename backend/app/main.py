from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from app.core.config import settings
from app.core.database import init_db
from app.core.logger import logger
from app.middleware.rate_limit import RateLimitMiddleware
from app.middleware.request_id import RequestIDMiddleware
from app.api import auth, chat, query, upload, dashboard, analytics

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting AI SQL Analyst API...")
    await init_db()
    yield
    logger.info("Shutting down.")

app = FastAPI(title="AI SQL Data Analyst", version="1.0.0",
              docs_url="/api/docs", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.ALLOWED_ORIGINS,
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(RequestIDMiddleware)
app.include_router(auth.router,      prefix="/api/auth",      tags=["Auth"])
app.include_router(chat.router,      prefix="/api/chat",      tags=["Chat"])
app.include_router(query.router,     prefix="/api/query",     tags=["Query"])
app.include_router(upload.router,    prefix="/api/upload",    tags=["Upload"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["Dashboard"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}
