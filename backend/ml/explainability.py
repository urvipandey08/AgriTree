"""Global and local Explainable AI utilities (Feature Importance, Tree Export, SHAP, LIME)."""

from typing import Any, Dict, List, Optional, Tuple
import numpy as np
import pandas as pd

try:
    import shap
except ImportError:  # pragma: no cover
    shap = None

try:
    from lime.lime_tabular import LimeTabularExplainer
except ImportError:  # pragma: no cover
    LimeTabularExplainer = None

from ml.config import FEATURE_COLUMNS


def _make_df_predict_fn(model: Any):
    """Wrap model.predict_proba so SHAP/LIME pass named columns without mutating Pipelines."""

    def _predict(arr: np.ndarray) -> np.ndarray:
        df = pd.DataFrame(np.asarray(arr, dtype=float), columns=FEATURE_COLUMNS)
        return model.predict_proba(df)

    return _predict


def extract_tree_feature_importance(model: Any) -> List[Dict[str, Any]]:
    """Return ranked Gini feature importance values for Decision Tree or Random Forest."""
    importances = model.feature_importances_
    rows = [
        {"feature": feat, "importance": round(float(imp), 6)}
        for feat, imp in zip(FEATURE_COLUMNS, importances)
    ]
    rows.sort(key=lambda item: item["importance"], reverse=True)
    return rows


# Backward-compatible alias
extract_rf_feature_importance = extract_tree_feature_importance


def export_decision_tree_nodes(
    dt_model: Any,
    max_depth_shown: int = 3,
) -> Dict[str, Any]:
    """Export a readable breadth-first subset of Decision Tree split nodes."""
    tree = dt_model.tree_
    classes = [str(c) for c in dt_model.classes_]
    nodes: List[Dict[str, Any]] = []

    queue = [(0, 0)]
    while queue:
        node_id, depth = queue.pop(0)
        if depth > max_depth_shown:
            continue

        left_child = int(tree.children_left[node_id])
        right_child = int(tree.children_right[node_id])
        is_leaf = left_child == right_child

        class_counts = tree.value[node_id][0]
        majority_idx = int(np.argmax(class_counts))
        feature_idx = int(tree.feature[node_id])

        nodes.append(
            {
                "node_id": node_id,
                "depth": depth,
                "is_leaf": is_leaf,
                "feature": None if is_leaf else FEATURE_COLUMNS[feature_idx],
                "threshold": None if is_leaf else float(tree.threshold[node_id]),
                "impurity": float(tree.impurity[node_id]),
                "samples": int(tree.n_node_samples[node_id]),
                "predicted_class": classes[majority_idx],
            }
        )

        if not is_leaf and depth < max_depth_shown:
            queue.append((left_child, depth + 1))
            queue.append((right_child, depth + 1))

    return {
        "max_depth_shown": max_depth_shown,
        "total_tree_depth": int(dt_model.get_depth()),
        "nodes": nodes,
    }


def _extract_shap_matrix_for_predicted_classes(
    shap_values: Any,
    predicted_indices: np.ndarray,
) -> np.ndarray:
    """Return shape (n_samples, n_features) of signed SHAP values for each row's predicted class."""
    if isinstance(shap_values, list):
        n_samples = len(predicted_indices)
        n_features = np.asarray(shap_values[0]).shape[1]
        out = np.zeros((n_samples, n_features), dtype=float)
        for i, cls_idx in enumerate(predicted_indices):
            out[i] = np.asarray(shap_values[cls_idx])[i]
        return out

    arr = np.asarray(shap_values)
    if arr.ndim == 3:
        n_samples = arr.shape[0]
        out = np.zeros((n_samples, arr.shape[1]), dtype=float)
        for i, cls_idx in enumerate(predicted_indices):
            out[i] = arr[i, :, cls_idx]
        return out
    return arr


