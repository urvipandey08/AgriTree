/**
 * Domain constants and schema definitions for AgriTree.
 * No model metrics, SHAP/LIME scores, or crop predictions are fabricated here.
 */

export const SOIL_PARAMETERS = [
  {
    key: 'N',
    label: 'Nitrogen (N)',
    shortLabel: 'N',
    unit: 'kg/ha',
    placeholder: 'e.g. 90',
    step: '0.1',
    hardMin: 0,
    hardMax: 300,
    observedMin: 0,
    observedMax: 140,
  },
  {
    key: 'P',
    label: 'Phosphorus (P)',
    shortLabel: 'P',
    unit: 'kg/ha',
    placeholder: 'e.g. 42',
    step: '0.1',
    hardMin: 0,
    hardMax: 300,
    observedMin: 5,
    observedMax: 145,
  },
  {
    key: 'K',
    label: 'Potassium (K)',
    shortLabel: 'K',
    unit: 'kg/ha',
    placeholder: 'e.g. 43',
    step: '0.1',
    hardMin: 0,
    hardMax: 350,
    observedMin: 5,
    observedMax: 205,
  },
  {
    key: 'ph',
    label: 'Soil pH',
    shortLabel: 'pH',
    unit: 'pH',
    placeholder: 'e.g. 6.5',
    step: '0.1',
    hardMin: 0,
    hardMax: 14,
    observedMin: 3.5,
    observedMax: 9.9,
  },
];

export const WEATHER_PARAMETERS = [
  {
    key: 'temperature',
    label: 'Temperature',
    shortLabel: 'Temp',
    unit: '°C',
    placeholder: 'e.g. 24.5',
    step: '0.1',
    hardMin: -10,
    hardMax: 60,
    observedMin: 8.8,
    observedMax: 43.7,
  },
  {
    key: 'humidity',
    label: 'Humidity',
    shortLabel: 'Humidity',
    unit: '%',
    placeholder: 'e.g. 80',
    step: '0.1',
    hardMin: 0,
    hardMax: 100,
    observedMin: 14.2,
    observedMax: 99.9,
  },
  {
    key: 'rainfall',
    label: 'Rainfall',
    shortLabel: 'Rainfall',
    unit: 'mm',
    placeholder: 'e.g. 202',
    step: '0.1',
    hardMin: 0,
    hardMax: 2000,
    observedMin: 20.2,
    observedMax: 298.6,
  },
];

export const ALL_PARAMETERS = [...SOIL_PARAMETERS, ...WEATHER_PARAMETERS];

export const INPUT_PRESETS = [
  {
    id: 'humid-monsoon',
    label: 'High-Rainfall & Humid',
    values: { N: '90', P: '42', K: '43', ph: '6.5', temperature: '21.8', humidity: '82.0', rainfall: '202.9' },
  },
  {
    id: 'balanced-loam',
    label: 'Moderate Nutrient',
    values: { N: '40', P: '65', K: '80', ph: '6.8', temperature: '19.5', humidity: '18.0', rainfall: '75.0' },
  },
  {
    id: 'potassium-rich',
    label: 'Warm Climate',
    values: { N: '100', P: '78', K: '50', ph: '6.0', temperature: '27.4', humidity: '80.5', rainfall: '105.2' },
  },
];

export const ML_MODELS = [
  {
    id: 'random_forest',
    name: 'Random Forest',
    role: 'Ensemble Classifier',
    summary: 'Combines bootstrapped decision trees for stable non-linear predictions.',
    interpretability: 'Feature Importance, TreeSHAP & LIME',
    scalingRequired: false,
  },
  {
    id: 'decision_tree',
    name: 'Decision Tree',
    role: 'Rule-Based Classifier',
    summary: 'Learns explicit threshold rules across soil and climate features.',
    interpretability: 'Tree Splits, TreeSHAP & LIME',
    scalingRequired: false,
  },
  {
    id: 'knn',
    name: 'K-Nearest Neighbors (KNN)',
    role: 'Distance Classifier',
    summary: 'Matches standardized soil and weather inputs to nearest training samples.',
    interpretability: 'KernelSHAP & LIME (Scaled)',
    scalingRequired: true,
  },
];

export const TECH_STACK = [
  { name: 'Python', category: 'Core', detail: 'ML training and inference services' },
  { name: 'NumPy', category: 'Math', detail: 'Numerical array computation' },
  { name: 'Pandas', category: 'Data', detail: 'Tabular preprocessing and schemas' },
  { name: 'Scikit-learn', category: 'ML', detail: 'Classifiers, pipelines, and metrics' },
  { name: 'Matplotlib', category: 'Plots', detail: 'Diagnostic chart rendering' },
  { name: 'Seaborn', category: 'Stats', detail: 'Statistical visualization' },
  { name: 'SHAP', category: 'XAI', detail: 'Global and local Shapley attributions' },
  { name: 'LIME', category: 'XAI', detail: 'Local surrogate rule explanations' },
  { name: 'FastAPI', category: 'API', detail: 'Real-time prediction and XAI endpoints' },
];
