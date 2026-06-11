import { describe, expect, it } from "vitest";
import { computeLearningStats } from "../learningStats";
import type { ValidationAttemptRecord } from "../db";

function attempt(partial: Partial<ValidationAttemptRecord> & { createdAt: number }): ValidationAttemptRecord {
  return {
    scenarioId: "s1",
    isValid: false,
    unmetObjectiveIds: [],
    durationMs: 1000,
    ...partial
  };
}

describe("computeLearningStats", () => {
  it("returns empty model for no attempts", () => {
    const stats = computeLearningStats([]);
    expect(stats.totalAttempts).toBe(0);
    expect(stats.successRate).toBeNull();
    expect(stats.averageRetriesBeforeSuccess).toBeNull();
    expect(stats.perScenario.size).toBe(0);
    expect(stats.weakestObjectives).toEqual([]);
    expect(stats.trend).toEqual({ recentRate: null, previousRate: null, delta: null });
  });

  it("computes per-scenario attempts, successes, and retries before first success", () => {
    const stats = computeLearningStats([
      attempt({ createdAt: 1, isValid: false }),
      attempt({ createdAt: 2, isValid: false }),
      attempt({ createdAt: 3, isValid: true }),
      attempt({ createdAt: 4, isValid: true }),
      attempt({ createdAt: 5, scenarioId: "s2", isValid: false })
    ]);

    const s1 = stats.perScenario.get("s1");
    expect(s1).toMatchObject({ attempts: 4, successes: 2, retriesBeforeFirstSuccess: 2 });
    const s2 = stats.perScenario.get("s2");
    expect(s2).toMatchObject({ attempts: 1, successes: 0, retriesBeforeFirstSuccess: null });
    expect(stats.totalAttempts).toBe(5);
    expect(stats.totalSuccesses).toBe(2);
    expect(stats.successRate).toBeCloseTo(2 / 5);
    expect(stats.averageRetriesBeforeSuccess).toBe(2);
  });

  it("handles unsorted input by createdAt ordering", () => {
    const stats = computeLearningStats([
      attempt({ createdAt: 3, isValid: true }),
      attempt({ createdAt: 1, isValid: false }),
      attempt({ createdAt: 2, isValid: false })
    ]);
    expect(stats.perScenario.get("s1")?.retriesBeforeFirstSuccess).toBe(2);
  });

  it("computes median time to validate for odd and even counts, ignoring bad durations", () => {
    const odd = computeLearningStats([
      attempt({ createdAt: 1, durationMs: 100 }),
      attempt({ createdAt: 2, durationMs: 300 }),
      attempt({ createdAt: 3, durationMs: 200 })
    ]);
    expect(odd.perScenario.get("s1")?.medianTimeToValidateMs).toBe(200);

    const even = computeLearningStats([
      attempt({ createdAt: 1, durationMs: 100 }),
      attempt({ createdAt: 2, durationMs: 300 }),
      attempt({ createdAt: 3, durationMs: -5 }),
      attempt({ createdAt: 4, durationMs: Number.NaN })
    ]);
    expect(even.perScenario.get("s1")?.medianTimeToValidateMs).toBe(200);
  });

  it("computes median time to validate for a single attempt", () => {
    const single = computeLearningStats([attempt({ createdAt: 1, durationMs: 150 })]);
    expect(single.perScenario.get("s1")?.medianTimeToValidateMs).toBe(150);
  });

  it("ranks weakest objectives by unmet count with scenario context, capped", () => {
    const rows = [
      attempt({ createdAt: 1, unmetObjectiveIds: ["a", "b"] }),
      attempt({ createdAt: 2, unmetObjectiveIds: ["a"] }),
      attempt({ createdAt: 3, scenarioId: "s2", unmetObjectiveIds: ["a", "c", "d", "e", "f", "g"] })
    ];
    const stats = computeLearningStats(rows, { weakestObjectivesLimit: 3 });
    expect(stats.weakestObjectives).toHaveLength(3);
    expect(stats.weakestObjectives[0]).toEqual({ objectiveId: "a", scenarioId: "s1", unmetCount: 2 });
    // Same scenario+objective counts separately from other scenarios.
    expect(stats.weakestObjectives.some((w) => w.scenarioId === "s2" && w.objectiveId === "a")).toBe(true);
  });

  it("computes last-10 vs previous-10 trend", () => {
    // 20 attempts: first 10 all failures, last 10 all successes.
    const rows = Array.from({ length: 20 }, (_, i) =>
      attempt({ createdAt: i + 1, isValid: i >= 10 })
    );
    const stats = computeLearningStats(rows);
    expect(stats.trend.recentRate).toBe(1);
    expect(stats.trend.previousRate).toBe(0);
    expect(stats.trend.delta).toBe(1);
  });

  it("trend has null previous window when fewer than 11 attempts", () => {
    const rows = Array.from({ length: 8 }, (_, i) => attempt({ createdAt: i + 1, isValid: true }));
    const stats = computeLearningStats(rows);
    expect(stats.trend.recentRate).toBe(1);
    expect(stats.trend.previousRate).toBeNull();
    expect(stats.trend.delta).toBeNull();
  });

  it("does not mutate the input array", () => {
    const rows = [attempt({ createdAt: 2 }), attempt({ createdAt: 1 })];
    const snapshot = [...rows];
    computeLearningStats(rows);
    expect(rows).toEqual(snapshot);
  });
});
