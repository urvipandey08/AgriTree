import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export default function LanguageSwitcher({ showHeading = false }) {
  const { lang, setLang, t } = useLanguage();

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 ${
        showHeading
          ? 'bg-white rounded-2xl px-4 py-2 border border-ivory-border shadow-sm'
          : 'bg-white/90 rounded-full p-1 border border-ivory-border shadow-sm'
      }`}
    >
      {showHeading && (
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal pr-1">
          <Languages className="w-4 h-4 text-forest" />
          <span>{t('common.selectLanguageLabel')}</span>
        </span>
      )}
      <div className="inline-flex items-center gap-1" role="group" aria-label={t('common.selectLanguageLabel')}>
        <button
          type="button"
          onClick={() => setLang('en')}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
            lang === 'en'
              ? 'bg-forest text-white shadow-sm'
              : 'text-charcoal-muted hover:text-forest hover:bg-ivory'
          }`}
          aria-pressed={lang === 'en'}
        >
          {t('common.english')}
        </button>
        <button
          type="button"
          onClick={() => setLang('hi')}
          className={`px-3 py-1 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
            lang === 'hi'
              ? 'bg-forest text-white shadow-sm'
              : 'text-charcoal-muted hover:text-forest hover:bg-ivory'
          }`}
          aria-pressed={lang === 'hi'}
        >
          {t('common.hindi')}
        </button>
      </div>
    </div>
  );
}
