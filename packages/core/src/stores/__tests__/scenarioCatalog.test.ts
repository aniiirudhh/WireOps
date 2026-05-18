import { describe, it, expect, beforeEach } from "vitest";
import { assertScenarioCatalogReady, registerScenarios } from "../useScenarioStore";
import { useScenarioStore } from "../useScenarioStore";
import { isScenarioId } from "../../types/simulation";
import type {
  ScenarioSuccessCriteria,
  ObjectiveContext,
  ResolvedObjective
} from "../../types/simulation";

const BASE_CRITERIA: ScenarioSuccessCriteria = {
  requiredNodeTypes: ["vpc", "ec2"],
  minimumConnectionCoverage: 0.75
};

const mockScenario = {
  id: "test-catalog-scenario",
  title: "Test Scenario",
  xpReward: 120,
  objectives: [{ id: "obj-1", label: "Connect the nodes" }],
  hints: [{ id: "hint-1", text: "Wire left to right" }],
  successCriteria: BASE_CRITERIA,
  objectiveResolver: (ctx: ObjectiveContext) => ({
    "obj-1": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75
  })
};

beforeEach(() => {
  registerScenarios([]);
});

describe("registerScenarios", () => {
  it("populates the store catalog after registration", () => {
    registerScenarios([mockScenario]);
    const catalog = useScenarioStore.getState().catalog;
    expect(catalog["test-catalog-scenario"]).toBeDefined();
    expect(catalog["test-catalog-scenario"]?.title).toBe("Test Scenario");
  });

  it("excludes scenarios that have no successCriteria", () => {
    const nocriteriaScenario = {
      id: "no-criteria",
      title: "No Criteria",
      xpReward: 120,
      objectives: [],
      hints: [],
      successCriteria: undefined as unknown as ScenarioSuccessCriteria
    };
    registerScenarios([nocriteriaScenario]);
    const catalog = useScenarioStore.getState().catalog;
    expect(catalog["no-criteria"]).toBeUndefined();
  });

  it("resets the catalog when called with an empty array", () => {
    registerScenarios([mockScenario]);
    registerScenarios([]);
    const catalog = useScenarioStore.getState().catalog;
    expect(Object.keys(catalog)).toHaveLength(0);
  });

  it("overwrites the catalog on second call (last write wins)", () => {
    const second = { ...mockScenario, id: "second-scenario", title: "Second" };
    registerScenarios([mockScenario]);
    registerScenarios([second]);
    const catalog = useScenarioStore.getState().catalog;
    expect(catalog["test-catalog-scenario"]).toBeUndefined();
    expect(catalog["second-scenario"]).toBeDefined();
  });

  it("normalizes string objectives to object form", () => {
    const strObjScenario = {
      ...mockScenario,
      id: "str-obj",
      objectives: ["Connect nodes"] as unknown as typeof mockScenario.objectives
    };
    registerScenarios([strObjScenario]);
    const def = useScenarioStore.getState().catalog["str-obj"];
    expect(def?.objectives[0]).toEqual({ id: "obj-0", label: "Connect nodes", completed: false });
  });

  it("registers scenario ids for runtime guards", () => {
    registerScenarios([mockScenario]);
    expect(isScenarioId("test-catalog-scenario")).toBe(true);
    expect(isScenarioId("missing-scenario")).toBe(false);
  });

  it("accepts objective resolvers that return ResolvedObjective arrays", () => {
    const arrayResolverScenario = {
      ...mockScenario,
      id: "array-resolver",
      objectiveResolver: (ctx: ObjectiveContext): ResolvedObjective[] => [
        { id: "obj-1", passed: ctx.hasRequiredNodeTypes }
      ]
    };

    registerScenarios([arrayResolverScenario]);
    const result = useScenarioStore.getState().validateScenario({
      scenarioId: "array-resolver" as never,
      nodeTypes: ["vpc", "ec2"] as never,
      connectionCoverage: 0.9
    });

    expect(result.completedObjectiveIds).toContain("obj-1");
    expect(result.isValid).toBe(true);
  });
});

describe("getScenario (store action)", () => {
  it("returns the scenario definition when registered", () => {
    registerScenarios([mockScenario]);
    const def = useScenarioStore.getState().getScenario("test-catalog-scenario" as never);
    expect(def).toBeDefined();
    expect(def!.id).toBe("test-catalog-scenario");
  });

  it("returns undefined for unknown id after registration", () => {
    registerScenarios([mockScenario]);
    const def = useScenarioStore.getState().getScenario("nonexistent" as never);
    expect(def).toBeUndefined();
  });

  it("returns undefined when catalog is empty", () => {
    registerScenarios([]);
    const def = useScenarioStore.getState().getScenario("any-id" as never);
    expect(def).toBeUndefined();
  });
});

describe("assertScenarioCatalogReady", () => {
  it("throws before scenarios are registered", () => {
    registerScenarios([]);
    expect(() => assertScenarioCatalogReady()).toThrow(/Scenario catalog is empty/);
  });

  it("does not throw after scenarios are registered", () => {
    registerScenarios([mockScenario]);
    expect(() => assertScenarioCatalogReady()).not.toThrow();
  });
});
