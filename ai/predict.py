"""
GeoSafe AI - Inference and Explainability Module
Loads trained model pipeline, performs hazard class predictions, and generates
human-understandable explainability insights for any geographical zone.
"""

from typing import Dict, Any, List
from pathlib import Path
import joblib
import pandas as pd
import numpy as np

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models"


class HazardPredictor:
    def __init__(self):
        self.model_path = MODELS_DIR / "random_forest_pipeline.joblib"
        self.model = None
        self._load_model()

    def _load_model(self):
        if self.model_path.exists():
            self.model = joblib.load(self.model_path)
        else:
            self.model = None

    def predict_zone(self, features: Dict[str, Any]) -> Dict[str, Any]:
        """
        Predicts hazard class and probabilities for a single zone.
        Generates interpretative explanation based on physical threshold drivers.
        """
        if self.model is None:
            self._load_model()
            if self.model is None:
                raise RuntimeError("Hazard model has not been trained yet. Run train_model.py first.")

        row_df = pd.DataFrame([{
            "elevation": float(features.get("elevation", 600.0)),
            "slope": float(features.get("slope", 5.0)),
            "rainfall": float(features.get("rainfall", 1600.0)),
            "terrain_ruggedness": float(features.get("terrain_ruggedness", 20.0)),
            "distance_to_river": float(features.get("distance_to_river", 800.0)),
            "distance_to_road": float(features.get("distance_to_road", 500.0)),
            "land_cover": str(features.get("land_cover", "Forest / Tree Cover"))
        }])

        pred_class = str(self.model.predict(row_df)[0])
        probabilities = self.model.predict_proba(row_df)[0]
        class_order = list(self.model.classes_)
        prob_dict = {
            cls_name: round(float(probabilities[idx]), 4)
            for idx, cls_name in enumerate(class_order)
        }

        explanation = self.generate_explanation(features, pred_class, prob_dict)

        return {
            "predicted_hazard_class": pred_class,
            "class_probabilities": prob_dict,
            "confidence_score": round(float(max(probabilities)), 4),
            "explanation": explanation
        }

    def generate_explanation(
        self, features: Dict[str, Any], pred_class: str, prob_dict: Dict[str, float]
    ) -> Dict[str, Any]:
        """
        Produces detailed terrain-grounded explainability breakdown for judges/students.
        Highlights primary contributing risk drivers vs protective factors.
        """
        slope = float(features.get("slope", 0))
        rainfall = float(features.get("rainfall", 0))
        ruggedness = float(features.get("terrain_ruggedness", 0))
        dist_road = float(features.get("distance_to_road", 0))
        dist_river = float(features.get("distance_to_river", 0))
        land_cover = str(features.get("land_cover", ""))

        contributing_factors = []
        protective_factors = []

        if slope >= 25.0:
            contributing_factors.append(f"Critical slope angle ({slope:.1f}°), exceeding the 25° geomechanical angle of internal friction.")
        elif slope >= 15.0:
            contributing_factors.append(f"Moderate slope ({slope:.1f}°), vulnerable under saturated monsoon conditions.")
        else:
            protective_factors.append(f"Gentle terrain slope ({slope:.1f}°), significantly reducing gravitational shear stress.")

        if rainfall >= 1900.0:
            contributing_factors.append(f"High historical monsoon precipitation ({rainfall:.0f} mm), elevating pore-water pressure.")
        else:
            protective_factors.append(f"Moderate rainfall zone ({rainfall:.0f} mm).")

        if ruggedness >= 80.0:
            contributing_factors.append(f"High terrain ruggedness ({ruggedness:.1f}), indicating dissected, unstable scarp topography.")

        if dist_road <= 200.0:
            contributing_factors.append(f"Proximity to road corridor ({dist_road:.0f} m), where artificial slope cutting destabilizes toes.")

        if dist_river <= 150.0:
            contributing_factors.append(f"Proximity to active stream ({dist_river:.0f} m), prone to toe undercutting and bank scour.")

        if "Built-up" in land_cover:
            contributing_factors.append("Impervious built-up surfaces concentrate surface runoff.")
        elif "Tree Cover" in land_cover and slope < 25.0:
            protective_factors.append("Vegetative root cohesion stabilizes soil mantle.")

        summary_text = (
            f"Zone classified as '{pred_class}' hazard susceptibility with {prob_dict.get(pred_class, 0)*100:.1f}% model confidence. "
            f"Primary physical drivers: {'; '.join(contributing_factors) if contributing_factors else 'Normal valley conditions'}. "
            f"Protective conditions: {'; '.join(protective_factors) if protective_factors else 'None noted'}."
        )

        return {
            "summary": summary_text,
            "contributing_factors": contributing_factors,
            "protective_factors": protective_factors,
            "key_metrics": {
                "slope_deg": slope,
                "rainfall_mm": rainfall,
                "ruggedness": ruggedness,
                "distance_to_road_m": dist_road,
                "distance_to_river_m": dist_river,
                "land_cover": land_cover
            }
        }
