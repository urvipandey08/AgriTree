"""Inference and local explanation helper for AgriTree predictions."""

import json
from typing import Any, Dict, List
import joblib
import numpy as np
import pandas as pd

from ml.config import (
    ARTIFACTS_DIR,
    FEATURE_COLUMNS,
    MODEL_DISPLAY_NAMES,
    MODEL_FILES,
)
from ml.explainability import compute_local_lime, compute_local_shap


def load_feature_ranges() -> Dict[str, Dict[str, float]]:
    path = ARTIFACTS_DIR / "feature_ranges.json"
    if not path.exists():
        return {}
    return json.loads(path.read_text(encoding="utf-8"))


def _describe_decision_tree_path(
    model: Any,
    x_df: pd.DataFrame,
    ordered_values: List[float],
    max_rules: int = 4,
) -> str:
    """Summarize the actual decision path traversed in DecisionTreeClassifier."""
    tree = model.tree_
    node_indicator = model.decision_path(x_df)
    node_index = node_indicator.indices[
        node_indicator.indptr[0] : node_indicator.indptr[1]
    ]
    rules: List[str] = []
    for node_id in node_index:
        if tree.children_left[node_id] == tree.children_right[node_id]:
            continue
        feat_idx = int(tree.feature[node_id])
        feat_name = FEATURE_COLUMNS[feat_idx]
        threshold = float(tree.threshold[node_id])
        val = ordered_values[feat_idx]
        op = "<=" if val <= threshold else ">"
        rules.append(f"{feat_name} ({val:g} {op} {threshold:.2f})")
    depth = max(0, len(node_index) - 1)
    if not rules:
        return f"Evaluated a depth-{depth} decision path."
    shown = ", ".join(rules[-max_rules:])
    prefix = "Key path splits" if len(rules) <= max_rules else f"Final {max_rules} of {depth} path splits"
    return f"{prefix}: {shown}."


def _build_explanation_summary(
    model: Any,
    model_id: str,
    predicted_crop: str,
    top_classes: List[Dict[str, Any]],
    x_df: pd.DataFrame,
    ordered_values: List[float],
    local_shap: Any,
) -> str:
    model_label = MODEL_DISPLAY_NAMES[model_id]

    if local_shap:
        top_factors = [
            f"{item['feature']} ({'+' if item['value'] >= 0 else ''}{item['value']:.3f})"
            for item in local_shap[:3]
        ]
        return (
            f"Predicted '{predicted_crop}' using {model_label}. "
            f"Top SHAP drivers: {', '.join(top_factors)}."
        )

    top_score_text = ""
    if top_classes:
        lead = top_classes[0]
        parts = [f"{lead['crop']} ({lead['score'] * 100:.1f}%)"]
        for alt in top_classes[1:]:
            if alt["score"] > 0:
                parts.append(f"{alt['crop']} ({alt['score'] * 100:.1f}%)")
        top_score_text = ", ".join(parts)

    if model_id == "decision_tree":
        path_detail = _describe_decision_tree_path(model, x_df, ordered_values)
        return (
            f"Predicted '{predicted_crop}' using {model_label} via threshold rules. "
            f"{path_detail}"
        )

    if model_id == "random_forest":
        n_trees = getattr(model, "n_estimators", "multiple")
        score_note = f" Ensemble vote distribution: {top_score_text}." if top_score_text else ""
        return (
            f"Predicted '{predicted_crop}' using {model_label} across {n_trees} decision trees."
            f"{score_note}"
        )

    if model_id == "knn":
        knn_step = model.named_steps.get("classifier") if hasattr(model, "named_steps") else model
        n_neighbors = getattr(knn_step, "n_neighbors", 5)
        score_note = f" Nearest-neighbor vote share: {top_score_text}." if top_score_text else ""
        return (
            f"Predicted '{predicted_crop}' using {model_label} by comparing standardized "
            f"soil and weather distances to the {n_neighbors} closest training observations."
            f"{score_note}"
        )

    return f"Predicted '{predicted_crop}' using {model_label}."


def predict_crop_with_explanation(
    features: Dict[str, float],
    model_id: str = "random_forest",
) -> Dict[str, Any]:
    if model_id not in MODEL_FILES:
        raise ValueError(f"Unsupported model_id '{model_id}'.")

    model_path = MODEL_FILES[model_id]
    if not model_path.exists():
        raise FileNotFoundError(
            f"Trained model artifact missing at {model_path}. Run backend/ml/train.py first."
        )

    model = joblib.load(model_path)
    ordered_values = [float(features[col]) for col in FEATURE_COLUMNS]
    x_df = pd.DataFrame([ordered_values], columns=FEATURE_COLUMNS)

    predicted_crop = str(model.predict(x_df)[0])

    top_classes: List[Dict[str, Any]] = []
    if hasattr(model, "predict_proba"):
        probs = model.predict_proba(x_df)[0]
        classes = [str(c) for c in model.classes_]
        ranked = sorted(
            zip(classes, probs), key=lambda pair: float(pair[1]), reverse=True
        )[:3]
        top_classes = [
            {"crop": crop, "score": round(float(score), 6)} for crop, score in ranked
        ]

    ranges = load_feature_ranges()
    range_warnings = {}
    for col, val in zip(FEATURE_COLUMNS, ordered_values):
        if col in ranges:
            rmin, rmax = ranges[col]["min"], ranges[col]["max"]
            if val < rmin or val > rmax:
                range_warnings[col] = (
                    f"{col}={val} falls outside observed training range ({rmin}–{rmax})."
                )

    x_train_path = ARTIFACTS_DIR / "x_train_ref.csv"
    x_train_df = pd.read_csv(x_train_path) if x_train_path.exists() else None

    local_shap, shap_error = compute_local_shap(
        model=model,
        model_id=model_id,
        x_row=x_df,
        predicted_class=predicted_crop,
        x_background=x_train_df,
    )
    if x_train_df is not None:
        local_lime, lime_error = compute_local_lime(
            model=model,
            x_train=x_train_df,
            x_row_values=np.array(ordered_values, dtype=float),
            predicted_class=predicted_crop,
        )
    else:
        local_lime, lime_error = None, "Training reference data is unavailable for LIME."

    explanation_summary = _build_explanation_summary(
        model=model,
        model_id=model_id,
        predicted_crop=predicted_crop,
        top_classes=top_classes,
        x_df=x_df,
        ordered_values=ordered_values,
        local_shap=local_shap,
    )

    return {
        "predicted_crop": predicted_crop,
        "model_id": model_id,
        "model_label": MODEL_DISPLAY_NAMES[model_id],
        "top_classes": top_classes,
        "local_shap": local_shap,
        "local_lime": local_lime,
        "shap_error": shap_error,
        "lime_error": lime_error,
        "range_warnings": range_warnings,
        "explanation_summary": explanation_summary,
    }


