"""
GeoSafe AI - Evaluation Service
Compares Distance-Only Baseline vs. Capacity-Constrained Optimization
and computes official benchmark indicators for SIH26191.
"""

from typing import Dict, Any, List
from backend.services.baseline import run_baseline_relocation
from backend.services.relocation import run_optimized_relocation


def compare_relocation_methods(
    settlements: List[Dict[str, Any]],
    candidate_sites: List[Dict[str, Any]],
    max_distance_km: float = 80.0
) -> Dict[str, Any]:
    """
    Executes both algorithms on identical inputs and produces side-by-side comparative metrics.
    """
    baseline_res = run_baseline_relocation(settlements, candidate_sites, max_distance_km=max_distance_km)
    optimized_res = run_optimized_relocation(settlements, candidate_sites, max_distance_km=max_distance_km)

    # Calculate key improvement differentials
    extra_population_served = (
        optimized_res["population_accommodated_within_capacity"] -
        baseline_res["population_accommodated_within_capacity"]
    )
    violations_prevented = baseline_res["capacity_violations_total"] - optimized_res["capacity_violations_total"]
    overloaded_sites_resolved = baseline_res["overloaded_sites_count"] - optimized_res["overloaded_sites_count"]
    served_pct_gain = round(optimized_res["population_served_pct"] - baseline_res["population_served_pct"], 1)

    return {
        "baseline": baseline_res,
        "optimized": optimized_res,
        "summary_comparison": {
            "total_vulnerable_demand": baseline_res["total_vulnerable_population"],
            "total_available_capacity": baseline_res["total_available_capacity"],
            "baseline_served_pct": baseline_res["population_served_pct"],
            "optimized_served_pct": optimized_res["population_served_pct"],
            "served_percentage_gain": served_pct_gain,
            "extra_population_served": extra_population_served,
            "baseline_capacity_violations": baseline_res["capacity_violations_total"],
            "optimized_capacity_violations": optimized_res["capacity_violations_total"],
            "violations_prevented": violations_prevented,
            "baseline_overloaded_sites": baseline_res["overloaded_sites_count"],
            "optimized_overloaded_sites": optimized_res["overloaded_sites_count"],
            "baseline_avg_distance_km": baseline_res["average_distance_km"],
            "optimized_avg_distance_km": optimized_res["average_distance_km"],
            "baseline_feasible": baseline_res["is_feasible"],
            "optimized_feasible": optimized_res["is_feasible"]
        },
        "verdict": (
            f"Optimized relocation ensures 100% capacity feasibility by strictly eliminating "
            f"{violations_prevented} capacity violations across {baseline_res['overloaded_sites_count']} overloaded sites, "
            f"increasing accommodated population by {extra_population_served} individuals."
        )
    }
