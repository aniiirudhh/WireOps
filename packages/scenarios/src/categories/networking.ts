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
