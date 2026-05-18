import { describe, it, expect, beforeEach } from "vitest";
import { registerScenarios, useScenarioStore } from "../useScenarioStore";
import type { ObjectiveContext, ScenarioId } from "../../types/simulation";

const SCENARIO_ID = "test-validation-scenario" as ScenarioId;

const baseScenario = {
  id: SCENARIO_ID,
  title: "Validation Test",
  xpReward: 160,
  objectives: [{ id: "obj-1", label: "Connect core services" }],
  hints: [],
  successCriteria: {
    requiredNodeTypes: ["vpc", "lb", "ec2", "rds"] as never,
    minimumConnectionCoverage: 0.75,
    minimumUptime: 96,
    maximumTotalCost: 900,
    maximumLatency: 160
  },
  objectiveResolver: (ctx: ObjectiveContext) => ({
    "obj-1": ctx.hasRequiredNodeTypes && ctx.connectionCoverage >= 0.75
  })
};

const VALID_INPUT = {
  scenarioId: SCENARIO_ID,
  nodeTypes: ["vpc", "lb", "ec2", "rds"] as never,
  connectionCoverage: 0.8,
  uptime: 98,
  totalCost: 800,
  latency: 120
};

beforeEach(() => {
  registerScenarios([baseScenario]);
});

describe("buildValidationResult (via validateScenario)", () => {
  it("returns isValid true when all criteria are met", () => {
    const result = useScenarioStore.getState().validateScenario(VALID_INPUT);
    expect(result.isValid).toBe(true);
    expect(result.xpAwarded).toBeGreaterThan(0);
  });

  it("awards the scenario XP reward on success", () => {
    const result = useScenarioStore.getState().validateScenario(VALID_INPUT);
    expect(result.xpAwarded).toBe(baseScenario.xpReward);
  });

  it("awards 0 XP on failure", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      nodeTypes: ["vpc"] as never
    });
    expect(result.xpAwarded).toBe(0);
  });

  it("fails when required node types are missing", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      nodeTypes: ["vpc", "lb"] as never
    });
    expect(result.isValid).toBe(false);
    const criterion = result.criteria.find((c) => c.id === "requiredNodeTypes");
    expect(criterion?.passed).toBe(false);
  });

  it("fails when connection coverage is below threshold", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      connectionCoverage: 0.5
    });
    expect(result.isValid).toBe(false);
    const criterion = result.criteria.find((c) => c.id === "minimumConnectionCoverage");
    expect(criterion?.passed).toBe(false);
  });

  it("fails when latency exceeds maximum", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      latency: 200
    });
    expect(result.isValid).toBe(false);
    const criterion = result.criteria.find((c) => c.id === "maximumLatency");
    expect(criterion?.passed).toBe(false);
  });

  it("fails when cost exceeds maximum", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      totalCost: 1000
    });
    expect(result.isValid).toBe(false);
    const criterion = result.criteria.find((c) => c.id === "maximumTotalCost");
    expect(criterion?.passed).toBe(false);
  });

  it("fails when uptime is below minimum", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      uptime: 95.9
    });
    expect(result.isValid).toBe(false);
    const criterion = result.criteria.find((c) => c.id === "minimumUptime");
    expect(criterion?.passed).toBe(false);
  });

  it("passes when uptime is exactly at the boundary (96.0)", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      uptime: 96.0
    });
    const criterion = result.criteria.find((c) => c.id === "minimumUptime");
    expect(criterion?.passed).toBe(true);
  });

  it("returns isValid false (not an error) for unknown scenario id", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      scenarioId: "nonexistent-scenario" as ScenarioId
    });
    expect(result.isValid).toBe(false);
    expect(result.xpAwarded).toBe(0);
  });

  it("includes feedback messages on failure", () => {
    const result = useScenarioStore.getState().validateScenario({
      ...VALID_INPUT,
      nodeTypes: ["vpc"] as never
    });
    expect(result.feedback.length).toBeGreaterThan(0);
    expect(result.feedback.some((f) => f.includes("Missing required node types"))).toBe(true);
  });

  it("marks completedObjectiveIds correctly on success", () => {
    const result = useScenarioStore.getState().validateScenario(VALID_INPUT);
    expect(result.completedObjectiveIds).toContain("obj-1");
  });

  it("commit: true persists completed objectives in store catalog", () => {
    useScenarioStore.getState().validateScenario({ ...VALID_INPUT, commit: true });
    const def = useScenarioStore.getState().catalog[SCENARIO_ID];
    expect(def?.objectives.every((o) => o.completed)).toBe(true);
  });

  it("commit: true adds scenario to completedScenarioIds", () => {
    useScenarioStore.getState().validateScenario({ ...VALID_INPUT, commit: true });
    expect(useScenarioStore.getState().completedScenarioIds).toContain(SCENARIO_ID);
  });
});
