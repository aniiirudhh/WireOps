import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  isScenarioId,
  pickTargetedHint,
  useAuthStore,
  useAuditStore,
  useProgressStore,
  useScenarioStore
} from "@wireops/core";
import { SCENARIOS, normalizeHints } from "@wireops/scenarios";
import { SliderChallenge } from "@/components/SliderChallenge";
import { DnDChallenge } from "@/components/DnDChallenge";
import { QuizChallenge } from "@/components/QuizChallenge";
import { ValidateGate } from "@/components/ValidateGate";
import { NoticeToast } from "@/components/NoticeToast";
import { ProblemShell } from "@/components/ProblemShell";
import { DebriefPanel } from "@/components/DebriefPanel";
import { useValidation } from "@/hooks/useValidation";
import { usePlayerSession } from "@/hooks/usePlayerSession";
import { useScenarioNavigation } from "@/hooks/useScenarioNavigation";
import { buildReviewLines } from "@/lib/reviewSnapshot";
import { getScenarioRecommendation } from "@/lib/recommendation";
import type { ScenarioIntegration } from "@wireops/scenarios";

type ChallengeModality = "slider" | "dnd" | "quiz";

interface ChallengeViewProps {
  modality: ChallengeModality;
}

const MODALITY_COPY: Record<
  ChallengeModality,
  { notFound: string; invalidNotice: string; successNotice: string; validateLabel: string; validateHint: string }
> = {
  slider: {
    notFound: "Slider scenario not found.",
    invalidNotice: "Sliders not yet in the target range.",
    successNotice: "Challenge completed and XP awarded.",
    validateLabel: "Validate config",
    validateHint: "Move the sliders into the target ranges, then validate to claim XP."
  },
  dnd: {
    notFound: "DnD scenario not found.",
    invalidNotice: "Not all items are correctly placed yet.",
    successNotice: "Challenge completed and XP awarded.",
    validateLabel: "Validate placement",
    validateHint: "Drag each item into the right zone, then validate to claim XP."
  },
  quiz: {
    notFound: "Quiz scenario not found.",
    invalidNotice: "Not all answers are correct yet.",
    successNotice: "Quiz completed and XP awarded.",
    validateLabel: "Validate answers",
    validateHint: "Pick an answer for each question, then validate to claim XP."
  }
};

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

const FALLBACK_INTEGRATION: ScenarioIntegration = {
  summary: "Challenge complete.",
  real_world: "",
  tradeoff: "",
  next_step: "Choose another scenario from the picker."
};

