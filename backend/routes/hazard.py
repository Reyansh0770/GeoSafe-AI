"""
GeoSafe AI - Hazard Analysis & Zone Query Routes
"""

from fastapi import APIRouter, HTTPException
from typing import Optional
import json
from pathlib import Path
from backend.services.hazard import HazardService
from backend.schemas import PredictRequest
from backend.config import DATA_MODE

router = APIRouter(prefix="/api", tags=["Hazard Analysis"])
hazard_service = HazardService(data_mode=DATA_MODE)


@router.get("/zones")
def get_zones(limit: Optional[int] = None, hazard_class: Optional[str] = None):
    """Returns GeoJSON FeatureCollection of district terrain grid cells with optional class filtering."""
    geojson = hazard_service.get_zones_geojson()
    if hazard_class:
        filtered_features = [
            f for f in geojson.get("features", [])
            if f.get("properties", {}).get("hazard_label", "").lower() == hazard_class.lower()
        ]
        return {
            "type": "FeatureCollection",
            "name": geojson.get("name"),
            "features": filtered_features[:limit] if limit else filtered_features
        }

    if limit:
        return {
            "type": "FeatureCollection",
            "name": geojson.get("name"),
            "features": geojson.get("features", [])[:limit]
        }
    return geojson


@router.get("/boundary")
def get_district_boundary():
    """Returns GeoJSON boundary of Dehradun district."""
    return hazard_service.get_district_boundary()


@router.get("/zones/{zone_id}")
def get_zone_detail(zone_id: str):
    """Returns detailed zone properties, physical features, and real-time explainability."""
    zone = hazard_service.get_zone_by_id(zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail=f"Zone '{zone_id}' not found.")
    return zone


@router.get("/settlements")
def get_settlements():
    """Returns vulnerable habitations located in high hazard zones."""
    data_dir = hazard_service.get_data_dir()
    file_path = data_dir / "settlements.json"
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Settlements data not found.")
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)


@router.post("/predict")
def predict_hazard(req: PredictRequest):
    """Executes on-demand Random Forest prediction and explains physical risk drivers."""
    try:
        res = hazard_service.predictor.predict_zone(req.model_dump())
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")
