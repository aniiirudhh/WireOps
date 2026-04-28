import type { ScenarioCard } from "../types";

export const redesignedScenarios: ScenarioCard[] = [
  {
    id: "basic-3tier",
    title: "3-Tier Web Architecture",
    description: "Build the classic three-tier pattern: load balancer in front, EC2 compute in the middle, RDS database at the back. Tune cost vs latency using EC2 sizing.",
    xpReward: 180,
    difficulty: "beginner",
    prerequisites: ["static-site-s3"],
    category: "cloud",
    objectives: [
      { id: "wire-path", label: "Wire VPC → LB → EC2 → RDS as a connected path" },
      { id: "cost-uptime", label: "Keep total cost under $900 while maintaining uptime above 96%" }
    ],
    hints: [
      "Start from the VPC boundary and connect outward.",
      "EC2 sizing directly affects throughput and reliability."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.75,
      minimumUptime: 96,
      maximumTotalCost: 900,
      maximumLatency: 160
    },
    objectiveResolver: (ctx) => ({
      "wire-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75,
      "cost-uptime": ctx.totalCost <= 900 && ctx.uptime >= 96
    }),
    feedback: {
      "wire-path": "A continuous connection path ensures each request passes through all tiers before reaching the database.",
      "cost-uptime": "Staying under budget while keeping uptime high proves your architecture is efficient, not just powerful."
    },
    scene: {
      nodes: [
        { id: "t3-vpc", type: "vpc", position: { x: 60, y: 200 }, data: { label: "VPC", description: "Network boundary", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "t3-lb", type: "lb", position: { x: 280, y: 200 }, data: { label: "Load Balancer", description: "Traffic distribution", config: { cpu: 2, ram: 4, cost: 65 } } },
        { id: "t3-ec2", type: "ec2", position: { x: 500, y: 160 }, data: { label: "App Server", description: "Application compute", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "t3-rds", type: "rds", position: { x: 500, y: 300 }, data: { label: "Database", description: "Relational datastore", config: { cpu: 4, ram: 24, cost: 240 } } }
      ],
      edges: []
    }
  },
  {
    id: "high-availability",
    title: "High Availability (Redesigned)",
    description: "A two-AZ deployment where one EC2 starts degraded. Identify the unhealthy node, fix its config, and confirm 99%+ uptime across both zones.",
    xpReward: 240,
    difficulty: "intermediate",
    prerequisites: ["auto-scaling-tradeoffs"],
    category: "cloud",
    objectives: [
      { id: "ha-both-connected", label: "Connect both EC2 instances behind the load balancer" },
      { id: "ha-ec2-fixed", label: "Fix the degraded EC2 instance to restore reliability >= 90%" }
    ],
    hints: [
      "The EC2 in AZ-B starts with low CPU — increase it to fix reliability.",
      "Both compute nodes must connect to the shared RDS."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 1800,
      maximumLatency: 140
    },
    objectiveResolver: (ctx) => ({
      "ha-both-connected": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 2 && ctx.connectionCoverage >= 0.85,
      "ha-ec2-fixed": ctx.uptime >= 99
    }),
    feedback: {
      "ha-both-connected": "Both compute nodes must be registered with the load balancer or traffic cannot be distributed across availability zones.",
      "ha-ec2-fixed": "A degraded standby node means failover to it will fail, negating the entire high-availability design."
    },
    scene: {
      nodes: [
        { id: "ha-vpc", type: "vpc", position: { x: 60, y: 220 }, data: { label: "VPC", description: "Multi-AZ network boundary", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "ha-lb", type: "lb", position: { x: 280, y: 220 }, data: { label: "Global LB", description: "Multi-AZ traffic balancer", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "ha-ec2-a", type: "ec2", position: { x: 500, y: 120 }, data: { label: "EC2 AZ-A", description: "Primary compute zone A", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "ha-ec2-b", type: "ec2", position: { x: 500, y: 300 }, data: { label: "EC2 AZ-B", description: "Standby compute — degraded", config: { cpu: 1, ram: 2, cost: 20 } } },
        { id: "ha-rds", type: "rds", position: { x: 720, y: 220 }, data: { label: "RDS Multi-AZ", description: "Highly available database", config: { cpu: 8, ram: 32, cost: 480 } } }
      ],
      edges: [
        { id: "ha1", source: "ha-vpc", target: "ha-lb", animated: true },
        { id: "ha2", source: "ha-lb", target: "ha-ec2-a", animated: true }
      ]
    }
  },
  {
    id: "serverless-api",
    title: "Serverless API",
    description: "Build a fully serverless API: API Gateway routes to Lambda, which reads and writes S3. No EC2 or VPC required. Tune Lambda memory to balance cost vs latency.",
    xpReward: 200,
    difficulty: "beginner",
    prerequisites: ["basic-3tier"],
    category: "cloud",
    objectives: [
      { id: "serverless-path", label: "Connect API Gateway → Lambda → S3 as a serverless flow" },
      { id: "serverless-cost", label: "Keep monthly cost under $200" }
    ],
    hints: [
      "API Gateway is the sole entry point — connect it to Lambda.",
      "Lambda memory (RAM config) controls cold start latency."
    ],
    successCriteria: {
      requiredNodeTypes: ["apigateway", "lambda", "s3"],
      minimumConnectionCoverage: 0.66,
      maximumTotalCost: 200,
      maximumLatency: 150
    },
    objectiveResolver: (ctx) => ({
      "serverless-path": ctx.hasApiGateway && ctx.hasLambda && ctx.hasS3 && ctx.connectionCoverage >= 0.66,
      "serverless-cost": ctx.totalCost <= 200
    }),
    feedback: {
      "serverless-path": "Without the full chain connected, requests either can't reach the function or the function has nowhere to persist data.",
      "serverless-cost": "Serverless architectures are only cost-effective when you size the managed services correctly for the workload."
    },
    scene: {
      nodes: [
        { id: "sapi-gw", type: "apigateway", position: { x: 80, y: 200 }, data: { label: "API Gateway", description: "Managed API entry point", config: { cpu: 4, ram: 8, cost: 70 } } },
        { id: "sapi-fn", type: "lambda", position: { x: 340, y: 200 }, data: { label: "Handler Lambda", description: "Business logic function", config: { cpu: 2, ram: 4, cost: 30 } } },
        { id: "sapi-s3", type: "s3", position: { x: 600, y: 200 }, data: { label: "Object Store", description: "Persistent data storage", config: { cpu: 2, ram: 8, cost: 50 } } }
      ],
      edges: []
    }
  },
  {
    id: "caching-layer",
    title: "Redis Caching Layer",
    description: "Add a Redis cache between application compute and the database to reduce RDS load. Tune Redis memory to maximize hit rate vs cost trade-off.",
    xpReward: 220,
    difficulty: "intermediate",
    prerequisites: ["basic-3tier"],
    category: "cloud",
    objectives: [
      { id: "full-path", label: "Wire VPC → LB → EC2 → Redis → RDS as a full path" },
      { id: "hit-rate", label: "Achieve Redis hit rate above 60% (RAM config × 3)" }
    ],
    hints: [
      "Redis intercepts reads before they reach RDS.",
      "Redis RAM config directly drives the hit rate percentage."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "redis", "rds"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 95,
      maximumTotalCost: 700,
      maximumLatency: 150
    },
    objectiveResolver: (ctx) => ({
      "full-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "hit-rate": ctx.hasRedis && ctx.uptime >= 95
    }),
    feedback: {
      "full-path": "Redis must sit on the data path between compute and the database or reads will bypass the cache entirely.",
      "hit-rate": "A cache below 60% hit rate means most requests still hit the database, reducing the benefit of adding Redis."
    },
    scene: {
      nodes: [
        { id: "cl-vpc", type: "vpc", position: { x: 60, y: 200 }, data: { label: "VPC", description: "Network boundary", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "cl-lb", type: "lb", position: { x: 260, y: 200 }, data: { label: "Load Balancer", description: "Distributes traffic", config: { cpu: 2, ram: 4, cost: 65 } } },
        { id: "cl-ec2", type: "ec2", position: { x: 460, y: 200 }, data: { label: "App Server", description: "Application tier", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "cl-redis", type: "redis", position: { x: 660, y: 140 }, data: { label: "Redis Cache", description: "In-memory caching layer", config: { cpu: 2, ram: 8, cost: 100 } } },
        { id: "cl-rds", type: "rds", position: { x: 660, y: 280 }, data: { label: "RDS Database", description: "Primary datastore", config: { cpu: 4, ram: 16, cost: 200 } } }
      ],
      edges: []
    }
  },
  {
    id: "blue-green-deploy",
    title: "Blue-Green Deployment",
    description: "Build a blue-green deployment: two EC2 environments behind one load balancer. Use the LB algorithm to control which environment is active.",
    xpReward: 240,
    difficulty: "intermediate",
    category: "cicd",
    objectives: [
      { id: "both-envs", label: "Connect LB to both blue and green EC2 instances" },
      { id: "monitor-attached", label: "Attach a monitor node for traffic switch validation" }
    ],
    hints: [
      "Blue and green are separate EC2 nodes behind one LB.",
      "The LB algorithm chip determines the active environment."
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1500,
      maximumLatency: 140
    },
    objectiveResolver: (ctx) => ({
      "both-envs": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 2 && ctx.connectionCoverage >= 0.8,
      "monitor-attached": ctx.hasMonitor && ctx.uptime >= 98
    }),
    feedback: {
      "both-envs": "Both environments must be behind the LB so you can switch traffic without a DNS change or downtime.",
      "monitor-attached": "A monitor captures live metrics during the switch, enabling instant rollback if the green environment degrades."
    },
    scene: {
      nodes: [
        { id: "bg-lb", type: "lb", position: { x: 160, y: 200 }, data: { label: "Load Balancer", description: "Controls blue/green routing", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "bg-blue", type: "ec2", position: { x: 400, y: 100 }, data: { label: "Blue EC2", description: "Stable production environment", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "bg-green", type: "ec2", position: { x: 400, y: 300 }, data: { label: "Green EC2", description: "New release candidate", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "bg-rds", type: "rds", position: { x: 640, y: 200 }, data: { label: "Shared RDS", description: "Both environments share this DB", config: { cpu: 4, ram: 24, cost: 240 } } },
        { id: "bg-mon", type: "monitor", position: { x: 400, y: 480 }, data: { label: "Switch Monitor", description: "Validates cutover health", config: { cpu: 2, ram: 4, cost: 40 } } }
      ],
      edges: [
        { id: "bge1", source: "bg-lb", target: "bg-blue", animated: true }
      ]
    }
  },
  {
    id: "canary-release",
    title: "Canary Release",
    description: "Route a small percentage of traffic through a canary EC2 that starts degraded. Diagnose, fix the canary, and ensure the release is safe.",
    xpReward: 260,
    difficulty: "intermediate",
    category: "cicd",
    objectives: [
      { id: "canary-path", label: "Connect both stable and canary EC2 through the load balancer" },
      { id: "canary-healthy", label: "Fix the canary EC2 config so reliability reaches 90%+" }
    ],
    hints: [
      "The canary starts with degraded CPU — raise it to fix reliability.",
      "Monitor must be on the canary path for rollback readiness."
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 99,
      maximumTotalCost: 1200,
      maximumLatency: 130
    },
    objectiveResolver: (ctx) => ({
      "canary-path": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 2 && ctx.connectionCoverage >= 0.8,
      "canary-healthy": ctx.uptime >= 99 && ctx.hasMonitor
    }),
    feedback: {
      "canary-path": "Both stable and canary traffic must flow through the same LB so a single health check can compare them.",
      "canary-healthy": "Releasing an unhealthy canary defeats the purpose — the canary must pass health checks before receiving more traffic."
    },
    scene: {
      nodes: [
        { id: "cr-lb", type: "lb", position: { x: 160, y: 200 }, data: { label: "Load Balancer", description: "Canary traffic splitting", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "cr-stable", type: "ec2", position: { x: 400, y: 100 }, data: { label: "Stable EC2", description: "Proven production workload", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "cr-canary", type: "ec2", position: { x: 400, y: 300 }, data: { label: "Canary EC2", description: "New version — degraded", config: { cpu: 1, ram: 2, cost: 20 } } },
        { id: "cr-mon", type: "monitor", position: { x: 640, y: 200 }, data: { label: "Canary Monitor", description: "Tracks canary health metrics", config: { cpu: 2, ram: 4, cost: 40 } } }
      ],
      edges: [
        { id: "cre1", source: "cr-lb", target: "cr-stable", animated: true }
      ]
    }
  },
  {
    id: "gitops-pipeline",
    title: "GitOps Pipeline",
    description: "Model a GitOps workflow with staging and production EC2 tiers. Decide whether staging shares RDS with production or gets its own isolated database.",
    xpReward: 260,
    difficulty: "intermediate",
    category: "cicd",
    objectives: [
      { id: "all-tiers", label: "Wire all three EC2 tiers through the load balancer" },
      { id: "rds-connected", label: "Connect at least one EC2 to the shared RDS (staging isolation is optional)" }
    ],
    hints: [
      "GitOps relies on declarative state — connect all tiers.",
      "Shared RDS is cheaper; isolated is safer for schema migrations."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.75,
      minimumUptime: 98,
      maximumTotalCost: 1300,
      maximumLatency: 140
    },
    objectiveResolver: (ctx) => ({
      "all-tiers": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 3 && ctx.connectionCoverage >= 0.75,
      "rds-connected": ctx.hasRds && ctx.connectionCoverage >= 0.75
    }),
    feedback: {
      "all-tiers": "GitOps deploys declaratively to all environments, so every tier must be wired up or the pipeline has a gap.",
      "rds-connected": "At least one environment must validate against the real database to catch schema or query regressions before production."
    },
    scene: {
      nodes: [
        { id: "gp-vpc", type: "vpc", position: { x: 60, y: 200 }, data: { label: "VPC", description: "Deployment network boundary", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "gp-lb", type: "lb", position: { x: 260, y: 200 }, data: { label: "GitOps LB", description: "Routes to all three environments", config: { cpu: 4, ram: 8, cost: 100 } } },
        { id: "gp-dev", type: "ec2", position: { x: 460, y: 80 }, data: { label: "Dev EC2", description: "Development environment", config: { cpu: 2, ram: 4, cost: 60 } } },
        { id: "gp-staging", type: "ec2", position: { x: 460, y: 210 }, data: { label: "Staging EC2", description: "Pre-production validation", config: { cpu: 2, ram: 8, cost: 90 } } },
        { id: "gp-prod", type: "ec2", position: { x: 460, y: 340 }, data: { label: "Prod EC2", description: "Live production workload", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "gp-rds", type: "rds", position: { x: 700, y: 200 }, data: { label: "Shared RDS", description: "Shared database (or isolate staging)", config: { cpu: 4, ram: 24, cost: 240 } } }
      ],
      edges: []
    }
  },
  {
    id: "zero-trust",
    title: "Zero Trust Architecture",
    description: "Build a fully verified path where every hop is authenticated. All five node types required. The hardest constraint: latency < 125ms AND cost < $2200.",
    xpReward: 300,
    difficulty: "advanced",
    category: "security",
    objectives: [
      { id: "all-five", label: "Place and connect all five required node types (vpc, lb, ec2, rds, monitor)" },
      { id: "latency-cost", label: "Stay under 125ms latency and $2200 total cost at 99%+ uptime" }
    ],
    hints: [
      "Zero trust requires every hop to be verified — all node types must be present.",
      "Tune configs carefully to meet both latency and cost simultaneously."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.9,
      minimumUptime: 99,
      maximumTotalCost: 2200,
      maximumLatency: 125
    },
    objectiveResolver: (ctx) => ({
      "all-five": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.9,
      "latency-cost": ctx.uptime >= 99 && ctx.hasMonitor && ctx.totalCost <= 2200
    }),
    feedback: {
      "all-five": "Zero trust requires every network boundary to be explicitly verified — missing any node type leaves an unverified hop.",
      "latency-cost": "Authenticating every hop adds latency overhead, so staying under 125ms proves your verification layer is lightweight enough for production."
    },
    scene: {
      nodes: [
        { id: "zt-vpc", type: "vpc", position: { x: 60, y: 200 }, data: { label: "Zero-Trust VPC", description: "Identity-verified boundary", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "zt-lb", type: "lb", position: { x: 260, y: 200 }, data: { label: "mTLS Gateway", description: "Certificate-authenticated ingress", config: { cpu: 4, ram: 8, cost: 160 } } },
        { id: "zt-ec2", type: "ec2", position: { x: 460, y: 140 }, data: { label: "Verified Compute", description: "Identity-attested workload", config: { cpu: 8, ram: 32, cost: 420 } } },
        { id: "zt-rds", type: "rds", position: { x: 460, y: 300 }, data: { label: "Encrypted DB", description: "TDE-encrypted datastore", config: { cpu: 8, ram: 32, cost: 480 } } },
        { id: "zt-mon", type: "monitor", position: { x: 680, y: 200 }, data: { label: "Trust Monitor", description: "Continuously validates all policies", config: { cpu: 2, ram: 4, cost: 40 } } }
      ],
      edges: []
    }
  },
  {
    id: "secrets-vault",
    title: "Secrets Vault",
    description: "Secure a compute cluster with a dedicated secrets management node. Size the vault EC2 correctly — too small and throughput drops; too large and costs exceed budget.",
    xpReward: 280,
    difficulty: "advanced",
    category: "security",
    objectives: [
      { id: "vault-path", label: "Wire the vault EC2 between the load balancer and both app servers" },
      { id: "budget", label: "Keep total cost under $2000 while maintaining 98%+ uptime" }
    ],
    hints: [
      "The vault EC2 CPU controls key-signing throughput.",
      "Both app EC2 instances must connect through the vault for secret distribution."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 2000,
      maximumLatency: 145
    },
    objectiveResolver: (ctx) => ({
      "vault-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "budget": ctx.totalCost <= 2000 && ctx.uptime >= 98
    }),
    feedback: {
      "vault-path": "All application servers must retrieve secrets through the vault to enforce a single access-control point for credentials.",
      "budget": "Secrets management is overhead — if the vault makes your architecture too expensive, the security investment isn't viable."
    },
    scene: {
      nodes: [
        { id: "sv-vpc", type: "vpc", position: { x: 60, y: 220 }, data: { label: "Secure VPC", description: "Encrypted network boundary", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "sv-lb", type: "lb", position: { x: 260, y: 220 }, data: { label: "Load Balancer", description: "Ingress traffic handler", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "sv-vault", type: "ec2", position: { x: 460, y: 220 }, data: { label: "Vault EC2", description: "Secrets management node", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "sv-app1", type: "ec2", position: { x: 680, y: 120 }, data: { label: "App EC2 A", description: "Application server alpha", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "sv-app2", type: "ec2", position: { x: 680, y: 340 }, data: { label: "App EC2 B", description: "Application server beta", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "sv-rds", type: "rds", position: { x: 900, y: 220 }, data: { label: "Encrypted RDS", description: "Database with key-managed encryption", config: { cpu: 4, ram: 24, cost: 240 } } },
        { id: "sv-mon", type: "monitor", position: { x: 460, y: 400 }, data: { label: "Audit Monitor", description: "Tracks all secret access events", config: { cpu: 2, ram: 4, cost: 40 } } }
      ],
      edges: []
    }
  },
  {
    id: "multi-az-routing",
    title: "Multi-AZ Routing (Redesigned)",
    description: "Distribute traffic across two availability zones. One EC2 starts degraded — detect it via the monitor and restore its config to bring the zone back online.",
    xpReward: 240,
    difficulty: "intermediate",
    category: "networking",
    objectives: [
      { id: "net-med-path", label: "Connect both AZ EC2 instances through the load balancer with a monitor" },
      { id: "net-med-uptime", label: "Restore the degraded AZ-2 EC2 to 90%+ reliability" }
    ],
    hints: [
      "AZ-2 EC2 starts with minimal CPU — increase it.",
      "The monitor must be connected to see cross-zone health signals."
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1200
    },
    objectiveResolver: (ctx) => ({
      "net-med-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "net-med-uptime": ctx.uptime >= 98
    }),
    feedback: {
      "net-med-path": "Both zones must be connected through the load balancer or the system is single-AZ in practice, not multi-AZ.",
      "net-med-uptime": "A degraded zone node means the AZ is effectively unavailable, and 98% uptime depends on both zones being healthy."
    },
    scene: {
      nodes: [
        { id: "mar-vpc", type: "vpc", position: { x: 60, y: 220 }, data: { label: "VPC", description: "Multi-AZ network", config: { cpu: 2, ram: 8, cost: 40 } } },
        { id: "mar-lb", type: "lb", position: { x: 280, y: 220 }, data: { label: "Global LB", description: "Cross-AZ traffic router", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "mar-az1", type: "ec2", position: { x: 500, y: 120 }, data: { label: "EC2 AZ-1", description: "Primary availability zone", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "mar-az2", type: "ec2", position: { x: 500, y: 340 }, data: { label: "EC2 AZ-2", description: "Secondary zone — degraded", config: { cpu: 1, ram: 2, cost: 20 } } },
        { id: "mar-mon", type: "monitor", position: { x: 720, y: 220 }, data: { label: "AZ Monitor", description: "Tracks cross-zone health", config: { cpu: 2, ram: 4, cost: 40 } } }
      ],
      edges: [
        { id: "mare1", source: "mar-vpc", target: "mar-lb", animated: true },
        { id: "mare2", source: "mar-lb", target: "mar-az1", animated: true }
      ]
    }
  },
  {
    id: "cdn-edge",
    title: "CDN Edge Platform",
    description: "Accelerate a static site with CloudFront caching in front of an origin S3 bucket, backed by an EC2 API server. Tune edge PoPs to balance cost vs cache coverage.",
    xpReward: 220,
    difficulty: "intermediate",
    category: "networking",
    objectives: [
      { id: "cf-origins", label: "Wire CloudFront → S3 and CloudFront → EC2 as origin paths" },
      { id: "cost-limit", label: "Keep total cost under $800" }
    ],
    hints: [
      "CloudFront CPU config controls edge PoP count.",
      "Redis can optionally sit between EC2 and the origin for API caching."
    ],
    successCriteria: {
      requiredNodeTypes: ["cloudfront", "s3", "ec2"],
      minimumConnectionCoverage: 0.66,
      maximumTotalCost: 800,
      maximumLatency: 120
    },
    objectiveResolver: (ctx) => ({
      "cf-origins": ctx.hasCloudFront && ctx.hasS3 && ctx.connectionCoverage >= 0.66,
      "cost-limit": ctx.totalCost <= 800
    }),
    feedback: {
      "cf-origins": "CloudFront needs both origins wired to serve static assets from S3 and dynamic content from EC2 without double-routing.",
      "cost-limit": "CDN deployments are cost-effective only when edge caching reduces origin requests — an over-provisioned CloudFront erases the savings."
    },
    scene: {
      nodes: [
        { id: "ce-cf", type: "cloudfront", position: { x: 80, y: 200 }, data: { label: "CloudFront", description: "Global CDN distribution", config: { cpu: 4, ram: 8, cost: 80 } } },
        { id: "ce-s3", type: "s3", position: { x: 360, y: 120 }, data: { label: "Static Assets", description: "S3 origin for static files", config: { cpu: 2, ram: 8, cost: 50 } } },
        { id: "ce-ec2", type: "ec2", position: { x: 360, y: 300 }, data: { label: "API Server", description: "Dynamic content origin", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "ce-redis", type: "redis", position: { x: 620, y: 200 }, data: { label: "Edge Cache", description: "API response caching", config: { cpu: 2, ram: 8, cost: 100 } } }
      ],
      edges: []
    }
  },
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
  },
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
