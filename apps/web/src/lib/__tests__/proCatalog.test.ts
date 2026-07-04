import { describe, expect, it } from "vitest";
import type { ProScenarioMeta } from "@wireops/scenarios";
import { proDefinitionToCard, proMetasForCategory } from "../proCatalog";
import type { ProScenarioDefinition } from "../proContent";

const METAS: readonly ProScenarioMeta[] = [
  {
    id: "pro-a",
    title: "Pro A",
    description: "Cloud pro scenario",
    category: "cloud",
    modality: "canvas",
    tier: "pro"
  },
  {
    id: "pro-b",
    title: "Pro B",
    description: "MLOps pro scenario",
    category: "mlops",
    modality: "quiz",
    tier: "pro"
  }
];

describe("proMetasForCategory", () => {
  it("returns every meta for the all chip", () => {
    expect(proMetasForCategory(METAS, "all").map((m) => m.id)).toEqual(["pro-a", "pro-b"]);
  });

  it("filters by category id", () => {
    expect(proMetasForCategory(METAS, "cloud").map((m) => m.id)).toEqual(["pro-a"]);
    expect(proMetasForCategory(METAS, "mlops").map((m) => m.id)).toEqual(["pro-b"]);
  });

  it("returns an empty list for categories without pro content", () => {
    expect(proMetasForCategory(METAS, "security")).toEqual([]);
  });

  it("does not mutate the source index", () => {
    const result = proMetasForCategory(METAS, "all");
    expect(result).not.toBe(METAS);
  });
});

describe("proDefinitionToCard", () => {
  it("builds a launchable ScenarioCard from meta plus served definition", () => {
    const definition: ProScenarioDefinition = {
      id: "pro-a",
      title: "Pro A",
      description: "Served description",
      xpReward: 300,
      tier: "pro",
      category: "cloud",
      modality: "canvas",
      objectives: [{ id: "obj-1", label: "Wire it" }],
      hints: [{ id: "hint-1", text: "A hint" }],
      scene: { nodes: [], edges: [] },
      successCriteria: { minimumUptime: 97 },
      objectiveRules: { "obj-1": [{ metric: "uptime", op: "gte", value: 97 }] }
    };

    const card = proDefinitionToCard(METAS[0]!, definition);

    expect(card).toMatchObject({
      id: "pro-a",
      title: "Pro A",
      description: "Served description",
      xpReward: 300,
      category: "cloud",
      modality: "canvas",
      tier: "pro",
      successCriteria: { minimumUptime: 97 }
    });
    expect(card.scene).toBe(definition.scene);
    expect(card.objectives).toBe(definition.objectives);
  });
});
