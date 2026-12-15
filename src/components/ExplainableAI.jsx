import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  Sparkles,
  GitBranch,
  BarChart2,
  Layers,
  Compass,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import { ML_MODELS } from '../constants/agritreeData';
import { useReveal } from '../hooks/useReveal';
import { useLanguage } from '../i18n/LanguageContext';

const XAI_CARD_META = [
  { id: 'local_shap', icon: Layers },
  { id: 'global_shap', icon: Sparkles },
  { id: 'local_lime', icon: Compass },
  { id: 'feature_importance', icon: BarChart2 },
  { id: 'decision_tree', icon: GitBranch },
];

function getValueColor(normalizedValue) {
  const t = Math.max(0, Math.min(1, Number(normalizedValue) || 0));
  if (t < 0.33) return '#6B9080';
  if (t < 0.67) return '#D4A338';
  return '#174B35';
}

export default function ExplainableAI({
  globalExplain,
  latestPrediction,
  selectedModel = 'random_forest',
  onModelChange,
  activeView = 'overview',
  onViewChange,
  apiStatus,
}) {
  const { t, translateCrop, translateFeature, translateModelName } = useLanguage();
  const { ref, isVisible } = useReveal();

  const setView = (viewId) => {
    if (onViewChange) onViewChange(viewId);
  };

  const activeModelName = translateModelName(selectedModel);

  const modelShap =
    globalExplain?.shap_by_model?.[selectedModel] ||
    (selectedModel === 'random_forest' && globalExplain?.shap_summary
      ? { mean_importance: globalExplain.shap_summary, summary_points: [] }
      : null);

  const rfImportance =
    globalExplain?.feature_importances_by_model?.random_forest ||
    globalExplain?.feature_importance ||
    null;
  const dtImportance =
    globalExplain?.feature_importances_by_model?.decision_tree || null;

  const predictionMatchesModel =
    latestPrediction &&
    latestPrediction.mode === 'live' &&
    latestPrediction.model_id === selectedModel;

  const hasLocalShap =
    predictionMatchesModel &&
    Array.isArray(latestPrediction.local_shap) &&
    latestPrediction.local_shap.length > 0;

  const hasLocalLime =
    predictionMatchesModel &&
    Array.isArray(latestPrediction.local_lime) &&
    latestPrediction.local_lime.length > 0;

  const cards = XAI_CARD_META.map((c) => ({
    ...c,
    title: t(`xai.cards.${c.id}.title`),
    subtitle: t(`xai.cards.${c.id}.subtitle`),
    tab: t(`xai.cards.${c.id}.tab`),
  }));

  const activeCard = cards.find((c) => c.id === activeView);

  return (
    <section
      id="explainable-ai"
      className="py-12 lg:py-16 bg-ivory border-t border-ivory-border"
    >
      <div
        ref={ref}
        className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal-section ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest text-lime-fresh text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('xai.badge')}</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
              {t('xai.heading')}
            </h2>
            <p className="mt-1.5 text-sm text-charcoal-muted">
              {t('xai.subPrefix')}{' '}
              <strong className="text-forest">{activeModelName}</strong>.
            </p>
          </div>

          {onModelChange && (
            <div className="flex flex-wrap items-center gap-1.5">
              {ML_MODELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onModelChange(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    selectedModel === m.id
                      ? 'bg-forest text-white border-forest shadow-sm'
                      : 'bg-white text-charcoal border-ivory-border hover:border-sage'
                  }`}
                >
                  {translateModelName(m.id)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Context Strip */}
        <div className="bg-white rounded-2xl px-4 py-3 border border-ivory-border shadow-sm mb-6 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-charcoal-subtle uppercase tracking-wider text-[11px]">
              {t('xai.activeModelLabel')}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-forest text-lime-fresh font-bold">
              <CheckCircle2 className="w-3 h-3" />
              <span>{activeModelName}</span>
            </span>
            {predictionMatchesModel && (
              <span className="px-2.5 py-0.5 rounded-full bg-lime-fresh/45 text-forest font-bold">
                {t('xai.cropBadge', {
                  crop: translateCrop(latestPrediction.predicted_crop),
                })}
              </span>
            )}
          </div>
          <span className="text-charcoal-muted">
            {predictionMatchesModel
              ? `N=${latestPrediction.inputs.N}, P=${latestPrediction.inputs.P}, K=${latestPrediction.inputs.K}, pH=${latestPrediction.inputs.ph}, T=${latestPrediction.inputs.temperature}°C, H=${latestPrediction.inputs.humidity}%, R=${latestPrediction.inputs.rainfall}mm`
              : t('xai.submitPrompt')}
          </span>
        </div>

        {/* OVERVIEW PAGE */}
        {activeView === 'overview' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => {
              const Icon = card.icon;
              const isLocalReady =
                (card.id === 'local_shap' && hasLocalShap) ||
                (card.id === 'local_lime' && hasLocalLime);

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setView(card.id)}
                  className="group text-left bg-white rounded-2xl p-5 border border-ivory-border hover:border-forest/40 shadow-card card-hover flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest group-hover:bg-forest group-hover:text-lime-fresh transition-colors flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex items-center gap-2">
                        {isLocalReady && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                            {t('common.ready')}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-forest">
                          <span>{t('common.open')}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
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
        ) : (
          /* DEDICATED NESTED XAI VIEW */
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-ivory-border shadow-card space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-ivory-border">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setView('overview')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ivory border border-ivory-border text-xs font-bold text-forest hover:bg-forest hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t('xai.backBtn')}</span>
                </button>
                <div className="text-xs text-charcoal-subtle flex items-center gap-1.5">
                  <span>{t('xai.breadcrumbRoot')}</span>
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
                        : 'bg-ivory text-charcoal-muted hover:text-charcoal border border-ivory-border'
                    }`}
                  >
                    {card.tab}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-charcoal">
                {activeCard?.title} — {activeModelName}
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
                {activeCard?.subtitle}
              </p>
            </div>

            {/* 1. LOCAL SHAP */}
            {activeView === 'local_shap' && (
              <div className="space-y-4">
                {predictionMatchesModel && latestPrediction.shap_error ? (
                  <XaiErrorState message={latestPrediction.shap_error} />
                ) : hasLocalShap ? (
                  <>
                    <DivergingContributionChart
                      data={latestPrediction.local_shap.map((item) => ({
                        label: `${translateFeature(item.feature)} (${item.feature_value})`,
                        value: item.value,
                      }))}
                      title={t('xai.localShapTitle', {
                        crop: translateCrop(latestPrediction.predicted_crop),
                      })}
                      yWidth={155}
                    />
                    <ContributionLegend t={t} />
                  </>
                ) : (
                  <XaiActionPrompt
                    apiStatus={apiStatus}
                    label={t('xai.localShapPrompt', { model: activeModelName })}
                    t={t}
                  />
                )}
              </div>
            )}

            {/* 2. GLOBAL SHAP SUMMARY */}
            {activeView === 'global_shap' && (
              <div className="space-y-5">
                {modelShap && modelShap.mean_importance ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-muted bg-ivory/70 px-4 py-2.5 rounded-xl border border-ivory-border">
                      <span>
                        {t('xai.methodLabel')}{' '}
                        <strong>
                          {selectedModel === 'knn'
                            ? t('xai.methodKernel')
                            : t('xai.methodTree')}
                        </strong>
                      </span>
                      <span>
                        {t('xai.evaluatedSamples', { count: modelShap.sample_count })}
                        {selectedModel === 'knn' ? t('xai.knnRuntimeNote') : ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-5 bg-ivory/50 rounded-2xl p-5 border border-ivory-border">
                        <h4 className="text-sm font-bold text-charcoal mb-1">
                          {t('xai.globalShapImpTitle')}
                        </h4>
                        <p className="text-[11px] text-charcoal-subtle mb-3">
                          {t('xai.globalShapImpSub')}
                        </p>
                        <RankedBarChart
                          data={modelShap.mean_importance.map((row) => ({
                            ...row,
                            featureLabel: translateFeature(row.feature),
                          }))}
                          valueKey="mean_abs_shap"
                          labelKey="featureLabel"
                          color="#174B35"
                        />
                      </div>

                      <div className="lg:col-span-7 bg-ivory/50 rounded-2xl p-5 border border-ivory-border">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <h4 className="text-sm font-bold text-charcoal">
                            {t('xai.summaryPlotTitle')}
                          </h4>
                          <div className="flex items-center gap-2 text-[10px] font-semibold text-charcoal-subtle">
                            <span className="inline-flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#6B9080]" />
                              {t('xai.summaryLow')}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#D4A338]" />
                              {t('xai.summaryMid')}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#174B35]" />
                              {t('xai.summaryHigh')}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-charcoal-subtle mb-3">
                          {t('xai.summarySub')}
                        </p>
                        {Array.isArray(modelShap.summary_points) &&
                        modelShap.summary_points.length > 0 ? (
                          <ShapSummaryPlot
                            points={modelShap.summary_points}
                            featureOrder={modelShap.mean_importance.map(
                              (f) => f.feature
                            )}
                            t={t}
                            translateCrop={translateCrop}
                            translateFeature={translateFeature}
                          />
                        ) : (
                          <XaiErrorState message={t('xai.summaryUnavailable')} />
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <XaiErrorState
                    message={t('xai.globalShapError', { model: activeModelName })}
                  />
                )}
              </div>
            )}

            {/* 3. LOCAL LIME */}
            {activeView === 'local_lime' && (
              <div className="space-y-4">
                {predictionMatchesModel && latestPrediction.lime_error ? (
                  <XaiErrorState message={latestPrediction.lime_error} />
                ) : hasLocalLime ? (
                  <>
                    <DivergingContributionChart
                      data={latestPrediction.local_lime.map((item) => ({
                        label: item.rule,
                        value: item.weight,
                      }))}
                      title={t('xai.localLimeTitle', {
                        crop: translateCrop(latestPrediction.predicted_crop),
                      })}
                      yWidth={155}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {latestPrediction.local_lime.map((item) => (
                        <div
                          key={item.rule}
                          className="flex items-center justify-between px-3 py-2 rounded-xl bg-ivory/70 border border-ivory-border text-xs"
                        >
                          <span
                            className="font-medium text-charcoal truncate pr-2"
                            title={item.rule}
                          >
                            {item.rule}
                          </span>
                          <span
                            className={`font-bold shrink-0 ${
                              item.weight >= 0 ? 'text-forest' : 'text-[#B84A39]'
                            }`}
                          >
                            {item.weight >= 0 ? '+' : ''}
                            {item.weight.toFixed(4)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <ContributionLegend t={t} />
                  </>
                ) : (
                  <XaiActionPrompt
                    apiStatus={apiStatus}
                    label={t('xai.localLimePrompt', { model: activeModelName })}
                    t={t}
                  />
                )}
              </div>
            )}

            {/* 4. FEATURE IMPORTANCE */}
            {activeView === 'feature_importance' && (
              <div className="space-y-4">
                {selectedModel === 'knn' && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900">
                    {t('xai.knnImpNotice')}
                  </div>
                )}
                {rfImportance || dtImportance ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div
                      className={`rounded-2xl p-5 border ${
                        selectedModel === 'random_forest'
                          ? 'bg-forest-50/40 border-forest/40'
                          : 'bg-ivory/50 border-ivory-border'
                      }`}
                    >
                      <h4 className="text-sm font-bold text-charcoal mb-3">
                        {t('xai.rfImpTitle')}
                      </h4>
                      {rfImportance ? (
                        <RankedBarChart
                          data={rfImportance.map((r) => ({
                            ...r,
                            featureLabel: translateFeature(r.feature),
                          }))}
                          valueKey="importance"
                          labelKey="featureLabel"
                          color="#174B35"
                        />
                      ) : (
                        <XaiErrorState message={t('xai.rfImpErr')} />
                      )}
                    </div>
                    <div
                      className={`rounded-2xl p-5 border ${
                        selectedModel === 'decision_tree'
                          ? 'bg-forest-50/40 border-forest/40'
                          : 'bg-ivory/50 border-ivory-border'
                      }`}
                    >
                      <h4 className="text-sm font-bold text-charcoal mb-3">
                        {t('xai.dtImpTitle')}
                      </h4>
                      {dtImportance ? (
                        <RankedBarChart
                          data={dtImportance.map((r) => ({
                            ...r,
                            featureLabel: translateFeature(r.feature),
                          }))}
                          valueKey="importance"
                          labelKey="featureLabel"
                          color="#4F926E"
                        />
                      ) : (
                        <XaiErrorState message={t('xai.dtImpErr')} />
                      )}
                    </div>
                  </div>
                ) : (
                  <XaiErrorState message={t('xai.treeImpErr')} />
                )}

                <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    <strong>{t('xai.impDisclaimerTitle')}</strong>{' '}
                    {t('xai.impDisclaimerBody')}
                  </p>
                </div>
              </div>
            )}

            {/* 5. DECISION TREE VISUALIZATION */}
            {activeView === 'decision_tree' && (
              <div className="space-y-4">
                {globalExplain?.decision_tree?.nodes ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-muted">
                      <span>{t('xai.dtHeading')}</span>
                      <span className="font-semibold px-3 py-1 rounded-full bg-ivory border border-ivory-border text-forest">
                        {t('xai.dtDepthBadge', {
                          shown: globalExplain.decision_tree.max_depth_shown,
                          total: globalExplain.decision_tree.total_tree_depth,
                        })}
                      </span>
                    </div>
                    <DecisionTreePreview
                      tree={globalExplain.decision_tree}
                      t={t}
                      translateCrop={translateCrop}
                    />
                  </>
                ) : (
                  <XaiErrorState message={t('xai.dtUnavailable')} />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function RankedBarChart({ data, valueKey, labelKey, color }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 18, left: 10, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E7D5" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11, fill: '#4B5950' }} />
          <YAxis
            dataKey={labelKey}
            type="category"
            width={112}
            tick={{ fontSize: 11, fill: '#202B24', fontWeight: 600 }}
          />
          <Tooltip formatter={(val) => Number(val).toFixed(4)} />
          <Bar dataKey={valueKey} fill={color} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function DivergingContributionChart({ data, title, yWidth = 140 }) {
  return (
    <div>
      {title && <p className="text-xs font-bold text-forest mb-2">{title}</p>}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 6, right: 20, left: 10, bottom: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E7D5" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#4B5950' }} />
            <YAxis
              dataKey="label"
              type="category"
              width={yWidth}
              tick={{ fontSize: 11, fill: '#202B24', fontWeight: 600 }}
            />
            <ReferenceLine x={0} stroke="#202B24" strokeOpacity={0.45} />
            <Tooltip formatter={(val) => Number(val).toFixed(5)} />
            <Bar dataKey="value" radius={[4, 4, 4, 4]}>
              {data.map((entry, idx) => (
                <Cell
                  key={`cell-${idx}`}
                  fill={entry.value >= 0 ? '#174B35' : '#C86446'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ShapSummaryPlot({ points, featureOrder, t, translateCrop, translateFeature }) {
  const ordered = useMemo(() => {
    const rev = [...featureOrder].reverse();
    const indexMap = Object.fromEntries(rev.map((feat, i) => [feat, i]));
    return points.map((pt, idx) => {
      const baseY = indexMap[pt.feature] ?? 0;
      const jitter = (((idx * 37) % 11) - 5) * 0.045;
      return {
        ...pt,
        yPos: baseY + jitter,
      };
    });
  }, [points, featureOrder]);

  const revLabels = useMemo(() => [...featureOrder].reverse(), [featureOrder]);

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 16, left: 10, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E7D5" />
          <XAxis
            type="number"
            dataKey="shap_value"
            name="SHAP Value"
            tick={{ fontSize: 11, fill: '#4B5950' }}
          />
          <YAxis
            type="number"
            dataKey="yPos"
            domain={[-0.6, Math.max(0.6, revLabels.length - 0.4)]}
            ticks={revLabels.map((_, idx) => idx)}
            tickFormatter={(idx) =>
              revLabels[idx] ? translateFeature(revLabels[idx], true) : ''
            }
            width={88}
            tick={{ fontSize: 11, fill: '#202B24', fontWeight: 600 }}
          />
          <ZAxis range={[30, 30]} />
          <ReferenceLine x={0} stroke="#202B24" strokeOpacity={0.45} />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const d = payload[0].payload;
              return (
                <div className="bg-white border border-ivory-border rounded-xl p-2.5 shadow-card text-[11px] space-y-0.5">
                  <p className="font-bold text-forest">
                    {translateFeature(d.feature)} = {d.feature_value}
                  </p>
                  <p className="text-charcoal">
                    {t('xai.shapImpactLabel')}{' '}
                    <strong>
                      {d.shap_value >= 0 ? '+' : ''}
                      {d.shap_value.toFixed(4)}
                    </strong>
                  </p>
                  <p className="text-charcoal-subtle">
                    {t('xai.predictedLabel')} {translateCrop(d.predicted_crop)}
                  </p>
                </div>
              );
            }}
          />
          <Scatter data={ordered}>
            {ordered.map((pt, idx) => (
              <Cell
                key={`pt-${idx}`}
                fill={getValueColor(pt.normalized_value)}
                fillOpacity={0.82}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

function ContributionLegend({ t }) {
  return (
    <div className="flex flex-wrap items-center gap-4 text-[11px] text-charcoal-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-sm bg-[#174B35]" />
        <span>{t('xai.positiveLegend')}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="w-3 h-3 rounded-sm bg-[#C86446]" />
        <span>{t('xai.negativeLegend')}</span>
      </span>
    </div>
  );
}

function DecisionTreePreview({ tree, t, translateCrop }) {
  const { nodes = [] } = tree;
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {nodes.map((node) => (
        <div
          key={node.node_id}
          className="rounded-2xl p-4 bg-ivory/70 border border-ivory-border text-xs space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-forest">
              {t('analysis.nodeLabel', { id: node.node_id, depth: node.depth })}
            </span>
            <span className="text-[11px] text-charcoal-subtle">n = {node.samples}</span>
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
  );
}

function XaiActionPrompt({ label, apiStatus, t }) {
  return (
    <div className="h-56 rounded-2xl bg-ivory/75 border border-dashed border-sage/60 p-5 flex flex-col items-center justify-center text-center gap-3">
      <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed max-w-md">
        {label}
      </p>
      <a
        href="#recommend"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest text-white text-xs font-bold hover:bg-forest-700 transition-colors"
      >
        <span>{apiStatus?.models_loaded ? t('xai.goToInput') : t('xai.checkInput')}</span>
        <ArrowUpRight className="w-3.5 h-3.5 text-lime-fresh" />
      </a>
    </div>
  );
}

function XaiErrorState({ message }) {
  return (
    <div
      role="alert"
      className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-xs text-red-900"
    >
      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
      <p className="leading-relaxed">{message}</p>
    </div>
  );
}
