"""
GeoSafe AI - Hazard Analysis Service
Loads district terrain grid, aggregates district hazard statistics,
and retrieves individual zone details with explainable AI interpretations.
"""

from typing import Dict, Any, List, Optional
import json
from pathlib import Path
from ai.predict import HazardPredictor

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DEMO_DIR = BASE_DIR / "data" / "demo"
PROCESSED_DIR = BASE_DIR / "data" / "processed"


class HazardService:
    def __init__(self, data_mode: str = "demo"):
        self.data_mode = data_mode
        self.predictor = HazardPredictor()
        self._zones_cache = None
        self._boundary_cache = None

    def get_data_dir(self) -> Path:
        if self.data_mode == "real" and (PROCESSED_DIR / "zones.geojson").exists():
            return PROCESSED_DIR
        return DEMO_DIR

    def get_zones_geojson(self) -> Dict[str, Any]:
        """Returns GeoJSON FeatureCollection of all district terrain grid cells."""
        if self._zones_cache is None:
            data_file = self.get_data_dir() / "zones.geojson"
            if not data_file.exists():
                raise FileNotFoundError(f"Zones GeoJSON not found at {data_file}")
            with open(data_file, "r", encoding="utf-8") as f:
                self._zones_cache = json.load(f)
        return self._zones_cache

    def get_district_boundary(self) -> Dict[str, Any]:
        """Returns GeoJSON boundary of Dehradun district."""
        if self._boundary_cache is None:
            boundary_file = self.get_data_dir() / "district_boundary.geojson"
            if not boundary_file.exists():
                raise FileNotFoundError(f"District boundary not found at {boundary_file}")
            with open(boundary_file, "r", encoding="utf-8") as f:
                self._boundary_cache = json.load(f)
        return self._boundary_cache

    def get_district_statistics(self) -> Dict[str, Any]:
        """Calculates aggregated district-wide hazard and demographic indicators."""
        zones_data = self.get_zones_geojson()
        features = zones_data.get("features", [])

        total_cells = len(features)
        high_cells = 0
        mod_cells = 0
        low_cells = 0
        unknown_cells = 0

        total_pop = 0
        high_pop = 0
        mod_pop = 0
        low_pop = 0

        for f in features:
            props = f.get("properties", {})
            hazard = props.get("hazard_label", "Unknown")
            pop = int(props.get("population", 0))

            total_pop += pop
            if hazard == "High":
                high_cells += 1
                high_pop += pop
            elif hazard == "Moderate":
                mod_cells += 1
                mod_pop += pop
            elif hazard == "Low":
                low_cells += 1
                low_pop += pop
            else:
                unknown_cells += 1

        return {
            "district": "Dehradun",
            "state": "Uttarakhand",
            "primary_hazard": "Landslides",
            "data_mode": self.data_mode,
            "total_cells": total_cells,
            "hazard_cells_breakdown": {
                "high_susceptibility_red": high_cells,
                "moderate_susceptibility_orange": mod_cells,
                "low_susceptibility_green": low_cells,
                "unknown_grey": unknown_cells
            },
            "population_exposure": {
                "total_estimated_population": total_pop,
                "high_susceptibility_vulnerable_pop": high_pop,
                "moderate_susceptibility_pop": mod_pop,
                "low_susceptibility_pop": low_pop
            },
            "red_zone_percentage": round((high_cells / total_cells * 100.0), 1) if total_cells > 0 else 0.0,
            "vulnerable_population_percentage": round((high_pop / total_pop * 100.0), 1) if total_pop > 0 else 0.0
        }

    def get_zone_by_id(self, zone_id: str) -> Optional[Dict[str, Any]]:
        """Retrieves a single zone with dynamic ML prediction and terrain explainability."""
        zones_data = self.get_zones_geojson()
        for f in zones_data.get("features", []):
            if f.get("properties", {}).get("zone_id") == zone_id:
                props = dict(f.get("properties", {}))
                geometry = f.get("geometry")

                # Get model explanation
                try:
                    pred_res = self.predictor.predict_zone(props)
                    props["ml_prediction"] = pred_res
                except Exception as e:
                    props["ml_prediction"] = {"error": str(e)}

                return {
                    "zone_id": zone_id,
                    "geometry": geometry,
                    "properties": props
                }
        return None
