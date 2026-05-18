import type { ScenarioCard, SliderChallengePayload, DnDChallengePayload } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

const classifyK8sComponents: ScenarioCard = {
  id: "classify-k8s-components",
  title: "Classify Kubernetes Components",
  description: "Organize Kubernetes objects by their operational responsibility.",
  xpReward: 170,
  category: "docker-k8s",
  modality: "dnd",
  objectives: [
    { id: "workload-classify", label: "Sort the objects that define or run application workloads" },
    { id: "network-classify", label: "Sort the objects that expose or route traffic" },
    { id: "config-classify", label: "Sort the objects that carry app configuration and secrets" }
  ],
  hints: [
    { id: "classify-k8s-components-hint-1", text: "Ask which object owns running application processes. If it creates, scales, or preserves pods, it belongs with workloads." },
    { id: "classify-k8s-components-hint-2", text: "Networking objects decide how traffic reaches pods. They are about discovery and routing, not application state." },
    { id: "classify-k8s-components-hint-3", text: "Config objects do not run code or route packets. They feed settings or secrets into the workload that does." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "workload-classify": (ctx.dndPlacements?.["workloads"] ?? []).includes("pod") && (ctx.dndPlacements?.["workloads"] ?? []).includes("deployment") && (ctx.dndPlacements?.["workloads"] ?? []).includes("statefulset"),
    "network-classify": (ctx.dndPlacements?.["networking"] ?? []).includes("service") && (ctx.dndPlacements?.["networking"] ?? []).includes("ingress"),
    "config-classify": (ctx.dndPlacements?.["configuration"] ?? []).includes("configmap") && (ctx.dndPlacements?.["configuration"] ?? []).includes("secret")
  })) as ObjectiveResolverFn,
  briefing: {
    situation: "Your team keeps drawing Kubernetes diagrams with every object thrown into the same box. During incidents, no one can quickly tell which object owns workload lifecycle, which one routes traffic, and which one only injects config.",
    role: "You're the platform mentor helping a new SRE build a clean mental model of the core Kubernetes object types.",
    constraint: "The goal is classification by responsibility, not memorizing YAML syntax. The learner should be able to reason about what each object does in a running cluster.",
    question: "Which Kubernetes objects belong to workloads, networking, and configuration when you think about how an app actually runs?"
  },
  activation: {
    prior_knowledge: "You should know that Kubernetes separates concerns: some objects run apps, some expose them, and some provide settings. You do not need to know every field on every object yet.",
    mental_model: "Think of the cluster like a small city: workloads are the buildings where work happens, networking is the road and sign system that gets people there, and configuration is the paperwork that tells each building how to operate.",
    misconception_warning: "Common mistake: grouping objects by how often developers edit them instead of by their runtime responsibility. An object can be edited often and still not belong to the workload layer."
  },
  demonstration: {
    type: "worked_example",
    content: "Example: a Service belongs in Networking, not Workloads. It does not run your application code or create pods. Its job is to provide a stable endpoint and route traffic to the pods that already exist.",
    caption: "Classify each object by the main system responsibility it owns."
  },
  integration: {
    summary: "You practiced one of the first real Kubernetes reasoning skills: separating workload control, traffic routing, and configuration instead of treating the cluster as one undifferentiated blob.",
    real_world: "Teams use this lens in incident response, onboarding, and manifest reviews. Clear ownership boundaries make it easier to find the broken layer when something fails under load.",
    tradeoff: "Classification simplifies reasoning, but some objects still interact across layers. The trick is to sort by primary responsibility first, then learn the cross-layer details after the foundation is solid.",
    next_step: "Now that the object roles are clear, tune how a real workload uses cluster capacity in Configure Kubernetes Resources.",
    connects_to: ["configure-k8s-resources"]
  },
  scene: {
    modality: "dnd",
    title: "Classify Kubernetes Components",
    description: "Sort Kubernetes objects into their functional categories.",
    dndItems: [
      { id: "pod", label: "Pod", description: "Smallest deployable unit" },
      { id: "deployment", label: "Deployment", description: "Manages replica sets" },
      { id: "statefulset", label: "StatefulSet", description: "Manages stateful apps" },
      { id: "service", label: "Service", description: "Network abstraction" },
      { id: "ingress", label: "Ingress", description: "External access rules" },
      { id: "configmap", label: "ConfigMap", description: "Configuration data" },
      { id: "secret", label: "Secret", description: "Sensitive configuration" }
    ],
    dndZones: [
      {
        id: "workloads",
        label: "Workloads",
        description: "Pods and workload controllers",
        acceptedItemIds: ["pod", "deployment", "statefulset"],
        maxItems: 3
      },
      {
        id: "networking",
        label: "Networking",
        description: "Service discovery and ingress",
        acceptedItemIds: ["service", "ingress"],
        maxItems: 2
      },
      {
        id: "configuration",
        label: "Configuration",
        description: "Configuration and secrets",
        acceptedItemIds: ["configmap", "secret"],
        maxItems: 2
      }
    ]
  } as DnDChallengePayload
};

