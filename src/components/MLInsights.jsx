import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  GitBranch,
  Trees,
  Waypoints,
  CheckCircle2,
  Database,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Grid3X3,
  Award,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { ML_MODELS } from '../constants/agritreeData';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

const MODEL_ICONS = {
  decision_tree: GitBranch,
  random_forest: Trees,
  knn: Waypoints,
};

const ANALYSIS_CARD_META = [
  { id: 'performance', icon: Award },
  { id: 'metrics', icon: Activity },
  { id: 'confusion', icon: Grid3X3 },
  { id: 'comparison', icon: BarChart3 },
  { id: 'importance', icon: Trees },
  { id: 'tree', icon: GitBranch },
];

export default function MLInsights({
  evaluationData,
  globalExplain,
  selectedModel,
  onModelChange,
  activeView = 'overview',
  onViewChange,
}) {
  const { t, translateCrop, translateFeature, translateModelName } = useLanguage();
  const { ref, isVisible } = useReveal();
  const [matrixModel, setMatrixModel] = useState(selectedModel || 'random_forest');
  const [importanceModel, setImportanceModel] = useState(
    selectedModel === 'decision_tree' ? 'decision_tree' : 'random_forest'
  );

  useEffect(() => {
    if (selectedModel) {
      setMatrixModel(selectedModel);
      if (selectedModel === 'decision_tree' || selectedModel === 'random_forest') {
        setImportanceModel(selectedModel);
      }
    }
  }, [selectedModel]);

  const setView = (viewId) => {
    if (onViewChange) onViewChange(viewId);
  };

  const hasLiveMetrics =
    evaluationData &&
    Array.isArray(evaluationData.comparison) &&
    evaluationData.comparison.length > 0;

  const cards = ANALYSIS_CARD_META.map((c) => ({
    ...c,
    title: t(`analysis.cards.${c.id}.title`),
    subtitle: t(`analysis.cards.${c.id}.subtitle`),
    tab: t(`analysis.cards.${c.id}.tab`),
  }));

  const activeCard = cards.find((c) => c.id === activeView);

  return (
    <section
      id="ai-insights"
      className="py-12 lg:py-16 bg-white border-t border-ivory-border"
    >
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-forest-50 text-forest text-xs font-bold uppercase tracking-wider mb-2">
              {t('analysis.badge')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
              {t('analysis.heading')}
            </h2>
            <p className="mt-1.5 text-sm text-charcoal-muted">{t('analysis.sub')}</p>
          </div>

          {evaluationData?.selected_model_id && (
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-ivory border border-ivory-border text-xs font-bold text-forest self-start lg:self-auto">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                {t('analysis.bestModel', {
                  name: translateModelName(evaluationData.selected_model_id),
                })}
              </span>
            </div>
          )}
        </div>

        {activeView === 'overview' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ML_MODELS.map((model) => {
                const Icon = MODEL_ICONS[model.id] || Trees;
                const isSelected = selectedModel === model.id;
                const liveRow = evaluationData?.comparison?.find(
                  (r) => r.model_id === model.id
                );

                return (
                  <div
                    key={model.id}
                    onClick={() => onModelChange(model.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onModelChange(model.id);
                      }
                    }}
                    className={`rounded-2xl p-4 border transition-all card-hover flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-forest text-white border-forest shadow-soft'
                        : 'bg-ivory/60 text-charcoal border-ivory-border hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-lime-fresh text-forest'
                            : 'bg-forest-50 text-forest'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold truncate">
                          {t(`models.${model.id}.name`)}
                        </h3>
                        <p
                          className={`text-[11px] truncate ${
                            isSelected ? 'text-sage-light' : 'text-charcoal-subtle'
                          }`}
                        >
                          {t(`models.${model.id}.role`)}
                        </p>
                      </div>
                    </div>
                    {liveRow ? (
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                          isSelected
                            ? 'bg-lime-fresh text-forest'
                            : 'bg-white text-forest border border-ivory-border'
                        }`}
                      >
                        {(liveRow.accuracy * 100).toFixed(2)}%
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold opacity-70 shrink-0">
                        {t('analysis.selectPrompt')}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setView(card.id)}
                    className="group text-left bg-ivory/60 hover:bg-white rounded-2xl p-5 border border-ivory-border hover:border-forest/40 shadow-card card-hover flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-ivory-border text-forest group-hover:bg-forest group-hover:text-lime-fresh transition-colors flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-forest opacity-80 group-hover:opacity-100">
                          <span>{t('common.open')}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-charcoal group-hover:text-forest transition-colors">
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs text-charcoal-muted leading-relaxed">
                        {card.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-ivory/65 rounded-3xl p-5 sm:p-7 border border-ivory-border space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-ivory-border">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setView('overview')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-ivory-border text-xs font-bold text-forest hover:bg-forest hover:text-white transition-colors shadow-sm"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t('analysis.backBtn')}</span>
                </button>
                <div className="text-xs text-charcoal-subtle flex items-center gap-1.5">
                  <span>{t('analysis.breadcrumbRoot')}</span>
                  <span>/</span>
                  <span className="font-bold text-charcoal">{activeCard?.title}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {cards.map((card) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setView(card.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                      activeView === card.id
                        ? 'bg-forest text-white'
                        : 'bg-white text-charcoal-muted hover:text-charcoal border border-ivory-border'
                    }`}
                  >
                    {card.tab}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-charcoal">{activeCard?.title}</h3>
              <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
                {activeCard?.subtitle}
              </p>
            </div>

            {activeView === 'performance' &&
              (hasLiveMetrics ? (
                <PerformanceView
                  evaluationData={evaluationData}
                  selectedModel={selectedModel}
                  onModelChange={onModelChange}
                  t={t}
                  translateModelName={translateModelName}
                />
              ) : (
                <AwaitingEvaluationBanner t={t} />
              ))}

            {activeView === 'metrics' &&
              (hasLiveMetrics ? (
                <MetricsBreakdownView
                  evaluationData={evaluationData}
                  selectedModel={selectedModel}
                  t={t}
                  translateModelName={translateModelName}
                />
              ) : (
                <AwaitingEvaluationBanner t={t} />
              ))}

            {activeView === 'confusion' &&
              (hasLiveMetrics ? (
                <ConfusionMatrixView
                  evaluationData={evaluationData}
                  matrixModel={matrixModel}
                  onMatrixModelChange={setMatrixModel}
                  t={t}
                  translateCrop={translateCrop}
                  translateModelName={translateModelName}
                />
              ) : (
                <AwaitingEvaluationBanner t={t} />
              ))}

            {activeView === 'comparison' &&
              (hasLiveMetrics ? (
                <ModelComparisonView
                  evaluationData={evaluationData}
                  t={t}
                  translateModelName={translateModelName}
                />
              ) : (
                <AwaitingEvaluationBanner t={t} />
              ))}

            {activeView === 'importance' && (
              <FeatureImportanceSubView
                globalExplain={globalExplain}
                importanceModel={importanceModel}
                onImportanceModelChange={setImportanceModel}
                t={t}
                translateFeature={translateFeature}
                translateModelName={translateModelName}
              />
            )}

            {activeView === 'tree' && (
              <DecisionTreeSubView
                globalExplain={globalExplain}
                t={t}
                translateCrop={translateCrop}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function PerformanceView({
  evaluationData,
  selectedModel,
  onModelChange,
  t,
  translateModelName,
}) {
  const info = evaluationData.dataset_info;
  return (
    <div className="space-y-5">
      {info && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatBox label={t('analysis.stats.totalRows')} value={info.rows_after_cleaning} />
          <StatBox label={t('analysis.stats.trainRows')} value={info.train_rows} />
          <StatBox label={t('analysis.stats.testRows')} value={info.test_rows} />
          <StatBox label={t('analysis.stats.cropClasses')} value={info.num_classes} />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {evaluationData.comparison.map((row) => {
          const active = row.model_id === selectedModel;
          const isBest = row.model_id === evaluationData.selected_model_id;
          return (
            <div
              key={row.model_id}
              onClick={() => onModelChange(row.model_id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onModelChange(row.model_id);
                }
              }}
              className={`rounded-2xl p-5 border transition-all ${
                active
                  ? 'bg-forest text-white border-forest shadow-soft'
                  : 'bg-white text-charcoal border-ivory-border hover:border-sage'
              }`}
            >
              <div className="flex items-center justify-between mb-3 gap-2">
                <h4 className="font-bold text-base truncate">
                  {translateModelName(row.model_id)}
                </h4>
                {isBest && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-lime-fresh text-forest shrink-0">
                    {t('analysis.stats.topF1')}
                  </span>
                )}
              </div>
              <div className="text-3xl font-extrabold">
                {(row.accuracy * 100).toFixed(2)}%
              </div>
              <p
                className={`text-xs mt-1 ${
                  active ? 'text-sage-light' : 'text-charcoal-subtle'
                }`}
              >
                {t('analysis.stats.heldOutLine', {
                  f1: (row.f1_score * 100).toFixed(2),
                })}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MetricsBreakdownView({ evaluationData, selectedModel, t, translateModelName }) {
  return (
    <div className="bg-white rounded-2xl border border-ivory-border overflow-x-auto shadow-sm">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-ivory-border bg-ivory/50 text-xs text-charcoal-subtle uppercase">
            <th className="py-3.5 px-5 font-bold">{t('analysis.table.algorithm')}</th>
            <th className="py-3.5 px-5 font-bold">{t('analysis.table.accuracy')}</th>
            <th className="py-3.5 px-5 font-bold">{t('analysis.table.precision')}</th>
            <th className="py-3.5 px-5 font-bold">{t('analysis.table.recall')}</th>
            <th className="py-3.5 px-5 font-bold">{t('analysis.table.f1')}</th>
          </tr>
        </thead>
        <tbody>
          {evaluationData.comparison.map((row) => (
            <tr
              key={row.model_id}
              className="border-b border-ivory-border/70 last:border-none hover:bg-ivory/40"
            >
              <td className="py-3.5 px-5 font-bold text-charcoal flex items-center gap-2">
                <span>{translateModelName(row.model_id)}</span>
                {row.model_id === selectedModel && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-fresh/50 text-forest">
                    {t('common.activeBadge')}
                  </span>
                )}
              </td>
              <td className="py-3.5 px-5 font-bold text-forest">
                {(row.accuracy * 100).toFixed(2)}%
              </td>
              <td className="py-3.5 px-5 font-semibold text-charcoal">
                {(row.precision * 100).toFixed(2)}%
              </td>
              <td className="py-3.5 px-5 font-semibold text-charcoal">
                {(row.recall * 100).toFixed(2)}%
              </td>
              <td className="py-3.5 px-5 font-semibold text-charcoal">
                {(row.f1_score * 100).toFixed(2)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ConfusionMatrixView({
  evaluationData,
  matrixModel,
  onMatrixModelChange,
  t,
  translateCrop,
  translateModelName,
}) {
  const activeMatrix = evaluationData?.confusion_matrices?.[matrixModel] || null;
  const activeModelName = translateModelName(matrixModel);

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-ivory-border shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-bold text-charcoal">
            {t('analysis.cmTitle', { name: activeModelName })}
          </h4>
          <p className="text-xs text-charcoal-subtle">{t('analysis.cmSub')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {ML_MODELS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onMatrixModelChange(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                matrixModel === m.id
                  ? 'bg-forest text-white'
                  : 'bg-ivory text-charcoal-muted hover:text-charcoal border border-ivory-border'
              }`}
            >
              {translateModelName(m.id)}
            </button>
          ))}
        </div>
      </div>

      {activeMatrix ? (
        <ConfusionMatrixGrid
          matrixData={activeMatrix}
          t={t}
          translateCrop={translateCrop}
        />
      ) : (
        <p className="text-xs text-charcoal-muted">
          {t('analysis.cmUnavailable', { name: activeModelName })}
        </p>
      )}
    </div>
  );
}

