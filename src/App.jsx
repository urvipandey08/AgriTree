import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, Sprout, ArrowLeft } from 'lucide-react';
import Navbar from './components/Navbar';
import ModeLanding from './components/ModeLanding';
import FarmerMode from './components/FarmerMode';
import About from './components/About';
import Features from './components/Features';
import HowItWorks from './components/HowItWorks';
import CropRecommendation from './components/CropRecommendation';
import MLInsights from './components/MLInsights';
import ExplainableAI from './components/ExplainableAI';
import TechStack from './components/TechStack';
import ResponsibleAI from './components/ResponsibleAI';
import Footer from './components/Footer';
import { useLanguage } from './i18n/LanguageContext';
import {
  fetchBackendHealth,
  fetchEvaluationMetrics,
  fetchGlobalExplanations,
} from './services/api';

const EMPTY_FORM_VALUES = {
  N: '',
  P: '',
  K: '',
  ph: '',
  temperature: '',
  humidity: '',
  rainfall: '',
};

function getInitialModeFromHash() {
  if (typeof window === 'undefined') return 'home';
  const h = window.location.hash;
  if (h === '#farmer') return 'farmer';
  if (
    h === '#expert' ||
    h === '#recommend' ||
    h === '#ai-insights' ||
    h === '#explainable-ai'
  ) {
    return 'expert';
  }
  return 'home';
}

export default function App() {
  const { t } = useLanguage();
  const [mode, setMode] = useState(getInitialModeFromHash);
  const [apiStatus, setApiStatus] = useState({
    connected: false,
    models_loaded: false,
  });
  const [selectedModel, setSelectedModel] = useState('random_forest');
  const [evaluationData, setEvaluationData] = useState(null);
  const [globalExplain, setGlobalExplain] = useState(null);

  const [sharedValues, setSharedValues] = useState(EMPTY_FORM_VALUES);
  const [expertResult, setExpertResult] = useState(null);
  const [latestPrediction, setLatestPrediction] = useState(null);
  const [consensusResult, setConsensusResult] = useState(null);
  const [farmerHistory, setFarmerHistory] = useState([]);

  const [analysisView, setAnalysisView] = useState('overview');
  const [explainView, setExplainView] = useState('overview');

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash;
      if (h === '#home' || h === '') setMode('home');
      else if (h === '#farmer') setMode('farmer');
      else if (h === '#expert') setMode('expert');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateBackend() {
      const health = await fetchBackendHealth();
      if (!active) return;
      setApiStatus(health);

      if (health.connected && health.models_loaded) {
        if (health.default_model) {
          setSelectedModel(health.default_model);
        }
        try {
          const [evalRes, explainRes] = await Promise.all([
            fetchEvaluationMetrics(),
            fetchGlobalExplanations(),
          ]);
          if (!active) return;
          setEvaluationData(evalRes);
          setGlobalExplain(explainRes);
        } catch {
          // Keep null state cleanly if optional endpoints fail
        }
      }
    }

    hydrateBackend();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectMode = useCallback((nextMode) => {
    setMode(nextMode);
    if (typeof window !== 'undefined') {
      const targetHash = `#${nextMode}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleFarmerValuesChange = useCallback((nextValues) => {
    setSharedValues(nextValues);
    setExpertResult(null);
    setLatestPrediction(null);
    setConsensusResult(null);
  }, []);

  const handleConsensusComplete = useCallback((record, addToHistory = false) => {
    setConsensusResult(record);
    if (record && addToHistory) {
      setFarmerHistory((prev) => [record, ...prev].slice(0, 10));
    }
  }, []);

  const handleViewDetailedAnalysis = useCallback((record) => {
    if (record) {
      const refModelId = record.reference_model_id || 'random_forest';
      const refPred = record.predictions?.[refModelId];
      if (refPred) {
        const hydrated = {
          mode: 'live',
          ...refPred,
          inputs: record.inputs,
          range_warnings: record.range_warnings || refPred.range_warnings || {},
          timestamp: record.timestamp,
        };
        setSelectedModel(refModelId);
        setExpertResult(hydrated);
        setLatestPrediction(hydrated);
        setExplainView('local_shap');
      }
    }
    setMode('expert');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '#expert');
      setTimeout(() => {
        const target = document.getElementById('explainable-ai');
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 80);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <Navbar mode={mode} onSelectMode={handleSelectMode} apiStatus={apiStatus} />

      <main className="flex-1">
        {mode === 'home' && <ModeLanding onSelectMode={handleSelectMode} />}

        {mode === 'farmer' && (
          <FarmerMode
            apiStatus={apiStatus}
            values={sharedValues}
            onValuesChange={handleFarmerValuesChange}
            onResetValues={() => handleFarmerValuesChange(EMPTY_FORM_VALUES)}
            consensusResult={consensusResult}
            onConsensusComplete={handleConsensusComplete}
            reportHistory={farmerHistory}
            onSwitchToExpert={() => handleSelectMode('expert')}
            onViewDetailedAnalysis={handleViewDetailedAnalysis}
          />
        )}

        {mode === 'expert' && (
          <>
            <section className="bg-white border-b border-ivory-border py-5">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-forest">
                    <BarChart3 className="w-4 h-4" />
                    <span>{t('expert.bannerTag')}</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-charcoal tracking-tight">
                    {t('expert.bannerTitle')}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectMode('home')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ivory border border-ivory-border text-xs font-semibold text-charcoal hover:border-forest transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t('common.home')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectMode('farmer')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-50 border border-forest-100 text-xs font-bold text-forest hover:bg-forest-100 transition-colors"
                  >
                    <Sprout className="w-3.5 h-3.5" />
                    <span>{t('common.switchToFarmer')}</span>
                  </button>
                </div>
              </div>
            </section>

            <CropRecommendation
              apiStatus={apiStatus}
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
              values={sharedValues}
              onValuesChange={setSharedValues}
              result={expertResult}
              onResultChange={setExpertResult}
              onPredictionComplete={setLatestPrediction}
              onExploreExplainability={() => setExplainView('local_shap')}
            />
            <MLInsights
              evaluationData={evaluationData}
              globalExplain={globalExplain}
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
              activeView={analysisView}
              onViewChange={setAnalysisView}
            />
            <ExplainableAI
              globalExplain={globalExplain}
              latestPrediction={latestPrediction}
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
              activeView={explainView}
              onViewChange={setExplainView}
              apiStatus={apiStatus}
            />
            <About />
            <Features />
            <HowItWorks />
            <TechStack />
            <ResponsibleAI />
          </>
        )}
      </main>

      <Footer mode={mode} onSelectMode={handleSelectMode} />
    </div>
  );
}