const configureK8sResources: ScenarioCard = {
  id: "configure-k8s-resources",
  title: "Configure Kubernetes Resources",
  description: "Set CPU requests, memory limits, and replica count to keep a production service healthy under load.",
  xpReward: 190,
  category: "docker-k8s",
  modality: "slider",
  objectives: [
    { id: "cpu-request", label: "Reserve enough CPU so the scheduler places the pod on nodes that can actually run it" },
    { id: "memory-limit", label: "Leave enough memory headroom to prevent OOM kills during real spikes" },
    { id: "replica-count", label: "Keep enough replicas online for availability without wasting cluster capacity" }
  ],
  hints: [
    { id: "configure-k8s-resources-hint-1", text: "CPU request is a scheduling promise, not just a performance wish. Too low and the pod lands somewhere that cannot support it under contention." },
    { id: "configure-k8s-resources-hint-2", text: "Memory limit is the hard wall. If it sits below realistic peak usage, Kubernetes will restart the container instead of politely slowing it down." },
    { id: "configure-k8s-resources-hint-3", text: "Replica count is your availability lever. More replicas smooth failures and rollouts, but each one also burns node capacity and budget." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "cpu-request": (ctx.sliderValues?.["cpu-request"] ?? 0) >= 200 && (ctx.sliderValues?.["cpu-request"] ?? 0) <= 500,
    "memory-limit": (ctx.sliderValues?.["memory-limit"] ?? 0) >= 512 && (ctx.sliderValues?.["memory-limit"] ?? 0) <= 1024,
    "replica-count": (ctx.sliderValues?.["replica-count"] ?? 0) >= 2 && (ctx.sliderValues?.["replica-count"] ?? 0) <= 5
  })) as ObjectiveResolverFn,
  briefing: {
    situation: "Your payments service is getting throttled during lunch spikes, and every attempted fix has made something else worse. One team raised limits until the cluster got crowded, another dropped requests until the scheduler packed too many pods onto the same node, and a third just added replicas without checking cost.",
    role: "You're the SRE re-tuning the workload so it behaves well in a shared cluster.",
    constraint: "The pod must stay healthy under load, survive rolling updates, and remain a fair neighbor on nodes that also run other services.",
    question: "What CPU request, memory limit, and replica count give this deployment stability without turning it into a noisy or expensive cluster tenant?"
  },
  activation: {
    prior_knowledge: "You should know that requests affect scheduling, limits cap runtime usage, and replicas trade cost for resilience. You do not need to know the entire scheduler internals to tune these correctly.",
    mental_model: "Requests are your reservation, limits are your guardrail, and replicas are how many copies of the service you keep staffed on shift at the same time.",
    misconception_warning: "Common mistake: setting requests and limits equal by default. That removes burst headroom and often turns a stable service into an over-constrained one."
  },
  demonstration: {
    type: "extreme_case",
    content: "At CPU request=50m and 1 replica, the pod squeezes onto any node and gets throttled as soon as neighbors get busy. At memory limit=2048Mi and 10 replicas, the workload is stable but hogs cluster capacity and costs far more than its traffic justifies. The sweet spot is between under-reserved and over-provisioned.",
    caption: "You are tuning for stable scheduling, realistic peak headroom, and sane redundancy all at once."
  },
  integration: {
    summary: "You tuned the three Kubernetes levers that matter most for day-one workload health: scheduler reservation, runtime memory boundary, and replica-based availability.",
    real_world: "Right-sizing requests, limits, and replicas is a daily SRE and platform-engineering task in production clusters. Most capacity waste and many avoidable OOM incidents start with bad defaults here.",
    tradeoff: "Higher reservations and more replicas improve resilience, but they also reduce cluster packing efficiency and drive cost. Tighter limits and fewer replicas save resources, but they increase the odds of throttling, restarts, or weak rollout safety.",
    next_step: "Once one workload is sized correctly, zoom out to the whole traffic path and scaling signals in Kubernetes Horizontal Scaling.",
    connects_to: ["kubernetes-horizontal-scaling"]
  },
  scene: {
    modality: "slider",
    title: "Configure Kubernetes Resources",
    description: "Tune resource requests, limits, and replica count for a production deployment.",
    sliders: [
      {
        id: "cpu-request",
        label: "CPU Request",
        unit: "m",
        min: 50,
        max: 1000,
        step: 50,
        defaultValue: 200,
        targetMin: 200,
        targetMax: 500,
        description: "CPU millicores requested per pod"
      },
      {
        id: "memory-limit",
        label: "Memory Limit",
        unit: "Mi",
        min: 128,
        max: 2048,
        step: 128,
        defaultValue: 512,
        targetMin: 512,
        targetMax: 1024,
        description: "Maximum memory the container is allowed to use"
      },
      {
        id: "replica-count",
        label: "Replica Count",
        unit: "pods",
        min: 1,
        max: 10,
        step: 1,
        defaultValue: 3,
        targetMin: 2,
        targetMax: 5,
        description: "Number of pod replicas for the deployment"
      }
    ]
  } as SliderChallengePayload
};

