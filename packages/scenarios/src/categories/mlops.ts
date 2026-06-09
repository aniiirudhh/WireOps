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
    briefing: {
      situation: "Product wants sentiment scores on customer reviews 'by next month'. The data science team's last project died in week one — not on modeling, but because the training data arrived inconsistent, mislabeled, and from three different exports.",
      role: "You're building the data pipeline first, because that's where ML projects actually die.",
      constraint: "The fetcher must ingest labeled text with drift kept under 25 and the pipeline under $1,200 — garbage in is over-budget garbage out.",
      question: "What does 'the data part' of an ML system look like as actual infrastructure?"
    },
    activation: {
      prior_knowledge: "No ML expertise needed yet — this is plumbing. You need to know that models learn from examples, so the examples' quality bounds everything downstream.",
      mental_model: "A restaurant's supply chain, not its kitchen: the Dataset Fetcher is the produce supplier, validation is the goods-inward inspection that rejects bruised crates, and drift is the supplier slowly changing what they deliver without telling you.",
      misconception_warning: "Common mistake: rushing to the model. In production ML, data pipelines consume most of the engineering effort — a mediocre model on clean data beats a great model on drifting data, every time."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the Dataset Fetcher ingests labeled sentiment text and feeds the training stage; drift stays ≤ 25, cost ≤ $1,200. The fetcher is wired in, not floating — unconnected ingestion feeds nothing.",
      caption: "ML systems are data systems with a model at the end."
    },
    integration: {
      summary: "You built the ingestion-and-validation front end of an ML pipeline with drift and cost guarded.",
      real_world: "This is the unglamorous 80% of MLOps: data loaders, validation suites (Great Expectations), drift checks. Teams that skip it retrain on rot and ship confidently wrong models.",
      tradeoff: "Strict validation rejects data — sometimes data you needed. Thresholds like drift ≤ 25 are tuning decisions between data quantity and data trust.",
      next_step: "Feed clean data into actual training with Image Classification End-to-End Training.",
      connects_to: ["image-classification-end-to-end-training"]
    },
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
    briefing: {
      situation: "The warehouse team photographs every returned item and a human sorts them into 'resellable / damaged / wrong item'. Ten thousand photos a week. The humans are slow, bored, and increasingly wrong. You have the labeled history.",
      role: "You're building the training pipeline end to end: data in, trained classifier out, with evidence it's good enough.",
      constraint: "Training must reach 80%+ accuracy, but evaluation is the real gate: 88%+ accuracy AND 85%+ F1 on held-out data. Both stages wired into one pipeline.",
      question: "Why isn't 'the model trained successfully' the same claim as 'the model is good'?"
    },
    activation: {
      prior_knowledge: "You've prepared data; now it gets consumed. Know two numbers: accuracy (how often right overall) and F1 (balance of precision/recall — honest even when classes are lopsided).",
      mental_model: "Studying versus the exam: the trainer is the student grinding through past papers (training data); the evaluator is the proctored exam with questions the student has never seen. High training scores with a failed exam means memorization, not learning.",
      misconception_warning: "Common mistake: judging a model on training accuracy. A model can score 99% on data it memorized and flop on reality — the evaluator's held-out F1 is the number that predicts production behavior."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: Dataset Fetcher feeds the Model Trainer (hits ≥ 80% in training); the trained model passes to the Evaluator, which tests on unseen data and must report ≥ 88% accuracy and ≥ 85% F1. The evaluator's verdict — not the trainer's — decides if the model proceeds.",
      caption: "The trainer claims; the evaluator verifies."
    },
    integration: {
      summary: "You built train-then-verify: a pipeline where evaluation on held-out data gates the model's progress.",
      real_world: "This is every ML training pipeline worth its name — and the evaluation gate is what CI is to code. Skipping it is how 'works in the notebook' becomes a production incident with a confusion matrix attached.",
      tradeoff: "Held-out evaluation costs data you'd rather train on, and a strict F1 gate will sometimes block a model that's 'probably fine'. That friction is cheaper than a fleet of confidently mis-sorted returns.",
      next_step: "A verified model still isn't a product — ship it in Deploy & Scale ML Model.",
      connects_to: ["deploy-and-scale-ml-model"]
    },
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
    briefing: {
      situation: "Your evaluated model has lived in a notebook for three weeks. Product asks daily when it ships. Meanwhile the one model your company *did* deploy last year silently degraded for months — nobody was watching, and customers noticed before the team did.",
      role: "You're taking the model to production properly: deployed, scaled, and watched.",
      constraint: "The deployer must report a successful deployment AND a monitor must hold drift at 20 or below. Unmonitored deployment is an automatic fail — that's the lesson from last year.",
      question: "What does a model need around it to survive contact with live traffic?"
    },
    activation: {
      prior_knowledge: "You've trained and evaluated. Deployment turns the artifact into a service; the new concept is drift — live inputs slowly diverging from training data until yesterday's good model is today's coin flip.",
      mental_model: "Launching a ship versus building one: the deployer is the launch ramp, scaling is the hull rating for real seas, and the drift monitor is the bilge alarm. Ships don't sink on launch day; they sink quietly weeks later without alarms.",
      misconception_warning: "Common mistake: deployment as the finish line. Models are the only software that degrades with zero code changes — the world drifts away from the training set. The monitor isn't optional ops polish; it's half the deployment."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the MLOps Deployer ships the evaluated model and reports deployed status; the Monitor tracks live drift against the training distribution and must read ≤ 20. Deployment and monitoring are wired as one unit — neither alone passes.",
      caption: "Shipped and watched, or not shipped at all."
    },
    integration: {
      summary: "You completed deploy-with-observability: a live model whose degradation will be detected by a system, not by customers.",
      real_world: "This is SageMaker endpoints with Model Monitor, or Seldon/KServe with drift detection. The 'silent degradation for months' story is real at most companies exactly once — then this architecture becomes policy.",
      tradeoff: "Drift monitoring needs a baseline, storage for live distributions, and someone to act on alerts. The cost is real; the alternative is your accuracy chart becoming an archaeology project.",
      next_step: "Close the loop — when drift alarms fire, retrain automatically in Model Drift & Retraining.",
      connects_to: ["model-drift-retraining"]
    },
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
    briefing: {
      situation: "Three teams compute 'customer lifetime value' three different ways. The fraud model and the recommendations model disagree about the same customer because each team rebuilt the same features from raw data, slightly differently, with slightly different bugs.",
      role: "You're introducing a feature store: compute features once, store them, serve them identically to every model.",
      constraint: "The pipeline must connect ingestion (fetcher), the feature store (RDS), and training — features flow through the store, not around it.",
      question: "How do you make 'customer lifetime value' mean exactly one thing across every model in the company?"
    },
    activation: {
      prior_knowledge: "You know data pipelines feed trainers. A feature is a computed input (e.g. '30-day purchase count') — and the same feature is needed by many models, at training time and at inference time.",
      mental_model: "A central pantry with labeled jars instead of every cook keeping a private spice drawer: ingredients (features) are prepared once, labeled once, and every recipe (model) pulls from the same jar. No more 'my paprika is different from your paprika'.",
      misconception_warning: "Common mistake: treating the feature store as just a cache. Its real job is *consistency* — the same feature definition at training and serving time. Train/serve skew (different feature code paths) is one of ML's most expensive silent bugs."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the Dataset Fetcher ingests raw data; features are computed and persisted in the store (RDS); the Trainer reads features from the store — never from raw data directly. The store is the single source of feature truth.",
      caption: "Compute once, define once, serve everywhere the same."
    },
    integration: {
      summary: "You centralized feature computation so every model trains and serves on identical definitions.",
      real_world: "This is Feast, Tecton, or SageMaker Feature Store. The three-teams-three-CLVs story is why feature stores exist — feature reuse also cuts both compute cost and time-to-first-model for new projects.",
      tradeoff: "A feature store is real infrastructure with real ownership questions (who maintains 'customer LTV v2'?). Below a handful of models, a shared library may suffice; the store pays off when reuse and train/serve consistency start mattering.",
      next_step: "Test the full lifecycle understanding in the ML Lifecycle quiz.",
      connects_to: ["ml-lifecycle-quiz"]
    },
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
    briefing: {
      situation: "Your deployed model's drift monitor fires every few weeks, and every time it does, a data scientist drops everything for three days of manual retraining, re-evaluation, and redeployment. The fourth time this happened, she started updating her résumé.",
      role: "You're automating the loop she does by hand: drift detected → retrain → re-evaluate → redeploy.",
      constraint: "The full lifecycle must be wired — fetcher, trainer, evaluator, monitor, deployer — with the system holding drift ≤ 30 and F1 ≥ 0.80 *through* the retraining cycle, not just at launch.",
      question: "What does 'the model maintains itself' look like as a closed loop of infrastructure?"
    },
    activation: {
      prior_knowledge: "You've built every piece of this individually: ingestion, training, evaluation, deployment, drift monitoring. This scenario is purely about closing the circle.",
      mental_model: "A thermostat for model quality: the monitor is the thermometer (drift = temperature), retraining is the furnace kicking in, the evaluator is the safety check that the furnace isn't making things worse, and the deployer swaps in the corrected state. Nobody manually relights the furnace at 3 AM.",
      misconception_warning: "Common mistake: automating retraining without the evaluation gate. Auto-retraining on drifted (possibly corrupted) data and shipping unverified is *worse* than manual — the evaluator inside the loop is what makes automation safe."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: Monitor detects drift → triggers the Fetcher to pull fresh data → Trainer retrains → Evaluator gates on F1 ≥ 0.80 → Deployer ships only on a pass → Monitor resumes watching the new model. Five components, one circle.",
      caption: "MLOps maturity is when the diagram is a loop, not a line."
    },
    integration: {
      summary: "You closed the MLOps loop: drift-triggered retraining with an evaluation gate, deployed automatically and monitored continuously.",
      real_world: "This is the continuous-training architecture (SageMaker Pipelines, Vertex AI, Kubeflow + drift triggers) that defines 'MLOps level 2'. The résumé-updating data scientist gets her three days back; the model stays fresh without heroics.",
      tradeoff: "Closed loops can spiral: drifted data triggering retrains on more drifted data. Real systems add human approval for big metric swings and cap retrain frequency — automation with circuit breakers.",
      next_step: "You've completed the MLOps lifecycle — prove it in the ML Lifecycle quiz.",
      connects_to: ["ml-lifecycle-quiz"]
    },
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
