// Web-side wrapper over the pure recommender (PRD 3.2): maps the recommended
// scenario id back to its ScenarioCard and produces the one-line reason copy.

import { recommendNext, type RecommendationReason } from "@wireops/core";
import { scenarioCategories, type ScenarioCard } from "@wireops/scenarios";

export interface ScenarioRecommendation {
  scenario: ScenarioCard;
  reason: RecommendationReason;
  reasonText: string;
}

function reasonCopy(reason: RecommendationReason, domainLabel: string | null): string {
  switch (reason) {
    case "prerequisite":
      return "Builds directly on what you just completed.";
    case "weakest-domain":
      return domainLabel
        ? `Strengthen ${domainLabel} — your least-explored domain.`
        : "Strengthen your least-explored domain.";
    case "new-content":
      return "Fresh content you have not tried yet.";
  }
}

export function getScenarioRecommendation(
  completedIds: ReadonlyArray<string>,
  currentScenarioId?: string
): ScenarioRecommendation | null {
  const rec = recommendNext({
    domains: scenarioCategories,
    completedIds,
    currentScenarioId
  });
  if (!rec) return null;

  for (const category of scenarioCategories) {
    const scenario = category.scenarios.find((s) => s.id === rec.scenarioId);
    if (scenario) {
      const domainLabel =
        scenarioCategories.find((c) => c.id === rec.domainId)?.label ?? null;
      return { scenario, reason: rec.reason, reasonText: reasonCopy(rec.reason, domainLabel) };
    }
  }
  return null;
}