const classifyDockerNetworking: ScenarioCard = {
  id: "classify-docker-networking",
  title: "Classify Docker Networking Modes",
  description: "Sort Docker network driver types into single-host and multi-host networking categories.",
  xpReward: 155,
  category: "docker-k8s",
  modality: "dnd",
  objectives: [
    { id: "single-host-classify", label: "Sort the drivers that stay inside one Docker host" },
    { id: "multi-host-classify", label: "Sort the drivers intended to span across hosts or host-level networking" }
  ],
  hints: [
    { id: "classify-docker-networking-hint-1", text: "Ask whether the driver assumes one daemon or whether it is designed to cross host boundaries. That is the first branching question." },
    { id: "classify-docker-networking-hint-2", text: "Do not confuse 'container can reach the network' with 'driver spans multiple machines.' Some drivers expose the host network directly but still remain single-host in scope." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "single-host-classify": (ctx.dndPlacements?.["single-host"] ?? []).includes("bridge") && (ctx.dndPlacements?.["single-host"] ?? []).includes("host") && (ctx.dndPlacements?.["single-host"] ?? []).includes("macvlan") && (ctx.dndPlacements?.["single-host"] ?? []).includes("none"),
    "multi-host-classify": (ctx.dndPlacements?.["multi-host"] ?? []).includes("overlay") && (ctx.dndPlacements?.["multi-host"] ?? []).includes("ipvlan")
  })) as ObjectiveResolverFn,
  briefing: {
    situation: "A teammate is trying to move a containerized app from a laptop setup to a multi-node environment, but they keep choosing Docker network modes by trial and error. The result is a lot of 'it worked locally' confusion.",
    role: "You're the container platform guide helping them sort network drivers by actual scope.",
    constraint: "The point is not memorizing every kernel detail. The point is understanding which drivers stay on one host and which are meant to support broader connectivity patterns.",
    question: "Which Docker networking modes belong to single-host setups, and which ones are meant for multi-host or host-level network designs?"
  },
  activation: {
    prior_knowledge: "You should know that containers need network connectivity, and that some Docker drivers isolate traffic while others expose it more directly. You do not need deep overlay internals for this classification step.",
    mental_model: "Think of bridge, host, and none like room layouts inside one building, while overlay and ipvlan are closer to transportation choices that connect across multiple buildings or the wider block.",
    misconception_warning: "Common mistake: assuming anything that sounds more advanced is automatically multi-host. Scope depends on what the driver is designed to connect, not on how fancy the name sounds."
  },
  demonstration: {
    type: "worked_example",
    content: "Example: bridge is Single-Host because it creates an isolated network local to one Docker daemon. Containers can talk to each other on that host, but the driver itself does not give you cross-node networking.",
    caption: "Classify by network scope, not by popularity or whether the container can reach the internet."
  },
  integration: {
    summary: "You clarified the network-scope decision that teams hit early when moving from local containers to clustered or host-integrated deployments.",
    real_world: "Choosing the wrong driver can make local prototypes misleading and cluster migrations painful. Platform teams use this classification instinct constantly when deciding whether a workload belongs on one host, in Swarm-style overlays, or in Kubernetes networking instead.",
    tradeoff: "Single-host drivers are simpler to reason about, but they do not solve cross-node communication. Multi-host or host-integrated approaches give more reach, but they add operational and security complexity.",
    next_step: "After understanding Docker’s basic network scope, map the next abstraction layer by classifying Kubernetes components.",
    connects_to: ["classify-k8s-components"]
  },
  scene: {
    modality: "dnd",
    title: "Classify Docker Networking Modes",
    description: "Drag each Docker network driver into its supported scope.",
    dndItems: [
      { id: "bridge", label: "bridge", description: "Default isolated network per container" },
      { id: "host", label: "host", description: "Container shares host network namespace" },
      { id: "overlay", label: "overlay", description: "Spans multiple Docker hosts (Swarm)" },
      { id: "macvlan", label: "macvlan", description: "Assigns MAC address for L2 access" },
      { id: "none", label: "none", description: "No networking attached" },
      { id: "ipvlan", label: "ipvlan", description: "IP-level multi-host network mode" }
    ],
    dndZones: [
      {
        id: "single-host",
        label: "Single-Host",
        description: "Drivers that work within a single Docker daemon",
        acceptedItemIds: ["bridge", "host", "macvlan", "none"],
        maxItems: 4
      },
      {
        id: "multi-host",
        label: "Multi-Host",
        description: "Drivers that span multiple Docker nodes",
        acceptedItemIds: ["overlay", "ipvlan"],
        maxItems: 3
      }
    ]
  } as DnDChallengePayload
};

export const dockerK8sChallengeScenarios: ScenarioCard[] = [
  configureK8sResources,
  classifyK8sComponents,
  classifyDockerNetworking
];
