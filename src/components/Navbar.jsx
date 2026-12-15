import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowRight, Home, Sprout, BarChart3 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

export function AgriTreeLogo({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#174B35" />
      <path
        d="M20 8C14.2 12.6 11 17.3 11 22.1C11 26.8 14.8 30.2 20 30.5C25.2 30.2 29 26.8 29 22.1C29 17.3 25.8 12.6 20 8Z"
        fill="#C4E86B"
      />
      <path
        d="M20 14V32"
        stroke="#174B35"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M20 20.5L15.8 17.2M20 24.5L24.2 21.2"
        stroke="#174B35"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Navbar({ mode, onSelectMode, apiStatus }) {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const expertNavLinks = [
    { label: t('nav.predict'), href: '#recommend' },
    { label: t('nav.modelAnalysis'), href: '#ai-insights' },
    { label: t('nav.explainableAi'), href: '#explainable-ai' },
    { label: t('nav.about'), href: '#about' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleModeSwitch = (nextMode) => {
    setMobileOpen(false);
    onSelectMode(nextMode);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-nav border-b border-ivory-border/80 shadow-soft'
          : 'bg-ivory/95 border-b border-ivory-border/50'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-16 py-2 gap-2">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleModeSwitch('home')}
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-lg text-left"
          >
            <AgriTreeLogo className="w-9 h-9 transition-transform duration-300 group-hover:scale-105 shrink-0" />
            <div className="flex flex-col">
              <span className="text-lg font-extrabold tracking-tight text-forest leading-none">
                {t('common.brandName')}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-charcoal-subtle tracking-wide mt-0.5">
                {t('common.tagline')}
              </span>
            </div>
          </button>

          {/* Center Navigation */}
          {mode === 'expert' && (
            <nav className="hidden lg:flex items-center gap-4 xl:gap-5" aria-label="Expert Navigation">
              <button
                type="button"
                onClick={() => handleModeSwitch('home')}
                className="inline-flex items-center gap-1 text-xs xl:text-sm font-semibold text-charcoal-muted hover:text-forest transition-colors whitespace-nowrap"
              >
                <Home className="w-3.5 h-3.5" />
                <span>{t('common.home')}</span>
              </button>
              {expertNavLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-xs xl:text-sm font-semibold text-charcoal-muted hover:text-forest transition-colors whitespace-nowrap"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          )}

          {mode === 'farmer' && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 border border-forest-100 text-xs font-bold text-forest whitespace-nowrap">
              <Sprout className="w-3.5 h-3.5" />
              <span>{t('common.farmerMode')}</span>
            </div>
          )}

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border bg-white/80 border-ivory-border text-charcoal-muted whitespace-nowrap"
              title={
                apiStatus?.models_loaded
                  ? t('common.apiLiveTitle')
                  : t('common.apiOfflineTitle')
              }
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  apiStatus?.models_loaded ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span>{apiStatus?.models_loaded ? t('common.apiLive') : t('common.apiOffline')}</span>
            </div>

            {mode === 'home' && (
              <div className="hidden md:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('farmer')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-forest text-white text-xs font-semibold shadow-sm hover:bg-forest-700 transition-all whitespace-nowrap"
                >
                  <Sprout className="w-3.5 h-3.5 text-lime-fresh" />
                  <span>{t('common.farmerMode')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('expert')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-forest border border-forest/25 text-xs font-semibold hover:bg-forest-50 transition-all whitespace-nowrap"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>{t('common.expertMode')}</span>
                </button>
              </div>
            )}

            {mode === 'farmer' && (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleModeSwitch('home')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white text-charcoal border border-ivory-border text-xs font-semibold hover:bg-ivory transition-colors whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>{t('common.home')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('expert')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-forest text-white text-xs font-semibold shadow-sm hover:bg-forest-700 transition-all whitespace-nowrap"
                >
                  <span>{t('common.switchToExpert')}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-lime-fresh" />
                </button>
              </div>
            )}

            {mode === 'expert' && (
              <button
                type="button"
                onClick={() => handleModeSwitch('farmer')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-forest text-white text-xs font-semibold shadow-sm hover:bg-forest-700 transition-all whitespace-nowrap"
              >
                <Sprout className="w-3.5 h-3.5 text-lime-fresh" />
                <span>{t('common.switchToFarmer')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-xl border border-ivory-border bg-white text-charcoal hover:bg-forest-50 transition-colors"
              aria-label={mobileOpen ? t('common.closeMenu') : t('common.openMenu')}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-ivory-border bg-white/95 backdrop-blur-md px-4 pt-3 pb-5 shadow-elevated space-y-3">
          <div className="flex justify-center">
            <LanguageSwitcher showHeading />
          </div>

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => handleModeSwitch('home')}
              className="text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-charcoal hover:bg-forest-50 hover:text-forest"
            >
              {t('common.home')}
            </button>

            {mode === 'expert' &&
              expertNavLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-charcoal hover:bg-forest-50 hover:text-forest"
                >
                  {item.label}
                </a>
              ))}

            <div className="pt-2 border-t border-ivory-border grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch('farmer')}
                className="px-4 py-3 rounded-xl bg-forest text-white text-sm font-semibold text-center"
              >
                {t('common.farmerMode')}
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('expert')}
                className="px-4 py-3 rounded-xl bg-ivory text-forest border border-forest/20 text-sm font-semibold text-center"
              >
                {t('common.expertMode')}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
