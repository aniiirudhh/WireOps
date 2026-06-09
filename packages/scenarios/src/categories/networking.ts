import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

const cdnStaticSiteAcceleration: ScenarioCard = {
  id: "cdn-static-site-acceleration",
  title: "CDN Static Site Acceleration",
  description: "Route global traffic through CloudFront to split between an S3 static origin and an EC2 dynamic origin.",
  xpReward: 200,
  category: "networking",
  objectives: [
    { id: "cssa-origins-wired", label: "Connect CloudFront to both S3 and EC2 origins" }
  ],
  hints: [
    { id: "cdn-static-site-acceleration-hint-1", text: "CloudFront distributes load — some requests serve static assets from S3, others hit EC2." },
    { id: "cdn-static-site-acceleration-hint-2", text: "Both S3 and EC2 hang off the same CloudFront distribution." }
  ],
  successCriteria: {
    requiredNodeTypes: ["cloudfront", "s3", "ec2"],
    minimumConnectionCoverage: 0.75,
    minimumUptime: 97,
    maximumTotalCost: 400,
    maximumLatency: 60
  } as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "cssa-origins-wired": ctx.hasCloudFront && ctx.hasS3 && ctx.connectionCoverage >= 0.75
  })) as ObjectiveResolverFn,
  briefing: {
    situation: "Your marketing site loads in 6 seconds from Australia because every image ships from a single server in Virginia. Meanwhile that same server also renders the dynamic dashboard, so a traffic spike on the blog slows down paying customers.",
    role: "You're putting a CDN in front and splitting the origins: static assets from object storage, dynamic pages from compute.",
    constraint: "One CloudFront distribution, two origins. Static requests must never touch EC2; dynamic requests must never be cached stale.",
    question: "How do you split traffic by content type so each request is served by the cheapest thing that can serve it?"
  },
  activation: {
    prior_knowledge: "You know S3 stores files and EC2 runs apps. A CDN adds a globally distributed cache layer that picks an origin per request path.",
    mental_model: "A restaurant with a buffet and a kitchen: the CDN is the host directing guests — pre-made dishes (static assets) come straight from the buffet (S3), made-to-order meals (dynamic pages) go to the kitchen (EC2). Nobody queues at the kitchen for bread rolls.",
    misconception_warning: "Common mistake: pointing the CDN at one origin and calling it done. The win isn't just caching — it's that static traffic stops consuming compute entirely. Origin routing is the cost lever."
  },
  demonstration: {
    type: "reference_diagram",
    content: "Reference flow: CloudFront receives all traffic; path-based rules send /assets/* to the S3 origin and everything else to the EC2 origin. Both origins hang off one distribution; the edge decides per request.",
    caption: "One front door, two pantries — the edge picks per request."
  },
  integration: {
    summary: "You built origin-split CDN delivery: static from storage, dynamic from compute, both behind one edge.",
    real_world: "This is the standard CloudFront multi-origin setup behind almost every production website — and the first thing that makes a 6-second Australian page load become 400 ms.",
    tradeoff: "Caching introduces invalidation: deploys must bust stale assets (hashed filenames solve this). And path-based routing rules grow into a routing table you must maintain.",
    next_step: "Add caching to API responses, not just files, in Edge-Cached API Platform.",
    connects_to: ["edge-cached-api-platform"]
  },
  scene: {
    nodes: [
      {
        id: "cssa-cf",
        type: "cloudfront",
        position: { x: 80, y: 200 },
        data: {
          label: "CloudFront",
          description: "Global CDN distribution layer",
          config: { cpu: 6, ram: 12, cost: 120 }
        }
      },
      {
        id: "cssa-s3",
        type: "s3",
        position: { x: 360, y: 120 },
        data: {
          label: "Static Assets",
          description: "S3 origin for static content",
          config: { cpu: 2, ram: 4, cost: 30 }
        }
      },
      {
        id: "cssa-ec2",
        type: "ec2",
        position: { x: 360, y: 300 },
        data: {
          label: "Dynamic Origin",
          description: "EC2 serving dynamic API responses",
          config: { cpu: 4, ram: 16, cost: 180 }
        }
      }
    ],
    edges: [
      { id: "cssa1", source: "cssa-cf", target: "cssa-s3", animated: true },
      { id: "cssa2", source: "cssa-cf", target: "cssa-ec2", animated: true }
    ]
  }
};

