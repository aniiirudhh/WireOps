import type { ScenarioCard } from "../../types";

export const redesignedSecurityScenarios: ScenarioCard[] = [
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
    briefing: {
      situation: "A red team exercise found that a compromised EC2 instance could reach every other service in the VPC without re-authentication. The internal network implicitly trusted everything inside the perimeter.",
      role: "You're the security architect implementing zero trust principles before the annual compliance audit.",
      constraint: "Budget: under $2200/month. Must maintain 99%+ uptime. Latency must stay under 125ms.",
      question: "How do you wire a fully verified path where every hop explicitly authenticates, using all five required node types?"
    },
    activation: {
      prior_knowledge: "You should know: traditional perimeter security assumes everything inside the network can be trusted. Zero trust assumes breach by default — every service must prove its identity on every request, regardless of where the request originates.",
      mental_model: "Think of the old model as a castle with a moat: hard shell, soft inside. Zero trust is like a government building where you badge-scan at every door, even the coffee room. Being inside doesn't automatically trust you anywhere.",
      misconception_warning: "Common mistake: thinking a VPN gives you zero trust. A VPN extends the trusted perimeter — it moves the castle moat to include remote users. Zero trust eliminates the castle entirely. VPN and zero trust are incompatible philosophies."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: a flat network where the VPC boundary is the only access control. All services inside the VPC can reach each other without authentication. EC2 instances use IAM instance profiles but don't validate the identity of inbound requests.",
      caption: "Add mTLS at the LB, identity attestation on EC2, encryption at the DB level, and continuous validation via the monitor node."
    },
    integration: {
      summary: "You just built a zero trust architecture where every network hop is explicitly authenticated: the mTLS gateway validates certificates at ingress, EC2 instances use identity-attested credentials, the database requires authenticated connections, and the trust monitor continuously validates all policies.",
      real_world: "Google published the BeyondCorp model in 2014, eliminating their corporate VPN in favor of zero trust. Every Google service authenticates every request regardless of origin. AWS PrivateLink, IAM roles, and mTLS are the AWS-native building blocks for this pattern.",
      tradeoff: "Authentication at every hop adds 10–30ms of latency overhead compared to implicit trust. This is why the latency constraint here is tight at 125ms — it proves your verification layer is lightweight enough for production throughput.",
      next_step: "Zero trust requires every service to know its credentials. Hardcoding those credentials defeats the purpose. The next pattern is centralized secrets management — where all credentials live in a vault that services retrieve at startup.",
      connects_to: ["secrets-vault", "gitops-pipeline"]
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
    briefing: {
      situation: "A security audit found AWS access keys committed to a private GitHub repo. The keys had been there for 14 months. No one knows if they were used maliciously — all credentials must be considered compromised.",
      role: "You're the security engineer implementing centralized secrets management so credentials are never stored in code or environment files.",
      constraint: "Budget: under $2000/month. Must maintain 98%+ uptime. Latency under 145ms.",
      question: "How do you wire a secrets vault between the load balancer and all application servers so credentials flow through a single access-controlled point?"
    },
    activation: {
      prior_knowledge: "You should know: environment variables are a small improvement over hardcoded secrets, but they're still visible in deployment configs, CI/CD logs, and to anyone with EC2 console access. A vault stores secrets encrypted and audits every access.",
      mental_model: "Think of the vault like a key cabinet with an access log. Instead of giving everyone a copy of every key (environment variables), you give them permission to check out specific keys for specific tasks — and every checkout is logged.",
      misconception_warning: "Common mistake: making the vault itself a single point of failure. If every app server requires the vault to start, a vault outage takes down the whole system. Apps should cache credentials locally after retrieval and handle vault unavailability gracefully."
    },
    demonstration: {
      type: "before_state",
      content: "Current state: two EC2 application servers each have database credentials in their launch configs. The credentials are identical across both — if one server is compromised, all credentials are exposed with no audit trail.",
      caption: "Wire a dedicated vault EC2 between the load balancer and app servers. App servers retrieve credentials from the vault at startup instead of from their own configs."
    },
    integration: {
      summary: "You just built a secrets management architecture where all credentials flow through a single vault node. App servers authenticate to the vault, the vault issues short-lived credentials, and an audit monitor logs every secret access event.",
      real_world: "HashiCorp Vault, AWS Secrets Manager, and GCP Secret Manager implement this pattern. Shopify rotates all service credentials every 24 hours using a vault-based system — a compromised credential is useless within a day.",
      tradeoff: "A vault adds a mandatory network hop for every service startup. If the vault is unavailable during a deploy, services can't start. Most production implementations use vault HA mode with 3 replicas, which increases cost.",
      next_step: "With secrets centralized, the next concern is ensuring those secrets can only be accessed by verified service identities — not by any process that happens to know the vault address. That's where zero trust network policies come in.",
      connects_to: ["zero-trust", "multi-az-routing"]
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
  }
];
