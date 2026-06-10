import type { ScenarioCard, SliderChallengePayload, DnDChallengePayload } from "../types";
import type { ScenarioSuccessCriteria, ObjectiveResolverFn } from "@wireops/core";
import { cloudChallengeScenarios } from "./cloud/challenges";
import { dockerK8sChallengeScenarios } from "./docker-k8s/challenges";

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
  briefing: {
    situation: "Your CDN is live but configured on defaults. Finance flags the bandwidth bill (origin gets hammered every 60 seconds), and support flags users seeing day-old prices because someone else once cranked TTL to max. Both extremes are losing money.",
    role: "You're tuning the three dials that decide cost, freshness, and failover behavior.",
    constraint: "Every dial is a tradeoff with no perfect value: TTL between freshness and bandwidth, failover between false alarms and slow recovery, edge distribution between latency and origin control.",
    question: "Where is the operating range that keeps content fresh enough, failover fast enough, and the bill sane?"
  },
  activation: {
    prior_knowledge: "You know what a CDN does from the networking canvas scenarios. Tuning is the next skill: the same architecture behaves wildly differently at different parameter values.",
    mental_model: "A thermostat with three dials, each with misery at both ends: TTL too low = the furnace never rests (origin load); too high = the room temperature is yesterday's (stale content). Failover too twitchy = lights flicker on every blip; too patient = sitting in the dark. The skill is the comfortable middle.",
    misconception_warning: "Common mistake: believing each parameter has a single 'correct' value to memorize. These are *ranges* chosen against workload — the reasoning that gets you into the range is the skill, not the number."
  },
  demonstration: {
    type: "worked_example",
    content: "Worked example: a news site sets TTL to 30 minutes — articles update hourly, so staleness is bounded and origin load drops 95%. Failover at 5 seconds rides out single dropped packets but switches before users notice an outage. Edge distribution near 50% serves cacheable content at the edge while dynamic personalization still reaches origin.",
    caption: "Reason from the workload to the range, never from memory to a magic number."
  },
  integration: {
    summary: "You tuned TTL, failover, and edge distribution into a defensible operating range — balancing three tradeoffs at once.",
    real_world: "These are literal CloudFront/Cloudflare console fields. The 'day-old prices' incident and the 'origin hammered by 60-second TTL' bill are both real and both common.",
    tradeoff: "Any tuning is workload-specific: an API needs different TTLs than a photo archive. Parameters need revisiting when traffic patterns change — tuning is maintenance, not setup.",
    next_step: "See these parameters inside a full topology in Global CDN & Edge Routing.",
    connects_to: ["global-cdn-edge-routing"]
  },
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
  briefing: {
    situation: "A teammate's PR adds a smoke test that runs *before* the build and a lint step that runs after production deploy. The pipeline passes — green checkmarks everywhere — and catches exactly nothing in the right order.",
    role: "You're the reviewer who needs to know what belongs in which phase, and why the order isn't decoration.",
    constraint: "Seven stages, three phases. A stage in the wrong phase isn't a style issue — it changes what failures the pipeline can catch and when.",
    question: "For each stage: does it prepare the artifact, judge the artifact, or promote the artifact?"
  },
  activation: {
    prior_knowledge: "You've seen pipelines run stages in sequence. The classification skill: every stage answers to one of three jobs — prepare, judge, promote.",
    mental_model: "Publishing a book: the build phase is writing and typesetting (manuscript exists), the test phase is editing and proofreading (manuscript judged), the deploy phase is printing and shipping to stores (manuscript released). Proofreading after the books shipped is a recall, not a review.",
    misconception_warning: "Common mistake: placing smoke tests in deploy because they run after a deployment. Their *job* is judging ('did the deploy work?'), so they're test phase — classify by purpose, not by timestamp."
  },
  demonstration: {
    type: "worked_example",
    content: "Worked example: 'Lint' inspects source — it prepares the artifact's quality before anything is built around it: build phase. 'Integration Test' judges the artifact against real dependencies: test phase. 'Deploy Staging' promotes the artifact somewhere: deploy phase, even though tests will run after it.",
    caption: "Ask what the stage is FOR, not when it happens to run."
  },
  integration: {
    summary: "You classified pipeline stages by their function — prepare, judge, promote — which is what makes pipeline ordering reviewable.",
    real_world: "Misordered pipelines really do ship: lint-after-deploy and pre-build smoke tests appear in real repos and silently catch nothing. Reviewers who classify by purpose spot it in seconds.",
    tradeoff: "Some stages genuinely straddle phases (a post-deploy smoke test is a judge living in deploy territory). Taxonomies guide; the underlying question — what failure does this catch, and is it early enough? — decides.",
    next_step: "Build the phases you just classified in Basic Pipeline Deploy.",
    connects_to: ["basic-pipeline-deploy"]
  },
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
  briefing: {
    situation: "Access review time: you're handed a list of permissions a service account has accumulated over two years, and the question is simple — 'is any of this dangerous?' The permissions look like alphabet soup: s3:GetObject, iam:PassRole, rds:*.",
    role: "You're the reviewer who must triage permissions by what they can actually do.",
    constraint: "Three severity buckets: read-only (sees things), read-write (changes things), admin (changes who can change things, or everything). The innocuous-looking ones are the trap.",
    question: "Which of these permissions could an attacker turn into full account compromise?"
  },
  activation: {
    prior_knowledge: "From IAM Fundamentals you know policies grant actions. This drill is reading actions and judging blast radius.",
    mental_model: "House keys: read-only is looking through windows, read-write is a key to a room, admin is the key cabinet itself — and iam:PassRole is the locksmith's license: it doesn't open doors directly, it lets you issue keys. Locksmith licenses live in the admin bucket.",
    misconception_warning: "Common mistake: judging permissions by how scary the name sounds. iam:PassRole sounds mild and is privilege-escalation gold; rds:* hides a delete inside a wildcard. Severity comes from capability, not vocabulary."
  },
  demonstration: {
    type: "worked_example",
    content: "Worked example: s3:GetObject reads objects — windows-only: read-only. s3:PutObject creates/overwrites: read-write. iam:PassRole lets a service assume roles — an escalation primitive: admin. rds:* includes DeleteDBInstance behind the wildcard: admin, regardless of how routine the prefix looks.",
    caption: "Wildcards and Pass/Assume verbs are the reviewer's tripwires."
  },
  integration: {
    summary: "You triaged permissions by blast radius — including the deceptively-named escalation primitives.",
    real_world: "iam:PassRole misclassification is a documented privilege-escalation path in real AWS breaches, and wildcard grants are the #1 finding in access reviews. This drill is the actual skill auditors use.",
    tradeoff: "Strict bucketing can over-flag (some wildcards are scoped harmlessly by resource ARN). Severity-first triage errs safe; context refines from there.",
    next_step: "See least privilege as architecture in IAM Secure Compute.",
    connects_to: ["iam-secure-compute"]
  },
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

// Domain-facing slices: the same scenario objects are also surfaced inside
// their matching domain display-categories (cloud, docker-k8s, cicd, security)
// so each domain shows its slider/dnd modalities — see categories/index.ts.
export const cloudExtraChallengeScenarios = [configureCdnParameters];
export const cicdChallengeScenarios = [classifyCicdPipelineStages];
export const securityChallengeScenarios = [classifyIamPermissions];

export const challengeScenarios = [
  ...cloudChallengeScenarios,
  configureCdnParameters,
  ...dockerK8sChallengeScenarios,
  classifyCicdPipelineStages,
  classifyIamPermissions,
];
