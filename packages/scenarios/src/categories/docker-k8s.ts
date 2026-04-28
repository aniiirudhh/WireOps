import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const dockerK8sScenarios: ScenarioCard[] = [
  {
    id: "dockerized-service-rollout",
    title: "Dockerized Service Rollout",
    description: "Package a service into containers, expose it through an ingress path, and keep storage attached.",
    xpReward: 150,
    category: "docker-k8s",
    objectives: [
      { id: "docker-service-path", label: "Create a container-ready service path from ingress to runtime." },
      { id: "docker-persistence", label: "Keep persistent data attached while shipping the rollout." }
    ],
    hints: [
      { id: "dockerized-service-rollout-hint-1", text: "Model the Docker host as compute and keep ingress explicit." },
      { id: "dockerized-service-rollout-hint-2", text: "Treat the database as a dependency that survives app restarts." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.75,
      minimumUptime: 97,
      maximumTotalCost: 1500,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "docker-service-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75,
      "docker-persistence": ctx.hasRds && ctx.totalCost <= 1500
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "dk-vpc",
          type: "vpc",
          position: { x: 70, y: 210 },
          data: {
            label: "Container Network",
            description: "Network boundary for the Dockerized service",
            config: { cpu: 2, ram: 8, cost: 35 }
          }
        },
        {
          id: "dk-lb",
          type: "lb",
          position: { x: 320, y: 210 },
          data: {
            label: "Ingress Proxy",
            description: "Routes traffic into the containerized workload",
            config: { cpu: 2, ram: 6, cost: 70 }
          }
        },
        {
          id: "dk-ec2",
          type: "ec2",
          position: { x: 590, y: 150 },
          data: {
            label: "Docker Host",
            description: "Runs the packaged service image",
            config: { cpu: 6, ram: 20, cost: 180 }
          }
        },
        {
          id: "dk-rds",
          type: "rds",
          position: { x: 590, y: 300 },
          data: {
            label: "Persistent Volume DB",
            description: "Represents stateful storage that survives deployments",
            config: { cpu: 4, ram: 18, cost: 210 }
          }
        }
      ],
      edges: [
        { id: "dk-1", source: "dk-vpc", target: "dk-lb", animated: true },
        { id: "dk-2", source: "dk-lb", target: "dk-ec2", animated: true },
        { id: "dk-3", source: "dk-ec2", target: "dk-rds", animated: true }
      ]
    }
  },
  {
    id: "kubernetes-horizontal-scaling",
    title: "Kubernetes Horizontal Scaling",
    description: "Balance ingress, runtime capacity, and observability for a scaled Kubernetes-style service path.",
    xpReward: 250,
    category: "docker-k8s",
    objectives: [
      { id: "k8s-scale-path", label: "Create a horizontally scalable service path behind ingress." },
      { id: "k8s-observability", label: "Add monitoring so scaling decisions can be validated." }
    ],
    hints: [
      { id: "kubernetes-horizontal-scaling-hint-1", text: "Use the compute layer as the worker pool abstraction." },
      { id: "kubernetes-horizontal-scaling-hint-2", text: "Observability should sit close to the runtime path, not outside it." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor"],
      minimumConnectionCoverage: 0.8,
      maximumDrift: 20,
      minimumUptime: 99,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "k8s-scale-path": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 2,
      "k8s-observability": ctx.hasMonitor && ctx.uptime >= 99
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "k8s-vpc",
          type: "vpc",
          position: { x: 60, y: 210 },
          data: {
            label: "Cluster Network",
            description: "Represents the cluster boundary and service network",
            config: { cpu: 3, ram: 10, cost: 55 }
          }
        },
        {
          id: "k8s-lb",
          type: "lb",
          position: { x: 320, y: 210 },
          data: {
            label: "Ingress Controller",
            description: "Distributes traffic across the service replicas",
            config: { cpu: 4, ram: 8, cost: 120 }
          }
        },
        {
          id: "k8s-ec2",
          type: "ec2",
          position: { x: 610, y: 150 },
          data: {
            label: "Worker Pool",
            description: "Represents the horizontally scaling workload replicas",
            config: { cpu: 10, ram: 32, cost: 360 }
          }
        },
        {
          id: "k8s-monitor",
          type: "monitor",
          position: { x: 610, y: 310 },
          data: {
            label: "Autoscaling Signals",
            description: "Tracks utilization and drift-like runtime pressure",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 16,
            feedbackItems: 8,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "k8s-1", source: "k8s-vpc", target: "k8s-lb", animated: true },
        { id: "k8s-2", source: "k8s-lb", target: "k8s-ec2", animated: true },
        { id: "k8s-3", source: "k8s-ec2", target: "k8s-monitor", animated: true }
      ]
    }
  },
  {
    id: "kubernetes-config-secrets",
    title: "Kubernetes Config & Secrets",
    description: "Manage app configuration safely: wire a config server and secrets backend through K8s ingress.",
    xpReward: 185,
    category: "docker-k8s",
    objectives: [
      { id: "kcs-ingress", label: "Wire K8s ingress to config and app" },
      { id: "kcs-secrets", label: "Connect config and app to secrets backend" }
    ],
    hints: [
      { id: "kubernetes-config-secrets-hint-1", text: "Route from ingress to both config server and app pod." },
      { id: "kubernetes-config-secrets-hint-2", text: "Both config and app must connect to the secrets backend (RDS)." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.78,
      minimumUptime: 97,
      maximumTotalCost: 950,
      maximumLatency: 170
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "kcs-ingress": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.70,
      "kcs-secrets": ctx.hasRds && ctx.connectionCoverage >= 0.78
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "kcs-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Cluster Network",
            description: "K8s cluster network boundary",
            config: { cpu: 4, ram: 12, cost: 60 }
          }
        },
        {
          id: "kcs-lb",
          type: "lb",
          position: { x: 310, y: 200 },
          data: {
            label: "K8s Ingress",
            description: "Kubernetes ingress controller",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "kcs-config",
          type: "ec2",
          position: { x: 540, y: 100 },
          data: {
            label: "Config Server",
            description: "Centralized config management",
            config: { cpu: 4, ram: 12, cost: 140 }
          }
        },
        {
          id: "kcs-app",
          type: "ec2",
          position: { x: 540, y: 300 },
          data: {
            label: "App Pod",
            description: "Application container",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "kcs-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Secrets Backend",
            description: "Encrypted secrets database",
            config: { cpu: 5, ram: 20, cost: 240 }
          }
        }
      ],
      edges: [
        { id: "kcs1", source: "kcs-vpc", target: "kcs-lb", animated: true },
        { id: "kcs2", source: "kcs-lb", target: "kcs-config", animated: true },
        { id: "kcs3", source: "kcs-lb", target: "kcs-app", animated: true },
        { id: "kcs4", source: "kcs-config", target: "kcs-rds", animated: true },
        { id: "kcs5", source: "kcs-app", target: "kcs-rds", animated: true }
      ]
    }
  },
  {
    id: "multi-cluster-federation",
    title: "Multi-Cluster Federation",
    description: "Federate two K8s clusters under a single ingress with cross-cluster traffic monitoring.",
    xpReward: 265,
    category: "docker-k8s",
    objectives: [
      { id: "mcf-federate", label: "Route both clusters through federation ingress" },
      { id: "mcf-shared-state", label: "Connect both clusters to shared state store" },
      { id: "mcf-observe", label: "Attach cross-cluster monitor" }
    ],
    hints: [
      { id: "multi-cluster-federation-hint-1", text: "Federation ingress must route to both cluster EC2 nodes." },
      { id: "multi-cluster-federation-hint-2", text: "Both clusters share the same RDS state store." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 98,
      maximumTotalCost: 2200,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "mcf-federate": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.70,
      "mcf-shared-state": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "mcf-observe": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "mcf-vpc",
          type: "vpc",
          position: { x: 80, y: 250 },
          data: {
            label: "Federation Network",
            description: "Multi-cluster network boundary",
            config: { cpu: 4, ram: 16, cost: 80 }
          }
        },
        {
          id: "mcf-lb",
          type: "lb",
          position: { x: 310, y: 250 },
          data: {
            label: "Federation Ingress",
            description: "Cross-cluster traffic routing",
            config: { cpu: 4, ram: 10, cost: 140 }
          }
        },
        {
          id: "mcf-cluster-a",
          type: "ec2",
          position: { x: 540, y: 130 },
          data: {
            label: "Cluster A",
            description: "First federated cluster",
            config: { cpu: 8, ram: 28, cost: 320 }
          }
        },
        {
          id: "mcf-cluster-b",
          type: "ec2",
          position: { x: 540, y: 370 },
          data: {
            label: "Cluster B",
            description: "Second federated cluster",
            config: { cpu: 8, ram: 28, cost: 320 }
          }
        },
        {
          id: "mcf-rds",
          type: "rds",
          position: { x: 780, y: 130 },
          data: {
            label: "Shared State Store",
            description: "Cross-cluster state persistence",
            config: { cpu: 6, ram: 32, cost: 380 }
          }
        },
        {
          id: "mcf-monitor",
          type: "monitor",
          position: { x: 780, y: 370 },
          data: {
            label: "Cross-Cluster Monitor",
            description: "Federation health tracking",
            config: { cpu: 4, ram: 14, cost: 140 }
          }
        }
      ],
      edges: [
        { id: "mcf1", source: "mcf-vpc", target: "mcf-lb", animated: true },
        { id: "mcf2", source: "mcf-lb", target: "mcf-cluster-a", animated: true },
        { id: "mcf3", source: "mcf-lb", target: "mcf-cluster-b", animated: true },
        { id: "mcf4", source: "mcf-cluster-a", target: "mcf-rds", animated: true },
        { id: "mcf5", source: "mcf-cluster-b", target: "mcf-rds", animated: true },
        { id: "mcf6", source: "mcf-cluster-a", target: "mcf-monitor", animated: true },
        { id: "mcf7", source: "mcf-cluster-b", target: "mcf-monitor", animated: true }
      ]
    }
  }
];