function ModelComparisonView({ evaluationData, t, translateModelName }) {
  const accLabel = t('analysis.table.accuracy');
  const precLabel = t('analysis.table.precision');
  const recLabel = t('analysis.table.recall');
  const f1Label = t('analysis.table.f1');

  const chartData = evaluationData.comparison.map((r) => ({
    name: translateModelName(r.model_id),
    [accLabel]: +(r.accuracy * 100).toFixed(2),
    [precLabel]: +(r.precision * 100).toFixed(2),
    [recLabel]: +(r.recall * 100).toFixed(2),
    [f1Label]: +(r.f1_score * 100).toFixed(2),
  }));

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-ivory-border shadow-sm space-y-3">
      <h4 className="text-base font-bold text-charcoal">
        {t('analysis.comparisonTitle')}
      </h4>
      <div className="h-[360px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E7D5" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#202B24', fontWeight: 600 }} />
            <YAxis domain={[90, 100]} tick={{ fontSize: 11, fill: '#4B5950' }} unit="%" />
            <Tooltip formatter={(v) => `${v}%`} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey={accLabel} fill="#174B35" radius={[5, 5, 0, 0]} />
            <Bar dataKey={precLabel} fill="#4F926E" radius={[5, 5, 0, 0]} />
            <Bar dataKey={recLabel} fill="#8FAF8F" radius={[5, 5, 0, 0]} />
            <Bar dataKey={f1Label} fill="#C4E86B" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function FeatureImportanceSubView({
  globalExplain,
  importanceModel,
  onImportanceModelChange,
  t,
  translateFeature,
  translateModelName,
}) {
  const rfImp =
    globalExplain?.feature_importances_by_model?.random_forest ||
    globalExplain?.feature_importance ||
    null;
  const dtImp =
    globalExplain?.feature_importances_by_model?.decision_tree || null;
  const rawData = importanceModel === 'decision_tree' ? dtImp : rfImp;
  const activeData = rawData
    ? rawData.map((row) => ({
        ...row,
        featureLabel: translateFeature(row.feature),
      }))
    : null;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-5 sm:p-6 border border-ivory-border shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-charcoal">
              {t('analysis.impTitle', { name: translateModelName(importanceModel) })}
            </h4>
            <p className="text-xs text-charcoal-subtle">{t('analysis.impSub')}</p>
          </div>
          <div className="flex items-center gap-1.5">
            {['random_forest', 'decision_tree'].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onImportanceModelChange(id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                  importanceModel === id
                    ? 'bg-forest text-white'
                    : 'bg-ivory text-charcoal-muted hover:text-charcoal border border-ivory-border'
                }`}
              >
                {translateModelName(id)}
              </button>
            ))}
          </div>
        </div>

        {activeData ? (
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeData}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E7D5" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#4B5950' }} />
                <YAxis
                  dataKey="featureLabel"
                  type="category"
                  width={115}
                  tick={{ fontSize: 11, fill: '#202B24', fontWeight: 600 }}
                />
                <Tooltip formatter={(val) => Number(val).toFixed(4)} />
                <Bar dataKey="importance" fill="#174B35" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-xs text-charcoal-muted">{t('analysis.impUnavailable')}</p>
        )}
      </div>

      <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          <strong>{t('analysis.impNoteLabel')}</strong> {t('analysis.impNoteBody')}
        </p>
      </div>
    </div>
  );
}

function DecisionTreeSubView({ globalExplain, t, translateCrop }) {
  const tree = globalExplain?.decision_tree;
  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-ivory-border shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-base font-bold text-charcoal">
          {t('analysis.treeTitle', { depth: tree?.max_depth_shown ?? 3 })}
        </h4>
        {tree?.total_tree_depth && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-ivory border border-ivory-border text-forest">
            {t('analysis.treeTotalDepth', { depth: tree.total_tree_depth })}
          </span>
        )}
      </div>

      {tree?.nodes ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {tree.nodes.map((node) => (
            <div
              key={node.node_id}
              className="rounded-2xl p-4 bg-ivory/70 border border-ivory-border text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-forest">
                  {t('analysis.nodeLabel', { id: node.node_id, depth: node.depth })}
                </span>
                <span className="text-[11px] text-charcoal-subtle">
                  n = {node.samples}
                </span>
              </div>
              {node.is_leaf ? (
                <p className="font-bold text-charcoal">
                  {t('analysis.leafLabel', {
                    crop: translateCrop(node.predicted_class),
                  })}
                </p>
              ) : (
                <p className="font-semibold text-charcoal">
                  {t('analysis.splitLabel')}{' '}
                  <code className="text-forest">{node.feature}</code> &le;{' '}
                  {Number(node.threshold).toFixed(2)}
                </p>
              )}
              <p className="text-[11px] text-charcoal-muted">
                {t('analysis.majorityLabel', {
                  crop: translateCrop(node.predicted_class),
                  gini: Number(node.impurity).toFixed(3),
                })}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-charcoal-muted">{t('analysis.treeUnavailable')}</p>
      )}
    </div>
  );
}

function StatBox({ label, value }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-ivory-border shadow-sm">
      <div className="text-[11px] text-charcoal-subtle">{label}</div>
      <div className="text-xl font-extrabold text-forest mt-0.5">{value}</div>
    </div>
  );
}

function ConfusionMatrixGrid({ matrixData, t, translateCrop }) {
  const { labels = [], matrix = [] } = matrixData;
  const maxVal = Math.max(1, ...matrix.flat());

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-[10px] w-full">
        <thead>
          <tr>
            <th className="p-1 text-left text-charcoal-subtle">
              {t('analysis.cmActualPred')}
            </th>
            {labels.map((lbl) => (
              <th
                key={lbl}
                className="p-1 font-semibold text-charcoal-muted capitalize text-center truncate max-w-[46px]"
                title={translateCrop(lbl)}
              >
                {lbl.slice(0, 4)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, rIdx) => (
            <tr key={labels[rIdx] || rIdx}>
              <td className="p-1 font-semibold text-charcoal pr-2 whitespace-nowrap">
                {translateCrop(labels[rIdx])}
              </td>
              {row.map((val, cIdx) => {
                const intensity = val / maxVal;
                const isDiag = rIdx === cIdx;
                return (
                  <td
                    key={cIdx}
                    title={`${translateCrop(labels[rIdx])} → ${translateCrop(
                      labels[cIdx]
                    )} (${val})`}
                    className="p-1 text-center font-semibold border border-white rounded"
                    style={{
                      backgroundColor:
                        val === 0
                          ? '#F7F8F1'
                          : isDiag
                          ? `rgba(23, 75, 53, ${0.22 + intensity * 0.78})`
                          : `rgba(196, 100, 60, ${0.15 + intensity * 0.6})`,
                      color: intensity > 0.5 && isDiag ? '#FFFFFF' : '#202B24',
                    }}
                  >
                    {val}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AwaitingEvaluationBanner({ t }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-dashed border-sage/70 flex items-center gap-4">
      <Database className="w-6 h-6 text-amber-700 shrink-0" />
      <div className="text-xs sm:text-sm text-charcoal-muted">
        <strong className="text-charcoal block mb-0.5">
          {t('analysis.pendingTitle')}
        </strong>
        <span>{t('analysis.pendingBody')}</span>
      </div>
    </div>
  );
}
