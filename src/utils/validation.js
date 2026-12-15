import { ALL_PARAMETERS } from '../constants/agritreeData.js';

/**
 * Validates all seven numerical soil and climate inputs.
 * Accepts an optional i18n translator `t(key, params)` for bilingual messages.
 */
export function validateCropInputs(rawValues, customObservedRanges = null, t = null) {
  const errors = {};
  const warnings = {};
  const parsed = {};

  for (const param of ALL_PARAMETERS) {
    const label = t ? t(`params.${param.key}.label`) : param.label;
    const unit = t ? t(`params.${param.key}.unit`) : param.unit;
    const raw = rawValues[param.key];

    if (raw === undefined || raw === null || String(raw).trim() === '') {
      errors[param.key] = t
        ? t('validation.required', { label })
        : `${label} is required.`;
      continue;
    }

    const num = Number(raw);
    if (!Number.isFinite(num)) {
      errors[param.key] = t
        ? t('validation.invalidNumber', { label })
        : `${label} must be a valid number.`;
      continue;
    }

    if (num < param.hardMin || num > param.hardMax) {
      errors[param.key] = t
        ? t('validation.hardRange', {
            label,
            min: param.hardMin,
            max: param.hardMax,
            unit,
          })
        : `${label} must be between ${param.hardMin} and ${param.hardMax} ${unit}.`;
      continue;
    }

    parsed[param.key] = num;

    const obsMin = customObservedRanges?.[param.key]?.min ?? param.observedMin;
    const obsMax = customObservedRanges?.[param.key]?.max ?? param.observedMax;

    if (num < obsMin || num > obsMax) {
      warnings[param.key] = t
        ? t('validation.outsideObserved', {
            value: num,
            min: obsMin,
            max: obsMax,
            unit,
          })
        : `Value (${num}) falls outside the dataset's observed range (${obsMin}–${obsMax} ${unit}). Predictions may be unreliable.`;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    warnings,
    parsed,
  };
}
