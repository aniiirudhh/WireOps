import { useCallback, useEffect, useRef, useState } from "react";
import {
  isScenarioId,
  useAuditStore,
  useAuthStore,
  useScenarioStore,
  useProgressStore,
  type ScenePayload
} from "@wireops/core";
import { SCENARIOS } from "@wireops/scenarios";
import { getSceneSignals } from "@/lib/sceneSignals";
import { trackEvent } from "@/lib/telemetry";
import { recordValidationAttempt } from "@/lib/validationAttempts";

interface ValidationSuccessPayload {
  xpEarned: number;
  scenarioTitle: string;
  category: string;
}

interface ValidationStateInput {
  activeScenarioId: string | null;
  currentScene?: ScenePayload;
  currentChallengeValues?: Record<string, number>;
  currentDnDPlacements?: Record<string, string[]>;
  currentQuizAnswers?: Record<string, string>;
  showNotice: (msg: string) => void;
  invalidNotice?: string;
  successNotice?: string;
  duplicateNotice?: string;
  onValidationSuccess?: (payload: ValidationSuccessPayload) => void;
  /** Called after every committed validation with the pass/fail outcome. */
  onValidationOutcome?: (isValid: boolean) => void;
}

function buildValidationPayload(
  scenarioId: string,
  modality: string,
  currentScene: ScenePayload | undefined,
  currentChallengeValues: Record<string, number> | undefined,
  currentDnDPlacements: Record<string, string[]> | undefined,
  currentQuizAnswers: Record<string, string> | undefined
) {
  if (modality === "slider") {
    return {
      scenarioId,
      nodeTypes: [],
      sliderValues: currentChallengeValues ?? {}
    };
  }

  if (modality === "dnd") {
    return {
      scenarioId,
      nodeTypes: [],
      dndPlacements: currentDnDPlacements ?? {}
    };
  }

  if (modality === "quiz") {
    return {
      scenarioId,
      nodeTypes: [],
      quizAnswers: currentQuizAnswers ?? {}
    };
  }

  return {
    scenarioId,
    ...getSceneSignals(currentScene ?? { nodes: [], edges: [] })
  };
}

export function useValidation({
  activeScenarioId,
  currentScene,
  currentChallengeValues,
  currentDnDPlacements,
  currentQuizAnswers,
  showNotice,
  invalidNotice = "Scenario is not yet meeting all criteria.",
  successNotice = "Scenario validated and XP awarded.",
  duplicateNotice = "Scenario already validated this session.",
  onValidationSuccess,
  onValidationOutcome
}: ValidationStateInput) {
  const validateScenario = useScenarioStore((state) => state.validateScenario);
  const setActiveScenario = useScenarioStore((state) => state.setActiveScenario);
  const scenarioCatalog = useScenarioStore((state) => state.catalog);
  const lastValidation = useScenarioStore((state) => state.lastValidation);
  const awardScenarioXP = useProgressStore((state) => state.awardScenarioXP);
  const auditRecord = useAuditStore((state) => state.record);

  const [validationNotice, setValidationNotice] = useState("");
  const [lastAwardedScenarioId, setLastAwardedScenarioId] = useState<string | null>(null);

  // Scenario-start timestamp for time-to-validate analytics (PRD 3.3).
  // Reset whenever the active scenario changes; read-only at validate time.
  const scenarioStartedAtRef = useRef<number | null>(null);
  useEffect(() => {
    scenarioStartedAtRef.current = activeScenarioId ? Date.now() : null;
  }, [activeScenarioId]);

  useEffect(() => {
    if (!isScenarioId(activeScenarioId)) return;
    setActiveScenario(activeScenarioId);

    const activeScenarioCard = SCENARIOS.find((s) => s.id === activeScenarioId);
    const modality = activeScenarioCard?.modality ?? "canvas";
    const result = validateScenario({
      ...buildValidationPayload(
        activeScenarioId,
        modality,
        currentScene,
        currentChallengeValues,
        currentDnDPlacements,
        currentQuizAnswers
      ),
      commit: false
    });

    setValidationNotice(
      result.feedback[0] ??
        (result.isValid
          ? "All checks are ready. Use Validate to confirm and claim XP."
          : "Adjust node settings and run validation again.")
    );
  }, [activeScenarioId, currentScene, currentChallengeValues, currentDnDPlacements, currentQuizAnswers, setActiveScenario, validateScenario]);

  const handleValidateScenario = useCallback(() => {
    if (!activeScenarioId) { showNotice("Load a scenario before validating."); return; }
    if (!isScenarioId(activeScenarioId)) { showNotice("Scenario not recognized."); return; }

    const { username } = useAuthStore.getState();
    const activeScenarioCard = SCENARIOS.find((s) => s.id === activeScenarioId);
    const modality = activeScenarioCard?.modality ?? "canvas";

    auditRecord({ username, action: "scenario_validate", details: activeScenarioId });
    trackEvent("validate_attempt");

    const result = validateScenario({
      ...buildValidationPayload(
        activeScenarioId,
        modality,
        currentScene,
        currentChallengeValues,
        currentDnDPlacements,
        currentQuizAnswers
      ),
      commit: true
    });

    // Passive analytics capture (PRD 3.3): observe-only, after the validation
    // pipeline resolved, outside XP logic; never throws into this handler.
    recordValidationAttempt({
      scenarioId: activeScenarioId,
      result,
      startedAt: scenarioStartedAtRef.current
    });

    onValidationOutcome?.(result.isValid);

    setValidationNotice(
      result.feedback[0] ??
        (result.isValid
          ? "Validation succeeded. XP awarded if this is your first validation."
          : "Validation ran. Address the highlighted criteria and try again.")
    );

    if (result.isValid && lastAwardedScenarioId !== activeScenarioId) {
      auditRecord({ username, action: "scenario_complete", details: activeScenarioId });
      trackEvent("validate_success");
      const autoRetrainBonus = modality === "canvas" && (currentScene?.nodes ?? []).some(
        (n) => n.type === "monitor" && Boolean(n.data.autoRetrainReady)
      );
      const scenarioTitle = scenarioCatalog[activeScenarioId]?.title ?? "scenario";
      const xpEarned = result.xpAwarded + (autoRetrainBonus ? 75 : 0);
      void awardScenarioXP({ baseXp: result.xpAwarded, autoRetrainBonus, reason: `Validated scenario: ${scenarioTitle}` });
      setLastAwardedScenarioId(activeScenarioId);
      onValidationSuccess?.({
        xpEarned,
        scenarioTitle,
        category: activeScenarioCard?.category ?? "cloud"
      });
      showNotice(successNotice);
    } else if (!result.isValid) {
      showNotice(invalidNotice);
    } else {
      showNotice(duplicateNotice);
    }
  }, [
    activeScenarioId, auditRecord, awardScenarioXP, currentScene, currentChallengeValues,
    currentDnDPlacements, currentQuizAnswers, duplicateNotice, invalidNotice,
    lastAwardedScenarioId, onValidationOutcome, onValidationSuccess, scenarioCatalog, showNotice,
    successNotice, validateScenario
  ]);

  return { validationNotice, lastValidation, handleValidateScenario, lastAwardedScenarioId };
}
