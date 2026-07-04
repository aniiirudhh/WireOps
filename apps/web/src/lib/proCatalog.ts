import type { ProScenarioMeta, ScenarioCard } from "@wireops/scenarios";
import type { ProScenarioDefinition } from "./proContent";

// Pure helpers for rendering locked pro cards in the picker (Task 4.8).
// PRO_SCENARIO_INDEX entries are metadata only; a full ScenarioCard can be
// built solely from the server-served definition after loadProScenario().

/**
 * Pro metas that belong to the picker's selected category chip.
 * "all" returns every entry.
 */
export function proMetasForCategory(
  metas: readonly ProScenarioMeta[],
  categoryId: string
): ProScenarioMeta[] {
  if (categoryId === "all") return [...metas];
  return metas.filter((meta) => meta.category === categoryId);
}

/**
 * Builds a ScenarioCard from locked-card metadata plus the fetched pro
 * definition, so the entitled path can reuse the exact same onSelect handler
 * free cards use. The objective resolver is registered separately by
 * loadProScenario(); the card itself only needs the launchable fields.
 */
export function proDefinitionToCard(
  meta: ProScenarioMeta,
  definition: ProScenarioDefinition
): ScenarioCard {
  return {
    id: definition.id,
    title: definition.title,
    description: definition.description,
    xpReward: definition.xpReward,
    objectives: definition.objectives,
    hints: definition.hints,
    scene: definition.scene,
    category: meta.category,
    modality: meta.modality,
    tier: "pro",
    successCriteria: definition.successCriteria
  };
}
