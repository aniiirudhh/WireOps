import { describe, expect, it } from "vitest";
import {
  buildDomainGraph,
  computeBadges,
  computeMastery,
  topologicalOrder,
  type MasteryScenario
} from "../mastery";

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

// a -> b -> c, a -> c
const chain = [
  scenario("a", ["b", "c"]),
  scenario("b", ["c"]),
  scenario("c")
];

describe("buildDomainGraph", () => {
  it("builds nodes from visible scenarios and edges from connects_to", () => {
    const graph = buildDomainGraph(chain);
    expect(graph.nodes).toEqual(["a", "b", "c"]);
    expect(graph.edges).toEqual([
      ["a", "b"],
      ["a", "c"],
      ["b", "c"]
    ]);
  });

  it("ignores dangling, self, duplicate, and hidden-target links", () => {
    const graph = buildDomainGraph([
      scenario("a", ["missing", "a", "b", "b", "ghost"]),
      scenario("b"),
      scenario("ghost", [], { hidden: true })
    ]);
    expect(graph.nodes).toEqual(["a", "b"]);
    expect(graph.edges).toEqual([["a", "b"]]);
  });

  it("excludes hidden scenarios as sources too", () => {
    const graph = buildDomainGraph([
      scenario("hidden", ["a"], { hidden: true }),
      scenario("a")
    ]);
    expect(graph.nodes).toEqual(["a"]);
    expect(graph.edges).toEqual([]);
  });
});

describe("topologicalOrder", () => {
  it("orders prerequisites before dependents, stable on ties", () => {
    const order = topologicalOrder(
      buildDomainGraph([
        scenario("c"),
        scenario("a", ["c"]),
        scenario("b", ["c"])
      ])
    );
    // a and b are both roots — definition order; c last.
    expect(order).toEqual(["a", "b", "c"]);
  });

  it("breaks ties in definition order when readiness interleaves across roots", () => {
    // Two simultaneously-ready roots (r1, r2) whose successors become ready
    // interleaved: popping r1 frees s3 (defined late), popping r2 frees s1
    // (defined early). A pop-time sort that is skipped on insert would emit
    // s3 before s1; insert-time ordering must keep definition order.
    const order = topologicalOrder(
      buildDomainGraph([
        scenario("r1", ["s3"]),
        scenario("r2", ["s1", "s2"]),
        scenario("s1"),
        scenario("s2"),
        scenario("s3", ["t1"]),
        scenario("t1")
      ])
    );
    expect(order).toEqual(["r1", "r2", "s1", "s2", "s3", "t1"]);
  });

  it("terminates on cycles and emits every node exactly once (definition-order fallback)", () => {
    const order = topologicalOrder(
      buildDomainGraph([
        scenario("x", ["y"]),
        scenario("y", ["x"]),
        scenario("z")
      ])
    );
    expect(order).toHaveLength(3);
    expect([...order].sort()).toEqual(["x", "y", "z"]);
    // z is the only in-degree-0 node; cycle members fall back to definition order.
    expect(order).toEqual(["z", "x", "y"]);
  });
});

describe("computeMastery", () => {
  it("computes completionPct over visible scenarios only", () => {
    const m = computeMastery(
      [...chain, scenario("legacy", [], { hidden: true })],
      ["a"]
    );
    expect(m.totalCount).toBe(3);
    expect(m.completedCount).toBe(1);
    expect(m.completionPct).toBe(33);
  });

  it("marks in-degree-0 scenarios as ready when nothing is completed", () => {
    const m = computeMastery(chain, []);
    expect(m.readyNext).toEqual(["a"]);
  });

  it("gates readiness on ALL prerequisites being completed", () => {
    // c has prereqs a and b; with only a done, b becomes ready but c does not.
    expect(computeMastery(chain, ["a"]).readyNext).toEqual(["b"]);
    expect(computeMastery(chain, ["a", "b"]).readyNext).toEqual(["c"]);
  });

  it("never lists completed scenarios as ready; empty domain is 0%", () => {
    expect(computeMastery(chain, ["a", "b", "c"]).readyNext).toEqual([]);
    expect(computeMastery(chain, ["a", "b", "c"]).completionPct).toBe(100);
    expect(computeMastery([], [])).toEqual({
      completionPct: 0,
      completedCount: 0,
      totalCount: 0,
      readyNext: []
    });
  });
});

describe("computeBadges", () => {
  const domains = [
    { id: "cloud", label: "Cloud", scenarios: chain },
    {
      id: "quizzes",
      label: "Quizzes",
      scenarios: ["q1", "q2", "q3", "q4", "q5"].map((id) =>
        scenario(id, [], { modality: "quiz" })
      )
    }
  ];
  const noStreak = { current: 0, longest: 0 };

  it("awards domain badge only at 100% visible completion", () => {
    const partial = computeBadges(domains, ["a", "b"], noStreak);
    expect(partial.find((b) => b.id === "domain-cloud")?.earned).toBe(false);
    const full = computeBadges(domains, ["a", "b", "c"], noStreak);
    expect(full.find((b) => b.id === "domain-cloud")?.earned).toBe(true);
    expect(full.find((b) => b.id === "domain-cloud")?.earnedKind).toBe("domain");
  });

  it("awards modality badge at >= 5 completed of that modality", () => {
    const four = computeBadges(domains, ["q1", "q2", "q3", "q4"], noStreak);
    expect(four.find((b) => b.id === "modality-quiz")?.earned).toBe(false);
    const five = computeBadges(domains, ["q1", "q2", "q3", "q4", "q5"], noStreak);
    expect(five.find((b) => b.id === "modality-quiz")?.earned).toBe(true);
    // chain scenarios default to canvas modality
    expect(five.find((b) => b.id === "modality-canvas")?.earned).toBe(false);
  });

  it("awards streak milestones on the better of current/longest", () => {
    const badges = computeBadges(domains, [], { current: 3, longest: 30 });
    expect(badges.find((b) => b.id === "streak-7")?.earned).toBe(true);
    expect(badges.find((b) => b.id === "streak-30")?.earned).toBe(true);
    expect(badges.find((b) => b.id === "streak-100")?.earned).toBe(false);
  });

  it("is deterministic: stable ids and ordering across calls", () => {
    const a = computeBadges(domains, ["a"], { current: 7, longest: 7 });
    const b = computeBadges(domains, ["a"], { current: 7, longest: 7 });
    expect(a).toEqual(b);
    expect(a.map((badge) => badge.id)).toEqual([
      "domain-cloud",
      "domain-quizzes",
      "modality-canvas",
      "modality-quiz",
      "streak-7",
      "streak-30",
      "streak-100"
    ]);
  });
});
