import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Sprout,
  Thermometer,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
  RotateCcw,
  Download,
  ArrowDownRight,
  ServerOff,
  Sliders,
  Info,
} from 'lucide-react';
import {
  SOIL_PARAMETERS,
  WEATHER_PARAMETERS,
  ALL_PARAMETERS,
  INPUT_PRESETS,
  ML_MODELS,
} from '../constants/agritreeData';
import { validateCropInputs } from '../utils/validation';
import { submitCropPrediction, getApiBaseUrl } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

const EMPTY_VALUES = {
  N: '',
  P: '',
  K: '',
  ph: '',
  temperature: '',
  humidity: '',
  rainfall: '',
};

const PRESET_LABEL_KEYS = {
  'humid-monsoon': 'presets.humidMonsoon',
  'balanced-loam': 'presets.balancedLoam',
  'potassium-rich': 'presets.potassiumRich',
};

export default function CropRecommendation({
  apiStatus,
  selectedModel,
  onModelChange,
  values: controlledValues,
  onValuesChange,
  result: controlledResult,
  onResultChange,
  onPredictionComplete,
  onExploreExplainability,
}) {
  const { lang, t, translateCrop, translateFeature, translateModelName } = useLanguage();

  const [localValues, setLocalValues] = useState(EMPTY_VALUES);
  const [localResult, setLocalResult] = useState(null);
  const values = controlledValues !== undefined ? controlledValues : localValues;
  const setValues = onValuesChange || setLocalValues;
  const result = controlledResult !== undefined ? controlledResult : localResult;
  const setResult = onResultChange || setLocalResult;

  const [fieldErrors, setFieldErrors] = useState({});
  const [rangeWarnings, setRangeWarnings] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const observedRanges = apiStatus?.feature_ranges || null;
  const hasSubmittedRef = useRef(Boolean(result));
  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef(null);
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const activeResultModelRef = useRef(
    result ? result.model_id || result.model_used || null : null
  );

  useEffect(() => {
    if (result) {
      hasSubmittedRef.current = true;
      activeResultModelRef.current = result.model_id || result.model_used || null;
    }
  }, [result]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Re-translate active validation errors/warnings on language change
  useEffect(() => {
    const check = validateCropInputs(valuesRef.current, observedRanges, t);
    setRangeWarnings(check.warnings);
    setFieldErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const updated = {};
      for (const k of Object.keys(prev)) {
        if (check.errors[k]) updated[k] = check.errors[k];
      }
      return updated;
    });
  }, [lang, observedRanges, t]);

  const executePrediction = useCallback(
    async (parsedInputs, warnings, modelId) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const reqId = ++requestSeqRef.current;
      setSubmitError('');

      if (!apiStatus?.models_loaded) {
        const pendingResult = {
          mode: 'demo_awaiting_model',
          model_id: modelId,
          model_used: modelId,
          inputs: parsedInputs,
          range_warnings: warnings,
          timestamp: new Date().toISOString(),
        };
        activeResultModelRef.current = modelId;
        setResult(pendingResult);
        if (onPredictionComplete) onPredictionComplete(pendingResult);
        return;
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      activeResultModelRef.current = null;
      setResult(null);
      if (onPredictionComplete) onPredictionComplete(null);
      setIsSubmitting(true);

      try {
        const response = await submitCropPrediction(
          parsedInputs,
          modelId,
          controller.signal
        );
        if (reqId !== requestSeqRef.current) return;

        const liveResult = {
          mode: 'live',
          ...response,
          inputs: parsedInputs,
          range_warnings:
            response.range_warnings && Object.keys(response.range_warnings).length > 0
              ? response.range_warnings
              : warnings,
          timestamp: new Date().toISOString(),
        };
        activeResultModelRef.current = response.model_id || modelId;
        setResult(liveResult);
        if (onPredictionComplete) onPredictionComplete(liveResult);
      } catch (err) {
        if (err?.name === 'AbortError' || reqId !== requestSeqRef.current) {
          return;
        }
        setSubmitError(err.message || t('expert.predictErrorFallback'));
      } finally {
        if (reqId === requestSeqRef.current) {
          setIsSubmitting(false);
        }
      }
    },
    [apiStatus?.models_loaded, onPredictionComplete, setResult, t]
  );

  useEffect(() => {
    if (!hasSubmittedRef.current) return;
    if (activeResultModelRef.current === selectedModel) return;

    const validation = validateCropInputs(valuesRef.current, observedRanges, t);
    setFieldErrors(validation.errors);
    setRangeWarnings(validation.warnings);

    if (!validation.isValid) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      activeResultModelRef.current = null;
      setResult(null);
      if (onPredictionComplete) onPredictionComplete(null);
      return;
    }

    executePrediction(validation.parsed, validation.warnings, selectedModel);
  }, [selectedModel, observedRanges, executePrediction, onPredictionComplete, setResult, t]);

  const invalidateStaleResult = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    requestSeqRef.current += 1;
    hasSubmittedRef.current = false;
    activeResultModelRef.current = null;
    setIsSubmitting(false);
    setResult(null);
    if (onPredictionComplete) onPredictionComplete(null);
  };

  const handleChange = (key, rawValue) => {
    const next = { ...values, [key]: rawValue };
    setValues(next);
    if (result || hasSubmittedRef.current) {
      invalidateStaleResult();
    }
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
    const check = validateCropInputs(next, observedRanges, t);
    setRangeWarnings(check.warnings);
  };

  const applyPreset = (presetValues) => {
    setValues(presetValues);
    if (result || hasSubmittedRef.current) {
      invalidateStaleResult();
    }
    const check = validateCropInputs(presetValues, observedRanges, t);
    setFieldErrors({});
    setRangeWarnings(check.warnings);
    setSubmitError('');
  };

  const handleReset = () => {
    invalidateStaleResult();
    setValues(EMPTY_VALUES);
    setFieldErrors({});
    setRangeWarnings({});
    setSubmitError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const validation = validateCropInputs(values, observedRanges, t);
    setFieldErrors(validation.errors);
    setRangeWarnings(validation.warnings);

    if (!validation.isValid) {
      return;
    }

    hasSubmittedRef.current = true;
    await executePrediction(validation.parsed, validation.warnings, selectedModel);
  };

  const handleDownloadReport = () => {
    if (!result) return;
    const payload = {
      ...result,
      language: lang,
      predicted_crop_display: result.predicted_crop
        ? translateCrop(result.predicted_crop)
        : undefined,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agritree-prediction-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const selectedModelMeta =
    ML_MODELS.find((m) => m.id === selectedModel) || ML_MODELS[0];

  return (
    <section
      id="recommend"
      className="py-12 lg:py-16 bg-gradient-to-b from-ivory to-ivory-warm/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest text-lime-fresh text-xs font-bold uppercase tracking-wider mb-2">
            <Sprout className="w-3.5 h-3.5" />
            <span>{t('expert.sectionTag')}</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
            {t('expert.heading')}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-charcoal-muted">
            {t('expert.subheading')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-card space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-ivory-border">
              <div>
                <h3 className="text-base font-bold text-charcoal">
                  {t('expert.formTitle')}
                </h3>
                <p className="text-xs text-charcoal-subtle">{t('expert.formSub')}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {INPUT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.values)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-ivory hover:bg-forest-50 text-forest border border-ivory-border transition-colors"
                  >
                    {t(PRESET_LABEL_KEYS[preset.id] || preset.label)}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-charcoal-muted hover:text-charcoal hover:bg-ivory transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t('common.reset')}</span>
                </button>
              </div>
            </div>

            {/* Soil Parameters */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-forest-50 text-forest flex items-center justify-center">
                  <Sprout className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-charcoal uppercase tracking-wide">
                  {t('expert.soilGroup')}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {SOIL_PARAMETERS.map((param) => (
                  <ParameterInput
                    key={param.key}
                    param={param}
                    value={values[param.key]}
                    error={fieldErrors[param.key]}
                    warning={rangeWarnings[param.key]}
                    observedRange={observedRanges?.[param.key]}
                    onChange={(val) => handleChange(param.key, val)}
                    t={t}
                  />
                ))}
              </div>
            </div>

            {/* Weather Parameters */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-lime-fresh/35 text-forest flex items-center justify-center">
                  <Thermometer className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-charcoal uppercase tracking-wide">
                  {t('expert.weatherGroup')}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {WEATHER_PARAMETERS.map((param) => (
                  <ParameterInput
                    key={param.key}
                    param={param}
                    value={values[param.key]}
                    error={fieldErrors[param.key]}
                    warning={rangeWarnings[param.key]}
                    observedRange={observedRanges?.[param.key]}
                    onChange={(val) => handleChange(param.key, val)}
                    t={t}
                  />
                ))}
              </div>
            </div>

            {/* Model Selector */}
            <div className="bg-ivory/70 rounded-2xl p-3.5 border border-ivory-border">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-forest" />
                  <span className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    {t('expert.modelSelector')}
                  </span>
                </div>
                <span className="text-[11px] text-charcoal-subtle">
                  {t('expert.consistentPrep')}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {ML_MODELS.map((m) => {
                  const active = selectedModel === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onModelChange(m.id)}
                      className={`text-left px-3 py-2 rounded-xl border text-xs transition-all ${
                        active
                          ? 'bg-forest text-white border-forest shadow-sm'
                          : 'bg-white text-charcoal border-ivory-border hover:border-sage'
                      }`}
                    >
                      <div className="font-bold truncate">{t(`models.${m.id}.name`)}</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          active ? 'text-lime-fresh' : 'text-charcoal-subtle'
                        }`}
                      >
                        {t(`models.${m.id}.tag`)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm"
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-forest text-white font-bold text-sm sm:text-base shadow-soft hover:bg-forest-700 hover:shadow-elevated active:scale-[0.99] disabled:opacity-60 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-lime-fresh" />
                  <span>{t('expert.runningBtn')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-lime-fresh" />
                  <span>{t('expert.generateBtn')}</span>
                </>
              )}
            </button>
          </form>

          {/* Right 5 cols: Result Card */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-card">
              {isSubmitting ? (
                <LoadingResultState selectedModelMeta={selectedModelMeta} t={t} />
              ) : result &&
                result.mode === 'demo_awaiting_model' &&
                result.model_used === selectedModel ? (
                <DemoAwaitingModelCard
                  result={result}
                  selectedModelMeta={selectedModelMeta}
                  onDownload={handleDownloadReport}
                  t={t}
                />
              ) : result &&
                result.mode === 'live' &&
                result.model_id === selectedModel ? (
                <LivePredictionCard
                  result={result}
                  lang={lang}
                  onDownload={handleDownloadReport}
                  onExploreExplainability={onExploreExplainability}
                  t={t}
                  translateCrop={translateCrop}
                  translateFeature={translateFeature}
                  translateModelName={translateModelName}
                />
              ) : (
                <EmptyResultState
                  apiStatus={apiStatus}
                  selectedModelMeta={selectedModelMeta}
                  t={t}
                />
              )}
            </div>

            {Object.keys(rangeWarnings).length > 0 && (
              <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>{t('expert.outOfRangeTitle')}</span>
                </div>
                <ul className="space-y-1 text-[11px] text-amber-900/90 list-disc pl-4">
                  {Object.entries(rangeWarnings).map(([key, msg]) => (
                    <li key={key}>{msg}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ParameterInput({ param, value, error, warning, observedRange, onChange, t }) {
  const obsMin = observedRange?.min ?? param.observedMin;
  const obsMax = observedRange?.max ?? param.observedMax;
  const label = t(`params.${param.key}.label`);
  const unit = t(`params.${param.key}.unit`);
  const placeholder = t(`params.${param.key}.placeholder`);

  return (
    <div className="flex flex-col">
      <div className="flex items-baseline justify-between gap-1 mb-1">
        <label
          htmlFor={`input-${param.key}`}
          className="text-xs font-bold text-charcoal truncate"
        >
          {label}
        </label>
        <span className="text-[10px] font-medium text-charcoal-subtle shrink-0">
          {unit}
        </span>
      </div>
      <input
        id={`input-${param.key}`}
        type="number"
        step={param.step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`w-full px-3 py-2 rounded-xl border text-sm font-medium bg-ivory/40 focus:bg-white focus:outline-none focus:ring-2 transition-all ${
          error
            ? 'border-red-400 focus:ring-red-200 text-red-900'
            : warning
            ? 'border-amber-400 focus:ring-amber-200 text-charcoal'
            : 'border-ivory-border focus:border-forest focus:ring-forest/15 text-charcoal'
        }`}
      />
      <div className="mt-1 min-h-[14px]">
        {error ? (
          <p className="text-[10px] font-medium text-red-600">{error}</p>
        ) : warning ? (
          <p className="text-[10px] font-medium text-amber-700">
            {t('validation.outsideShort', { min: obsMin, max: obsMax })}
          </p>
        ) : (
          <p className="text-[10px] text-charcoal-subtle">
            {t('validation.rangeLabel', { min: obsMin, max: obsMax })}
          </p>
        )}
      </div>
    </div>
  );
}

function LoadingResultState({ selectedModelMeta, t }) {
  const name = t(`models.${selectedModelMeta.id}.name`);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-forest bg-forest-50 px-3 py-1 rounded-full">
          {t('expert.predictionOutput')}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-forest-50 text-forest">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>{t('expert.predictingBadge')}</span>
        </span>
      </div>

      <div className="rounded-2xl bg-ivory p-6 border border-ivory-border text-center space-y-2.5">
        <div className="w-11 h-11 rounded-2xl bg-forest text-lime-fresh flex items-center justify-center mx-auto shadow-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
        </div>
        <h3 className="text-sm font-bold text-charcoal">
          {t('expert.runningModel', { name })}
        </h3>
        <p className="text-xs text-charcoal-muted">{t('expert.runningModelSub')}</p>
      </div>
    </div>
  );
}

function EmptyResultState({ apiStatus, selectedModelMeta, t }) {
  const name = t(`models.${selectedModelMeta.id}.name`);
  const summary = t(`models.${selectedModelMeta.id}.summary`);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-forest bg-forest-50 px-3 py-1 rounded-full">
          {t('expert.predictionOutput')}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
            apiStatus?.models_loaded
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-800'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              apiStatus?.models_loaded ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span>
            {apiStatus?.models_loaded
              ? t('expert.modelReady')
              : t('expert.apiDisconnected')}
          </span>
        </span>
      </div>

      <div className="rounded-2xl bg-ivory p-5 border border-dashed border-sage/60 text-center space-y-2">
        <div className="w-10 h-10 rounded-xl bg-white shadow-sm border border-ivory-border text-forest flex items-center justify-center mx-auto">
          <Sprout className="w-5 h-5" />
        </div>
        <h3 className="text-sm font-bold text-charcoal">{t('expert.readyTitle')}</h3>
        <p className="text-xs text-charcoal-muted">{t('expert.readyBody')}</p>
      </div>

      <div className="rounded-2xl bg-forest-50/70 p-3.5 border border-forest-100 space-y-1">
        <p className="text-xs font-bold text-forest">
          {t('expert.selectedPrefix', { name })}
        </p>
        <p className="text-xs text-charcoal-muted">{summary}</p>
      </div>

      {!apiStatus?.models_loaded && (
        <div className="rounded-2xl bg-ivory/90 p-3.5 border border-ivory-border text-xs text-charcoal-muted flex items-start gap-2">
          <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" />
          <span>{t('expert.startApiHint', { url: getApiBaseUrl() })}</span>
        </div>
      )}
    </div>
  );
}

function DemoAwaitingModelCard({ result, selectedModelMeta, onDownload, t }) {
  const name = t(`models.${selectedModelMeta.id}.name`);
  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
          <ServerOff className="w-3.5 h-3.5" />
          <span>{t('expert.backendOfflineBadge')}</span>
        </span>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t('expert.exportJson')}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-forest text-white p-4 space-y-1.5">
        <p className="text-[11px] uppercase tracking-wider text-lime-fresh font-bold">
          {t('expert.validatedInputs', { name })}
        </p>
        <p className="text-xs text-sage-light leading-relaxed">
          {t('expert.offlineCardMsg')}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {ALL_PARAMETERS.map((p) => (
          <div
            key={p.key}
            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-ivory border border-ivory-border text-xs"
          >
            <span className="text-charcoal-muted">{t(`params.${p.key}.short`)}</span>
            <span className="font-bold text-charcoal">{result.inputs[p.key]}</span>
          </div>
        ))}
      </div>

      <a
        href="#explainable-ai"
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-forest-50 text-forest font-bold text-xs hover:bg-forest-100 transition-colors"
      >
        <span>{t('expert.openXai')}</span>
        <ArrowDownRight className="w-4 h-4" />
      </a>
    </div>
  );
}

function LivePredictionCard({
  result,
  lang,
  onDownload,
  onExploreExplainability,
  t,
  translateCrop,
  translateFeature,
  translateModelName,
}) {
  const displayModelName = translateModelName(result.model_id);
  const displayCrop = translateCrop(result.predicted_crop);

  // Format localized summary from real SHAP drivers without altering backend data
  const summaryText = (() => {
    if (lang === 'en' && result.explanation_summary) {
      return result.explanation_summary;
    }
    if (Array.isArray(result.local_shap) && result.local_shap.length > 0) {
      const drivers = result.local_shap
        .slice(0, 3)
        .map(
          (item) =>
            `${translateFeature(item.feature, true)} (${
              item.value >= 0 ? '+' : ''
            }${Number(item.value).toFixed(3)})`
        )
        .join(', ');
      return t('expert.summaryTemplate', {
        crop: displayCrop,
        model: displayModelName,
        drivers,
      });
    }
    return t('expert.summaryFallbackTemplate', {
      crop: displayCrop,
      model: displayModelName,
    });
  })();

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{t('expert.livePredictionBadge')}</span>
        </span>
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t('expert.downloadReport')}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-forest to-forest-700 text-white p-5 shadow-soft flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-lime-fresh">
            {t('expert.recommendedCropLabel')}
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold mt-0.5 tracking-tight">
            {displayCrop}
          </h3>
          <p className="text-xs text-sage-light mt-1.5">
            {t('expert.modelUsedLabel')}{' '}
            <span className="font-bold text-white">{displayModelName}</span>
          </p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-lime-fresh text-forest flex items-center justify-center shrink-0">
          <Sprout className="w-7 h-7" />
        </div>
      </div>

      {Array.isArray(result.top_classes) && result.top_classes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-charcoal-subtle">
              {t('expert.top3Heading')}
            </h4>
            <span className="text-[10px] text-charcoal-subtle text-right">
              {t('expert.top3Note')}
            </span>
          </div>
          <div className="space-y-1.5">
            {result.top_classes.map((item, idx) => {
              const pct = Math.round((item.score || 0) * 1000) / 10;
              return (
                <div
                  key={item.crop}
                  className="bg-ivory rounded-xl px-3 py-2 border border-ivory-border"
                >
                  <div className="flex items-center justify-between text-xs font-semibold mb-1">
                    <span className="text-charcoal">
                      #{idx + 1} {translateCrop(item.crop)}
                    </span>
                    <span className="text-forest font-bold">{pct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        idx === 0 ? 'bg-forest' : 'bg-sage'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-4 gap-1.5">
        {ALL_PARAMETERS.map((p) => (
          <div
            key={p.key}
            className="px-2 py-1.5 rounded-lg bg-ivory/70 border border-ivory-border text-center"
          >
            <div className="text-[10px] text-charcoal-subtle">
              {t(`params.${p.key}.short`)}
            </div>
            <div className="text-xs font-bold text-charcoal">{result.inputs[p.key]}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-forest-50/70 p-3.5 border border-forest-100">
        <p className="text-[11px] font-bold text-forest uppercase tracking-wider mb-0.5">
          {t('expert.whyPredictedHeading')}
        </p>
        <p className="text-xs text-charcoal-muted leading-relaxed">{summaryText}</p>
      </div>

      <a
        href="#explainable-ai"
        onClick={(e) => {
          if (onExploreExplainability) onExploreExplainability();
          const target = document.getElementById('explainable-ai');
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-lime-fresh text-forest font-bold text-xs hover:bg-lime-soft transition-colors shadow-sm"
      >
        <span>{t('expert.exploreXaiBtn')}</span>
        <ArrowDownRight className="w-4 h-4" />
      </a>
    </div>
  );
}
