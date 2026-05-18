import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const mlopsScenarios: ScenarioCard[] = [
  {
    id: "sentiment-analysis-data-pipeline",
    title: "Sentiment Analysis Data Pipeline",
    description: "Fetch labeled text data, validate it, and prepare an NLP-ready pipeline.",
    xpReward: 130,
    category: "mlops",
    objectives: [
      { id: "place-fetcher", label: "Add a Dataset Fetcher to ingest sentiment data." },
      { id: "validate-input-data", label: "Prepare validation rules before data moves downstream." }
    ],
    hints: [
      { id: "sentiment-analysis-data-pipeline-hint-1", text: "Tune fetch size first so the pipeline has enough signal." },
      { id: "sentiment-analysis-data-pipeline-hint-2", text: "Validation rules should catch malformed rows before training." }
    ],
    successCriteria: {
      requiredNodeTypes: ["datasetFetcher"],
      minimumConnectionCoverage: 0.5,
      maximumDrift: 25,
      maximumTotalCost: 1200,
      maximumLatency: 170
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "place-fetcher": ctx.hasDatasetFetcher && ctx.connectionCoverage >= 0.5,
      "validate-input-data": ctx.driftScore <= 25 && ctx.totalCost <= 1200
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "sap-fetcher",
          type: "datasetFetcher",
          position: { x: 80, y: 210 },
          data: {
            label: "Dataset Fetcher",
            description: "Pulls product-review sentiment rows from an external source",
            config: { cpu: 3, ram: 10, cost: 85 },
            datasetSource: "S3 CSV",
            fetchLimit: 12000,
            validationRulesCount: 4
          }
        },
        {
          id: "sap-trainer",
          type: "modelTrainer",
          position: { x: 390, y: 210 },
          data: {
            label: "Sentiment Trainer",
            description: "Fine-tunes a compact text classifier on cleaned sentiment data",
            config: { cpu: 8, ram: 32, cost: 280 },
            epochs: 8,
            batchSize: 64,
            imageSize: 512,
            trainingProgress: 42
          }
        },
        {
          id: "sap-evaluator",
          type: "evaluator",
          position: { x: 710, y: 210 },
          data: {
            label: "Quality Evaluator",
            description: "Checks whether sentiment accuracy and F1 pass release thresholds",
            config: { cpu: 4, ram: 16, cost: 160 },
            accuracy: 0.89,
            f1Score: 0.86,
            confusionTotal: 1480,
            successCriteriaMet: true
          }
        }
      ],
      edges: [
        { id: "sap-1", source: "sap-fetcher", target: "sap-trainer", animated: true },
        { id: "sap-2", source: "sap-trainer", target: "sap-evaluator", animated: true }
      ]
    }
  },
  {
    id: "image-classification-end-to-end-training",
    title: "Image Classification End-to-End Training",
    description: "Train, evaluate, and operationalize an image model from dataset intake to release readiness.",
    xpReward: 260,
    category: "mlops",
    objectives: [
      { id: "train-model", label: "Configure the Model Trainer with realistic epoch, batch, and image size values." },
      { id: "evaluate-model", label: "Reach evaluation quality high enough for deployment readiness." }
    ],
    hints: [
      { id: "image-classification-end-to-end-training-hint-1", text: "Batch size and image resolution trade speed for quality." },
      { id: "image-classification-end-to-end-training-hint-2", text: "Use the evaluator outputs to decide whether the model is production-safe." }
    ],
    successCriteria: {
      requiredNodeTypes: ["modelTrainer", "evaluator"],
      minimumAccuracy: 0.88,
      minimumF1: 0.85,
      minimumUptime: 96,
      maximumTotalCost: 2200,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "train-model": ctx.hasTrainer && ctx.accuracy >= 0.8,
      "evaluate-model": ctx.hasEvaluator && ctx.accuracy >= 0.88 && ctx.f1Score >= 0.85
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "img-fetcher",
          type: "datasetFetcher",
          position: { x: 60, y: 210 },
          data: {
            label: "Image Dataset",
            description: "Collects and validates training images before augmentation",
            config: { cpu: 4, ram: 14, cost: 110 },
            datasetSource: "Object Store",
            fetchLimit: 50000,
            validationRulesCount: 5
          }
        },
        {
          id: "img-trainer",
          type: "modelTrainer",
          position: { x: 340, y: 130 },
          data: {
            label: "Vision Trainer",
            description: "Runs staged training for an image classifier",
            config: { cpu: 12, ram: 48, cost: 420 },
            epochs: 18,
            batchSize: 32,
            imageSize: 224,
            trainingProgress: 68
          }
        },
        {
          id: "img-evaluator",
          type: "evaluator",
          position: { x: 640, y: 130 },
          data: {
            label: "Metrics Gate",
            description: "Verifies image-model accuracy, F1, and release gates",
            config: { cpu: 6, ram: 18, cost: 170 },
            accuracy: 0.92,
            f1Score: 0.9,
            confusionTotal: 3200,
            successCriteriaMet: true
          }
        },
        {
          id: "img-deployer",
          type: "mlopsDeployer",
          position: { x: 950, y: 130 },
          data: {
            label: "Inference Rollout",
            description: "Packages the trained model for cluster deployment",
            config: { cpu: 6, ram: 20, cost: 210 },
            targetPlatform: "K8s",
            replicas: 4,
            rolloutPercent: 60
          }
        },
        {
          id: "img-monitor",
          type: "monitor",
          position: { x: 950, y: 290 },
          data: {
            label: "Drift Watch",
            description: "Tracks production drift and triggers retraining readiness",
            config: { cpu: 3, ram: 10, cost: 95 },
            driftScore: 14,
            feedbackItems: 36,
            autoRetrainReady: true
          }
        }
      ],
      edges: [
        { id: "img-1", source: "img-fetcher", target: "img-trainer", animated: true },
        { id: "img-2", source: "img-trainer", target: "img-evaluator", animated: true },
        { id: "img-3", source: "img-evaluator", target: "img-deployer", animated: true },
        { id: "img-4", source: "img-deployer", target: "img-monitor", animated: true }
      ]
    }
  },
  {
    id: "deploy-and-scale-ml-model",
    title: "Deploy & Scale ML Model",
    description: "Roll out a trained model, monitor drift, and prepare auto-retrain loops.",
    xpReward: 220,
    category: "mlops",
    objectives: [
      { id: "deploy-model", label: "Add an MLOps Deployer and connect it into the runtime path" },
      { id: "monitor-drift", label: "Configure monitoring and prepare auto-retrain flow" }
    ],
    hints: [
      { id: "deploy-and-scale-ml-model-hint-1", text: "A full ML runtime path needs deployment plus post-deploy monitoring." },
      { id: "deploy-and-scale-ml-model-hint-2", text: "Monitoring drift becomes more effective once the deployment path is fully wired and stable." }
    ],
    successCriteria: {
      requiredNodeTypes: ["mlopsDeployer", "monitor"],
      minimumConnectionCoverage: 0.6,
      requiresDeployment: true,
      maximumDrift: 20,
      minimumUptime: 99,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "deploy-model": ctx.hasMLOpsDeployer && ctx.deployed,
      "monitor-drift": ctx.hasMonitor && ctx.driftScore <= 20
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "ml-deployer",
          type: "mlopsDeployer",
          position: { x: 260, y: 180 },
          data: {
            label: "Model Deployer",
            description: "Rolls out the model to a cluster",
            config: { cpu: 6, ram: 20, cost: 210 },
            targetPlatform: "Kubernetes",
            replicas: 3,
            rolloutPercent: 40
          }
        },
        {
          id: "ml-monitor",
          type: "monitor",
          position: { x: 540, y: 180 },
          data: {
            label: "Model Monitor",
            description: "Tracks drift and readiness for retraining",
            config: { cpu: 3, ram: 10, cost: 95 },
            driftScore: 28,
            feedbackItems: 12,
            autoRetrainReady: true
          }
        },
        {
          id: "ml-evaluator",
          type: "evaluator",
          position: { x: 820, y: 180 },
          data: {
            label: "Live Evaluator",
            description: "Checks live evaluation metrics against SLOs",
            config: { cpu: 5, ram: 16, cost: 170 },
            accuracy: 0.9,
            f1Score: 0.87,
            confusionTotal: 900,
            successCriteriaMet: false
          }
        }
      ],
      edges: [
        { id: "ml-1", source: "ml-deployer", target: "ml-monitor", animated: true },
        { id: "ml-2", source: "ml-monitor", target: "ml-evaluator", animated: true }
      ]
    }
  },
  {
    id: "feature-store-pipeline",
    title: "Feature Store Pipeline",
    description: "Build a minimal ML data pipeline feeding a feature store: DatasetFetcher → ModelTrainer backed by RDS.",
    xpReward: 140,
    category: "mlops",
    objectives: [
      { id: "fsp-connect-pipeline", label: "Connect fetcher to trainer to feature store" }
    ],
    hints: [
      { id: "feature-store-pipeline-hint-1", text: "Wire fetcher → trainer → RDS as a single pipeline." },
      { id: "feature-store-pipeline-hint-2", text: "Configure trainer epochs and batch size appropriately." }
    ],
    successCriteria: {
      requiredNodeTypes: ["datasetFetcher", "modelTrainer", "rds"],
      minimumConnectionCoverage: 0.70,
      minimumUptime: 94,
      maximumTotalCost: 700
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "fsp-connect-pipeline": ctx.hasDatasetFetcher && ctx.hasTrainer && ctx.hasRds && ctx.connectionCoverage >= 0.70
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "fsp-fetcher",
          type: "datasetFetcher",
          position: { x: 100, y: 200 },
          data: {
            label: "Feature Fetcher",
            description: "Fetches feature vectors from data lake",
            config: { cpu: 4, ram: 12, cost: 100 },
            datasetSource: "Feature Lake",
            fetchLimit: 15000,
            validationRulesCount: 5
          }
        },
        {
          id: "fsp-trainer",
          type: "modelTrainer",
          position: { x: 360, y: 200 },
          data: {
            label: "Feature Trainer",
            description: "Trains feature embeddings",
            config: { cpu: 8, ram: 32, cost: 280 },
            epochs: 8,
            batchSize: 32,
            imageSize: 256,
            trainingProgress: 0
          }
        },
        {
          id: "fsp-rds",
          type: "rds",
          position: { x: 600, y: 200 },
          data: {
            label: "Feature Store",
            description: "Feature vector database",
            config: { cpu: 5, ram: 24, cost: 200 }
          }
        }
      ],
      edges: [
        { id: "fsp1", source: "fsp-fetcher", target: "fsp-trainer", animated: true },
        { id: "fsp2", source: "fsp-trainer", target: "fsp-rds", animated: true }
      ]
    }
  },
  {
    id: "model-drift-retraining",
    title: "Model Drift & Auto-Retraining",
    description: "Detect model drift with a monitor and trigger retraining: full 5-node pipeline with drift thresholds.",
    xpReward: 270,
    category: "mlops",
    objectives: [
      { id: "mdr-pipeline", label: "Build full drift-detection pipeline" },
      { id: "mdr-deploy", label: "Deploy retrained model" },
      { id: "mdr-drift-ok", label: "Keep drift score below threshold" }
    ],
    hints: [
      { id: "model-drift-retraining-hint-1", text: "All five node types needed: fetcher → trainer → evaluator → monitor → deployer." },
      { id: "model-drift-retraining-hint-2", text: "Monitor drift score carefully; retraining triggers at threshold." }
    ],
    successCriteria: {
      requiredNodeTypes: ["datasetFetcher", "modelTrainer", "evaluator", "monitor", "mlopsDeployer"],
      minimumAccuracy: 0.82,
      minimumF1: 0.80,
      maximumDrift: 30,
      requiresDeployment: true
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "mdr-pipeline": ctx.hasDatasetFetcher && ctx.hasTrainer && ctx.hasEvaluator && ctx.hasMonitor,
      "mdr-deploy": ctx.hasMLOpsDeployer && ctx.deployed,
      "mdr-drift-ok": ctx.driftScore <= 30 && ctx.f1Score >= 0.80
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "mdr-fetcher",
          type: "datasetFetcher",
          position: { x: 80, y: 200 },
          data: {
            label: "Retrain Data",
            description: "Collects new training data",
            config: { cpu: 4, ram: 14, cost: 110 },
            datasetSource: "Production Logs",
            fetchLimit: 12000,
            validationRulesCount: 6
          }
        },
        {
          id: "mdr-trainer",
          type: "modelTrainer",
          position: { x: 300, y: 200 },
          data: {
            label: "Retrain Model",
            description: "Retrains with new data",
            config: { cpu: 10, ram: 40, cost: 350 },
            epochs: 20,
            batchSize: 64,
            imageSize: 512,
            trainingProgress: 0
          }
        },
        {
          id: "mdr-evaluator",
          type: "evaluator",
          position: { x: 520, y: 200 },
          data: {
            label: "Drift Evaluator",
            description: "Evaluates model drift metrics",
            config: { cpu: 6, ram: 18, cost: 160 },
            accuracy: 0.85,
            f1Score: 0.83,
            driftScore: 22
          }
        },
        {
          id: "mdr-monitor",
          type: "monitor",
          position: { x: 740, y: 200 },
          data: {
            label: "Drift Monitor",
            description: "Triggers retraining on high drift",
            config: { cpu: 4, ram: 12, cost: 120 },
            driftScore: 22,
            autoRetrainReady: true
          }
        },
        {
          id: "mdr-deployer",
          type: "mlopsDeployer",
          position: { x: 600, y: 380 },
          data: {
            label: "Re-deploy",
            description: "Deploys retrained model",
            config: { cpu: 6, ram: 20, cost: 210 },
            targetPlatform: "Kubernetes",
            replicas: 3,
            rolloutPercent: 80
          }
        }
      ],
      edges: [
        { id: "mdr1", source: "mdr-fetcher", target: "mdr-trainer", animated: true },
        { id: "mdr2", source: "mdr-trainer", target: "mdr-evaluator", animated: true },
        { id: "mdr3", source: "mdr-evaluator", target: "mdr-monitor", animated: true },
        { id: "mdr4", source: "mdr-monitor", target: "mdr-deployer", animated: true },
        { id: "mdr5", source: "mdr-evaluator", target: "mdr-deployer", animated: true }
      ]
    }
  }
];
