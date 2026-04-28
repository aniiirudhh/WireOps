import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const cicdScenarios: ScenarioCard[] = [
  {
    id: "basic-pipeline-deploy",
    title: "Basic Pipeline Deploy",
    description: "Build a minimal CI/CD deployment path from compute through ingress to a persistent database.",
    xpReward: 150,
    category: "cicd",
    objectives: [
      { id: "cicd-easy-path", label: "Connect compute, load balancer, and database for a deployable pipeline." }
    ],
    hints: [
      { id: "basic-pipeline-deploy-hint-1", text: "A minimal deploy path needs compute behind ingress with a database attached." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "rds"],
      minimumConnectionCoverage: 0.65,
      minimumUptime: 95,
      maximumTotalCost: 700
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cicd-easy-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.65
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "cicd-easy-ec2",
          type: "ec2",
          position: { x: 100, y: 200 },
          data: {
            label: "Build Agent",
            description: "Runs the pipeline build and deploy steps",
            config: { cpu: 4, ram: 16, cost: 160 }
          }
        },
        {
          id: "cicd-easy-lb",
          type: "lb",
          position: { x: 360, y: 200 },
          data: {
            label: "Release Gateway",
            description: "Routes validated releases to the live environment",
            config: { cpu: 2, ram: 4, cost: 60 }
          }
        },
        {
          id: "cicd-easy-rds",
          type: "rds",
          position: { x: 620, y: 200 },
          data: {
            label: "Release DB",
            description: "Stores pipeline metadata and deploy state",
            config: { cpu: 4, ram: 16, cost: 240 }
          }
        }
      ],
      edges: [
        { id: "ce-1", source: "cicd-easy-ec2", target: "cicd-easy-lb", animated: true },
        { id: "ce-2", source: "cicd-easy-lb", target: "cicd-easy-rds", animated: true }
      ]
    }
  },
  {
    id: "blue-green-deployment",
    title: "Blue-Green Deployment",
    description: "Simulate zero-downtime releases by balancing traffic between blue and green environments under monitoring.",
    xpReward: 210,
    category: "cicd",
    objectives: [
      { id: "cicd-bg-path", label: "Build a balanced two-environment path behind the load balancer." },
      { id: "cicd-bg-monitor", label: "Attach monitoring to validate traffic switching." }
    ],
    hints: [
      { id: "blue-green-deployment-hint-1", text: "Model blue and green as separate compute nodes behind one balancer." },
      { id: "blue-green-deployment-hint-2", text: "Monitor should sit on the active runtime path." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1500,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cicd-bg-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "cicd-bg-monitor": ctx.hasMonitor && ctx.uptime >= 98
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "cicd-bg-lb",
          type: "lb",
          position: { x: 80, y: 210 },
          data: {
            label: "Traffic Switch",
            description: "Toggles live traffic between blue and green",
            config: { cpu: 4, ram: 8, cost: 110 }
          }
        },
        {
          id: "cicd-bg-ec2-blue",
          type: "ec2",
          position: { x: 340, y: 130 },
          data: {
            label: "Blue Environment",
            description: "Current stable production environment",
            config: { cpu: 8, ram: 28, cost: 380 }
          }
        },
        {
          id: "cicd-bg-ec2-green",
          type: "ec2",
          position: { x: 340, y: 300 },
          data: {
            label: "Green Environment",
            description: "New release candidate awaiting validation",
            config: { cpu: 8, ram: 28, cost: 380 }
          }
        },
        {
          id: "cicd-bg-monitor",
          type: "monitor",
          position: { x: 620, y: 210 },
          data: {
            label: "Switchover Monitor",
            description: "Validates traffic distribution and error rates during switch",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 12,
            feedbackItems: 18,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "cb-1", source: "cicd-bg-lb", target: "cicd-bg-ec2-blue", animated: true },
        { id: "cb-2", source: "cicd-bg-lb", target: "cicd-bg-ec2-green", animated: true },
        { id: "cb-3", source: "cicd-bg-ec2-blue", target: "cicd-bg-monitor", animated: true }
      ]
    }
  },
  {
    id: "canary-release-rollback",
    title: "Canary Release & Rollback",
    description: "Route a controlled percentage of traffic to a canary environment and verify rollback readiness.",
    xpReward: 260,
    category: "cicd",
    objectives: [
      { id: "cicd-can-path", label: "Route a small percentage of traffic through a canary compute node." },
      { id: "cicd-can-guard", label: "Keep latency and cost within safety thresholds." }
    ],
    hints: [
      { id: "canary-release-rollback-hint-1", text: "Use separate EC2 nodes to represent stable and canary workloads." },
      { id: "canary-release-rollback-hint-2", text: "Monitor and database must both be connected for rollback readiness." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 2000,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cicd-can-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.85,
      "cicd-can-guard": ctx.uptime >= 99 && ctx.hasMonitor && ctx.hasRds
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "cicd-can-lb",
          type: "lb",
          position: { x: 60, y: 210 },
          data: {
            label: "Canary Router",
            description: "Splits traffic between stable and canary",
            config: { cpu: 4, ram: 8, cost: 120 }
          }
        },
        {
          id: "cicd-can-ec2-stable",
          type: "ec2",
          position: { x: 310, y: 130 },
          data: {
            label: "Stable Release",
            description: "Current production workload receiving most traffic",
            config: { cpu: 8, ram: 28, cost: 360 }
          }
        },
        {
          id: "cicd-can-ec2-canary",
          type: "ec2",
          position: { x: 310, y: 300 },
          data: {
            label: "Canary Release",
            description: "New version receiving a small traffic slice",
            config: { cpu: 6, ram: 20, cost: 260 }
          }
        },
        {
          id: "cicd-can-monitor",
          type: "monitor",
          position: { x: 580, y: 130 },
          data: {
            label: "Canary Watchdog",
            description: "Tracks error rates and latency on the canary slice",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 9,
            feedbackItems: 14,
            autoRetrainReady: true
          }
        },
        {
          id: "cicd-can-rds",
          type: "rds",
          position: { x: 580, y: 300 },
          data: {
            label: "Rollback Store",
            description: "Persists state needed to roll back if canary fails",
            config: { cpu: 4, ram: 18, cost: 260 }
          }
        }
      ],
      edges: [
        { id: "cc-1", source: "cicd-can-lb", target: "cicd-can-ec2-stable", animated: true },
        { id: "cc-2", source: "cicd-can-lb", target: "cicd-can-ec2-canary", animated: true },
        { id: "cc-3", source: "cicd-can-ec2-stable", target: "cicd-can-monitor", animated: true },
        { id: "cc-4", source: "cicd-can-ec2-canary", target: "cicd-can-rds", animated: true }
      ]
    }
  },
  {
    id: "pipeline-security-scan",
    title: "Pipeline Security Scanning",
    description: "Add a security scan stage to a build pipeline: code flows through scanner before artifact storage.",
    xpReward: 195,
    category: "cicd",
    objectives: [
      { id: "pss-scan-stage", label: "Route builds through security scanner" },
      { id: "pss-artifact-store", label: "Store scanned artifacts in registry" }
    ],
    hints: [
      { id: "pipeline-security-scan-hint-1", text: "Build pipeline flows through scanner before artifact storage." },
      { id: "pipeline-security-scan-hint-2", text: "Scanner validates security posture before RDS artifact store." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 97,
      maximumTotalCost: 1050,
      maximumLatency: 160
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pss-scan-stage": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75,
      "pss-artifact-store": ctx.hasRds && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "pss-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Pipeline Network",
            description: "CI/CD pipeline network",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "pss-lb",
          type: "lb",
          position: { x: 310, y: 200 },
          data: {
            label: "Build Gateway",
            description: "Build pipeline ingress",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "pss-build",
          type: "ec2",
          position: { x: 540, y: 100 },
          data: {
            label: "Build Agent",
            description: "Build execution host",
            config: { cpu: 8, ram: 24, cost: 280 }
          }
        },
        {
          id: "pss-scanner",
          type: "ec2",
          position: { x: 540, y: 300 },
          data: {
            label: "Security Scanner",
            description: "SAST/DAST security scanning",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "pss-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Artifact Store",
            description: "Scanned artifact registry",
            config: { cpu: 4, ram: 16, cost: 220 }
          }
        }
      ],
      edges: [
        { id: "pss1", source: "pss-vpc", target: "pss-lb", animated: true },
        { id: "pss2", source: "pss-lb", target: "pss-build", animated: true },
        { id: "pss3", source: "pss-lb", target: "pss-scanner", animated: true },
        { id: "pss4", source: "pss-build", target: "pss-scanner", animated: true },
        { id: "pss5", source: "pss-scanner", target: "pss-rds", animated: true }
      ]
    }
  },
  {
    id: "gitops-multi-env",
    title: "GitOps Multi-Env Deployment",
    description: "Deploy to staging and production independently through a GitOps controller with drift monitoring.",
    xpReward: 265,
    category: "cicd",
    objectives: [
      { id: "gme-controller-wired", label: "Wire GitOps controller to env router" },
      { id: "gme-envs-wired", label: "Route to staging and production" },
      { id: "gme-drift", label: "Attach drift monitor to controller" }
    ],
    hints: [
      { id: "gitops-multi-env-hint-1", text: "GitOps controller routes through LB to both staging and prod." },
      { id: "gitops-multi-env-hint-2", text: "Both environments share a state store (RDS)." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 98,
      maximumTotalCost: 2300,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "gme-controller-wired": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.72,
      "gme-envs-wired": ctx.connectionCoverage >= 0.78,
      "gme-drift": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "gme-vpc",
          type: "vpc",
          position: { x: 80, y: 250 },
          data: {
            label: "GitOps Network",
            description: "GitOps deployment network",
            config: { cpu: 4, ram: 12, cost: 60 }
          }
        },
        {
          id: "gme-controller",
          type: "ec2",
          position: { x: 310, y: 250 },
          data: {
            label: "GitOps Controller",
            description: "Declarative config reconciliation",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "gme-lb",
          type: "lb",
          position: { x: 540, y: 150 },
          data: {
            label: "Env Router",
            description: "Environment routing layer",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "gme-staging",
          type: "ec2",
          position: { x: 760, y: 100 },
          data: {
            label: "Staging Env",
            description: "Staging environment",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "gme-prod",
          type: "ec2",
          position: { x: 760, y: 350 },
          data: {
            label: "Production Env",
            description: "Production environment",
            config: { cpu: 8, ram: 24, cost: 300 }
          }
        },
        {
          id: "gme-rds",
          type: "rds",
          position: { x: 540, y: 400 },
          data: {
            label: "State Store",
            description: "GitOps state persistence",
            config: { cpu: 5, ram: 20, cost: 280 }
          }
        },
        {
          id: "gme-monitor",
          type: "monitor",
          position: { x: 310, y: 420 },
          data: {
            label: "Drift Monitor",
            description: "GitOps drift detection",
            config: { cpu: 3, ram: 10, cost: 110 }
          }
        }
      ],
      edges: [
        { id: "gme1", source: "gme-vpc", target: "gme-controller", animated: true },
        { id: "gme2", source: "gme-controller", target: "gme-lb", animated: true },
        { id: "gme3", source: "gme-lb", target: "gme-staging", animated: true },
        { id: "gme4", source: "gme-lb", target: "gme-prod", animated: true },
        { id: "gme5", source: "gme-controller", target: "gme-rds", animated: true },
        { id: "gme6", source: "gme-staging", target: "gme-rds", animated: true },
        { id: "gme7", source: "gme-prod", target: "gme-rds", animated: true },
        { id: "gme8", source: "gme-controller", target: "gme-monitor", animated: true }
      ]
    }
  }
];
