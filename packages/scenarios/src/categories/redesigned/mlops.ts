import type { ScenarioCard } from "../../types";

export const redesignedMlopsScenarios: ScenarioCard[] = [
  {
    id: "ml-training-pipeline",
    title: "ML Training Pipeline",
    description: "Wire a complete ML training pipeline from data ingestion through training to evaluation and deployment. Use the trainer variant chips to choose between speed, accuracy, and overfitting modes.",
    xpReward: 280,
    difficulty: "advanced",
    category: "mlops",
    objectives: [
      { id: "full-pipeline", label: "Connect all five ML pipeline nodes in order: fetcher → trainer → evaluator → deployer → monitor" },
      { id: "accuracy-cost", label: "Keep accuracy >= 85% with total cost under $1800" }
    ],
    hints: [
      "Connect nodes in pipeline order: fetcher feeds trainer, trainer feeds evaluator.",
      "The trainer variant chip lets you switch between fast, accurate, and overfit modes."
    ],
    successCriteria: {
      requiredNodeTypes: ["datasetFetcher", "modelTrainer", "evaluator", "mlopsDeployer", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumAccuracy: 0.85,
      requiresDeployment: true,
      maximumTotalCost: 1800,
      maximumLatency: 140
    },
    objectiveResolver: (ctx) => ({
      "full-pipeline": ctx.hasDatasetFetcher && ctx.hasTrainer && ctx.hasEvaluator && ctx.hasMLOpsDeployer && ctx.hasMonitor && ctx.connectionCoverage >= 0.8,
      "accuracy-cost": ctx.accuracy >= 0.85 && ctx.totalCost <= 1800
    }),
    feedback: {
      "full-pipeline": "Each pipeline stage consumes the previous stage's output, so a broken link causes all downstream stages to fail or train on stale data.",
      "accuracy-cost": "An ML pipeline that exceeds budget before reaching acceptable accuracy cannot justify the compute spend for production deployment."
    },
    briefing: {
      situation: "Your data science team has been training models on their laptops, emailing weights to engineering, and manually deploying to production. Last week two different model versions were deployed simultaneously — no one knows which predictions users are seeing.",
      role: "You're the MLOps engineer building the team's first reproducible training pipeline before the next model release.",
      constraint: "Budget: under $1800/month. Model accuracy must reach 85%+. Latency under 140ms.",
      question: "How do you wire a complete ML pipeline from data ingestion through training, evaluation, and deployment with continuous monitoring?"
    },
    activation: {
      prior_knowledge: "You should know the ML lifecycle: data ingestion → training → evaluation → deployment → monitoring. Each stage has a distinct purpose and produces artifacts consumed by the next stage. Breaking any link causes all downstream stages to fail or use stale data.",
      mental_model: "Think of a pipeline as an assembly line. The fetcher is the raw materials dock, the trainer is the assembly floor, the evaluator is quality control, the deployer is the shipping department, and the monitor is the field returns team watching for defects.",
      misconception_warning: "Common mistake: skipping the evaluator and deploying directly from the trainer. Without evaluation, you have no signal whether the new model is better or worse than the current production model. An untested model can silently produce worse predictions for weeks."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: a dataset fetcher and model trainer exist but are not connected. No evaluator or deployer is present. There is no monitor to track model health post-deployment. Training is a one-shot manual operation with no feedback loop.",
      caption: "Wire the complete pipeline: fetcher feeds the trainer, trainer feeds the evaluator, evaluator passes to the deployer, monitor tracks the deployed model."
    },
    integration: {
      summary: "You just built a reproducible ML training pipeline — a complete feedback loop from data to deployed model with quality gates at each stage. The evaluator is the critical gate: only models that pass accuracy thresholds proceed to deployment.",
      real_world: "Airbnb's Bighead, Uber's Michelangelo, and LinkedIn's Pro-ML all implement this pipeline pattern at scale. AWS SageMaker Pipelines and Google Vertex AI Pipelines are managed implementations of the same architecture.",
      tradeoff: "A full pipeline adds engineering overhead for every model update — you can't just run a Jupyter notebook and ship the weights. For research or prototypes this overhead isn't justified. For production models that make business decisions, it's mandatory.",
      next_step: "A pipeline ensures models are deployed correctly. It doesn't prevent quality from degrading after deployment as real-world data distribution shifts. The next challenge is detecting and recovering from model drift.",
      connects_to: ["model-drift-recovery", "multi-tenant"]
    },
    scene: {
      nodes: [
        { id: "mtp-fetch", type: "datasetFetcher", position: { x: 60, y: 200 }, data: { label: "Dataset Fetcher", description: "Ingests training data", config: { cpu: 2, ram: 8, cost: 60 } } },
        { id: "mtp-train", type: "modelTrainer", position: { x: 280, y: 200 }, data: { label: "Model Trainer", description: "Training with variant modes", config: { cpu: 8, ram: 32, cost: 320 } } },
        { id: "mtp-eval", type: "evaluator", position: { x: 500, y: 200 }, data: { label: "Evaluator", description: "Measures model quality", config: { cpu: 4, ram: 16, cost: 120 } } },
        { id: "mtp-deploy", type: "mlopsDeployer", position: { x: 720, y: 200 }, data: { label: "MLOps Deployer", description: "Packages and deploys model", config: { cpu: 4, ram: 16, cost: 140 } } },
        { id: "mtp-mon", type: "monitor", position: { x: 500, y: 380 }, data: { label: "Pipeline Monitor", description: "Tracks training and drift", config: { cpu: 2, ram: 4, cost: 40 } } }
      ],
      edges: []
    }
  },
  {
    id: "model-drift-recovery",
    title: "Model Drift Recovery",
    description: "The monitor starts with a driftScore of 32 (rose pulse). Rebuild the pipeline, fix the data source config, and drive drift below the acceptable threshold.",
    xpReward: 300,
    difficulty: "advanced",
    category: "mlops",
    objectives: [
      { id: "drift-pipeline", label: "Connect the full drift recovery pipeline (fetcher → trainer → evaluator → monitor)" },
      { id: "drift-fixed", label: "Bring drift score below 20% by tuning the dataset fetcher config" }
    ],
    hints: [
      "Drift is driven by data quality — tune the fetcher's CPU and RAM.",
      "The monitor starts degraded (driftScore: 32) — fix the pipeline to recover it."
    ],
    successCriteria: {
      requiredNodeTypes: ["datasetFetcher", "modelTrainer", "evaluator", "monitor"],
      minimumConnectionCoverage: 0.75,
      maximumDrift: 20,
      minimumUptime: 95,
      maximumTotalCost: 700
    },
    objectiveResolver: (ctx) => ({
      "drift-pipeline": ctx.hasDatasetFetcher && ctx.hasTrainer && ctx.hasEvaluator && ctx.hasMonitor && ctx.connectionCoverage >= 0.75,
      "drift-fixed": ctx.driftScore <= 20
    }),
    feedback: {
      "drift-pipeline": "Drift recovery requires a complete feedback loop — without the evaluator and monitor, you cannot measure whether retraining actually fixed the problem.",
      "drift-fixed": "A drift score above 20% means the model's predictions are diverging from ground truth, which is the threshold where business decisions become unreliable."
    },
    briefing: {
      situation: "Your fraud detection model's accuracy quietly dropped from 94% to 71% over 3 months. Nobody noticed until finance flagged unusual fraud loss rates. The model was trained on pre-COVID transaction patterns that no longer match current user behavior.",
      role: "You're the MLOps engineer diagnosing and recovering the model, and instrumenting the pipeline to detect drift automatically in the future.",
      constraint: "Budget: under $700/month. Drift score must come below 20%. Uptime must stay above 95%.",
      question: "How do you rebuild the drift recovery pipeline with a properly sized dataset fetcher to bring the drift score below threshold?"
    },
    activation: {
      prior_knowledge: "You should know: model drift occurs when the statistical distribution of real-world data changes and no longer matches the training data distribution. There are two types: data drift (input features change) and concept drift (the relationship between inputs and outputs changes).",
      mental_model: "Think of it like a thermostat calibrated in winter. In summer, the temperature sensor readings are accurate, but the thermostat's learned sense of 'normal' is wrong. Retraining the model is like recalibrating the thermostat for summer conditions.",
      misconception_warning: "Common mistake: immediately retraining the model without fixing the data source. If the dataset fetcher is underpowered (low CPU, small RAM), it ingests a biased or truncated sample — the retrained model will still be poor. Fix the data quality first."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: the drift monitor starts with driftScore: 32 (above the 20% threshold). The dataset fetcher is underpowered (cpu: 1, ram: 2) — it can't ingest enough recent data to provide a representative training set. No pipeline nodes are connected.",
      caption: "Wire the recovery pipeline, then scale up the fetcher config to improve data quality. Watch the drift score fall as the pipeline ingests fresher, more representative data."
    },
    integration: {
      summary: "You just rebuilt a drift recovery pipeline — wiring the data source, retraining, evaluation, and monitoring into a closed loop. The key insight: drift is almost always a data problem first, a model problem second. Fixing the data source is the first lever.",
      real_world: "Netflix retrains its recommendation models every 24 hours to account for trending content. Stripe's fraud models retrain continuously using a real-time feature pipeline. Amazon's product ranking models run drift detection on every A/B test to catch concept drift before it affects revenue.",
      tradeoff: "Frequent retraining reduces drift but increases compute costs and the risk of training instability. Models retrained too frequently on noisy data can 'oscillate' — improving on drift but degrading on accuracy. The right retraining cadence depends on how fast your data distribution changes.",
      next_step: "A drift recovery pipeline is reactive — you retrain after drift is detected. The proactive pattern is continuous retraining: rebuilding the model on a schedule (daily, weekly) before drift accumulates enough to impact business metrics.",
      connects_to: ["ml-training-pipeline"]
    },
    scene: {
      nodes: [
        { id: "mdr-fetch", type: "datasetFetcher", position: { x: 60, y: 200 }, data: { label: "Dataset Fetcher", description: "Data quality needs improvement", config: { cpu: 1, ram: 2, cost: 20 } } },
        { id: "mdr-train", type: "modelTrainer", position: { x: 280, y: 200 }, data: { label: "Retrainer", description: "Corrective model retraining", config: { cpu: 4, ram: 16, cost: 140 } } },
        { id: "mdr-eval", type: "evaluator", position: { x: 500, y: 200 }, data: { label: "Drift Evaluator", description: "Validates post-retrain quality", config: { cpu: 4, ram: 16, cost: 120 } } },
        { id: "mdr-mon", type: "monitor", position: { x: 720, y: 200 }, data: { label: "Drift Monitor", description: "driftScore: 32 — recovery needed", config: { cpu: 1, ram: 2, cost: 20 } } }
      ],
      edges: []
    }
  }
];
