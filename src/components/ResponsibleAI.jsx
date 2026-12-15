import React from 'react';
import { Eye, Scale, ShieldAlert, Lock, AlertCircle } from 'lucide-react';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

const ICONS = [Eye, Scale, ShieldAlert, Lock];

export default function ResponsibleAI() {
  const { t } = useLanguage();
  const { ref, isVisible } = useReveal();
  const pillars = t('sections.respPillars') || [];

  return (
    <section className="py-12 lg:py-16 bg-ivory">
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-forest-50 text-forest text-xs font-bold uppercase tracking-wider mb-2">
            {t('sections.respTag')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
            {t('sections.respHeading')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {pillars.map((pillar, idx) => {
            const Icon = ICONS[idx] || Eye;
            return (
              <div
                key={pillar.title}
                className="bg-white rounded-2xl p-5 border border-ivory-border shadow-card card-hover"
              >
                <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-charcoal">{pillar.title}</h3>
                <p className="mt-1.5 text-xs text-charcoal-muted leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-forest text-white p-5 sm:p-6 shadow-elevated flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-lime-fresh text-forest flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-lime-fresh">
              {t('sections.respAdvisoryTitle')}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-sage-light leading-relaxed">
              {t('sections.respAdvisoryBody')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
