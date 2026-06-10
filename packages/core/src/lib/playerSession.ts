/**
 * Session-local scenario player state: demonstration gate + failure hint logic.
 * Pure functions, no persistence — state resets on scenario switch or reload.
 */

export interface PlayerSessionState {
  /** User opened the demonstration panel or explicitly skipped it. */
  demoAcknowledged: boolean;
  /** Consecutive failed committed validations for the active scenario. */
  consecutiveFailures: number;
}

export const initialPlayerSessionState: PlayerSessionState = {
  demoAcknowledged: false,
  consecutiveFailures: 0
};

export function acknowledgeDemonstration(state: PlayerSessionState): PlayerSessionState {
  if (state.demoAcknowledged) return state;
  return { ...state, demoAcknowledged: true };
}

export function recordValidationOutcome(
  state: PlayerSessionState,
  isValid: boolean
): PlayerSessionState {
  return {
    ...state,
    consecutiveFailures: isValid ? 0 : state.consecutiveFailures + 1
  };
}

/** Gate blocks the first Validate only when the scenario has a demonstration. */
export function isDemoGateActive(
  state: PlayerSessionState,
  hasDemonstration: boolean
): boolean {
  return hasDemonstration && !state.demoAcknowledged;
}

const HINT_FAILURE_THRESHOLD = 2;

export function shouldShowTargetedHint(state: PlayerSessionState): boolean {
  return state.consecutiveFailures >= HINT_FAILURE_THRESHOLD;
}

export interface TargetedHint {
  objectiveLabel: string;
  hint: string | null;
}

/**
 * Pick the first unmet objective and a matching hint: a hint whose id matches
 * the objective id, else the hint at the same index, else null (caller shows a
 * generic message naming objectiveLabel).
 */
export function pickTargetedHint(
  objectives: ReadonlyArray<{ id: string; label: string; completed: boolean }>,
  hints: ReadonlyArray<{ id: string; text: string }>
): TargetedHint | null {
  const index = objectives.findIndex((objective) => !objective.completed);
  if (index === -1) return null;
  const objective = objectives[index]!;
  const matched = hints.find((hint) => hint.id === objective.id) ?? hints[index] ?? null;
  return { objectiveLabel: objective.label, hint: matched ? matched.text : null };
}
