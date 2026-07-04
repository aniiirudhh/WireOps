import { PRO_CONTENT_MARKER, type ProScenarioContent } from "./types";

// PRO scenario definition — server-only. The client bundle carries only the
// locked-card metadata (packages/scenarios/src/proIndex.ts). CI scans the
// built bundle for PRO_CONTENT_MARKER and distinctive strings from this file
// (see scripts/check-pro-bundle.mjs) to prove it never leaks.
//
// Content follows wireops-content-blueprint.md: PROBLEM (briefing), ACTIVATION,
// APPLICATION (canvas wiring with rule-driven objectives), INTEGRATION.

export const proDemoMultiRegionFailover: ProScenarioContent = {
  marker: PRO_CONTENT_MARKER,
  id: "pro-demo-multi-region-failover",
  title: "Multi-Region Failover",
  description:
    "Design an active-passive multi-region architecture that survives a full regional outage: global entry point, compute in two regions, replicated data, and health monitoring to drive failover.",
  xpReward: 300,
  tier: "pro",
  category: "cloud",
  modality: "canvas",
  difficulty: "advanced",
  objectives: [
    {
      id: "wire-global-entry",
      label: "Route all traffic through the global entry point (CloudFront) into both regional load balancers"
    },
    {
      id: "dual-region-compute",
      label: "Wire compute in both regions and keep estimated uptime at 97% or higher"
    },
    {
      id: "monitored-failover",
      label: "Attach the health monitor and the replicated database so failover can actually trigger"
    }
  ],
  hints: [
    {
      id: "pro-mrf-hint-1",
      text: "Start at the edge: CloudFront is the only component users should ever talk to directly."
    },
    {
      id: "pro-mrf-hint-2",
      text: "Each region needs its own complete path: load balancer into compute, compute into data."
    },
    {
      id: "pro-mrf-hint-3",
      text: "A standby region nobody watches is not a failover plan — the monitor must observe both paths."
    }
  ],
  scene: {
    nodes: [
      {
        id: "mrf-cloudfront",
        type: "cloudfront",
        position: { x: 60, y: 220 },
        data: {
          label: "Global Edge",
          description: "Global entry point and failover router",
          config: { cpu: 2, ram: 4, cost: 90 }
        }
      },
      {
        id: "mrf-lb-primary",
        type: "lb",
        position: { x: 320, y: 100 },
        data: {
          label: "LB us-east-1",
          description: "Primary region ingress",
          config: { cpu: 2, ram: 4, cost: 45 }
        }
      },
      {
        id: "mrf-ec2-primary",
        type: "ec2",
        position: { x: 560, y: 100 },
        data: {
          label: "App us-east-1",
          description: "Primary region compute",
          config: { cpu: 4, ram: 16, cost: 140 }
        }
      },
      {
        id: "mrf-lb-secondary",
        type: "lb",
        position: { x: 320, y: 340 },
        data: {
          label: "LB eu-west-1",
          description: "Standby region ingress",
          config: { cpu: 2, ram: 4, cost: 45 }
        }
      },
      {
        id: "mrf-ec2-secondary",
        type: "ec2",
        position: { x: 560, y: 340 },
        data: {
          label: "App eu-west-1",
          description: "Standby region compute",
          config: { cpu: 4, ram: 16, cost: 140 }
        }
      },
      {
        id: "mrf-rds-primary",
        type: "rds",
        position: { x: 800, y: 220 },
        data: {
          label: "RDS Primary",
          description: "Primary database with cross-region replica",
          config: { cpu: 4, ram: 16, cost: 180 }
        }
      },
      {
        id: "mrf-monitor",
        type: "monitor",
        position: { x: 800, y: 420 },
        data: {
          label: "Health Monitor",
          description: "Region health checks driving failover",
          config: { cpu: 1, ram: 2, cost: 25 }
        }
      }
    ],
    // Nodes are pre-placed but NOT connected — the learner wires the topology.
    edges: []
  },
  successCriteria: {
    requiredNodeTypes: ["cloudfront", "lb", "ec2", "rds", "monitor"],
    minimumConnectionCoverage: 0.8,
    minimumUptime: 97
  },
  objectiveRules: {
    "wire-global-entry": [
      { metric: "hasCloudFront", op: "eq", value: true },
      { metric: "connectionCoverage", op: "gte", value: 0.8 }
    ],
    "dual-region-compute": [
      { metric: "ec2Count", op: "gte", value: 2 },
      { metric: "uptime", op: "gte", value: 97 }
    ],
    "monitored-failover": [
      { metric: "hasMonitor", op: "eq", value: true },
      { metric: "hasRds", op: "eq", value: true }
    ]
  },
  feedback: {
    "wire-global-entry":
      "With a single global entry point, failover becomes a routing decision instead of a client-side change — users never learn a region died.",
    "dual-region-compute":
      "Two regions of compute is what turns an outage into a latency blip. The standby region earns its cost the first time it takes traffic.",
    "monitored-failover":
      "Failover without health checks is a manual pager duty exercise. The monitor is what makes the architecture self-healing."
  },
  briefing: {
    situation:
      "Your payment platform runs entirely in us-east-1. Last quarter the region went dark for 49 minutes and every checkout on the platform failed with it — the postmortem's only action item is region-level redundancy.",
    role: "You are the staff engineer who owns the reliability roadmap.",
    constraint:
      "Finance approved an active-passive design only: one standby region, kept warm, promoted on failure. Recovery must be automatic, not a runbook.",
    question:
      "How do you wire a global entry point, two regional stacks, replicated data, and health monitoring so a whole-region failure reroutes traffic automatically?"
  },
  activation: {
    prior_knowledge:
      "You should already know the three-tier pattern (LB, compute, database) and that Multi-AZ protects against data-center failure inside one region — but not against the region itself failing.",
    mental_model:
      "Think of two airports served by one airline desk: the desk (global edge) sells the same ticket either way and reroutes every passenger the moment one airport closes. Passengers never call the airports directly.",
    misconception_warning:
      "Common mistake: pointing clients at a regional load balancer and treating DNS changes as failover. Cached DNS keeps sending users to the dead region for minutes or hours — the rerouting decision must live at the global edge."
  },
  integration: {
    summary:
      "You built an active-passive multi-region architecture: global entry point, duplicated regional stacks, replicated data, and health monitoring that drives automatic failover.",
    real_world:
      "This is the pattern behind AWS Route 53 failover routing and CloudFront origin failover; Stripe and Slack publish variants of it in their reliability write-ups.",
    tradeoff:
      "You roughly doubled infrastructure cost for a standby that is idle almost all of the time. In exchange, a regional outage becomes minutes of degraded latency instead of a headline.",
    next_step:
      "Active-passive still wastes the standby's capacity. The next step is active-active with conflict-aware data replication — the hard part is the database, not the routing.",
    connects_to: ["high-availability", "configure-cdn-parameters"]
  }
};
