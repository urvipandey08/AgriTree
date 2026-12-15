"""Training pipeline for AgriTree: Decision Tree, Random Forest, and KNN."""

import json
import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

from ml.config import (
    ARTIFACTS_DIR,
    DATASET_PATH,
    FEATURE_COLUMNS,
    MODEL_DISPLAY_NAMES,
    MODEL_FILES,
    MODELS_DIR,
    RANDOM_STATE,
    TARGET_COLUMN,
    TEST_SIZE,
)
from ml.evaluation import evaluate_classifier
from ml.explainability import (
    compute_global_shap_for_model,
    export_decision_tree_nodes,
    extract_tree_feature_importance,
)


def train_and_export() -> None:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATASET_PATH}. "
            "Place Crop_recommendation.csv in backend/dataset/ before training."
        )

    df = pd.read_csv(DATASET_PATH)
    expected_cols = set(FEATURE_COLUMNS + [TARGET_COLUMN])
    missing = expected_cols - set(df.columns)
    if missing:
        raise ValueError(f"Dataset is missing required columns: {sorted(missing)}")

    df = df.dropna(subset=FEATURE_COLUMNS + [TARGET_COLUMN]).drop_duplicates()

    X = df[FEATURE_COLUMNS].astype(float)
    y = df[TARGET_COLUMN].astype(str)

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=TEST_SIZE,
        random_state=RANDOM_STATE,
        stratify=y,
    )

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

    # Save training sample & observed ranges for FR-16 validation & LIME/KernelSHAP
    X_train.to_parquet(ARTIFACTS_DIR / "x_train_ref.parquet", index=False) if False else X_train.to_csv(
        ARTIFACTS_DIR / "x_train_ref.csv", index=False
    )

    feature_ranges = {
        col: {
            "min": round(float(X_train[col].min()), 4),
            "max": round(float(X_train[col].max()), 4),
        }
        for col in FEATURE_COLUMNS
    }
    (ARTIFACTS_DIR / "feature_ranges.json").write_text(
        json.dumps(feature_ranges, indent=2), encoding="utf-8"
    )

    models = {
        "decision_tree": DecisionTreeClassifier(random_state=RANDOM_STATE),
        "random_forest": RandomForestClassifier(
            n_estimators=150, random_state=RANDOM_STATE
        ),
        "knn": Pipeline(
            [
                ("scaler", StandardScaler()),
                ("classifier", KNeighborsClassifier(n_neighbors=5)),
            ]
        ),
    }

    class_labels = sorted(y.unique().tolist())
    comparison = []
    confusion_matrices = {}

    for model_id, model in models.items():
        model.fit(X_train, y_train)
        joblib.dump(model, MODEL_FILES[model_id])

        eval_res = evaluate_classifier(
            model=model,
            model_id=model_id,
            model_name=MODEL_DISPLAY_NAMES[model_id],
            x_test=X_test,
            y_test=y_test,
            class_labels=class_labels,
        )
        comparison.append(eval_res["metrics"])
        confusion_matrices[model_id] = eval_res["confusion_matrix"]

    best_row = max(comparison, key=lambda r: (r["f1_score"], r["accuracy"]))
    selected_id = best_row["model_id"]
    joblib.dump(models[selected_id], MODELS_DIR / "selected_model.pkl")

    evaluation_report = {
        "selected_model": MODEL_DISPLAY_NAMES[selected_id],
        "selected_model_id": selected_id,
        "dataset_info": {
            "rows_after_cleaning": int(len(df)),
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
            "num_classes": len(class_labels),
        },
        "comparison": comparison,
        "confusion_matrices": confusion_matrices,
    }
    (ARTIFACTS_DIR / "evaluation_report.json").write_text(
        json.dumps(evaluation_report, indent=2), encoding="utf-8"
    )

    shap_sample = X_test.sample(n=min(60, len(X_test)), random_state=RANDOM_STATE)
    knn_shap_sample = X_test.sample(n=min(25, len(X_test)), random_state=RANDOM_STATE)
    rf_shap = compute_global_shap_for_model(
        models["random_forest"], "random_forest", shap_sample
    )
    dt_shap = compute_global_shap_for_model(
        models["decision_tree"], "decision_tree", shap_sample
    )
    knn_shap = compute_global_shap_for_model(
        models["knn"], "knn", knn_shap_sample, x_background=X_train
    )
    rf_imp = extract_tree_feature_importance(models["random_forest"])
    dt_imp = extract_tree_feature_importance(models["decision_tree"])

    global_explain = {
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
        "decision_tree": export_decision_tree_nodes(models["decision_tree"], max_depth_shown=3),
    }
    (ARTIFACTS_DIR / "global_explain.json").write_text(
        json.dumps(global_explain, indent=2), encoding="utf-8"
    )

    print("Training complete. Evaluation summary:")
    for row in comparison:
        print(
            f" - {row['model_name']}: Accuracy={row['accuracy']:.4f}, F1={row['f1_score']:.4f}"
        )


if __name__ == "__main__":
    train_and_export()
