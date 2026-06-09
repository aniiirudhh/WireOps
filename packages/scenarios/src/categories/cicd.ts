import type { ScenarioCard } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

export const cicdScenarios: ScenarioCard[] = [
  {
    id: "basic-pipeline-deploy",
    title: "Basic Pipeline Deploy",
    description: "Build a minimal CI/CD deployment path from compute through ingress to a persistent database.",
    xpReward: 150,
    category: "cicd",
    objectives: [
      { id: "cicd-easy-path", label: "Connect compute, load balancer, and database for a deployable pipeline." }
    ],
    hints: [
      { id: "basic-pipeline-deploy-hint-1", text: "A minimal deploy path needs compute behind ingress with a database attached." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "rds"],
      minimumConnectionCoverage: 0.65,
      minimumUptime: 95,
      maximumTotalCost: 700
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cicd-easy-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.65
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your team ships by copying files to a server over SSH. Last Friday someone deployed a half-built artifact and production was down for an hour. Leadership wants a real deployment path by next sprint.",
      role: "You're the engineer volunteering to set up the first proper pipeline.",
      constraint: "Keep it minimal — one build agent, one gateway, one database. No Kubernetes, no fleet. The goal is a repeatable path, not a platform.",
      question: "What is the smallest set of connected components that turns 'copy files and pray' into a deployable pipeline?"
    },
    activation: {
      prior_knowledge: "You know what a server, a load balancer, and a database do individually. This scenario is about putting them in the right order.",
      mental_model: "Think of a factory line: the build agent assembles the product, the release gateway is the quality-control door it must pass through, and the release DB is the logbook recording what shipped and when.",
      misconception_warning: "Common mistake: treating the database as optional. Without persisted deploy state you cannot answer 'what version is live right now?' — which is the first question in every incident."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: Build Agent produces an artifact, the Release Gateway routes validated releases onward, and the Release DB records pipeline metadata and deploy state. Each arrow is a handoff that can be checked.",
      caption: "A pipeline is just a chain of checkable handoffs."
    },
    integration: {
      summary: "You wired the minimum viable deployment path: compute that builds, ingress that gates, and storage that remembers.",
      real_world: "This is the skeleton inside every CI/CD product — Jenkins, GitHub Actions, GitLab CI all elaborate on exactly this chain. Teams that skip the state store are the ones that can't roll back.",
      tradeoff: "A single build agent is a bottleneck and a single point of failure. That's acceptable for a first pipeline; it stops being acceptable once multiple teams queue behind it.",
      next_step: "Add release safety on top of this path with Blue-Green Deployment.",
      connects_to: ["blue-green-deployment"]
    },
    scene: {
      nodes: [
        {
          id: "cicd-easy-ec2",
          type: "ec2",
          position: { x: 100, y: 200 },
          data: {
            label: "Build Agent",
            description: "Runs the pipeline build and deploy steps",
            config: { cpu: 4, ram: 16, cost: 160 }
          }
        },
        {
          id: "cicd-easy-lb",
          type: "lb",
          position: { x: 360, y: 200 },
          data: {
            label: "Release Gateway",
            description: "Routes validated releases to the live environment",
            config: { cpu: 2, ram: 4, cost: 60 }
          }
        },
        {
          id: "cicd-easy-rds",
          type: "rds",
          position: { x: 620, y: 200 },
          data: {
            label: "Release DB",
            description: "Stores pipeline metadata and deploy state",
            config: { cpu: 4, ram: 16, cost: 240 }
          }
        }
      ],
      edges: [
        { id: "ce-1", source: "cicd-easy-ec2", target: "cicd-easy-lb", animated: true },
        { id: "ce-2", source: "cicd-easy-lb", target: "cicd-easy-rds", animated: true }
      ]
    }
  },
  {
    id: "blue-green-deployment",
    title: "Blue-Green Deployment",
    description: "Simulate zero-downtime releases by balancing traffic between blue and green environments under monitoring.",
    xpReward: 210,
    category: "cicd",
    objectives: [
      { id: "cicd-bg-path", label: "Build a balanced two-environment path behind the load balancer." },
      { id: "cicd-bg-monitor", label: "Attach monitoring to validate traffic switching." }
    ],
    hints: [
      { id: "blue-green-deployment-hint-1", text: "Model blue and green as separate compute nodes behind one balancer." },
      { id: "blue-green-deployment-hint-2", text: "Monitor should sit on the active runtime path." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor"],
      minimumConnectionCoverage: 0.8,
      minimumUptime: 98,
      maximumTotalCost: 1500,
      maximumLatency: 140
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cicd-bg-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.8,
      "cicd-bg-monitor": ctx.hasMonitor && ctx.uptime >= 98
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Every release currently means a maintenance window at 2 AM. Customers in other timezones see the outage banner, and engineers see the inside of their eyelids. The CTO wants releases during business hours with zero downtime.",
      role: "You're designing the first zero-downtime release setup for the platform team.",
      constraint: "You can afford to run two full environments, but only one receives live traffic at a time — and you must be able to prove the switch worked.",
      question: "How do you release a new version while users keep hitting the old one until the instant you flip?"
    },
    activation: {
      prior_knowledge: "You understand load balancers route traffic and that two copies of an app can run side by side.",
      mental_model: "Blue-green is a railway switch: two parallel tracks (blue = current, green = candidate), one switch lever (the load balancer), and a signal box (the monitor) confirming the train arrived safely after you pull it.",
      misconception_warning: "Common mistake: thinking the value is in having two environments. The value is in the *switch being instant and reversible* — two environments without a monitored switchover is just double the cost."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the Traffic Switch (LB) fronts both Blue and Green environments. Live traffic flows to Blue; Green idles with the release candidate. The Switchover Monitor watches error rates on the active path so a bad flip is detected in seconds, not in support tickets.",
      caption: "The monitor is what turns a traffic switch into a safe traffic switch."
    },
    integration: {
      summary: "You built a two-environment release path where switching traffic is instant, observable, and reversible.",
      real_world: "This is how AWS Elastic Beanstalk swaps environment URLs and how Kubernetes services flip selectors between deployments. The pattern survives because the rollback story is trivial: flip back.",
      tradeoff: "You pay for two full environments around release time. Teams with tight budgets often keep green scaled-down until the switch — cheaper, but the first minutes on green are then also a capacity test.",
      next_step: "Reduce the blast radius further by releasing to a traffic slice in Canary Release & Rollback.",
      connects_to: ["canary-release-rollback"]
    },
    scene: {
      nodes: [
        {
          id: "cicd-bg-lb",
          type: "lb",
          position: { x: 80, y: 210 },
          data: {
            label: "Traffic Switch",
            description: "Toggles live traffic between blue and green",
            config: { cpu: 4, ram: 8, cost: 110 }
          }
        },
        {
          id: "cicd-bg-ec2-blue",
          type: "ec2",
          position: { x: 340, y: 130 },
          data: {
            label: "Blue Environment",
            description: "Current stable production environment",
            config: { cpu: 8, ram: 28, cost: 380 }
          }
        },
        {
          id: "cicd-bg-ec2-green",
          type: "ec2",
          position: { x: 340, y: 300 },
          data: {
            label: "Green Environment",
            description: "New release candidate awaiting validation",
            config: { cpu: 8, ram: 28, cost: 380 }
          }
        },
        {
          id: "cicd-bg-monitor",
          type: "monitor",
          position: { x: 620, y: 210 },
          data: {
            label: "Switchover Monitor",
            description: "Validates traffic distribution and error rates during switch",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 12,
            feedbackItems: 18,
            autoRetrainReady: false
          }
        }
      ],
      edges: [
        { id: "cb-1", source: "cicd-bg-lb", target: "cicd-bg-ec2-blue", animated: true },
        { id: "cb-2", source: "cicd-bg-lb", target: "cicd-bg-ec2-green", animated: true },
        { id: "cb-3", source: "cicd-bg-ec2-blue", target: "cicd-bg-monitor", animated: true }
      ]
    }
  },
  {
    id: "canary-release-rollback",
    title: "Canary Release & Rollback",
    description: "Route a controlled percentage of traffic to a canary environment and verify rollback readiness.",
    xpReward: 260,
    category: "cicd",
    objectives: [
      { id: "cicd-can-path", label: "Route a small percentage of traffic through a canary compute node." },
      { id: "cicd-can-guard", label: "Keep latency and cost within safety thresholds." }
    ],
    hints: [
      { id: "canary-release-rollback-hint-1", text: "Use separate EC2 nodes to represent stable and canary workloads." },
      { id: "canary-release-rollback-hint-2", text: "Monitor and database must both be connected for rollback readiness." }
    ],
    successCriteria: {
      requiredNodeTypes: ["ec2", "lb", "monitor", "rds"],
      minimumConnectionCoverage: 0.85,
      minimumUptime: 99,
      maximumTotalCost: 2000,
      maximumLatency: 130
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "cicd-can-path": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.85,
      "cicd-can-guard": ctx.uptime >= 99 && ctx.hasMonitor && ctx.hasRds
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Your blue-green setup works, but a bad release still hits 100% of users the moment you flip. Last month a memory leak passed staging and took the whole green environment down twenty minutes after switchover.",
      role: "You're the release engineer who has to make 'bad release' mean '2% of users saw an error', not 'everyone did'.",
      constraint: "The canary gets a small traffic slice, must be watched independently, and rollback state must be persisted — if the canary dies, you need to restore in seconds.",
      question: "How do you structure traffic and state so a failing release hurts a slice of users for a minute instead of all of them for an hour?"
    },
    activation: {
      prior_knowledge: "You've built blue-green switching; this extends it. You know LBs can split traffic by percentage, not just all-or-nothing.",
      mental_model: "The canary in the coal mine: send a small, expendable scout ahead. The Canary Router decides the slice, the Watchdog watches the scout's vital signs, and the Rollback Store is the rope to pull everything back instantly.",
      misconception_warning: "Common mistake: shipping a canary without independent monitoring. If the canary's errors blend into aggregate metrics, a 2% slice failing looks like noise — the whole point is a *separate* signal for the canary path."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the Canary Router sends ~95% of traffic to Stable Release and ~5% to Canary Release. The Canary Watchdog tracks error rate and latency on the canary slice only. The Rollback Store persists the state needed to revert the moment the watchdog complains.",
      caption: "Small slice, separate signal, instant rope back."
    },
    integration: {
      summary: "You built progressive delivery: a traffic-sliced release path with isolated canary monitoring and persisted rollback state.",
      real_world: "This is the mechanism behind Argo Rollouts, Flagger, and every 'release to 1% of users first' story from large platforms. Canary analysis is also where automated rollback decisions start.",
      tradeoff: "Canaries trade speed for safety — full rollout takes longer, and you need enough traffic for the slice to be statistically meaningful. Low-traffic services get little signal from a 5% canary.",
      next_step: "Secure the pipeline that produces these releases in Pipeline Security Scanning.",
      connects_to: ["pipeline-security-scan"]
    },
    scene: {
      nodes: [
        {
          id: "cicd-can-lb",
          type: "lb",
          position: { x: 60, y: 210 },
          data: {
            label: "Canary Router",
            description: "Splits traffic between stable and canary",
            config: { cpu: 4, ram: 8, cost: 120 }
          }
        },
        {
          id: "cicd-can-ec2-stable",
          type: "ec2",
          position: { x: 310, y: 130 },
          data: {
            label: "Stable Release",
            description: "Current production workload receiving most traffic",
            config: { cpu: 8, ram: 28, cost: 360 }
          }
        },
        {
          id: "cicd-can-ec2-canary",
          type: "ec2",
          position: { x: 310, y: 300 },
          data: {
            label: "Canary Release",
            description: "New version receiving a small traffic slice",
            config: { cpu: 6, ram: 20, cost: 260 }
          }
        },
        {
          id: "cicd-can-monitor",
          type: "monitor",
          position: { x: 580, y: 130 },
          data: {
            label: "Canary Watchdog",
            description: "Tracks error rates and latency on the canary slice",
            config: { cpu: 3, ram: 10, cost: 90 },
            driftScore: 9,
            feedbackItems: 14,
            autoRetrainReady: true
          }
        },
        {
          id: "cicd-can-rds",
          type: "rds",
          position: { x: 580, y: 300 },
          data: {
            label: "Rollback Store",
            description: "Persists state needed to roll back if canary fails",
            config: { cpu: 4, ram: 18, cost: 260 }
          }
        }
      ],
      edges: [
        { id: "cc-1", source: "cicd-can-lb", target: "cicd-can-ec2-stable", animated: true },
        { id: "cc-2", source: "cicd-can-lb", target: "cicd-can-ec2-canary", animated: true },
        { id: "cc-3", source: "cicd-can-ec2-stable", target: "cicd-can-monitor", animated: true },
        { id: "cc-4", source: "cicd-can-ec2-canary", target: "cicd-can-rds", animated: true }
      ]
    }
  },
  {
    id: "pipeline-security-scan",
    title: "Pipeline Security Scanning",
    description: "Add a security scan stage to a build pipeline: code flows through scanner before artifact storage.",
    xpReward: 195,
    category: "cicd",
    objectives: [
      { id: "pss-scan-stage", label: "Route builds through security scanner" },
      { id: "pss-artifact-store", label: "Store scanned artifacts in registry" }
    ],
    hints: [
      { id: "pipeline-security-scan-hint-1", text: "Build pipeline flows through scanner before artifact storage." },
      { id: "pipeline-security-scan-hint-2", text: "Scanner validates security posture before RDS artifact store." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds"],
      minimumConnectionCoverage: 0.80,
      minimumUptime: 97,
      maximumTotalCost: 1050,
      maximumLatency: 160
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "pss-scan-stage": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75,
      "pss-artifact-store": ctx.hasRds && ctx.connectionCoverage >= 0.80
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "A dependency with a known CVE shipped to production three times this quarter because nothing in the pipeline checks. The security team's 'process' is a spreadsheet and an apology. An audit is coming.",
      role: "You're adding the security stage the auditors will ask about — and that the developers won't be able to skip.",
      constraint: "Scanning must sit *in* the artifact path, not beside it. An artifact that bypasses the scanner must have no route to the registry.",
      question: "Where exactly in the build flow does the scanner go so that 'unscanned' physically cannot become 'deployed'?"
    },
    activation: {
      prior_knowledge: "You know what a build agent and an artifact registry are. SAST scans source; DAST probes the running build — both live between build and store.",
      mental_model: "Airport security: the gate (registry) is only reachable through the checkpoint (scanner). It doesn't matter how trustworthy the traveler is — there is simply no corridor that goes around the X-ray.",
      misconception_warning: "Common mistake: wiring the scanner as a parallel branch that merely *reports*. If the build agent has a direct edge to the artifact store, your scanner is decoration — topology is the enforcement."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: builds enter through the Build Gateway, the Build Agent produces the artifact, the Security Scanner is the only path onward, and only scanned artifacts reach the Artifact Store. The scanner is a mandatory hop, not an observer.",
      caption: "Enforcement by topology beats enforcement by policy doc."
    },
    integration: {
      summary: "You placed security scanning as an unavoidable stage between build and artifact storage.",
      real_world: "This is 'shift-left' made concrete: Snyk/Trivy/SonarQube gates in GitHub Actions or GitLab pipelines that block the publish step. Supply-chain frameworks like SLSA formalize exactly this 'no unscanned path' property.",
      tradeoff: "In-path scanning adds minutes to every build and occasionally blocks on false positives. Teams tune severity thresholds rather than removing the gate — a noisy gate gets bypassed, which is worse than a slow one.",
      next_step: "Scale from one pipeline to many environments with GitOps Multi-Env Deployment.",
      connects_to: ["gitops-multi-env"]
    },
    scene: {
      nodes: [
        {
          id: "pss-vpc",
          type: "vpc",
          position: { x: 80, y: 200 },
          data: {
            label: "Pipeline Network",
            description: "CI/CD pipeline network",
            config: { cpu: 2, ram: 8, cost: 40 }
          }
        },
        {
          id: "pss-lb",
          type: "lb",
          position: { x: 310, y: 200 },
          data: {
            label: "Build Gateway",
            description: "Build pipeline ingress",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "pss-build",
          type: "ec2",
          position: { x: 540, y: 100 },
          data: {
            label: "Build Agent",
            description: "Build execution host",
            config: { cpu: 8, ram: 24, cost: 280 }
          }
        },
        {
          id: "pss-scanner",
          type: "ec2",
          position: { x: 540, y: 300 },
          data: {
            label: "Security Scanner",
            description: "SAST/DAST security scanning",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "pss-rds",
          type: "rds",
          position: { x: 780, y: 200 },
          data: {
            label: "Artifact Store",
            description: "Scanned artifact registry",
            config: { cpu: 4, ram: 16, cost: 220 }
          }
        }
      ],
      edges: [
        { id: "pss1", source: "pss-vpc", target: "pss-lb", animated: true },
        { id: "pss2", source: "pss-lb", target: "pss-build", animated: true },
        { id: "pss3", source: "pss-lb", target: "pss-scanner", animated: true },
        { id: "pss4", source: "pss-build", target: "pss-scanner", animated: true },
        { id: "pss5", source: "pss-scanner", target: "pss-rds", animated: true }
      ]
    }
  },
  {
    id: "gitops-multi-env",
    title: "GitOps Multi-Env Deployment",
    description: "Deploy to staging and production independently through a GitOps controller with drift monitoring.",
    xpReward: 265,
    category: "cicd",
    objectives: [
      { id: "gme-controller-wired", label: "Wire GitOps controller to env router" },
      { id: "gme-envs-wired", label: "Route to staging and production" },
      { id: "gme-drift", label: "Attach drift monitor to controller" }
    ],
    hints: [
      { id: "gitops-multi-env-hint-1", text: "GitOps controller routes through LB to both staging and prod." },
      { id: "gitops-multi-env-hint-2", text: "Both environments share a state store (RDS)." }
    ],
    successCriteria: {
      requiredNodeTypes: ["vpc", "lb", "ec2", "rds", "monitor"],
      minimumConnectionCoverage: 0.82,
      minimumUptime: 98,
      maximumTotalCost: 2300,
      maximumLatency: 150
    } as ScenarioSuccessCriteria,
    objectiveResolver: ((ctx) => ({
      "gme-controller-wired": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.72,
      "gme-envs-wired": ctx.connectionCoverage >= 0.78,
      "gme-drift": ctx.hasMonitor && ctx.connectionCoverage >= 0.82
    })) as ObjectiveResolverFn,
    briefing: {
      situation: "Staging and production are deployed by different scripts maintained by different people, and they disagree. 'It worked in staging' has become a punchline. Someone hand-edited prod last week and nobody noticed for four days.",
      role: "You're introducing GitOps: one declarative source of truth, one controller that reconciles every environment against it.",
      constraint: "Staging and production deploy independently but from the same controller and shared state. Manual edits to either environment must surface as detected drift, not silent divergence.",
      question: "How do you arrange controller, environments, state, and monitoring so that 'what's in Git' and 'what's running' provably match?"
    },
    activation: {
      prior_knowledge: "You've built single-path pipelines; this inverts the model — instead of pushing deploys out, a controller continuously pulls environments toward the declared state.",
      mental_model: "A thermostat, not a remote control. You don't send 'turn on heating' commands (push); you declare 'this room is 21°C' and the controller (thermostat) keeps reconciling reality toward the declaration — and the drift monitor is the alarm when a window is open.",
      misconception_warning: "Common mistake: GitOps without drift detection. Reconciliation only fixes what the controller sees on its loop; the drift monitor is what tells *you* that someone keeps opening the window."
    },
    demonstration: {
      type: "reference_diagram",
      content: "Reference flow: the GitOps Controller reads declared state, routes deployments through the Env Router to Staging and Production independently, persists reconciliation state in the State Store shared by both environments, and the Drift Monitor watches the controller for declared-vs-actual divergence.",
      caption: "One source of truth, two environments, zero hand-edits that go unnoticed."
    },
    integration: {
      summary: "You modeled the full GitOps topology: declarative controller, independently-routed environments, shared state, drift detection.",
      real_world: "This is ArgoCD/Flux architecture almost literally — app-of-apps reconciling multiple target environments, with drift dashboards as the headline feature. It's also the audit answer: every prod change has a Git commit.",
      tradeoff: "The controller becomes critical infrastructure — if it's down, deploys stop (though running apps don't). And 'everything through Git' adds ceremony to emergency fixes; teams define break-glass procedures that re-reconcile afterwards.",
      next_step: "You've completed the CI/CD track's canvas scenarios — test your concepts in the CI/CD Fundamentals quiz.",
      connects_to: ["cicd-fundamentals-quiz"]
    },
    scene: {
      nodes: [
        {
          id: "gme-vpc",
          type: "vpc",
          position: { x: 80, y: 250 },
          data: {
            label: "GitOps Network",
            description: "GitOps deployment network",
            config: { cpu: 4, ram: 12, cost: 60 }
          }
        },
        {
          id: "gme-controller",
          type: "ec2",
          position: { x: 310, y: 250 },
          data: {
            label: "GitOps Controller",
            description: "Declarative config reconciliation",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "gme-lb",
          type: "lb",
          position: { x: 540, y: 150 },
          data: {
            label: "Env Router",
            description: "Environment routing layer",
            config: { cpu: 3, ram: 8, cost: 100 }
          }
        },
        {
          id: "gme-staging",
          type: "ec2",
          position: { x: 760, y: 100 },
          data: {
            label: "Staging Env",
            description: "Staging environment",
            config: { cpu: 6, ram: 16, cost: 200 }
          }
        },
        {
          id: "gme-prod",
          type: "ec2",
          position: { x: 760, y: 350 },
          data: {
            label: "Production Env",
            description: "Production environment",
            config: { cpu: 8, ram: 24, cost: 300 }
          }
        },
        {
          id: "gme-rds",
          type: "rds",
          position: { x: 540, y: 400 },
          data: {
            label: "State Store",
            description: "GitOps state persistence",
            config: { cpu: 5, ram: 20, cost: 280 }
          }
        },
        {
          id: "gme-monitor",
          type: "monitor",
          position: { x: 310, y: 420 },
          data: {
            label: "Drift Monitor",
            description: "GitOps drift detection",
            config: { cpu: 3, ram: 10, cost: 110 }
          }
        }
      ],
      edges: [
        { id: "gme1", source: "gme-vpc", target: "gme-controller", animated: true },
        { id: "gme2", source: "gme-controller", target: "gme-lb", animated: true },
        { id: "gme3", source: "gme-lb", target: "gme-staging", animated: true },
        { id: "gme4", source: "gme-lb", target: "gme-prod", animated: true },
        { id: "gme5", source: "gme-controller", target: "gme-rds", animated: true },
        { id: "gme6", source: "gme-staging", target: "gme-rds", animated: true },
        { id: "gme7", source: "gme-prod", target: "gme-rds", animated: true },
        { id: "gme8", source: "gme-controller", target: "gme-monitor", animated: true }
      ]
    }
  }
];
