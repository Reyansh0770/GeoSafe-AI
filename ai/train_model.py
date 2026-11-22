"""
GeoSafe AI - Model Training Pipeline
Trains Random Forest (primary) and Decision Tree (comparison) models using
spatial cross-validation across geographically separated blocks.
Saves model artifacts, scaler, metrics, and feature importances to models/
"""

import os
import json
import logging
from pathlib import Path
import numpy as np
import pandas as pd
import joblib
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import LeaveOneGroupOut

from ai.features import prepare_features, get_feature_transformer, NUMERICAL_FEATURES, CATEGORICAL_FEATURES
from ai.evaluate import evaluate_predictions, CLASSES

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("train_model")

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data" / "demo"
MODELS_DIR = BASE_DIR / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)


def train_and_evaluate(dataset_csv: Path = None):
    if dataset_csv is None:
        dataset_csv = DATA_DIR / "zones_features.csv"

    logger.info(f"Loading training data from {dataset_csv}...")
    df = pd.read_csv(dataset_csv)
    logger.info(f"Loaded {len(df)} sample rows.")

    X, y, groups = prepare_features(df)
    unique_groups = sorted(list(set(groups)))
    logger.info(f"Spatial blocks identified for spatial cross-validation: {unique_groups}")

    # Spatial Holdout Split: Hold out one complete spatial block as the unseen geographic test region
    # E.g. Hold out BLOCK_CENTRAL_VALLEY or BLOCK_NORTH to test out-of-region generalization
    test_block = "BLOCK_CENTRAL_VALLEY" if "BLOCK_CENTRAL_VALLEY" in unique_groups else unique_groups[0]
    train_mask = [g != test_block for g in groups]
    test_mask = [g == test_block for g in groups]

    X_train, y_train = X[train_mask], y[train_mask]
    X_test, y_test = X[test_mask], y[test_mask]
    logger.info(f"Spatial split: Train={len(X_train)} samples across {set(np.array(groups)[train_mask])}, Test={len(X_test)} samples in held-out '{test_block}'")

    # 1. Feature Preprocessing Pipeline
    preprocessor = get_feature_transformer()
    preprocessor.fit(X_train)

    # 2. Primary Model: Random Forest Classifier
    rf_classifier = RandomForestClassifier(
        n_estimators=120,
        max_depth=9,
        min_samples_split=4,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    )

    rf_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", rf_classifier)
    ])

    logger.info("Training Primary Random Forest Classifier...")
    rf_pipeline.fit(X_train, y_train)
    y_pred_rf = rf_pipeline.predict(X_test)
    rf_metrics = evaluate_predictions(y_test.values, y_pred_rf)
    logger.info(f"Random Forest Macro F1: {rf_metrics['macro_f1']}, Red-Zone F1: {rf_metrics['red_zone_f1']}")

    # 3. Comparison Model: Decision Tree Classifier
    dt_classifier = DecisionTreeClassifier(
        max_depth=5,
        min_samples_split=6,
        class_weight="balanced",
        random_state=42
    )

    dt_pipeline = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", dt_classifier)
    ])

    logger.info("Training Comparison Decision Tree Model...")
    dt_pipeline.fit(X_train, y_train)
    y_pred_dt = dt_pipeline.predict(X_test)
    dt_metrics = evaluate_predictions(y_test.values, y_pred_dt)
    logger.info(f"Decision Tree Macro F1: {dt_metrics['macro_f1']}, Red-Zone F1: {dt_metrics['red_zone_f1']}")

    # 4. Feature Importance Extraction
    cat_encoder = preprocessor.named_transformers_["cat"]
    encoded_cat_names = list(cat_encoder.get_feature_names_out(CATEGORICAL_FEATURES))
    feature_names = NUMERICAL_FEATURES + encoded_cat_names

    rf_importances = rf_pipeline.named_steps["classifier"].feature_importances_
    dt_importances = dt_pipeline.named_steps["classifier"].feature_importances_

    importance_list = [
        {
            "feature": feat,
            "rf_importance": round(float(rf_imp), 4),
            "dt_importance": round(float(dt_imp), 4),
            "category": "Terrain / Slope" if "slope" in feat or "rugged" in feat or "elev" in feat else (
                "Hydrometeorology" if "rain" in feat or "river" in feat else "Infrastructure / Land Cover"
            )
        }
        for feat, rf_imp, dt_imp in sorted(
            zip(feature_names, rf_importances, dt_importances),
            key=lambda x: x[1],
            reverse=True
        )
    ]

    # 5. Full Evaluation Artifact
    evaluation_artifact = {
        "model_name": "Random Forest Hazard Susceptibility Classifier",
        "comparison_model_name": "Decision Tree Baseline Classifier",
        "spatial_evaluation_methodology": f"Spatial Block Holdout (Evaluated on unseen geographical block '{test_block}')",
        "train_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "class_distribution_train": y_train.value_counts().to_dict(),
        "class_distribution_test": y_test.value_counts().to_dict(),
        "random_forest": rf_metrics,
        "decision_tree": dt_metrics,
        "feature_importances": importance_list,
        "model_hyperparameters": {
            "n_estimators": 120,
            "max_depth": 9,
            "class_weight": "balanced",
            "random_state": 42
        }
    }

    # Save models & artifacts
    joblib.dump(rf_pipeline, MODELS_DIR / "random_forest_pipeline.joblib")
    joblib.dump(dt_pipeline, MODELS_DIR / "decision_tree_pipeline.joblib")

    with open(MODELS_DIR / "model_metrics.json", "w", encoding="utf-8") as f:
        json.dump(evaluation_artifact, f, indent=2)

    with open(MODELS_DIR / "feature_importance.json", "w", encoding="utf-8") as f:
        json.dump(importance_list, f, indent=2)

    logger.info("Model training and evaluation successfully completed. Artifacts saved in models/")
    return evaluation_artifact


if __name__ == "__main__":
    train_and_evaluate()
