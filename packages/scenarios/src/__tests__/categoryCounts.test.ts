import { describe, expect, it } from "vitest";
import { allScenarios, scenarioCategories } from "../categories";

// ScenarioPicker derives counts as:
//   per-category badge = categories[].scenarios filtered by !hidden
//   "All" badge        = scenarios prop (allScenarios) filtered by !hidden
// These tests assert the two sources stay consistent with the id-dedupe
// applied in categories/index.ts, so badges never inflate or deflate.
describe("scenario category counts", () => {
  it("allScenarios contains no duplicate ids", () => {
    const ids = allScenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // Hidden legacy duplicates (superseded by redesigned scenarios via
  // withHiddenLegacy) are allowed; only visible scenarios must be unique,
  // since those are what the badge counts.
  it("no category contains duplicate visible ids within itself", () => {
    for (const category of scenarioCategories) {
      const ids = category.scenarios.filter((s) => !s.hidden).map((s) => s.id);
      expect(new Set(ids).size, `category "${category.id}" has visible duplicates`).toBe(
        ids.length
      );
    }
  });

  it("every category scenario is present in allScenarios", () => {
    const allIds = new Set(allScenarios.map((s) => s.id));
    for (const category of scenarioCategories) {
      for (const scenario of category.scenarios) {
        expect(allIds.has(scenario.id), `"${scenario.id}" missing from allScenarios`).toBe(true);
      }
    }
  });

  it('"All" badge count equals unique visible scenarios across categories', () => {
    const visibleAll = allScenarios.filter((s) => !s.hidden).length;
    const uniqueVisible = new Set(
      scenarioCategories.flatMap((c) => c.scenarios.filter((s) => !s.hidden).map((s) => s.id))
    ).size;
    expect(visibleAll).toBe(uniqueVisible);
  });

  it("per-category badge counts match visible membership arrays", () => {
    for (const category of scenarioCategories) {
      const badgeCount = category.scenarios.filter((s) => !s.hidden).length;
      const uniqueVisible = new Set(
        category.scenarios.filter((s) => !s.hidden).map((s) => s.id)
      ).size;
      expect(badgeCount, `category "${category.id}" badge would double-count`).toBe(uniqueVisible);
    }
  });

  it("hidden demo scenario never reaches any category", () => {
    for (const category of scenarioCategories) {
      expect(category.scenarios.some((s) => s.id === "canvas-demo")).toBe(false);
    }
  });
});