export function ChallengeView({ modality }: ChallengeViewProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { navigateToScenario } = useScenarioNavigation();

  const auditRecord = useAuditStore((state) => state.record);
  const xp = useProgressStore((state) => state.xp);
  const level = useProgressStore((state) => state.level);
  const username = useAuthStore((state) => state.username);

  const [sliderValues, setSliderValues] = useState<Record<string, number>>({});
  const [placements, setPlacements] = useState<Record<string, string[]>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [debriefState, setDebriefState] = useState<{ open: boolean; xpEarned: number; shareUrl: string }>({
    open: false,
    xpEarned: 0,
    shareUrl: ""
  });

  const copy = MODALITY_COPY[modality];

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 2600);
  }, []);

  const scenario = useMemo(() => SCENARIOS.find((s) => s.id === id), [id]);
  const scenarioCatalog = useScenarioStore((state) => state.catalog);
  const completedScenarioIds = useScenarioStore((state) => state.completedScenarioIds);
  const recommendation = useMemo(
    () =>
      debriefState.open && id ? getScenarioRecommendation(completedScenarioIds, id) : null,
    [debriefState.open, id, completedScenarioIds]
  );
  const {
    showTargetedHint,
    gateNudgeVisible,
    acknowledgeDemo,
    recordOutcome,
    checkDemoGate
  } = usePlayerSession(id ?? null, Boolean(scenario?.demonstration));
  const handleValidationSuccess = useCallback((payload: { xpEarned: number }) => {
    setDebriefState({
      open: true,
      xpEarned: payload.xpEarned,
      shareUrl: window.location.href
    });
  }, []);

  const { lastValidation, handleValidateScenario } = useValidation({
    activeScenarioId: id ?? null,
    ...(modality === "slider" ? { currentChallengeValues: sliderValues } : {}),
    ...(modality === "dnd" ? { currentDnDPlacements: placements } : {}),
    ...(modality === "quiz" ? { currentQuizAnswers: quizAnswers } : {}),
    showNotice,
    invalidNotice: copy.invalidNotice,
    successNotice: copy.successNotice,
    duplicateNotice: "Already validated this session.",
    onValidationOutcome: recordOutcome,
    onValidationSuccess: handleValidationSuccess
  });

  const guardedValidate = useCallback(() => {
    if (!checkDemoGate()) return;
    handleValidateScenario();
  }, [checkDemoGate, handleValidateScenario]);

  const skipDemoAndValidate = useCallback(() => {
    acknowledgeDemo();
    handleValidateScenario();
  }, [acknowledgeDemo, handleValidateScenario]);

  const reviewLines = useMemo(
    () =>
      debriefState.open && scenario
        ? buildReviewLines({
            scenario,
            modality,
            sliderValues,
            placements,
            quizAnswers
          })
        : [],
    [debriefState.open, scenario, modality, sliderValues, placements, quizAnswers]
  );

  useEffect(() => {
    if (!id || !isScenarioId(id) || !scenario) return;

    const { username: currentUsername } = useAuthStore.getState();
    if (modality === "slider" && "sliders" in scenario.scene) {
      auditRecord({ username: currentUsername, action: "scenario_start", details: id });
      setSliderValues(
        Object.fromEntries((scenario.scene.sliders ?? []).map((s) => [s.id, s.defaultValue]))
      );
      setDebriefState({ open: false, xpEarned: 0, shareUrl: "" });
    } else if (modality === "dnd" && "dndZones" in scenario.scene) {
      auditRecord({ username: currentUsername, action: "scenario_start", details: id });
      setPlacements(Object.fromEntries((scenario.scene.dndZones ?? []).map((z) => [z.id, []])));
      setDebriefState({ open: false, xpEarned: 0, shareUrl: "" });
    } else if (modality === "quiz") {
      auditRecord({ username: currentUsername, action: "scenario_start", details: id });
      setQuizAnswers({});
      setDebriefState({ open: false, xpEarned: 0, shareUrl: "" });
    }
  }, [id, scenario, modality, auditRecord]);

  const sceneMatchesModality =
    scenario &&
    ((modality === "slider" && "sliders" in scenario.scene) ||
      (modality === "dnd" && "dndItems" in scenario.scene) ||
      (modality === "quiz" && "questions" in scenario.scene));

  if (!scenario || !sceneMatchesModality) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">{copy.notFound}</p>
      </div>
    );
  }

  const difficulty = getDifficulty(scenario.xpReward);
  const failedFeedback = lastValidation && !lastValidation.isValid ? lastValidation.feedback : [];

  const catalogEntry = id && isScenarioId(id) ? scenarioCatalog[id] : undefined;
  const targetedHint = (() => {
    if (!showTargetedHint || !catalogEntry) return null;
    const picked = pickTargetedHint(catalogEntry.objectives, catalogEntry.hints);
    if (!picked) return null;
    return picked.hint ?? `Focus on this objective: ${picked.objectiveLabel}`;
  })();

  return (
    <>
      <NoticeToast message={notice} />
      <ProblemShell
        modality={modality}
        title={scenario.title}
        xpReward={scenario.xpReward}
        time={getEstimatedTime(scenario.xpReward)}
        difficulty={difficulty}
        onBack={() => navigate("/scenarios")}
        briefing={scenario.briefing}
        activation={scenario.activation}
        demonstration={scenario.demonstration}
        onDemonstrationViewed={acknowledgeDemo}
        hints={normalizeHints(scenario.hints)}
      >
        {modality === "slider" && "sliders" in scenario.scene && (
          <SliderChallenge
            title={scenario.scene.title}
            description={scenario.scene.description}
            sliders={scenario.scene.sliders}
            onValuesChange={setSliderValues}
            validationResult={lastValidation}
          />
        )}
        {modality === "dnd" && "dndItems" in scenario.scene && (
          <DnDChallenge
            key={id}
            title={scenario.scene.title}
            description={scenario.scene.description}
            items={scenario.scene.dndItems}
            zones={scenario.scene.dndZones}
            onPlacementChange={setPlacements}
            validationResult={lastValidation}
          />
        )}
        {modality === "quiz" && "questions" in scenario.scene && (
          <QuizChallenge
            key={id}
            title={scenario.scene.title}
            description={scenario.scene.description}
            questions={scenario.scene.questions}
            onAnswersChange={setQuizAnswers}
            validationResult={lastValidation}
          />
        )}
        <div className="mt-4">
          <ValidateGate
            feedback={failedFeedback}
            onValidate={guardedValidate}
            label={copy.validateLabel}
            hint={copy.validateHint}
            gateNudge={gateNudgeVisible ? { onSkip: skipDemoAndValidate } : null}
            targetedHint={targetedHint}
          />
        </div>
      </ProblemShell>

      {debriefState.open && (
        <div className="debrief-overlay">
          <DebriefPanel
            integration={scenario.integration ?? FALLBACK_INTEGRATION}
            scenarioTitle={scenario.title}
            xpEarned={debriefState.xpEarned}
            totalXp={xp}
            level={level}
            username={username}
            shareUrl={debriefState.shareUrl}
            reviewLines={reviewLines}
            recommendation={
              recommendation
                ? {
                    title: recommendation.scenario.title,
                    reason: recommendation.reasonText,
                    onGo: () => navigateToScenario(recommendation.scenario),
                  }
                : undefined
            }
            onNextScenario={
              scenario.integration?.connects_to?.length
                ? () => {
                    const nextScenario = SCENARIOS.find(
                      (candidate) => candidate.id === scenario.integration?.connects_to?.[0]
                    );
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
