"""Model evaluation utilities for held-out classification metrics and confusion matrices."""

from typing import Any, Dict, List
import numpy as np
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)


def evaluate_classifier(
    model: Any,
    model_id: str,
    model_name: str,
    x_test: np.ndarray,
    y_test: np.ndarray,
    class_labels: List[str],
) -> Dict[str, Any]:
    """Evaluate a fitted classifier on the held-out test set without data leakage."""
    y_pred = model.predict(x_test)

    accuracy = float(accuracy_score(y_test, y_pred))
    precision_macro = float(
        precision_score(y_test, y_pred, average="macro", zero_division=0)
    )
    recall_macro = float(
        recall_score(y_test, y_pred, average="macro", zero_division=0)
    )
    f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))

    cm = confusion_matrix(y_test, y_pred, labels=class_labels)

    return {
        "metrics": {
            "model_id": model_id,
            "model_name": model_name,
            "accuracy": round(accuracy, 6),
            "precision": round(precision_macro, 6),
            "recall": round(recall_macro, 6),
            "f1_score": round(f1_macro, 6),
        },
        "confusion_matrix": {
            "labels": [str(lbl) for lbl in class_labels],
            "matrix": cm.tolist(),
        },
    }
