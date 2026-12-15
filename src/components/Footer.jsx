import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { AgriTreeLogo } from './Navbar';

export default function Footer({ mode, onSelectMode }) {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-forest-900 text-white pt-8 pb-7">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-forest-700">
          <button
            type="button"
            onClick={() => onSelectMode('home')}
            className="flex items-center gap-3 text-left"
          >
            <AgriTreeLogo className="w-9 h-9" />
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white block leading-none">
                {t('common.brandName')}
              </span>
              <span className="text-xs font-medium text-lime-fresh">
                {t('common.tagline')}
              </span>
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm" aria-label="Footer Navigation">
            <button
              type="button"
              onClick={() => onSelectMode('home')}
              className="text-sage-light hover:text-white transition-colors"
            >
              {t('common.home')}
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('farmer')}
              className={`transition-colors ${
                mode === 'farmer' ? 'text-lime-fresh font-semibold' : 'text-sage-light hover:text-white'
              }`}
            >
              {t('common.farmerMode')}
            </button>
            <button
              type="button"
              onClick={() => onSelectMode('expert')}
              className={`transition-colors ${
                mode === 'expert' ? 'text-lime-fresh font-semibold' : 'text-sage-light hover:text-white'
              }`}
            >
              {t('common.expertMode')}
            </button>
            {mode === 'expert' && (
              <>
                <a
                  href="#recommend"
                  className="text-sage-light hover:text-white transition-colors"
                >
                  {t('nav.predict')}
                </a>
                <a
                  href="#ai-insights"
                  className="text-sage-light hover:text-white transition-colors"
                >
                  {t('nav.modelAnalysis')}
                </a>
                <a
                  href="#explainable-ai"
                  className="text-sage-light hover:text-white transition-colors"
                >
                  {t('nav.explainableAi')}
                </a>
              </>
            )}
          </nav>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-sage-light/80">
          <p>{t('common.copyright', { year })}</p>
          <p>{t('common.footerSubtitle')}</p>
        </div>
      </div>
    </footer>
  );
}
