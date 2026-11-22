"""
GeoSafe AI - Relocation Planning & Scenario Simulation API Routes
"""

from fastapi import APIRouter, HTTPException, Response
from typing import Optional, List
import json
import csv
import io
from pathlib import Path
from backend.services.baseline import run_baseline_relocation
from backend.services.relocation import run_optimized_relocation
from backend.services.capacity import assess_all_candidates
from backend.services.evaluation import compare_relocation_methods
from backend.schemas import RelocateRequest, SimulateRequest
from backend.config import DATA_MODE, BASE_DIR

router = APIRouter(prefix="/api", tags=["Relocation & Simulation"])


def _load_data():
    data_dir = BASE_DIR / "data" / DATA_MODE
    with open(data_dir / "settlements.json", "r", encoding="utf-8") as f:
        settlements = json.load(f)
    with open(data_dir / "safe_zones.json", "r", encoding="utf-8") as f:
        safe_zones = json.load(f)
    return settlements, safe_zones


@router.post("/relocate")
def execute_relocation(req: RelocateRequest):
    """Executes either the optimized or distance-only baseline relocation algorithm."""
    settlements, raw_sites = _load_data()
    assessed_sites = assess_all_candidates(raw_sites, excluded_site_ids=req.excluded_site_ids)

    if req.algorithm.lower() == "baseline":
        return run_baseline_relocation(settlements, assessed_sites, max_distance_km=req.max_distance_km)
    else:
        return run_optimized_relocation(settlements, assessed_sites, max_distance_km=req.max_distance_km)


@router.get("/comparison")
def get_comparison(max_distance_km: float = 80.0):
    """Returns side-by-side comparative analysis of Baseline vs. Optimized relocation plans."""
    settlements, raw_sites = _load_data()
    assessed_sites = assess_all_candidates(raw_sites)
    return compare_relocation_methods(settlements, assessed_sites, max_distance_km=max_distance_km)


@router.post("/simulate")
def run_simulation(sim: SimulateRequest):
    """
    Simulates what-if scenarios by varying demand multipliers, carrying capacity assumptions,
    planning distance limits, and candidate site exclusions.
    Does NOT modify underlying datasets.
    """
    settlements, raw_sites = _load_data()

    # Adjust settlement demand without overwriting original files
    sim_settlements = []
    for s in settlements:
        copy_s = dict(s)
        orig_demand = int(s.get("relocation_demand", s.get("population", 0)))
        copy_s["relocation_demand"] = max(1, int(orig_demand * sim.demand_multiplier))
        sim_settlements.append(copy_s)

    # Adjust candidate site capacities based on modified planning norms
    assessed_sites = assess_all_candidates(
        raw_sites,
        space_norm_sqm=sim.space_norm_sqm,
        water_norm_lpcd=sim.water_norm_lpcd,
        excluded_site_ids=sim.excluded_site_ids
    )

    # Apply capacity multiplier
    for site in assessed_sites:
        if not site.get("is_excluded", False):
            site["available_capacity"] = max(0, int(site["available_capacity"] * sim.capacity_multiplier))

    # Run genuine optimization and baseline on modified scenario
    opt_res = run_optimized_relocation(sim_settlements, assessed_sites, max_distance_km=sim.max_distance_km)
    base_res = run_baseline_relocation(sim_settlements, assessed_sites, max_distance_km=sim.max_distance_km)

    return {
        "simulation_parameters": sim.model_dump(),
        "optimized_results": opt_res,
        "baseline_results": base_res,
        "differential": {
            "extra_population_served": opt_res["population_accommodated_within_capacity"] - base_res["population_accommodated_within_capacity"],
            "capacity_violations_prevented": base_res["capacity_violations_total"] - opt_res["capacity_violations_total"],
            "baseline_feasible": base_res["is_feasible"],
            "optimized_feasible": opt_res["is_feasible"]
        }
    }


@router.get("/export/assignments")
def export_assignments_csv(algorithm: str = "optimized"):
    """Exports relocation assignments as a CSV file for civil planning reports."""
    settlements, raw_sites = _load_data()
    assessed_sites = assess_all_candidates(raw_sites)

    if algorithm.lower() == "baseline":
        res = run_baseline_relocation(settlements, assessed_sites)
    else:
        res = run_optimized_relocation(settlements, assessed_sites)

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Source Settlement ID",
        "Source Settlement Name",
        "Destination Site ID",
        "Destination Safe Site",
        "Assigned Population",
        "Geodesic Distance (km)",
        "Origin Latitude",
        "Origin Longitude",
        "Destination Latitude",
        "Destination Longitude"
    ])

    for a in res.get("assignments", []):
        writer.writerow([
            a.get("settlement_id"),
            a.get("settlement_name"),
            a.get("site_id"),
            a.get("site_name"),
            a.get("assigned_population"),
            a.get("distance_km"),
            a.get("origin_lat"),
            a.get("origin_lon"),
            a.get("dest_lat"),
            a.get("dest_lon")
        ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=geosafe_{algorithm}_assignments.csv"}
    )


@router.get("/export/map")
def export_map_geojson():
    """Exports candidate safe zones and vulnerable settlements as a GeoJSON FeatureCollection."""
    settlements, raw_sites = _load_data()
    assessed_sites = assess_all_candidates(raw_sites)

    features = []
    for s in settlements:
        features.append({
            "type": "Feature",
            "properties": {
                "entity": "vulnerable_settlement",
                "id": s["settlement_id"],
                "name": s["name"],
                "population": s["population"],
                "hazard_susceptibility": s["hazard_susceptibility"]
            },
            "geometry": {
                "type": "Point",
                "coordinates": [float(s["longitude"]), float(s["latitude"])]
            }
        })

    for site in assessed_sites:
        features.append({
            "type": "Feature",
            "properties": {
                "entity": "candidate_safe_zone",
                "id": site["site_id"],
                "name": site["name"],
                "available_capacity": site["available_capacity"],
                "road_accessibility": site["road_accessibility"]
            },
            "geometry": {
                "type": "Point",
                "coordinates": [float(site["longitude"]), float(site["latitude"])]
            }
        })

    geojson_data = {
        "type": "FeatureCollection",
        "features": features
    }

    return Response(
        content=json.dumps(geojson_data, indent=2),
        media_type="application/geo+json",
        headers={"Content-Disposition": "attachment; filename=geosafe_relocation_nodes.geojson"}
    )
