import type { ScenarioCard } from "../../types";

export const redesignedNetworkingScenarios: ScenarioCard[] = [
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
    briefing: {
      situation: "Your ops team received 47 alerts during a routine AWS maintenance event. One AZ saw increased latency and your load balancer kept routing traffic to the degraded zone because the health checks weren't wired correctly.",
      role: "You're the network engineer rebuilding the multi-AZ routing configuration before the next maintenance window.",
      constraint: "Budget: under $1200/month. Must maintain 98%+ uptime.",
      question: "How do you wire both AZ compute nodes behind the load balancer with a monitor so AZ health is visible and routing is automatic?"
    },
    activation: {
      prior_knowledge: "You should know: a load balancer's health check polls each target on a configurable interval. If a target fails checks, the LB stops routing to it automatically. The monitor node provides an external view of cross-zone health.",
      mental_model: "AZs are like two generators in a data center — they share the same inputs but have separate outputs. The load balancer is the automatic transfer switch that reroutes power from the failed generator without manual intervention.",
      misconception_warning: "Common mistake: thinking your app is multi-AZ because your VPC spans multiple AZs. A VPC can span AZs, but your EC2 instances are single-AZ by default. Multi-AZ resilience requires explicitly placing compute in each AZ."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: AZ-1 EC2 is healthy and wired to the load balancer. AZ-2 EC2 starts degraded (low CPU configuration) and isn't wired to the LB. No monitor tracks cross-zone health differences.",
      caption: "Fix AZ-2's config, wire both zones through the load balancer, and connect the AZ monitor to give ops visibility into per-zone health."
    },
    integration: {
      summary: "You just built a multi-AZ routing setup where the load balancer routes across two availability zones, and a monitor provides real-time visibility into per-zone health. When one AZ degrades, the LB's health checks automatically shift traffic to the healthy zone.",
      real_world: "AWS designs all managed services (RDS, ElastiCache, ELB) to be multi-AZ by default. The 2011 AWS US-East outage demonstrated what happens without multi-AZ — a single EBS storage event took down all single-AZ deployments in an entire region.",
      tradeoff: "Multi-AZ routing requires at least 2 healthy nodes to maintain availability. During a failover, the surviving AZ handles 100% of traffic — you need to ensure it's sized to handle the full load, not just half.",
      next_step: "Multi-AZ handles single-AZ failure. For global distribution or sub-50ms latency to users on other continents, the next step is a CDN edge layer that serves cached content from edge locations near your users.",
      connects_to: ["cdn-edge", "high-availability"]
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
    briefing: {
      situation: "Your product analytics show 68% of users are in Europe and Asia, but your origin server is in us-east-1. P99 latency from Frankfurt is 890ms. Users are abandoning checkout before the page fully loads.",
      role: "You're the infrastructure engineer adding a CDN layer to reduce latency for global users without moving the origin server.",
      constraint: "Budget: under $800/month. Latency must drop under 120ms for edge-cached content.",
      question: "How do you wire CloudFront in front of both your static S3 assets and your EC2 API server as separate origin paths?"
    },
    activation: {
      prior_knowledge: "You should know: a CDN caches content at 'edge locations' — data centers near end users. CloudFront has 450+ edge locations globally. A cache hit means the edge responds without contacting the origin.",
      mental_model: "Think of it like a library with branches. Your origin (S3/EC2) is the main library downtown. CloudFront edge locations are neighborhood branches. When a book is popular, branches keep copies — users get it in minutes instead of an hour.",
      misconception_warning: "Common mistake: assuming CDN caches all content. CloudFront only caches what you configure it to cache — responses with appropriate Cache-Control headers. Dynamic API responses with unique query parameters or auth headers typically bypass the cache and still hit the origin."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: all requests go directly to the EC2 origin in us-east-1. Static assets (JS, CSS, images) are served from S3 but without a CDN in front — every global user downloads from the same US-East bucket.",
      caption: "Place CloudFront in front of both S3 (static assets) and EC2 (dynamic API). S3 becomes a static origin; EC2 becomes a dynamic origin."
    },
    integration: {
      summary: "You just wired a CDN edge layer that serves static content from S3 and dynamic content from EC2, both through CloudFront's global edge network. Static assets are aggressively cached at the edge; dynamic API responses can be cached by endpoint with appropriate TTLs.",
      real_world: "Netflix serves 100% of its video content through CDN. GitHub uses Fastly CDN to serve all git objects globally. AWS CloudFront is the native option — it integrates with S3, API Gateway, and EC2 origins out of the box.",
      tradeoff: "CDN caching introduces stale data risk. If you update an S3 file, users may see the old version until the cache TTL expires (minutes to hours). Cache invalidation is available but costs per-path.",
      next_step: "Now that users are served from the edge, you need visibility into what's happening at the origin — which requests are cache misses, what's the origin latency, and how are the EC2 app servers performing. That's the observability stack.",
      connects_to: ["observability-stack", "multi-az-routing"]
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
  }
];