def compute_global_shap_for_model(
    model: Any,
    model_id: str,
    x_sample: pd.DataFrame,
    x_background: Optional[pd.DataFrame] = None,
) -> Optional[Dict[str, Any]]:
    """Compute global mean |SHAP| and per-sample summary points for a trained model."""
    if shap is None:
        return None

    classes = [str(c) for c in model.classes_]
    preds = [str(p) for p in model.predict(x_sample)]
    pred_indices = np.array([classes.index(p) for p in preds], dtype=int)

    if model_id in ("random_forest", "decision_tree"):
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(x_sample)
    elif x_background is not None:
        bg = x_background.sample(n=min(30, len(x_background)), random_state=42)
        explainer = shap.KernelExplainer(_make_df_predict_fn(model), bg.values)
        shap_values = explainer.shap_values(x_sample.values, nsamples=50, silent=True)
    else:
        return None

    # Mean absolute magnitude across all classes/samples for global importance
    if isinstance(shap_values, list):
        stacked = np.stack([np.abs(sv) for sv in shap_values], axis=0)
        mean_abs = np.mean(stacked, axis=(0, 1))
    else:
        arr = np.abs(np.asarray(shap_values))
        if arr.ndim == 3:
            mean_abs = np.mean(arr, axis=(0, 2))
        else:
            mean_abs = np.mean(arr, axis=0)

    mean_importance = [
        {"feature": feat, "mean_abs_shap": round(float(val), 6)}
        for feat, val in zip(FEATURE_COLUMNS, mean_abs)
    ]
    mean_importance.sort(key=lambda item: item["mean_abs_shap"], reverse=True)

    # Signed SHAP values for each sample's predicted class (for SHAP summary plot)
    signed_matrix = _extract_shap_matrix_for_predicted_classes(shap_values, pred_indices)
    summary_points: List[Dict[str, Any]] = []
    for feat_idx, feat in enumerate(FEATURE_COLUMNS):
        col_vals = x_sample[feat].to_numpy(dtype=float)
        col_min = float(np.min(col_vals))
        col_max = float(np.max(col_vals))
        span = (col_max - col_min) if col_max > col_min else 1.0
        for row_idx in range(len(x_sample)):
            raw_val = float(col_vals[row_idx])
            norm_val = (raw_val - col_min) / span
            summary_points.append(
                {
                    "feature": feat,
                    "shap_value": round(float(signed_matrix[row_idx, feat_idx]), 6),
                    "feature_value": round(raw_val, 3),
                    "normalized_value": round(norm_val, 3),
                    "predicted_crop": preds[row_idx],
                }
            )

    return {
        "mean_importance": mean_importance,
        "summary_points": summary_points,
        "sample_count": int(len(x_sample)),
    }


def compute_global_shap_summary(
    rf_model: Any,
    x_sample: pd.DataFrame,
) -> Optional[List[Dict[str, Any]]]:
    """Legacy wrapper returning ranked mean |SHAP| list."""
    res = compute_global_shap_for_model(rf_model, "random_forest", x_sample)
    return res["mean_importance"] if res else None


def compute_local_shap(
    model: Any,
    model_id: str,
    x_row: pd.DataFrame,
    predicted_class: str,
    x_background: Optional[pd.DataFrame] = None,
) -> Tuple[Optional[List[Dict[str, Any]]], Optional[str]]:
    """Compute local SHAP feature attributions for the predicted crop class."""
    if shap is None:
        return None, "SHAP library is not installed in the backend environment."

    try:
        classes = [str(c) for c in model.classes_]
        if predicted_class not in classes:
            return None, f"Predicted class '{predicted_class}' not found in model classes."
        class_idx = classes.index(predicted_class)

        if model_id in ("random_forest", "decision_tree"):
            explainer = shap.TreeExplainer(model)
            shap_vals = explainer.shap_values(x_row)
        elif x_background is not None:
            bg = x_background.sample(n=min(40, len(x_background)), random_state=42)
            explainer = shap.KernelExplainer(_make_df_predict_fn(model), bg.values)
            shap_vals = explainer.shap_values(x_row.values, nsamples=60, silent=True)
        else:
            return None, "Training reference background data is missing for KernelSHAP."

        if isinstance(shap_vals, list):
            row_vals = np.asarray(shap_vals[class_idx])[0]
        else:
            arr = np.asarray(shap_vals)
            row_vals = arr[0, :, class_idx] if arr.ndim == 3 else arr[0]

        contributions = [
            {
                "feature": feat,
                "feature_value": round(float(x_row[feat].iloc[0]), 4),
                "value": round(float(val), 6),
            }
            for feat, val in zip(FEATURE_COLUMNS, row_vals)
        ]
        contributions.sort(key=lambda item: abs(item["value"]), reverse=True)
        return contributions, None
    except Exception as exc:
        return None, f"SHAP calculation failed: {exc}"


def compute_local_lime(
    model: Any,
    x_train: pd.DataFrame,
    x_row_values: np.ndarray,
    predicted_class: str,
) -> Tuple[Optional[List[Dict[str, Any]]], Optional[str]]:
    """Compute LIME local surrogate feature rules for the predicted class."""
    if LimeTabularExplainer is None:
        return None, "LIME library is not installed in the backend environment."

    try:
        classes = [str(c) for c in model.classes_]
        if predicted_class not in classes:
            return None, f"Predicted class '{predicted_class}' not found in model classes."
        class_idx = classes.index(predicted_class)

        explainer = LimeTabularExplainer(
            training_data=x_train[FEATURE_COLUMNS].values,
            feature_names=FEATURE_COLUMNS,
            class_names=classes,
            mode="classification",
            random_state=42,
        )
        explanation = explainer.explain_instance(
            data_row=x_row_values,
            predict_fn=_make_df_predict_fn(model),
            labels=(class_idx,),
            num_features=len(FEATURE_COLUMNS),
        )
        rules = explanation.as_list(label=class_idx)
        return [
            {
                "rule": rule,
                "weight": round(float(weight), 6),
                "direction": "supports" if weight >= 0 else "opposes",
            }
            for rule, weight in rules
        ], None
    except Exception as exc:
        return None, f"LIME calculation failed: {exc}"
