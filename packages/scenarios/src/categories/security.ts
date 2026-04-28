import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const securityScenarios: ScenarioCard[] = [
  {
    id: "iam-secure-compute",
    title: "IAM Secure Compute",
    description: "Place compute and a database inside a VPC boundary with least-privilege access enforced.",
    xpReward: 140,
    category: "security",
    objectives: [
      { id: "sec-iam-path", label: "Connect compute inside a VPC with a secured database tier." }
    ],
    hints: [
      { id: "iam-secure-compute-hint-1", text: "Keep compute and database within the same VPC boundary." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "rds"],
      minimumConnectionCoverage: 0.7,
      minimumUptime: 95,
      maximumTotalCost: 600
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "sec-iam-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.7
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "sec-iam-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "IAM Boundary",
            description: "VPC enforcing identity-based access policies",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "sec-iam-ec2",
          type: "ec2",
          position: { x: 350, y: 200 },
          data: {
            label: "Secured Compute",
            description: "EC2 instance with scoped IAM role attached",
            config: { cpu: 4, ram: 16, cost: 180 }
          }
        },
        {
          id: "sec-iam-rds",
          type: "rds",
          position: { x: 620, y: 200 },
          data: {
            label: "Restricted DB",
            description: "Database accessible only via IAM-authenticated compute",
            config: { cpu: 4, ram: 20, cost: 240 }
          }
        }
      ],
      edges: [
        { id: "si-1", source: "sec-iam-vpc", target: "sec-iam-ec2", animated: true },
        { id: "si-2", source: "sec-iam-ec2", target: "sec-iam-rds", animated: true }
      ]
    }
  },
  {
    id: "waf-ddos-protection",
    title: "WAF & DDoS Protection",
    description: "Deploy a WAF-fronted load balancer inside a monitored VPC to absorb and inspect attack traffic.",
    xpReward: 200,
    category: "security",
    objectives: [
      { id: "sec-waf-path", label: "Place a load balancer in front of compute inside a monitored VPC." },
      { id: "sec-waf-uptime", label: "Maintain 98%+ uptime under simulated load." }
    ],
    hints: [
      { id: "waf-ddos-protection-hint-1", text: "The load balancer models the WAF ingress point." },
      { id: "waf-ddos-protection-hint-2", text: "Monitoring signals validate DDoS resilience." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1300,
      maximumLatency: 145
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "sec-waf-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "sec-waf-uptime": ctx.uptime >= 98 && ctx.hasMonitor
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "sec-waf-vpc",
          type: "vpc",
          position: { x: 60, y: 200 },
          data: {
            label: "Protected Network",
            description: "VPC with WAF rules applied at the edge",
            config: { cpu: 4, ram: 16, cost: 80 }
          }
        },
        {
          id: "sec-waf-lb",
          type: "lb",
          position: { x: 290, y: 200 },
          data: {
            label: "WAF Ingress",
            description: "Inspects and filters inbound traffic before routing",
            config: { cpu: 4, ram: 8, cost: 130 }
          }
        },
        {
          id: "sec-waf-ec2",
          type: "ec2",
          position: { x: 540, y: 150 },
          data: {
            label: "App Cluster",
            description: "Protected compute behind WAF inspection",
            config: { cpu: 8, ram: 28, cost: 380 }
          }
        },
        {
          id: "sec-waf-monitor",
          type: "monitor",
          position: { x: 540, y: 290 },
          data: {
            label: "Threat Monitor",
            description: "Tracks blocked requests and latency under attack load",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 14,
            feedbackItems: 30,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "sw-1", source: "sec-waf-vpc", target: "sec-waf-lb", animated: true },
        { id: "sw-2", source: "sec-waf-lb", target: "sec-waf-ec2", animated: true },
        { id: "sw-3", source: "sec-waf-ec2", target: "sec-waf-monitor", animated: true }
      ]
    }
  },
  {
    id: "zero-trust-architecture",
    title: "Zero Trust Architecture",
    description: "Enforce mutual verification at every hop across a full five-tier infrastructure with strict latency and cost constraints.",
    xpReward: 270,
    category: "security",
    objectives: [
      { id: "sec-zt-full", label: "Build a fully verified path with all five infrastructure node types." },
      { id: "sec-zt-latency", label: "Keep latency below 125 ms with 99%+ uptime." }
    ],
    hints: [
      { id: "zero-trust-architecture-hint-1", text: "Zero trust requires every hop to be verified — all node types must be present." },
      { id: "zero-trust-architecture-hint-2", text: "Tune configs carefully to meet both latency and cost constraints." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.9,
      minimumUptime: 99,
      maximumTotalCost: 2200,
      maximumLatency: 125
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "sec-zt-full": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.9,
      "sec-zt-latency": ctx.uptime >= 99 && ctx.hasMonitor && ctx.totalCost <= 2200
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "sec-zt-vpc",
          type: "vpc",
          position: { x: 50, y: 200 },
          data: {
            label: "Zero Trust Network",
            description: "Network with per-segment identity enforcement",
            config: { cpu: 4, ram: 16, cost: 100 }
          }
        },
        {
          id: "sec-zt-lb",
          type: "lb",
          position: { x: 270, y: 200 },
          data: {
            label: "Policy Gateway",
            description: "Validates identity tokens before forwarding requests",
            config: { cpu: 4, ram: 8, cost: 130 }
          }
        },
        {
          id: "sec-zt-ec2",
          type: "ec2",
          position: { x: 500, y: 130 },
          data: {
            label: "Verified Compute",
            description: "Workloads authenticated via mutual TLS",
            config: { cpu: 10, ram: 32, cost: 500 }
          }
        },
        {
          id: "sec-zt-rds",
          type: "rds",
          position: { x: 500, y: 300 },
          data: {
            label: "Encrypted Store",
            description: "Database with at-rest and in-transit encryption enforced",
            config: { cpu: 6, ram: 32, cost: 440 }
          }
        },
        {
          id: "sec-zt-monitor",
          type: "monitor",
          position: { x: 760, y: 200 },
          data: {
            label: "Trust Auditor",
            description: "Continuous audit of authentication events and anomalies",
            config: { cpu: 4, ram: 12, cost: 110 },
            driftScore: 6,
            feedbackItems: 42,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "sz-1", source: "sec-zt-vpc", target: "sec-zt-lb", animated: true },
        { id: "sz-2", source: "sec-zt-lb", target: "sec-zt-ec2", animated: true },
        { id: "sz-3", source: "sec-zt-ec2", target: "sec-zt-rds", animated: true },
        { id: "sz-4", source: "sec-zt-ec2", target: "sec-zt-monitor", animated: true }
      ]
    }
  },
  {
    id: "network-segmentation",
    title: "Network Segmentation",
    description: "Isolate a DMZ layer from the internal app and DB — no direct DMZ-to-DB path allowed.",
    xpReward: 145,
    category: "security",
    objectives: [
      { id: "ns-dmz-path", label: "Route traffic through DMZ to internal app" },
      { id: "ns-db-isolated", label: "Only internal app connects to DB" }
    ],
    hints: [
      { id: "network-segmentation-hint-1", text: "DMZ acts as gateway; only one path from DMZ to internal app." },
      { id: "network-segmentation-hint-2", text: "Database is isolated; only internal app connects to it." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "rds"],
      minimumConnectionCoverage: 0.70,
      minimumUptime: 95,
      maximumTotalCost: 750,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "ns-dmz-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.70,
      "ns-db-isolated": ctx.hasRds && ctx.connectionCoverage >= 0.70
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "ns-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Segmented Network",
            description: "Network with DMZ isolation",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "ns-dmz",
          type: "ec2",
          position: { x: 310, y: 200 },
          data: {
            label: "DMZ Host",
            description: "Demilitarized zone gateway",
            config: { cpu: 4, ram: 12, cost: 140 }
          }
        },
        {
          id: "ns-app",
          type: "ec2",
          position: { x: 540, y: 200 },
          data: {
            label: "Internal App",
            description: "Protected application",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "ns-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Isolated DB",
            description: "Database isolated from DMZ",
            config: { cpu: 4, ram: 16, cost: 220 }
          }
        }
      ],
      edges: [
        { id: "ns1", source: "ns-vpc", target: "ns-dmz", animated: true },
        { id: "ns2", source: "ns-dmz", target: "ns-app", animated: true },
        { id: "ns3", source: "ns-app", target: "ns-rds", animated: true }
      ]
    }
  },
  {
    id: "secrets-vault-management",
    title: "Secrets Vault Management",
    description: "Centralize secrets in a Vault server — all app traffic passes through vault for credential retrieval.",
    xpReward: 205,
    category: "security",
    objectives: [
      { id: "svm-vault-path", label: "Route app through vault for secrets" },
      { id: "svm-encrypted-store", label: "Connect vault to encrypted store" },
      { id: "svm-audit", label: "Attach audit monitor" }
    ],
    hints: [
      { id: "secrets-vault-management-hint-1", text: "All app traffic flows through vault for credential retrieval." },
      { id: "secrets-vault-management-hint-2", text: "Vault backs encrypted secrets in RDS." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 98,
      maximumTotalCost: 1200,
      maximumLatency: 170
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "svm-vault-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.72,
      "svm-encrypted-store": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "svm-audit": ctx.hasMonitor && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "svm-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Secure Network",
            description: "Vault-managed network",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "svm-lb",
          type: "lb",
          position: { x: 310, y: 200 },
          data: {
            label: "Auth Gateway",
            description: "Authentication routing",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "svm-vault",
          type: "ec2",
          position: { x: 540, y: 100 },
          data: {
            label: "Vault Server",
            description: "Centralized secret management",
            config: { cpu: 6, ram: 18, cost: 220 }
          }
        },
        {
          id: "svm-app",
          type: "ec2",
          position: { x: 540, y: 300 },
          data: {
            label: "App Service",
            description: "Vault client application",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "svm-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Encrypted Store",
            description: "Encrypted secret backend",
            config: { cpu: 5, ram: 20, cost: 280 }
          }
        },
        {
          id: "svm-monitor",
          type: "monitor",
          position: { x: 780, y: 380 },
          data: {
            label: "Audit Monitor",
            description: "Vault access audit logging",
            config: { cpu: 3, ram: 10, cost: 100 }
          }
        }
      ],
      edges: [
        { id: "svm1", source: "svm-vpc", target: "svm-lb", animated: true },
        { id: "svm2", source: "svm-lb", target: "svm-vault", animated: true },
        { id: "svm3", source: "svm-lb", target: "svm-app", animated: true },
        { id: "svm4", source: "svm-vault", target: "svm-rds", animated: true },
        { id: "svm5", source: "svm-app", target: "svm-vault", animated: true },
        { id: "svm6", source: "svm-app", target: "svm-rds", animated: true },
        { id: "svm7", source: "svm-vault", target: "svm-monitor", animated: true }
      ]
    }
  }
];
