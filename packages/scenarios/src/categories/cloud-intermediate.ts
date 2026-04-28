import type { ScenarioCard, SliderChallengePayload } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const cloudIntermediateScenarios: ScenarioCard[] = [
  {
    id: "high-availability-canvas",
    title: "High Availability",
    description: "Dual app nodes behind LB for resilience under failure.",
    xpReward: 180,
    category: "cloud",
    objectives: [
      { id: "duplicate-compute", label: "Place redundant compute behind the balancer." }
    ],
    hints: [
      { id: "high-availability-canvas-hint-1", text: "Both EC2 instances must connect to the LB — the LB routes to whichever is healthy. Wire LB → EC2-AZ-A and LB → EC2-AZ-B separately." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 1800,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "duplicate-compute": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 2 && ctx.uptime >= 99
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Last Tuesday at 2am, the EC2 instance in us-east-1a failed a health check and your API went down for 23 minutes. The post-mortem identified a single point of failure: one compute node. The CTO wants this fixed before the next release.",
      role: "You're the platform engineer redesigning for high availability — the architecture must survive a full AZ failure.",
      constraint: "Budget: under $1,800/month. Uptime must be 99%+. Must survive one AZ going completely dark.",
      question: "How do you wire two compute nodes in different AZs so the load balancer can route around a failure automatically?"
    },
    activation: {
      prior_knowledge: "You should know: what an Availability Zone is (isolated data center within a region), how a load balancer health-checks its targets, and that RDS Multi-AZ means the database has a synchronous standby replica.",
      mental_model: "Think of AZs as separate buildings in the same city — they share the metro network but have independent power, cooling, and internet. If one building catches fire, the other keeps running. The LB is the dispatcher who automatically stops sending work to the burning building.",
      misconception_warning: "Common mistake: thinking RDS Multi-AZ gives you read scaling. It doesn't — the standby is a failover replica, not a read replica. It sits idle until the primary fails."
    },
    demonstration: {
      type: 'before_state',
      content: "Current state: VPC → LB → EC2 (single, us-east-1a) → RDS. When us-east-1a had its power event, everything behind that single EC2 went down. The LB had nowhere to route.",
      caption: "Adding EC2-AZ-B gives the LB a healthy target when AZ-A fails. RDS Multi-AZ ensures the database also survives."
    },
    integration: {
      summary: "You just built a Multi-AZ architecture that survives a full AZ failure with automatic LB failover. This is AWS's definition of 'highly available' for a web tier.",
      real_world: "AWS SLA for EC2 in a single AZ is 99.5%. Across two AZs it rises to 99.99%. Netflix, Airbnb, and Stripe all require multi-AZ compute as a baseline. AWS's Well-Architected Reliability Pillar calls this a foundational requirement.",
      tradeoff: "You doubled compute cost (~2x EC2 spend) for 99.99% availability. For production workloads, this is obvious. For dev/staging environments, it's waste — use a single AZ there.",
      next_step: "Now that you can survive an AZ failure, the next challenge is optimizing the cost of this redundant fleet — that's the Auto-Scaling Tradeoffs scenario.",
      connects_to: ["auto-scaling-tradeoffs"]
    },
    scene: {
      nodes: [
        {
          id: "ha-vpc",
          type: "vpc",
          position: { x: 60, y: 210 },
          data: { label: "VPC", description: "Multi-AZ network", config: { cpu: 4, ram: 16, cost: 80 } }
        },
        {
          id: "ha-lb",
          type: "lb",
          position: { x: 300, y: 210 },
          data: { label: "HA Load Balancer", description: "Cross-zone balancing", config: { cpu: 4, ram: 8, cost: 120 } }
        },
        {
          id: "ha-ec2-a",
          type: "ec2",
          position: { x: 540, y: 130 },
          data: { label: "EC2 AZ-A", description: "Primary zone", config: { cpu: 6, ram: 24, cost: 340 } }
        },
        {
          id: "ha-ec2-b",
          type: "ec2",
          position: { x: 540, y: 290 },
          data: { label: "EC2 AZ-B", description: "Failover zone", config: { cpu: 6, ram: 24, cost: 340 } }
        },
        {
          id: "ha-rds",
          type: "rds",
          position: { x: 790, y: 210 },
          data: { label: "RDS Multi-AZ", description: "Replicated database", config: { cpu: 8, ram: 48, cost: 520 } }
        }
      ],
      edges: [
        { id: "h1", source: "ha-vpc", target: "ha-lb", animated: true },
        { id: "h2", source: "ha-lb", target: "ha-ec2-a", animated: true },
        { id: "h3", source: "ha-lb", target: "ha-ec2-b", animated: true },
        { id: "h4", source: "ha-ec2-a", target: "ha-rds", animated: true },
        { id: "h5", source: "ha-ec2-b", target: "ha-rds", animated: true }
      ]
    }
  },
  {
    id: "cost-optimization",
    title: "Cost Optimization",
    description: "Lean architecture with balanced performance and spend.",
    xpReward: 250,
    category: "cloud",
    objectives: [
      { id: "reduce-spend", label: "Reduce configuration cost without removing core services." }
    ],
    hints: [
      { id: "cost-optimization-hint-1", text: "Right-size each node's CPU/RAM/cost config — the goal is staying under $500/month while maintaining 95% uptime. Use the node config panel to tune each resource." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.7,
      minimumUptime: 95,
      maximumTotalCost: 500,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "reduce-spend": ctx.hasRequiredNodeTypes && ctx.totalCost <= 500 && ctx.uptime >= 95
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your team's quarterly FinOps review found the development environment spending $1,200/month — the same config as production. Your manager wants the dev stack under $500/month with no loss of functionality.",
      role: "You're the cloud engineer doing the right-sizing pass on a non-production environment.",
      constraint: "Must stay under $500/month. Keep all four services. Uptime just needs to be 95% (dev can tolerate occasional restarts).",
      question: "Which resources are over-provisioned for a dev workload, and what's the minimum viable config that still passes the thresholds?"
    },
    activation: {
      prior_knowledge: "You should know: that EC2 and RDS instance types determine cost, that dev environments don't need production-grade redundancy, and that AWS Spot instances can reduce EC2 cost by up to 90%.",
      mental_model: "Think of right-sizing like packing a bag. Production packs for every possible weather condition (over-packed but safe). Dev packs for the forecast only. You're unpacking the extras.",
      misconception_warning: "Common mistake: removing services entirely rather than right-sizing them. The goal is lean configuration, not removing components — you still need VPC, LB, EC2, and RDS, just at lower tier settings."
    },
    demonstration: {
      type: 'before_state',
      content: "Current config: VPC ($80), ALB ($120), EC2 m5.xlarge ($340), RDS db.r5.large ($520) = $1,060/month. This is copy-pasted from production. For a dev environment with 2 concurrent engineers, it's massively over-provisioned.",
      caption: "Click each node and tune the cost/CPU/RAM settings down. A t3.medium EC2 and RDS db.t3.small are more than enough for dev."
    },
    integration: {
      summary: "You right-sized a dev environment from $1,060 to under $500/month while keeping the same topology. This is the core skill of cloud cost optimization: match resource size to actual workload needs.",
      real_world: "Cloud waste is estimated at 30–35% of total spend across enterprises (Flexera State of the Cloud Report 2024). Most waste comes from dev/staging environments running at production sizes indefinitely.",
      tradeoff: "Smaller instances mean slower builds, higher cold-start latency, and lower burst capacity — all acceptable for dev. The savings fund two more engineers. Never right-size production compute without load testing first.",
      next_step: "Now that you can right-size individual nodes, learn to right-size dynamically — the Auto-Scaling Tradeoffs scenario shows how to scale in and out automatically.",
      connects_to: ["auto-scaling-tradeoffs"]
    },
    scene: {
      nodes: [
        {
          id: "co-vpc",
          type: "vpc",
          position: { x: 70, y: 195 },
          data: { label: "VPC", description: "Slimmed networking", config: { cpu: 2, ram: 6, cost: 30 } }
        },
        {
          id: "co-lb",
          type: "lb",
          position: { x: 310, y: 195 },
          data: { label: "ALB", description: "Right-sized ingress", config: { cpu: 2, ram: 4, cost: 55 } }
        },
        {
          id: "co-ec2",
          type: "ec2",
          position: { x: 560, y: 195 },
          data: { label: "EC2 Spot", description: "Burst-friendly workload", config: { cpu: 3, ram: 12, cost: 110 } }
        },
        {
          id: "co-rds",
          type: "rds",
          position: { x: 810, y: 195 },
          data: { label: "RDS Serverless", description: "Auto-scaling database", config: { cpu: 2, ram: 12, cost: 140 } }
        }
      ],
      edges: [
        { id: "c1", source: "co-vpc", target: "co-lb", animated: true },
        { id: "c2", source: "co-lb", target: "co-ec2", animated: true },
        { id: "c3", source: "co-ec2", target: "co-rds", animated: true }
      ]
    }
  },
  {
    id: "disaster-recovery",
    title: "Disaster Recovery Failover",
    description: "Wire a primary-region stack with an automated failover path to a secondary EC2 and replica RDS.",
    xpReward: 190,
    category: "cloud",
    objectives: [
      { id: "dr-primary-path", label: "Connect primary and failover app paths through LB" },
      { id: "dr-failover-path", label: "Both app nodes must share the primary DB" }
    ],
    hints: [
      { id: "disaster-recovery-hint-1", text: "The LB routes to both Primary App and Failover App — wire both paths from the LB. If Primary App fails its health check, the LB automatically sends all traffic to Failover App." },
      { id: "disaster-recovery-hint-2", text: "Both EC2 nodes connect to the same RDS — there is one database, not two. Wire Primary App → Primary DB and Failover App → Primary DB." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 98,
      maximumTotalCost: 1100,
      maximumLatency: 180
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "dr-primary-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75,
      "dr-failover-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your primary region (us-east-1) had a partial EC2 outage last month. The on-call engineer manually switched traffic to a standby server in eu-west-1. The manual switch took 18 minutes. You need to automate this so failover happens in under 60 seconds.",
      role: "You're the SRE designing the automated failover topology — the LB should detect the failure and reroute automatically.",
      constraint: "Budget: under $1,100/month. RTO (recovery time objective): under 60 seconds. Uptime: 98%+.",
      question: "How do you wire a primary and failover app path so the LB can cut over automatically when the primary fails?"
    },
    activation: {
      prior_knowledge: "You should know: how load balancer health checks work (the LB probes each target on a set interval), what RTO and RPO mean (Recovery Time Objective and Recovery Point Objective), and that a failover instance can be in a different AZ or region.",
      mental_model: "Think of the LB as an air traffic controller with two runways. Normally all planes use runway A. The controller monitors both runways continuously. If runway A becomes unusable, the controller immediately redirects planes to runway B — no human intervention needed.",
      misconception_warning: "Common mistake: wiring the failover EC2 to a separate RDS replica. Unless you've set up RDS cross-region replication, there is one database. Both app servers must share it — otherwise failover causes data divergence."
    },
    demonstration: {
      type: 'before_state',
      content: "Current state: LB → Primary App only. When Primary App fails, the LB has no healthy targets and returns 503. The failover server exists but isn't registered with the LB.",
      caption: "Add the Failover App as a second LB target. Wire both to the same Primary DB. The LB health-checks both and routes only to healthy targets."
    },
    integration: {
      summary: "You built an automated failover topology: one LB managing two compute targets, both sharing a single database. When the primary fails its health check, the LB drains connections and reroutes to the failover instance automatically.",
      real_world: "This is the standard AWS Active-Passive pattern. AWS Route 53 health checks and failover routing extend this to the DNS level for multi-region setups. Most enterprise SLAs (99.9%+) require this as a baseline.",
      tradeoff: "Active-passive wastes the failover instance's capacity during normal operation — it runs idle, costing money while doing nothing. Active-active (both nodes serving traffic simultaneously) is more efficient but requires your application to be stateless.",
      next_step: "Move from active-passive to active-active — deploy two fully live regional stacks in the Multi-Region Active-Active scenario.",
      connects_to: ["multi-region-active-active"]
    },
    scene: {
      nodes: [
        {
          id: "dr-vpc",
          type: "vpc",
          position: { x: 80, y: 190 },
          data: { label: "Primary VPC", description: "Primary region", config: { cpu: 4, ram: 16, cost: 80 } }
        },
        {
          id: "dr-lb",
          type: "lb",
          position: { x: 310, y: 190 },
          data: { label: "Failover LB", description: "Cross-region routing", config: { cpu: 2, ram: 8, cost: 120 } }
        },
        {
          id: "dr-ec2-primary",
          type: "ec2",
          position: { x: 540, y: 120 },
          data: { label: "Primary App", description: "Primary EC2", config: { cpu: 6, ram: 24, cost: 340 } }
        },
        {
          id: "dr-rds-primary",
          type: "rds",
          position: { x: 540, y: 280 },
          data: { label: "Primary DB", description: "Primary database", config: { cpu: 6, ram: 32, cost: 380 } }
        },
        {
          id: "dr-ec2-failover",
          type: "ec2",
          position: { x: 780, y: 190 },
          data: { label: "Failover App", description: "Failover EC2", config: { cpu: 6, ram: 24, cost: 340 } }
        }
      ],
      edges: [
        { id: "dr1", source: "dr-vpc", target: "dr-lb", animated: true },
        { id: "dr2", source: "dr-lb", target: "dr-ec2-primary", animated: true },
        { id: "dr3", source: "dr-ec2-primary", target: "dr-rds-primary", animated: true },
        { id: "dr4", source: "dr-lb", target: "dr-ec2-failover", animated: true },
        { id: "dr5", source: "dr-ec2-failover", target: "dr-rds-primary", animated: true }
      ]
    }
  },
  {
    id: "auto-scaling-tradeoffs",
    title: "Auto-Scaling Tradeoffs",
    description: "Tune five auto-scaling parameters to balance cost, latency, and availability. Wrong thresholds cause bill shock or latency spikes — find the sweet spot.",
    xpReward: 240,
    difficulty: "intermediate",
    prerequisites: ["caching-layer"],
    category: "cloud",
    modality: "slider",
    objectives: [
      { id: "budget-safe", label: "Keep max instances ≤ 15 to avoid runaway costs" },
      { id: "scale-up-responsive", label: "Set CPU scale-up threshold ≤ 70% so scaling kicks in before users feel it" },
      { id: "no-flapping", label: "Ensure scale-up threshold exceeds scale-down by at least 15% to prevent thrashing" },
      { id: "min-available", label: "Run at least 2 minimum instances with cooldown ≤ 300s" }
    ],
    hints: [
      { id: "auto-scaling-tradeoffs-hint-1", text: "Scale-up threshold below 70% means new instances are ready before CPU saturates — users never feel the scaling event." },
      { id: "auto-scaling-tradeoffs-hint-2", text: "Hysteresis gap = scale-up minus scale-down. If both are close (e.g., 70% up / 65% down), Auto Scaling oscillates continuously. A 15%+ gap breaks the loop." },
      { id: "auto-scaling-tradeoffs-hint-3", text: "Two minimum instances ensures a single node failure never takes you to zero while a replacement is booting." }
    ],
    successCriteria: {} as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => {
      const min = ctx.sliderValues?.["min-instances"] ?? 0;
      const max = ctx.sliderValues?.["max-instances"] ?? 0;
      const up = ctx.sliderValues?.["cpu-scale-up"] ?? 100;
      const down = ctx.sliderValues?.["cpu-scale-down"] ?? 0;
      const cooldown = ctx.sliderValues?.["cooldown"] ?? 999;
      return {
        "budget-safe": max <= 15,
        "scale-up-responsive": up <= 70,
        "no-flapping": (up - down) >= 15,
        "min-available": min >= 2 && cooldown <= 300
      };
    }) as ObjectiveResolverFn,
    feedback: {
      "budget-safe": "Max instances cap your worst-case bill. With no cap, a traffic spike or runaway loop can generate thousands of dollars overnight.",
      "scale-up-responsive": "Scaling at 70% CPU means new instances are launched and warm before you hit saturation. Waiting until 90% means 20 seconds of degraded latency while instances boot.",
      "no-flapping": "Without hysteresis, Auto Scaling oscillates: scale up at 70%, scale down at 68%, scale up again immediately. A 15% gap breaks the loop.",
      "min-available": "Minimum instances prevent cold-start latency for the first request after an idle period, and a short cooldown ensures the fleet reacts quickly to sudden traffic bursts."
    },
    briefing: {
      situation: "Your e-commerce site has a flash sale tomorrow at noon. Last time, traffic spiked 8x in 3 minutes and your single-instance auto-scaling group didn't react fast enough — 4 minutes of 503 errors while new instances were booting. At the same time, your max instances was uncapped and a misconfigured deployment loop spun up 47 instances overnight, costing $800.",
      role: "You're the platform engineer tuning the auto-scaling group before the sale. You need it to react fast, stay cost-bounded, and not thrash.",
      constraint: "Max cost: equivalent to 15 instances. Scale-up must kick in before CPU saturates. Minimum 2 instances always running. No oscillation.",
      question: "What combination of min instances, max instances, scale-up threshold, scale-down threshold, and cooldown period balances responsiveness, stability, and cost?"
    },
    activation: {
      prior_knowledge: "You should know: what EC2 Auto Scaling is, what CPU utilization means as a scaling signal, and that new EC2 instances take 60–120 seconds to boot and register as healthy.",
      mental_model: "Think of auto-scaling like a restaurant's staffing model. Min instances = your always-on skeleton crew. Max instances = fire code capacity. Scale-up threshold = the queue length at which you call in extra staff. Cooldown = the minimum shift length so you're not calling people in and sending them home every 5 minutes.",
      misconception_warning: "Common mistake: setting scale-up and scale-down thresholds too close together (e.g., up at 70%, down at 65%). When the fleet scales up, average CPU drops — often past the scale-down threshold — triggering an immediate scale-down, then back up again. This is called flapping and it prevents the fleet from ever stabilizing."
    },
    demonstration: {
      type: 'extreme_case',
      content: "At max=50 (uncapped): a deployment bug loops and spins up 47 instances overnight — $800 bill by morning. At scale-up=90% (too high): traffic spikes, users see 503 errors for 90 seconds while instances boot. At scale-up=scale-down (no hysteresis): the fleet oscillates every 2 minutes, never stable.",
      caption: "No single slider is the problem — the five parameters form a system. Find the combination where scale-up is responsive, scale-down is lazy, and cost is bounded."
    },
    integration: {
      summary: "You tuned an Auto Scaling group to be responsive (scale-up ≤70%), stable (15% hysteresis gap), cost-bounded (max ≤15), and resilient (min ≥2, cooldown ≤300s). These five numbers govern how your fleet behaves under real traffic.",
      real_world: "AWS Auto Scaling powers millions of production deployments. Netflix's auto-scaling policy is public: they scale at 50% CPU with a 300s cooldown. Amazon's retail fleet auto-scales 100x on Prime Day. Getting these numbers wrong is one of the most common causes of both outages and cloud bill surprises.",
      tradeoff: "Aggressive scale-up (low threshold) means faster response but higher average cost. Conservative scale-up (high threshold) means lower cost but users feel the lag. The right answer depends on your traffic profile and latency SLA.",
      next_step: "Now that you can scale a single-region fleet, the next challenge is scaling across regions — that's the Multi-Region Active-Active scenario.",
      connects_to: ["multi-region-active-active"]
    },
    scene: {
      modality: "slider",
      title: "Auto-Scaling Parameter Tuning",
      description: "Configure the five parameters that control when and how aggressively your fleet scales. Each slider affects cost, latency, and availability in different ways.",
      sliders: [
        {
          id: "min-instances",
          label: "Minimum Instances",
          unit: "instances",
          min: 1,
          max: 10,
          step: 1,
          defaultValue: 1,
          targetMin: 2,
          targetMax: 5,
          description: "Always-on instance floor. Prevents cold starts, guarantees baseline availability."
        },
        {
          id: "max-instances",
          label: "Maximum Instances",
          unit: "instances",
          min: 5,
          max: 50,
          step: 5,
          defaultValue: 20,
          targetMin: 5,
          targetMax: 15,
          description: "Hard cap on fleet size. Controls worst-case monthly cost."
        },
        {
          id: "cpu-scale-up",
          label: "CPU Scale-Up Threshold",
          unit: "%",
          min: 40,
          max: 90,
          step: 5,
          defaultValue: 80,
          targetMin: 50,
          targetMax: 70,
          description: "Launch new instances when average CPU exceeds this. Lower = more responsive, higher cost."
        },
        {
          id: "cpu-scale-down",
          label: "CPU Scale-Down Threshold",
          unit: "%",
          min: 10,
          max: 50,
          step: 5,
          defaultValue: 30,
          targetMin: 20,
          targetMax: 50,
          description: "Terminate instances when average CPU drops below this. Must be meaningfully below scale-up threshold."
        },
        {
          id: "cooldown",
          label: "Cooldown Period",
          unit: "seconds",
          min: 60,
          max: 600,
          step: 60,
          defaultValue: 300,
          targetMin: 60,
          targetMax: 300,
          description: "Wait time between scaling actions. Shorter reacts faster; too short causes thrashing."
        }
      ]
    } as SliderChallengePayload
  }
];
