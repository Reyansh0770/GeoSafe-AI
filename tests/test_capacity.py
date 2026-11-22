"""
Unit Tests for Carrying Capacity Engine
"""

import pytest
from backend.services.capacity import calculate_site_capacity, assess_all_candidates


def test_capacity_standard_calculation():
    # 50,000 sqm space @ 25 sqm/person = 2000 persons
    # 140,000 L water @ 70 lpcd = 2000 persons
    # Sanitation = 1800 persons (bottleneck!)
    # Existing occupancy = 300
    res = calculate_site_capacity(
        land_area_sqm=50000,
        water_supply_lpd=140000,
        sanitation_capacity_persons=1800,
        existing_occupancy=300
    )
    assert res["total_usable_capacity"] == 1800
    assert res["bottleneck_resource"] == "Sanitation / Wastewater Facilities"
    assert res["available_capacity"] == 1500
    assert res["is_saturated"] is False


def test_capacity_occupancy_exceeds_total():
    # Total usable = 1000, but existing occupancy = 1200
    res = calculate_site_capacity(
        land_area_sqm=25000,
        water_supply_lpd=100000,
        sanitation_capacity_persons=1000,
        existing_occupancy=1200
    )
    assert res["total_usable_capacity"] == 1000
    assert res["available_capacity"] == 0
    assert res["is_saturated"] is True


def test_capacity_negative_inputs_rejected():
    with pytest.raises(ValueError):
        calculate_site_capacity(
            land_area_sqm=-1000,
            water_supply_lpd=50000,
            sanitation_capacity_persons=500,
            existing_occupancy=100
        )


def test_capacity_zero_norms_rejected():
    with pytest.raises(ValueError):
        calculate_site_capacity(
            land_area_sqm=1000,
            water_supply_lpd=50000,
            sanitation_capacity_persons=500,
            existing_occupancy=100,
            space_norm_sqm=0
        )


def test_assess_candidates_exclusion():
    sample_candidates = [
        {"site_id": "SITE-A", "land_area_sqm": 25000, "water_supply_lpd": 70000, "sanitation_capacity_persons": 1000, "existing_occupancy": 100},
        {"site_id": "SITE-B", "land_area_sqm": 50000, "water_supply_lpd": 140000, "sanitation_capacity_persons": 2000, "existing_occupancy": 200}
    ]
    assessed = assess_all_candidates(sample_candidates, excluded_site_ids=["SITE-A"])
    site_a = next(s for s in assessed if s["site_id"] == "SITE-A")
    site_b = next(s for s in assessed if s["site_id"] == "SITE-B")

    assert site_a["is_excluded"] is True
    assert site_a["available_capacity"] == 0
    assert site_b["is_excluded"] is False
    assert site_b["available_capacity"] > 0
