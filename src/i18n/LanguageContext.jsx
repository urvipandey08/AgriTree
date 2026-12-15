import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en';
import hi from './hi';

const DICTIONARIES = { en, hi };
const STORAGE_KEY = 'agritree_lang';

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

function interpolate(str, params) {
  if (typeof str !== 'string' || !params) return str;
  return str.replace(/\{(\w+)\}/g, (_, key) =>
    params[key] !== undefined && params[key] !== null ? String(params[key]) : `{${key}}`
  );
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const setLang = useCallback((nextLang) => {
    const normalized = nextLang === 'hi' ? 'hi' : 'en';
    setLangState(normalized);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const dict = DICTIONARIES[lang] || en;

  const t = useCallback(
    (key, params) => {
      const value = resolvePath(dict, key) ?? resolvePath(en, key) ?? key;
      return typeof value === 'string' ? interpolate(value, params) : value;
    },
    [dict]
  );

  const translateCrop = useCallback(
    (cropLabel) => {
      if (!cropLabel) return '';
      const normalized = String(cropLabel).trim().toLowerCase();
      return dict.crops?.[normalized] || en.crops?.[normalized] || cropLabel;
    },
    [dict]
  );

  const translateFeature = useCallback(
    (featureKey, short = false) => {
      const entry = dict.params?.[featureKey] || en.params?.[featureKey];
      if (!entry) return featureKey;
      return short ? entry.short : entry.label;
    },
    [dict]
  );

  const translateModelName = useCallback(
    (modelId) => {
      return dict.models?.[modelId]?.name || en.models?.[modelId]?.name || modelId;
    },
    [dict]
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      dict,
      translateCrop,
      translateFeature,
      translateModelName,
    }),
    [lang, setLang, t, dict, translateCrop, translateFeature, translateModelName]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
