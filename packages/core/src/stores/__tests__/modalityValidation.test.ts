import { describe, it, expect, beforeEach } from "vitest";
import { registerScenarios, useScenarioStore } from "../useScenarioStore";
import type { ObjectiveContext, ScenarioId } from "../../types/simulation";

const SLIDER_ID = "test-slider-scenario" as ScenarioId;
const DND_ID = "test-dnd-scenario" as ScenarioId;
const QUIZ_ID = "test-quiz-scenario" as ScenarioId;

const sliderScenario = {
  id: SLIDER_ID,
  title: "Slider Validation Test",
  xpReward: 120,
  objectives: [{ id: "in-range", label: "Tune values into range" }],
  hints: [],
  successCriteria: {
    sliderRanges: { replicas: { min: 2, max: 5 } }
  },
  objectiveResolver: (context: ObjectiveContext) => {
    const value = context.sliderValues?.["replicas"] ?? Number.NaN;
    return { "in-range": value >= 2 && value <= 5 };
  }
};

const dndScenario = {
  id: DND_ID,
  title: "DnD Validation Test",
  xpReward: 110,
  objectives: [{ id: "placed", label: "Place items correctly" }],
  hints: [],
  successCriteria: {
    dndCorrectPlacements: { "item-a": "zone-1", "item-b": "zone-2" }
  },
  objectiveResolver: (context: ObjectiveContext) => {
    const placements = context.dndPlacements ?? {};
    const correct =
      (placements["zone-1"] ?? []).includes("item-a") &&
      (placements["zone-2"] ?? []).includes("item-b");
    return { placed: correct };
  }
};

const quizScenario = {
  id: QUIZ_ID,
  title: "Quiz Validation Test",
  xpReward: 100,
  objectives: [{ id: "answered", label: "Answer all questions correctly" }],
  hints: [],
  successCriteria: {
    quizCorrectAnswers: { q1: "b", q2: "a" }
  },
  objectiveResolver: (context: ObjectiveContext) => {
    const answers = context.quizAnswers ?? {};
    return { answered: answers["q1"] === "b" && answers["q2"] === "a" };
  }
};

describe("modality validation branches", () => {
  beforeEach(() => {
    registerScenarios([sliderScenario, dndScenario, quizScenario] as never);
    useScenarioStore.setState({ completedScenarioIds: [], lastValidation: null });
  });

  describe("slider", () => {
    it("fails when slider values are outside the target range", () => {
      const result = useScenarioStore.getState().validateScenario({
        scenarioId: SLIDER_ID,
        nodeTypes: [],
        sliderValues: { replicas: 1 }
      });
      expect(result.isValid).toBe(false);
      expect(result.xpAwarded).toBe(0);
    });

    it("passes when slider values are inside the target range", () => {
      const result = useScenarioStore.getState().validateScenario({
        scenarioId: SLIDER_ID,
        nodeTypes: [],
        sliderValues: { replicas: 3 }
      });
      expect(result.isValid).toBe(true);
      expect(result.xpAwarded).toBe(120);
    });

    it("fails when slider values are missing entirely", () => {
      const result = useScenarioStore.getState().validateScenario({
        scenarioId: SLIDER_ID,
        nodeTypes: []
      });
      expect(result.isValid).toBe(false);
    });
  });

  describe("dnd", () => {
    it("fails when placements are wrong", () => {
      const result = useScenarioStore.getState().validateScenario({
        scenarioId: DND_ID,
        nodeTypes: [],
        dndPlacements: { "zone-1": ["item-b"], "zone-2": ["item-a"] }
      });
      expect(result.isValid).toBe(false);
    });

    it("passes when every item is in its correct zone", () => {
      const result = useScenarioStore.getState().validateScenario({
        scenarioId: DND_ID,
        nodeTypes: [],
        dndPlacements: { "zone-1": ["item-a"], "zone-2": ["item-b"] }
      });
      expect(result.isValid).toBe(true);
      expect(result.xpAwarded).toBe(110);
    });
  });

  describe("quiz", () => {
    it("fails when any answer is wrong", () => {
      const result = useScenarioStore.getState().validateScenario({
        scenarioId: QUIZ_ID,
        nodeTypes: [],
        quizAnswers: { q1: "b", q2: "c" }
      });
      expect(result.isValid).toBe(false);
    });

    it("passes when all answers are correct", () => {
      const result = useScenarioStore.getState().validateScenario({
        scenarioId: QUIZ_ID,
        nodeTypes: [],
        quizAnswers: { q1: "b", q2: "a" }
      });
      expect(result.isValid).toBe(true);
      expect(result.xpAwarded).toBe(100);
    });
  });

  describe("commit semantics", () => {
    it("does not mark a scenario completed without commit", () => {
      useScenarioStore.getState().validateScenario({
        scenarioId: QUIZ_ID,
        nodeTypes: [],
        quizAnswers: { q1: "b", q2: "a" }
      });
      expect(useScenarioStore.getState().completedScenarioIds).not.toContain(QUIZ_ID);
    });

    it("marks a scenario completed only on valid commit", () => {
      useScenarioStore.getState().validateScenario({
        scenarioId: QUIZ_ID,
        nodeTypes: [],
        quizAnswers: { q1: "b", q2: "a" },
        commit: true
      });
      expect(useScenarioStore.getState().completedScenarioIds).toContain(QUIZ_ID);
    });

    it("does not mark completion on invalid commit", () => {
      useScenarioStore.getState().validateScenario({
        scenarioId: QUIZ_ID,
        nodeTypes: [],
        quizAnswers: { q1: "x", q2: "y" },
        commit: true
      });
      expect(useScenarioStore.getState().completedScenarioIds).not.toContain(QUIZ_ID);
    });
  });
});
