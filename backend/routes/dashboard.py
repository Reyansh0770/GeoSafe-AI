"""
GeoSafe AI - Dashboard API Routes
"""

from fastapi import APIRouter, HTTPException
import json
from pathlib import Path
from backend.services.hazard import HazardService
from backend.services.baseline import run_baseline_relocation
from backend.services.relocation import run_optimized_relocation
from backend.config import DATA_MODE, BASE_DIR

router = APIRouter(prefix="/api", tags=["Dashboard"])
hazard_service = HazardService(data_mode=DATA_MODE)


@router.get("/health")
def get_health():
    """Returns application health, mode, and model loading status."""
    is_model_loaded = (BASE_DIR / "models" / "random_forest_pipeline.joblib").exists()
    return {
        "status": "online",
        "service": "GeoSafe AI Disaster Decision-Support Backend",
        "version": "1.0.0",
        "data_mode": DATA_MODE,
        "district": "Dehradun",
        "state": "Uttarakhand",
        "model_loaded": is_model_loaded
    }


@router.get("/districts")
def get_districts():
    """Returns list of supported districts and active focus area."""
    return [
        {
            "id": "dehradun",
            "name": "Dehradun",
            "state": "Uttarakhand",
            "country": "India",
            "primary_hazard": "Landslides",
            "resolution_meters": 500,
            "is_active": True,
            "status": "Full Data & Model Available",
            "description": "Outer/Lesser Himalayan corridor prone to monsoon-induced landslides, debris flows, and slope failures."
        },
        {
            "id": "chamoli",
            "name": "Chamoli",
            "state": "Uttarakhand",
            "primary_hazard": "Flash Floods & Rock Avalanches",
            "resolution_meters": 500,
            "is_active": False,
            "status": "Pipeline Architecture Ready",
            "description": "High Himalayan glacial and tributary valley with severe flash flood vulnerability."
        },
        {
            "id": "shimla",
            "name": "Shimla",
            "state": "Himachal Pradesh",
            "primary_hazard": "Landslides & Subsidence",
            "resolution_meters": 500,
            "is_active": False,
            "status": "Pipeline Architecture Ready",
            "description": "Urban hill town facing structural subsidence and road cut slope instability."
        }
    ]


@router.get("/dashboard")
def get_dashboard_summary():
    """Returns aggregated summary metrics for the primary dashboard page."""
    stats = hazard_service.get_district_statistics()

    data_dir = hazard_service.get_data_dir()
    with open(data_dir / "settlements.json", "r", encoding="utf-8") as f:
        settlements = json.load(f)

    with open(data_dir / "safe_zones.json", "r", encoding="utf-8") as f:
        safe_zones = json.load(f)

    opt_res = run_optimized_relocation(settlements, safe_zones)
    base_res = run_baseline_relocation(settlements, safe_zones)

    total_avail_cap = sum(s.get("available_capacity", 0) for s in safe_zones)
    total_vuln_pop = sum(s.get("population", 0) for s in settlements)

    return {
        "district": "Dehradun",
        "state": "Uttarakhand",
        "data_mode": DATA_MODE,
        "total_cells": stats["total_cells"],
        "high_hazard_cells": stats["hazard_cells_breakdown"]["high_susceptibility_red"],
        "moderate_hazard_cells": stats["hazard_cells_breakdown"]["moderate_susceptibility_orange"],
        "low_hazard_cells": stats["hazard_cells_breakdown"]["low_susceptibility_green"],
        "total_estimated_population": stats["population_exposure"]["total_estimated_population"],
        "vulnerable_population": total_vuln_pop,
        "num_candidate_sites": len(safe_zones),
        "total_available_capacity": total_avail_cap,
        "optimized_accommodated": opt_res["population_accommodated_within_capacity"],
        "optimized_served_pct": opt_res["population_served_pct"],
        "baseline_accommodated": base_res["population_accommodated_within_capacity"],
        "baseline_served_pct": base_res["population_served_pct"],
        "overall_relocation_feasibility": opt_res["is_feasible"],
        "hazard_breakdown": stats["hazard_cells_breakdown"],
        "recent_status": "Terrain models loaded, capacity analyzed, and optimal relocation ready."
    }
