import { describe, expect, it } from "vitest";
import {
  acknowledgeDemonstration,
  initialPlayerSessionState,
  isDemoGateActive,
  pickTargetedHint,
  recordValidationOutcome,
  shouldShowTargetedHint
} from "../playerSession";

describe("demonstration gate", () => {
  it("is active when scenario has a demonstration and user has not acknowledged", () => {
    expect(isDemoGateActive(initialPlayerSessionState, true)).toBe(true);
  });

  it("is inactive when scenario has no demonstration", () => {
    expect(isDemoGateActive(initialPlayerSessionState, false)).toBe(false);
  });

  it("is inactive after acknowledging (viewed or skipped)", () => {
    const next = acknowledgeDemonstration(initialPlayerSessionState);
    expect(isDemoGateActive(next, true)).toBe(false);
  });

  it("acknowledge does not mutate prior state", () => {
    const next = acknowledgeDemonstration(initialPlayerSessionState);
    expect(initialPlayerSessionState.demoAcknowledged).toBe(false);
    expect(next).not.toBe(initialPlayerSessionState);
    expect(acknowledgeDemonstration(next)).toBe(next);
  });
});

describe("failure counter", () => {
  it("shows targeted hint only after 2 consecutive failures", () => {
    let state = initialPlayerSessionState;
    state = recordValidationOutcome(state, false);
    expect(shouldShowTargetedHint(state)).toBe(false);
    state = recordValidationOutcome(state, false);
    expect(shouldShowTargetedHint(state)).toBe(true);
  });

  it("resets counter on success", () => {
    let state = initialPlayerSessionState;
    state = recordValidationOutcome(state, false);
    state = recordValidationOutcome(state, false);
    state = recordValidationOutcome(state, true);
    expect(state.consecutiveFailures).toBe(0);
    expect(shouldShowTargetedHint(state)).toBe(false);
  });
});

describe("pickTargetedHint", () => {
  const objectives = [
    { id: "a", label: "Objective A", completed: true },
    { id: "b", label: "Objective B", completed: false },
    { id: "c", label: "Objective C", completed: false }
  ];

  it("returns null when all objectives are met", () => {
    expect(
      pickTargetedHint(objectives.map((o) => ({ ...o, completed: true })), [])
    ).toBeNull();
  });

  it("prefers a hint whose id matches the first unmet objective", () => {
    const hints = [
      { id: "x", text: "wrong" },
      { id: "b", text: "hint for b" }
    ];
    expect(pickTargetedHint(objectives, hints)).toEqual({
      objectiveLabel: "Objective B",
      hint: "hint for b"
    });
  });

  it("falls back to the hint at the same index", () => {
    const hints = [
      { id: "hint-0", text: "first" },
      { id: "hint-1", text: "second" }
    ];
    expect(pickTargetedHint(objectives, hints)).toEqual({
      objectiveLabel: "Objective B",
      hint: "second"
    });
  });

  it("returns null hint when no match exists, keeping the label", () => {
    expect(pickTargetedHint(objectives, [])).toEqual({
      objectiveLabel: "Objective B",
      hint: null
    });
  });
});