const edgeCachedApiPlatform: ScenarioCard = {
  id: "edge-cached-api-platform",
  title: "Edge-Cached API Platform",
  description: "Build a full edge stack: CloudFront → API Gateway → Lambda with Redis caching in front of RDS.",
  xpReward: 300,
  category: "networking",
  objectives: [
    { id: "ecap-edge-path", label: "Wire CloudFront through API Gateway to Lambda" },
    { id: "ecap-cache-path", label: "Connect Lambda through Redis to RDS" },
    { id: "ecap-redis-position", label: "Ensure Redis sits between Lambda and RDS" }
  ],
  hints: [
    { id: "edge-cached-api-platform-hint-1", text: "CloudFront is the edge — all traffic enters here before reaching API Gateway." },
    { id: "edge-cached-api-platform-hint-2", text: "Lambda reads from Redis first; only on cache miss does it query RDS." }
  ],
  successCriteria: {
    requiredNodeTypes: ["cloudfront", "apigateway", "lambda", "redis", "rds"],
    minimumConnectionCoverage: 0.82,
    minimumUptime: 99,
    maximumTotalCost: 800,
    maximumLatency: 80
  } as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "ecap-edge-path": ctx.hasCloudFront && ctx.hasApiGateway && ctx.connectionCoverage >= 0.72,
    "ecap-cache-path": ctx.hasRedis && ctx.hasRds && ctx.connectionCoverage >= 0.78,
    "ecap-redis-position": ctx.hasLambda && ctx.hasRedis && ctx.connectionCoverage >= 0.82
  })) as ObjectiveResolverFn,
  briefing: {
    situation: "Your product API serves the same catalog data thousands of times a minute, and every request walks all the way to the database. The DB is at 85% CPU serving answers it already gave a second ago.",
    role: "You're layering caches into a serverless API so repeated questions stop costing database reads.",
    constraint: "Two cache layers in the right places: CDN in front of the API gateway for cacheable responses, Redis between Lambda and the database for hot data. Position is everything — a cache in the wrong spot caches nothing.",
    question: "At which two points in the request path does a cache actually intercept repeated work?"
  },
  activation: {
    prior_knowledge: "You know the serverless trio (API Gateway → Lambda → database) and that Redis is an in-memory store. This scenario is about *where* caches sit, not what they are.",
    mental_model: "Two checkpoints of memory: the CDN is the receptionist who answers fully repeated questions without ringing anyone; Redis is the assistant's sticky notes — when Lambda must run, it checks notes before opening the filing cabinet (RDS).",
    misconception_warning: "Common mistake: Redis bolted onto the side, not in the read path. A cache Lambda doesn't consult before the DB is a cache in name only — the edge must be CDN→gateway, and the data path must be Lambda→Redis→RDS."
  },
  demonstration: {
    type: "reference_diagram",
    content: "Reference flow: CloudFront caches whole API responses at the edge; misses pass to API Gateway and Lambda; Lambda checks Redis first and only falls through to RDS on a cache miss. Each layer absorbs repetition the layer behind it never sees.",
    caption: "Caches work in series: every layer shields the one behind it."
  },
  integration: {
    summary: "You positioned two cache layers so repeated reads die at the edge or in memory, not in the database.",
    real_world: "This is the standard high-read API architecture: CloudFront response caching plus ElastiCache-in-the-read-path. It's how APIs serve 10x traffic on the same database tier.",
    tradeoff: "Two caches mean two invalidation problems. Stale-at-the-edge and stale-in-Redis fail differently — TTL tuning is the eternal homework. Cache only what staleness can't hurt, or version your keys.",
    next_step: "See edge routing at global scale in Global CDN & Edge Routing.",
    connects_to: ["global-cdn-edge-routing"]
  },
  scene: {
    nodes: [
      {
        id: "ecap-cf",
        type: "cloudfront",
        position: { x: 60, y: 220 },
        data: {
          label: "CloudFront Edge",
          description: "Global edge layer with caching",
          config: { cpu: 6, ram: 12, cost: 130 }
        }
      },
      {
        id: "ecap-apigw",
        type: "apigateway",
        position: { x: 280, y: 220 },
        data: {
          label: "API Gateway",
          description: "Managed API entry point behind CDN",
          config: { cpu: 4, ram: 8, cost: 80 }
        }
      },
      {
        id: "ecap-lambda",
        type: "lambda",
        position: { x: 500, y: 220 },
        data: {
          label: "Handler Lambda",
          description: "Business logic processing requests",
          config: { cpu: 2, ram: 4, cost: 40 }
        }
      },
      {
        id: "ecap-redis",
        type: "redis",
        position: { x: 720, y: 140 },
        data: {
          label: "Response Cache",
          description: "Redis caching frequent query results",
          config: { cpu: 4, ram: 16, cost: 90 }
        }
      },
      {
        id: "ecap-rds",
        type: "rds",
        position: { x: 920, y: 220 },
        data: {
          label: "Primary DB",
          description: "Relational store for persistent data",
          config: { cpu: 4, ram: 24, cost: 260 }
        }
      }
    ],
    edges: [
      { id: "ecap1", source: "ecap-cf", target: "ecap-apigw", animated: true },
      { id: "ecap2", source: "ecap-apigw", target: "ecap-lambda", animated: true },
      { id: "ecap3", source: "ecap-lambda", target: "ecap-redis", animated: true },
      { id: "ecap4", source: "ecap-redis", target: "ecap-rds", animated: true }
    ]
  }
};

