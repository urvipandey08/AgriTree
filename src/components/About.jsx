import React from 'react';
import { Database, BrainCircuit, Eye, CheckCircle2 } from 'lucide-react';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

const ICONS = [Database, BrainCircuit, Eye];

export default function About() {
  const { t } = useLanguage();
  const { ref, isVisible } = useReveal();
  const highlights = t('sections.aboutHighlights') || [];

  return (
    <section id="about" className="py-12 lg:py-16 bg-white border-y border-ivory-border">
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 text-forest text-xs font-bold uppercase tracking-wider">
              {t('sections.aboutTag')}
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight leading-tight">
              {t('sections.aboutTitlePrefix')}{' '}
              <span className="text-forest">{t('sections.aboutTitleHighlight')}</span>
            </h2>

            <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
              {t('sections.aboutBody')}
            </p>

            <div className="space-y-3 pt-1">
              {highlights.map((item, idx) => {
                const Icon = ICONS[idx] || Database;
                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-ivory/70 border border-ivory-border hover:border-sage transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-forest text-lime-fresh flex items-center justify-center shrink-0 shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-charcoal">{item.title}</h3>
                      <p className="text-xs text-charcoal-muted mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-elevated border border-ivory-border bg-ivory">
              <img
                src={`${import.meta.env.BASE_URL}images/soil-about.jpg`}
                alt={t('sections.aboutImgAlt')}
                className="w-full h-[300px] sm:h-[360px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-card border border-white">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-forest">
                    {t('sections.aboutCorePrinciple')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest bg-lime-fresh/45 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{t('sections.aboutInterpretable')}</span>
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-charcoal">
                  {t('sections.aboutQuote')}
                </p>
                <div className="mt-2.5 pt-2.5 border-t border-ivory-border grid grid-cols-3 gap-2 text-center">
                  <div className="bg-ivory rounded-xl py-1.5 px-2">
                    <p className="text-[10px] text-charcoal-subtle">
                      {t('sections.aboutSoil')}
                    </p>
                    <p className="text-xs font-bold text-forest">N, P, K, pH</p>
                  </div>
                  <div className="bg-ivory rounded-xl py-1.5 px-2">
                    <p className="text-[10px] text-charcoal-subtle">
                      {t('sections.aboutWeather')}
                    </p>
                    <p className="text-xs font-bold text-forest">Temp, Hum, Rain</p>
                  </div>
                  <div className="bg-ivory rounded-xl py-1.5 px-2">
                    <p className="text-[10px] text-charcoal-subtle">
                      {t('sections.aboutXai')}
                    </p>
                    <p className="text-xs font-bold text-forest">SHAP &amp; LIME</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
