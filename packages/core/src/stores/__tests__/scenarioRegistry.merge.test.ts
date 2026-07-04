import { beforeEach, describe, expect, it } from "vitest";
import {
  getScenarioDefinition,
  getScenarioObjectiveResolver,
  mergeScenarioDefinitions,
  registerScenarioDefinitions,
  type ScenarioRegistration
} from "../scenarioRegistry";
import { isScenarioId, type ObjectiveContext } from "../../types/simulation";

// Task 4.6 invariant: runtime (pro) registration must MERGE into the registry.
// registerScenarioDefinitions REPLACES the snapshot — if the pro path ever
// used it, every free scenario registered at startup would vanish.

const freeScenario: ScenarioRegistration = {
  id: "free-scenario",
  title: "Free Scenario",
  xpReward: 100,
  objectives: [{ id: "free-obj", label: "Do the free thing" }],
  hints: ["A free hint"],
  successCriteria: { minimumUptime: 90 },
  objectiveResolver: () => ({ "free-obj": true })
};

const proScenario: ScenarioRegistration = {
  id: "pro-test-scenario",
  title: "Pro Scenario",
  xpReward: 300,
  objectives: [{ id: "pro-obj", label: "Do the pro thing" }],
  hints: ["A pro hint"],
  successCriteria: { minimumUptime: 97 },
  objectiveResolver: (ctx) => ({ "pro-obj": ctx.uptime >= 97 })
};

function contextWithUptime(uptime: number): ObjectiveContext {
  return {
    hasRequiredNodeTypes: true,
    accuracy: 0,
    f1Score: 0,
    driftScore: 0,
    deployed: false,
    totalCost: 0,
    uptime,
    connectionCoverage: 1,
    ec2Count: 0,
    hasDatasetFetcher: false,
    hasTrainer: false,
    hasEvaluator: false,
    hasMLOpsDeployer: false,
    hasMonitor: false,
    hasRds: false,
    hasLambda: false,
    hasS3: false,
    hasRedis: false,
    hasApiGateway: false,
    hasCloudFront: false
  };
}

describe("mergeScenarioDefinitions", () => {
  beforeEach(() => {
    registerScenarioDefinitions([freeScenario]);
  });

  it("preserves previously registered (free) scenarios", () => {
    mergeScenarioDefinitions([proScenario]);

    expect(getScenarioDefinition("free-scenario")).toBeDefined();
    expect(getScenarioDefinition("free-scenario")?.title).toBe("Free Scenario");
    expect(getScenarioObjectiveResolver("free-scenario")).toBeDefined();
    expect(isScenarioId("free-scenario")).toBe(true);
  });

  it("adds the merged scenario with definition, resolver, and valid id", () => {
    expect(getScenarioDefinition("pro-test-scenario")).toBeUndefined();
    expect(isScenarioId("pro-test-scenario")).toBe(false);

    const { total, ids } = mergeScenarioDefinitions([proScenario]);

    expect(total).toBe(2);
    expect(ids).toEqual(["free-scenario", "pro-test-scenario"]);
    expect(getScenarioDefinition("pro-test-scenario")?.xpReward).toBe(300);
    expect(isScenarioId("pro-test-scenario")).toBe(true);

    const resolver = getScenarioObjectiveResolver("pro-test-scenario");
    expect(resolver?.(contextWithUptime(98))).toEqual({ "pro-obj": true });
    expect(resolver?.(contextWithUptime(90))).toEqual({ "pro-obj": false });
  });

  it("re-merging the same id does not duplicate it", () => {
    mergeScenarioDefinitions([proScenario]);
    const { ids } = mergeScenarioDefinitions([proScenario]);

    expect(ids.filter((id) => id === "pro-test-scenario")).toHaveLength(1);
  });

  it("does not mutate a previously fetched definition snapshot", () => {
    const before = getScenarioDefinition("free-scenario");
    mergeScenarioDefinitions([proScenario]);

    expect(before?.title).toBe("Free Scenario");
    expect(before?.objectives).toEqual([
      { id: "free-obj", label: "Do the free thing", completed: false }
    ]);
  });
});
