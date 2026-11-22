"""
Unit Tests for Relocation Engine: Baseline vs. Optimized Formulation
"""

import pytest
from backend.services.baseline import run_baseline_relocation
from backend.services.relocation import run_optimized_relocation


@pytest.fixture
def sample_problem():
    settlements = [
        {"settlement_id": "S1", "name": "Settlement Alpha", "latitude": 30.40, "longitude": 78.05, "relocation_demand": 600},
        {"settlement_id": "S2", "name": "Settlement Beta", "latitude": 30.42, "longitude": 78.07, "relocation_demand": 500},
        {"settlement_id": "S3", "name": "Settlement Gamma", "latitude": 30.20, "longitude": 78.10, "relocation_demand": 400}
    ]
    # Total demand = 1500

    # Site 1 is closest to S1 and S2, but capacity is only 700! (S1+S2 demand is 1100)
    # Site 2 is further away, capacity 1000
    candidate_sites = [
        {"site_id": "SITE-1", "name": "Safe Zone North", "latitude": 30.38, "longitude": 78.04, "available_capacity": 700, "is_excluded": False},
        {"site_id": "SITE-2", "name": "Safe Zone South", "latitude": 30.18, "longitude": 78.12, "available_capacity": 1000, "is_excluded": False}
    ]
    # Total capacity = 1700 (sufficient overall, but Site 1 is a local bottleneck)
    return settlements, candidate_sites


def test_baseline_relocation_causes_overload(sample_problem):
    settlements, sites = sample_problem
    res = run_baseline_relocation(settlements, sites)

    # Baseline should blindly assign both S1 (600) and S2 (500) to SITE-1 (capacity 700)
    # causing an overload of 400 persons!
    assert res["is_feasible"] is False
    assert res["overloaded_sites_count"] >= 1
    assert res["capacity_violations_total"] == 400
    assert res["population_accommodated_within_capacity"] == 1100  # 700 at site 1 + 400 at site 2


def test_optimized_relocation_strictly_respects_capacity(sample_problem):
    settlements, sites = sample_problem
    res = run_optimized_relocation(settlements, sites)

    # Optimization must redirect excess demand to SITE-2, accommodating all 1500 within capacity!
    assert res["is_feasible"] is True
    assert res["overloaded_sites_count"] == 0
    assert res["capacity_violations_total"] == 0
    assert res["population_accommodated_within_capacity"] == 1500
    assert res["unassigned_population"] == 0
    assert res["population_served_pct"] == 100.0


def test_optimized_relocation_insufficient_total_capacity():
    settlements = [
        {"settlement_id": "S1", "name": "Village A", "latitude": 30.3, "longitude": 78.0, "relocation_demand": 1000}
    ]
    sites = [
        {"site_id": "SITE-A", "name": "Safe Site A", "latitude": 30.2, "longitude": 78.1, "available_capacity": 400, "is_excluded": False}
    ]
    res = run_optimized_relocation(settlements, sites)

    # Cannot exceed 400
    assert res["is_feasible"] is True
    assert res["population_accommodated_within_capacity"] == 400
    assert res["unassigned_population"] == 600
    assert res["capacity_violations_total"] == 0


def test_relocation_zero_candidates():
    settlements = [
        {"settlement_id": "S1", "name": "Village A", "latitude": 30.3, "longitude": 78.0, "relocation_demand": 500}
    ]
    res = run_optimized_relocation(settlements, [])
    assert res["population_accommodated_within_capacity"] == 0
    assert res["unassigned_population"] == 500
    assert res["capacity_violations_total"] == 0


def test_distance_cutoff_enforcement():
    settlements = [
        {"settlement_id": "S1", "name": "Isolated Village", "latitude": 30.8, "longitude": 77.7, "relocation_demand": 300}
    ]
    # Far away site (> 70 km away)
    sites = [
        {"site_id": "FAR-SITE", "name": "Distant Plains", "latitude": 30.1, "longitude": 78.3, "available_capacity": 1000, "is_excluded": False}
    ]
    # Set max_distance_km to 20 km
    res = run_optimized_relocation(settlements, sites, max_distance_km=20.0)
    assert res["population_accommodated_within_capacity"] == 0
    assert res["unassigned_population"] == 300
