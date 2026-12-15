/**
 * Backend integration client for AgriTree ML & XAI endpoints.
 *
 * Local development defaults to http://localhost:8000 when VITE_API_URL is unset.
 * Production builds require VITE_API_URL to be set to the hosted FastAPI backend URL
 * and must not target localhost.
 *
 * Endpoints:
 *   GET  /api/health            -> { status, models_loaded, dataset_loaded, available_models, feature_ranges }
 *   GET  /api/evaluation        -> { comparison, confusion_matrices, selected_model, dataset_info }
 *   GET  /api/explain/global    -> { feature_importance, feature_importances_by_model, shap_summary, shap_by_model, decision_tree }
 *   POST /api/predict           -> { predicted_crop, model_id, model_label, top_classes, local_shap, local_lime, range_warnings }
 *   POST /api/predict/consensus -> { agreement_type, agreement_label, primary_crop, alternative_crop, predictions, simple_factors }
 */

const RAW_VITE_API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/$/, '');

function isLocalhostUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0)(:\d+)?(\/|$)/i.test(url);
}

const API_BASE_URL = import.meta.env.PROD
  ? RAW_VITE_API_URL && !isLocalhostUrl(RAW_VITE_API_URL)
    ? RAW_VITE_API_URL
    : ''
  : RAW_VITE_API_URL || 'http://localhost:8000';

const CONFIG_ERROR_MESSAGE =
  import.meta.env.PROD && !API_BASE_URL
    ? 'Production backend URL (VITE_API_URL) is not configured or points to localhost.'
    : '';

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

async function requestJson(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error(
      CONFIG_ERROR_MESSAGE || 'Backend API URL (VITE_API_URL) is not configured.'
    );
  }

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
  return API_BASE_URL || 'VITE_API_URL not configured';
}

export async function fetchBackendHealth() {
  if (!API_BASE_URL) {
    return {
      connected: false,
      models_loaded: false,
      dataset_loaded: false,
      config_missing: true,
      error: CONFIG_ERROR_MESSAGE,
    };
  }

  try {
    const data = await requestJson('/api/health', { timeoutMs: 3000 });
    return { connected: true, config_missing: false, ...data };
  } catch (err) {
    return {
      connected: false,
      models_loaded: false,
      dataset_loaded: false,
      config_missing: false,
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
