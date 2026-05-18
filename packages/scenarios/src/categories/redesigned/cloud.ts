import type { ScenarioCard } from "../../types";

export const redesignedCloudScenarios: ScenarioCard[] = [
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
    briefing: {
      situation: "Your e-commerce startup's single EC2 instance handled the holiday rush until it didn't — 14 minutes of downtime during peak traffic because the app and database were on the same host.",
      role: "You're the founding engineer tasked with rebuilding the platform before the next sale event.",
      constraint: "Budget: under $900/month. Must keep latency under 160ms and uptime above 96%.",
      question: "How do you wire the four foundational components into a proper, separated architecture?"
    },
    activation: {
      prior_knowledge: "You should know: a VPC is your private network boundary on AWS, a load balancer distributes incoming traffic, EC2 is managed compute, and RDS is a managed relational database — each runs independently.",
      mental_model: "Think of it like a restaurant: the VPC is the building, the load balancer is the host who seats customers, EC2 is the kitchen preparing orders, and RDS is the walk-in pantry the kitchen pulls from.",
      misconception_warning: "Common mistake: connecting EC2 directly to the internet without going through the LB. The load balancer is the only public-facing entry point — exposing EC2 directly bypasses health checks and attack surface control."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: one EC2 instance running both the application and a local database. Any restart or crash takes the entire service down, and there is no way to scale compute independently of data.",
      caption: "The goal is to separate each concern into its own node and wire a clean left-to-right traffic path: VPC → LB → EC2 → RDS."
    },
    integration: {
      summary: "You just wired the foundational 4-tier AWS architecture: network boundary → ingress → compute → data. This is the minimum viable architecture for any production web application on AWS.",
      real_world: "Every AWS production deployment starts with this pattern. The AWS Well-Architected Framework's Reliability pillar lists separation of concerns as a baseline requirement.",
      tradeoff: "Separating compute from data adds a network hop — roughly 1–3ms. That's the cost of being able to scale EC2 horizontally without touching the database.",
      next_step: "One EC2 is still a single point of failure. The next step is adding a second instance in a different Availability Zone — that's what the High Availability scenario builds.",
      connects_to: ["high-availability", "serverless-api"]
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
    briefing: {
      situation: "Your API is deployed in a single AZ. At 2am, AWS us-east-1a had a partial power event and your service went down for 40 minutes — even though you were within the AWS SLA.",
      role: "You're the on-call engineer redesigning for multi-AZ resilience before the post-mortem action items are due.",
      constraint: "Budget: under $1800/month. Must maintain 99%+ uptime. Latency must stay under 140ms.",
      question: "How do you configure a two-AZ deployment where a single AZ failure causes zero downtime?"
    },
    activation: {
      prior_knowledge: "You should know: Availability Zones are physically separate data centers within a region, each with independent power and networking. A load balancer can distribute traffic across multiple AZs.",
      mental_model: "AZs are like separate buildings in the same city — they share a network backbone but have independent power and cooling. If one building loses power, the other keeps running.",
      misconception_warning: "Common mistake: thinking Multi-AZ RDS gives you read scaling. It doesn't — Multi-AZ RDS is a synchronous standby replica for failover only. For read scaling, you need Read Replicas separately."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: one EC2 in AZ-A is fully healthy. The EC2 in AZ-B starts with degraded configuration (low CPU). The load balancer only has AZ-A wired — AZ-B provides no redundancy yet.",
      caption: "Fix the AZ-B EC2 config and wire both instances behind the load balancer to enable true failover."
    },
    integration: {
      summary: "You just built a Multi-AZ deployment that survives a full AZ failure with automatic failover. The load balancer detects the unhealthy AZ via health checks and routes all traffic to the surviving zone — no manual intervention required.",
      real_world: "Every AWS Well-Architected review flags single-AZ deployments as a Reliability risk. Netflix, Stripe, and Airbnb all require Multi-AZ as a baseline for any production service.",
      tradeoff: "Multi-AZ roughly doubles compute cost (two EC2s instead of one). For dev/staging that's waste. For production, it's the cheapest form of 99.99% availability insurance.",
      next_step: "Now that you handle AZ failure automatically, the next challenge is scaling capacity dynamically when traffic spikes beyond what one instance can handle.",
      connects_to: ["caching-layer", "multi-az-routing"]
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
    briefing: {
      situation: "Your team is building an internal data API that handles 10 requests/day on most days, but spikes to 50,000/day during monthly reports. Provisioning EC2 for the spike wastes 98% of your budget on idle compute.",
      role: "You're the backend engineer choosing the right architecture before the first sprint starts.",
      constraint: "Budget: under $200/month. Latency must stay under 150ms.",
      question: "How do you wire a fully serverless API path that scales to zero and costs nothing when idle?"
    },
    activation: {
      prior_knowledge: "You should know: API Gateway is a managed HTTP layer that handles routing and auth, Lambda runs code on-demand without provisioning servers, and S3 stores objects persistently.",
      mental_model: "Think of it like a food truck vs. a restaurant. EC2 is a restaurant — fixed overhead whether customers come or not. Lambda is a food truck — it only costs money when it's actively serving orders.",
      misconception_warning: "Common mistake: assuming serverless is always cheaper than EC2. At high sustained throughput (millions of requests/hour), Lambda per-invocation costs exceed an equivalent EC2 instance. Serverless shines for bursty or low-sustained workloads."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: an EC2 instance running an Express API 24/7, consuming ~$180/month in compute even when idle overnight and on weekends. The instance is underutilized 90% of the time.",
      caption: "Replace the always-on EC2 with API Gateway → Lambda → S3. You pay only for actual invocations."
    },
    integration: {
      summary: "You just built a fully event-driven serverless API — API Gateway handles HTTP routing and auth, Lambda executes business logic on demand, and S3 provides durable storage without a database server.",
      real_world: "AWS Lambda powers over 1 million production applications. Slack, Coca-Cola, and iRobot use serverless for exactly this pattern: bursty APIs where sustained EC2 costs don't make sense.",
      tradeoff: "Lambda has cold start latency (~100–500ms on first invocation after idle). If your API requires consistent p99 latency regardless of traffic pattern, EC2 with a warm instance pool is more predictable.",
      next_step: "Serverless functions are stateless by design — they can't cache data between invocations. If your Lambda hits a database on every request, a caching layer reduces latency and database load significantly.",
      connects_to: ["caching-layer", "basic-3tier"]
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
    briefing: {
      situation: "Your RDS instance hit 87% CPU during a product launch. The database is fielding 800 identical queries per second for the same product catalog data that changes once a day.",
      role: "You're the backend engineer adding a caching layer before the next traffic spike without changing the application code.",
      constraint: "Budget: under $700/month. Must keep uptime above 95%. Latency under 150ms.",
      question: "How do you wire Redis between the application and database so repeated reads hit cache instead of RDS?"
    },
    activation: {
      prior_knowledge: "You should know: Redis is an in-memory key-value store — reads are 10–100x faster than database reads. A cache 'hit' means data was found in Redis; a 'miss' means it wasn't, and the request falls through to RDS.",
      mental_model: "Think of Redis as a notepad next to your desk. Instead of going to the filing cabinet (RDS) every time someone asks for the same info, you write the answer on the notepad and refer to it until it expires.",
      misconception_warning: "Common mistake: placing Redis after RDS in the data path. Redis must intercept reads before they reach the database. If the wiring is EC2 → RDS → Redis, every request still hits the database."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: the EC2 app server queries RDS directly on every request. During peak traffic, all 800 requests/second hit the same RDS queries simultaneously, exhausting the connection pool and CPU.",
      caption: "Insert Redis between EC2 and RDS. Repeated reads return from memory in <1ms; only cache misses reach the database."
    },
    integration: {
      summary: "You just added a caching layer that absorbs repeated reads before they reach RDS. Redis holds frequently-accessed data in memory, reducing database load proportional to the cache hit rate.",
      real_world: "Twitter, GitHub, and Stack Overflow all use Redis as their primary caching layer. GitHub's Redis cluster handles millions of requests per second, keeping RDS query rates manageable.",
      tradeoff: "Redis holds data in memory — it's not durable by default. A Redis restart loses cached data, causing a 'thundering herd' as all requests simultaneously fall through to RDS. Use Redis persistence (AOF/RDB) for mission-critical caches.",
      next_step: "Caching is per-node — if you add a second EC2, both need access to the same Redis cluster. The next step is making the cache itself highly available with Redis replication.",
      connects_to: ["high-availability", "serverless-api"]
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
  }
];
