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

export const challengeScenarios = [
  ...cloudChallengeScenarios,
  configureCdnParameters,
  ...dockerK8sChallengeScenarios,
  classifyCicdPipelineStages,
  classifyIamPermissions,
];
