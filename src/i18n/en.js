const en = {
  common: {
    brandName: 'AgriTree',
    tagline: 'Smarter Crop Recommendations, Made Simple.',
    selectLanguageLabel: 'Select Language / भाषा चुनें',
    english: 'English',
    hindi: 'हिन्दी',
    home: 'Home',
    farmerMode: 'Farmer Mode',
    expertMode: 'Expert Mode',
    switchToFarmer: 'Switch to Farmer Mode',
    switchToExpert: 'Switch to Expert Mode',
    apiLive: 'ML API Live',
    apiOffline: 'API Offline',
    apiLiveTitle: 'Connected to live ML & XAI backend',
    apiOfflineTitle: 'Backend offline — start FastAPI server for live predictions',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    back: 'Back',
    edit: 'Edit',
    close: 'Close',
    open: 'Open',
    ready: 'Ready',
    activeModel: 'Active Model',
    activeBadge: 'Active',
    download: 'Download',
    view: 'View',
    reset: 'Reset',
    footerTitle: 'Explainable AI-Based Crop Recommendation System.',
    footerSubtitle: 'Precision Crop Intelligence · Transparent Machine Learning',
    copyright: '© {year} AgriTree. Explainable AI-Based Crop Recommendation System.',
  },

  nav: {
    predict: 'Predict',
    modelAnalysis: 'Model Analysis',
    explainableAi: 'Explainable AI',
    about: 'About',
    cropRecommendation: 'Crop Recommendation',
  },

  landing: {
    badge: 'AgriTree Crop Intelligence',
    headline: 'Find the Right Crop for Your Farm.',
    supporting:
      'Get crop suggestions based on your soil nutrients and weather conditions.',
    farmerBadge: 'Guided Experience',
    farmerTitle: 'Farmer Mode',
    farmerDesc:
      'Simple crop recommendations with easy-to-understand guidance for your farm.',
    farmerPoints: [
      'Simple soil and weather inputs',
      'Easy-to-understand recommendations',
      'Clear explanations',
      'Beginner-friendly navigation',
    ],
    farmerCta: 'Continue as Farmer',
    farmerImgAlt: 'Green farm field in morning sunlight',
    expertBadge: 'ML & Explainable AI',
    expertTitle: 'Expert Mode',
    expertDesc:
      'Explore machine learning predictions, model performance and Explainable AI insights.',
    expertPoints: [
      'Decision Tree, Random Forest and KNN',
      'Model comparison and evaluation',
      'SHAP and LIME explanations',
      'Feature importance and visualizations',
    ],
    expertCta: 'Continue as Expert',
  },

  params: {
    N: {
      label: 'Nitrogen (N)',
      short: 'N',
      unit: 'kg/ha',
      placeholder: 'e.g. 90',
      farmerHelp:
        'Enter the nitrogen level in your soil. You can find this in your soil test report.',
    },
    P: {
      label: 'Phosphorus (P)',
      short: 'P',
      unit: 'kg/ha',
      placeholder: 'e.g. 42',
      farmerHelp:
        'Enter the phosphorus level in your soil from your soil test report.',
    },
    K: {
      label: 'Potassium (K)',
      short: 'K',
      unit: 'kg/ha',
      placeholder: 'e.g. 43',
      farmerHelp:
        'Enter the potassium level in your soil from your soil test report.',
    },
    ph: {
      label: 'Soil pH',
      short: 'pH',
      unit: 'pH',
      placeholder: 'e.g. 6.5',
      farmerHelp:
        'Enter your soil pH (how acidic or alkaline your soil is, typically 3.5 to 9.9).',
    },
    temperature: {
      label: 'Temperature',
      short: 'Temp',
      unit: '°C',
      placeholder: 'e.g. 24.5',
      farmerHelp:
        'Enter the average temperature in your area during the crop season.',
    },
    humidity: {
      label: 'Humidity',
      short: 'Humidity',
      unit: '%',
      placeholder: 'e.g. 80',
      farmerHelp:
        'Enter the average relative humidity (air moisture) percentage in your area.',
    },
    rainfall: {
      label: 'Rainfall',
      short: 'Rainfall',
      unit: 'mm',
      placeholder: 'e.g. 202',
      farmerHelp:
        'Enter the expected or seasonal rainfall in millimeters (mm).',
    },
  },

  validation: {
    required: '{label} is required.',
    invalidNumber: '{label} must be a valid number.',
    hardRange: '{label} must be between {min} and {max} {unit}.',
    outsideObserved:
      'Value ({value}) falls outside the dataset observed range ({min}–{max} {unit}). Predictions may be unreliable.',
    outsideShort: 'Outside {min}–{max}',
    rangeLabel: 'Range: {min}–{max}',
    typicalRange: 'Typical range in our data: {min}–{max} {unit}',
    outsideTypicalFarmer:
      'Outside typical range ({min}–{max} {unit}). You can still proceed.',
  },

  presets: {
    humidMonsoon: 'High-Rainfall & Humid',
    balancedLoam: 'Moderate Nutrient',
    potassiumRich: 'Warm Climate',
  },

  models: {
    random_forest: {
      name: 'Random Forest',
      role: 'Ensemble Classifier',
      summary: 'Combines bootstrapped decision trees for stable non-linear predictions.',
      tag: 'Tree-Based',
    },
    decision_tree: {
      name: 'Decision Tree',
      role: 'Rule-Based Classifier',
      summary: 'Learns explicit threshold rules across soil and climate features.',
      tag: 'Tree-Based',
    },
    knn: {
      name: 'K-Nearest Neighbors (KNN)',
      role: 'Distance Classifier',
      summary:
        'Matches standardized soil and weather inputs to nearest training samples.',
      tag: 'Scaled Pipeline',
    },
  },

  farmer: {
    headline: "Let's Find the Right Crop for Your Farm.",
    supporting:
      'Enter a few details about your soil and weather to receive crop suggestions.',
    getRecommendation: 'Get Crop Recommendation',
    startNew: 'Start New Recommendation',
    previousReports: 'Previous Reports ({count})',
    previousReportsTitle: 'Previous Reports in This Session',
    modelsDisagreedShort: 'Models Disagreed (3 Options)',
    suggestedPrefix: 'Suggested: {crop}',
    step1Title: 'Soil Information',
    step2Title: 'Weather Information',
    step3Title: 'Review & Predict',
    step1Heading: 'Step 1: Soil Information',
    step1Sub: 'Check your soil test report and enter the four values below.',
    fillSample: 'Fill Sample Farm Values',
    nextWeather: 'Next: Weather Information',
    step2Heading: 'Step 2: Weather Information',
    step2Sub: 'Enter typical temperature, humidity, and rainfall for your farm.',
    backSoil: 'Back to Soil',
    reviewDetails: 'Review Farm Details',
    step3Heading: 'Step 3: Review and Predict',
    step3Sub:
      'Confirm your soil and weather details before finding your crop suggestions.',
    backWeather: 'Back to Weather',
    findMyCrop: 'Find My Crop',
    findingCrop: 'Finding Your Crop...',
    noteValuesTitle: 'Note About Your Values',
    noteValuesBody:
      'One or more entries ({fields}) fall outside the range usually seen in our training records, so treat the suggestion with extra caution.',
    offlineError:
      'The prediction service is currently offline. Please start the backend API server and try again.',
    genericError:
      'We could not generate a crop suggestion right now. Please try again.',
    results: {
      basedOnThree: 'Based on 3 independent crop models',
      allAgree: 'All 3 models agree.',
      twoAgree: '2 out of 3 models agree.',
      noAgreement: 'No clear agreement between models.',
      recommendedCrop: 'Recommended Crop',
      majorityCrop: 'Model-Agreement Crop Suggestion',
      splitHeading: 'Three Different Crop Options Found',
      optionLabel: 'Option {num}',
      alternativeLabel: 'Alternative Option',
      alternativeDesc:
        'Suggested by one of the three models as a secondary possibility.',
      unanimousSummary:
        'All three prediction models independently suggested {crop} for your soil and weather inputs.',
      majoritySummary:
        'Two out of three models suggested {primary}, while the third model suggested {alternative} as an alternative.',
      splitSummary:
        'Each model suggested a different crop for these conditions, so no single crop is forced. Review all three options below and check local farming conditions.',
      whyTitle: 'Why Did We Suggest This Crop?',
      whySplitTitle: 'Key Soil & Weather Signals Observed',
      whySplitIntro:
        'Because all three models suggested different crops, no single crop is forced. Key signals influencing the analysis included:',
      factorPositive: '{label} ({value}) supported this crop suggestion.',
      factorNegative:
        '{label} ({value}) weighed slightly against this crop compared to alternatives.',
      factorUnavailable:
        'A detailed factor-by-factor summary could not be generated for this query. You can inspect full model details in Expert Mode.',
      rangeNoticeTitle: 'Range Notice',
      rangeNoticeBody:
        'Some entered values fall outside the dataset observed range ({fields}). Treat this suggestion as an approximation.',
      beforeYouPlant: 'Before You Plant',
      beforeYouPlantBody:
        'These suggestions are based on the information provided and the predictions of our machine learning models. Before planting, verify local seasonal suitability, water availability and other farming conditions with an agricultural expert.',
      tryAgain: 'Try Again',
      changeDetails: 'Change Farm Details',
      viewDetailed: 'View Detailed Analysis',
      downloadReport: 'Download Report',
    },
  },

  expert: {
    bannerTag: 'Expert Mode · Machine Learning & Explainable AI',
    bannerTitle: 'Model Predictions, Evaluation & XAI Workspace',
    sectionTag: 'Crop Recommendation',
    heading: 'Find the Right Crop for Your Soil',
    subheading: 'Enter soil and weather details to find suitable crops.',
    formTitle: 'Input Parameters',
    formSub: 'All 7 soil and weather values are required.',
    soilGroup: 'Soil Parameters',
    weatherGroup: 'Weather Parameters',
    modelSelector: 'Classification Model',
    consistentPrep: 'Consistent preprocessing',
    generateBtn: 'Generate Recommendation',
    runningBtn: 'Running ML Inference & XAI...',
    predictionOutput: 'Prediction Output',
    modelReady: 'Model Ready',
    apiDisconnected: 'API Disconnected',
    readyTitle: 'Ready for Soil & Climate Analysis',
    readyBody: 'Enter values or pick a preset, then click Generate Recommendation.',
    selectedPrefix: 'Selected: {name}',
    startApiHint: 'Start FastAPI at {url} for live inference.',
    runningModel: 'Running {name}',
    runningModelSub: 'Generating crop scores, SHAP attributions, and LIME rules.',
    predictingBadge: 'Predicting',
    backendOfflineBadge: 'Backend Offline',
    validatedInputs: 'Validated Inputs ({name})',
    offlineCardMsg:
      'Start the FastAPI server to run real predictions without fabricated results.',
    exportJson: 'Export JSON',
    openXai: 'Open Explainable AI',
    livePredictionBadge: 'Live Prediction',
    downloadReport: 'Download Report',
    recommendedCropLabel: 'Recommended Crop',
    modelUsedLabel: 'Model used:',
    top3Heading: 'Top 3 Model Scores',
    top3Note: 'Model scores, not yield probabilities',
    whyPredictedHeading: 'Why This Crop Was Predicted',
    exploreXaiBtn: 'Explore SHAP & LIME Insights',
    outOfRangeTitle: 'Out-of-Range Input Warnings',
    summaryTemplate: 'Predicted {crop} using {model}. Top SHAP drivers: {drivers}.',
    summaryFallbackTemplate: 'Predicted {crop} using {model}.',
    predictErrorFallback: 'Unable to retrieve prediction from the ML backend.',
  },

  analysis: {
    badge: 'Model Analysis',
    heading: 'Three Models. One Intelligent Decision.',
    sub: 'Evaluated on the same stratified held-out test split (20% test, 440 samples).',
    bestModel: 'Best Evaluation Model: {name}',
    selectPrompt: 'Select',
    backBtn: 'Back to Model Analysis',
    breadcrumbRoot: 'Model Analysis',
    pendingTitle: 'Held-Out Evaluation Metrics Pending',
    pendingBody:
      'Start the FastAPI backend to load verified metrics from /api/evaluation. No accuracy numbers are fabricated.',
    cards: {
      performance: {
        title: 'Model Performance',
        subtitle: 'Overall held-out test accuracy and selected top classifier.',
        tab: 'Performance',
      },
      metrics: {
        title: 'Accuracy, Precision, Recall & F1-Score',
        subtitle: 'Detailed per-model classification scores on the test split.',
        tab: 'Metrics',
      },
      confusion: {
        title: 'Confusion Matrix',
        subtitle: 'Class-by-class prediction heatmap across all 22 crops.',
        tab: 'Confusion Matrix',
      },
      comparison: {
        title: 'Model Comparison',
        subtitle: 'Side-by-side grouped chart comparing DT, RF, and KNN.',
        tab: 'Comparison Chart',
      },
      importance: {
        title: 'Feature Importance',
        subtitle: 'Decision Tree and Random Forest Gini split rankings.',
        tab: 'Feature Imp.',
      },
      tree: {
        title: 'Decision Tree Visualization',
        subtitle: 'Readable top-level split thresholds and leaf predictions.',
        tab: 'Decision Tree',
      },
    },
    stats: {
      totalRows: 'Total Cleaned Rows',
      trainRows: 'Training Rows (80%)',
      testRows: 'Held-Out Test Rows (20%)',
      cropClasses: 'Crop Classes',
      topF1: 'Top F1',
      heldOutLine: 'Held-Out Accuracy · Macro F1 {f1}%',
    },
    table: {
      algorithm: 'Algorithm',
      accuracy: 'Accuracy',
      precision: 'Macro Precision',
      recall: 'Macro Recall',
      f1: 'Macro F1-Score',
    },
    cmTitle: '{name} Confusion Matrix',
    cmSub:
      'Rows represent actual crop classes; columns represent predicted crop classes on the 440 held-out test records.',
    cmActualPred: 'Actual \\ Pred',
    cmUnavailable: 'Confusion matrix unavailable for {name}.',
    comparisonTitle: 'Held-Out Classification Performance Across Algorithms (%)',
    impTitle: '{name} Feature Importance (Gini)',
    impSub: 'Relative split importance across the 7 input features.',
    impUnavailable: 'Feature importance data unavailable. Connect the FastAPI backend.',
    impNoteLabel: 'Note:',
    impNoteBody:
      'Feature importance reflects how frequently a tree splits on each variable in the dataset—it is not proof of agricultural causation.',
    treeTitle: 'Trained Decision Tree Splits (Depth 0–{depth})',
    treeTotalDepth: 'Total Tree Depth: {depth}',
    treeUnavailable: 'Decision Tree nodes unavailable. Connect the FastAPI backend.',
    nodeLabel: 'Node #{id} (Depth {depth})',
    leafLabel: 'Leaf: {crop}',
    splitLabel: 'Split:',
    majorityLabel: 'Majority: {crop} · Gini: {gini}',
  },

  xai: {
    badge: 'Explainable AI (XAI)',
    heading: 'Not Just a Prediction. An Explanation.',
    subPrefix: 'Select an explanation view for',
    activeModelLabel: 'Active Model:',
    cropBadge: 'Crop: {crop}',
    submitPrompt: 'Submit inputs above for local SHAP and LIME explanations.',
    backBtn: 'Back to Explainable AI',
    breadcrumbRoot: 'Explainable AI',
    cards: {
      local_shap: {
        title: 'Local SHAP Explanation',
        subtitle: 'Positive and negative SHAP attributions for the active prediction.',
        tab: 'Local SHAP',
      },
      global_shap: {
        title: 'Global SHAP Summary',
        subtitle: 'Global SHAP feature importance and summary scatter plot.',
        tab: 'Global SHAP',
      },
      local_lime: {
        title: 'Local LIME Explanation',
        subtitle: 'Threshold rules supporting or opposing the predicted crop.',
        tab: 'Local LIME',
      },
      feature_importance: {
        title: 'Feature Importance',
        subtitle: 'Decision Tree and Random Forest Gini split importance.',
        tab: 'Feature Importance',
      },
      decision_tree: {
        title: 'Decision Tree Visualization',
        subtitle: 'Trained Decision Tree split nodes and leaf predictions.',
        tab: 'Decision Tree',
      },
    },
    localShapTitle: 'Local SHAP Contributions for "{crop}"',
    localShapPrompt:
      'Generate a prediction with {model} above to inspect real local SHAP contributions.',
    localLimeTitle: 'LIME Rules for "{crop}"',
    localLimePrompt:
      'Generate a prediction with {model} above to inspect real LIME rules for your inputs.',
    goToInput: 'Go to Crop Input Form',
    checkInput: 'Check Input Form',
    methodLabel: 'Method:',
    methodKernel: 'KernelSHAP (standardized pipeline)',
    methodTree: 'TreeSHAP',
    evaluatedSamples: 'Evaluated on {count} held-out test samples',
    knnRuntimeNote: ' (30 background rows for KernelSHAP runtime efficiency)',
    globalShapImpTitle: 'Global SHAP Feature Importance',
    globalShapImpSub: 'Mean absolute SHAP magnitude (mean |SHAP|)',
    summaryPlotTitle: 'SHAP Summary Plot',
    summaryLow: 'Low',
    summaryMid: 'Mid',
    summaryHigh: 'High value',
    summarySub: 'Signed SHAP impact on predicted class (x = 0 baseline).',
    summaryUnavailable: 'SHAP summary plot points are unavailable for this model.',
    globalShapError:
      'Global SHAP data could not be loaded for {model}. Verify /api/explain/global is reachable.',
    shapImpactLabel: 'SHAP Impact:',
    predictedLabel: 'Predicted:',
    positiveLegend: 'Positive (+): Supports predicted crop',
    negativeLegend: 'Negative (−): Opposes predicted crop',
    knnImpNotice:
      'KNN is distance-based and does not use tree split importances; use Local/Global SHAP or LIME for KNN attributions. Tree importances for Random Forest and Decision Tree are shown below.',
    rfImpTitle: 'Random Forest Feature Importance',
    dtImpTitle: 'Decision Tree Feature Importance',
    rfImpErr: 'Random Forest importance unavailable.',
    dtImpErr: 'Decision Tree importance unavailable.',
    treeImpErr: 'Tree feature importances unavailable. Connect the FastAPI backend.',
    impDisclaimerTitle: 'Note:',
    impDisclaimerBody:
      'Model feature importance shows split reliance inside trained trees—it is not proof of agricultural causation.',
    dtHeading: 'Top split levels from the trained Decision Tree model.',
    dtDepthBadge: 'Depth shown: {shown} of {total}',
    dtUnavailable: 'Decision Tree structure unavailable. Connect the FastAPI backend.',
  },

  sections: {
    aboutTag: 'About AgriTree',
    aboutTitlePrefix: 'Technology Rooted in',
    aboutTitleHighlight: 'Agriculture',
    aboutBody:
      'AgriTree matches soil nutrients and local climate to suitable crops while showing the exact model reasoning behind each recommendation.',
    aboutHighlights: [
      {
        title: 'Data-Driven Recommendations',
        description: 'Evaluates N, P, K, soil pH, temperature, humidity, and rainfall.',
      },
      {
        title: 'Machine Learning Intelligence',
        description:
          'Compares Decision Tree, Random Forest, and KNN on stratified splits.',
      },
      {
        title: 'Transparent AI Predictions',
        description: 'Explains every prediction using SHAP, LIME, and tree rules.',
      },
    ],
    aboutImgAlt: 'Healthy young crop seedlings growing in fertile soil',
    aboutCorePrinciple: 'Core Principle',
    aboutInterpretable: 'Interpretable AI',
    aboutQuote:
      "“AgriTree doesn't just tell you what to grow. It helps you understand why.”",
    aboutSoil: 'Soil',
    aboutWeather: 'Weather',
    aboutXai: 'XAI',

    featuresTag: 'Capabilities',
    featuresHeading: 'Everything You Need for Smarter Crop Selection',
    featuresSub:
      'Focused on soil nutrients, weather signals, multi-model inference, and transparent explanations.',
    featuresList: [
      {
        title: 'Smart Crop Recommendation',
        description:
          'Predict suitable crops from NPK, pH, temperature, humidity, and rainfall.',
        tag: 'Prediction',
      },
      {
        title: 'Soil Nutrient Analysis',
        description:
          'Evaluate how Nitrogen, Phosphorus, Potassium, and pH guide crop choice.',
        tag: 'Soil',
      },
      {
        title: 'Weather-Based Insights',
        description:
          'Incorporate temperature, relative humidity, and rainfall thresholds.',
        tag: 'Climate',
      },
      {
        title: 'Machine Learning Models',
        description:
          'Switch seamlessly between Decision Tree, Random Forest, and KNN.',
        tag: 'Models',
      },
      {
        title: 'Explainable AI',
        description:
          'Inspect SHAP, LIME, feature importance, and Decision Tree splits.',
        tag: 'XAI',
      },
      {
        title: 'Model Performance Analytics',
        description:
          'Review accuracy, precision, recall, F1-score, and confusion matrices.',
        tag: 'Evaluation',
      },
    ],

    workflowTag: 'Workflow',
    workflowHeading: 'From Soil Data to Smarter Decisions',
    workflowSub:
      'Four clear steps from soil and climate values to explainable results.',
    workflowSteps: [
      {
        title: 'Enter Parameters',
        description: 'Input soil NPK, pH, temperature, humidity, and rainfall.',
      },
      {
        title: 'Process Data',
        description: 'Validate numeric ranges and apply training-fitted scaling.',
      },
      {
        title: 'AI Prediction',
        description: 'Run the selected classifier to rank the top crop matches.',
      },
      {
        title: 'Understand the Result',
        description: 'Inspect SHAP, LIME, and tree rules behind the prediction.',
      },
    ],

    techTag: 'Technology Stack',
    techHeading: 'Powered by Intelligent Technologies',
    techItems: {
      Python: { category: 'Core', detail: 'ML training and inference services' },
      NumPy: { category: 'Math', detail: 'Numerical array computation' },
      Pandas: { category: 'Data', detail: 'Tabular preprocessing and schemas' },
      'Scikit-learn': {
        category: 'ML',
        detail: 'Classifiers, pipelines, and metrics',
      },
      Matplotlib: { category: 'Plots', detail: 'Diagnostic chart rendering' },
      Seaborn: { category: 'Stats', detail: 'Statistical visualization' },
      SHAP: {
        category: 'XAI',
        detail: 'Global and local Shapley attributions',
      },
      LIME: { category: 'XAI', detail: 'Local surrogate rule explanations' },
      FastAPI: {
        category: 'API',
        detail: 'Real-time prediction and XAI endpoints',
      },
    },

    respTag: 'Responsible AI',
    respHeading: 'Smart AI. Responsible Decisions.',
    respPillars: [
      {
        title: 'Transparency',
        description: 'Explain every recommendation with SHAP, LIME, and tree rules.',
      },
      {
        title: 'Fairness',
        description: 'Acknowledge dataset coverage limits and regional variability.',
      },
      {
        title: 'Reliability',
        description:
          'Flag out-of-range inputs and distinguish model scores from yield odds.',
      },
      {
        title: 'Privacy',
        description: 'No collection of personal or farm-identifying details.',
      },
    ],
    respAdvisoryTitle: 'Advisory Notice',
    respAdvisoryBody:
      'AgriTree provides data-driven crop recommendations based on its training dataset. Model scores are not guarantees of crop suitability or yield; verify decisions with local soil testing, climate, water availability, and agronomy guidance.',
  },

  crops: {
    apple: 'Apple',
    banana: 'Banana',
    blackgram: 'Black Gram',
    chickpea: 'Chickpea',
    coconut: 'Coconut',
    coffee: 'Coffee',
    cotton: 'Cotton',
    grapes: 'Grapes',
    jute: 'Jute',
    kidneybeans: 'Kidney Beans',
    lentil: 'Lentil',
    maize: 'Maize',
    mango: 'Mango',
    mothbeans: 'Moth Beans',
    mungbean: 'Mung Bean',
    muskmelon: 'Muskmelon',
    orange: 'Orange',
    papaya: 'Papaya',
    pigeonpeas: 'Pigeon Peas',
    pomegranate: 'Pomegranate',
    rice: 'Rice',
    watermelon: 'Watermelon',
  },
};

export default en;
