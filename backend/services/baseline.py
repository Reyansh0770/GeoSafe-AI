"""
GeoSafe AI - Distance-Only Baseline Relocation Algorithm
Mandatory baseline for SIH26191 evaluation.
Assigns each vulnerable settlement to its nearest eligible candidate safe site
without considering capacity constraints, then rigorously computes capacity violations.
"""

from typing import Dict, Any, List
import time
from backend.utils.geo import haversine_distance_km


def run_baseline_relocation(
    settlements: List[Dict[str, Any]],
    candidate_sites: List[Dict[str, Any]],
    max_distance_km: float = 100.0
) -> Dict[str, Any]:
    """
    Executes the distance-only nearest-safe-zone assignment.
    Evaluates capacity violations and feasibility.
    """
    start_time = time.time()

    eligible_sites = [s for s in candidate_sites if not s.get("is_excluded", False)]
    if not eligible_sites:
        return {
            "algorithm": "Distance-Only Nearest Site Baseline",
            "is_feasible": False,
            "total_vulnerable_population": sum(s.get("relocation_demand", s.get("population", 0)) for s in settlements),
            "population_accommodated_within_capacity": 0,
            "unassigned_population": sum(s.get("relocation_demand", s.get("population", 0)) for s in settlements),
            "population_served_pct": 0.0,
            "capacity_violations_total": 0,
            "overloaded_sites_count": 0,
            "overloaded_sites": [],
            "average_distance_km": 0.0,
            "assignments": [],
            "site_utilization": [],
            "execution_time_ms": round((time.time() - start_time) * 1000.0, 2),
            "status_message": "Failed: No eligible candidate safe sites available."
        }

    total_demand = sum(s.get("relocation_demand", s.get("population", 0)) for s in settlements)
    total_capacity = sum(s.get("available_capacity", 0) for s in eligible_sites)

    # Dictionary to accumulate demand assigned to each site
    site_assigned_demand = {s["site_id"]: 0 for s in eligible_sites}
    site_map = {s["site_id"]: s for s in eligible_sites}

    assignments = []
    total_weighted_distance = 0.0
    total_assigned_population = 0

    # 1. Assign each settlement to nearest eligible candidate
    for st in settlements:
        s_id = st["settlement_id"]
        s_name = st["name"]
        demand = int(st.get("relocation_demand", st.get("population", 0)))
        s_lat = float(st["latitude"])
        s_lon = float(st["longitude"])

        nearest_site = None
        min_dist = float("inf")

        for site in eligible_sites:
            d = haversine_distance_km(s_lat, s_lon, float(site["latitude"]), float(site["longitude"]))
            if d < min_dist:
                min_dist = d
                nearest_site = site

        if nearest_site is not None:
            # Baseline assigns 100% of demand to nearest site regardless of capacity!
            site_assigned_demand[nearest_site["site_id"]] += demand
            total_weighted_distance += demand * min_dist
            total_assigned_population += demand

            assignments.append({
                "settlement_id": s_id,
                "settlement_name": s_name,
                "site_id": nearest_site["site_id"],
                "site_name": nearest_site["name"],
                "assigned_population": demand,
                "distance_km": min_dist,
                "origin_lat": s_lat,
                "origin_lon": s_lon,
                "dest_lat": float(nearest_site["latitude"]),
                "dest_lon": float(nearest_site["longitude"]),
                "is_excess": False  # will evaluate in post-check
            })

    # 2. Evaluate site overloading and capacity violations
    overloaded_sites = []
    total_violations = 0
    total_accommodated_within_capacity = 0
    site_utilization = []

    for site in eligible_sites:
        sid = site["site_id"]
        avail_cap = int(site.get("available_capacity", 0))
        assigned = site_assigned_demand[sid]

        accommodated = min(assigned, avail_cap)
        excess = max(0, assigned - avail_cap)

        total_accommodated_within_capacity += accommodated
        total_violations += excess

        util_pct = round((assigned / avail_cap * 100.0), 1) if avail_cap > 0 else (100.0 if assigned > 0 else 0.0)

        site_info = {
            "site_id": sid,
            "site_name": site["name"],
            "available_capacity": avail_cap,
            "assigned_demand": assigned,
            "accommodated_population": accommodated,
            "excess_population": excess,
            "utilization_pct": util_pct,
            "is_overloaded": excess > 0
        }
        site_utilization.append(site_info)

        if excess > 0:
            overloaded_sites.append(site_info)

    avg_distance = round(total_weighted_distance / total_demand, 2) if total_demand > 0 else 0.0
    population_served_pct = round((total_accommodated_within_capacity / total_demand * 100.0), 1) if total_demand > 0 else 0.0
    unassigned_population = total_demand - total_accommodated_within_capacity

    # Assignment feasibility is FALSE if any site is overloaded or capacity is violated!
    is_feasible = (len(overloaded_sites) == 0 and total_violations == 0)

    exec_time_ms = round((time.time() - start_time) * 1000.0, 2)

    return {
        "algorithm": "Distance-Only Nearest Site Baseline",
        "is_feasible": is_feasible,
        "total_vulnerable_population": total_demand,
        "total_available_capacity": total_capacity,
        "population_accommodated_within_capacity": total_accommodated_within_capacity,
        "population_served_pct": population_served_pct,
        "unassigned_population": unassigned_population,
        "capacity_violations_total": total_violations,
        "overloaded_sites_count": len(overloaded_sites),
        "overloaded_sites": overloaded_sites,
        "average_distance_km": avg_distance,
        "assignments": assignments,
        "site_utilization": site_utilization,
        "execution_time_ms": exec_time_ms,
        "status_message": (
            "Feasible" if is_feasible else
            f"Capacity Violated: {len(overloaded_sites)} sites overloaded by {total_violations} persons."
        )
    }
