"""
GeoSafe AI - Carrying Capacity Assessment Service
Calculates multi-resource human carrying capacity for candidate safe zones.
Considers space/housing, water availability, sanitation facilities, and existing occupancy.
"""

from typing import Dict, Any, List


def calculate_site_capacity(
    land_area_sqm: float,
    water_supply_lpd: float,
    sanitation_capacity_persons: int,
    existing_occupancy: int,
    space_norm_sqm: float = 25.0,
    water_norm_lpcd: float = 70.0
) -> Dict[str, Any]:
    """
    Computes transparent multi-resource capacity for a candidate site.
    Handles negative inputs, zero capacity, and occupancy exceeding capacity.
    """
    if land_area_sqm < 0 or water_supply_lpd < 0 or sanitation_capacity_persons < 0 or existing_occupancy < 0:
        raise ValueError("Capacity attributes and occupancy cannot be negative.")

    if space_norm_sqm <= 0 or water_norm_lpcd <= 0:
        raise ValueError("Planning norms must be strictly positive.")

    # 1. Individual Resource Capacities
    space_cap = int(land_area_sqm / space_norm_sqm)
    water_cap = int(water_supply_lpd / water_norm_lpcd)
    sanitation_cap = int(sanitation_capacity_persons)

    # 2. Total Usable Capacity is determined by the minimum bottleneck resource
    total_usable_capacity = min(space_cap, water_cap, sanitation_cap)

    # Determine which resource is the binding bottleneck
    if total_usable_capacity == space_cap:
        bottleneck = "Space / Land Area"
    elif total_usable_capacity == water_cap:
        bottleneck = "Potable Water Supply"
    else:
        bottleneck = "Sanitation / Wastewater Facilities"

    # 3. Available Net Capacity (cannot be negative)
    available_capacity = max(0, total_usable_capacity - existing_occupancy)

    utilization_pct = 0.0
    if total_usable_capacity > 0:
        utilization_pct = round((existing_occupancy / total_usable_capacity) * 100.0, 1)

    return {
        "land_area_sqm": land_area_sqm,
        "space_capacity": space_cap,
        "water_capacity": water_cap,
        "sanitation_capacity": sanitation_cap,
        "bottleneck_resource": bottleneck,
        "total_usable_capacity": total_usable_capacity,
        "existing_occupancy": existing_occupancy,
        "available_capacity": available_capacity,
        "utilization_pct": min(100.0, utilization_pct),
        "is_saturated": available_capacity == 0,
        "planning_norms": {
            "space_norm_sqm_per_person": space_norm_sqm,
            "water_norm_lpcd": water_norm_lpcd
        }
    }


def assess_all_candidates(
    candidates: List[Dict[str, Any]],
    space_norm_sqm: float = 25.0,
    water_norm_lpcd: float = 70.0,
    occupancy_multiplier: float = 1.0,
    excluded_site_ids: List[str] = None
) -> List[Dict[str, Any]]:
    """Evaluates and updates carrying capacity for a collection of candidate sites."""
    if excluded_site_ids is None:
        excluded_site_ids = []

    assessed = []
    for c in candidates:
        is_excluded = c["site_id"] in excluded_site_ids
        adj_occupancy = int(c.get("existing_occupancy", 0) * occupancy_multiplier)

        cap_info = calculate_site_capacity(
            land_area_sqm=float(c.get("land_area_sqm", 0)),
            water_supply_lpd=float(c.get("water_supply_lpd", c.get("water_capacity", 0) * water_norm_lpcd)),
            sanitation_capacity_persons=int(c.get("sanitation_capacity_persons", c.get("sanitation_capacity", 0))),
            existing_occupancy=adj_occupancy,
            space_norm_sqm=space_norm_sqm,
            water_norm_lpcd=water_norm_lpcd
        )

        item = dict(c)
        item.update(cap_info)
        item["is_excluded"] = is_excluded
        if is_excluded:
            item["available_capacity"] = 0
            item["status_note"] = "Temporarily excluded by planning policy"
        else:
            item["status_note"] = "Eligible candidate site"

        assessed.append(item)

    return assessed
