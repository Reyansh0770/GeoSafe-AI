"""
GeoSafe AI - Configuration Settings
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

APP_ENV = os.getenv("APP_ENV", "development")
DATA_MODE = os.getenv("DATA_MODE", "demo")  # 'demo' or 'real'
DEFAULT_DISTRICT = os.getenv("DEFAULT_DISTRICT", "Dehradun")
DEFAULT_STATE = os.getenv("DEFAULT_STATE", "Uttarakhand")

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

DATA_DIR = BASE_DIR / "data" / DATA_MODE
MODELS_DIR = BASE_DIR / "models"
