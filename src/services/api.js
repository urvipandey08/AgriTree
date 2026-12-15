/**
 * Backend integration client for AgriTree ML & XAI endpoints.
 *
 * Expected API Base URL: VITE_API_URL (defaults to http://localhost:8000)
 * Endpoints:
 *   GET  /api/health       -> { status, models_loaded, dataset_loaded, available_models, feature_ranges }
 *   GET  /api/evaluation   -> { models, comparison, confusion_matrices, selected_model, dataset_info }
 *   GET  /api/explain/global -> { feature_importance, shap_summary, decision_tree }
 *   POST /api/predict      -> { predicted_crop, model_used, top_classes, local_shap, local_lime, range_warnings }
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

async function requestJson(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 6000);
  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();

  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeout);
      const abortErr = new Error('Request aborted');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      let detail = `Request failed with status ${response.status}`;
      try {
        const errBody = await response.json();
        detail = errBody.detail || errBody.message || detail;
      } catch {
        // Ignore JSON parse failure
      }
      throw new Error(detail);
    }

    return await response.json();
  } finally {
    clearTimeout(timeout);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export async function fetchBackendHealth() {
  try {
    const data = await requestJson('/api/health', { timeoutMs: 3000 });
    return { connected: true, ...data };
  } catch (err) {
    return {
      connected: false,
      models_loaded: false,
      dataset_loaded: false,
      error: err.name === 'AbortError' ? 'Connection timed out' : err.message,
    };
  }
}

export async function fetchEvaluationMetrics() {
  return requestJson('/api/evaluation', { timeoutMs: 5000 });
}

export async function fetchGlobalExplanations() {
  return requestJson('/api/explain/global', { timeoutMs: 6000 });
}

export async function submitCropPrediction(
  features,
  modelName = 'random_forest',
  signal = undefined
) {
  return requestJson('/api/predict', {
    method: 'POST',
    body: JSON.stringify({
      features,
      model_name: modelName,
    }),
    timeoutMs: 12000,
    signal,
  });
}

export async function submitConsensusPrediction(features, signal = undefined) {
  return requestJson('/api/predict/consensus', {
    method: 'POST',
    body: JSON.stringify({ features }),
    timeoutMs: 18000,
    signal,
  });
}
