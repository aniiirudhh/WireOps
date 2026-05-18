import type { ScenarioCard, SliderChallengePayload, DnDChallengePayload } from "../../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";

const configureAutoScaling: ScenarioCard = {
  id: "configure-auto-scaling",
  title: "Configure Auto-Scaling",
  description: "Tune autoscaling parameters for an e-commerce platform to handle baseline load while staying within budget.",
  xpReward: 160,
  objectives: [
    { id: "min-instances", label: "Keep enough baseline capacity online before scale-out begins" },
    { id: "max-instances", label: "Cap the fleet so peak traffic stays inside the cost guardrail" },
    { id: "cpu-target", label: "Trigger scaling before latency spikes but after normal bursts" }
  ],
  hints: [
    { id: "configure-auto-scaling-hint-1", text: "Min instances are your always-on safety net. If the baseline is too low, users wait for new instances to boot before traffic is absorbed." },
    { id: "configure-auto-scaling-hint-2", text: "Max instances is a budget ceiling, not a wish. Leave enough room for a surge, but not so much that one noisy sale event can blow through spend." },
    { id: "configure-auto-scaling-hint-3", text: "CPU target is your early warning line. Too low causes thrash and over-scaling; too high means the app stays hot until customers already feel it." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "min-instances": (ctx.sliderValues?.["min-instances"] ?? 0) >= 2 && (ctx.sliderValues?.["min-instances"] ?? 0) <= 5,
    "max-instances": (ctx.sliderValues?.["max-instances"] ?? 0) >= 8 && (ctx.sliderValues?.["max-instances"] ?? 0) <= 15,
    "cpu-target": (ctx.sliderValues?.["cpu-target"] ?? 0) >= 65 && (ctx.sliderValues?.["cpu-target"] ?? 0) <= 80
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "slider",
  briefing: {
    situation: "Your storefront usually cruises at 2 app instances, but influencer traffic spikes now hit 8-10x normal load for 20 minutes at a time. Last weekend the team either under-scaled and saw 700ms checkout latency, or over-scaled and spent through the promo margin.",
    role: "You're the cloud engineer tuning the autoscaling policy before the next campaign.",
    constraint: "Baseline traffic must always be covered. Peak scaling has to stay inside budget, and the fleet cannot wait until CPU is red-lined to react.",
    question: "What min size, max size, and CPU target give the app enough breathing room without turning every traffic spike into a cost explosion?"
  },
  activation: {
    prior_knowledge: "You should know what an autoscaling group does, why CPU is a lagging but useful scaling signal, and that new instances need warm-up time before they can serve traffic.",
    mental_model: "Think of min instances as the chairs already set out before guests arrive, max instances as the fire-code limit for the room, and CPU target as the moment you call staff for reinforcements.",
    misconception_warning: "Common mistake: setting min too low because the average load looks safe. The average does not protect you during the warm-up delay between the first spike and the first healthy new instance."
  },
  demonstration: {
    type: "extreme_case",
    content: "At min=1 and CPU target=85%, the single instance runs hot while new capacity is still booting, so checkout latency spikes before scale-out lands. At max=20 and CPU target=40%, the fleet scales aggressively and burns budget on short-lived bursts. The sweet spot is between panic-scaling and sleepy-scaling.",
    caption: "Neither extreme wins. You are tuning for fast enough reaction, stable enough baseline, and a hard stop on runaway spend."
  },
  integration: {
    summary: "You tuned the three levers that make autoscaling practical: baseline capacity, surge ceiling, and when the platform should react. That is the core tradeoff behind elastic cloud compute.",
    real_world: "Teams running flash sales, ticket drops, and media launches all tune these same levers. AWS Well-Architected treats demand elasticity as a reliability and cost discipline, not just a convenience feature.",
    tradeoff: "Higher minimums improve resilience but cost money 24/7. Lower CPU targets react earlier but can create noisy scaling. Higher maximums protect uptime but can turn a brief spike into a very expensive one.",
    next_step: "Once the web tier can scale safely, tune the backing data layer so the database does not become the new bottleneck in Configure DB Connection Pool.",
    connects_to: ["configure-db-connection-pool"]
  },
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

const classifyAwsServices: ScenarioCard = {
  id: "classify-aws-services",
  title: "Classify AWS Services",
  description: "Categorize AWS services by infrastructure responsibility.",
  xpReward: 140,
  objectives: [
    { id: "compute-classify", label: "Sort services that primarily execute application logic" },
    { id: "storage-classify", label: "Sort services that primarily persist application data" },
    { id: "network-classify", label: "Sort services that primarily define or route connectivity" }
  ],
  hints: [
    { id: "classify-aws-services-hint-1", text: "Ask what the service does on the hot path. If it runs your code or handlers, it belongs with compute even if it also stores temporary state." },
    { id: "classify-aws-services-hint-2", text: "Storage services answer the question 'where does the data live between requests?' Separate that from the code that reads or writes it." },
    { id: "classify-aws-services-hint-3", text: "Networking services control reachability, name resolution, or traffic flow. If the service mainly decides who can talk to whom, it belongs there." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "compute-classify": (ctx.dndPlacements?.["compute"] ?? []).includes("ec2") && (ctx.dndPlacements?.["compute"] ?? []).includes("lambda"),
    "storage-classify": (ctx.dndPlacements?.["storage"] ?? []).includes("s3") && (ctx.dndPlacements?.["storage"] ?? []).includes("ebs"),
    "network-classify": (ctx.dndPlacements?.["networking"] ?? []).includes("vpc") && (ctx.dndPlacements?.["networking"] ?? []).includes("route53")
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "dnd",
  briefing: {
    situation: "A new engineer on your team keeps mixing up AWS services during architecture reviews. In the last design doc they called S3 part of the compute layer and Route 53 a storage dependency, which made the whole system diagram confusing.",
    role: "You're the reviewer cleaning up the mental model before the team builds on the wrong assumptions.",
    constraint: "The goal is not memorizing product names. The goal is judging each service by its primary responsibility in a system.",
    question: "Which of these services belong to compute, storage, and networking when you reason about a real workload?"
  },
  activation: {
    prior_knowledge: "You should know the difference between running code, storing data, and routing traffic, even if you do not remember every AWS acronym.",
    mental_model: "Think of a city: compute is the staff doing work, storage is the warehouse holding inventory, and networking is the roads and street signs connecting everything together.",
    misconception_warning: "Common mistake: classifying by how often a service is mentioned in app code instead of by its system responsibility. A service can be used everywhere and still belong to one clear layer."
  },
  demonstration: {
    type: "worked_example",
    content: "Example: Lambda belongs in Compute because its primary job is to execute your application logic when an event arrives. It may read from storage or sit behind an API route, but the service itself is still code execution.",
    caption: "Use the service's main responsibility as your sorting rule, not how many adjacent services it touches."
  },
  integration: {
    summary: "You practiced a foundational cloud architecture skill: classifying services by responsibility before wiring them together. Clean categories make system diagrams easier to reason about and easier to debug.",
    real_world: "Architects use this exact lens in design reviews, migration planning, and incident retrospectives. If teams cannot separate compute, storage, and networking clearly, they usually hide ownership and bottleneck problems inside the diagram.",
    tradeoff: "Categories simplify reasoning, but they also compress nuance. Some services span layers in real systems, so the trick is to classify by primary purpose first and handle edge cases second.",
    next_step: "Now that the service roles are clear, move from naming parts to tuning how they scale in Configure Auto-Scaling.",
    connects_to: ["configure-auto-scaling"]
  },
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

const configureRedisCache: ScenarioCard = {
  id: "configure-redis-cache",
  title: "Configure Redis Cache",
  description: "Tune Redis TTL, memory, and eviction policy to maximize cache hit rate while staying within memory budget.",
  xpReward: 170,
  objectives: [
    { id: "ttl", label: "Set expiry long enough to protect the database without serving stale data" },
    { id: "max-memory", label: "Size the cache to fit the working set without wasting memory budget" },
    { id: "eviction-policy", label: "Bias eviction toward the access pattern your workload actually has" }
  ],
  hints: [
    { id: "configure-redis-cache-hint-1", text: "TTL is a freshness dial. Very short TTLs keep data current but push repeat reads back to the database; very long TTLs save reads but make stale values linger." },
    { id: "configure-redis-cache-hint-2", text: "Max memory should cover the hot working set, not the entire dataset. If you size for everything, you are paying cache prices for cold data." },
    { id: "configure-redis-cache-hint-3", text: "Choose the eviction weighting by workload shape: recency-heavy traffic rewards LRU, while repeated hot keys across longer windows reward LFU." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "ttl": (ctx.sliderValues?.["ttl"] ?? 0) >= 300 && (ctx.sliderValues?.["ttl"] ?? 0) <= 900,
    "max-memory": (ctx.sliderValues?.["max-memory"] ?? 0) >= 512 && (ctx.sliderValues?.["max-memory"] ?? 0) <= 2048,
    "eviction-policy": (ctx.sliderValues?.["eviction-policy"] ?? 0) >= 40 && (ctx.sliderValues?.["eviction-policy"] ?? 0) <= 70
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "slider",
  briefing: {
    situation: "Your product catalog API is hammering the database during browsing peaks. The Redis cluster exists, but the current settings either let items expire too quickly, hold stale prices too long, or evict the wrong keys under pressure.",
    role: "You're the performance engineer tuning the cache layer before the next merch launch.",
    constraint: "Improve cache usefulness without turning Redis into an oversized memory sink or serving obviously stale results to shoppers.",
    question: "How do you balance freshness, working-set size, and eviction behavior so the cache absorbs read traffic instead of becoming another unstable tier?"
  },
  activation: {
    prior_knowledge: "You should know what a cache hit and cache miss are, why hot keys matter more than cold keys, and that TTL and eviction settings interact rather than operating in isolation.",
    mental_model: "Think of Redis like a prep kitchen. TTL decides how long ingredients stay on the counter before they are thrown out, max memory decides how much counter space exists, and eviction policy decides what gets removed first when the counter is full.",
    misconception_warning: "Common mistake: sizing Redis as if it should hold the entire dataset forever. A cache is most valuable when it protects the hottest reads, not when it tries to become a second primary database."
  },
  demonstration: {
    type: "extreme_case",
    content: "At TTL=60s, the cache stays very fresh but the database still gets slammed because popular items keep expiring between browse waves. At TTL=3600s with oversized memory, hit rate looks great but stale pricing lingers and you are paying to pin cold keys. The win is in the middle, not at either extreme.",
    caption: "Tune for hot-path relief, not for perfect freshness or maximal retention."
  },
  integration: {
    summary: "You tuned a cache the way production teams do: by balancing freshness, hit rate, and memory cost rather than chasing a single metric in isolation.",
    real_world: "Retail, gaming, and API platforms lean on Redis this way to shield primary databases from read storms. Cache tuning is usually one of the fastest ways to reduce both latency and database spend.",
    tradeoff: "Longer TTLs and larger memory improve hit rate but can serve stale data and cost more. Short TTLs and tiny memory stay cheap and fresh, but they push too much traffic back to the database.",
    next_step: "If the cache is tuned but the primary database still saturates under concurrency, move deeper into the data tier with Configure DB Connection Pool.",
    connects_to: ["configure-db-connection-pool"]
  },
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

const configureDbConnectionPool: ScenarioCard = {
  id: "configure-db-connection-pool",
  title: "Configure DB Connection Pool",
  description: "Tune connection pool size and timeout settings to maximize throughput without exhausting database connections.",
  xpReward: 180,
  objectives: [
    { id: "min-pool-size", label: "Keep enough warm connections to smooth normal request bursts" },
    { id: "max-pool-size", label: "Allow concurrency without overrunning the database connection cap" },
    { id: "connection-timeout", label: "Fail fast enough to surface saturation before requests pile up" }
  ],
  hints: [
    { id: "configure-db-connection-pool-hint-1", text: "Min pool is idle readiness. Too low means burst requests pay connection setup cost; too high burns scarce DB slots doing nothing." },
    { id: "configure-db-connection-pool-hint-2", text: "Max pool should reflect the database's real limit after reserving headroom for migrations, admin sessions, and other services." },
    { id: "configure-db-connection-pool-hint-3", text: "Timeout is a backpressure signal. Too patient and the app stacks up waiting; too aggressive and healthy short spikes look like outages." }
  ],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "min-pool-size": (ctx.sliderValues?.["min-pool-size"] ?? 0) >= 3 && (ctx.sliderValues?.["min-pool-size"] ?? 0) <= 8,
    "max-pool-size": (ctx.sliderValues?.["max-pool-size"] ?? 0) >= 20 && (ctx.sliderValues?.["max-pool-size"] ?? 0) <= 50,
    "connection-timeout": (ctx.sliderValues?.["connection-timeout"] ?? 0) >= 3000 && (ctx.sliderValues?.["connection-timeout"] ?? 0) <= 10000
  })) as ObjectiveResolverFn,
  category: "cloud",
  modality: "slider",
  briefing: {
    situation: "Your API tier now scales correctly, but the shared PostgreSQL cluster is throwing 'too many clients' during peak traffic. Developers bumped pool sizes in three services independently, so the app can open more connections than the database can safely handle.",
    role: "You're the backend platform engineer re-tuning the connection pool before the next traffic event.",
    constraint: "Increase throughput and keep latency stable, but do not exhaust the database or hide saturation behind long waits.",
    question: "What minimum pool, maximum pool, and timeout settings let the application absorb bursts while respecting the database as the hard shared resource?"
  },
  activation: {
    prior_knowledge: "You should know what a connection pool does, that each database connection consumes memory and work on the server, and that not every request needs its own dedicated long-lived connection.",
    mental_model: "Think of the pool like checkout lanes at a store. Min pool is how many lanes stay staffed even when it is quiet, max pool is the total number of lanes the building can support, and timeout is how long a customer waits before giving up and leaving.",
    misconception_warning: "Common mistake: raising max pool whenever latency rises. If the database is already saturated, adding more app-side connections usually increases contention instead of increasing throughput."
  },
  demonstration: {
    type: "extreme_case",
    content: "At min=2 and timeout=1000ms, short bursts repeatedly pay connection setup cost and user requests fail before the queue clears. At max=100 and timeout=30000ms, the app appears patient but the database drowns in open clients while failures become slower and harder to diagnose.",
    caption: "Connection pools should smooth demand, not pretend the database has infinite capacity."
  },
  integration: {
    summary: "You tuned the handoff between stateless app servers and a finite shared database. That boundary is where a lot of cloud systems either stay stable under load or collapse into timeout storms.",
    real_world: "Teams using Rails, Node, Java, and Go all wrestle with the same pool math. Connection management is one of the most common hidden bottlenecks after an app tier starts scaling successfully.",
    tradeoff: "Larger pools improve burst absorption only up to the point where the database can still schedule work efficiently. Longer timeouts reduce false failures during small spikes, but they also hide genuine saturation and make incidents feel slower.",
    next_step: "After compute, cache, and database tuning, return to the architecture view and validate whether the whole stack still meets the resilience target in High Availability.",
    connects_to: ["high-availability"]
  },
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

export const cloudChallengeScenarios: ScenarioCard[] = [
  configureAutoScaling,
  configureRedisCache,
  configureDbConnectionPool,
  classifyAwsServices
];
