"""Shared configuration and path definitions for the AgriTree ML pipeline."""

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "dataset" / "Crop_recommendation.csv"
MODELS_DIR = BASE_DIR / "models"
ARTIFACTS_DIR = BASE_DIR / "artifacts"

FEATURE_COLUMNS = [
    "N",
    "P",
    "K",
    "temperature",
    "humidity",
    "ph",
    "rainfall",
]
TARGET_COLUMN = "label"

RANDOM_STATE = 42
TEST_SIZE = 0.2

MODEL_FILES = {
    "decision_tree": MODELS_DIR / "decision_tree.pkl",
    "random_forest": MODELS_DIR / "random_forest.pkl",
    "knn": MODELS_DIR / "knn_pipeline.pkl",
}

MODEL_DISPLAY_NAMES = {
    "decision_tree": "Decision Tree",
    "random_forest": "Random Forest",
    "knn": "K-Nearest Neighbors (KNN)",
}
