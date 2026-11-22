"""
GeoSafe AI - Model Metrics and Dataset Provenance API Routes
"""

from fastapi import APIRouter, HTTPException
import json
from pathlib import Path
from backend.config import BASE_DIR, DATA_MODE

router = APIRouter(prefix="/api", tags=["Model & Datasets"])


@router.get("/metrics")
def get_model_metrics():
    """Returns actual machine learning evaluation results, F1 scores, and feature importances."""
    metrics_path = BASE_DIR / "models" / "model_metrics.json"
    if not metrics_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Model metrics not found. Train model using python ai/train_model.py first."
        )
    with open(metrics_path, "r", encoding="utf-8") as f:
        metrics = json.load(f)
    metrics["data_mode"] = DATA_MODE
    return metrics


@router.get("/datasets")
def get_datasets_metadata():
    """Returns dataset provenance, licenses, official URLs, and spatial resolution manifest."""
    manifest_path = BASE_DIR / "data" / "sources.json"
    if not manifest_path.exists():
        raise HTTPException(status_code=404, detail="Dataset manifest sources.json not found.")
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    manifest["active_data_mode"] = DATA_MODE
    return manifest
