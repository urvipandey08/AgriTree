import React from 'react';
import {
  Sprout,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Leaf,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';

export default function ModeLanding({ onSelectMode }) {
  const { t } = useLanguage();
  const farmerPoints = t('landing.farmerPoints');
  const expertPoints = t('landing.expertPoints');

  return (
    <section className="relative overflow-hidden py-7 sm:py-9 lg:py-10 bg-gradient-to-b from-ivory via-ivory to-ivory-warm/70">
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 bg-sage/15 rounded-full blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 w-72 h-72 bg-lime-fresh/20 rounded-full blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Language Selector + Main Hero */}
        <div className="text-center max-w-2xl mx-auto mb-7 lg:mb-8 space-y-3">
          <div className="flex justify-center">
            <LanguageSwitcher showHeading />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-ivory-border shadow-sm">
            <Leaf className="w-3.5 h-3.5 text-forest" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-forest">
              {t('landing.badge')}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-charcoal leading-[1.16]">
            {t('landing.headline')}
          </h1>

          <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
            {t('landing.supporting')}
          </p>
        </div>

        {/* Two Prominent Mode Selection Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch max-w-6xl mx-auto">
          {/* CARD 1: FARMER MODE */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectMode('farmer')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectMode('farmer');
              }
            }}
            className="group bg-white rounded-3xl border border-ivory-border shadow-card card-hover overflow-hidden flex flex-col justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          >
            <div>
              <div className="relative h-36 sm:h-40 overflow-hidden bg-forest-900">
                <img
                  src={`${import.meta.env.BASE_URL}images/hero-field.jpg`}
                  alt={t('landing.farmerImgAlt')}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-900/65 via-forest-900/15 to-transparent" />
                <div className="absolute bottom-3 left-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 text-forest text-xs font-bold shadow-sm">
                  <Sprout className="w-3.5 h-3.5" />
                  <span>{t('landing.farmerBadge')}</span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-charcoal group-hover:text-forest transition-colors">
                    {t('landing.farmerTitle')}
                  </h2>
                  <p className="mt-1.5 text-sm text-charcoal-muted leading-relaxed">
                    {t('landing.farmerDesc')}
                  </p>
                </div>

                <ul className="space-y-2">
                  {Array.isArray(farmerPoints) &&
                    farmerPoints.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-sm text-charcoal"
                      >
                        <CheckCircle2 className="w-4 h-4 text-forest shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2">
              <span className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-forest text-white font-bold text-sm sm:text-base shadow-soft group-hover:bg-forest-700 transition-colors">
                <span>{t('landing.farmerCta')}</span>
                <ArrowRight className="w-4 h-4 text-lime-fresh transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>

          {/* CARD 2: EXPERT MODE */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectMode('expert')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectMode('expert');
              }
            }}
            className="group bg-white rounded-3xl border border-ivory-border shadow-card card-hover overflow-hidden flex flex-col justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          >
            <div>
              <div className="relative h-36 sm:h-40 overflow-hidden bg-gradient-to-br from-forest-800 via-forest to-forest-700 p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-fresh text-forest text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t('landing.expertBadge')}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-sage-light">
                    DT · RF · KNN
                  </span>
                </div>

                <div className="grid grid-cols-12 gap-3 items-end pt-3">
                  <div className="col-span-7 space-y-1.5">
                    {['88%', '78%', '66%', '54%'].map((w, idx) => (
                      <div key={idx} className="h-2 w-full rounded-full bg-forest-900/50 overflow-hidden">
                        <div className="h-full rounded-full bg-lime-fresh/90" style={{ width: w }} />
                      </div>
                    ))}
                  </div>
                  <div className="col-span-5 flex items-end justify-end gap-1.5 h-14">
                    {[55, 82, 68, 94, 76].map((h, i) => (
                      <div
                        key={i}
                        className="w-3 rounded-t-md bg-sage-light/70 group-hover:bg-lime-fresh transition-colors"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-charcoal group-hover:text-forest transition-colors">
                    {t('landing.expertTitle')}
                  </h2>
                  <p className="mt-1.5 text-sm text-charcoal-muted leading-relaxed">
                    {t('landing.expertDesc')}
                  </p>
                </div>

                <ul className="space-y-2">
                  {Array.isArray(expertPoints) &&
                    expertPoints.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-sm text-charcoal"
                      >
                        <BarChart3 className="w-4 h-4 text-forest shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="px-6 pb-6 pt-2">
              <span className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-ivory text-forest border border-forest/25 font-bold text-sm sm:text-base group-hover:bg-forest group-hover:text-white group-hover:border-forest transition-colors">
                <span>{t('landing.expertCta')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
