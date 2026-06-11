import { describe, expect, it } from "vitest";
import { recommendNext } from "../recommend";
import type { DomainGroup, MasteryScenario } from "../mastery";

function scenario(
  id: string,
  connectsTo: string[] = [],
  extra: Partial<MasteryScenario> = {}
): MasteryScenario {
  return {
    id,
    ...(connectsTo.length > 0 ? { integration: { connects_to: connectsTo } } : {}),
    ...extra
  };
}

function domain(id: string, scenarios: MasteryScenario[]): DomainGroup {
  return { id, label: id, scenarios };
}

// cloud: a -> b -> c, plus standalone d. mlops: x -> y.
const cloud = domain("cloud", [
  scenario("a", ["b"]),
  scenario("b", ["c"]),
  scenario("c"),
  scenario("d")
]);
const mlops = domain("mlops", [scenario("x", ["y"]), scenario("y")]);
const domains = [cloud, mlops];

describe("recommendNext — rule 1: prerequisite (current domain)", () => {
  it("prefers connects_to of the just-completed scenario when ready", () => {
    expect(
      recommendNext({ domains, completedIds: ["a"], currentScenarioId: "a" })
    ).toEqual({ scenarioId: "b", reason: "prerequisite", domainId: "cloud" });
  });

  it("skips connects_to targets whose prerequisites are not met", () => {
    // a connects to b, but pretend a links straight to c too.
    const tricky = domain("cloud", [
      scenario("a", ["c", "d"]),
      scenario("b", ["c"]),
      scenario("c"),
      scenario("d")
    ]);
    // c not ready (b incomplete) -> d is the first ready connects_to target.
    expect(
      recommendNext({ domains: [tricky], completedIds: ["a"], currentScenarioId: "a" })
    ).toEqual({ scenarioId: "d", reason: "prerequisite", domainId: "cloud" });
  });

  it("falls back to any readyNext in the domain when connects_to is exhausted", () => {
    // b complete -> c ready; current is b but its connects_to (c) is ready, so
    // use a leaf scenario: current = c (no connects_to), d still ready.
    expect(
      recommendNext({ domains, completedIds: ["a", "b", "c"], currentScenarioId: "c" })
    ).toEqual({ scenarioId: "d", reason: "prerequisite", domainId: "cloud" });
  });

  it("never recommends the current scenario itself", () => {
    // a uncompleted and ready, but it is the current scenario. Rule 1 is
    // skipped (a not completed), so weakest-domain picks the next ready id.
    const rec = recommendNext({ domains, completedIds: [], currentScenarioId: "a" });
    expect(rec?.scenarioId).not.toBe("a");
    expect(rec).toEqual({ scenarioId: "d", reason: "weakest-domain", domainId: "cloud" });
  });

  it("skips rule 1 when the current scenario is not completed", () => {
    // current = b (uncompleted): no "prerequisite" claim; falls through to
    // weakest-domain (mlops at 0% vs cloud at 25%).
    expect(
      recommendNext({ domains, completedIds: ["a"], currentScenarioId: "b" })
    ).toEqual({ scenarioId: "x", reason: "weakest-domain", domainId: "mlops" });
  });

  it("ignores hidden scenarios when resolving the current domain", () => {
    const withHidden = domain("cloud", [
      scenario("hidden-demo", [], { hidden: true }),
      scenario("a", ["b"]),
      scenario("b")
    ]);
    expect(
      recommendNext({
        domains: [withHidden],
        completedIds: ["hidden-demo"],
        currentScenarioId: "hidden-demo"
      })?.scenarioId
    ).toBe("a");
  });
});

describe("recommendNext — rule 2: weakest domain", () => {
  it("picks readyNext from the lowest-completion domain when no current scenario", () => {
    // cloud 2/4 = 50%, mlops 0/2 = 0% -> mlops wins.
    expect(recommendNext({ domains, completedIds: ["a", "b"] })).toEqual({
      scenarioId: "x",
      reason: "weakest-domain",
      domainId: "mlops"
    });
  });

  it("moves to the weakest domain when the current domain is fully complete", () => {
    expect(
      recommendNext({
        domains,
        completedIds: ["a", "b", "c", "d"],
        currentScenarioId: "d"
      })
    ).toEqual({ scenarioId: "x", reason: "weakest-domain", domainId: "mlops" });
  });

  it("breaks completion ties by domain order", () => {
    // Both domains at 0% -> first-listed (cloud) wins; a and d both ready,
    // a is defined first.
    expect(recommendNext({ domains, completedIds: [] })).toEqual({
      scenarioId: "a",
      reason: "weakest-domain",
      domainId: "cloud"
    });
  });

  it("skips empty domains", () => {
    const empty = domain("empty", []);
    expect(recommendNext({ domains: [empty, mlops], completedIds: [] })).toEqual({
      scenarioId: "x",
      reason: "weakest-domain",
      domainId: "mlops"
    });
  });

  it("is deterministic for identical inputs", () => {
    const first = recommendNext({ domains, completedIds: ["a"] });
    const second = recommendNext({ domains, completedIds: ["a"] });
    expect(first).toEqual(second);
  });
});

describe("recommendNext — rule 3: new-content fallback and null", () => {
  it("handles a current scenario id missing from the catalog by ranking domains (rule ordering)", () => {
    const solo = domain("solo", [scenario("only")]);
    const done = domain("done", [scenario("z")]);
    const rec = recommendNext({
      domains: [done, solo],
      completedIds: ["z"],
      currentScenarioId: "missing-from-catalog"
    });
    expect(rec).toEqual({ scenarioId: "only", reason: "weakest-domain", domainId: "solo" });
  });

  it("returns null when the only uncompleted scenario is the current one", () => {
    const d = domain("cloud", [scenario("a")]);
    expect(
      recommendNext({ domains: [d], completedIds: [], currentScenarioId: "a" })
    ).toBeNull();
  });

  it("new-content picks the last-defined uncompleted scenario when rule 2 cannot (cycle-free guarantee bypassed via hidden prereqs)", () => {
    // Cycle: p <-> q. Neither has all prereqs complete -> readyNext empty,
    // completionPct < 100 -> rule 2 yields nothing; rule 3 returns the
    // last-defined uncompleted scenario (q).
    const cyclic = domain("cyclic", [scenario("p", ["q"]), scenario("q", ["p"])]);
    expect(recommendNext({ domains: [cyclic], completedIds: [] })).toEqual({
      scenarioId: "q",
      reason: "new-content",
      domainId: "cyclic"
    });
  });

  it("returns null when everything is complete", () => {
    expect(
      recommendNext({ domains, completedIds: ["a", "b", "c", "d", "x", "y"] })
    ).toBeNull();
    expect(
      recommendNext({
        domains,
        completedIds: ["a", "b", "c", "d", "x", "y"],
        currentScenarioId: "y"
      })
    ).toBeNull();
  });

  it("returns null for an empty catalog", () => {
    expect(recommendNext({ domains: [], completedIds: [] })).toBeNull();
  });

  it("accepts a Set for completedIds", () => {
    expect(
      recommendNext({ domains, completedIds: new Set(["a", "b"]) })?.scenarioId
    ).toBe("x");
  });
});
