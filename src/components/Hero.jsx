import React from 'react';
import {
  ArrowRight,
  CloudRain,
  Cpu,
  Leaf,
  Sprout,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-6 pb-12 lg:pt-10 lg:pb-16 bg-gradient-to-b from-ivory via-ivory to-ivory-warm/70"
    >
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 bg-sage/15 rounded-full blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 w-72 h-72 bg-lime-fresh/20 rounded-full blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-ivory-border shadow-sm">
              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-lime-fresh/50 text-forest">
                <Leaf className="w-3 h-3" />
              </span>
              <span className="text-[11px] font-semibold tracking-wide text-forest uppercase">
                Explainable Crop Intelligence
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-[3.15rem] font-extrabold tracking-tight text-charcoal leading-[1.12]">
              Grow the Right Crop.{' '}
              <span className="text-forest block mt-1">
                Build a Better Harvest.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed max-w-lg">
              Crop recommendations driven by soil nutrients, weather inputs, and
              explainable machine learning.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <a
                href="#recommend"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-forest text-white font-semibold text-sm shadow-soft hover:bg-forest-700 hover:shadow-elevated active:scale-[0.98] transition-all"
              >
                <span>Explore Crop Recommendation</span>
                <ArrowRight className="w-4 h-4 text-lime-fresh" />
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white text-forest border border-forest/20 font-semibold text-sm hover:bg-forest-50 hover:border-forest/40 transition-all"
              >
                <span>Discover How It Works</span>
                <ChevronDown className="w-4 h-4" />
              </a>
            </div>

            {/* Key Specs Strip */}
            <div className="pt-4 border-t border-ivory-border/90 grid grid-cols-3 gap-4 max-w-md">
              <div>
                <p className="text-[11px] font-medium text-charcoal-subtle">Inputs</p>
                <p className="text-sm sm:text-base font-bold text-forest mt-0.5">7 Soil &amp; Climate</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-charcoal-subtle">Algorithms</p>
                <p className="text-sm sm:text-base font-bold text-forest mt-0.5">DT · RF · KNN</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-charcoal-subtle">Explainability</p>
                <p className="text-sm sm:text-base font-bold text-forest mt-0.5">SHAP &amp; LIME</p>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Field Photography + Floating Cards */}
          <div className="lg:col-span-6 relative px-1 sm:px-3">
            <div className="relative rounded-3xl overflow-hidden shadow-elevated border-4 border-white bg-forest-900 aspect-[16/10]">
              <img
                src={`${import.meta.env.BASE_URL}images/hero-field.jpg`}
                alt="Sunlit green crop rows across fertile farmland"
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-forest-900/50 via-transparent to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4">
                <div className="bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2 shadow-card border border-white/60 inline-flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-forest text-lime-fresh flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-charcoal">Beyond Black-Box AI</p>
                    <p className="text-[11px] text-charcoal-muted">
                      Predictions backed by feature-level evidence
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Card 1: Soil Health */}
            <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 shadow-elevated border border-ivory-border absolute -top-4 left-0 lg:-left-3 animate-float-slow">
              <div className="w-8 h-8 rounded-xl bg-forest-50 text-forest flex items-center justify-center">
                <Sprout className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-charcoal">Soil Health</p>
                <p className="text-[10px] text-charcoal-subtle">N · P · K &amp; pH</p>
              </div>
            </div>

            {/* Floating Card 2: Weather Insights */}
            <div className="hidden sm:flex items-center gap-2.5 bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 shadow-elevated border border-ivory-border absolute top-6 right-0 lg:-right-2 animate-float-delayed">
              <div className="w-8 h-8 rounded-xl bg-lime-fresh/35 text-forest flex items-center justify-center">
                <CloudRain className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-charcoal">Weather Insights</p>
                <p className="text-[10px] text-charcoal-subtle">Temp · Humidity · Rain</p>
              </div>
            </div>

            {/* Floating Card 3: AI-Powered Prediction */}
            <div className="hidden md:flex items-center gap-2.5 bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 shadow-elevated border border-ivory-border absolute bottom-16 -left-3 animate-float-delayed">
              <div className="w-8 h-8 rounded-xl bg-forest text-white flex items-center justify-center">
                <Cpu className="w-4 h-4 text-lime-fresh" />
              </div>
              <div>
                <p className="text-xs font-bold text-charcoal">AI Prediction</p>
                <p className="text-[10px] text-charcoal-subtle">DT · RF · KNN</p>
              </div>
            </div>

            {/* Floating Card 4: Smart Crop Selection */}
            <div className="hidden sm:flex items-center gap-2.5 bg-forest text-white rounded-2xl px-3.5 py-2.5 shadow-elevated border border-forest-400/30 absolute -bottom-4 right-2 lg:-right-2 animate-float-slow">
              <div className="w-8 h-8 rounded-xl bg-lime-fresh text-forest flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold">Smart Crop Selection</p>
                <p className="text-[10px] text-sage-light">SHAP &amp; LIME</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