_SIMPLE_FEATURE_LABELS = {
    "N": ("Nitrogen", "kg/ha"),
    "P": ("Phosphorus", "kg/ha"),
    "K": ("Potassium", "kg/ha"),
    "ph": ("Soil pH", ""),
    "temperature": ("Temperature", "°C"),
    "humidity": ("Humidity", "%"),
    "rainfall": ("Rainfall", "mm"),
}


def _translate_shap_to_simple_factors(
    local_shap: Any,
    limit: int = 3,
) -> List[Dict[str, str]]:
    """Translate genuine local SHAP drivers into plain-English statements without inventing causes."""
    if not local_shap:
        return []

    factors: List[Dict[str, str]] = []
    for item in local_shap[:limit]:
        feat = item["feature"]
        val = item["feature_value"]
        shap_val = float(item["value"])
        label, unit = _SIMPLE_FEATURE_LABELS.get(feat, (feat, ""))
        val_str = f"{val:g} {unit}".strip()
        if shap_val >= 0:
            text = f"{label} ({val_str}) supported this crop suggestion."
            direction = "positive"
        else:
            text = f"{label} ({val_str}) weighed slightly against this crop compared to alternatives."
            direction = "negative"
        factors.append(
            {
                "feature": feat,
                "label": label,
                "value": val_str,
                "direction": direction,
                "description": text,
            }
        )
    return factors


def predict_consensus_all_models(features: Dict[str, float]) -> Dict[str, Any]:
    """Run all three existing trained models and compute honest consensus without averaging scores."""
    model_order = ("random_forest", "decision_tree", "knn")
    predictions: Dict[str, Dict[str, Any]] = {}
    vote_counts: Dict[str, int] = {}

    for model_id in model_order:
        res = predict_crop_with_explanation(features=features, model_id=model_id)
        predictions[model_id] = res
        crop = res["predicted_crop"]
        vote_counts[crop] = vote_counts.get(crop, 0) + 1

    ranked_votes = sorted(vote_counts.items(), key=lambda kv: kv[1], reverse=True)
    top_crop, top_count = ranked_votes[0]

    if top_count == 3:
        agreement_type = "unanimous"
        agreement_label = "All 3 models agree."
        agreement_summary = (
            f"All three prediction models independently suggested {top_crop} for your soil and weather inputs."
        )
        primary_crop = top_crop
        alternative_crop = None
        reference_model_id = "random_forest"
    elif top_count == 2:
        agreement_type = "majority"
        agreement_label = "2 out of 3 models agree."
        alternative_crop = ranked_votes[1][0]
        agreeing_models = [
            predictions[m]["model_label"]
            for m in model_order
            if predictions[m]["predicted_crop"] == top_crop
        ]
        other_model = [
            predictions[m]["model_label"]
            for m in model_order
            if predictions[m]["predicted_crop"] == alternative_crop
        ][0]
        agreement_summary = (
            f"{agreeing_models[0]} and {agreeing_models[1]} suggested {top_crop}, "
            f"while {other_model} suggested {alternative_crop} as an alternative."
        )
        primary_crop = top_crop
        reference_model_id = next(
            m for m in model_order if predictions[m]["predicted_crop"] == top_crop
        )
    else:
        agreement_type = "split"
        agreement_label = "No clear agreement between models."
        agreement_summary = (
            "Each model suggested a different crop for these conditions, so no single crop is forced. "
            "Review all three options below and check local farming conditions."
        )
        primary_crop = None
        alternative_crop = None
        reference_model_id = "random_forest"

    ref_pred = predictions[reference_model_id]
    simple_factors = _translate_shap_to_simple_factors(ref_pred.get("local_shap"))

    return {
        "agreement_type": agreement_type,
        "agreement_label": agreement_label,
        "agreement_summary": agreement_summary,
        "primary_crop": primary_crop,
        "alternative_crop": alternative_crop,
        "vote_counts": vote_counts,
        "reference_model_id": reference_model_id,
        "simple_factors": simple_factors,
        "range_warnings": ref_pred.get("range_warnings", {}),
        "predictions": predictions,
    }
