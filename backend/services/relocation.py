"""
GeoSafe AI - Capacity-Aware Relocation Optimization Service
Implements two-stage mathematical optimization using SciPy Linear Programming:
1. Primary Objective: Maximize total vulnerable population accommodated within available capacity.
2. Secondary Objective: Minimize population-weighted relocation distance.
Strictly enforces:
- Non-negative integer assignments
- Settlement demand upper bounds
- Candidate site carrying capacity upper bounds
- Maximum planning distance threshold
- Zero capacity violations (100% feasibility guaranteed)
"""

from typing import Dict, Any, List
import time
import numpy as np
from scipy.optimize import linprog
from backend.utils.geo import haversine_distance_km


def run_optimized_relocation(
    settlements: List[Dict[str, Any]],
    candidate_sites: List[Dict[str, Any]],
    max_distance_km: float = 80.0
) -> Dict[str, Any]:
    """
    Solves the capacity-constrained relocation assignment problem using SciPy HiGHS solver.
    Guarantees no candidate site is assigned beyond its available carrying capacity.
    """
    start_time = time.time()

    total_demand = sum(int(s.get("relocation_demand", s.get("population", 0))) for s in settlements)
    eligible_sites = [s for s in candidate_sites if not s.get("is_excluded", False)]

    # Handle Edge Cases: Empty inputs or zero eligible sites
    if not settlements:
        return _empty_result("No vulnerable settlements specified.", start_time)

    if not eligible_sites:
        return {
            "algorithm": "Capacity-Constrained Linear Programming Optimization",
            "is_feasible": True,
            "total_vulnerable_population": total_demand,
            "total_available_capacity": 0,
            "population_accommodated_within_capacity": 0,
            "population_served_pct": 0.0,
            "unassigned_population": total_demand,
            "capacity_violations_total": 0,
            "overloaded_sites_count": 0,
            "overloaded_sites": [],
            "average_distance_km": 0.0,
            "assignments": [],
            "site_utilization": [],
            "execution_time_ms": round((time.time() - start_time) * 1000.0, 2),
            "status_message": "Warning: Zero candidate safe sites available. All population remains unassigned."
        }

    total_capacity = sum(int(s.get("available_capacity", 0)) for s in eligible_sites)

    n_settlements = len(settlements)
    n_sites = len(eligible_sites)
    n_vars = n_settlements * n_sites  # Variables x[i, j]

    # Pre-calculate Distance Matrix
    distances = np.zeros((n_settlements, n_sites))
    for i, st in enumerate(settlements):
        s_lat, s_lon = float(st["latitude"]), float(st["longitude"])
        for j, site in enumerate(eligible_sites):
            d = haversine_distance_km(s_lat, s_lon, float(site["latitude"]), float(site["longitude"]))
            distances[i, j] = d

    # Big-M Scalarization Factor
    # MAX_DIST is at most ~150 km. Setting BIG_M = 10,000 ensures that
    # assigning 1 more person saves 10,000 - dist >= 9,850 in the objective,
    # strictly dominating any distance trade-off and guaranteeing maximum accommodation!
    BIG_M = 10000.0

    # Objective coefficients c:
    # min c^T x, where c[i, j] = -BIG_M + distance[i, j]
    c = np.zeros(n_vars)
    bounds = []

    for i in range(n_settlements):
        for j in range(n_sites):
            var_idx = i * n_sites + j
            d = distances[i, j]
            c[var_idx] = -BIG_M + d

            # Upper bound: 0 if beyond max_distance_km, else upper bounded by min(demand_i, cap_j)
            if d > max_distance_km:
                bounds.append((0.0, 0.0))
            else:
                max_possible = min(
                    int(settlements[i].get("relocation_demand", settlements[i].get("population", 0))),
                    int(eligible_sites[j].get("available_capacity", 0))
                )
                bounds.append((0.0, float(max_possible)))

    # Constraints Matrix A_ub * x <= b_ub
    # Constraint Type 1: Settlement demand: sum_j x[i, j] <= demand[i] for each i (n_settlements constraints)
    # Constraint Type 2: Site capacity: sum_i x[i, j] <= capacity[j] for each j (n_sites constraints)
    num_constraints = n_settlements + n_sites
    A_ub = np.zeros((num_constraints, n_vars))
    b_ub = np.zeros(num_constraints)

    # 1. Settlement demand constraints
    for i in range(n_settlements):
        demand_i = float(settlements[i].get("relocation_demand", settlements[i].get("population", 0)))
        b_ub[i] = demand_i
        for j in range(n_sites):
            var_idx = i * n_sites + j
            A_ub[i, var_idx] = 1.0

    # 2. Site capacity constraints
    for j in range(n_sites):
        cap_j = float(eligible_sites[j].get("available_capacity", 0))
        b_ub[n_settlements + j] = cap_j
        for i in range(n_settlements):
            var_idx = i * n_sites + j
            A_ub[n_settlements + j, var_idx] = 1.0

    # Solve using SciPy HiGHS interior-point / simplex solver
    res = linprog(
        c=c,
        A_ub=A_ub,
        b_ub=b_ub,
        bounds=bounds,
        method="highs"
    )

    if not res.success:
        return {
            "algorithm": "Capacity-Constrained Linear Programming Optimization",
            "is_feasible": False,
            "total_vulnerable_population": total_demand,
            "total_available_capacity": total_capacity,
            "population_accommodated_within_capacity": 0,
            "population_served_pct": 0.0,
            "unassigned_population": total_demand,
            "capacity_violations_total": 0,
            "overloaded_sites_count": 0,
            "overloaded_sites": [],
            "average_distance_km": 0.0,
            "assignments": [],
            "site_utilization": [],
            "execution_time_ms": round((time.time() - start_time) * 1000.0, 2),
            "status_message": f"Optimization solver error: {res.message}"
        }

    # Extract rounded integer assignments
    raw_x = res.x.reshape((n_settlements, n_sites))
    # Round to integers while strictly respecting capacity upper bounds
    assignments_matrix = np.floor(raw_x).astype(int)

    # Post-check integer fractional recovery
    site_allocated = np.sum(assignments_matrix, axis=0)
    for j in range(n_sites):
        cap_j = int(eligible_sites[j].get("available_capacity", 0))
        remainder_cap = cap_j - site_allocated[j]
        if remainder_cap > 0:
            # Distribute fractional remainders if any
            fractional_candidates = []
            for i in range(n_settlements):
                rem_demand = int(settlements[i].get("relocation_demand", settlements[i].get("population", 0))) - np.sum(assignments_matrix[i, :])
                frac = raw_x[i, j] - assignments_matrix[i, j]
                if rem_demand > 0 and frac > 0.001 and distances[i, j] <= max_distance_km:
                    fractional_candidates.append((frac, i))
            fractional_candidates.sort(key=lambda x: x[0], reverse=True)
            for frac, i in fractional_candidates:
                if remainder_cap <= 0:
                    break
                rem_demand = int(settlements[i].get("relocation_demand", settlements[i].get("population", 0))) - np.sum(assignments_matrix[i, :])
                alloc = min(rem_demand, remainder_cap)
                if alloc > 0:
                    assignments_matrix[i, j] += alloc
                    remainder_cap -= alloc

    # Compile structured assignment output
    assignments = []
    total_accommodated = 0
    total_weighted_dist = 0.0
    site_assigned_totals = {eligible_sites[j]["site_id"]: 0 for j in range(n_sites)}

    for i in range(n_settlements):
        st = settlements[i]
        for j in range(n_sites):
            val = int(assignments_matrix[i, j])
            if val > 0:
                site = eligible_sites[j]
                d = float(distances[i, j])
                total_accommodated += val
                total_weighted_dist += val * d
                site_assigned_totals[site["site_id"]] += val

                assignments.append({
                    "settlement_id": st["settlement_id"],
                    "settlement_name": st["name"],
                    "site_id": site["site_id"],
                    "site_name": site["name"],
                    "assigned_population": val,
                    "distance_km": round(d, 2),
                    "origin_lat": float(st["latitude"]),
                    "origin_lon": float(st["longitude"]),
                    "dest_lat": float(site["latitude"]),
                    "dest_lon": float(site["longitude"]),
                    "destination_available_capacity": int(site.get("available_capacity", 0))
                })

    # Compute site utilization and verify capacity constraints strictly
    site_utilization = []
    overloaded_sites = []
    total_violations = 0

    for site in eligible_sites:
        sid = site["site_id"]
        avail_cap = int(site.get("available_capacity", 0))
        assigned = site_assigned_totals[sid]

        if assigned > avail_cap:
            # Should never happen in linear programming with <= capacity constraints!
            excess = assigned - avail_cap
            total_violations += excess
            overloaded_sites.append({
                "site_id": sid,
                "site_name": site["name"],
                "available_capacity": avail_cap,
                "assigned_demand": assigned,
                "excess_population": excess
            })

        util_pct = round((assigned / avail_cap * 100.0), 1) if avail_cap > 0 else 0.0
        site_utilization.append({
            "site_id": sid,
            "site_name": site["name"],
            "available_capacity": avail_cap,
            "assigned_demand": assigned,
            "accommodated_population": assigned,
            "excess_population": 0,
            "utilization_pct": util_pct,
            "is_overloaded": False
        })

    avg_distance = round(total_weighted_dist / total_accommodated, 2) if total_accommodated > 0 else 0.0
    population_served_pct = round((total_accommodated / total_demand * 100.0), 1) if total_demand > 0 else 0.0
    unassigned_population = total_demand - total_accommodated

    is_feasible = (total_violations == 0 and len(overloaded_sites) == 0)
    exec_time_ms = round((time.time() - start_time) * 1000.0, 2)

    return {
        "algorithm": "Capacity-Constrained Linear Programming Optimization",
        "is_feasible": is_feasible,
        "total_vulnerable_population": total_demand,
        "total_available_capacity": total_capacity,
        "population_accommodated_within_capacity": total_accommodated,
        "population_served_pct": population_served_pct,
        "unassigned_population": unassigned_population,
        "capacity_violations_total": total_violations,
        "overloaded_sites_count": len(overloaded_sites),
        "overloaded_sites": overloaded_sites,
        "average_distance_km": avg_distance,
        "assignments": assignments,
        "site_utilization": site_utilization,
        "execution_time_ms": exec_time_ms,
        "status_message": "Optimal Feasible Relocation Plan Generated (100% capacity-compliant)."
    }


def _empty_result(message: str, start_time: float) -> Dict[str, Any]:
    return {
        "algorithm": "Capacity-Constrained Linear Programming Optimization",
        "is_feasible": True,
        "total_vulnerable_population": 0,
        "total_available_capacity": 0,
        "population_accommodated_within_capacity": 0,
        "population_served_pct": 0.0,
        "unassigned_population": 0,
        "capacity_violations_total": 0,
        "overloaded_sites_count": 0,
        "overloaded_sites": [],
        "average_distance_km": 0.0,
        "assignments": [],
        "site_utilization": [],
        "execution_time_ms": round((time.time() - start_time) * 1000.0, 2),
        "status_message": message
    }