export const networkingScenarios: ScenarioCard[] = [
  {
    id: "vpc-subnet-routing",
    title: "VPC Subnet Routing",
    description: "Design a routable VPC with subnets, a load balancer, and compute connected end to end.",
    xpReward: 130,
    category: "networking",
    objectives: [
      { id: "net-core-path", label: "Wire VPC, load balancer, and compute into a routable path." }
    ],
    hints: [
      { id: "vpc-subnet-routing-hint-1", text: "Start from the VPC boundary and connect outward through the load balancer." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "lb"],
      minimumConnectionCoverage: 0.7,
      minimumUptime: 95,
      maximumTotalCost: 600
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "net-core-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.7
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A new project starts Monday and someone typed 'create VPC' in the console, accepted every default, and now nothing can reach anything. There's a network, technically. There are no routes through it.",
      role: "You're laying down the project's network foundation properly: a VPC where traffic actually has a path from the edge to compute.",
      constraint: "End-to-end routability is the bar: VPC boundary, load balancer entry point, and compute, connected so a request can actually traverse them.",
      question: "What turns an empty network container into a network that routes?"
    },
    activation: {
      prior_knowledge: "You may know VPC as 'the network thing' from the AWS console. This scenario makes the abstraction concrete: a VPC is only useful once subnets, routes, and an ingress path exist.",
      mental_model: "A new office building: the VPC is the building shell, subnets are the floors, routing is the elevators and corridors, and the load balancer is the reception desk. A building without corridors isn't offices — it's a sculpture.",
      misconception_warning: "Common mistake: assuming a created VPC is a working VPC. Creation gives you an address range and nothing else; every path a packet takes exists because someone wired it."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: traffic enters at the load balancer, which lives inside the VPC and forwards to compute on an internal subnet. Edge to LB to EC2 — the minimal routable chain every later architecture extends.",
      caption: "Routability is built, not assumed."
    },
    integration: {
      summary: "You built the minimal routable network: boundary, ingress, compute, with real paths between them.",
      real_world: "Every architecture in this app sits on top of this exact chain. In real AWS this is subnets, route tables, and an internet gateway — the things tutorials skip and incidents find.",
      tradeoff: "Defaults get you running fast but encode decisions (public subnets, broad CIDRs) you'll pay to change later. Deliberate layout costs an hour now and saves a migration later.",
      next_step: "Make services findable by name with DNS Service Discovery.",
      connects_to: ["dns-service-discovery"]
    },
    scene: {
      nodes: [
        {
          id: "net-easy-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "VPC",
            description: "Network boundary with subnet definitions",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "net-easy-lb",
          type: "lb",
          position: { x: 320, y: 200 },
          data: {
            label: "Subnet Router",
            description: "Routes traffic between subnets and compute",
            config: { cpu: 2, ram: 4, cost: 60 }
          }
        },
        {
          id: "net-easy-ec2",
          type: "ec2",
          position: { x: 570, y: 200 },
          data: {
            label: "App Server",
            description: "Compute node within the routed subnet",
            config: { cpu: 4, ram: 16, cost: 180 }
          }
        }
      ],
      edges: [
        { id: "ne-1", source: "net-easy-vpc", target: "net-easy-lb", animated: true },
        { id: "ne-2", source: "net-easy-lb", target: "net-easy-ec2", animated: true }
      ]
    }
  },
  {
    id: "multi-az-routing",
    title: "Multi-AZ Routing",
    description: "Route traffic across availability zones with a monitored load balancer for fault tolerance.",
    xpReward: 190,
    category: "networking",
    objectives: [
      { id: "net-med-path", label: "Distribute traffic across zones through a monitored balancer." },
      { id: "net-med-uptime", label: "Achieve 98%+ uptime via redundant routing." }
    ],
    hints: [
      { id: "multi-az-routing-hint-1", text: "Multiple compute nodes behind a balancer simulate zone redundancy." },
      { id: "multi-az-routing-hint-2", text: "Add a monitor to track cross-zone health." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1200
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "net-med-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "net-med-uptime": ctx.uptime >= 98
    })) as ObjectiveResolverFn,
    scene: {
      nodes: [
        {
          id: "net-med-vpc",
          type: "vpc",
          position: { x: 60, y: 210 },
          data: {
            label: "Multi-AZ VPC",
            description: "Network spanning multiple availability zones",
            config: { cpu: 4, ram: 16, cost: 80 }
          }
        },
        {
          id: "net-med-lb",
          type: "lb",
          position: { x: 300, y: 210 },
          data: {
            label: "Cross-Zone LB",
            description: "Distributes requests across AZ-resident compute",
            config: { cpu: 4, ram: 8, cost: 120 }
          }
        },
        {
          id: "net-med-ec2a",
          type: "ec2",
          position: { x: 560, y: 130 },
          data: {
            label: "EC2 AZ-1",
            description: "Primary availability zone compute",
            config: { cpu: 6, ram: 24, cost: 280 }
          }
        },
        {
          id: "net-med-ec2b",
          type: "ec2",
          position: { x: 560, y: 290 },
          data: {
            label: "EC2 AZ-2",
            description: "Secondary availability zone compute",
            config: { cpu: 6, ram: 24, cost: 280 }
          }
        },
        {
          id: "net-med-monitor",
          type: "monitor",
          position: { x: 820, y: 210 },
          data: {
            label: "Route Health Monitor",
            description: "Tracks cross-zone routing health and latency",
            config: { cpu: 2, ram: 8, cost: 75 },
            driftScore: 10,
            feedbackItems: 4,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "nm-1", source: "net-med-vpc", target: "net-med-lb", animated: true },
        { id: "nm-2", source: "net-med-lb", target: "net-med-ec2a", animated: true },
        { id: "nm-3", source: "net-med-lb", target: "net-med-ec2b", animated: true },
        { id: "nm-4", source: "net-med-ec2a", target: "net-med-monitor", animated: true }
      ]
    }
  },
  {
    id: "service-mesh-observability",
    title: "Service Mesh Observability",
    description: "Wire a full service mesh with network, ingress, compute, data, and monitoring for end-to-end observability.",
    xpReward: 250,
    category: "networking",
    objectives: [
      { id: "net-hard-mesh", label: "Build a fully observed service mesh with all required node types." },
      { id: "net-hard-latency", label: "Keep end-to-end latency under 130 ms." }
    ],
    hints: [
      { id: "service-mesh-observability-hint-1", text: "All five node types must be present and connected." },
      { id: "service-mesh-observability-hint-2", text: "Tune resource configs to stay within cost and latency budgets." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 2000,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "net-hard-mesh": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.85 && ctx.uptime >= 99,
      "net-hard-latency": ctx.hasMonitor && ctx.totalCost <= 2000
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Twelve microservices, one mystery: a checkout request fails somewhere between five services and nobody can say where. Logs are per-service islands. The last incident took six hours, four of which were 'finding which hop dropped it'.",
      role: "You're wiring the mesh that makes every service-to-service call observable.",
      constraint: "Full topology — network, ingress, compute, data, monitoring — at 99% uptime and under $2,000. Observability that costs more than the outages it prevents doesn't survive budget review.",
      question: "How do you make every hop in a request's journey visible without rebuilding every service?"
    },
    activation: {
      prior_knowledge: "You've built routable networks and monitored single paths. A mesh generalizes this: interception and telemetry on *every* connection, not just the front door.",
      mental_model: "Air traffic control for requests: every service-to-service flight files a plan and is tracked on radar (the mesh's sidecars feeding the monitor). When a flight disappears, you know the exact airspace — not just 'somewhere over the Atlantic'.",
      misconception_warning: "Common mistake: equating observability with collecting logs. Logs are per-service diaries; mesh observability is the *graph* — which hop, which latency, which error rate, correlated across the path."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: ingress feeds the meshed compute tier; every inter-service edge reports to the monitor; data-tier calls are part of the same traced graph. The monitor sees the topology you drew — that's the point.",
      caption: "The mesh turns 'somewhere between five services' into 'hop three, 400ms, 8% errors'."
    },
    integration: {
      summary: "You built end-to-end path observability across a full service topology within uptime and cost budgets.",
      real_world: "This is Istio/Linkerd with distributed tracing (Jaeger/Tempo) — the architecture behind every 'we cut MTTR from hours to minutes' story. The budget constraint is real too: mesh sidecars and telemetry storage are notorious line items.",
      tradeoff: "Meshes add a proxy hop to every call (latency tax) and a control plane to operate (complexity tax). Below ~10 services, the tax often exceeds the benefit — the mystery-hop problem is what justifies it.",
      next_step: "Networking canvas track complete — verify with the Networking Fundamentals quiz.",
      connects_to: ["networking-fundamentals-quiz"]
    },
    scene: {
      nodes: [
        {
          id: "net-hard-vpc",
          type: "vpc",
          position: { x: 60, y: 200 },
          data: {
            label: "Service Mesh Network",
            description: "Network plane for sidecar-proxied services",
            config: { cpu: 4, ram: 16, cost: 100 }
          }
        },
        {
          id: "net-hard-lb",
          type: "lb",
          position: { x: 280, y: 200 },
          data: {
            label: "Mesh Ingress",
            description: "Entry point distributing traffic to mesh services",
            config: { cpu: 4, ram: 8, cost: 130 }
          }
        },
        {
          id: "net-hard-ec2",
          type: "ec2",
          position: { x: 520, y: 130 },
          data: {
            label: "Service Nodes",
            description: "Compute running sidecar-proxied microservices",
            config: { cpu: 10, ram: 32, cost: 480 }
          }
        },
        {
          id: "net-hard-rds",
          type: "rds",
          position: { x: 520, y: 300 },
          data: {
            label: "Service Store",
            description: "Shared datastore for mesh services",
            config: { cpu: 6, ram: 32, cost: 420 }
          }
        },
        {
          id: "net-hard-monitor",
          type: "monitor",
          position: { x: 780, y: 200 },
          data: {
            label: "Observability Layer",
            description: "Traces, metrics, and logs across the mesh",
            config: { cpu: 4, ram: 12, cost: 110 },
            driftScore: 8,
            feedbackItems: 22,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "nh-1", source: "net-hard-vpc", target: "net-hard-lb", animated: true },
        { id: "nh-2", source: "net-hard-lb", target: "net-hard-ec2", animated: true },
        { id: "nh-3", source: "net-hard-ec2", target: "net-hard-rds", animated: true },
        { id: "nh-4", source: "net-hard-ec2", target: "net-hard-monitor", animated: true }
      ]
    }
  },
  {
    id: "dns-service-discovery",
    title: "DNS Service Discovery",
    description: "Wire a DNS resolver node as the gateway to internal services, enabling service-to-service discovery.",
    xpReward: 145,
    category: "networking",
    objectives: [
      { id: "dsd-discovery-path", label: "Build VPC → DNS → App → Registry chain" }
    ],
    hints: [
      { id: "dns-service-discovery-hint-1", text: "DNS resolver sits between VPC and application services." },
      { id: "dns-service-discovery-hint-2", text: "Service registry (RDS) stores discovered service endpoints." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "rds"],
      minimumConnectionCoverage: 0.70,
      minimumUptime: 95,
      maximumTotalCost: 750,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "dsd-discovery-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.70
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Service A calls Service B by hardcoded IP. Service B got replaced last night; its new instance has a new IP. Service A is now confidently sending requests to a machine that no longer exists, and three other services have B's old address in their configs too.",
      role: "You're introducing service discovery: services find each other by name, and the name always points at something alive.",
      constraint: "The DNS resolver is the gateway to internal services — every service-to-service lookup goes through it. No hardcoded addresses survive this migration.",
      question: "How do services keep finding each other when the things they're finding keep moving?"
    },
    activation: {
      prior_knowledge: "You know DNS turns names into addresses on the internet. Internal service discovery is the same trick pointed inward, with answers that update as instances come and go.",
      mental_model: "A company phone directory instead of memorized desk extensions: you dial 'Accounts Payable' (service name) and the switchboard (resolver) connects you to whoever currently sits at that desk. People change desks; the directory absorbs it.",
      misconception_warning: "Common mistake: thinking discovery is only for huge fleets. The hardcoded-IP failure above needs exactly two services to happen — discovery is about *change*, not scale."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: services query the DNS resolver node by name; the resolver returns the current address of a healthy instance; the caller connects. The resolver is the single source of 'where is everything right now'.",
      caption: "Names are stable; addresses are not. Route through the names."
    },
    integration: {
      summary: "You replaced brittle address coupling with name-based discovery through a resolver gateway.",
      real_world: "This is Route 53 private hosted zones, Consul, or Kubernetes' built-in service DNS — the reason `payments.internal` keeps working through every redeploy, autoscale, and instance failure.",
      tradeoff: "The resolver becomes critical-path infrastructure: DNS down means *everything* looks down. Real systems cache aggressively and run resolvers redundantly — and DNS TTLs become an operational tuning knob.",
      next_step: "Push routing to the global edge with Global CDN & Edge Routing.",
      connects_to: ["global-cdn-edge-routing"]
    },
    scene: {
      nodes: [
        {
          id: "dsd-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Service Network",
            description: "Network hosting discoverable services",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "dsd-dns",
          type: "ec2",
          position: { x: 310, y: 200 },
          data: {
            label: "DNS Resolver",
            description: "Internal DNS service discovery",
            config: { cpu: 3, ram: 10, cost: 95 }
          }
        },
        {
          id: "dsd-app",
          type: "ec2",
          position: { x: 540, y: 200 },
          data: {
            label: "Service App",
            description: "Application service instance",
            config: { cpu: 4, ram: 14, cost: 150 }
          }
        },
        {
          id: "dsd-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Service Registry",
            description: "Service registry database",
            config: { cpu: 3, ram: 12, cost: 180 }
          }
        }
      ],
      edges: [
        { id: "dsd1", source: "dsd-vpc", target: "dsd-dns", animated: true },
        { id: "dsd2", source: "dsd-dns", target: "dsd-app", animated: true },
        { id: "dsd3", source: "dsd-app", target: "dsd-rds", animated: true }
      ]
    }
  },
  {
    id: "global-cdn-edge-routing",
    title: "Global CDN & Edge Routing",
    description: "Route global traffic through a CDN edge layer with origin failover and health monitoring.",
    xpReward: 275,
    category: "networking",
    objectives: [
      { id: "gcer-edge-routing", label: "Route traffic through CDN to origin and cache" },
      { id: "gcer-content-db", label: "Connect origin and cache to content DB" },
      { id: "gcer-health", label: "Attach edge monitor" }
    ],
    hints: [
      { id: "global-cdn-edge-routing-hint-1", text: "CDN edge routes to both origin server and edge cache nodes." },
      { id: "global-cdn-edge-routing-hint-2", text: "Both nodes connect to the content database (RDS)." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 99,
      maximumTotalCost: 2500,
      maximumLatency: 80
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "gcer-edge-routing": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.72,
      "gcer-content-db": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "gcer-health": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your app went global overnight — a launch in Japan tripled traffic, and Tokyo users get 300 ms round trips to your US origin. Worse: when the origin hiccupped for 90 seconds yesterday, every user worldwide saw errors simultaneously.",
      role: "You're building the edge layer: globally cached delivery with origin failover, so distance and origin failures stop being user-visible.",
      constraint: "CDN edge routes to both the origin server and edge cache nodes; both must reach the content database; health monitoring decides when failover kicks in.",
      question: "How do you serve a global audience from one origin without the origin being a global single point of failure?"
    },
    activation: {
      prior_knowledge: "You've split origins by content type (CDN Static Site). This scenario adds the availability dimension: caches as *failover capacity*, not just speed.",
      mental_model: "Embassies of your origin: edge caches are local embassies serving most requests on the spot; the origin is the capital. The health monitor is the diplomatic cable — when the capital goes quiet, embassies keep serving from what they hold.",
      misconception_warning: "Common mistake: treating CDN purely as a latency tool. A well-configured edge also *absorbs origin failure* (stale-while-revalidate, origin failover) — but only if health checks exist to trigger it. Cache without health monitoring fails at the same moment the origin does."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the CDN edge routes requests to edge cache nodes or the origin server; both paths reach the content DB; the edge monitor tracks origin health and flips traffic to cached/failover serving when the origin degrades.",
      caption: "Edge = speed on the good days, survival on the bad ones."
    },
    integration: {
      summary: "You built globally distributed delivery where the edge handles both latency and origin failure.",
      real_world: "This is CloudFront origin failover / Cloudflare's always-online pattern. During real origin outages, well-built edges keep serving cached content and most users never notice — that's the headline feature.",
      tradeoff: "Serving stale during failover is a product decision, not just a technical one: stale catalog pages are fine, stale account balances are not. Define per-route staleness tolerance before the outage, not during.",
      next_step: "Networking track's heavy build is done — check your understanding with the Load Balancer Concepts quiz.",
      connects_to: ["load-balancer-concepts-quiz"]
    },
    scene: {
      nodes: [
        {
          id: "gcer-vpc",
          type: "vpc",
          position: { x: 80, y: 250 },
          data: {
            label: "Origin Network",
            description: "Network hosting origin servers",
            config: { cpu: 4, ram: 12, cost: 60 }
          }
        },
        {
          id: "gcer-cdn",
          type: "lb",
          position: { x: 310, y: 150 },
          data: {
            label: "CDN Edge",
            description: "Global CDN edge layer",
            config: { cpu: 6, ram: 16, cost: 180 }
          }
        },
        {
          id: "gcer-origin",
          type: "ec2",
          position: { x: 540, y: 150 },
          data: {
            label: "Origin Server",
            description: "Origin content server",
            config: { cpu: 8, ram: 24, cost: 280 }
          }
        },
        {
          id: "gcer-cache",
          type: "ec2",
          position: { x: 540, y: 350 },
          data: {
            label: "Edge Cache",
            description: "Regional edge cache",
            config: { cpu: 6, ram: 20, cost: 220 }
          }
        },
        {
          id: "gcer-rds",
          type: "rds",
          position: { x: 780, y: 250 },
          data: {
            label: "Content DB",
            description: "Content storage database",
            config: { cpu: 7, ram: 28, cost: 340 }
          }
        },
        {
          id: "gcer-monitor",
          type: "monitor",
          position: { x: 310, y: 400 },
          data: {
            label: "Edge Monitor",
            description: "Edge layer health monitoring",
            config: { cpu: 4, ram: 12, cost: 120 }
          }
        }
      ],
      edges: [
        { id: "gcer1", source: "gcer-vpc", target: "gcer-cdn", animated: true },
        { id: "gcer2", source: "gcer-cdn", target: "gcer-origin", animated: true },
        { id: "gcer3", source: "gcer-cdn", target: "gcer-cache", animated: true },
        { id: "gcer4", source: "gcer-origin", target: "gcer-rds", animated: true },
        { id: "gcer5", source: "gcer-cache", target: "gcer-rds", animated: true },
        { id: "gcer6", source: "gcer-origin", target: "gcer-monitor", animated: true },
        { id: "gcer7", source: "gcer-cache", target: "gcer-monitor", animated: true }
      ]
    }
  },
  cdnStaticSiteAcceleration,
  edgeCachedApiPlatform
];
