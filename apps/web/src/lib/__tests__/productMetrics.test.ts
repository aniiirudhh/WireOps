import { describe, expect, it } from "vitest";
import {
  computeActivationFunnel,
  computeRecommendationCtr,
  computeRetentionApprox,
  computeWvs,
  formatPercent
} from "../productMetrics";

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date("2026-06-12T12:00:00").getTime();

const validated = (createdAt: number) => ({ reason: "Validated scenario: Demo", createdAt });

describe("computeActivationFunnel", () => {
  it("computes step counts and conversion from previous step", () => {
    const steps = computeActivationFunnel({ land: 10, demo_start: 5, validate_success: 2 });
    expect(steps.map((s) => s.count)).toEqual([10, 5, 2]);
    expect(steps[0]?.conversionFromPrev).toBeNull();
    expect(steps[1]?.conversionFromPrev).toBeCloseTo(0.5);
    expect(steps[2]?.conversionFromPrev).toBeCloseTo(0.4);
  });

  it("returns null conversion when previous step is zero", () => {
    const steps = computeActivationFunnel({});
    expect(steps.every((s) => s.count === 0)).toBe(true);
    expect(steps[1]?.conversionFromPrev).toBeNull();
    expect(steps[2]?.conversionFromPrev).toBeNull();
  });
});

describe("computeRecommendationCtr", () => {
  it("computes CTR per surface", () => {
    const ctrs = computeRecommendationCtr({
      recommendation_shown_debrief: 8,
      recommendation_click_debrief: 2,
      recommendation_shown_home: 4
    });
    const debrief = ctrs.find((c) => c.surface === "debrief");
    const home = ctrs.find((c) => c.surface === "home");
    expect(debrief?.ctr).toBeCloseTo(0.25);
    expect(home?.ctr).toBe(0);
  });

  it("returns null CTR when no impressions", () => {
    const ctrs = computeRecommendationCtr({});
    expect(ctrs.every((c) => c.ctr === null)).toBe(true);
  });
});

describe("computeWvs", () => {
  it("counts validation events in the trailing 7 days only", () => {
    const events = [
      validated(NOW - 1 * DAY),
      validated(NOW - 6 * DAY),
      validated(NOW - 8 * DAY), // outside window
      { reason: "Submitted monitor feedback and retraining signal", createdAt: NOW - 1 * DAY } // not a validation
    ];
    expect(computeWvs(events, NOW)).toBe(2);
  });

  it("returns 0 for empty history", () => {
    expect(computeWvs([], NOW)).toBe(0);
  });
});

describe("computeRetentionApprox", () => {
  it("returns nulls for empty history", () => {
    expect(computeRetentionApprox([], NOW)).toEqual({
      d1: null,
      w1: null,
      firstActiveDay: null,
      activeDayCount: 0
    });
  });

  it("detects D1 retention when active the day after first activity", () => {
    const first = NOW - 10 * DAY;
    const r = computeRetentionApprox([validated(first), validated(first + DAY)], NOW);
    expect(r.d1).toBe(true);
    expect(r.activeDayCount).toBe(2);
  });

  it("reports D1 false when no activity on day 1", () => {
    const first = NOW - 10 * DAY;
    const r = computeRetentionApprox([validated(first), validated(first + 3 * DAY)], NOW);
    expect(r.d1).toBe(false);
  });

  it("detects W1 retention for activity in days 7-13", () => {
    const first = NOW - 20 * DAY;
    const r = computeRetentionApprox([validated(first), validated(first + 8 * DAY)], NOW);
    expect(r.w1).toBe(true);
  });

  it("returns null D1/W1 when not enough time has elapsed", () => {
    const r = computeRetentionApprox([validated(NOW - 2 * 60 * 60 * 1000)], NOW);
    expect(r.d1).toBeNull();
    expect(r.w1).toBeNull();
  });
});

describe("formatPercent", () => {
  it("formats ratios and handles null", () => {
    expect(formatPercent(0.256)).toBe("26%");
    expect(formatPercent(null)).toBe("—");
  });
});
