import React from 'react';
import {
  Code2,
  Cpu,
  Table2,
  Brain,
  LineChart,
  PieChart,
  Sparkles,
  Compass,
  Server,
} from 'lucide-react';
import { TECH_STACK } from '../constants/agritreeData';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

const ICON_MAP = {
  Python: Code2,
  NumPy: Cpu,
  Pandas: Table2,
  'Scikit-learn': Brain,
  Matplotlib: LineChart,
  Seaborn: PieChart,
  SHAP: Sparkles,
  LIME: Compass,
  FastAPI: Server,
};

export default function TechStack() {
  const { t } = useLanguage();
  const { ref, isVisible } = useReveal();

  return (
    <section className="py-12 lg:py-16 bg-white border-y border-ivory-border">
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="text-center max-w-xl mx-auto mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-forest-50 text-forest text-xs font-bold uppercase tracking-wider mb-2">
            {t('sections.techTag')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
            {t('sections.techHeading')}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {TECH_STACK.map((tech) => {
            const Icon = ICON_MAP[tech.name] || Cpu;
            const localized = t(`sections.techItems.${tech.name}`);
            const category = localized?.category || tech.category;
            const detail = localized?.detail || tech.detail;
            return (
              <div
                key={tech.name}
                className="flex items-center gap-3.5 p-4 rounded-2xl bg-ivory/60 border border-ivory-border hover:bg-white hover:border-sage hover:shadow-soft transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-forest text-lime-fresh flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-charcoal">{tech.name}</h3>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-ivory-border text-charcoal-subtle">
                      {category}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-muted mt-0.5">{detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
