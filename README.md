# AgriTree — Explainable AI-Based Crop Recommendation System

**"Grow Smarter. Choose Better."**

AgriTree is an explainable machine learning platform that recommends suitable crops from seven soil and climatic inputs (`N`, `P`, `K`, `ph`, `temperature`, `humidity`, `rainfall`) and explains **why** each prediction was made using **SHAP**, **LIME**, **Random Forest Feature Importance**, and **Decision Tree Visualization**.

---

## Project Architecture

```text
AgriTree/
├── public/images/                # Agricultural hero & soil imagery
├── src/
│   ├── components/               # Modular UI sections (Navbar, Hero, About, Features,
│   │                             # HowItWorks, CropRecommendation, MLInsights,
│   │                             # ExplainableAI, TechStack, ResponsibleAI, Team, Footer)
│   ├── constants/agritreeData.js # Feature schemas, units, presets & team placeholders
│   ├── hooks/useReveal.js        # Scroll-reveal animation hook
│   ├── services/api.js           # Backend ML & XAI REST client
│   └── utils/validation.js       # Numeric validation & observed-range warnings (FR-16)
└── backend/
    ├── dataset/                  # Place Crop_recommendation.csv here
    ├── models/                   # Exported .pkl pipelines (generated on train)
    ├── artifacts/                # Evaluation JSON, global XAI JSON & ranges (generated on train)
    ├── ml/
    │   ├── config.py             # Shared feature schema & paths
    │   ├── train.py              # Leakage-free stratified training & artifact export
    │   ├── evaluation.py         # Accuracy, precision, recall, F1 & confusion matrices
    │   ├── explainability.py     # Feature importance, Tree export, SHAP & LIME
    │   └── prediction.py         # Inference + top-3 model scores + local XAI
    ├── api/server.py             # FastAPI server exposing /api/health, /api/evaluation,
    │                             # /api/explain/global, and /api/predict
    └── requirements.txt
```

---

## Running the Frontend

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

When no trained model backend is connected, the frontend clearly operates in **Integration / Demo-Pending Mode** without fabricating predictions, accuracy numbers, or SHAP/LIME scores.

---

## Connecting Trained ML Models & Live XAI

1. Place `Crop_recommendation.csv` inside `backend/dataset/`.
2. Install Python dependencies (recommended Python 3.11 or 3.12 virtual environment):
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
3. Train Decision Tree, Random Forest, and KNN (with training-only `StandardScaler` pipeline) and export evaluation & XAI artifacts:
   ```bash
   python -m ml.train
   ```
4. Start the FastAPI inference server:
   ```bash
   uvicorn api.server:app --reload --port 8000
   ```
5. Reload the frontend (`http://localhost:5173`). The navbar indicator switches to **ML API Live**, and all predictions, metrics, confusion matrices, SHAP, LIME, feature importance, and Decision Tree visuals populate directly from the trained Scikit-learn models.
