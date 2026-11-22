"""
GeoSafe AI - Safe Zones & Carrying Capacity API Routes
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
import json
from pathlib import Path
from backend.services.capacity import assess_all_candidates
from backend.config import DATA_MODE, BASE_DIR

router = APIRouter(prefix="/api", tags=["Safe Zones"])


def _load_safe_zones():
    data_dir = BASE_DIR / "data" / DATA_MODE
    file_path = data_dir / "safe_zones.json"
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Safe zones data not found.")
    with open(file_path, "r", encoding="utf-8") as f:
        return json.load(f)


@router.get("/safe-zones")
def get_safe_zones(
    space_norm_sqm: float = Query(25.0, description="Shelter space planning norm"),
    water_norm_lpcd: float = Query(70.0, description="Water supply planning norm"),
    min_available_capacity: Optional[int] = Query(None, description="Filter by minimum available capacity")
):
    """Returns candidate safe zones with dynamically computed multi-resource carrying capacity."""
    raw_sites = _load_safe_zones()
    assessed = assess_all_candidates(raw_sites, space_norm_sqm=space_norm_sqm, water_norm_lpcd=water_norm_lpcd)

    if min_available_capacity is not None:
        assessed = [s for s in assessed if s["available_capacity"] >= min_available_capacity]

    return assessed


@router.get("/safe-zones/{site_id}")
def get_safe_zone_detail(site_id: str):
    """Returns detailed information and capacity breakdown for a specific candidate site."""
    raw_sites = _load_safe_zones()
    assessed = assess_all_candidates(raw_sites)
    for site in assessed:
        if site["site_id"] == site_id:
            return site
    raise HTTPException(status_code=404, detail=f"Safe zone '{site_id}' not found.")
