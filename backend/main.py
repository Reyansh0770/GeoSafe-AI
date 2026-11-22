"""
GeoSafe AI - Main FastAPI Application
Entry point for REST API server.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
import logging

from backend.config import CORS_ORIGINS, DATA_MODE, BASE_DIR
from backend.routes.dashboard import router as dashboard_router
from backend.routes.hazard import router as hazard_router
from backend.routes.safe_zones import router as safe_zones_router
from backend.routes.relocation import router as relocation_router
from backend.routes.metrics import router as metrics_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("geosafe_api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("====================================================")
    logger.info(" GeoSafe AI Decision-Support Server Initialized")
    logger.info(f" Mode: {DATA_MODE.upper()} | District: Dehradun, Uttarakhand")
    logger.info(" Interactive API Docs: http://localhost:8000/docs")
    logger.info("====================================================")
    yield


app = FastAPI(
    title="GeoSafe AI REST API",
    description="Intelligent Hazard-Based Red Zones, Carrying Capacity Assessment, and Relocation Planning (SIH26191)",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure Cross-Origin Resource Sharing (CORS) for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if "*" in CORS_ORIGINS else CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register route modules
app.include_router(dashboard_router)
app.include_router(hazard_router)
app.include_router(safe_zones_router)
app.include_router(relocation_router)
app.include_router(metrics_router)


@app.get("/")
def root():
    return {
        "project": "GeoSafe AI",
        "description": "Hazard Red-Zone Identification and Relocation Planning (PS: SIH26191)",
        "docs": "/docs",
        "health": "/api/health"
    }


if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
