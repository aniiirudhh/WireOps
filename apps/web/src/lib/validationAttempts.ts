import { devSimDb, getScenarioDefinition, type ScenarioValidationResult } from "@wireops/core";

/**
 * Observe-only persistence of committed validation attempts (PRD 3.3).
 *
 * Written AFTER the validation pipeline produced its result — never inside XP
 * logic, never affecting XP rules, and never throwing back into the caller.
 * Attempts are local-only: Phase 2 sync converges the xp_events ledger across
 * devices into local Dexie, so the Journey analytics reading LOCAL data work
 * for both guests and account holders.
 */
export function recordValidationAttempt(input: {
  scenarioId: string;
  result: ScenarioValidationResult;
  startedAt: number | null;
}): void {
  try {
    const definition = getScenarioDefinition(input.scenarioId);
    const completed = new Set(input.result.completedObjectiveIds);
    const unmetObjectiveIds = (definition?.objectives ?? [])
      .map((o) => o.id)
      .filter((id) => !completed.has(id));

    const now = Date.now();
    const durationMs =
      input.startedAt !== null && input.startedAt <= now ? now - input.startedAt : 0;

    void devSimDb.validationAttempts
      .add({
        scenarioId: input.scenarioId,
        isValid: input.result.isValid,
        unmetObjectiveIds,
        durationMs,
        createdAt: now
      })
      .catch(() => {
        // Analytics capture must never disturb the validation flow.
      });
  } catch {
    // Same: passive capture only.
  }
}
