import type { ScenarioCard, DnDChallengePayload } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const cloudAdvancedScenarios: ScenarioCard[] = [
  {
    id: "multi-region-active-active",
    title: "Multi-Region Active-Active",
    description: "Deploy two fully active regional stacks behind a global LB with live monitoring.",
    xpReward: 280,
    category: "cloud",
    objectives: [
      { id: "mraa-wire-regions", label: "Wire both regional stacks" },
      { id: "mraa-monitor", label: "Attach global monitor" }
    ],
    hints: [
      { id: "multi-region-active-active-hint-1", text: "The Global LB routes to both VPCs — wire Global LB → US-East VPC and Global LB → EU-West VPC. Each VPC then connects to its own EC2 and RDS." },
      { id: "multi-region-active-active-hint-2", text: "The monitor should connect to both regional app nodes — it observes the full global fleet, not just one region." }
    ],
    successCriteria: {
      requiredNodeTypes: ["lb", "vpc", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 99,
      maximumTotalCost: 2800,
      maximumLatency: 120
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "mraa-wire-regions": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75,
      "mraa-monitor": ctx.hasMonitor && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your company just launched in Europe. US users are happy at 45ms. EU users are experiencing 280ms latency because every request crosses the Atlantic to us-east-1. Engineering leadership wants EU latency under 80ms and the system to survive a full regional outage without manual intervention.",
      role: "You're the principal engineer designing the multi-region topology that serves both continents with local data and automatic failover.",
      constraint: "Budget: under $2,800/month. EU p99 latency must be under 80ms. System must survive a full us-east-1 outage automatically. Uptime: 99%+.",
      question: "How do you wire two fully active regional stacks behind a global load balancer with unified monitoring?"
    },
    activation: {
      prior_knowledge: "You should know: what a global load balancer does (routes users to the nearest healthy region), the difference between active-active (both regions serve traffic) and active-passive (one region is standby), and that cross-region RDS replication exists but adds write latency.",
      mental_model: "Think of active-active as two fully staffed restaurants in different cities. Customers go to whichever is closer. If one closes, the other absorbs all customers. Both kitchens run simultaneously — unlike active-passive where one kitchen is idle until needed.",
      misconception_warning: "Common mistake: sharing one RDS instance between both regions. Cross-region RDS writes go to a single primary — if that region fails, writes fail too. Truly active-active requires either independent databases (with application-level sync) or a globally distributed database like DynamoDB Global Tables or Aurora Global Database."
    },
    demonstration: {
      type: 'before_state',
      content: "Current state: Global LB → us-east-1 VPC → EC2 → RDS. All traffic routes to one region. EU users experience 280ms. A us-east-1 failure takes down 100% of traffic.",
      caption: "Add an identical EU-West stack. Both regions handle 50% of traffic normally. On regional failure, the global LB reroutes 100% to the surviving region."
    },
    integration: {
      summary: "You deployed an active-active multi-region architecture: two fully operational stacks serving local users, unified by a global load balancer and observed by a single monitor.",
      real_world: "Stripe runs active-active across us-east-1 and eu-west-1 as their primary reliability strategy. Cloudflare's entire network is active-active across 200+ data centers. AWS Aurora Global Database is specifically designed for this pattern.",
      tradeoff: "Active-active roughly doubles infrastructure cost. The gains: global p99 latency drops 60–80%, and regional failure is transparent to users. For global B2C products, this is non-negotiable. For internal tools with US-only users, it's overkill.",
      next_step: "Your multi-region stack needs proper network segmentation — explore the VPC Architecture scenario to see how public and private subnets isolate your tiers.",
      connects_to: ["vpc-architecture"]
    },
    scene: {
      nodes: [
        {
          id: "mraa-global-lb",
          type: "lb",
          position: { x: 400, y: 80 },
          data: { label: "Global LB", description: "Global load balancer", config: { cpu: 4, ram: 12, cost: 180 } }
        },
        {
          id: "mraa-vpc-us",
          type: "vpc",
          position: { x: 120, y: 220 },
          data: { label: "US-East VPC", description: "US region", config: { cpu: 4, ram: 16, cost: 80 } }
        },
        {
          id: "mraa-ec2-us",
          type: "ec2",
          position: { x: 280, y: 350 },
          data: { label: "US-East App", description: "US compute", config: { cpu: 6, ram: 24, cost: 340 } }
        },
        {
          id: "mraa-rds-us",
          type: "rds",
          position: { x: 280, y: 500 },
          data: { label: "US-East DB", description: "US database", config: { cpu: 6, ram: 32, cost: 380 } }
        },
        {
          id: "mraa-vpc-eu",
          type: "vpc",
          position: { x: 600, y: 220 },
          data: { label: "EU-West VPC", description: "EU region", config: { cpu: 4, ram: 16, cost: 80 } }
        },
        {
          id: "mraa-ec2-eu",
          type: "ec2",
          position: { x: 760, y: 350 },
          data: { label: "EU-West App", description: "EU compute", config: { cpu: 6, ram: 24, cost: 340 } }
        },
        {
          id: "mraa-rds-eu",
          type: "rds",
          position: { x: 760, y: 500 },
          data: { label: "EU-West DB", description: "EU database", config: { cpu: 6, ram: 32, cost: 380 } }
        },
        {
          id: "mraa-monitor",
          type: "monitor",
          position: { x: 400, y: 650 },
          data: { label: "Global Monitor", description: "Global monitoring", config: { cpu: 4, ram: 16, cost: 240 } }
        }
      ],
      edges: [
        { id: "mraa1", source: "mraa-global-lb", target: "mraa-vpc-us", animated: true },
        { id: "mraa2", source: "mraa-global-lb", target: "mraa-vpc-eu", animated: true },
        { id: "mraa3", source: "mraa-vpc-us", target: "mraa-ec2-us", animated: true },
        { id: "mraa4", source: "mraa-ec2-us", target: "mraa-rds-us", animated: true },
        { id: "mraa5", source: "mraa-vpc-eu", target: "mraa-ec2-eu", animated: true },
        { id: "mraa6", source: "mraa-ec2-eu", target: "mraa-rds-eu", animated: true },
        { id: "mraa7", source: "mraa-ec2-us", target: "mraa-monitor", animated: true },
        { id: "mraa8", source: "mraa-ec2-eu", target: "mraa-monitor", animated: true }
      ]
    }
  },
  {
    id: "vpc-architecture",
    title: "VPC Architecture",
    description: "Design a VPC with public and private subnets. Place internet-facing resources in public subnets, application and database tiers in private subnets, and wire NAT for outbound-only private access.",
    xpReward: 300,
    difficulty: "advanced",
    prerequisites: ["high-availability-canvas"],
    category: "cloud",
    modality: "canvas",
    objectives: [
      { id: "public-tier-wired", label: "Connect Internet Gateway and ALB as the public-facing tier" },
      { id: "private-tier-connected", label: "Place App Servers and RDS behind ALB in the private tier (ec2Count ≥ 4)" },
      { id: "nat-bastion-present", label: "Include NAT Gateway and Bastion Host for private outbound and SSH access" },
      { id: "full-path-covered", label: "Achieve full connection coverage across all 8 nodes (≥ 85%)" }
    ],
    hints: [
      { id: "vpc-architecture-hint-1", text: "Internet Gateway and ALB are public-facing — connect them first: VPC → IGW → ALB. Everything behind the ALB lives in the private tier." },
      { id: "vpc-architecture-hint-2", text: "NAT Gateway allows private instances to reach the internet for outbound calls (OS patches, API calls) without accepting any inbound connections. Wire private EC2 → NAT Gateway." },
      { id: "vpc-architecture-hint-3", text: "Full path: VPC → IGW → ALB → App Server A + B → RDS. Then NAT Gateway ← private EC2 (outbound only). Bastion connects between public and private tiers for SSH." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 1500,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "public-tier-wired": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.5,
      "private-tier-connected": ctx.ec2Count >= 4 && ctx.hasRds && ctx.connectionCoverage >= 0.65,
      "nat-bastion-present": ctx.ec2Count >= 4 && ctx.connectionCoverage >= 0.75,
      "full-path-covered": ctx.connectionCoverage >= 0.85 && ctx.hasRds && ctx.ec2Count >= 4
    })) as ObjectiveResolverFn,
    feedback: {
      "public-tier-wired": "Internet Gateway is the only route between your VPC and the public internet. ALB lives in public subnets to accept inbound traffic, while everything behind it stays private.",
      "private-tier-connected": "Databases should never be in public subnets — a misconfigured security group is all it takes for direct internet exposure. Private subnets require NAT for outbound-only internet access.",
      "nat-bastion-present": "NAT Gateway enables outbound connectivity (OS patches, dependency installs) without opening any inbound port. Bastion hosts are being phased out in favor of AWS Systems Manager Session Manager, which requires no open SSH port at all.",
      "full-path-covered": "A fully connected VPC architecture ensures every tier can reach the next, while the private subnets remain unreachable from the public internet — defense in depth by design."
    },
    briefing: {
      situation: "A security audit flagged your production architecture: your RDS instances are in public subnets and reachable from the internet. One misconfigured security group away from a data breach. The auditors gave you two weeks to implement proper network segmentation.",
      role: "You're the cloud architect redesigning the VPC to enforce a hard boundary between public-facing and private resources.",
      constraint: "Budget: under $1,500/month. RDS must be unreachable from the internet. App servers must be able to make outbound calls (for API integrations) but not accept inbound. Engineers need SSH access for debugging.",
      question: "How do you design a VPC with public and private subnets so the internet can only reach your ALB, while your compute and database stay completely private?"
    },
    activation: {
      prior_knowledge: "You should know: what a subnet is (a range of IP addresses within a VPC), what an Internet Gateway is (the VPC's on-ramp to the public internet), and what NAT Gateway does (allows outbound-only internet from private subnets).",
      mental_model: "Think of your VPC as a secure office building. The public subnet is the lobby — anyone can walk in. The private subnet is the back office — you need a key card. The Internet Gateway is the front door. NAT Gateway is a one-way courier service: private staff can send packages out, but no packages come in unsolicited. The Bastion Host is the security desk that lets authorized engineers into the back office.",
      misconception_warning: "Common mistake: using a NAT Gateway to allow inbound connections to private instances. NAT is one-directional — it translates outbound private IPs to a public IP for egress only. Inbound connections to private instances must go through the ALB, not NAT."
    },
    demonstration: {
      type: 'before_state',
      content: "Current state: all resources (EC2, RDS) in a single public subnet. RDS has a public IP. Security groups are the only protection — one mistake and the database is directly internet-accessible.",
      caption: "The goal: IGW and ALB stay public. Everything else moves to private subnets. NAT handles outbound. Bastion handles SSH. RDS is never publicly routable."
    },
    integration: {
      summary: "You designed a proper VPC with public/private subnet separation: internet-facing tier (IGW + ALB) in public subnets, compute and database in private subnets, with NAT for outbound access and Bastion for operational access.",
      real_world: "This is the AWS Well-Architected Security Pillar baseline. Every SOC 2 and ISO 27001 audit will check for this. The AWS VPC reference architecture has used this pattern since 2013. PCI-DSS compliance mandates it for cardholder data environments.",
      tradeoff: "NAT Gateway costs ~$0.045/hour + $0.045/GB processed — for high-egress workloads it adds up. VPC endpoints (for S3, DynamoDB) bypass NAT entirely and are free. Always check if a VPC endpoint exists before routing traffic through NAT.",
      next_step: "With proper network segmentation, the next layer of security is controlling who can call what — that's IAM and zero-trust covered in the Security domain.",
      connects_to: ["cost-optimization-audit"]
    },
    scene: {
      nodes: [
        { id: "vpc-main", type: "vpc", position: { x: 60, y: 220 }, data: { label: "VPC", description: "10.0.0.0/16 network boundary", config: { cpu: 2, ram: 8, cost: 0 } } },
        { id: "vpc-igw", type: "lb", position: { x: 240, y: 100 }, data: { label: "Internet Gateway", description: "VPC ↔ public internet route", config: { cpu: 2, ram: 4, cost: 0 } } },
        { id: "vpc-nat", type: "ec2", position: { x: 240, y: 340 }, data: { label: "NAT Gateway", description: "Outbound-only internet for private subnets", config: { cpu: 2, ram: 4, cost: 45 } } },
        { id: "vpc-bastion", type: "ec2", position: { x: 420, y: 100 }, data: { label: "Bastion Host", description: "SSH jump host for private EC2 access", config: { cpu: 1, ram: 2, cost: 15 } } },
        { id: "vpc-alb", type: "lb", position: { x: 420, y: 220 }, data: { label: "ALB", description: "Application Load Balancer — public subnet", config: { cpu: 4, ram: 8, cost: 120 } } },
        { id: "vpc-app-a", type: "ec2", position: { x: 620, y: 140 }, data: { label: "App Server A", description: "Private subnet — AZ-1", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "vpc-app-b", type: "ec2", position: { x: 620, y: 320 }, data: { label: "App Server B", description: "Private subnet — AZ-2", config: { cpu: 4, ram: 16, cost: 180 } } },
        { id: "vpc-rds", type: "rds", position: { x: 820, y: 220 }, data: { label: "RDS Multi-AZ", description: "Private subnet — multi-AZ database", config: { cpu: 8, ram: 32, cost: 480 } } }
      ],
      edges: []
    }
  },
  {
    id: "cost-optimization-audit",
    title: "Cost Optimization Audit",
    description: "Classify 12 AWS resources as right-sized, over-provisioned, or under-provisioned. Real cost optimization starts with correctly diagnosing the problem.",
    xpReward: 280,
    difficulty: "advanced",
    prerequisites: ["vpc-architecture"],
    category: "cloud",
    modality: "dnd",
    objectives: [
      { id: "classify-over", label: "Correctly classify at least 5 of 6 over-provisioned resources" },
      { id: "classify-under", label: "Correctly classify at least 2 of 3 under-provisioned resources" },
      { id: "classify-right", label: "Correctly classify at least 2 of 3 right-sized resources" },
      { id: "minimum-score", label: "Achieve 10 or more correct placements out of 12" }
    ],
    hints: [
      { id: "cost-optimization-audit-hint-1", text: "A resource running at <20% utilization for its primary metric (CPU, IOPS, memory) is almost always over-provisioned. Exception: resources sized for burst capacity." },
      { id: "cost-optimization-audit-hint-2", text: "Under-provisioned means it's actively causing user-visible problems right now — high CPU throttling, OOM kills, timeout errors. Not just 'could theoretically be bigger'." },
      { id: "cost-optimization-audit-hint-3", text: "Right-sized doesn't mean cheapest — it means the match between resource and workload is intentional and defensible. Intelligent Tiering on mixed-access data is right-sized even if there are cheaper options." }
    ],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => {
      const placements = ctx.dndPlacements ?? {};
      const over = placements["zone-over"] ?? [];
      const under = placements["zone-under"] ?? [];
      const right = placements["zone-right"] ?? [];
      const correctOver = ["item-cron-job", "item-rds-dev", "item-ondemand-baseline", "item-gp2-oversized", "item-io2-analytics", "item-elasticache-large"];
      const correctUnder = ["item-t3-micro-api", "item-cf-ttl", "item-lambda-images"];
      const correctRight = ["item-s3-tiering", "item-nat-egress", "item-reserved-steady"];
      const overScore = correctOver.filter(id => over.includes(id)).length;
      const underScore = correctUnder.filter(id => under.includes(id)).length;
      const rightScore = correctRight.filter(id => right.includes(id)).length;
      return {
        "classify-over": overScore >= 5,
        "classify-under": underScore >= 2,
        "classify-right": rightScore >= 2,
        "minimum-score": (overScore + underScore + rightScore) >= 10
      };
    }) as ObjectiveResolverFn,
    feedback: {
      "classify-over": "Over-provisioned resources waste money without improving outcomes. The most common patterns: large instances for tiny workloads (cron jobs, dev databases), On-Demand pricing for predictable load, and storage sized for growth that never came.",
      "classify-under": "Under-provisioned resources actively hurt users. A t3.micro at 90% CPU is throttling requests. Lambda at 128MB for image processing is timing out. Right-sizing up here pays for itself immediately.",
      "classify-right": "Right-sized doesn't mean cheapest — it means intentionally matched. S3 Intelligent Tiering automatically moves data between tiers. Reserved Instances for steady-state workloads save 40-60% vs On-Demand.",
      "minimum-score": "Cost optimization is an audit skill: identify the pattern (utilization vs cost vs need), then right-size. 10/12 means you can spot the obvious wins across all three categories."
    },
    briefing: {
      situation: "Your company's quarterly FinOps review flagged $14,000/month in potential savings. The cloud cost analyst handed you a list of 12 resource configurations and asked you to classify each one before the remediation sprint. You have 30 minutes before the standup.",
      role: "You're the cloud engineer doing the triage pass — your job is to correctly categorize each resource so the team knows what to fix, upsize, or leave alone.",
      constraint: "You must classify at least 10 of 12 correctly. One misclassification in 'under-provisioned' means a production incident; one in 'over-provisioned' means wasted spend continues.",
      question: "For each resource, is it right-sized (intentionally matched to workload), over-provisioned (too large/expensive for the job), or under-provisioned (actively causing degradation)?"
    },
    activation: {
      prior_knowledge: "You should know: common AWS instance families (t3 = burstable/dev, m5 = general purpose, r6 = memory-optimized), that On-Demand pricing costs 40–60% more than Reserved Instances for predictable workloads, and that EBS GP2 IOPS scales with volume size.",
      mental_model: "Think of each resource as a hire: over-provisioned = you hired a senior engineer to file papers (expensive, underutilized). Under-provisioned = you hired an intern to run the engineering team (actively causing problems). Right-sized = the person matches the role.",
      misconception_warning: "Common mistake: classifying NAT Gateway ($45/month for 2TB egress) as over-provisioned. NAT Gateway pricing scales with usage — if you're transferring 2TB/month, that cost is legitimate. Compare it to alternatives (VPC endpoints for AWS services) rather than assuming it's waste."
    },
    demonstration: {
      type: 'worked_example',
      content: "Example: 'm5.4xlarge — runs a cron job for 5 minutes per day' → Over-provisioned. A large instance running 5 min/day at ~0.3% utilization. A Lambda or t3.small would do this for <$5/month vs $300+/month for an m5.4xlarge.",
      caption: "The key question for each item: what is the utilization of the primary resource metric relative to what's provisioned? Low utilization = over. Active degradation = under. Intentional match = right."
    },
    integration: {
      summary: "You audited 12 real-world AWS resource configurations and classified them by right-sizing status. This is the foundational skill of cloud cost management: diagnosis before remediation.",
      real_world: "Flexera's 2024 State of the Cloud report found 32% of cloud spend is wasted. Gartner estimates organizations could save 35% by right-sizing alone. AWS Compute Optimizer, Trusted Advisor, and Cost Explorer all automate parts of this audit — but you need to understand the patterns to act on their recommendations.",
      tradeoff: "Right-sizing takes time (profiling, testing, deploying). Over-zealous right-sizing in production causes incidents. The safe order: right-size dev/staging first, validate, then apply to production with load testing.",
      next_step: "You've mastered Cloud architecture patterns. The next domain is Docker — understanding how to package and run applications in containers before deploying them to the infrastructure you just designed.",
      connects_to: []
    },
    scene: {
      modality: "dnd",
      title: "AWS Cost Optimization Audit",
      description: "Classify each AWS resource configuration as right-sized, over-provisioned, or under-provisioned based on its workload characteristics.",
      dndItems: [
        { id: "item-cron-job", label: "m5.4xlarge — cron job (5 min/day)", description: "Large instance running a task that executes 5 minutes per day" },
        { id: "item-t3-micro-api", label: "t3.micro — production API at 90% CPU", description: "Smallest compute instance serving a live production API near saturation" },
        { id: "item-rds-dev", label: "RDS Multi-AZ — dev/staging database", description: "High-availability database configuration for a non-production environment" },
        { id: "item-s3-tiering", label: "S3 Intelligent Tiering — mixed-access data", description: "Storage class that automatically moves objects between tiers based on access patterns" },
        { id: "item-nat-egress", label: "NAT Gateway — 2TB/month egress", description: "Managed NAT service handling significant outbound traffic volume" },
        { id: "item-cf-ttl", label: "CloudFront — 1-second TTL on static assets", description: "CDN distribution configured to cache static files for only 1 second" },
        { id: "item-lambda-images", label: "Lambda 128MB — image processing", description: "Serverless function with minimum memory allocation handling CPU-intensive image transforms" },
        { id: "item-reserved-steady", label: "Reserved Instances — steady-state workload", description: "1-year commitment pricing for a workload with predictable, constant demand" },
        { id: "item-ondemand-baseline", label: "On-Demand instances — predictable baseline", description: "Pay-as-you-go pricing for instances that run 24/7 with no variability" },
        { id: "item-gp2-oversized", label: "GP2 EBS 100GB — 10GB database", description: "General-purpose SSD volume provisioned at 10× the actual data size" },
        { id: "item-io2-analytics", label: "io2 EBS — read-heavy analytics workload", description: "High IOPS provisioned SSD for a workload that is throughput-bound, not IOPS-bound" },
        { id: "item-elasticache-large", label: "ElastiCache r6g.large — 500MB cache", description: "Memory-optimized cache instance with 13GB RAM holding only 500MB of data" }
      ],
      dndZones: [
        {
          id: "zone-right",
          label: "Right-Sized",
          description: "Resource is intentionally matched to its workload — correct type, correct size",
          acceptedItemIds: ["item-s3-tiering", "item-nat-egress", "item-reserved-steady"],
          maxItems: 6
        },
        {
          id: "zone-over",
          label: "Over-Provisioned",
          description: "Resource is significantly larger or more expensive than the workload requires",
          acceptedItemIds: ["item-cron-job", "item-rds-dev", "item-ondemand-baseline", "item-gp2-oversized", "item-io2-analytics", "item-elasticache-large"],
          maxItems: 8
        },
        {
          id: "zone-under",
          label: "Under-Provisioned",
          description: "Resource is too small or misconfigured for its workload — causing degradation",
          acceptedItemIds: ["item-t3-micro-api", "item-cf-ttl", "item-lambda-images"],
          maxItems: 6
        }
      ]
    } as DnDChallengePayload
  }
];
