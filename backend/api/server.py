"""FastAPI server exposing AgriTree ML predictions, evaluation metrics, and XAI data."""

import json
import os
import sys
from pathlib import Path
from typing import List, Literal

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BACKEND_ROOT = Path(__file__).resolve().parent.parent
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from ml.config import (  # noqa: E402
    ARTIFACTS_DIR,
    DATASET_PATH,
    FEATURE_COLUMNS,
    MODEL_FILES,
    RANDOM_STATE,
    TARGET_COLUMN,
    TEST_SIZE,
)
from ml.explainability import (  # noqa: E402
    compute_global_shap_for_model,
    export_decision_tree_nodes,
    extract_tree_feature_importance,
)
from ml.prediction import (  # noqa: E402
    load_feature_ranges,
    predict_consensus_all_models,
    predict_crop_with_explanation,
)

DEFAULT_FRONTEND_ORIGINS = (
    "https://urvipandey08.github.io,"
    "http://localhost:5173,"
    "http://127.0.0.1:5173"
)


def _parse_allowed_origins() -> List[str]:
    raw = os.getenv("FRONTEND_ORIGINS", DEFAULT_FRONTEND_ORIGINS)
    origins: List[str] = []
    for entry in raw.split(","):
        cleaned = entry.strip().rstrip("/")
        if cleaned and cleaned != "*":
            origins.append(cleaned)
    return origins or ["https://urvipandey08.github.io"]


ALLOWED_ORIGINS = _parse_allowed_origins()

app = FastAPI(
    title="AgriTree Explainable Crop Recommendation API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


class CropFeatures(BaseModel):
    N: float = Field(..., ge=0, le=300)
    P: float = Field(..., ge=0, le=300)
    K: float = Field(..., ge=0, le=350)
    ph: float = Field(..., ge=0, le=14)
    temperature: float = Field(..., ge=-10, le=60)
    humidity: float = Field(..., ge=0, le=100)
    rainfall: float = Field(..., ge=0, le=2000)


class PredictRequest(BaseModel):
    features: CropFeatures
    model_name: Literal["decision_tree", "random_forest", "knn"] = "random_forest"


@app.get("/api/health")
def health_check():
    models_loaded = all(path.exists() for path in MODEL_FILES.values())
    eval_path = ARTIFACTS_DIR / "evaluation_report.json"
    default_model = "random_forest"
    if eval_path.exists():
        report = json.loads(eval_path.read_text(encoding="utf-8"))
        default_model = report.get("selected_model_id", "random_forest")

    return {
        "status": "ok",
        "dataset_loaded": DATASET_PATH.exists(),
        "models_loaded": models_loaded,
        "available_models": [k for k, p in MODEL_FILES.items() if p.exists()],
        "default_model": default_model,
        "feature_ranges": load_feature_ranges(),
    }


@app.get("/api/evaluation")
def get_evaluation():
    eval_path = ARTIFACTS_DIR / "evaluation_report.json"
    if not eval_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Evaluation report not generated yet. Run backend/ml/train.py.",
        )
    return json.loads(eval_path.read_text(encoding="utf-8"))


def _build_global_explain_from_saved_models() -> dict:
    """Compute per-model global XAI data using the existing trained .pkl models."""
    models = {k: joblib.load(path) for k, path in MODEL_FILES.items()}
    x_train_path = ARTIFACTS_DIR / "x_train_ref.csv"
    x_train_df = pd.read_csv(x_train_path) if x_train_path.exists() else None

    if DATASET_PATH.exists():
        from sklearn.model_selection import train_test_split

        df = (
            pd.read_csv(DATASET_PATH)
            .dropna(subset=FEATURE_COLUMNS + [TARGET_COLUMN])
            .drop_duplicates()
        )
        X = df[FEATURE_COLUMNS].astype(float)
        y = df[TARGET_COLUMN].astype(str)
        X_train, X_test, _, _ = train_test_split(
            X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE, stratify=y
        )
        if x_train_df is None:
            x_train_df = X_train
        shap_sample = X_test.sample(n=min(60, len(X_test)), random_state=RANDOM_STATE)
        knn_sample = X_test.sample(n=min(25, len(X_test)), random_state=RANDOM_STATE)
    elif x_train_df is not None:
        shap_sample = x_train_df.sample(
            n=min(60, len(x_train_df)), random_state=RANDOM_STATE
        )
        knn_sample = x_train_df.sample(
            n=min(25, len(x_train_df)), random_state=RANDOM_STATE
        )
    else:
        raise HTTPException(
            status_code=404,
            detail="Reference dataset unavailable to compute global SHAP explanations.",
        )

    rf_imp = extract_tree_feature_importance(models["random_forest"])
    dt_imp = extract_tree_feature_importance(models["decision_tree"])
    rf_shap = compute_global_shap_for_model(
        models["random_forest"], "random_forest", shap_sample
    )
    dt_shap = compute_global_shap_for_model(
        models["decision_tree"], "decision_tree", shap_sample
    )
    knn_shap = compute_global_shap_for_model(
        models["knn"], "knn", knn_sample, x_background=x_train_df
    )

    return {
        "feature_importance": rf_imp,
        "feature_importances_by_model": {
            "random_forest": rf_imp,
            "decision_tree": dt_imp,
            "knn": None,
        },
        "shap_summary": rf_shap["mean_importance"] if rf_shap else None,
        "shap_by_model": {
            "random_forest": rf_shap,
            "decision_tree": dt_shap,
            "knn": knn_shap,
        },
        "decision_tree": export_decision_tree_nodes(
            models["decision_tree"], max_depth_shown=3
        ),
    }


@app.get("/api/explain/global")
def get_global_explanations():
    explain_path = ARTIFACTS_DIR / "global_explain.json"
    if explain_path.exists():
        data = json.loads(explain_path.read_text(encoding="utf-8"))
        rf_has_shap = bool(data.get("shap_by_model", {}).get("random_forest"))
        if (
            rf_has_shap
            and data.get("feature_importances_by_model")
            and data.get("shap_summary")
        ):
            return data

    if not all(path.exists() for path in MODEL_FILES.values()):
        raise HTTPException(
            status_code=404,
            detail="Global XAI outputs not generated yet. Run backend/ml/train.py.",
        )

    data = _build_global_explain_from_saved_models()
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    explain_path.write_text(json.dumps(data, indent=2), encoding="utf-8")
    return data


class ConsensusRequest(BaseModel):
    features: CropFeatures


@app.post("/api/predict")
def predict_crop(payload: PredictRequest):
    try:
        return predict_crop_with_explanation(
            features=payload.features.model_dump(),
            model_id=payload.model_name,
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/predict/consensus")
def predict_crop_consensus(payload: ConsensusRequest):
    try:
        return predict_consensus_all_models(features=payload.features.model_dump())
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
