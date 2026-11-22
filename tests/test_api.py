"""
Integration Tests for FastAPI Backend Endpoints
"""

import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert data["district"] == "Dehradun"
    assert data["model_loaded"] is True


def test_dashboard_endpoint():
    response = client.get("/api/dashboard")
    assert response.status_code == 200
    data = response.json()
    assert data["total_cells"] > 0
    assert data["high_hazard_cells"] > 0
    assert data["num_candidate_sites"] > 0
    assert data["optimized_accommodated"] > 0


def test_districts_endpoint():
    response = client.get("/api/districts")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert data[0]["name"] == "Dehradun"


def test_zones_endpoint():
    response = client.get("/api/zones?limit=10")
    assert response.status_code == 200
    data = response.json()
    assert data["type"] == "FeatureCollection"
    assert len(data["features"]) == 10


def test_safe_zones_endpoint():
    response = client.get("/api/safe-zones")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0
    for site in data:
        assert "available_capacity" in site
        assert site["available_capacity"] >= 0


def test_relocation_endpoint():
    payload = {
        "algorithm": "optimized",
        "max_distance_km": 80.0,
        "excluded_site_ids": []
    }
    response = client.post("/api/relocate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["is_feasible"] is True
    assert data["capacity_violations_total"] == 0
    assert len(data["assignments"]) > 0


def test_simulate_endpoint():
    payload = {
        "demand_multiplier": 1.2,
        "capacity_multiplier": 0.8,
        "space_norm_sqm": 30.0,
        "water_norm_lpcd": 80.0,
        "max_distance_km": 70.0,
        "excluded_site_ids": []
    }
    response = client.post("/api/simulate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "optimized_results" in data
    assert "baseline_results" in data
    assert "differential" in data


def test_metrics_endpoint():
    response = client.get("/api/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "random_forest" in data
    assert "macro_f1" in data["random_forest"]


def test_export_assignments_endpoint():
    response = client.get("/api/export/assignments?algorithm=optimized")
    assert response.status_code == 200
    assert "text/csv" in response.headers["content-type"]
    assert "Source Settlement ID" in response.text
