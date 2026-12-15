import React from 'react';
import {
  Sprout,
  FlaskConical,
  CloudSunRain,
  GitCompare,
  Sparkles,
  BarChart3,
} from 'lucide-react';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

const ICONS = [
  Sprout,
  FlaskConical,
  CloudSunRain,
  GitCompare,
  Sparkles,
  BarChart3,
];

export default function Features() {
  const { t } = useLanguage();
  const { ref, isVisible } = useReveal();
  const features = t('sections.featuresList') || [];

  return (
    <section id="features" className="py-12 lg:py-16 bg-ivory">
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block px-3 py-1 rounded-full bg-forest-50 text-forest text-xs font-bold uppercase tracking-wider mb-2">
            {t('sections.featuresTag')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
            {t('sections.featuresHeading')}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-charcoal-muted">
            {t('sections.featuresSub')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, idx) => {
            const Icon = ICONS[idx] || Sprout;
            return (
              <article
                key={feature.title}
                className="group bg-white rounded-2xl p-5 border border-ivory-border shadow-card card-hover"
              >
                <div className="flex items-center justify-between mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest group-hover:bg-forest group-hover:text-lime-fresh transition-colors duration-300 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-ivory text-charcoal-subtle border border-ivory-border">
                    {feature.tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-charcoal group-hover:text-forest transition-colors">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
