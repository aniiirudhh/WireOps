import type { ScenarioCard } from "../../types";

export const redesignedCicdScenarios: ScenarioCard[] = [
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
    briefing: {
      situation: "Last Tuesday's release caused 45 minutes of downtime. The deploy script replaced the running process in place, so users hit a partially-updated state while the application restarted.",
      role: "You're the DevOps engineer implementing zero-downtime deploys before the next release on Thursday.",
      constraint: "Budget: under $1500/month. Must maintain 98%+ uptime. Latency under 140ms.",
      question: "How do you wire two parallel environments behind one load balancer so you can switch traffic instantly without downtime?"
    },
    activation: {
      prior_knowledge: "You should know: a load balancer can route traffic to one or multiple target groups. An EC2 instance can be added to or removed from a load balancer target group without restarting the instance.",
      mental_model: "Think of it like a train switchover. The train (traffic) runs on the blue track. You prepare the green track in parallel, run it through testing, then throw the switch — the train moves instantly, no stopping required.",
      misconception_warning: "Common mistake: thinking you need a DNS change to switch traffic between environments. DNS TTLs cause propagation delays of minutes to hours. A load balancer target group switch is sub-second."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: one EC2 environment. Every deploy replaces the running process in place, causing a restart gap. Rollback means re-running the previous deploy — slow and error-prone.",
      caption: "Add a second 'green' EC2 alongside the existing 'blue'. Deploy to green, validate it, then move the load balancer to route all traffic to green."
    },
    integration: {
      summary: "You just built a blue-green deployment: two identical environments where traffic is switched instantly between them. The load balancer is the traffic controller — blue runs until you validate green, then one switch moves everything over.",
      real_world: "Netflix, Amazon, and Facebook all use blue-green or variant patterns for zero-downtime deploys. AWS CodeDeploy's blue-green mode automates exactly this for ECS and EC2 deployments.",
      tradeoff: "Blue-green doubles your EC2 cost during the deployment window since both environments run simultaneously. For short deployments this cost is negligible; for multi-hour canary periods it's a real consideration.",
      next_step: "Blue-green switches 100% of traffic at once. If you want to test new code on a small fraction of real traffic before full cutover, that's a canary release — send 5%, watch metrics, then ramp up.",
      connects_to: ["canary-release", "gitops-pipeline"]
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
    briefing: {
      situation: "Your team pushed a pricing calculation bug to production last sprint that affected all users simultaneously because the full rollout ran before monitoring detected it.",
      role: "You're the release engineer implementing a canary strategy to catch regressions on 5% of traffic before full rollout.",
      constraint: "Budget: under $1200/month. Must keep total uptime at 99%+. Latency under 130ms.",
      question: "How do you wire stable and canary traffic through the same load balancer so you can validate the new version before ramping it up?"
    },
    activation: {
      prior_knowledge: "You should know: a load balancer can split traffic between multiple targets using weighted routing. 'Canary' comes from coal mining — miners sent a canary into the shaft first to detect gas before sending people.",
      mental_model: "Think of it as a taste test before the dinner party. You give the new recipe to 5 guests first and watch their reactions. If no one gets sick, you serve it to the full party.",
      misconception_warning: "Common mistake: running a canary without a monitor. Without measuring the canary's error rate against the stable version, you have no signal for when it's safe to ramp up — you're just deploying blindly in two phases instead of one."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: the canary EC2 starts with degraded CPU (config: cpu 1). The stable EC2 is healthy. The load balancer only routes to the stable instance — the canary isn't wired yet, and no monitor exists to compare them.",
      caption: "Wire both instances through the load balancer and attach a monitor. Fix the canary CPU before ramping it up."
    },
    integration: {
      summary: "You just built a canary release pipeline where the new version receives a fraction of live traffic while the stable version handles the rest. The monitor gives you a comparison baseline — you only promote the canary when its metrics match or exceed stable.",
      real_world: "Google deploys every change to 1% of users first. Facebook's deployment framework requires all changes to pass canary health checks before progressive rollout. AWS App Mesh and Istio automate this traffic splitting at the infrastructure layer.",
      tradeoff: "Canary releases extend your deployment window — you can't do a canary in 5 minutes. The longer you run the canary, the more confidence you have, but the longer you carry dual infrastructure costs and increased operational complexity.",
      next_step: "A canary still requires manual traffic management. GitOps pipelines can automate the progressive ramp from canary to full rollout based on metric thresholds.",
      connects_to: ["gitops-pipeline", "blue-green-deploy"]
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
    briefing: {
      situation: "Your team maintains dev, staging, and prod manually — different configs per environment, manual deployments over SSH, and no way to tell what version is actually running anywhere.",
      role: "You're the platform engineer designing a GitOps-based pipeline where git is the single source of truth for every environment.",
      constraint: "Budget: under $1300/month. Must maintain 98%+ uptime on production. Latency under 140ms.",
      question: "How do you wire all three environments through a shared load balancer so deployments are declarative and auditable?"
    },
    activation: {
      prior_knowledge: "You should know: GitOps means the desired state of your infrastructure is declared in git. Tools like Argo CD or Flux watch the repo and automatically sync the running state to match what's committed.",
      mental_model: "Think of git as the constitution — every environment must match what's written there. If production doesn't match the committed config, the GitOps controller treats that as drift and corrects it automatically.",
      misconception_warning: "Common mistake: sharing the production database with staging. Staging schema migrations can corrupt production data. Staging should use an isolated database copy or run migrations in a non-destructive path."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: three EC2 environments exist but no load balancer routes between them, no connections are wired, and there's no shared RDS. Deployments happen ad-hoc with different SSH configs per environment.",
      caption: "Wire all three tiers through the GitOps LB and connect at least one to RDS to validate database migrations in the pipeline."
    },
    integration: {
      summary: "You just modeled a GitOps pipeline with dev, staging, and prod tiers — all routed through a shared load balancer. The key architectural decision is whether staging shares RDS with production (cheaper, riskier for schema changes) or gets its own (safer, more expensive).",
      real_world: "Argo CD, Flux, and GitHub Actions all implement GitOps pipelines. Teams at Weaveworks, Intuit, and Adobe use GitOps to manage hundreds of environments with zero manual deploys.",
      tradeoff: "GitOps adds overhead for small teams — you need to maintain pipeline configs alongside application code. The payoff is auditability: you can always answer 'what is running in production?' by reading the git log.",
      next_step: "Now that you have a consistent deployment pipeline, the next concern is security — specifically, zero trust between services so a compromised staging environment can't reach production data.",
      connects_to: ["zero-trust", "canary-release"]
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
  }
];
