"""
Unit Tests for Machine Learning Hazard Pipeline
"""

import pytest
from pathlib import Path
import json
import joblib
import pandas as pd
from ai.predict import HazardPredictor

BASE_DIR = Path(__file__).resolve().parent.parent


def test_model_files_exist():
    rf_path = BASE_DIR / "models" / "random_forest_pipeline.joblib"
    dt_path = BASE_DIR / "models" / "decision_tree_pipeline.joblib"
    metrics_path = BASE_DIR / "models" / "model_metrics.json"

    assert rf_path.exists(), "Random Forest pipeline artifact must exist"
    assert dt_path.exists(), "Decision Tree pipeline artifact must exist"
    assert metrics_path.exists(), "Model metrics JSON must exist"


def test_metrics_integrity():
    metrics_path = BASE_DIR / "models" / "model_metrics.json"
    with open(metrics_path, "r", encoding="utf-8") as f:
        metrics = json.load(f)

    assert "random_forest" in metrics
    assert "decision_tree" in metrics
    rf = metrics["random_forest"]

    # F1 score requirement
    assert "macro_f1" in rf
    assert "red_zone_f1" in rf
    assert 0.0 <= rf["macro_f1"] <= 1.0
    assert 0.0 <= rf["red_zone_f1"] <= 1.0
    assert rf["red_zone_f1"] > 0.70  # Genuine trained performance check

    # Confusion matrix checks
    cm = rf["confusion_matrix"]
    assert len(cm) == 3
    assert len(cm[0]) == 3


def test_predictor_inference():
    predictor = HazardPredictor()
    sample_steep_terrain = {
        "elevation": 2100.0,
        "slope": 38.5,
        "rainfall": 2200.0,
        "terrain_ruggedness": 165.0,
        "distance_to_river": 120.0,
        "distance_to_road": 90.0,
        "land_cover": "Sparse / Bare Rock"
    }
    pred = predictor.predict_zone(sample_steep_terrain)

    assert "predicted_hazard_class" in pred
    assert pred["predicted_hazard_class"] in ["High", "Moderate", "Low"]
    assert "class_probabilities" in pred
    assert "explanation" in pred
    assert "summary" in pred["explanation"]
    assert len(pred["explanation"]["contributing_factors"]) > 0


def test_predictor_gentle_terrain():
    predictor = HazardPredictor()
    sample_flat_terrain = {
        "elevation": 500.0,
        "slope": 3.0,
        "rainfall": 1600.0,
        "terrain_ruggedness": 15.0,
        "distance_to_river": 1200.0,
        "distance_to_road": 200.0,
        "land_cover": "Cropland / Agriculture"
    }
    pred = predictor.predict_zone(sample_flat_terrain)
    assert pred["predicted_hazard_class"] in ["Low", "Moderate"]
