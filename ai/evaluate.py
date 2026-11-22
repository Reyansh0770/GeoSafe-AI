"""
GeoSafe AI - Model Evaluation & Metrics Module
Computes comprehensive classification metrics:
- Overall Accuracy
- Precision, Recall, Macro F1, Weighted F1
- Red-Zone (High Hazard) specific F1 score
- Confusion Matrix with class labels
- Per-class metrics
"""

from typing import Dict, Any, List
import numpy as np
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)

CLASSES = ["High", "Moderate", "Low"]


def evaluate_predictions(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    target_names: List[str] = CLASSES
) -> Dict[str, Any]:
    """
    Computes genuine evaluation metrics on test/validation set.
    All metrics are computed mathematically without hardcoding.
    """
    acc = float(accuracy_score(y_true, y_pred))
    prec_macro = float(precision_score(y_true, y_pred, labels=target_names, average="macro", zero_division=0))
    rec_macro = float(recall_score(y_true, y_pred, labels=target_names, average="macro", zero_division=0))
    f1_macro = float(f1_score(y_true, y_pred, labels=target_names, average="macro", zero_division=0))
    f1_weighted = float(f1_score(y_true, y_pred, labels=target_names, average="weighted", zero_division=0))

    # Red-zone (High susceptibility) specific F1:
    red_zone_f1 = float(f1_score(y_true == "High", y_pred == "High", zero_division=0))
    red_zone_precision = float(precision_score(y_true == "High", y_pred == "High", zero_division=0))
    red_zone_recall = float(recall_score(y_true == "High", y_pred == "High", zero_division=0))

    cm = confusion_matrix(y_true, y_pred, labels=target_names).tolist()

    # Per-class breakdowns
    report_dict = classification_report(
        y_true, y_pred, labels=target_names, target_names=target_names, output_dict=True, zero_division=0
    )

    return {
        "accuracy": round(acc, 4),
        "precision_macro": round(prec_macro, 4),
        "recall_macro": round(rec_macro, 4),
        "macro_f1": round(f1_macro, 4),
        "weighted_f1": round(f1_weighted, 4),
        "red_zone_f1": round(red_zone_f1, 4),
        "red_zone_precision": round(red_zone_precision, 4),
        "red_zone_recall": round(red_zone_recall, 4),
        "classes": target_names,
        "confusion_matrix": cm,
        "per_class_report": {
            cls: {
                "precision": round(report_dict[cls]["precision"], 4),
                "recall": round(report_dict[cls]["recall"], 4),
                "f1_score": round(report_dict[cls]["f1-score"], 4),
                "support": int(report_dict[cls]["support"])
            }
            for cls in target_names if cls in report_dict
        }
    }
