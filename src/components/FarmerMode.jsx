import React, { useEffect, useState } from 'react';
import {
  Sprout,
  CloudRain,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Download,
  RotateCcw,
  Edit3,
  BarChart3,
  History,
  Info,
  HelpCircle,
} from 'lucide-react';
import {
  SOIL_PARAMETERS,
  WEATHER_PARAMETERS,
  INPUT_PRESETS,
} from '../constants/agritreeData';
import { validateCropInputs } from '../utils/validation';
import { submitConsensusPrediction } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

export default function FarmerMode({
  apiStatus,
  values,
  onValuesChange,
  onResetValues,
  consensusResult,
  onConsensusComplete,
  reportHistory,
  onSwitchToExpert,
  onViewDetailedAnalysis,
}) {
  const { lang, t, translateCrop, translateFeature } = useLanguage();
  const [step, setStep] = useState(consensusResult ? 'results' : 1);
  const [fieldErrors, setFieldErrors] = useState({});
  const [rangeWarnings, setRangeWarnings] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showHistory, setShowHistory] = useState(false);

  const observedRanges = apiStatus?.feature_ranges || null;

  const steps = [
    { id: 1, title: t('farmer.step1Title') },
    { id: 2, title: t('farmer.step2Title') },
    { id: 3, title: t('farmer.step3Title') },
  ];

  // Refresh active validation messages when switching language
  useEffect(() => {
    const check = validateCropInputs(values, observedRanges, t);
    setRangeWarnings(check.warnings);
    setFieldErrors((prev) => {
      if (Object.keys(prev).length === 0) return prev;
      const updated = {};
      for (const k of Object.keys(prev)) {
        if (check.errors[k]) updated[k] = check.errors[k];
      }
      return updated;
    });
  }, [lang, observedRanges, t]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateField = (key, rawVal) => {
    const next = { ...values, [key]: rawVal };
    onValuesChange(next);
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

  const validateStepFields = (params) => {
    const fullCheck = validateCropInputs(values, observedRanges, t);
    const stepErrors = {};
    for (const p of params) {
      if (fullCheck.errors[p.key]) {
        stepErrors[p.key] = fullCheck.errors[p.key];
      }
    }
    setFieldErrors(stepErrors);
    setRangeWarnings(fullCheck.warnings);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNextFromSoil = () => {
    if (validateStepFields(SOIL_PARAMETERS)) {
      setStep(2);
    }
  };

  const handleNextFromWeather = () => {
    if (validateStepFields(WEATHER_PARAMETERS)) {
      setStep(3);
    }
  };

  const handleStartNew = () => {
    onResetValues();
    onConsensusComplete(null);
    setFieldErrors({});
    setRangeWarnings({});
    setSubmitError('');
    setShowHistory(false);
    setStep(1);
  };

  const handleChangeDetails = () => {
    setSubmitError('');
    setShowHistory(false);
    setStep(1);
  };

  const handleFillSample = () => {
    const sample = INPUT_PRESETS[0].values;
    onValuesChange(sample);
    const check = validateCropInputs(sample, observedRanges, t);
    setFieldErrors({});
    setRangeWarnings(check.warnings);
    setSubmitError('');
  };

  const handlePredict = async () => {
    setSubmitError('');
    const check = validateCropInputs(values, observedRanges, t);
    setFieldErrors(check.errors);
    setRangeWarnings(check.warnings);

    if (!check.isValid) {
      const hasSoilError = SOIL_PARAMETERS.some((p) => check.errors[p.key]);
      setStep(hasSoilError ? 1 : 2);
      return;
    }

    if (!apiStatus?.models_loaded) {
      setSubmitError(t('farmer.offlineError'));
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await submitConsensusPrediction(check.parsed);
      const record = {
        ...data,
        inputs: check.parsed,
        range_warnings:
          data.range_warnings && Object.keys(data.range_warnings).length > 0
            ? data.range_warnings
            : check.warnings,
        timestamp: new Date().toISOString(),
      };
      onConsensusComplete(record, true);
      setStep('results');
    } catch (err) {
      setSubmitError(err.message || t('farmer.genericError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadReport = (targetRecord = consensusResult) => {
    if (!targetRecord) return;
    const reportPayload = {
      language: lang,
      generated_at: targetRecord.timestamp,
      farm_inputs: targetRecord.inputs,
      agreement_type: targetRecord.agreement_type,
      agreement: getAgreementLabel(targetRecord, t),
      suggested_crop: targetRecord.primary_crop
        ? translateCrop(targetRecord.primary_crop)
        : null,
      alternative_crop: targetRecord.alternative_crop
        ? translateCrop(targetRecord.alternative_crop)
        : null,
      all_model_crops: Object.values(targetRecord.predictions || {}).map((p) => ({
        model: p.model_label,
        crop_label: p.predicted_crop,
        crop_display: translateCrop(p.predicted_crop),
      })),
      key_factors: (targetRecord.simple_factors || []).map((f) =>
        formatSimpleFactor(f, t, translateFeature)
      ),
      advisory: t('farmer.results.beforeYouPlantBody'),
    };
    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `agritree-farm-report-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="py-8 sm:py-10 lg:py-12 bg-ivory min-h-[calc(100vh-8rem)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Farmer Dashboard Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-ivory-border shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-50 text-forest text-xs font-bold">
              <Sprout className="w-3.5 h-3.5" />
              <span>{t('common.farmerMode')}</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
              {t('farmer.headline')}
            </h1>
            <p className="text-sm sm:text-base text-charcoal-muted">
              {t('farmer.supporting')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {step === 'results' ? (
              <button
                type="button"
                onClick={handleStartNew}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-forest text-white text-sm font-bold shadow-sm hover:bg-forest-700 transition-colors"
              >
                <Sprout className="w-4 h-4 text-lime-fresh" />
                <span>{t('farmer.startNew')}</span>
              </button>
            ) : (
              <a
                href="#farmer-wizard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-forest text-white text-sm font-bold shadow-sm hover:bg-forest-700 transition-colors"
              >
                <Sprout className="w-4 h-4 text-lime-fresh" />
                <span>{t('farmer.getRecommendation')}</span>
              </a>
            )}
          </div>
        </div>

        {/* Utility Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleStartNew}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-ivory-border text-xs sm:text-sm font-semibold text-charcoal hover:border-forest transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-forest" />
              <span>{t('farmer.startNew')}</span>
            </button>

            {reportHistory.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHistory((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                  showHistory
                    ? 'bg-forest text-white border-forest'
                    : 'bg-white text-charcoal border-ivory-border hover:border-forest'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>{t('farmer.previousReports', { count: reportHistory.length })}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onSwitchToExpert}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-50 text-forest border border-forest-100 text-xs sm:text-sm font-bold hover:bg-forest-100 transition-colors"
          >
            <BarChart3 className="w-4 h-4" />
            <span>{t('common.switchToExpert')}</span>
          </button>
        </div>

        {/* Previous Reports Panel */}
        {showHistory && reportHistory.length > 0 && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-ivory-border shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-charcoal">
                {t('farmer.previousReportsTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-xs font-semibold text-forest hover:underline"
              >
                {t('common.close')}
              </button>
            </div>
            <div className="space-y-2.5">
              {reportHistory.map((item, idx) => (
                <div
                  key={item.timestamp || idx}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-ivory border border-ivory-border text-sm"
                >
                  <div>
                    <div className="font-bold text-charcoal">
                      {item.primary_crop
                        ? t('farmer.suggestedPrefix', {
                            crop: translateCrop(item.primary_crop),
                          })
                        : t('farmer.modelsDisagreedShort')}
                    </div>
                    <div className="text-xs text-charcoal-muted mt-0.5">
                      {getAgreementLabel(item, t)} &middot; N={item.inputs.N}, P=
                      {item.inputs.P}, K={item.inputs.K}, pH={item.inputs.ph}, T=
                      {item.inputs.temperature}°C, R={item.inputs.rainfall}mm
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onConsensusComplete(item, false);
                        onValuesChange(
                          Object.fromEntries(
                            Object.entries(item.inputs).map(([k, v]) => [k, String(v)])
                          )
                        );
                        setShowHistory(false);
                        setStep('results');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-700"
                    >
                      {t('common.view')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadReport(item)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-ivory-border text-xs font-semibold text-forest hover:border-forest"
                    >
                      {t('common.download')}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WIZARD / RESULTS */}
        {step !== 'results' ? (
          <div
            id="farmer-wizard"
            className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-card space-y-6"
          >
            {/* Stepper */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 pb-5 border-b border-ivory-border">
              {steps.map((s) => {
                const isActive = step === s.id;
                const isDone = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (s.id < step) setStep(s.id);
                      else if (s.id === 2 && validateStepFields(SOIL_PARAMETERS)) setStep(2);
                      else if (
                        s.id === 3 &&
                        validateStepFields([...SOIL_PARAMETERS, ...WEATHER_PARAMETERS])
                      ) {
                        setStep(3);
                      }
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all ${
                      isActive
                        ? 'bg-forest text-white border-forest shadow-sm'
                        : isDone
                        ? 'bg-forest-50 text-forest border-forest-100'
                        : 'bg-ivory/70 text-charcoal-muted border-ivory-border'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        isActive
                          ? 'bg-lime-fresh text-forest'
                          : isDone
                          ? 'bg-forest text-white'
                          : 'bg-white text-charcoal border border-ivory-border'
                      }`}
                    >
                      {s.id}
                    </span>
                    <span className="text-xs sm:text-sm font-bold leading-tight">
                      {s.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* STEP 1: SOIL INFORMATION */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-charcoal">
                      {t('farmer.step1Heading')}
                    </h2>
                    <p className="text-sm text-charcoal-muted mt-1">
                      {t('farmer.step1Sub')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillSample}
                    className="self-start px-3.5 py-2 rounded-xl bg-ivory border border-ivory-border text-xs font-semibold text-forest hover:bg-forest-50 transition-colors"
                  >
                    {t('farmer.fillSample')}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {SOIL_PARAMETERS.map((param) => (
                    <FarmerInputField
                      key={param.key}
                      param={param}
                      value={values[param.key]}
                      error={fieldErrors[param.key]}
                      warning={rangeWarnings[param.key]}
                      observedRange={observedRanges?.[param.key]}
                      onChange={(val) => updateField(param.key, val)}
                      t={t}
                    />
                  ))}
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextFromSoil}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-forest text-white text-base font-bold shadow-soft hover:bg-forest-700 transition-colors"
                  >
                    <span>{t('farmer.nextWeather')}</span>
                    <ArrowRight className="w-5 h-5 text-lime-fresh" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: WEATHER INFORMATION */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-charcoal">
                    {t('farmer.step2Heading')}
                  </h2>
                  <p className="text-sm text-charcoal-muted mt-1">
                    {t('farmer.step2Sub')}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {WEATHER_PARAMETERS.map((param) => (
                    <FarmerInputField
                      key={param.key}
                      param={param}
                      value={values[param.key]}
                      error={fieldErrors[param.key]}
                      warning={rangeWarnings[param.key]}
                      observedRange={observedRanges?.[param.key]}
                      onChange={(val) => updateField(param.key, val)}
                      t={t}
                    />
                  ))}
                </div>

                <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-ivory text-charcoal border border-ivory-border text-base font-bold hover:bg-forest-50 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>{t('farmer.backSoil')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextFromWeather}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-forest text-white text-base font-bold shadow-soft hover:bg-forest-700 transition-colors"
                  >
                    <span>{t('farmer.reviewDetails')}</span>
                    <ArrowRight className="w-5 h-5 text-lime-fresh" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: REVIEW AND PREDICT */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-charcoal">
                    {t('farmer.step3Heading')}
                  </h2>
                  <p className="text-sm text-charcoal-muted mt-1">
                    {t('farmer.step3Sub')}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-2xl bg-ivory/70 p-5 border border-ivory-border space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-forest">
                        <Sprout className="w-4 h-4" />
                        <span>{t('farmer.step1Title')}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{t('common.edit')}</span>
                      </button>
                    </div>
                    <div className="space-y-2">
                      {SOIL_PARAMETERS.map((p) => (
                        <div
                          key={p.key}
                          className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-ivory-border text-sm"
                        >
                          <span className="text-charcoal-muted font-medium">
                            {t(`params.${p.key}.label`)}
                          </span>
                          <span className="font-extrabold text-charcoal">
                            {values[p.key]}{' '}
                            {p.key === 'ph' ? '' : t(`params.${p.key}.unit`)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-ivory/70 p-5 border border-ivory-border space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-forest">
                        <CloudRain className="w-4 h-4" />
                        <span>{t('farmer.step2Title')}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{t('common.edit')}</span>
                      </button>
                    </div>
                    <div className="space-y-2">
                      {WEATHER_PARAMETERS.map((p) => (
                        <div
                          key={p.key}
                          className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-ivory-border text-sm"
                        >
                          <span className="text-charcoal-muted font-medium">
                            {t(`params.${p.key}.label`)}
                          </span>
                          <span className="font-extrabold text-charcoal">
                            {values[p.key]} {t(`params.${p.key}.unit`)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {Object.keys(rangeWarnings).length > 0 && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      <span>{t('farmer.noteValuesTitle')}</span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed">
                      {t('farmer.noteValuesBody', {
                        fields: Object.keys(rangeWarnings)
                          .map((k) => translateFeature(k))
                          .join(', '),
                      })}
                    </p>
                  </div>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-sm text-red-900"
                  >
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-ivory text-charcoal border border-ivory-border text-base font-bold hover:bg-forest-50 transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>{t('farmer.backWeather')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePredict}
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-forest text-white text-base font-extrabold shadow-soft hover:bg-forest-700 disabled:opacity-60 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin text-lime-fresh" />
                        <span>{t('farmer.findingCrop')}</span>
                      </>
                    ) : (
                      <>
                        <Sprout className="w-5 h-5 text-lime-fresh" />
                        <span>{t('farmer.findMyCrop')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <FarmerResultsPage
            result={consensusResult}
            onTryAgain={handleStartNew}
            onChangeDetails={handleChangeDetails}
            onViewDetailedAnalysis={() => onViewDetailedAnalysis(consensusResult)}
            onDownloadReport={() => handleDownloadReport(consensusResult)}
            t={t}
            translateCrop={translateCrop}
            translateFeature={translateFeature}
          />
        )}
      </div>
    </section>
  );
}

function getAgreementLabel(result, t) {
  if (!result) return '';
  if (result.agreement_type === 'unanimous') return t('farmer.results.allAgree');
  if (result.agreement_type === 'majority') return t('farmer.results.twoAgree');
  return t('farmer.results.noAgreement');
}

function formatSimpleFactor(factor, t, translateFeature) {
  const label = translateFeature(factor.feature);
  return factor.direction === 'positive'
    ? t('farmer.results.factorPositive', { label, value: factor.value })
    : t('farmer.results.factorNegative', { label, value: factor.value });
}

function FarmerInputField({
  param,
  value,
  error,
  warning,
  observedRange,
  onChange,
  t,
}) {
  const obsMin = observedRange?.min ?? param.observedMin;
  const obsMax = observedRange?.max ?? param.observedMax;
  const label = t(`params.${param.key}.label`);
  const unit = t(`params.${param.key}.unit`);
  const placeholder = t(`params.${param.key}.placeholder`);
  const helpText = t(`params.${param.key}.farmerHelp`);

  return (
    <div className="rounded-2xl bg-ivory/50 p-4 border border-ivory-border space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={`farmer-${param.key}`}
          className="text-base font-bold text-charcoal"
        >
          {label}
        </label>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-ivory-border text-forest">
          {unit}
        </span>
      </div>

      <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
        {helpText}
      </p>

      <input
        id={`farmer-${param.key}`}
        type="number"
        step={param.step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className={`w-full px-4 py-3 rounded-xl border text-base font-semibold bg-white focus:outline-none focus:ring-2 transition-all ${
          error
            ? 'border-red-400 focus:ring-red-200 text-red-900'
            : warning
            ? 'border-amber-400 focus:ring-amber-200 text-charcoal'
            : 'border-ivory-border focus:border-forest focus:ring-forest/20 text-charcoal'
        }`}
      />

      {error ? (
        <p className="text-xs font-semibold text-red-600">{error}</p>
      ) : warning ? (
        <p className="text-xs font-medium text-amber-800">
          {t('validation.outsideTypicalFarmer', {
            min: obsMin,
            max: obsMax,
            unit,
          })}
        </p>
      ) : (
        <p className="text-xs text-charcoal-subtle">
          {t('validation.typicalRange', { min: obsMin, max: obsMax, unit })}
        </p>
      )}
    </div>
  );
}

function FarmerResultsPage({
  result,
  onTryAgain,
  onChangeDetails,
  onViewDetailedAnalysis,
  onDownloadReport,
  t,
  translateCrop,
  translateFeature,
}) {
  if (!result) return null;

  const isSplit = result.agreement_type === 'split';
  const isMajority = result.agreement_type === 'majority';
  const allPredictions = Object.values(result.predictions || {});
  const agreementLabel = getAgreementLabel(result, t);

  let agreementSummaryText = '';
  if (result.agreement_type === 'unanimous') {
    agreementSummaryText = t('farmer.results.unanimousSummary', {
      crop: translateCrop(result.primary_crop),
    });
  } else if (result.agreement_type === 'majority') {
    agreementSummaryText = t('farmer.results.majoritySummary', {
      primary: translateCrop(result.primary_crop),
      alternative: translateCrop(result.alternative_crop),
    });
  } else {
    agreementSummaryText = t('farmer.results.splitSummary');
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-card space-y-6">
        {/* Agreement Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold ${
              result.agreement_type === 'unanimous'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : isMajority
                ? 'bg-lime-fresh/40 text-forest border border-forest/20'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}
          >
            {isSplit ? (
              <HelpCircle className="w-4 h-4 text-amber-700" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span>{agreementLabel}</span>
          </span>

          <span className="text-xs text-charcoal-subtle">
            {t('farmer.results.basedOnThree')}
          </span>
        </div>

        {/* Unanimous / Majority / Split */}
        {!isSplit ? (
          <div className="rounded-3xl bg-gradient-to-br from-forest to-forest-700 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-soft">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-lime-fresh">
                {isMajority
                  ? t('farmer.results.majorityCrop')
                  : t('farmer.results.recommendedCrop')}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {translateCrop(result.primary_crop)}
              </h2>
              <p className="text-sm text-sage-light leading-relaxed max-w-xl">
                {agreementSummaryText}
              </p>
            </div>
            <div className="w-20 h-20 rounded-3xl bg-lime-fresh text-forest flex items-center justify-center shrink-0 shadow-sm">
              <Sprout className="w-10 h-10" />
            </div>
          </div>
        ) : (
          <div className="rounded-3xl bg-amber-50/90 border border-amber-200 p-6 space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-charcoal">
                {t('farmer.results.splitHeading')}
              </h2>
              <p className="text-sm text-charcoal-muted leading-relaxed">
                {agreementSummaryText}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {allPredictions.map((pred, idx) => (
                <div
                  key={pred.model_id || idx}
                  className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm text-center space-y-1"
                >
                  <div className="text-xs font-semibold text-charcoal-subtle">
                    {t('farmer.results.optionLabel', { num: idx + 1 })}
                  </div>
                  <div className="text-lg font-extrabold text-forest">
                    {translateCrop(pred.predicted_crop)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Alternative Suggestion */}
        {isMajority && result.alternative_crop && (
          <div className="rounded-2xl bg-ivory p-4 border border-ivory-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal-subtle">
                {t('farmer.results.alternativeLabel')}
              </span>
              <p className="text-base font-bold text-charcoal mt-0.5">
                {translateCrop(result.alternative_crop)}
              </p>
            </div>
            <p className="text-xs sm:text-sm text-charcoal-muted">
              {t('farmer.results.alternativeDesc')}
            </p>
          </div>
        )}

        {/* Why Did We Suggest This Crop? */}
        <div className="rounded-2xl bg-forest-50/60 p-5 sm:p-6 border border-forest-100 space-y-3">
          <h3 className="text-lg font-extrabold text-forest">
            {isSplit
              ? t('farmer.results.whySplitTitle')
              : t('farmer.results.whyTitle')}
          </h3>
          {isSplit && (
            <p className="text-xs sm:text-sm text-charcoal-muted">
              {t('farmer.results.whySplitIntro')}
            </p>
          )}

          {Array.isArray(result.simple_factors) && result.simple_factors.length > 0 ? (
            <ul className="space-y-2.5">
              {result.simple_factors.map((factor) => (
                <li
                  key={factor.feature}
                  className="flex items-start gap-2.5 text-sm sm:text-base text-charcoal"
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full mt-2 shrink-0 ${
                      factor.direction === 'positive'
                        ? 'bg-forest'
                        : 'bg-[#C86446]'
                    }`}
                  />
                  <span>{formatSimpleFactor(factor, t, translateFeature)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-charcoal-muted">
              {t('farmer.results.factorUnavailable')}
            </p>
          )}
        </div>

        {/* Out-of-range warning */}
        {result.range_warnings && Object.keys(result.range_warnings).length > 0 && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block mb-0.5">
                {t('farmer.results.rangeNoticeTitle')}
              </strong>
              <span>
                {t('farmer.results.rangeNoticeBody', {
                  fields: Object.keys(result.range_warnings)
                    .map((k) => translateFeature(k))
                    .join(', '),
                })}
              </span>
            </div>
          </div>
        )}

        {/* Before You Plant */}
        <div className="rounded-2xl bg-forest text-white p-5 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-lime-fresh shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-lime-fresh">
              {t('farmer.results.beforeYouPlant')}
            </h3>
            <p className="text-xs sm:text-sm text-sage-light leading-relaxed">
              {t('farmer.results.beforeYouPlantBody')}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={onTryAgain}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-ivory text-charcoal border border-ivory-border text-sm font-bold hover:bg-forest-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-forest shrink-0" />
            <span>{t('farmer.results.tryAgain')}</span>
          </button>

          <button
            type="button"
            onClick={onChangeDetails}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-ivory text-charcoal border border-ivory-border text-sm font-bold hover:bg-forest-50 transition-colors"
          >
            <Edit3 className="w-4 h-4 text-forest shrink-0" />
            <span>{t('farmer.results.changeDetails')}</span>
          </button>

          <button
            type="button"
            onClick={onViewDetailedAnalysis}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-forest text-white text-sm font-bold hover:bg-forest-700 transition-colors shadow-sm"
          >
            <BarChart3 className="w-4 h-4 text-lime-fresh shrink-0" />
            <span>{t('farmer.results.viewDetailed')}</span>
          </button>

          <button
            type="button"
            onClick={onDownloadReport}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-lime-fresh text-forest text-sm font-bold hover:bg-lime-soft transition-colors shadow-sm"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>{t('farmer.results.downloadReport')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
