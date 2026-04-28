import type { ScenarioCard, SliderChallengePayload, DnDChallengePayload } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

const configureAutoScaling: ScenarioCard = {
  id: "configure-auto-scaling",
  title: "Configure Auto-Scaling",
  description: "Tune autoscaling parameters for an e-commerce platform to handle baseline load while staying within budget.",
  xpReward: 160,
  objectives: [
    { id: "min-instances", label: "Set minimum instances to handle baseline load" },
    { id: "max-instances", label: "Set maximum instances within cost budget" },
    { id: "cpu-target", label: "Configure CPU target for efficiency" }
  ],
  hints: [
    { id: "configure-auto-scaling-hint-1", text: "Minimum instances should cover your baseline traffic needs." },
    { id: "configure-auto-scaling-hint-2", text: "Maximum instances prevent runaway scaling costs." },
    { id: "configure-auto-scaling-hint-3", text: "CPU target balances performance and resource efficiency." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "min-instances": (ctx.sliderValues?.["min-instances"] ?? 0) >= 2 && (ctx.sliderValues?.["min-instances"] ?? 0) <= 5,
    "max-instances": (ctx.sliderValues?.["max-instances"] ?? 0) >= 8 && (ctx.sliderValues?.["max-instances"] ?? 0) <= 15,
    "cpu-target": (ctx.sliderValues?.["cpu-target"] ?? 0) >= 65 && (ctx.sliderValues?.["cpu-target"] ?? 0) <= 80
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "slider",
  scene: {
    modality: "slider",
    title: "Configure Auto-Scaling",
    description: "Adjust the following parameters to handle baseline traffic while optimizing costs.",
    sliders: [
      {
        id: "min-instances",
        label: "Min Instances",
        unit: "instances",
        min: 1,
        max: 10,
        step: 1,
        defaultValue: 2,
        targetMin: 2,
        targetMax: 5,
        description: "Minimum number of instances to maintain during low traffic periods"
      },
      {
        id: "max-instances",
        label: "Max Instances",
        unit: "instances",
        min: 5,
        max: 20,
        step: 1,
        defaultValue: 10,
        targetMin: 8,
        targetMax: 15,
        description: "Maximum number of instances during peak traffic"
      },
      {
        id: "cpu-target",
        label: "CPU Target",
        unit: "%",
        min: 30,
        max: 90,
        step: 5,
        defaultValue: 70,
        targetMin: 65,
        targetMax: 80,
        description: "Target CPU utilization percentage for scaling decisions"
      }
    ]
  } as SliderChallengePayload
};

const configureCdnParameters: ScenarioCard = {
  id: "configure-cdn-parameters",
  title: "Configure CDN Parameters",
  description: "Optimize CDN caching and failover settings for global content delivery.",
  xpReward: 180,
  objectives: [
    { id: "cache-ttl", label: "Set cache TTL appropriately" },
    { id: "failover-timeout", label: "Configure origin failover timeout" },
    { id: "edge-distribution", label: "Set geographic distribution" }
  ],
  hints: [
    { id: "configure-cdn-parameters-hint-1", text: "Shorter TTL refreshes content more often but uses more bandwidth." },
    { id: "configure-cdn-parameters-hint-2", text: "Failover timeout determines how quickly to switch to backup origin." },
    { id: "configure-cdn-parameters-hint-3", text: "Edge distribution balances global availability with latency." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "cache-ttl": (ctx.sliderValues?.["cache-ttl"] ?? 0) >= 1800 && (ctx.sliderValues?.["cache-ttl"] ?? 0) <= 7200,
    "failover-timeout": (ctx.sliderValues?.["failover-timeout"] ?? 0) >= 3 && (ctx.sliderValues?.["failover-timeout"] ?? 0) <= 10,
    "edge-distribution": (ctx.sliderValues?.["edge-distribution"] ?? 0) >= 40 && (ctx.sliderValues?.["edge-distribution"] ?? 0) <= 60
  })) as ObjectiveResolverFn,
  category: "networking",
  modality: "slider",
  scene: {
    modality: "slider",
    title: "Configure CDN Parameters",
    description: "Fine-tune CDN settings to optimize for global performance and availability.",
    sliders: [
      {
        id: "cache-ttl",
        label: "Cache TTL",
        unit: "seconds",
        min: 60,
        max: 86400,
        step: 300,
        defaultValue: 3600,
        targetMin: 1800,
        targetMax: 7200,
        description: "How long content is cached at edge locations before checking origin"
      },
      {
        id: "failover-timeout",
        label: "Failover Timeout",
        unit: "seconds",
        min: 1,
        max: 30,
        step: 1,
        defaultValue: 5,
        targetMin: 3,
        targetMax: 10,
        description: "Time to wait before switching to backup origin after failure"
      },
      {
        id: "edge-distribution",
        label: "Edge Distribution",
        unit: "%",
        min: 0,
        max: 100,
        step: 5,
        defaultValue: 50,
        targetMin: 40,
        targetMax: 60,
        description: "Percentage of traffic to route through edge locations vs origin"
      }
    ]
  } as SliderChallengePayload
};

const classifyAwsServices: ScenarioCard = {
  id: "classify-aws-services",
  title: "Classify AWS Services",
  description: "Categorize AWS services by infrastructure responsibility.",
  xpReward: 140,
  objectives: [
    { id: "compute-classify", label: "Correctly classify compute services" },
    { id: "storage-classify", label: "Correctly classify storage services" },
    { id: "network-classify", label: "Correctly classify networking services" }
  ],
  hints: [
    { id: "classify-aws-services-hint-1", text: "Compute services run code and process data." },
    { id: "classify-aws-services-hint-2", text: "Storage services persist data across requests." },
    { id: "classify-aws-services-hint-3", text: "Networking services route and connect services." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "compute-classify": (ctx.dndPlacements?.["compute"] ?? []).includes("ec2") && (ctx.dndPlacements?.["compute"] ?? []).includes("lambda"),
    "storage-classify": (ctx.dndPlacements?.["storage"] ?? []).includes("s3") && (ctx.dndPlacements?.["storage"] ?? []).includes("ebs"),
    "network-classify": (ctx.dndPlacements?.["networking"] ?? []).includes("vpc") && (ctx.dndPlacements?.["networking"] ?? []).includes("route53")
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "dnd",
  scene: {
    modality: "dnd",
    title: "Classify AWS Services",
    description: "Drag AWS services into their appropriate infrastructure categories.",
    dndItems: [
      { id: "ec2", label: "EC2", description: "Elastic Compute Cloud" },
      { id: "lambda", label: "Lambda", description: "Serverless functions" },
      { id: "s3", label: "S3", description: "Simple Storage Service" },
      { id: "ebs", label: "EBS", description: "Elastic Block Store" },
      { id: "vpc", label: "VPC", description: "Virtual Private Cloud" },
      { id: "route53", label: "Route 53", description: "Domain name system" }
    ],
    dndZones: [
      {
        id: "compute",
        label: "Compute",
        description: "Services that execute code",
        acceptedItemIds: ["ec2", "lambda"],
        maxItems: 2
      },
      {
        id: "storage",
        label: "Storage",
        description: "Services that store data",
        acceptedItemIds: ["s3", "ebs"],
        maxItems: 2
      },
      {
        id: "networking",
        label: "Networking",
        description: "Services that route traffic",
        acceptedItemIds: ["vpc", "route53"],
        maxItems: 2
      }
    ]
  } as DnDChallengePayload
};

const classifyK8sComponents: ScenarioCard = {
  id: "classify-k8s-components",
  title: "Classify Kubernetes Components",
  description: "Organize Kubernetes objects by their operational responsibility.",
  xpReward: 170,
  objectives: [
    { id: "workload-classify", label: "Correctly classify workloads" },
    { id: "network-classify", label: "Correctly classify networking components" },
    { id: "config-classify", label: "Correctly classify configuration" }
  ],
  hints: [
    { id: "classify-k8s-components-hint-1", text: "Workloads manage the actual running pods and deployments." },
    { id: "classify-k8s-components-hint-2", text: "Networking components route traffic between services." },
    { id: "classify-k8s-components-hint-3", text: "Configuration stores environment variables and secrets." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "workload-classify": (ctx.dndPlacements?.["workloads"] ?? []).includes("pod") && (ctx.dndPlacements?.["workloads"] ?? []).includes("deployment") && (ctx.dndPlacements?.["workloads"] ?? []).includes("statefulset"),
    "network-classify": (ctx.dndPlacements?.["networking"] ?? []).includes("service") && (ctx.dndPlacements?.["networking"] ?? []).includes("ingress"),
    "config-classify": (ctx.dndPlacements?.["configuration"] ?? []).includes("configmap") && (ctx.dndPlacements?.["configuration"] ?? []).includes("secret")
  })) as ObjectiveResolverFn,
  category: "docker-k8s",
  modality: "dnd",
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

const configureRedisCache: ScenarioCard = {
  id: "configure-redis-cache",
  title: "Configure Redis Cache",
  description: "Tune Redis TTL, memory, and eviction policy to maximize cache hit rate while staying within memory budget.",
  xpReward: 170,
  objectives: [
    { id: "ttl", label: "Set TTL within the optimal range" },
    { id: "max-memory", label: "Configure max memory for your workload" },
    { id: "eviction-policy", label: "Choose the right eviction policy percentage" }
  ],
  hints: [
    { id: "configure-redis-cache-hint-1", text: "Shorter TTL means fresher data but more cache misses." },
    { id: "configure-redis-cache-hint-2", text: "Max memory should match your expected working set size." },
    { id: "configure-redis-cache-hint-3", text: "Eviction policy above 50% favors LRU; below 50% favors LFU." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "ttl": (ctx.sliderValues?.["ttl"] ?? 0) >= 300 && (ctx.sliderValues?.["ttl"] ?? 0) <= 900,
    "max-memory": (ctx.sliderValues?.["max-memory"] ?? 0) >= 512 && (ctx.sliderValues?.["max-memory"] ?? 0) <= 2048,
    "eviction-policy": (ctx.sliderValues?.["eviction-policy"] ?? 0) >= 40 && (ctx.sliderValues?.["eviction-policy"] ?? 0) <= 70
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "slider",
  scene: {
    modality: "slider",
    title: "Configure Redis Cache",
    description: "Adjust Redis parameters to balance cache performance and memory usage.",
    sliders: [
      {
        id: "ttl",
        label: "Cache TTL",
        unit: "seconds",
        min: 60,
        max: 3600,
        step: 60,
        defaultValue: 300,
        targetMin: 300,
        targetMax: 900,
        description: "Time-to-live for cached entries before expiry"
      },
      {
        id: "max-memory",
        label: "Max Memory",
        unit: "MB",
        min: 64,
        max: 4096,
        step: 64,
        defaultValue: 512,
        targetMin: 512,
        targetMax: 2048,
        description: "Maximum memory Redis is allowed to consume"
      },
      {
        id: "eviction-policy",
        label: "Eviction Weight",
        unit: "%",
        min: 0,
        max: 100,
        step: 5,
        defaultValue: 50,
        targetMin: 40,
        targetMax: 70,
        description: "Weighting toward LRU (high) vs LFU (low) eviction"
      }
    ]
  } as SliderChallengePayload
};

const configureK8sResources: ScenarioCard = {
  id: "configure-k8s-resources",
  title: "Configure Kubernetes Resources",
  description: "Set CPU requests, memory limits, and replica count to keep a production service healthy under load.",
  xpReward: 190,
  objectives: [
    { id: "cpu-request", label: "Set CPU request in the efficient range" },
    { id: "memory-limit", label: "Set memory limit to prevent OOM kills" },
    { id: "replica-count", label: "Configure replica count for high availability" }
  ],
  hints: [
    { id: "configure-k8s-resources-hint-1", text: "CPU request too low causes throttling; too high wastes quota." },
    { id: "configure-k8s-resources-hint-2", text: "Memory limit must exceed typical usage to avoid OOM restarts." },
    { id: "configure-k8s-resources-hint-3", text: "At least 2 replicas ensures availability during rolling updates." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "cpu-request": (ctx.sliderValues?.["cpu-request"] ?? 0) >= 200 && (ctx.sliderValues?.["cpu-request"] ?? 0) <= 500,
    "memory-limit": (ctx.sliderValues?.["memory-limit"] ?? 0) >= 512 && (ctx.sliderValues?.["memory-limit"] ?? 0) <= 1024,
    "replica-count": (ctx.sliderValues?.["replica-count"] ?? 0) >= 2 && (ctx.sliderValues?.["replica-count"] ?? 0) <= 5
  })) as ObjectiveResolverFn,
  category: "docker-k8s",
  modality: "slider",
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

const configureDbConnectionPool: ScenarioCard = {
  id: "configure-db-connection-pool",
  title: "Configure DB Connection Pool",
  description: "Tune connection pool size and timeout settings to maximize throughput without exhausting database connections.",
  xpReward: 180,
  objectives: [
    { id: "min-pool-size", label: "Set minimum pool size for warm connections" },
    { id: "max-pool-size", label: "Set maximum pool size within DB limits" },
    { id: "connection-timeout", label: "Configure connection timeout to fail fast" }
  ],
  hints: [
    { id: "configure-db-connection-pool-hint-1", text: "Min pool keeps connections warm at idle; too high wastes DB slots." },
    { id: "configure-db-connection-pool-hint-2", text: "Max pool caps concurrency — set it below your database's connection limit." },
    { id: "configure-db-connection-pool-hint-3", text: "Timeout too long delays error detection; too short causes false failures." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "min-pool-size": (ctx.sliderValues?.["min-pool-size"] ?? 0) >= 3 && (ctx.sliderValues?.["min-pool-size"] ?? 0) <= 8,
    "max-pool-size": (ctx.sliderValues?.["max-pool-size"] ?? 0) >= 20 && (ctx.sliderValues?.["max-pool-size"] ?? 0) <= 50,
    "connection-timeout": (ctx.sliderValues?.["connection-timeout"] ?? 0) >= 3000 && (ctx.sliderValues?.["connection-timeout"] ?? 0) <= 10000
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "slider",
  scene: {
    modality: "slider",
    title: "Configure DB Connection Pool",
    description: "Adjust connection pool settings to balance throughput and database resource usage.",
    sliders: [
      {
        id: "min-pool-size",
        label: "Min Pool Size",
        unit: "connections",
        min: 2,
        max: 20,
        step: 1,
        defaultValue: 5,
        targetMin: 3,
        targetMax: 8,
        description: "Minimum connections kept open at idle"
      },
      {
        id: "max-pool-size",
        label: "Max Pool Size",
        unit: "connections",
        min: 10,
        max: 100,
        step: 5,
        defaultValue: 25,
        targetMin: 20,
        targetMax: 50,
        description: "Maximum concurrent connections in the pool"
      },
      {
        id: "connection-timeout",
        label: "Connection Timeout",
        unit: "ms",
        min: 1000,
        max: 30000,
        step: 1000,
        defaultValue: 5000,
        targetMin: 3000,
        targetMax: 10000,
        description: "Time to wait for a connection before failing"
      }
    ]
  } as SliderChallengePayload
};

const classifyCicdPipelineStages: ScenarioCard = {
  id: "classify-cicd-pipeline-stages",
  title: "Classify CI/CD Pipeline Stages",
  description: "Organize pipeline stages into the correct build, test, and deploy phases.",
  xpReward: 160,
  objectives: [
    { id: "build-phase-classify", label: "Correctly classify build phase stages" },
    { id: "test-phase-classify", label: "Correctly classify test phase stages" },
    { id: "deploy-phase-classify", label: "Correctly classify deploy phase stages" }
  ],
  hints: [
    { id: "classify-cicd-pipeline-stages-hint-1", text: "Build phases compile and package the artifact." },
    { id: "classify-cicd-pipeline-stages-hint-2", text: "Test phases validate correctness before promotion." },
    { id: "classify-cicd-pipeline-stages-hint-3", text: "Deploy phases push the artifact to environments." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "build-phase-classify": (ctx.dndPlacements?.["build-phase"] ?? []).includes("build") && (ctx.dndPlacements?.["build-phase"] ?? []).includes("lint"),
    "test-phase-classify": (ctx.dndPlacements?.["test-phase"] ?? []).includes("unit-test") && (ctx.dndPlacements?.["test-phase"] ?? []).includes("integration-test") && (ctx.dndPlacements?.["test-phase"] ?? []).includes("smoke-test"),
    "deploy-phase-classify": (ctx.dndPlacements?.["deploy-phase"] ?? []).includes("deploy-staging") && (ctx.dndPlacements?.["deploy-phase"] ?? []).includes("deploy-prod")
  })) as ObjectiveResolverFn,
  category: "cicd",
  modality: "dnd",
  scene: {
    modality: "dnd",
    title: "Classify CI/CD Pipeline Stages",
    description: "Drag each pipeline stage into the correct phase.",
    dndItems: [
      { id: "build", label: "Build", description: "Compile source code into an artifact" },
      { id: "lint", label: "Lint", description: "Static analysis and style checks" },
      { id: "unit-test", label: "Unit Test", description: "Fast isolated function tests" },
      { id: "integration-test", label: "Integration Test", description: "Cross-service tests against real deps" },
      { id: "deploy-staging", label: "Deploy Staging", description: "Release to staging environment" },
      { id: "smoke-test", label: "Smoke Test", description: "Basic sanity checks after deploy" },
      { id: "deploy-prod", label: "Deploy Prod", description: "Release to production environment" }
    ],
    dndZones: [
      {
        id: "build-phase",
        label: "Build Phase",
        description: "Stages that compile and prepare the artifact",
        acceptedItemIds: ["build", "lint"],
        maxItems: 2
      },
      {
        id: "test-phase",
        label: "Test Phase",
        description: "Stages that validate quality and correctness",
        acceptedItemIds: ["unit-test", "integration-test", "smoke-test"],
        maxItems: 3
      },
      {
        id: "deploy-phase",
        label: "Deploy Phase",
        description: "Stages that promote the artifact to environments",
        acceptedItemIds: ["deploy-staging", "deploy-prod"],
        maxItems: 2
      }
    ]
  } as DnDChallengePayload
};

const classifyIamPermissions: ScenarioCard = {
  id: "classify-iam-permissions",
  title: "Classify IAM Permissions",
  description: "Sort IAM permission types into the correct access level zones: Read-Only, Read-Write, and Admin.",
  xpReward: 175,
  objectives: [
    { id: "readonly-classify", label: "Correctly classify read-only permissions" },
    { id: "readwrite-classify", label: "Correctly classify read-write permissions" },
    { id: "admin-classify", label: "Correctly classify admin permissions" }
  ],
  hints: [
    { id: "classify-iam-permissions-hint-1", text: "Read-only permissions never modify resource state." },
    { id: "classify-iam-permissions-hint-2", text: "Read-write permissions can create or update but not manage access." },
    { id: "classify-iam-permissions-hint-3", text: "Admin permissions can modify IAM or have full service access." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "readonly-classify": (ctx.dndPlacements?.["read-only"] ?? []).includes("s3-read") && (ctx.dndPlacements?.["read-only"] ?? []).includes("ec2-describe") && (ctx.dndPlacements?.["read-only"] ?? []).includes("cloudwatch-read"),
    "readwrite-classify": (ctx.dndPlacements?.["read-write"] ?? []).includes("s3-write"),
    "admin-classify": (ctx.dndPlacements?.["admin"] ?? []).includes("iam-passrole") && (ctx.dndPlacements?.["admin"] ?? []).includes("rds-full")
  })) as ObjectiveResolverFn,
  category: "security",
  modality: "dnd",
  scene: {
    modality: "dnd",
    title: "Classify IAM Permissions",
    description: "Drag each permission into the correct access level.",
    dndItems: [
      { id: "s3-read", label: "s3:GetObject", description: "Read objects from S3" },
      { id: "s3-write", label: "s3:PutObject", description: "Write objects to S3" },
      { id: "ec2-describe", label: "ec2:DescribeInstances", description: "List EC2 instances" },
      { id: "iam-passrole", label: "iam:PassRole", description: "Pass an IAM role to a service" },
      { id: "rds-full", label: "rds:*", description: "Full RDS access including delete" },
      { id: "cloudwatch-read", label: "cloudwatch:GetMetricData", description: "Read CloudWatch metrics" }
    ],
    dndZones: [
      {
        id: "read-only",
        label: "Read-Only",
        description: "Permissions that only read or list resources",
        acceptedItemIds: ["s3-read", "ec2-describe", "cloudwatch-read"],
        maxItems: 3
      },
      {
        id: "read-write",
        label: "Read-Write",
        description: "Permissions that create or modify but not manage access",
        acceptedItemIds: ["s3-write"],
        maxItems: 2
      },
      {
        id: "admin",
        label: "Admin",
        description: "Permissions with full access or IAM control",
        acceptedItemIds: ["iam-passrole", "rds-full"],
        maxItems: 3
      }
    ]
  } as DnDChallengePayload
};

const classifyDockerNetworking: ScenarioCard = {
  id: "classify-docker-networking",
  title: "Classify Docker Networking Modes",
  description: "Sort Docker network driver types into single-host and multi-host networking categories.",
  xpReward: 155,
  objectives: [
    { id: "single-host-classify", label: "Correctly classify single-host network drivers" },
    { id: "multi-host-classify", label: "Correctly classify multi-host network drivers" }
  ],
  hints: [
    { id: "classify-docker-networking-hint-1", text: "Single-host drivers work within one Docker daemon — no cross-node communication." },
    { id: "classify-docker-networking-hint-2", text: "Multi-host drivers use overlays or hardware-level networking to span nodes." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "single-host-classify": (ctx.dndPlacements?.["single-host"] ?? []).includes("bridge") && (ctx.dndPlacements?.["single-host"] ?? []).includes("host") && (ctx.dndPlacements?.["single-host"] ?? []).includes("macvlan") && (ctx.dndPlacements?.["single-host"] ?? []).includes("none"),
    "multi-host-classify": (ctx.dndPlacements?.["multi-host"] ?? []).includes("overlay") && (ctx.dndPlacements?.["multi-host"] ?? []).includes("ipvlan")
  })) as ObjectiveResolverFn,
  category: "docker-k8s",
  modality: "dnd",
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

export const challengeScenarios = [
  configureAutoScaling,
  configureCdnParameters,
  configureRedisCache,
  configureK8sResources,
  configureDbConnectionPool,
  classifyAwsServices,
  classifyK8sComponents,
  classifyCicdPipelineStages,
  classifyIamPermissions,
  classifyDockerNetworking
];
