import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { isScenarioId, useAuthStore, useAuditStore, useProgressStore } from "@wireops/core";
import { SCENARIOS, normalizeHints } from "@wireops/scenarios";
import { SliderChallenge } from "@/components/SliderChallenge";
import { ValidateGate } from "@/components/ValidateGate";
import { NoticeToast } from "@/components/NoticeToast";
import { ProblemShell } from "@/components/ProblemShell";
import { DebriefPanel } from "@/components/DebriefPanel";
import { useValidation } from "@/hooks/useValidation";
import { useScenarioNavigation } from "@/hooks/useScenarioNavigation";
import type { ScenarioIntegration } from "@wireops/scenarios";

function getDifficulty(xpReward: number): string {
  if (xpReward >= 240) return "Hard";
  if (xpReward >= 170) return "Medium";
  return "Easy";
}

function getEstimatedTime(xpReward: number): string {
  if (xpReward >= 240) return "15-20m";
  if (xpReward >= 170) return "10-15m";
  return "5-10m";
}

export function SliderView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { navigateToScenario } = useScenarioNavigation();

  const auditRecord = useAuditStore((state) => state.record);
  const xp = useProgressStore((state) => state.xp);
  const level = useProgressStore((state) => state.level);
  const username = useAuthStore((state) => state.username);

  const [sliderValues, setSliderValues] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState("");
  const [debriefState, setDebriefState] = useState<{ open: boolean; xpEarned: number; shareUrl: string }>({
    open: false,
    xpEarned: 0,
    shareUrl: ""
  });

  const fallbackIntegration: ScenarioIntegration = {
    summary: "Challenge complete.",
    real_world: "",
    tradeoff: "",
    next_step: "Choose another scenario from the picker."
  };

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 2600);
  }, []);

  const scenario = useMemo(() => SCENARIOS.find((s) => s.id === id), [id]);
  const { lastValidation, handleValidateScenario } = useValidation({
    activeScenarioId: id ?? null,
    currentChallengeValues: sliderValues,
    showNotice,
    invalidNotice: "Sliders not yet in the target range.",
    successNotice: "Challenge completed and XP awarded.",
    duplicateNotice: "Already validated this session.",
    onValidationSuccess: useCallback((payload) => {
      setDebriefState({
        open: true,
        xpEarned: payload.xpEarned,
        shareUrl: window.location.href
      });
    }, [])
  });

  useEffect(() => {
    if (id && isScenarioId(id) && scenario && "sliders" in scenario.scene) {
      const { username } = useAuthStore.getState();
      auditRecord({ username, action: "scenario_start", details: id });
      const defaults = Object.fromEntries(
        (scenario.scene.sliders ?? []).map((s) => [s.id, s.defaultValue])
      );
      setSliderValues(defaults);
      setDebriefState({ open: false, xpEarned: 0, shareUrl: "" });
    }
  }, [id, scenario, auditRecord]);

  if (!scenario || !("sliders" in scenario.scene)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Slider scenario not found.</p>
      </div>
    );
  }

  const difficulty = getDifficulty(scenario.xpReward);
  const failedFeedback = lastValidation && !lastValidation.isValid ? lastValidation.feedback : [];

  return (
    <>
      <NoticeToast message={notice} />
      <ProblemShell
        modality="slider"
        title={scenario.title}
        xpReward={scenario.xpReward}
        time={getEstimatedTime(scenario.xpReward)}
        difficulty={difficulty}
        onBack={() => navigate("/scenarios")}
        briefing={scenario.briefing}
        activation={scenario.activation}
        demonstration={scenario.demonstration}
        hints={normalizeHints(scenario.hints)}
      >
        <SliderChallenge
          title={scenario.scene.title}
          description={scenario.scene.description}
          sliders={scenario.scene.sliders}
          onValuesChange={setSliderValues}
          validationResult={lastValidation}
        />
        <div className="mt-4">
          <ValidateGate
            feedback={failedFeedback}
            onValidate={handleValidateScenario}
            label="Validate config"
            hint="Move the sliders into the target ranges, then validate to claim XP."
          />
        </div>
      </ProblemShell>

      {debriefState.open && (
        <div className="debrief-overlay">
          <DebriefPanel
            integration={scenario.integration ?? fallbackIntegration}
            scenarioTitle={scenario.title}
            xpEarned={debriefState.xpEarned}
            totalXp={xp}
            level={level}
            username={username}
            shareUrl={debriefState.shareUrl}
            onNextScenario={
              scenario.integration?.connects_to?.length
                ? () => {
                    const nextScenario = SCENARIOS.find((candidate) => candidate.id === scenario.integration?.connects_to?.[0]);
                    if (nextScenario) navigateToScenario(nextScenario);
                  }
                : undefined
            }
            onBackToPicker={() => navigate("/scenarios")}
          />
        </div>
      )}
    </>
  );
}
