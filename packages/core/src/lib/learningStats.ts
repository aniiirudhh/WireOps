import type { ValidationAttemptRecord } from "./db";

/**
 * Pure learning-analytics model (PRD 3.3). Derives per-scenario retry/timing
 * stats, weakest objectives, and a recent-success trend from the locally
 * persisted validation attempts. No I/O — callers feed it the Dexie
 * `validationAttempts` rows (which serve both guests and account holders,
 * since Phase 2 sync converges remote ledgers into local Dexie).
 */

export interface ScenarioAttemptStats {
  attempts: number;
  successes: number;
  /** Failed attempts before the first successful validation (null if never succeeded). */
  retriesBeforeFirstSuccess: number | null;
  medianTimeToValidateMs: number | null;
}

export interface WeakObjective {
  objectiveId: string;
  scenarioId: string;
  unmetCount: number;
}

export interface ValidationTrend {
  /** Success rate over the most recent (up to) 10 validations, 0..1. */
  recentRate: number | null;
  /** Success rate over the 10 validations before those, 0..1. */
  previousRate: number | null;
  /** recentRate - previousRate, null when either window is empty. */
  delta: number | null;
}

export interface LearningStats {
  totalAttempts: number;
  totalSuccesses: number;
  /** Overall success rate 0..1, null when no attempts. */
  successRate: number | null;
  /** Mean of retriesBeforeFirstSuccess across scenarios that succeeded at least once. */
  averageRetriesBeforeSuccess: number | null;
  perScenario: Map<string, ScenarioAttemptStats>;
  weakestObjectives: WeakObjective[];
  trend: ValidationTrend;
}

const TREND_WINDOW = 10;

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const upper = sorted[mid] ?? 0;
  const lower = sorted[mid - 1] ?? upper;
  return sorted.length % 2 === 1 ? upper : (lower + upper) / 2;
}

function rate(attempts: ValidationAttemptRecord[]): number | null {
  if (attempts.length === 0) return null;
  return attempts.filter((a) => a.isValid).length / attempts.length;
}

export function computeLearningStats(
  attempts: ValidationAttemptRecord[],
  options: { weakestObjectivesLimit?: number } = {}
): LearningStats {
  const limit = options.weakestObjectivesLimit ?? 5;
  const ordered = [...attempts].sort((a, b) => a.createdAt - b.createdAt);

  const perScenario = new Map<string, ScenarioAttemptStats>();
  const byScenario = new Map<string, ValidationAttemptRecord[]>();
  for (const attempt of ordered) {
    const list = byScenario.get(attempt.scenarioId) ?? [];
    byScenario.set(attempt.scenarioId, [...list, attempt]);
  }

  for (const [scenarioId, rows] of byScenario) {
    const firstSuccessIndex = rows.findIndex((r) => r.isValid);
    perScenario.set(scenarioId, {
      attempts: rows.length,
      successes: rows.filter((r) => r.isValid).length,
      retriesBeforeFirstSuccess: firstSuccessIndex === -1 ? null : firstSuccessIndex,
      medianTimeToValidateMs: median(
        rows.map((r) => r.durationMs).filter((d) => Number.isFinite(d) && d >= 0)
      )
    });
  }

  const unmetCounts = new Map<string, WeakObjective>();
  for (const attempt of ordered) {
    for (const objectiveId of attempt.unmetObjectiveIds) {
      const key = `${attempt.scenarioId}::${objectiveId}`;
      const existing = unmetCounts.get(key);
      unmetCounts.set(key, {
        objectiveId,
        scenarioId: attempt.scenarioId,
        unmetCount: (existing?.unmetCount ?? 0) + 1
      });
    }
  }
  const weakestObjectives = [...unmetCounts.values()]
    .sort((a, b) => b.unmetCount - a.unmetCount || a.objectiveId.localeCompare(b.objectiveId))
    .slice(0, limit);

  const recent = ordered.slice(-TREND_WINDOW);
  const previous = ordered.slice(-TREND_WINDOW * 2, -TREND_WINDOW);
  const recentRate = rate(recent);
  const previousRate = rate(previous);

  const totalAttempts = ordered.length;
  const totalSuccesses = ordered.filter((a) => a.isValid).length;
  const retryValues = [...perScenario.values()]
    .map((s) => s.retriesBeforeFirstSuccess)
    .filter((v): v is number => v !== null);

  return {
    totalAttempts,
    totalSuccesses,
    successRate: totalAttempts === 0 ? null : totalSuccesses / totalAttempts,
    averageRetriesBeforeSuccess:
      retryValues.length === 0
        ? null
        : retryValues.reduce((sum, v) => sum + v, 0) / retryValues.length,
    perScenario,
    weakestObjectives,
    trend: {
      recentRate,
      previousRate,
      delta:
        recentRate === null || previousRate === null ? null : recentRate - previousRate
    }
  };
}
