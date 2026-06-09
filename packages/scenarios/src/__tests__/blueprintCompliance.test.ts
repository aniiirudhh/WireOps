import { describe, expect, it } from "vitest";
import { scenarioCategories } from "../categories";
import type { ScenarioCard } from "../types";

// PRD section 6, epic 0.4: every picker-visible scenario must carry the blueprint
// pedagogy fields (wireops-content-blueprint.md). Legacy scenarios that predate the
// blueprint are frozen in LEGACY_ALLOWLIST below — the list may only shrink.
// Adding a new scenario without blueprint fields fails CI.

const BLUEPRINT_FIELDS = ["briefing", "activation", "demonstration", "integration"] as const;

// Migration queue (PRD Phase 1, epic 1.3). Frozen 2026-06-10 at 35 entries.
// Do NOT add entries — new scenarios must be blueprint-compliant. Remove entries
// as scenarios are migrated; the second test enforces removal once compliant.
const LEGACY_ALLOWLIST = new Set<string>([
  "basic-pipeline-deploy",
  "blue-green-deployment",
  "canary-release-rollback",
  "cdn-static-site-acceleration",
  "cicd-fundamentals-quiz",
  "classify-cicd-pipeline-stages",
  "classify-iam-permissions",
  "configure-cdn-parameters",
  "deploy-and-scale-ml-model",
  "dns-service-discovery",
  "edge-cached-api-platform",
  "feature-store-pipeline",
  "gitops-multi-env",
  "gitops-workflow",
  "global-cdn-edge-routing",
  "iam-fundamentals-quiz",
  "iam-secure-compute",
  "image-classification-end-to-end-training",
  "internal-dev-platform",
  "load-balancer-concepts-quiz",
  "ml-lifecycle-quiz",
  "model-drift-retraining",
  "multi-tenant-platform",
  "network-security-quiz",
  "network-segmentation",
  "networking-fundamentals-quiz",
  "observability-concepts-quiz",
  "pipeline-security-scan",
  "secrets-vault-management",
  "sentiment-analysis-data-pipeline",
  "service-catalog-setup",
  "service-mesh-observability",
  "vpc-subnet-routing",
  "waf-ddos-protection",
  "zero-trust-architecture"
]);

function visibleScenarios(): ScenarioCard[] {
  const seen = new Set<string>();
  const result: ScenarioCard[] = [];
  for (const category of scenarioCategories) {
    for (const scenario of category.scenarios) {
      if (scenario.hidden || seen.has(scenario.id)) continue;
      seen.add(scenario.id);
      result.push(scenario);
    }
  }
  return result;
}

describe("blueprint compliance (content canon)", () => {
  it("every picker-visible scenario outside the frozen allowlist has all blueprint fields", () => {
    const offenders: string[] = [];
    for (const scenario of visibleScenarios()) {
      if (LEGACY_ALLOWLIST.has(scenario.id)) continue;
      const missing = BLUEPRINT_FIELDS.filter(
        (field) => !scenario[field as keyof ScenarioCard]
      );
      if (missing.length > 0) {
        offenders.push(`${scenario.id}: missing ${missing.join(", ")}`);
      }
    }
    expect(offenders, offenders.join("\n")).toEqual([]);
  });

  it("allowlist contains no scenarios that are already compliant or no longer visible", () => {
    const visibleIds = new Map(visibleScenarios().map((s) => [s.id, s]));
    const stale: string[] = [];
    for (const id of LEGACY_ALLOWLIST) {
      const scenario = visibleIds.get(id);
      if (!scenario) {
        stale.push(`${id}: not picker-visible anymore`);
        continue;
      }
      const missing = BLUEPRINT_FIELDS.filter(
        (field) => !scenario[field as keyof ScenarioCard]
      );
      if (missing.length === 0) {
        stale.push(`${id}: now compliant — remove from allowlist`);
      }
    }
    expect(stale, stale.join("\n")).toEqual([]);
  });
});
