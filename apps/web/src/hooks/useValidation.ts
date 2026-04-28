import { useCallback, useEffect, useState } from "react";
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

interface ValidationSuccessPayload {
  xpEarned: number;
  scenarioTitle: string;
  category: string;
}

interface ValidationStateInput {
  activeScenarioId: string | null;
  currentScene: ScenePayload;
  currentChallengeValues: Record<string, number>;
  currentDnDPlacements: Record<string, string[]>;
  currentQuizAnswers: Record<string, string>;
  showNotice: (msg: string) => void;
  onValidationSuccess?: (payload: ValidationSuccessPayload) => void;
}

export function useValidation({
  activeScenarioId,
  currentScene,
  currentChallengeValues,
  currentDnDPlacements,
  currentQuizAnswers,
  showNotice,
  onValidationSuccess
}: ValidationStateInput) {
  const validateScenario = useScenarioStore((state) => state.validateScenario);
  const setActiveScenario = useScenarioStore((state) => state.setActiveScenario);
  const scenarioCatalog = useScenarioStore((state) => state.catalog);
  const lastValidation = useScenarioStore((state) => state.lastValidation);
  const awardScenarioXP = useProgressStore((state) => state.awardScenarioXP);
  const auditRecord = useAuditStore((state) => state.record);

  const [validationNotice, setValidationNotice] = useState("");
  const [lastAwardedScenarioId, setLastAwardedScenarioId] = useState<string | null>(null);

  useEffect(() => {
    if (!isScenarioId(activeScenarioId)) return;
    setActiveScenario(activeScenarioId);

    const activeScenarioCard = SCENARIOS.find((s) => s.id === activeScenarioId);
    const modality = activeScenarioCard?.modality ?? "canvas";

    let result;
    if (modality === "slider") {
      result = validateScenario({ scenarioId: activeScenarioId, nodeTypes: [], sliderValues: currentChallengeValues, commit: false });
    } else if (modality === "dnd") {
      result = validateScenario({ scenarioId: activeScenarioId, nodeTypes: [], dndPlacements: currentDnDPlacements, commit: false });
    } else if (modality === "quiz") {
      result = validateScenario({ scenarioId: activeScenarioId, nodeTypes: [], quizAnswers: currentQuizAnswers, commit: false });
    } else {
      const signals = getSceneSignals(currentScene);
      result = validateScenario({ scenarioId: activeScenarioId, ...signals, commit: false });
    }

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

    let result;
    if (modality === "slider") {
      result = validateScenario({ scenarioId: activeScenarioId, nodeTypes: [], sliderValues: currentChallengeValues, commit: true });
    } else if (modality === "dnd") {
      result = validateScenario({ scenarioId: activeScenarioId, nodeTypes: [], dndPlacements: currentDnDPlacements, commit: true });
    } else if (modality === "quiz") {
      result = validateScenario({ scenarioId: activeScenarioId, nodeTypes: [], quizAnswers: currentQuizAnswers, commit: true });
    } else {
      const signals = getSceneSignals(currentScene);
      result = validateScenario({ scenarioId: activeScenarioId, ...signals, commit: true });
    }

    setValidationNotice(
      result.feedback[0] ??
        (result.isValid
          ? "Validation succeeded. XP awarded if this is your first validation."
          : "Validation ran. Address the highlighted criteria and try again.")
    );

    if (result.isValid && lastAwardedScenarioId !== activeScenarioId) {
      auditRecord({ username, action: "scenario_complete", details: activeScenarioId });
      const autoRetrainBonus = modality === "canvas" && currentScene.nodes.some(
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
      showNotice("Scenario validated and XP awarded.");
    } else if (!result.isValid) {
      showNotice("Scenario is not yet meeting all criteria.");
    } else {
      showNotice("Scenario already validated this session.");
    }
  }, [
    activeScenarioId, auditRecord, awardScenarioXP, currentScene, currentChallengeValues,
    currentDnDPlacements, currentQuizAnswers, lastAwardedScenarioId, onValidationSuccess,
    scenarioCatalog, showNotice, validateScenario
  ]);

  return { validationNotice, lastValidation, handleValidateScenario, lastAwardedScenarioId };
}
