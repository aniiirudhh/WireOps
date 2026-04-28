import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const platformEngineeringScenarios: ScenarioCard[] = [
  {
    id: "service-catalog-setup",
    title: "Service Catalog Setup",
    description: "Register a routable service in the internal catalog with network, compute, and ingress all connected.",
    xpReward: 130,
    category: "platform-engineering",
    objectives: [{ id: "pe-easy-path", label: "Register a service with VPC, compute, and load balancer." }],
    hints: [{ id: "service-catalog-setup-hint-1", text: "A service catalog entry needs the full network-to-compute path." }],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "lb"],
      minimumConnectionCoverage: 0.7,
      minimumUptime: 95,
      maximumTotalCost: 600
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pe-easy-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.7
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "pe-easy-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Platform Network",
            description: "Shared VPC for catalog-registered services",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "pe-easy-lb",
          type: "lb",
          position: { x: 340, y: 200 },
          data: {
            label: "Service Endpoint",
            description: "Exposes the catalog entry as a routable endpoint",
            config: { cpu: 2, ram: 4, cost: 60 }
          }
        },
        {
          id: "pe-easy-ec2",
          type: "ec2",
          position: { x: 600, y: 200 },
          data: {
            label: "Catalog Service",
            description: "Compute backing the registered platform service",
            config: { cpu: 4, ram: 16, cost: 180 }
          }
        }
      ],
      edges: [
        { id: "pee-1", source: "pe-easy-vpc", target: "pe-easy-lb", animated: true },
        { id: "pee-2", source: "pe-easy-lb", target: "pe-easy-ec2", animated: true }
      ]
    }
  },
  {
    id: "gitops-workflow",
    title: "GitOps Workflow",
    description: "Model a GitOps reconciliation loop with compute, ingress, observability, and persistent state.",
    xpReward: 200,
    category: "platform-engineering",
    objectives: [
      { id: "pe-med-path", label: "Establish a GitOps pipeline with compute, ingress, and observability." },
      { id: "pe-med-uptime", label: "Maintain 98%+ uptime across the workflow path." }
    ],
    hints: [
      { id: "gitops-workflow-hint-1", text: "GitOps relies on declarative state — connect all runtime nodes." },
      { id: "gitops-workflow-hint-2", text: "Monitoring validates reconciliation health." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor", "rds"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1300,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pe-med-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "pe-med-uptime": ctx.uptime >= 98 && ctx.hasMonitor
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "pe-med-ec2",
          type: "ec2",
          position: { x: 80, y: 210 },
          data: {
            label: "GitOps Agent",
            description: "Continuously reconciles desired and actual cluster state",
            config: { cpu: 6, ram: 20, cost: 240 }
          }
        },
        {
          id: "pe-med-lb",
          type: "lb",
          position: { x: 340, y: 210 },
          data: {
            label: "Sync Gateway",
            description: "Routes reconciliation traffic to target workloads",
            config: { cpu: 3, ram: 6, cost: 90 }
          }
        },
        {
          id: "pe-med-monitor",
          type: "monitor",
          position: { x: 600, y: 130 },
          data: {
            label: "Drift Detector",
            description: "Alerts when live state diverges from declared state",
            config: { cpu: 3, ram: 10, cost: 80 },
            driftScore: 11,
            feedbackItems: 20,
            autoRetrainReady: false
          }
        },
        {
          id: "pe-med-rds",
          type: "rds",
          position: { x: 600, y: 300 },
          data: {
            label: "State Store",
            description: "Persists the desired-state manifests and audit log",
            config: { cpu: 4, ram: 18, cost: 260 }
          }
        }
      ],
      edges: [
        { id: "pm-1", source: "pe-med-ec2", target: "pe-med-lb", animated: true },
        { id: "pm-2", source: "pe-med-lb", target: "pe-med-monitor", animated: true },
        { id: "pm-3", source: "pe-med-lb", target: "pe-med-rds", animated: true }
      ]
    }
  },
  {
    id: "internal-dev-platform",
    title: "Internal Developer Platform",
    description: "Build a production-grade IDP with the full infrastructure stack, tight latency, and cost governance.",
    xpReward: 260,
    category: "platform-engineering",
    objectives: [
      { id: "pe-hard-full", label: "Build a complete platform path with all five infrastructure node types." },
      { id: "pe-hard-guard", label: "Stay within cost and latency budgets at 99%+ uptime." }
    ],
    hints: [
      { id: "internal-dev-platform-hint-1", text: "An IDP needs network, compute, ingress, database, and observability." },
      { id: "internal-dev-platform-hint-2", text: "Balance resource configs to meet all three constraints simultaneously." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 2000,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pe-hard-full": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.85,
      "pe-hard-guard": ctx.uptime >= 99 && ctx.hasMonitor && ctx.totalCost <= 2000
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "pe-hard-vpc",
          type: "vpc",
          position: { x: 50, y: 200 },
          data: {
            label: "Platform VPC",
            description: "Isolated network for all IDP services and tooling",
            config: { cpu: 4, ram: 16, cost: 100 }
          }
        },
        {
          id: "pe-hard-lb",
          type: "lb",
          position: { x: 270, y: 200 },
          data: {
            label: "Developer Portal LB",
            description: "Fronts all self-service platform endpoints",
            config: { cpu: 4, ram: 8, cost: 130 }
          }
        },
        {
          id: "pe-hard-ec2",
          type: "ec2",
          position: { x: 510, y: 130 },
          data: {
            label: "Platform Services",
            description: "Core IDP services: scaffolding, pipelines, secrets",
            config: { cpu: 10, ram: 32, cost: 480 }
          }
        },
        {
          id: "pe-hard-rds",
          type: "rds",
          position: { x: 510, y: 300 },
          data: {
            label: "Platform DB",
            description: "Stores service templates, configs, and audit records",
            config: { cpu: 6, ram: 28, cost: 400 }
          }
        },
        {
          id: "pe-hard-monitor",
          type: "monitor",
          position: { x: 770, y: 200 },
          data: {
            label: "Platform Observability",
            description: "Unified metrics and alerting for all IDP components",
            config: { cpu: 4, ram: 12, cost: 110 },
            driftScore: 7,
            feedbackItems: 35,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "ph-1", source: "pe-hard-vpc", target: "pe-hard-lb", animated: true },
        { id: "ph-2", source: "pe-hard-lb", target: "pe-hard-ec2", animated: true },
        { id: "ph-3", source: "pe-hard-ec2", target: "pe-hard-rds", animated: true },
        { id: "ph-4", source: "pe-hard-ec2", target: "pe-hard-monitor", animated: true }
      ]
    }
  },
  {
    id: "multi-tenant-platform",
    title: "Multi-Tenant Platform",
    description: "Serve isolated tenant environments from a shared platform with per-tenant routing and monitoring.",
    xpReward: 275,
    category: "platform-engineering",
    objectives: [
      { id: "mtp-route-tenants", label: "Route both tenant clusters through platform router" },
      { id: "mtp-shared-db", label: "Connect tenants to shared tenant DB" },
      { id: "mtp-platform-monitor", label: "Attach platform-wide monitor" }
    ],
    hints: [
      { id: "multi-tenant-platform-hint-1", text: "Tenant router (LB) distributes traffic to tenant clusters." },
      { id: "multi-tenant-platform-hint-2", text: "Both tenants share same RDS and platform monitor." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 99,
      maximumTotalCost: 2600,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "mtp-route-tenants": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.72,
      "mtp-shared-db": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "mtp-platform-monitor": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "mtp-vpc",
          type: "vpc",
          position: { x: 80, y: 250 },
          data: {
            label: "Platform VPC",
            description: "Multi-tenant platform network",
            config: { cpu: 4, ram: 16, cost: 80 }
          }
        },
        {
          id: "mtp-lb",
          type: "lb",
          position: { x: 310, y: 250 },
          data: {
            label: "Tenant Router",
            description: "Per-tenant traffic routing",
            config: { cpu: 4, ram: 10, cost: 140 }
          }
        },
        {
          id: "mtp-tenant-a",
          type: "ec2",
          position: { x: 540, y: 130 },
          data: {
            label: "Tenant A Cluster",
            description: "Tenant A isolated cluster",
            config: { cpu: 8, ram: 24, cost: 320 }
          }
        },
        {
          id: "mtp-tenant-b",
          type: "ec2",
          position: { x: 540, y: 380 },
          data: {
            label: "Tenant B Cluster",
            description: "Tenant B isolated cluster",
            config: { cpu: 8, ram: 24, cost: 320 }
          }
        },
        {
          id: "mtp-rds",
          type: "rds",
          position: { x: 780, y: 250 },
          data: {
            label: "Tenant DB",
            description: "Shared multi-tenant database",
            config: { cpu: 8, ram: 32, cost: 480 }
          }
        },
        {
          id: "mtp-monitor",
          type: "monitor",
          position: { x: 780, y: 430 },
          data: {
            label: "Platform Monitor",
            description: "Platform-wide monitoring",
            config: { cpu: 4, ram: 14, cost: 140 }
          }
        }
      ],
      edges: [
        { id: "mtp1", source: "mtp-vpc", target: "mtp-lb", animated: true },
        { id: "mtp2", source: "mtp-lb", target: "mtp-tenant-a", animated: true },
        { id: "mtp3", source: "mtp-lb", target: "mtp-tenant-b", animated: true },
        { id: "mtp4", source: "mtp-tenant-a", target: "mtp-rds", animated: true },
        { id: "mtp5", source: "mtp-tenant-b", target: "mtp-rds", animated: true },
        { id: "mtp6", source: "mtp-tenant-a", target: "mtp-monitor", animated: true },
        { id: "mtp7", source: "mtp-tenant-b", target: "mtp-monitor", animated: true }
      ]
    }
  }
];
