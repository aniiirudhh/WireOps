import type { ScenarioCard } from "../../types";

export const redesignedPlatformScenarios: ScenarioCard[] = [
  {
    id: "observability-stack",
    title: "Observability Stack (Redesigned)",
    description: "Build a fully observed platform with a central metrics collector. Size the collector EC2 correctly — too small and metric resolution drops; too large and costs rise.",
    xpReward: 260,
    difficulty: "intermediate",
    category: "platform-engineering",
    objectives: [
      { id: "obs-full-wired", label: "Connect all five node types with the monitor at the end of both paths" },
      { id: "obs-cost-uptime", label: "Keep total cost under $2500 while maintaining 99%+ uptime" }
    ],
    hints: [
      "The monitor must receive data from both EC2 app servers.",
      "Collector sizing (EC2 CPU) directly affects metric resolution."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 99,
      maximumTotalCost: 2500,
      maximumLatency: 160
    },
    objectiveResolver: (ctx) => ({
      "obs-full-wired": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8 && ctx.hasMonitor,
      "obs-cost-uptime": ctx.totalCost <= 2500 && ctx.uptime >= 99
    }),
    feedback: {
      "obs-full-wired": "Observability is only complete when every node feeds telemetry to the collector — a gap in the pipeline creates a blind spot.",
      "obs-cost-uptime": "An observability stack that compromises uptime or blows the budget defeats its own purpose of keeping production healthy."
    },
    briefing: {
      situation: "A production incident last Thursday took 90 minutes to diagnose. The root cause was obvious in hindsight — one app server had been running hot for 3 days — but without centralized metrics, no one saw it until users complained.",
      role: "You're the platform engineer building the monitoring infrastructure before the next incident occurs.",
      constraint: "Budget: under $2500/month. Must maintain 99%+ uptime. Latency under 160ms.",
      question: "How do you wire a full observability stack where both app servers feed telemetry to a central collector, with all data persisted to RDS?"
    },
    activation: {
      prior_knowledge: "You should know the three pillars of observability: metrics (numeric measurements over time — CPU%, request rate), logs (timestamped event records), and traces (end-to-end request paths). This scenario focuses on the metrics pipeline.",
      mental_model: "Think of the metrics collector as a hospital's central monitoring station. Each patient (app server) has sensors that send data to the nursing station (collector). Without the station, nurses have to walk to each patient's room separately to check vitals.",
      misconception_warning: "Common mistake: thinking 'we have logs so we have observability.' Logs require you to know what to search for. Metrics let you detect anomalies you didn't anticipate. Both are necessary — neither alone is sufficient for production operations."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: two application servers and an RDS instance exist, but nothing is connected. There are no monitoring agents, no metrics pipeline, and no collector. Diagnosing problems requires SSHing into individual servers.",
      caption: "Wire both app servers to the metrics collector, connect the collector to RDS for time-series persistence, and route all traffic through the load balancer."
    },
    integration: {
      summary: "You just built a centralized observability stack where both application servers feed metrics to a central collector, all telemetry is persisted in RDS for historical querying, and the load balancer ensures the monitoring infrastructure is itself highly available.",
      real_world: "Netflix's observability platform processes 2 billion metrics per minute. The AWS Well-Architected Framework's Operational Excellence pillar specifically requires centralized monitoring as a prerequisite for operational readiness. Prometheus + Grafana and Datadog both implement this architecture.",
      tradeoff: "A centralized metrics collector is itself a critical dependency — if the collector goes down, you lose visibility precisely when you need it most. Production observability stacks run the collector in HA mode with at least 2 replicas.",
      next_step: "With metrics centralized, the next challenge is running multiple independent workloads on the same infrastructure efficiently — that's multi-tenancy, where you host multiple customers with shared resources and per-tenant visibility.",
      connects_to: ["multi-tenant", "cdn-edge"]
    },
    scene: {
      nodes: [
        { id: "obs-vpc", type: "vpc", position: { x: 60, y: 220 }, data: { label: "VPC", description: "Observability network boundary", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "obs-lb", type: "lb", position: { x: 260, y: 220 }, data: { label: "Load Balancer", description: "Traffic distributor", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "obs-app1", type: "ec2", position: { x: 460, y: 120 }, data: { label: "App Server A", description: "Instrumented application", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "obs-app2", type: "ec2", position: { x: 460, y: 340 }, data: { label: "App Server B", description: "Instrumented application", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "obs-rds", type: "rds", position: { x: 680, y: 220 }, data: { label: "Metrics Store", description: "Time-series data persistence", config: { cpu: 4, ram: 24, cost: 240 } } },
        { id: "obs-mon", type: "monitor", position: { x: 900, y: 220 }, data: { label: "Metrics Collector", description: "Central observability node", config: { cpu: 4, ram: 16, cost: 180 } } }
      ],
      edges: []
    }
  },
  {
    id: "multi-tenant",
    title: "Multi-Tenant Platform",
    description: "Host two tenant workloads on shared infrastructure. Keep costs under $2600 while ensuring 99%+ uptime for both tenants simultaneously.",
    xpReward: 280,
    difficulty: "advanced",
    category: "platform-engineering",
    objectives: [
      { id: "both-tenants", label: "Connect both tenant EC2 instances through the load balancer to the shared RDS" },
      { id: "cost-uptime", label: "Keep total cost under $2600 while maintaining 99%+ uptime" }
    ],
    hints: [
      "Both tenants share the same RDS — ensure its config is strong enough.",
      "Monitor must sit on the critical path to track per-tenant health."
    ],
    successCriteria: {
      requiredNodeTypes: ["lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 99,
      maximumTotalCost: 2600,
      maximumLatency: 140
    },
    objectiveResolver: (ctx) => ({
      "both-tenants": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 2 && ctx.connectionCoverage >= 0.8,
      "cost-uptime": ctx.totalCost <= 2600 && ctx.uptime >= 99
    }),
    feedback: {
      "both-tenants": "All tenants must route through the shared LB and RDS or you lose the cost advantage of multi-tenancy.",
      "cost-uptime": "Multi-tenant infrastructure must maintain 99% uptime for all tenants simultaneously, making cost management critical to sustainability."
    },
    briefing: {
      situation: "Your SaaS startup is signing its first enterprise customers. Each customer insists on data isolation, but provisioning separate EC2 and RDS per tenant would cost $800/month per customer — you'd be underwater before reaching 10 customers.",
      role: "You're the platform engineer designing a shared-infrastructure multi-tenant architecture that keeps tenant data isolated without separate hardware.",
      constraint: "Budget: under $2600/month for all tenants combined. Must maintain 99%+ uptime. Latency under 140ms.",
      question: "How do you wire both tenant EC2 instances through a shared load balancer to a shared RDS while keeping per-tenant visibility via the monitor?"
    },
    activation: {
      prior_knowledge: "You should know: multi-tenancy means multiple customers share the same infrastructure. Isolation can be at the application level (row-level security in the DB) or infrastructure level (separate resources per tenant). This scenario covers the shared infrastructure pattern.",
      mental_model: "Think of it like an apartment building vs. separate houses. Separate EC2/RDS per tenant is separate houses — expensive, fully isolated. Multi-tenant on shared infrastructure is an apartment building — shared structure, separate units, one building manager (LB).",
      misconception_warning: "Common mistake: assuming you need separate databases for tenant isolation. Row-level security in PostgreSQL or MySQL can enforce tenant isolation at the query level — a tenant can only see rows where tenant_id matches their ID. This is cheaper and often sufficient."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: tenant A and tenant B each have an EC2 instance but nothing is connected. No load balancer routes between them, no RDS is shared, and no monitor tracks per-tenant health. Both tenants are effectively isolated silos with no shared infrastructure.",
      caption: "Wire both tenant EC2s through the multi-tenant LB, connect to the shared RDS, and attach the tenant monitor for per-tenant health visibility."
    },
    integration: {
      summary: "You just built a shared-infrastructure multi-tenant platform: a single load balancer routes requests to tenant-specific EC2 instances, all tenants share one RDS with row-level security for isolation, and the monitor tracks per-tenant health metrics separately.",
      real_world: "Salesforce, Slack, and Zendesk all use multi-tenant architectures. Salesforce's multi-tenant core serves 150,000 customers from shared infrastructure. The key is at-rest isolation (encryption + row-level security) combined with runtime isolation (separate compute where needed).",
      tradeoff: "Shared RDS creates 'noisy neighbor' risk — one tenant with a heavy query pattern can degrade performance for others. Mitigation: per-tenant connection pools, query timeouts, and read replicas for reporting workloads.",
      next_step: "Multi-tenant infrastructure demands careful logging of which tenant did what. The next step is enriching your observability stack with tenant context in every trace and metric — so you can isolate incidents by tenant without searching through mixed logs.",
      connects_to: ["observability-stack", "ml-training-pipeline"]
    },
    scene: {
      nodes: [
        { id: "mt-lb", type: "lb", position: { x: 160, y: 220 }, data: { label: "Multi-Tenant LB", description: "Routes requests by tenant", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "mt-t1", type: "ec2", position: { x: 400, y: 100 }, data: { label: "Tenant A EC2", description: "Isolated compute for tenant A", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "mt-t2", type: "ec2", position: { x: 400, y: 340 }, data: { label: "Tenant B EC2", description: "Isolated compute for tenant B", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "mt-rds", type: "rds", position: { x: 660, y: 220 }, data: { label: "Shared RDS", description: "Multi-tenant database", config: { cpu: 8, ram: 32, cost: 480 } } },
        { id: "mt-mon", type: "monitor", position: { x: 900, y: 220 }, data: { label: "Tenant Monitor", description: "Per-tenant health tracking", config: { cpu: 2, ram: 4, cost: 40 } } }
      ],
      edges: []
    }
  }
];
