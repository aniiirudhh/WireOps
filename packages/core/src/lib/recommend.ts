/**
 * Rule-based next-scenario recommender (PRD 3.2, Phase 3 retention).
 *
 * Pure and deterministic — same inputs always yield the same recommendation.
 * Rules, in priority order:
 *
 * 1. "prerequisite": stay in the CURRENT scenario's domain. Prefer the
 *    just-completed scenario's `connects_to` targets that are ready, then any
 *    other readyNext scenario in that domain (definition order).
 * 2. "weakest-domain": pick the readyNext scenario from the weakest domain —
 *    lowest completionPct among domains with >0 scenarios and <100% complete.
 *    Ties break toward the earlier-listed domain.
 * 3. "new-content": fallback — the last-defined uncompleted scenario anywhere
 *    (newest content lives at the end of the catalog).
 *
 * Returns null when everything visible is completed. The recommendation is
 * guidance only: surfaces render it as a button, never auto-navigate.
 */

import { computeMastery, visibleScenarios } from "./mastery";
import type { DomainGroup, MasteryScenario } from "./mastery";

export type RecommendationReason = "prerequisite" | "weakest-domain" | "new-content";

export interface Recommendation {
  scenarioId: string;
  reason: RecommendationReason;
  /** Domain the recommended scenario belongs to (null only if untracked). */
  domainId: string | null;
}

export interface RecommendInput {
  domains: DomainGroup[];
  completedIds: ReadonlyArray<string> | ReadonlySet<string>;
  /** The scenario the learner just completed / is viewing, if any. */
  currentScenarioId?: string | undefined;
}

function toSet(ids: ReadonlyArray<string> | ReadonlySet<string>): ReadonlySet<string> {
  return ids instanceof Set ? ids : new Set(ids);
}

export function recommendNext({
  domains,
  completedIds,
  currentScenarioId
}: RecommendInput): Recommendation | null {
  const completed = toSet(completedIds);
  const eligible = (id: string) => !completed.has(id) && id !== currentScenarioId;

  // Rule 1: prerequisite chain within the current scenario's domain.
  // Only applies when the current scenario was actually completed — otherwise
  // "prerequisite" would be a lie and we fall through to weakest-domain.
  if (currentScenarioId && completed.has(currentScenarioId)) {
    const domain = domains.find((d) =>
      visibleScenarios(d.scenarios).some((s) => s.id === currentScenarioId)
    );
    if (domain) {
      const visible = visibleScenarios(domain.scenarios);
      const mastery = computeMastery(visible, completed);
      const ready = new Set(mastery.readyNext);
      const current = visible.find((s: MasteryScenario) => s.id === currentScenarioId);

      for (const target of current?.integration?.connects_to ?? []) {
        if (ready.has(target) && eligible(target)) {
          return { scenarioId: target, reason: "prerequisite", domainId: domain.id };
        }
      }
      const next = mastery.readyNext.find(eligible);
      if (next) {
        return { scenarioId: next, reason: "prerequisite", domainId: domain.id };
      }
    }
  }

  // Rule 2: readyNext from the weakest in-progress domain.
  const ranked = domains
    .map((domain, index) => ({
      domain,
      index,
      mastery: computeMastery(visibleScenarios(domain.scenarios), completed)
    }))
    .filter(({ mastery }) => mastery.totalCount > 0 && mastery.completionPct < 100)
    .sort(
      (a, b) => a.mastery.completionPct - b.mastery.completionPct || a.index - b.index
    );
  for (const { domain, mastery } of ranked) {
    const next = mastery.readyNext.find(eligible);
    if (next) {
      return { scenarioId: next, reason: "weakest-domain", domainId: domain.id };
    }
  }

  // Rule 3: newest content — last-defined uncompleted scenario anywhere.
  // Reached when no domain has a readyNext candidate (e.g. prerequisite
  // cycles leave readyNext empty even though uncompleted scenarios remain).
  for (let d = domains.length - 1; d >= 0; d--) {
    const domain = domains[d] as DomainGroup;
    const visible = visibleScenarios(domain.scenarios);
    for (let i = visible.length - 1; i >= 0; i--) {
      const id = (visible[i] as MasteryScenario).id;
      if (eligible(id)) {
        return { scenarioId: id, reason: "new-content", domainId: domain.id };
      }
    }
  }

  return null;
}
