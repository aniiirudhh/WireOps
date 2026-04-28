import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const cloudBeginnerScenarios: ScenarioCard[] = [
  {
    id: "basic-deployment",
    title: "Basic Deployment",
    description: "Single VPC + LB + EC2 + RDS baseline setup.",
    xpReward: 120,
    category: "cloud",
    objectives: [
      { id: "connect-core-services", label: "Connect LB, EC2, and RDS in the core path." }
    ],
    hints: [
      { id: "basic-deployment-hint-1", text: "Start from the network edge and wire inward — traffic flows VPC → LB → EC2 → RDS." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.75,
      minimumUptime: 96,
      maximumTotalCost: 900,
      maximumLatency: 160
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "connect-core-services": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "It's your first week as a platform engineer. The company API runs directly on a single server with no load balancer and no separate database host. The CTO wants a proper baseline architecture before you go on-call Friday.",
      role: "You're the platform engineer setting up the company's first structured AWS deployment.",
      constraint: "Budget: under $900/month. Must keep latency under 160ms and uptime above 96%.",
      question: "How do you wire the four foundational components into a working, traffic-ready path?"
    },
    activation: {
      prior_knowledge: "You should know: what a VPC is (your private network boundary), what a load balancer does (distributes incoming requests), and what EC2 and RDS are (compute and managed database).",
      mental_model: "Think of this like a restaurant: the VPC is the building, the load balancer is the front-of-house that seats customers, EC2 is the kitchen, and RDS is the pantry the kitchen pulls from.",
      misconception_warning: "Common mistake: connecting EC2 directly to the internet without going through the LB. The LB is the only public entry point — EC2 should never be internet-facing."
    },
    demonstration: {
      type: 'before_state',
      content: "Current state: a single EC2 instance with no load balancer and RDS on the same host. Any restart takes the whole app down.",
      caption: "The goal is to separate each concern into its own node and wire a clean left-to-right traffic path."
    },
    integration: {
      summary: "You just wired the foundational 4-tier AWS architecture: network boundary → ingress → compute → data. This is the baseline every more complex architecture builds on.",
      real_world: "Every production AWS deployment starts here. The AWS Well-Architected Framework calls this the minimum viable architecture for a web application.",
      tradeoff: "One EC2 instance is still a single point of failure for compute. You've separated concerns, but you haven't added redundancy yet — that's the High Availability scenario.",
      next_step: "Now add a second EC2 in a different Availability Zone and wire both behind the load balancer — that's High Availability.",
      connects_to: ["high-availability-canvas"]
    },
    scene: {
      nodes: [
        {
          id: "basic-vpc",
          type: "vpc",
          position: { x: 80, y: 190 },
          data: { label: "VPC", description: "Base network", config: { cpu: 2, ram: 8, cost: 40 } }
        },
        {
          id: "basic-lb",
          type: "lb",
          position: { x: 310, y: 190 },
          data: { label: "Load Balancer", description: "Ingress and routing", config: { cpu: 2, ram: 4, cost: 65 } }
        },
        {
          id: "basic-ec2",
          type: "ec2",
          position: { x: 550, y: 120 },
          data: { label: "EC2 App", description: "Main service host", config: { cpu: 4, ram: 16, cost: 200 } }
        },
        {
          id: "basic-rds",
          type: "rds",
          position: { x: 550, y: 280 },
          data: { label: "RDS", description: "Operational datastore", config: { cpu: 4, ram: 24, cost: 260 } }
        }
      ],
      edges: [
        { id: "b1", source: "basic-vpc", target: "basic-lb", animated: true },
        { id: "b2", source: "basic-lb", target: "basic-ec2", animated: true },
        { id: "b3", source: "basic-ec2", target: "basic-rds", animated: true }
      ]
    }
  },
  {
    id: "static-site-s3",
    title: "Static Site on AWS",
    description: "Host a static website on S3 backed by CloudFront for edge caching and Route 53 for DNS. The simplest production-grade AWS architecture.",
    xpReward: 160,
    difficulty: "beginner",
    category: "cloud",
    modality: "canvas",
    objectives: [
      { id: "cf-origin", label: "Connect S3 as the origin for CloudFront" },
      { id: "dns-routing", label: "Wire Route 53 DNS to the CloudFront distribution" }
    ],
    hints: [
      { id: "static-site-s3-hint-1", text: "S3 is the origin — CloudFront pulls files from it and caches them at edge locations globally. Wire S3 → CloudFront, not CloudFront → S3." },
      { id: "static-site-s3-hint-2", text: "Route 53 maps your domain to CloudFront, not directly to S3. Traffic flows: DNS → CloudFront → S3." }
    ],
    successCriteria: {
      requiredNodeTypes: ["s3", "cloudfront", "lb"],
      minimumConnectionCoverage: 0.9,
      maximumTotalCost: 200
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cf-origin": ctx.hasS3 && ctx.hasCloudFront && ctx.connectionCoverage >= 0.8,
      "dns-routing": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.9
    })) as ObjectiveResolverFn,
    feedback: {
      "cf-origin": "CloudFront sits in front of S3 to serve files from edge locations worldwide — reducing S3 read costs and improving latency for global users.",
      "dns-routing": "Route 53 routes your domain to CloudFront, not S3 directly. This means HTTPS termination, DDoS protection, and caching all happen at the edge before any request touches your origin."
    },
    briefing: {
      situation: "Your team just shipped a marketing site as a React SPA. It's currently hosted on a single EC2 instance in us-east-1. Users in Europe and Asia are complaining about 3–4 second load times. The site has zero dynamic content.",
      role: "You're the DevOps engineer responsible for moving this to a proper static hosting setup.",
      constraint: "Budget: under $200/month. The solution must serve HTTPS globally with sub-500ms load times.",
      question: "How do you wire S3, CloudFront, and DNS so the site loads fast everywhere without a single running server?"
    },
    activation: {
      prior_knowledge: "You should know: what S3 is (object storage), that CloudFront is AWS's CDN (content delivery network), and that DNS maps domain names to IP addresses.",
      mental_model: "Think of S3 as your warehouse and CloudFront as regional distribution centers. Instead of every customer driving to the warehouse, CloudFront keeps copies nearby. Route 53 is the directory that tells customers which distribution center to go to.",
      misconception_warning: "Common mistake: pointing Route 53 directly at S3. If you skip CloudFront, you lose HTTPS on custom domains, edge caching, and DDoS protection — and S3 charges per request instead of per GB transferred."
    },
    demonstration: {
      type: 'before_state',
      content: "Current setup: a t3.small EC2 running nginx to serve static files. Every request hits us-east-1 regardless of where the user is. The server costs $35/month and adds latency for every non-US user.",
      caption: "The static site never changes between deploys — there's no reason for a server to be in this path at all."
    },
    integration: {
      summary: "You just built the canonical AWS static site pattern: S3 as origin, CloudFront as global CDN, Route 53 for DNS. This eliminates servers entirely for static content.",
      real_world: "This is how most frontend teams deploy SPAs today. Vercel and Netlify are abstractions over exactly this stack. AWS Amplify automates it for you.",
      tradeoff: "CloudFront adds ~$0.0085/GB transfer cost but eliminates EC2 costs entirely and reduces latency for global users by 60–80%. For any static site with global traffic, this is always the right call.",
      next_step: "If you add a backend API, you'll put API Gateway in front of Lambda behind the same CloudFront distribution — the Serverless API Architecture scenario.",
      connects_to: ["serverless-api-architecture"]
    },
    scene: {
      nodes: [
        { id: "ss3-s3", type: "s3", position: { x: 600, y: 200 }, data: { label: "S3 Static Hosting", description: "Origin bucket with static website enabled", config: { cpu: 2, ram: 8, cost: 5 } } },
        { id: "ss3-cf", type: "cloudfront", position: { x: 360, y: 200 }, data: { label: "CloudFront Distribution", description: "Global CDN — caches content at edge locations", config: { cpu: 4, ram: 8, cost: 30 } } },
        { id: "ss3-r53", type: "lb", position: { x: 100, y: 200 }, data: { label: "Route 53 DNS", description: "Maps your domain to the CloudFront distribution", config: { cpu: 2, ram: 4, cost: 5 } } }
      ],
      edges: []
    }
  },
  {
    id: "serverless-api-architecture",
    title: "Serverless API Architecture",
    description: "Build a fully serverless API using an API gateway routing to Lambda functions backed by S3 — no EC2 or VPC required.",
    xpReward: 220,
    category: "cloud",
    objectives: [
      { id: "saa-gateway-wired", label: "Connect API Gateway to both Lambda functions" },
      { id: "saa-s3-wired", label: "Route Lambda output to S3 data store" }
    ],
    hints: [
      { id: "serverless-api-architecture-hint-1", text: "API Gateway is the sole entry point — it routes each path or method to the appropriate Lambda. Wire it to both." },
      { id: "serverless-api-architecture-hint-2", text: "In a serverless architecture, S3 replaces RDS for non-relational data. Lambdas write output to S3 — not to each other." }
    ],
    successCriteria: {
      requiredNodeTypes: ["apigateway", "lambda", "s3"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 96,
      maximumTotalCost: 400,
      maximumLatency: 180
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "saa-gateway-wired": ctx.hasApiGateway && ctx.hasLambda && ctx.connectionCoverage >= 0.75,
      "saa-s3-wired": ctx.hasS3 && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "You're building the backend for a new startup. The team has no ops experience and zero appetite for managing servers. The API handles authentication and data processing — traffic is unpredictable, anywhere from 0 to 10,000 RPM.",
      role: "You're the backend engineer designing a serverless architecture that scales to zero and costs nothing when idle.",
      constraint: "Budget: under $400/month at scale. No EC2 or VPC — must be fully managed. Cold starts under 1 second.",
      question: "How do you wire API Gateway, Lambda functions, and S3 so the API handles both auth and data without any servers?"
    },
    activation: {
      prior_knowledge: "You should know: what an API Gateway is (managed HTTP entry point), what Lambda is (function-as-a-service — runs code on demand, no server to manage), and that S3 can store structured data as JSON objects.",
      mental_model: "Think of Lambda as a vending machine: it sits idle until someone presses a button (an API call), does one thing quickly, and goes back to sleep. API Gateway is the button panel. S3 is the storage room behind the machines.",
      misconception_warning: "Common mistake: wiring Lambdas to each other directly. In a serverless architecture, coordination happens through a shared data store (S3, DynamoDB) or an event bus — not direct Lambda-to-Lambda calls, which create tight coupling and hard-to-trace failures."
    },
    demonstration: {
      type: 'worked_example',
      content: "A request comes in: POST /auth → API Gateway routes it to Auth Lambda → Lambda validates credentials and writes a session token to S3 → returns 200. Separately: GET /data → API Gateway routes to Data Lambda → Lambda reads from S3 → returns results.",
      caption: "Each Lambda handles exactly one concern. API Gateway is the only component that knows about both."
    },
    integration: {
      summary: "You just built a fully serverless API: API Gateway routes requests to specialized Lambda functions, which persist state to S3. No servers, no VPCs, no idle cost.",
      real_world: "This pattern powers most AWS-native startups. Vercel Functions, Netlify Functions, and AWS SAM all use this pattern. At low traffic, it's 10–100x cheaper than EC2.",
      tradeoff: "Lambda cold starts (100ms–1s) can surprise users. For APIs requiring consistent <50ms latency, you need Provisioned Concurrency ($$$) or a persistent compute tier. Serverless is not always the answer — it's the answer for unpredictable or low-frequency workloads.",
      next_step: "When your data model needs relational queries (joins, transactions), replace S3 with RDS and add a VPC — that's the Caching Tier Architecture scenario.",
      connects_to: ["caching-tier-architecture"]
    },
    scene: {
      nodes: [
        {
          id: "saa-apigw",
          type: "apigateway",
          position: { x: 80, y: 200 },
          data: { label: "API Gateway", description: "Managed entry point for serverless API", config: { cpu: 4, ram: 8, cost: 70 } }
        },
        {
          id: "saa-lambda-auth",
          type: "lambda",
          position: { x: 340, y: 120 },
          data: { label: "Auth Lambda", description: "Handles authentication and token validation", config: { cpu: 2, ram: 4, cost: 30 } }
        },
        {
          id: "saa-lambda-data",
          type: "lambda",
          position: { x: 340, y: 280 },
          data: { label: "Data Lambda", description: "Processes and transforms data requests", config: { cpu: 2, ram: 4, cost: 30 } }
        },
        {
          id: "saa-s3",
          type: "s3",
          position: { x: 600, y: 200 },
          data: { label: "Data Store", description: "S3 bucket storing processed output", config: { cpu: 2, ram: 8, cost: 50 } }
        }
      ],
      edges: [
        { id: "saa1", source: "saa-apigw", target: "saa-lambda-auth", animated: true },
        { id: "saa2", source: "saa-apigw", target: "saa-lambda-data", animated: true },
        { id: "saa3", source: "saa-lambda-auth", target: "saa-s3", animated: true },
        { id: "saa4", source: "saa-lambda-data", target: "saa-s3", animated: true }
      ]
    }
  },
  {
    id: "caching-tier-architecture",
    title: "Caching Tier Architecture",
    description: "Insert a Redis caching layer between your application tier and database to reduce RDS load and improve response times.",
    xpReward: 240,
    category: "cloud",
    objectives: [
      { id: "cta-full-path", label: "Wire the full path: VPC → LB → EC2 → Redis → RDS" },
      { id: "cta-redis-position", label: "Ensure Redis sits between compute and the database" }
    ],
    hints: [
      { id: "caching-tier-architecture-hint-1", text: "Redis intercepts reads before they hit RDS — wire EC2 → Redis → RDS, not EC2 → RDS directly." },
      { id: "caching-tier-architecture-hint-2", text: "On a cache miss, the app reads from RDS and writes the result back to Redis. The connection must flow in both directions conceptually, but your wiring shows the request path." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "redis", "rds"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 97,
      maximumTotalCost: 700,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cta-full-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.78,
      "cta-redis-position": ctx.hasRedis && ctx.hasRds && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your product dashboard loads user stats on every page view. RDS CPU is running at 85% because every request fires a 200ms aggregation query. The database is becoming a bottleneck and costs are rising. You have a Redis instance available but it's not in the architecture yet.",
      role: "You're the platform engineer tasked with reducing RDS load by 70% without changing application logic.",
      constraint: "Budget: under $700/month. Latency must drop below 140ms. Uptime must remain above 97%.",
      question: "Where does Redis fit in the request path to intercept reads before they hit RDS?"
    },
    activation: {
      prior_knowledge: "You should know: what Redis is (in-memory key-value store, sub-millisecond reads), how a cache hit/miss works, and that RDS is a disk-backed relational database (slower than memory by ~100x).",
      mental_model: "Think of Redis as a sticky note on your desk. When you need a piece of information, you check the sticky note first (milliseconds). Only if it's not there do you go dig through the filing cabinet (RDS). After digging, you write it on a new sticky note.",
      misconception_warning: "Common mistake: putting Redis after RDS in the path (EC2 → RDS → Redis). Redis must intercept the request BEFORE it reaches RDS — the whole point is to avoid the database query on cache hits."
    },
    demonstration: {
      type: 'before_state',
      content: "Current path: VPC → LB → EC2 → RDS. Every dashboard page load triggers a full aggregation query. With 500 concurrent users, RDS handles 500 identical queries for the same data.",
      caption: "Redis goes between EC2 and RDS. Cache hit: return in <1ms. Cache miss: hit RDS, store result, return — RDS only does unique work."
    },
    integration: {
      summary: "You just inserted a caching tier that shields RDS from repeated identical reads. This is the most common performance optimization in production web applications.",
      real_world: "Twitter caches timelines in Redis. GitHub caches repository metadata. Every high-traffic web app runs this pattern. AWS ElastiCache (managed Redis) is one of the most common services in production AWS architectures.",
      tradeoff: "Redis adds complexity: cache invalidation (when does the cache go stale?), cache warm-up (what happens after a Redis restart?), and memory sizing. The tradeoff is almost always worth it for read-heavy data that changes infrequently.",
      next_step: "Now that you've optimized a single-region stack, try the High Availability scenario to make it survive an AZ failure.",
      connects_to: ["high-availability-canvas"]
    },
    scene: {
      nodes: [
        {
          id: "cta-vpc",
          type: "vpc",
          position: { x: 60, y: 200 },
          data: { label: "VPC", description: "Application network boundary", config: { cpu: 2, ram: 8, cost: 40 } }
        },
        {
          id: "cta-lb",
          type: "lb",
          position: { x: 260, y: 200 },
          data: { label: "Load Balancer", description: "Distributes incoming requests", config: { cpu: 2, ram: 4, cost: 65 } }
        },
        {
          id: "cta-ec2",
          type: "ec2",
          position: { x: 460, y: 200 },
          data: { label: "App Server", description: "Application tier checking cache first", config: { cpu: 4, ram: 16, cost: 180 } }
        },
        {
          id: "cta-redis",
          type: "redis",
          position: { x: 660, y: 120 },
          data: { label: "Redis Cache", description: "In-memory cache layer before RDS", config: { cpu: 4, ram: 16, cost: 80 } }
        },
        {
          id: "cta-rds",
          type: "rds",
          position: { x: 860, y: 200 },
          data: { label: "RDS", description: "Primary relational database", config: { cpu: 4, ram: 24, cost: 240 } }
        }
      ],
      edges: [
        { id: "cta1", source: "cta-vpc", target: "cta-lb", animated: true },
        { id: "cta2", source: "cta-lb", target: "cta-ec2", animated: true },
        { id: "cta3", source: "cta-ec2", target: "cta-redis", animated: true },
        { id: "cta4", source: "cta-redis", target: "cta-rds", animated: true }
      ]
    }
  },
  {
    id: "api-first-microservices",
    title: "API-First Microservices",
    description: "Design an API gateway routing to three independent Lambda microservices sharing an RDS backend with monitoring.",
    xpReward: 260,
    category: "cloud",
    objectives: [
      { id: "afm-gateway-wired", label: "Connect API Gateway to all three Lambda functions" },
      { id: "afm-db-wired", label: "Wire all Lambdas to the shared RDS database" },
      { id: "afm-monitor-wired", label: "Attach monitor to observe the platform" }
    ],
    hints: [
      { id: "api-first-microservices-hint-1", text: "API Gateway is the single ingress — each Lambda is an independent microservice handling one domain. Wire all three from the gateway." },
      { id: "api-first-microservices-hint-2", text: "All three Lambdas share the same RDS for state persistence — each service reads/writes its own tables, but it's one database cluster." }
    ],
    successCriteria: {
      requiredNodeTypes: ["apigateway", "lambda", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 98,
      maximumTotalCost: 700,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "afm-gateway-wired": ctx.hasApiGateway && ctx.hasLambda && ctx.connectionCoverage >= 0.72,
      "afm-db-wired": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "afm-monitor-wired": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your company's monolith handles users, orders, and notifications in a single codebase. Every deploy requires a full regression test even for a one-line change in notifications. The team wants to decompose into independently deployable services before the next major release.",
      role: "You're the platform engineer designing the first cut of a microservices API on serverless infrastructure.",
      constraint: "Budget: under $700/month. Services must be independently deployable. Uptime above 98%. Latency under 130ms.",
      question: "How do you wire API Gateway, three Lambda microservices, a shared database, and monitoring so each service is independent but the platform is observable?"
    },
    activation: {
      prior_knowledge: "You should know: the difference between a monolith and microservices, how API Gateway routes by path or method, and that Lambda functions can share a database by connecting with separate credentials.",
      mental_model: "Think of the API Gateway as a hotel reception desk. Each Lambda is a different department (housekeeping, room service, concierge). Guests (requests) ask reception, who directs them to the right department. The departments share the hotel's back-office systems (RDS) but operate independently.",
      misconception_warning: "Common mistake: wiring Lambdas to each other directly (Users Lambda → Orders Lambda). Microservices should only communicate through the shared data store or an event bus — direct calls create hidden dependencies that defeat the purpose of decomposition."
    },
    demonstration: {
      type: 'worked_example',
      content: "A user places an order: POST /orders → API Gateway → Orders Lambda → RDS (writes order). Orders Lambda publishes to a queue → Notify Lambda reads it → RDS (writes notification record). All three services are deployed independently.",
      caption: "API Gateway is the only component that knows about all three services. The monitor watches them all."
    },
    integration: {
      summary: "You built a serverless microservices platform: a single API Gateway routing to domain-specific Lambda functions, with shared persistence and unified observability.",
      real_world: "Netflix decomposed from a monolith into ~700 microservices over 5 years. Amazon's entire retail platform runs as microservices communicating through APIs and events. This pattern is the foundation of modern cloud-native architecture.",
      tradeoff: "Microservices trade deployment simplicity for operational complexity. You now have 3 things to deploy, monitor, and debug instead of 1. The payoff: teams can deploy independently, failures are isolated, and each service can scale separately.",
      next_step: "Once your services grow, a shared database becomes a bottleneck. The next step is giving each service its own database — that's database-per-service, covered in the advanced scenarios.",
      connects_to: ["vpc-architecture"]
    },
    scene: {
      nodes: [
        {
          id: "afm-apigw",
          type: "apigateway",
          position: { x: 80, y: 230 },
          data: { label: "API Gateway", description: "Central ingress for all microservices", config: { cpu: 4, ram: 8, cost: 90 } }
        },
        {
          id: "afm-lambda-users",
          type: "lambda",
          position: { x: 340, y: 100 },
          data: { label: "Users Service", description: "Handles user management requests", config: { cpu: 2, ram: 4, cost: 35 } }
        },
        {
          id: "afm-lambda-orders",
          type: "lambda",
          position: { x: 340, y: 230 },
          data: { label: "Orders Service", description: "Processes order lifecycle events", config: { cpu: 2, ram: 4, cost: 35 } }
        },
        {
          id: "afm-lambda-notify",
          type: "lambda",
          position: { x: 340, y: 360 },
          data: { label: "Notify Service", description: "Sends notifications and alerts", config: { cpu: 2, ram: 4, cost: 25 } }
        },
        {
          id: "afm-rds",
          type: "rds",
          position: { x: 620, y: 230 },
          data: { label: "Shared DB", description: "Shared relational store for all services", config: { cpu: 4, ram: 24, cost: 280 } }
        },
        {
          id: "afm-monitor",
          type: "monitor",
          position: { x: 620, y: 420 },
          data: { label: "Platform Monitor", description: "Observability for all microservices", config: { cpu: 2, ram: 8, cost: 90 } }
        }
      ],
      edges: [
        { id: "afm1", source: "afm-apigw", target: "afm-lambda-users", animated: true },
        { id: "afm2", source: "afm-apigw", target: "afm-lambda-orders", animated: true },
        { id: "afm3", source: "afm-apigw", target: "afm-lambda-notify", animated: true },
        { id: "afm4", source: "afm-lambda-users", target: "afm-rds", animated: true },
        { id: "afm5", source: "afm-lambda-orders", target: "afm-rds", animated: true },
        { id: "afm6", source: "afm-lambda-notify", target: "afm-rds", animated: true },
        { id: "afm7", source: "afm-lambda-orders", target: "afm-monitor", animated: true }
      ]
    }
  }
];
