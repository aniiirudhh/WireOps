import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const securityScenarios: ScenarioCard[] = [
  {
    id: "iam-secure-compute",
    title: "IAM Secure Compute",
    description: "Place compute and a database inside a VPC boundary with least-privilege access enforced.",
    xpReward: 140,
    category: "security",
    objectives: [
      { id: "sec-iam-path", label: "Connect compute inside a VPC with a secured database tier." }
    ],
    hints: [
      { id: "iam-secure-compute-hint-1", text: "Keep compute and database within the same VPC boundary." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "rds"],
      minimumConnectionCoverage: 0.7,
      minimumUptime: 95,
      maximumTotalCost: 600
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "sec-iam-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.7
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A contractor's laptop was compromised last month. The credentials on it had full database access — because every service in your stack shares one god-mode key 'to keep things simple'.",
      role: "You're rebuilding the compute-to-database path the way it should have been built: identity-scoped from the start.",
      constraint: "Compute and database must live inside one VPC boundary, and the database must be reachable only through IAM-authenticated compute — no shared passwords, no direct access.",
      question: "What does least-privilege actually look like as a topology, not just a policy document?"
    },
    activation: {
      prior_knowledge: "You know VPCs fence networks and that databases need credentials. IAM roles replace long-lived credentials with scoped, temporary identity.",
      mental_model: "A office building with badge readers: the VPC is the building, the EC2's IAM role is an employee badge that opens exactly one door (the database), and there is no master key hanging by the entrance.",
      misconception_warning: "Common mistake: treating IAM as something you add after the architecture works. Access paths ARE architecture — a database reachable from anywhere can't be fixed later by policy alone."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the IAM Boundary (VPC) contains everything; Secured Compute carries a scoped IAM role; the Restricted DB accepts connections only from that role. Two edges, both identity-checked.",
      caption: "Least privilege drawn as a graph: every edge is an authenticated edge."
    },
    integration: {
      summary: "You built the least-privilege primitive: scoped identity on compute, identity-only access on data, all inside one boundary.",
      real_world: "This is AWS IAM database authentication and instance profiles verbatim — and the pattern behind 'no static credentials' policies at every security-mature org. Auditors ask for exactly this diagram.",
      tradeoff: "Scoped roles multiply: real systems have dozens of role-to-resource pairs to manage. That's the price of a contractor's laptop not being a master key.",
      next_step: "Protect the front door next with WAF & DDoS Protection.",
      connects_to: ["waf-ddos-protection"]
    },
    scene: {
      nodes: [
        {
          id: "sec-iam-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "IAM Boundary",
            description: "VPC enforcing identity-based access policies",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "sec-iam-ec2",
          type: "ec2",
          position: { x: 350, y: 200 },
          data: {
            label: "Secured Compute",
            description: "EC2 instance with scoped IAM role attached",
            config: { cpu: 4, ram: 16, cost: 180 }
          }
        },
        {
          id: "sec-iam-rds",
          type: "rds",
          position: { x: 620, y: 200 },
          data: {
            label: "Restricted DB",
            description: "Database accessible only via IAM-authenticated compute",
            config: { cpu: 4, ram: 20, cost: 240 }
          }
        }
      ],
      edges: [
        { id: "si-1", source: "sec-iam-vpc", target: "sec-iam-ec2", animated: true },
        { id: "si-2", source: "sec-iam-ec2", target: "sec-iam-rds", animated: true }
      ]
    }
  },
  {
    id: "waf-ddos-protection",
    title: "WAF & DDoS Protection",
    description: "Deploy a WAF-fronted load balancer inside a monitored VPC to absorb and inspect attack traffic.",
    xpReward: 200,
    category: "security",
    objectives: [
      { id: "sec-waf-path", label: "Place a load balancer in front of compute inside a monitored VPC." },
      { id: "sec-waf-uptime", label: "Maintain 98%+ uptime under simulated load." }
    ],
    hints: [
      { id: "waf-ddos-protection-hint-1", text: "The load balancer models the WAF ingress point." },
      { id: "waf-ddos-protection-hint-2", text: "Monitoring signals validate DDoS resilience." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1300,
      maximumLatency: 145
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "sec-waf-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "sec-waf-uptime": ctx.uptime >= 98 && ctx.hasMonitor
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your product just got featured on a popular newsletter — and within hours, so did your error rate. Half the new 'traffic' is a botnet probing login endpoints and someone is testing SQL injection strings against your search.",
      role: "You're the engineer who has to keep the site up for real users while the garbage traffic bounces off.",
      constraint: "Filtering must happen at the edge, before app compute spends a CPU cycle on a malicious request. Uptime must hold at 98%+ under load, and you need visibility into what's being blocked.",
      question: "Where does inspection belong so attack traffic costs the attacker more than it costs you?"
    },
    activation: {
      prior_knowledge: "You know load balancers distribute traffic. A WAF adds rule-based inspection (block SQL injection patterns, rate-limit abusive IPs) at that same ingress point.",
      mental_model: "A nightclub bouncer: the WAF Ingress checks everyone at the door against the rules, the App Cluster inside never meets troublemakers, and the Threat Monitor is the camera room counting who got turned away.",
      misconception_warning: "Common mistake: putting protection deep in the stack. If malicious requests reach your app servers before being rejected, the attacker is already spending your compute — DDoS economics are won or lost at the edge."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: traffic enters the Protected Network, hits WAF Ingress first where rules filter and rate-limit, only clean requests reach the App Cluster, and the Threat Monitor tracks blocked-request counts and latency under attack load.",
      caption: "Inspect at the edge; the app tier should only ever see clean traffic."
    },
    integration: {
      summary: "You placed traffic inspection at the ingress with monitoring proving resilience under attack load.",
      real_world: "This is AWS WAF on an ALB, Cloudflare's proxy layer, or any CDN-fronted WAF. The monitor matters in real incidents: 'blocked 2M requests, served users normally' is the report your boss wants.",
      tradeoff: "WAF rules false-positive on legitimate-but-weird traffic, and inspection adds a little latency to every request. Teams tune rulesets continuously — an unmaintained WAF slowly becomes either a sieve or a wall.",
      next_step: "Extend 'verify at the door' to 'verify at every door' with Zero Trust Architecture.",
      connects_to: ["zero-trust-architecture"]
    },
    scene: {
      nodes: [
        {
          id: "sec-waf-vpc",
          type: "vpc",
          position: { x: 60, y: 200 },
          data: {
            label: "Protected Network",
            description: "VPC with WAF rules applied at the edge",
            config: { cpu: 4, ram: 16, cost: 80 }
          }
        },
        {
          id: "sec-waf-lb",
          type: "lb",
          position: { x: 290, y: 200 },
          data: {
            label: "WAF Ingress",
            description: "Inspects and filters inbound traffic before routing",
            config: { cpu: 4, ram: 8, cost: 130 }
          }
        },
        {
          id: "sec-waf-ec2",
          type: "ec2",
          position: { x: 540, y: 150 },
          data: {
            label: "App Cluster",
            description: "Protected compute behind WAF inspection",
            config: { cpu: 8, ram: 28, cost: 380 }
          }
        },
        {
          id: "sec-waf-monitor",
          type: "monitor",
          position: { x: 540, y: 290 },
          data: {
            label: "Threat Monitor",
            description: "Tracks blocked requests and latency under attack load",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 14,
            feedbackItems: 30,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "sw-1", source: "sec-waf-vpc", target: "sec-waf-lb", animated: true },
        { id: "sw-2", source: "sec-waf-lb", target: "sec-waf-ec2", animated: true },
        { id: "sw-3", source: "sec-waf-ec2", target: "sec-waf-monitor", animated: true }
      ]
    }
  },
  {
    id: "zero-trust-architecture",
    title: "Zero Trust Architecture",
    description: "Enforce mutual verification at every hop across a full five-tier infrastructure with strict latency and cost constraints.",
    xpReward: 270,
    category: "security",
    objectives: [
      { id: "sec-zt-full", label: "Build a fully verified path with all five infrastructure node types." },
      { id: "sec-zt-latency", label: "Keep latency below 125 ms with 99%+ uptime." }
    ],
    hints: [
      { id: "zero-trust-architecture-hint-1", text: "Zero trust requires every hop to be verified — all node types must be present." },
      { id: "zero-trust-architecture-hint-2", text: "Tune configs carefully to meet both latency and cost constraints." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.9,
      minimumUptime: 99,
      maximumTotalCost: 2200,
      maximumLatency: 125
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "sec-zt-full": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.9,
      "sec-zt-latency": ctx.uptime >= 99 && ctx.hasMonitor && ctx.totalCost <= 2200
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "An attacker phished one employee and then moved laterally through the flat internal network for six days — every internal service trusted every other internal service. The post-incident mandate from the board: nothing trusts anything by default, ever again.",
      role: "You're the architect translating 'zero trust' from a slide deck into an actual five-tier topology.",
      constraint: "Every hop must be verified — all five node types present and wired. And here's the catch: verification at every hop costs latency and money, so you must stay under 125 ms and $2,200.",
      question: "Can you make every connection mutually authenticated without the verification overhead eating your latency budget?"
    },
    activation: {
      prior_knowledge: "You've gated the edge (WAF) and scoped identity (IAM). Zero trust generalizes both: the perimeter is dead, every hop is a perimeter.",
      mental_model: "An airport, not an office building: clearing the entrance doesn't get you onto a plane. Every gate re-checks your boarding pass and ID — the Policy Gateway validates tokens, compute speaks mutual TLS, and the monitor watches for any unverified handshake.",
      misconception_warning: "Common mistake: zero trust as 'more firewalls'. It's identity verification per hop, not stronger walls — and the real engineering problem is the one this scenario forces: verification overhead vs latency/cost budgets."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: Zero Trust Network hosts per-segment identity enforcement; the Policy Gateway validates identity tokens before forwarding; Verified Compute speaks mutual TLS to the data tier; monitoring confirms uptime stays at 99%+ while every hop pays its verification tax under the 125 ms budget.",
      caption: "Five tiers, every edge authenticated, latency budget still met — that's the whole exam."
    },
    integration: {
      summary: "You built a topology where no hop is trusted by default and proved it can still meet production latency and cost budgets.",
      real_world: "This is BeyondCorp (Google's zero-trust model) and service-mesh mTLS (Istio/Linkerd) in practice. The latency-vs-verification tension you just tuned is the #1 reason real zero-trust rollouts take years.",
      tradeoff: "Per-hop verification adds operational weight: certificate rotation, token services, and debugging becomes 'which hop rejected whom'. The lateral-movement immunity is what you buy with that complexity.",
      next_step: "Apply boundary thinking at the network layer with Network Segmentation.",
      connects_to: ["network-segmentation"]
    },
    scene: {
      nodes: [
        {
          id: "sec-zt-vpc",
          type: "vpc",
          position: { x: 50, y: 200 },
          data: {
            label: "Zero Trust Network",
            description: "Network with per-segment identity enforcement",
            config: { cpu: 4, ram: 16, cost: 100 }
          }
        },
        {
          id: "sec-zt-lb",
          type: "lb",
          position: { x: 270, y: 200 },
          data: {
            label: "Policy Gateway",
            description: "Validates identity tokens before forwarding requests",
            config: { cpu: 4, ram: 8, cost: 130 }
          }
        },
        {
          id: "sec-zt-ec2",
          type: "ec2",
          position: { x: 500, y: 130 },
          data: {
            label: "Verified Compute",
            description: "Workloads authenticated via mutual TLS",
            config: { cpu: 10, ram: 32, cost: 500 }
          }
        },
        {
          id: "sec-zt-rds",
          type: "rds",
          position: { x: 500, y: 300 },
          data: {
            label: "Encrypted Store",
            description: "Database with at-rest and in-transit encryption enforced",
            config: { cpu: 6, ram: 32, cost: 440 }
          }
        },
        {
          id: "sec-zt-monitor",
          type: "monitor",
          position: { x: 760, y: 200 },
          data: {
            label: "Trust Auditor",
            description: "Continuous audit of authentication events and anomalies",
            config: { cpu: 4, ram: 12, cost: 110 },
            driftScore: 6,
            feedbackItems: 42,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "sz-1", source: "sec-zt-vpc", target: "sec-zt-lb", animated: true },
        { id: "sz-2", source: "sec-zt-lb", target: "sec-zt-ec2", animated: true },
        { id: "sz-3", source: "sec-zt-ec2", target: "sec-zt-rds", animated: true },
        { id: "sz-4", source: "sec-zt-ec2", target: "sec-zt-monitor", animated: true }
      ]
    }
  },
  {
    id: "network-segmentation",
    title: "Network Segmentation",
    description: "Isolate a DMZ layer from the internal app and DB — no direct DMZ-to-DB path allowed.",
    xpReward: 145,
    category: "security",
    objectives: [
      { id: "ns-dmz-path", label: "Route traffic through DMZ to internal app" },
      { id: "ns-db-isolated", label: "Only internal app connects to DB" }
    ],
    hints: [
      { id: "network-segmentation-hint-1", text: "DMZ acts as gateway; only one path from DMZ to internal app." },
      { id: "network-segmentation-hint-2", text: "Database is isolated; only internal app connects to it." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "rds"],
      minimumConnectionCoverage: 0.70,
      minimumUptime: 95,
      maximumTotalCost: 750,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "ns-dmz-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.70,
      "ns-db-isolated": ctx.hasRds && ctx.connectionCoverage >= 0.70
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A pentest report just landed: from the public web server, the testers reached the customer database in four minutes. Why? Everything sits on one flat network where every host can talk to every other host.",
      role: "You're carving that flat network into layers before the report becomes a breach headline.",
      constraint: "Public-facing services live in a DMZ. The database must have exactly one inbound path — from the internal app. A direct DMZ-to-DB edge means instant failure.",
      question: "How do you arrange the layers so compromising the public host wins the attacker nothing but a dead end?"
    },
    activation: {
      prior_knowledge: "You know VPCs and subnets exist. Segmentation is using them to enforce 'who may talk to whom' — the network as an access-control list.",
      mental_model: "A castle with concentric walls: the DMZ is the outer courtyard where visitors are received, the internal app is inside the second wall, and the database sits in the keep. Breaching the courtyard doesn't hand you the treasury.",
      misconception_warning: "Common mistake: a DMZ that can reach everything internal. The whole point is that the DMZ is *sacrificial* — designed to be compromised without giving onward paths. One convenience edge from DMZ to DB deletes the entire design."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: traffic enters the Segmented Network, terminates at the DMZ Host, which forwards only to the Internal App, which alone may reach the Isolated DB. Three edges in a strict chain — note what's absent: any DMZ-to-DB edge.",
      caption: "Segmentation is defined by the edges you refuse to draw."
    },
    integration: {
      summary: "You enforced layered isolation: a sacrificial public tier, a protected app tier, and a database with a single guarded path.",
      real_world: "This is the public/private subnet split in every production VPC, and the architecture PCI-DSS effectively mandates around cardholder data. The four-minute pentest path is killed by exactly this chain.",
      tradeoff: "Segmentation adds friction — every legitimate new flow needs a firewall rule and a review. That friction is the control working; flat networks are frictionless for attackers too.",
      next_step: "Lock down what the segments are protecting with Secrets Vault Management.",
      connects_to: ["secrets-vault-management"]
    },
    scene: {
      nodes: [
        {
          id: "ns-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Segmented Network",
            description: "Network with DMZ isolation",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "ns-dmz",
          type: "ec2",
          position: { x: 310, y: 200 },
          data: {
            label: "DMZ Host",
            description: "Demilitarized zone gateway",
            config: { cpu: 4, ram: 12, cost: 140 }
          }
        },
        {
          id: "ns-app",
          type: "ec2",
          position: { x: 540, y: 200 },
          data: {
            label: "Internal App",
            description: "Protected application",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "ns-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Isolated DB",
            description: "Database isolated from DMZ",
            config: { cpu: 4, ram: 16, cost: 220 }
          }
        }
      ],
      edges: [
        { id: "ns1", source: "ns-vpc", target: "ns-dmz", animated: true },
        { id: "ns2", source: "ns-dmz", target: "ns-app", animated: true },
        { id: "ns3", source: "ns-app", target: "ns-rds", animated: true }
      ]
    }
  },
  {
    id: "secrets-vault-management",
    title: "Secrets Vault Management",
    description: "Centralize secrets in a Vault server — all app traffic passes through vault for credential retrieval.",
    xpReward: 205,
    category: "security",
    objectives: [
      { id: "svm-vault-path", label: "Route app through vault for secrets" },
      { id: "svm-encrypted-store", label: "Connect vault to encrypted store" },
      { id: "svm-audit", label: "Attach audit monitor" }
    ],
    hints: [
      { id: "secrets-vault-management-hint-1", text: "All app traffic flows through vault for credential retrieval." },
      { id: "secrets-vault-management-hint-2", text: "Vault backs encrypted secrets in RDS." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 98,
      maximumTotalCost: 1200,
      maximumLatency: 170
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "svm-vault-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.72,
      "svm-encrypted-store": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "svm-audit": ctx.hasMonitor && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "grep -r 'password' across your repos just returned 137 hits. Database credentials live in env files, API keys in CI variables nobody rotates, and one production secret is in a Slack message from 2024. Rotation currently means a week of coordinated redeploys.",
      role: "You're centralizing all of it into a vault before the next leaked credential becomes an incident.",
      constraint: "Applications must fetch credentials through the vault at runtime — no secrets baked into apps. The vault backs onto an encrypted store, and every secret access must hit an audit trail.",
      question: "What topology makes 'rotate every credential today' a one-step operation instead of a week of redeploys?"
    },
    activation: {
      prior_knowledge: "You know apps need credentials and that hardcoding them is bad. A vault inverts the flow: apps authenticate to the vault and receive short-lived secrets on demand.",
      mental_model: "A bank's safe-deposit desk: customers (apps) prove identity at the desk (vault), a clerk fetches from the actual vault room (encrypted store), and every visit lands in the ledger (audit monitor). Nobody carries the vault-room key around.",
      misconception_warning: "Common mistake: a vault without audit. Centralizing secrets also centralizes risk — the audit trail is what turns 'the vault was accessed' from a mystery into a timeline. Skipping the monitor builds a better target, not better security."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the app authenticates to the Vault server for every credential retrieval; the vault reads from its encrypted backing store (RDS); the audit monitor records every access. Apps never hold long-lived secrets — they hold the ability to ask.",
      caption: "Apps don't carry keys; they carry permission to request keys."
    },
    integration: {
      summary: "You centralized secrets behind an authenticated vault with encrypted storage and a complete audit trail.",
      real_world: "This is HashiCorp Vault / AWS Secrets Manager architecture. Short-lived dynamic credentials mean a leaked secret expires in minutes, and rotation is a vault operation, not an org-wide fire drill.",
      tradeoff: "The vault becomes tier-zero infrastructure: if it's down, apps can't fetch credentials and may fail to start. Real deployments run vaults highly-available and cache leases — availability engineering is the tax on centralization.",
      next_step: "Test your security concepts in the IAM Fundamentals quiz.",
      connects_to: ["iam-fundamentals-quiz"]
    },
    scene: {
      nodes: [
        {
          id: "svm-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Secure Network",
            description: "Vault-managed network",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "svm-lb",
          type: "lb",
          position: { x: 310, y: 200 },
          data: {
            label: "Auth Gateway",
            description: "Authentication routing",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "svm-vault",
          type: "ec2",
          position: { x: 540, y: 100 },
          data: {
            label: "Vault Server",
            description: "Centralized secret management",
            config: { cpu: 6, ram: 18, cost: 220 }
          }
        },
        {
          id: "svm-app",
          type: "ec2",
          position: { x: 540, y: 300 },
          data: {
            label: "App Service",
            description: "Vault client application",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "svm-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Encrypted Store",
            description: "Encrypted secret backend",
            config: { cpu: 5, ram: 20, cost: 280 }
          }
        },
        {
          id: "svm-monitor",
          type: "monitor",
          position: { x: 780, y: 380 },
          data: {
            label: "Audit Monitor",
            description: "Vault access audit logging",
            config: { cpu: 3, ram: 10, cost: 100 }
          }
        }
      ],
      edges: [
        { id: "svm1", source: "svm-vpc", target: "svm-lb", animated: true },
        { id: "svm2", source: "svm-lb", target: "svm-vault", animated: true },
        { id: "svm3", source: "svm-lb", target: "svm-app", animated: true },
        { id: "svm4", source: "svm-vault", target: "svm-rds", animated: true },
        { id: "svm5", source: "svm-app", target: "svm-vault", animated: true },
        { id: "svm6", source: "svm-app", target: "svm-rds", animated: true },
        { id: "svm7", source: "svm-vault", target: "svm-monitor", animated: true }
      ]
    }
  }
];
