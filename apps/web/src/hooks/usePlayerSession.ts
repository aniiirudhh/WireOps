import { useCallback, useEffect, useState } from "react";
import {
  acknowledgeDemonstration,
  initialPlayerSessionState,
  isDemoGateActive,
  recordValidationOutcome,
  shouldShowTargetedHint,
  type PlayerSessionState
} from "@wireops/core";

/**
 * Session-local player state for the active scenario: demonstration gate and
 * consecutive-failure tracking. Resets on scenario switch; never persisted.
 */
export function usePlayerSession(scenarioId: string | null, hasDemonstration: boolean) {
  const [state, setState] = useState<PlayerSessionState>(initialPlayerSessionState);
  const [gateNudgeVisible, setGateNudgeVisible] = useState(false);

  useEffect(() => {
    setState(initialPlayerSessionState);
    setGateNudgeVisible(false);
  }, [scenarioId]);

  const acknowledgeDemo = useCallback(() => {
    setState((prev) => acknowledgeDemonstration(prev));
    setGateNudgeVisible(false);
  }, []);

  const recordOutcome = useCallback((isValid: boolean) => {
    setState((prev) => recordValidationOutcome(prev, isValid));
  }, []);

  /** Returns true when validation may proceed; false when the gate nudge was shown instead. */
  const checkDemoGate = useCallback((): boolean => {
    if (isDemoGateActive(state, hasDemonstration)) {
      setGateNudgeVisible(true);
      return false;
    }
    return true;
  }, [state, hasDemonstration]);

  return {
    demoAcknowledged: state.demoAcknowledged,
    showTargetedHint: shouldShowTargetedHint(state),
    gateNudgeVisible,
    acknowledgeDemo,
    recordOutcome,
    checkDemoGate
  };
}
