# AgriTree — Explainable AI-Based Crop Recommendation System

**"Smarter Crop Recommendations, Made Simple."**

AgriTree is an Explainable AI crop recommendation platform featuring **Farmer Mode** (guided 3-step input wizard + 3-model consensus suggestions), **Expert Mode** (Decision Tree, Random Forest, KNN, nested evaluation views, SHAP, LIME, and Decision Tree visualization), and full **English + Hindi (हिन्दी)** bilingual support.

- **Production Frontend (GitHub Pages)**: https://urvipandey08.github.io/AgriTree/
- **Source Repository**: https://github.com/urvipandey08/AgriTree

---

## Project Architecture

```text
AgriTree/
├── .github/workflows/
│   └── deploy.yml                # Automated build & deployment to GitHub Pages
├── render.yaml                   # Render Blueprint for hosting the FastAPI backend
├── vite.config.js                # Configured with base: '/AgriTree/'
├── .env.example                  # Frontend env template (VITE_API_URL)
├── public/images/                # Agricultural hero & soil imagery
├── src/
│   ├── i18n/                     # Centralized English & Hindi dictionaries + LanguageContext
│   ├── components/               # ModeLanding, FarmerMode, CropRecommendation,
│   │                             # MLInsights (nested), ExplainableAI (nested), Navbar, Footer, etc.
│   ├── constants/agritreeData.js # Feature schemas, units & presets
│   ├── services/api.js           # Backend REST client (localhost in dev, VITE_API_URL in prod)
│   └── utils/validation.js       # Numeric validation & observed-range warnings
└── backend/
    ├── .env.example              # Backend env template (FRONTEND_ORIGINS)
    ├── dataset/                  # Crop_recommendation.csv (2,200 rows, 22 crops)
    ├── models/                   # Pre-trained .pkl models (decision_tree, random_forest, knn_pipeline)
    ├── artifacts/                # Precomputed evaluation_report.json, global_explain.json, feature_ranges.json
    ├── ml/
    │   ├── config.py             # Shared feature schema & paths
    │   ├── train.py              # Stratified training & artifact generation
    │   ├── evaluation.py         # Held-out accuracy, precision, recall, F1 & confusion matrices
    │   ├── explainability.py     # Feature importance, Decision Tree export, SHAP & LIME
    │   └── prediction.py         # Single-model & 3-model consensus inference + local XAI
    ├── api/server.py             # FastAPI server with env-driven CORS
    └── requirements.txt          # Pinned Python >=3.12 dependencies matching saved .pkl models
```

---

## Local Development Setup

### 1. Local Backend (FastAPI)

Requires **Python 3.12+** (the saved `.pkl` models were serialized with `scikit-learn==1.10.0` and NumPy 2.x).

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate
pip install -r requirements.txt
uvicorn api.server:app --reload --port 8000
```

Verify locally at `http://localhost:8000/api/health`.

> Re-training is **not** required for deployment because trained `.pkl` files and precomputed artifacts (`evaluation_report.json`, `global_explain.json`, `feature_ranges.json`, `x_train_ref.csv`) are already present.

### 2. Local Frontend (React + Vite)

```bash
npm install
npm run dev
```

Open `http://localhost:5173/AgriTree/`. In local development (`import.meta.env.DEV`), `src/services/api.js` defaults to `http://localhost:8000` unless overridden by `VITE_API_URL`.

---

## Environment Variables

| Scope | Variable | Example / Default | Purpose |
|---|---|---|---|
| Frontend (GitHub Variable) | `VITE_API_URL` | `https://<your-render-service>.onrender.com` | Base URL of the hosted FastAPI backend (required for production builds; localhost is rejected in production). |
| Backend (Render Env Var) | `FRONTEND_ORIGINS` | `https://urvipandey08.github.io,http://localhost:5173` | Comma-separated allowed CORS origins (no trailing slashes, no wildcard `*`). |
| Backend (Render Env Var) | `PYTHON_VERSION` | `3.12.8` | Ensures Python `>=3.12` compatibility with `scikit-learn==1.10.0` and `numpy==2.5.5`. |

---

## Production Deployment

GitHub Pages serves static frontend assets only, so the FastAPI backend must be hosted separately on **Render**.

### Step 1: Deploy the Backend on Render

1. Sign in to [Render](https://render.com/) and connect your GitHub account (`urvipandey08/AgriTree`).
2. **Option A (Recommended — Blueprint via `render.yaml`)**:
   - Click **New +** → **Blueprint**, select the `urvipandey08/AgriTree` repository, and confirm the `agritree-api` web service defined in `render.yaml`.
3. **Option B (Manual Web Service)**:
   - Click **New +** → **Web Service** → select `urvipandey08/AgriTree`.
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn api.server:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path**: `/api/health`
   - Add Environment Variables:
     - `PYTHON_VERSION` = `3.12.8`
     - `FRONTEND_ORIGINS` = `https://urvipandey08.github.io,http://localhost:5173`
4. Wait for the Render deploy to finish, then copy your assigned service URL from the top of the Render dashboard (e.g. `https://<your-service-name>.onrender.com`).

### Step 2: Verify the Live Backend

Open or `curl` these endpoints on your Render URL:
- `GET https://<your-service-name>.onrender.com/api/health` → expect `"status": "ok"` and `"models_loaded": true`.
- `GET https://<your-service-name>.onrender.com/api/evaluation` → expect saved metrics and confusion matrices.
- `GET https://<your-service-name>.onrender.com/api/explain/global` → expect precomputed global SHAP, feature importance, and Decision Tree nodes.

### Step 3: Set `VITE_API_URL` in GitHub

1. Open your repository on GitHub: `https://github.com/urvipandey08/AgriTree`.
2. Go to **Settings** → **Secrets and variables** → **Actions** → **Variables** tab.
3. Click **New repository variable**.
4. Name: `VITE_API_URL`
5. Value: your Render backend URL **without a trailing slash** (e.g. `https://<your-service-name>.onrender.com`).
6. Save the variable.

### Step 4: Enable GitHub Pages via GitHub Actions

1. Go to **Settings** → **Pages** in your GitHub repository.
2. Under **Build and deployment** → **Source**, select **GitHub Actions**.
3. Push to `main` (or trigger **Actions** → **Deploy AgriTree Frontend to GitHub Pages** → **Run workflow**).
4. Once the workflow succeeds, the live site is available at:
   **https://urvipandey08.github.io/AgriTree/**

---

## Troubleshooting

- **"API Offline" / Network Error on GitHub Pages**:
  - Confirm `VITE_API_URL` is set under GitHub **Variables** (not Secrets) without a trailing `/`.
  - Re-run the GitHub Actions workflow after adding or changing `VITE_API_URL` (Vite bakes `VITE_*` variables into the bundle at build time).
  - Note: Render's free tier spins down after inactivity; the first request after idle may take ~30–60 seconds to wake up.
- **CORS Blocked in Browser Console**:
  - Verify `FRONTEND_ORIGINS` on Render includes `https://urvipandey08.github.io` (origin only, without `/AgriTree/`).
- **Pickle / Scikit-learn Version Error on Backend**:
  - Verify Render uses `PYTHON_VERSION=3.12.8` and installed the pinned versions from `backend/requirements.txt` (`scikit-learn==1.10.0`, `numpy==2.5.5`).

---

## Dataset & Licensing Notice

- The dataset in `backend/dataset/Crop_recommendation.csv` corresponds to the public Kaggle Crop Recommendation Dataset (`atharvaingle/crop-recommendation-dataset`). No separate `LICENSE` file is currently present in the repository; confirm dataset redistribution terms before publishing commercial derivatives.
