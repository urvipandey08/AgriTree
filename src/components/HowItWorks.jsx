import React from 'react';
import { SlidersHorizontal, ShieldCheck, Cpu, Lightbulb } from 'lucide-react';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

const ICONS = [SlidersHorizontal, ShieldCheck, Cpu, Lightbulb];

export default function HowItWorks() {
  const { t } = useLanguage();
  const { ref, isVisible } = useReveal();
  const steps = t('sections.workflowSteps') || [];

  return (
    <section
      id="how-it-works"
      className="py-12 lg:py-16 bg-white border-y border-ivory-border"
    >
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-lime-fresh/35 text-forest text-xs font-bold uppercase tracking-wider mb-2">
            {t('sections.workflowTag')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
            {t('sections.workflowHeading')}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-charcoal-muted">
            {t('sections.workflowSub')}
          </p>
        </div>

        <div className="relative">
          <div
            className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-sage/30 via-forest/35 to-lime-fresh"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step, idx) => {
              const Icon = ICONS[idx] || Cpu;
              const number = String(idx + 1).padStart(2, '0');
              return (
                <div
                  key={number}
                  className="relative bg-ivory/60 rounded-2xl p-5 border border-ivory-border hover:bg-white hover:shadow-soft transition-all duration-300"
                >
                  <div className="flex items-center justify-between w-full mb-4">
                    <div className="relative z-10 w-11 h-11 rounded-xl bg-forest text-white flex items-center justify-center shadow-soft">
                      <Icon className="w-5 h-5 text-lime-fresh" />
                    </div>
                    <span className="text-xl font-extrabold text-sage/65 tracking-tight">
                      {number}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-charcoal mb-1">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
