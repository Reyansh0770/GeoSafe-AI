"""
GeoSafe AI - Feature Engineering & Spatial Preprocessing Module
Extracts and transforms physical terrain and hydrometeorological features
for landslide hazard classification. Prevents data leakage and ensures spatial grouping.
"""

from typing import List, Tuple, Dict, Any
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.compose import ColumnTransformer

# Numerical features representing physical terrain and hydrometeorology
NUMERICAL_FEATURES = [
    "elevation",
    "slope",
    "rainfall",
    "terrain_ruggedness",
    "distance_to_river",
    "distance_to_road"
]

# Categorical environmental features
CATEGORICAL_FEATURES = [
    "land_cover"
]

# Explicitly excluded from model features:
# - population (hazard susceptibility is physical terrain property, independent of who lives there)
# - spatial_block (used exclusively for spatial cross-validation splitting)
# - zone_id, latitude, longitude (spatial coordinates excluded to avoid spatial memorization)
# - hazard_label (target)


def get_feature_transformer() -> ColumnTransformer:
    """Returns a scikit-learn ColumnTransformer for scaling numerical and encoding categorical features."""
    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERICAL_FEATURES),
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), CATEGORICAL_FEATURES)
        ],
        remainder="drop"
    )
    return preprocessor


def prepare_features(df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series, List[str]]:
    """
    Validates input dataframe, checks for missing data, and returns feature dataframe X,
    target series y, and list of spatial block groups.
    """
    required_cols = NUMERICAL_FEATURES + CATEGORICAL_FEATURES + ["spatial_block", "hazard_label"]
    for col in required_cols:
        if col not in df.columns:
            raise ValueError(f"Missing required column in dataset: '{col}'")

    # Clean missing values if present (impute medians for numerical, mode for categorical)
    clean_df = df.copy()
    for col in NUMERICAL_FEATURES:
        if clean_df[col].isnull().any():
            clean_df[col] = clean_df[col].fillna(clean_df[col].median())

    for col in CATEGORICAL_FEATURES:
        if clean_df[col].isnull().any():
            clean_df[col] = clean_df[col].fillna(clean_df[col].mode()[0])

    X = clean_df[NUMERICAL_FEATURES + CATEGORICAL_FEATURES]
    y = clean_df["hazard_label"]
    spatial_groups = clean_df["spatial_block"].tolist()

    return X, y, spatial_groups
