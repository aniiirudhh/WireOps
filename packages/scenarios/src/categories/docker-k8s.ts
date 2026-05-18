import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const dockerK8sScenarios: ScenarioCard[] = [
  {
    id: "dockerized-service-rollout",
    title: "Dockerized Service Rollout",
    description: "Package a service into containers, expose it through an ingress path, and keep storage attached.",
    xpReward: 150,
    category: "docker-k8s",
    objectives: [
      { id: "docker-service-path", label: "Create the runtime path from ingress into the container host" },
      { id: "docker-persistence", label: "Keep state outside the container lifecycle so the rollout does not lose data" }
    ],
    hints: [
      { id: "dockerized-service-rollout-hint-1", text: "The container host is where the packaged app actually runs. Traffic still needs a clear ingress path before it reaches that runtime." },
      { id: "dockerized-service-rollout-hint-2", text: "Containers are replaceable. Persistent state has to live outside the rollout unit or every redeploy becomes a data-loss event." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.75,
      minimumUptime: 97,
      maximumTotalCost: 1500,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "docker-service-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75,
      "docker-persistence": ctx.hasRds && ctx.totalCost <= 1500
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your team has a working monolith on a VM, but now it needs to ship the service as a containerized workload without losing the database every time the app is restarted or redeployed.",
      role: "You're the platform engineer turning a simple service into a containerized deployment path that the team can actually ship safely.",
      constraint: "The rollout must keep ingress explicit, package the runtime cleanly, and treat storage as something that survives container replacement.",
      question: "How do you wire the service so traffic reaches the container host correctly while persistent data remains outside the replaceable app runtime?"
    },
    activation: {
      prior_knowledge: "You should know that containers are meant to be disposable runtime units, and that production traffic still needs a clear entry point and a separate persistence strategy.",
      mental_model: "Think of the container like a replaceable appliance: the power outlet and front door stay put, and the pantry is not stored inside the appliance itself.",
      misconception_warning: "Common mistake: treating the container like a tiny VM that should also own the durable application state. That works until the first restart or redeploy."
    },
    demonstration: {
      type: "before_state",
      content: "Broken setup: users hit a single host directly, the app process and its state live together, and every rollout is risky because the runtime and the data are tangled. Containerizing the app without separating persistence just repackages the old problem.",
      caption: "The goal is not just 'put it in a container.' The goal is a clean ingress-to-runtime path plus storage that outlives the container."
    },
    integration: {
      summary: "You converted a basic service into a container-friendly architecture with a clear ingress path and persistence that survives runtime replacement.",
      real_world: "This is the first habit teams need when moving from pets-on-VMs to containerized delivery. Most early container failures come from shipping apps correctly but handling state incorrectly.",
      tradeoff: "Containerizing the app makes rollout and replacement easier, but it forces you to be explicit about where state lives and how traffic enters the system.",
      next_step: "Once one service can be containerized safely, learn how Docker networking choices affect where and how containers communicate in Classify Docker Networking Modes.",
      connects_to: ["classify-docker-networking"]
    },
    scene: {
      nodes: [
        {
          id: "dk-vpc",
          type: "vpc",
          position: { x: 70, y: 210 },
          data: {
            label: "Container Network",
            description: "Network boundary for the Dockerized service",
            config: { cpu: 2, ram: 8, cost: 35 }
          }
        },
        {
          id: "dk-lb",
          type: "lb",
          position: { x: 320, y: 210 },
          data: {
            label: "Ingress Proxy",
            description: "Routes traffic into the containerized workload",
            config: { cpu: 2, ram: 6, cost: 70 }
          }
        },
        {
          id: "dk-ec2",
          type: "ec2",
          position: { x: 590, y: 150 },
          data: {
            label: "Docker Host",
            description: "Runs the packaged service image",
            config: { cpu: 6, ram: 20, cost: 180 }
          }
        },
        {
          id: "dk-rds",
          type: "rds",
          position: { x: 590, y: 300 },
          data: {
            label: "Persistent Volume DB",
            description: "Represents stateful storage that survives deployments",
            config: { cpu: 4, ram: 18, cost: 210 }
          }
        }
      ],
      edges: [
        { id: "dk-1", source: "dk-vpc", target: "dk-lb", animated: true },
        { id: "dk-2", source: "dk-lb", target: "dk-ec2", animated: true },
        { id: "dk-3", source: "dk-ec2", target: "dk-rds", animated: true }
      ]
    }
  },
  {
    id: "kubernetes-horizontal-scaling",
    title: "Kubernetes Horizontal Scaling",
    description: "Balance ingress, runtime capacity, and observability for a scaled Kubernetes-style service path.",
    xpReward: 250,
    category: "docker-k8s",
    objectives: [
      { id: "k8s-scale-path", label: "Create a traffic path that can fan out across multiple workload replicas" },
      { id: "k8s-observability", label: "Place scaling signals where operators can validate whether the workload should expand or contract" }
    ],
    hints: [
      { id: "kubernetes-horizontal-scaling-hint-1", text: "Horizontal scaling only works if traffic can be spread across more than one worker. Design the path so adding replicas changes real capacity, not just the diagram." },
      { id: "kubernetes-horizontal-scaling-hint-2", text: "Autoscaling without feedback is guesswork. Put monitoring close enough to the workload path that latency and pressure can actually be observed." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "monitor"],
      minimumConnectionCoverage: 0.8,
      maximumDrift: 20,
      minimumUptime: 99,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "k8s-scale-path": ctx.hasRequiredNodeTypes && ctx.ec2Count >= 2,
      "k8s-observability": ctx.hasMonitor && ctx.uptime >= 99
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your Kubernetes service works at steady load, but every product launch turns it into a scramble. The team can add replicas manually, yet they have not built a clear architecture for distributing traffic and validating whether scaling is helping.",
      role: "You're the SRE designing a horizontally scalable service path before the next traffic surge.",
      constraint: "The architecture must support multiple workers behind ingress and include observable signals so scaling can be judged rather than guessed.",
      question: "How do you wire ingress, worker capacity, and observability so the system can scale out safely when traffic climbs?"
    },
    activation: {
      prior_knowledge: "You should know that horizontal scaling means adding more workload replicas, and that scaling decisions only make sense when you can see utilization and user-facing symptoms.",
      mental_model: "Think of ingress as the dispatcher, workers as the service lanes, and observability as the dashboard that tells you whether opening more lanes actually reduced the line.",
      misconception_warning: "Common mistake: assuming more replicas automatically improve the user experience. If traffic is not distributed correctly or the bottleneck is somewhere else, extra replicas only add cost."
    },
    demonstration: {
      type: "before_state",
      content: "Current pain: one ingress path feeds a limited worker pool, and the team reacts to incidents by adding capacity without clear telemetry. Sometimes latency drops, sometimes it does not, because the architecture has no explicit scaling feedback loop.",
      caption: "A scalable Kubernetes path needs both horizontal fan-out and clear runtime signals."
    },
    integration: {
      summary: "You designed the core shape of a horizontally scalable Kubernetes service: ingress that can distribute load, a worker pool that can expand, and observability that explains whether scaling is working.",
      real_world: "This is the architectural foundation behind HPAs, service SLO tuning, and many production autoscaling policies. Teams that skip the feedback layer often scale blindly and still miss performance goals.",
      tradeoff: "More workers and more telemetry improve resilience and decision quality, but they also cost more and add operational surface area.",
      next_step: "Once one cluster scales well, step up to the advanced problem of coordinating traffic and state across multiple clusters in Multi-Cluster Federation.",
      connects_to: ["multi-cluster-federation"]
    },
    scene: {
      nodes: [
        {
          id: "k8s-vpc",
          type: "vpc",
          position: { x: 60, y: 210 },
          data: {
            label: "Cluster Network",
            description: "Represents the cluster boundary and service network",
            config: { cpu: 3, ram: 10, cost: 55 }
          }
        },
        {
          id: "k8s-lb",
          type: "lb",
          position: { x: 320, y: 210 },
          data: {
            label: "Ingress Controller",
            description: "Distributes traffic across the service replicas",
            config: { cpu: 4, ram: 8, cost: 120 }
          }
        },
        {
          id: "k8s-ec2",
          type: "ec2",
          position: { x: 610, y: 150 },
          data: {
            label: "Worker Pool",
            description: "Represents the horizontally scaling workload replicas",
            config: { cpu: 10, ram: 32, cost: 360 }
          }
        },
        {
          id: "k8s-monitor",
          type: "monitor",
          position: { x: 610, y: 310 },
          data: {
            label: "Autoscaling Signals",
            description: "Tracks utilization and drift-like runtime pressure",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 16,
            feedbackItems: 8,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "k8s-1", source: "k8s-vpc", target: "k8s-lb", animated: true },
        { id: "k8s-2", source: "k8s-lb", target: "k8s-ec2", animated: true },
        { id: "k8s-3", source: "k8s-ec2", target: "k8s-monitor", animated: true }
      ]
    }
  },
  {
    id: "kubernetes-config-secrets",
    title: "Kubernetes Config & Secrets",
    description: "Manage app configuration safely: wire a config server and secrets backend through K8s ingress.",
    xpReward: 185,
    category: "docker-k8s",
    objectives: [
      { id: "kcs-ingress", label: "Route ingress to both the application path and the configuration path it depends on" },
      { id: "kcs-secrets", label: "Keep configuration and application runtime connected to the secrets source instead of hardcoding credentials" }
    ],
    hints: [
      { id: "kubernetes-config-secrets-hint-1", text: "The app path is not enough on its own. If configuration is part of startup or runtime behavior, ingress and service routing need to respect that dependency chain." },
      { id: "kubernetes-config-secrets-hint-2", text: "Secrets should be sourced from a managed backend, not duplicated into every workload by hand. Wire the trust path, not just the request path." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.78,
      minimumUptime: 97,
      maximumTotalCost: 950,
      maximumLatency: 170
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "kcs-ingress": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.70,
      "kcs-secrets": ctx.hasRds && ctx.connectionCoverage >= 0.78
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A team has containerized its app, but configuration and secrets handling is still sloppy. Some values are baked into images, some are copied manually into manifests, and no one can explain the dependency path when a secret rotates.",
      role: "You're the platform engineer cleaning up how app config and sensitive data flow through a Kubernetes deployment.",
      constraint: "The service must route traffic correctly, but it also has to retrieve configuration and secrets through explicit, auditable paths rather than hidden environment drift.",
      question: "How do you wire ingress, configuration, application runtime, and secret storage so the app can start and run safely?"
    },
    activation: {
      prior_knowledge: "You should know that configuration and secrets are not the same thing, and that Kubernetes apps often depend on both before they can serve traffic correctly.",
      mental_model: "Think of config as the instructions binder and secrets as the vault key. The app needs both, but they should not be stored or distributed the same way.",
      misconception_warning: "Common mistake: treating secrets as just another config file. Sensitive data needs a stronger source-of-truth path and a clearer trust boundary."
    },
    demonstration: {
      type: "before_state",
      content: "Messy setup: the app can receive traffic, but configuration is scattered and secrets are embedded in too many places. A password rotation would require manual edits across the stack, which is exactly the failure mode the architecture should prevent.",
      caption: "A secure Kubernetes app is not just reachable. Its configuration and secret dependencies are explicit and controlled."
    },
    integration: {
      summary: "You mapped the control path for config and secrets alongside the request path, which is a big step from 'the app runs' to 'the app is operable and secure.'",
      real_world: "Most platform teams eventually discover that bad config and secret handling causes more outages than the ingress layer itself. Clean dependency paths make rotations, restarts, and audits much easier.",
      tradeoff: "Separating config and secrets properly adds components and discipline, but it drastically reduces drift, manual edits, and dangerous credential sprawl.",
      next_step: "After understanding object roles and dependency paths, tune the actual workload resource boundaries in Configure Kubernetes Resources.",
      connects_to: ["configure-k8s-resources"]
    },
    scene: {
      nodes: [
        {
          id: "kcs-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Cluster Network",
            description: "K8s cluster network boundary",
            config: { cpu: 4, ram: 12, cost: 60 }
          }
        },
        {
          id: "kcs-lb",
          type: "lb",
          position: { x: 310, y: 200 },
          data: {
            label: "K8s Ingress",
            description: "Kubernetes ingress controller",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "kcs-config",
          type: "ec2",
          position: { x: 540, y: 100 },
          data: {
            label: "Config Server",
            description: "Centralized config management",
            config: { cpu: 4, ram: 12, cost: 140 }
          }
        },
        {
          id: "kcs-app",
          type: "ec2",
          position: { x: 540, y: 300 },
          data: {
            label: "App Pod",
            description: "Application container",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "kcs-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Secrets Backend",
            description: "Encrypted secrets database",
            config: { cpu: 5, ram: 20, cost: 240 }
          }
        }
      ],
      edges: [
        { id: "kcs1", source: "kcs-vpc", target: "kcs-lb", animated: true },
        { id: "kcs2", source: "kcs-lb", target: "kcs-config", animated: true },
        { id: "kcs3", source: "kcs-lb", target: "kcs-app", animated: true },
        { id: "kcs4", source: "kcs-config", target: "kcs-rds", animated: true },
        { id: "kcs5", source: "kcs-app", target: "kcs-rds", animated: true }
      ]
    }
  },
  {
    id: "multi-cluster-federation",
    title: "Multi-Cluster Federation",
    description: "Federate two K8s clusters under a single ingress with cross-cluster traffic monitoring.",
    xpReward: 265,
    category: "docker-k8s",
    objectives: [
      { id: "mcf-federate", label: "Route both clusters through a shared federation entry layer" },
      { id: "mcf-shared-state", label: "Keep both clusters attached to the same state authority" },
      { id: "mcf-observe", label: "Place monitoring where operators can see cross-cluster health instead of isolated node signals" }
    ],
    hints: [
      { id: "multi-cluster-federation-hint-1", text: "Federation only helps if the ingress layer can actually hand traffic to more than one cluster. Do not leave one cluster visually present but operationally disconnected." },
      { id: "multi-cluster-federation-hint-2", text: "Cross-cluster architectures fall apart if every cluster invents its own truth. Shared state and shared health visibility are what make federation coherent." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 98,
      maximumTotalCost: 2200,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "mcf-federate": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.70,
      "mcf-shared-state": ctx.hasRds && ctx.connectionCoverage >= 0.78,
      "mcf-observe": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your primary cluster can no longer carry the reliability target alone. Leadership wants a multi-cluster design that can keep serving traffic if one cluster degrades, but the current diagrams treat the second cluster like a backup doodle instead of an actively coordinated peer.",
      role: "You're the platform architect turning a single-cluster platform into a federated multi-cluster system.",
      constraint: "Traffic must reach both clusters through a coherent ingress path, state cannot diverge between them, and operators need visibility across the whole federation rather than per-cluster blind spots.",
      question: "How do you wire two clusters into one usable system instead of two adjacent islands?"
    },
    activation: {
      prior_knowledge: "You should know that multi-cluster systems add resilience only if routing, state, and observability are coordinated across the boundary. Simply having two clusters is not the same thing as federating them.",
      mental_model: "Think of federation like running two airport terminals under one control tower. Passengers need a shared entry system, planes need a shared source of schedule truth, and operators need one board that shows the whole airport, not just one terminal.",
      misconception_warning: "Common mistake: treating the second cluster as a passive copy while still calling the system federated. Without shared routing and shared operating context, it is just a spare environment."
    },
    demonstration: {
      type: "before_state",
      content: "Half-finished design: a second cluster exists, but ingress still favors one side, the data path is ambiguous, and health visibility is fragmented. In a real incident that means traffic shifts slowly, state consistency becomes unclear, and operators argue from partial information.",
      caption: "A real federated platform needs cross-cluster routing, shared state authority, and cross-cluster observability."
    },
    integration: {
      summary: "You moved from single-cluster scaling to a federated platform design where traffic, state, and operational insight span multiple clusters intentionally.",
      real_world: "This is the kind of thinking behind regional resilience strategies, platform failover design, and large Kubernetes estates that cannot tolerate one-cluster assumptions anymore.",
      tradeoff: "Federation improves resilience and flexibility, but it adds coordination cost, more failure modes, and a much higher bar for observability and state management.",
      next_step: "After building the advanced system view, loop back to strengthen your Kubernetes vocabulary and object model if any layer still feels fuzzy.",
      connects_to: ["kubernetes-concepts-quiz"]
    },
    scene: {
      nodes: [
        {
          id: "mcf-vpc",
          type: "vpc",
          position: { x: 80, y: 250 },
          data: {
            label: "Federation Network",
            description: "Multi-cluster network boundary",
            config: { cpu: 4, ram: 16, cost: 80 }
          }
        },
        {
          id: "mcf-lb",
          type: "lb",
          position: { x: 310, y: 250 },
          data: {
            label: "Federation Ingress",
            description: "Cross-cluster traffic routing",
            config: { cpu: 4, ram: 10, cost: 140 }
          }
        },
        {
          id: "mcf-cluster-a",
          type: "ec2",
          position: { x: 540, y: 130 },
          data: {
            label: "Cluster A",
            description: "First federated cluster",
            config: { cpu: 8, ram: 28, cost: 320 }
          }
        },
        {
          id: "mcf-cluster-b",
          type: "ec2",
          position: { x: 540, y: 370 },
          data: {
            label: "Cluster B",
            description: "Second federated cluster",
            config: { cpu: 8, ram: 28, cost: 320 }
          }
        },
        {
          id: "mcf-rds",
          type: "rds",
          position: { x: 780, y: 130 },
          data: {
            label: "Shared State Store",
            description: "Cross-cluster state persistence",
            config: { cpu: 6, ram: 32, cost: 380 }
          }
        },
        {
          id: "mcf-monitor",
          type: "monitor",
          position: { x: 780, y: 370 },
          data: {
            label: "Cross-Cluster Monitor",
            description: "Federation health tracking",
            config: { cpu: 4, ram: 14, cost: 140 }
          }
        }
      ],
      edges: [
        { id: "mcf1", source: "mcf-vpc", target: "mcf-lb", animated: true },
        { id: "mcf2", source: "mcf-lb", target: "mcf-cluster-a", animated: true },
        { id: "mcf3", source: "mcf-lb", target: "mcf-cluster-b", animated: true },
        { id: "mcf4", source: "mcf-cluster-a", target: "mcf-rds", animated: true },
        { id: "mcf5", source: "mcf-cluster-b", target: "mcf-rds", animated: true },
        { id: "mcf6", source: "mcf-cluster-a", target: "mcf-monitor", animated: true },
        { id: "mcf7", source: "mcf-cluster-b", target: "mcf-monitor", animated: true }
      ]
    }
  }
];
