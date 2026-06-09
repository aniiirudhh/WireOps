import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const platformEngineeringScenarios: ScenarioCard[] = [
  {
    id: "service-catalog-setup",
    title: "Service Catalog Setup",
    description: "Register a routable service in the internal catalog with network, compute, and ingress all connected.",
    xpReward: 130,
    category: "platform-engineering",
    objectives: [{ id: "pe-easy-path", label: "Register a service with VPC, compute, and load balancer." }],
    hints: [{ id: "service-catalog-setup-hint-1", text: "A service catalog entry needs the full network-to-compute path." }],
    successCriteria: {
      requiredNodeTypes: ["vpc", "ec2", "lb"],
      minimumConnectionCoverage: 0.7,
      minimumUptime: 95,
      maximumTotalCost: 600
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pe-easy-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.7
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Nobody knows what services exist. A team just spent two weeks building a PDF renderer that another team already runs. Onboarding a new service means asking around on Slack until someone remembers who owns the VPC.",
      role: "You're standing up the first entry in an internal service catalog — the template every future service will copy.",
      constraint: "A catalog entry isn't a wiki page; it's a *routable* service: shared network, compute, and an ingress endpoint, all wired. If it can't receive traffic, it isn't registered.",
      question: "What's the minimum infrastructure that turns 'a service exists' into 'a service is discoverable and callable'?"
    },
    activation: {
      prior_knowledge: "You know the VPC/LB/EC2 trio from cloud basics. Platform engineering reframes it: this trio becomes a reusable, self-service template rather than a one-off build.",
      mental_model: "A mall directory: the shared VPC is the mall, the load balancer is the directory entry that tells visitors where to go, and the compute is the actual shop. A shop missing from the directory might as well not exist.",
      misconception_warning: "Common mistake: thinking a catalog is documentation. A real service catalog is backed by live, routable infrastructure — the entry IS the endpoint, not a description of one."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the shared platform VPC hosts the service; the Service Endpoint (LB) makes it routable and discoverable; the Service Compute backs it. Registering = wiring these three. Every future catalog entry repeats this exact shape.",
      caption: "A catalog entry is infrastructure, not prose."
    },
    integration: {
      summary: "You created the golden-path template: network, endpoint, compute — the repeatable unit of a service catalog.",
      real_world: "This is Backstage's service catalog backed by real deployments, or AWS Service Catalog products. Platform teams measure success by how fast a new team can stamp out this template — minutes, not weeks.",
      tradeoff: "Templates standardize, which means they constrain. Teams with genuinely unusual needs will fight the golden path — good platforms make the template cover 90% and the escape hatch explicit.",
      next_step: "Automate how services get deployed onto this template with GitOps Workflow.",
      connects_to: ["gitops-workflow"]
    },
    scene: {
      nodes: [
        {
          id: "pe-easy-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Platform Network",
            description: "Shared VPC for catalog-registered services",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "pe-easy-lb",
          type: "lb",
          position: { x: 340, y: 200 },
          data: {
            label: "Service Endpoint",
            description: "Exposes the catalog entry as a routable endpoint",
            config: { cpu: 2, ram: 4, cost: 60 }
          }
        },
        {
          id: "pe-easy-ec2",
          type: "ec2",
          position: { x: 600, y: 200 },
          data: {
            label: "Catalog Service",
            description: "Compute backing the registered platform service",
            config: { cpu: 4, ram: 16, cost: 180 }
          }
        }
      ],
      edges: [
        { id: "pee-1", source: "pe-easy-vpc", target: "pe-easy-lb", animated: true },
        { id: "pee-2", source: "pe-easy-lb", target: "pe-easy-ec2", animated: true }
      ]
    }
  },
  {
    id: "gitops-workflow",
    title: "GitOps Workflow",
    description: "Model a GitOps reconciliation loop with compute, ingress, observability, and persistent state.",
    xpReward: 200,
    category: "platform-engineering",
    objectives: [
      { id: "pe-med-path", label: "Establish a GitOps pipeline with compute, ingress, and observability." },
      { id: "pe-med-uptime", label: "Maintain 98%+ uptime across the workflow path." }
    ],
    hints: [
      { id: "gitops-workflow-hint-1", text: "GitOps relies on declarative state — connect all runtime nodes." },
      { id: "gitops-workflow-hint-2", text: "Monitoring validates reconciliation health." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor", "rds"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1300,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pe-med-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "pe-med-uptime": ctx.uptime >= 98 && ctx.hasMonitor
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your platform's services deploy via a dozen bespoke scripts. When the platform team updates a base image, they file twelve tickets and wait. Config drift between what's declared and what's running is discovered by outage.",
      role: "You're wiring the platform's reconciliation loop: declared state in, converged infrastructure out.",
      constraint: "The loop needs all four runtime pieces connected — compute running the reconciler, ingress, persistent state, and observability proving 98%+ uptime through the path.",
      question: "What does a self-healing 'declared state wins' loop look like when you draw it as infrastructure?"
    },
    activation: {
      prior_knowledge: "If you completed GitOps Multi-Env in the CI/CD track, this is the platform-side view of the same idea: the loop itself as a service the platform owns.",
      mental_model: "An autopilot: the destination is declared (Git), the autopilot (reconciler compute) continuously corrects course, instruments (monitor) prove you're on track, and the flight recorder (persistent state) remembers every correction.",
      misconception_warning: "Common mistake: treating reconciliation as a deploy tool. It's a *continuous* loop — the value isn't the first deploy, it's the thousandth silent correction of drift you never had to notice."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the reconciler compute pulls declared state, applies it through the ingress path, persists loop state, and the monitor verifies the workflow holds 98%+ uptime. Every component is part of the loop; remove one and reconciliation goes blind, stateless, or unreachable.",
      caption: "The loop is the product: declare, converge, observe, remember."
    },
    integration: {
      summary: "You modeled the platform reconciliation loop with state, observability, and uptime guarantees.",
      real_world: "This is the platform team running ArgoCD/Flux *as a service* for product teams — the difference between 'we have GitOps' and 'GitOps is the paved road everyone is on'.",
      tradeoff: "A platform-owned loop centralizes power and failure: a bad base-template change now propagates everywhere automatically. Progressive rollout of platform changes becomes its own discipline.",
      next_step: "Assemble the full self-service experience in Internal Developer Platform.",
      connects_to: ["internal-dev-platform"]
    },
    scene: {
      nodes: [
        {
          id: "pe-med-ec2",
          type: "ec2",
          position: { x: 80, y: 210 },
          data: {
            label: "GitOps Agent",
            description: "Continuously reconciles desired and actual cluster state",
            config: { cpu: 6, ram: 20, cost: 240 }
          }
        },
        {
          id: "pe-med-lb",
          type: "lb",
          position: { x: 340, y: 210 },
          data: {
            label: "Sync Gateway",
            description: "Routes reconciliation traffic to target workloads",
            config: { cpu: 3, ram: 6, cost: 90 }
          }
        },
        {
          id: "pe-med-monitor",
          type: "monitor",
          position: { x: 600, y: 130 },
          data: {
            label: "Drift Detector",
            description: "Alerts when live state diverges from declared state",
            config: { cpu: 3, ram: 10, cost: 80 },
            driftScore: 11,
            feedbackItems: 20,
            autoRetrainReady: false
          }
        },
        {
          id: "pe-med-rds",
          type: "rds",
          position: { x: 600, y: 300 },
          data: {
            label: "State Store",
            description: "Persists the desired-state manifests and audit log",
            config: { cpu: 4, ram: 18, cost: 260 }
          }
        }
      ],
      edges: [
        { id: "pm-1", source: "pe-med-ec2", target: "pe-med-lb", animated: true },
        { id: "pm-2", source: "pe-med-lb", target: "pe-med-monitor", animated: true },
        { id: "pm-3", source: "pe-med-lb", target: "pe-med-rds", animated: true }
      ]
    }
  },
  {
    id: "internal-dev-platform",
    title: "Internal Developer Platform",
    description: "Build a production-grade IDP with the full infrastructure stack, tight latency, and cost governance.",
    xpReward: 260,
    category: "platform-engineering",
    objectives: [
      { id: "pe-hard-full", label: "Build a complete platform path with all five infrastructure node types." },
      { id: "pe-hard-guard", label: "Stay within cost and latency budgets at 99%+ uptime." }
    ],
    hints: [
      { id: "internal-dev-platform-hint-1", text: "An IDP needs network, compute, ingress, database, and observability." },
      { id: "internal-dev-platform-hint-2", text: "Balance resource configs to meet all three constraints simultaneously." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 2000,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pe-hard-full": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.85,
      "pe-hard-guard": ctx.uptime >= 99 && ctx.hasMonitor && ctx.totalCost <= 2000
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Developers wait four days for an environment. The 'platform' is a wiki page, three Slack channels, and a person named Dave. Dave is going on vacation. Leadership has approved building a real internal developer platform.",
      role: "You're the platform architect assembling the full self-service stack — the thing that replaces Dave.",
      constraint: "All five infrastructure tiers, fully wired, holding 99% uptime under a $2,000 budget. A platform that's down or over budget gets abandoned by its users faster than no platform at all.",
      question: "Can you assemble a complete, observable, budget-fit platform path that a developer can use without filing a ticket?"
    },
    activation: {
      prior_knowledge: "You've built the catalog template and the GitOps loop — this scenario composes them into the full platform: every tier present, every tier accountable to an SLO.",
      mental_model: "A vending machine versus a counter clerk: the IDP is the vending machine for infrastructure — developers select, the machine dispenses, nobody waits for Dave. The monitor is the service light that says the machine itself is healthy.",
      misconception_warning: "Common mistake: building the platform without an SLO for the platform. If developers can't trust it to be up, they rebuild their own shadow infrastructure — and now you maintain both."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the platform network hosts the full path — ingress, compute, data, monitoring — at 99% uptime within $2,000/month. The exam is composition under constraints: every tier wired AND the budget respected.",
      caption: "A platform earns adoption with reliability and loses it with a single bad week."
    },
    integration: {
      summary: "You composed a complete internal developer platform: self-service path, full observability, explicit cost ceiling.",
      real_world: "This is the Backstage + Kubernetes + golden-path stack that platform teams at Spotify, Airbnb, and others run. The uptime/cost constraint you just balanced is the actual job: platforms compete with 'just use AWS directly' on reliability and price.",
      tradeoff: "Platforms are products with one captive customer base — underinvest and devs route around you; overbuild and you're a cost center. The $2,000 ceiling in this scenario is that tension made concrete.",
      next_step: "Scale the platform to many teams with Multi-Tenant Platform.",
      connects_to: ["multi-tenant-platform"]
    },
    scene: {
      nodes: [
        {
          id: "pe-hard-vpc",
          type: "vpc",
          position: { x: 50, y: 200 },
          data: {
            label: "Platform VPC",
            description: "Isolated network for all IDP services and tooling",
            config: { cpu: 4, ram: 16, cost: 100 }
          }
        },
        {
          id: "pe-hard-lb",
          type: "lb",
          position: { x: 270, y: 200 },
          data: {
            label: "Developer Portal LB",
            description: "Fronts all self-service platform endpoints",
            config: { cpu: 4, ram: 8, cost: 130 }
          }
        },
        {
          id: "pe-hard-ec2",
          type: "ec2",
          position: { x: 510, y: 130 },
          data: {
            label: "Platform Services",
            description: "Core IDP services: scaffolding, pipelines, secrets",
            config: { cpu: 10, ram: 32, cost: 480 }
          }
        },
        {
          id: "pe-hard-rds",
          type: "rds",
          position: { x: 510, y: 300 },
          data: {
            label: "Platform DB",
            description: "Stores service templates, configs, and audit records",
            config: { cpu: 6, ram: 28, cost: 400 }
          }
        },
        {
          id: "pe-hard-monitor",
          type: "monitor",
          position: { x: 770, y: 200 },
          data: {
            label: "Platform Observability",
            description: "Unified metrics and alerting for all IDP components",
            config: { cpu: 4, ram: 12, cost: 110 },
            driftScore: 7,
            feedbackItems: 35,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "ph-1", source: "pe-hard-vpc", target: "pe-hard-lb", animated: true },
        { id: "ph-2", source: "pe-hard-lb", target: "pe-hard-ec2", animated: true },
        { id: "ph-3", source: "pe-hard-ec2", target: "pe-hard-rds", animated: true },
        { id: "ph-4", source: "pe-hard-ec2", target: "pe-hard-monitor", animated: true }
      ]
    }
  },
  {
    id: "multi-tenant-platform",
    title: "Multi-Tenant Platform",
    description: "Serve isolated tenant environments from a shared platform with per-tenant routing and monitoring.",
    xpReward: 275,
    category: "platform-engineering",
    objectives: [
      { id: "mtp-route-tenants", label: "Route both tenant clusters through platform router" },
      { id: "mtp-shared-db", label: "Connect tenants to shared tenant DB" },
      { id: "mtp-platform-monitor", label: "Attach platform-wide monitor" }
    ],
    hints: [
      { id: "multi-tenant-platform-hint-1", text: "Tenant router (LB) distributes traffic to tenant clusters." },
      { id: "multi-tenant-platform-hint-2", text: "Both tenants share same RDS and platform monitor." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 99,
      maximumTotalCost: 2600,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "mtp-route-tenants": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.72,
      "mtp-shared-db": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "mtp-platform-monitor": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your platform won. Eight teams use it — and each one currently gets a full copy of every component. The cloud bill tripled, and the platform team spends all week applying the same patch eight times.",
      role: "You're re-architecting for multi-tenancy: shared where cheap, isolated where it matters.",
      constraint: "Tenants route through shared ingress to their own compute, share a partitioned data layer, and one platform monitor watches everything. Tenant workloads must stay separate; platform plumbing must not be duplicated.",
      question: "Which components can tenants safely share, and which must each tenant own?"
    },
    activation: {
      prior_knowledge: "You've built the single-tenant platform. Multi-tenancy is a partitioning decision applied to each component: share, partition, or duplicate.",
      mental_model: "An apartment building, not a row of houses: shared lobby and utilities (ingress, monitoring), individual locked apartments (tenant compute), and one strong-walled storage basement with per-tenant cages (partitioned database).",
      misconception_warning: "Common mistake: sharing compute between tenants to save money. The shared/isolated line exists for a reason — noisy or compromised tenant compute affects neighbors directly, while shared *routing* with per-tenant targets is safe and cheap."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: one tenant router fans out to per-tenant compute; all tenants persist into a shared, partitioned state store; a single platform monitor watches the whole estate. Count the duplicated components: only compute. That's the design.",
      caption: "Duplicate the blast radius, share the plumbing."
    },
    integration: {
      summary: "You drew the share/isolate boundary: shared ingress, data, and observability; isolated per-tenant compute.",
      real_world: "This is Kubernetes namespaces-per-team with shared ingress controllers, or SaaS row-level tenancy in shared databases. Every multi-tenant pricing model in the industry rests on getting this boundary right.",
      tradeoff: "Shared layers mean shared failure: a bad ingress config now takes down all eight teams at once. Multi-tenancy trades blast-radius isolation for cost and operational efficiency — know which components you made systemic.",
      next_step: "Platform engineering canvas track complete — verify concepts in the Observability quiz.",
      connects_to: ["observability-concepts-quiz"]
    },
    scene: {
      nodes: [
        {
          id: "mtp-vpc",
          type: "vpc",
          position: { x: 80, y: 250 },
          data: {
            label: "Platform VPC",
            description: "Multi-tenant platform network",
            config: { cpu: 4, ram: 16, cost: 80 }
          }
        },
        {
          id: "mtp-lb",
          type: "lb",
          position: { x: 310, y: 250 },
          data: {
            label: "Tenant Router",
            description: "Per-tenant traffic routing",
            config: { cpu: 4, ram: 10, cost: 140 }
          }
        },
        {
          id: "mtp-tenant-a",
          type: "ec2",
          position: { x: 540, y: 130 },
          data: {
            label: "Tenant A Cluster",
            description: "Tenant A isolated cluster",
            config: { cpu: 8, ram: 24, cost: 320 }
          }
        },
        {
          id: "mtp-tenant-b",
          type: "ec2",
          position: { x: 540, y: 380 },
          data: {
            label: "Tenant B Cluster",
            description: "Tenant B isolated cluster",
            config: { cpu: 8, ram: 24, cost: 320 }
          }
        },
        {
          id: "mtp-rds",
          type: "rds",
          position: { x: 780, y: 250 },
          data: {
            label: "Tenant DB",
            description: "Shared multi-tenant database",
            config: { cpu: 8, ram: 32, cost: 480 }
          }
        },
        {
          id: "mtp-monitor",
          type: "monitor",
          position: { x: 780, y: 430 },
          data: {
            label: "Platform Monitor",
            description: "Platform-wide monitoring",
            config: { cpu: 4, ram: 14, cost: 140 }
          }
        }
      ],
      edges: [
        { id: "mtp1", source: "mtp-vpc", target: "mtp-lb", animated: true },
        { id: "mtp2", source: "mtp-lb", target: "mtp-tenant-a", animated: true },
        { id: "mtp3", source: "mtp-lb", target: "mtp-tenant-b", animated: true },
        { id: "mtp4", source: "mtp-tenant-a", target: "mtp-rds", animated: true },
        { id: "mtp5", source: "mtp-tenant-b", target: "mtp-rds", animated: true },
        { id: "mtp6", source: "mtp-tenant-a", target: "mtp-monitor", animated: true },
        { id: "mtp7", source: "mtp-tenant-b", target: "mtp-monitor", animated: true }
      ]
    }
  }
];
