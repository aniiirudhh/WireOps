import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useScenarioStore, isScenarioId, useAuthStore, useAuditStore, useProgressStore } from "@wireops/core";
import { SCENARIOS } from "@wireops/scenarios";
import { SliderChallenge } from "@/components/SliderChallenge";
import { ScenarioValidationPanel } from "@/components/ScenarioValidationPanel";
import { NoticeToast } from "@/components/NoticeToast";
import { ChallengePageHeader } from "@/components/ChallengePageHeader";

function getDifficulty(xpReward: number): string {
  if (xpReward >= 240) return "Hard";
  if (xpReward >= 170) return "Medium";
  return "Easy";
}

function getDifficultyClass(difficulty: string): string {
  if (difficulty === "Hard") return "bg-rose-500/10 text-rose-200 border-rose-400/40";
  if (difficulty === "Medium") return "bg-amber-500/10 text-amber-200 border-amber-400/40";
  return "bg-emerald-500/10 text-emerald-200 border-emerald-400/40";
}

export function SliderView() {
  const { id } = useParams<{ id: string }>();

  const setActiveScenario = useScenarioStore((state) => state.setActiveScenario);
  const validateScenario = useScenarioStore((state) => state.validateScenario);
  const lastValidation = useScenarioStore((state) => state.lastValidation);
  const getObjectiveFeedback = useScenarioStore((state) => state.getObjectiveFeedback);
  const scenarioCatalog = useScenarioStore((state) => state.catalog);
  const awardScenarioXP = useProgressStore((state) => state.awardScenarioXP);
  const auditRecord = useAuditStore((state) => state.record);

  const [sliderValues, setSliderValues] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState("");
  const [lastAwardedId, setLastAwardedId] = useState<string | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(""), 2600);
  }, []);

  const scenario = useMemo(() => SCENARIOS.find((s) => s.id === id), [id]);
  const scenarioDef = useMemo(
    () => (id && isScenarioId(id) ? scenarioCatalog[id] ?? null : null),
    [id, scenarioCatalog]
  );

  useEffect(() => {
    if (id && isScenarioId(id) && scenario && "sliders" in scenario.scene) {
      const { username } = useAuthStore.getState();
      auditRecord({ username, action: "scenario_start", details: id });
      setActiveScenario(id);
      const defaults = Object.fromEntries(
        (scenario.scene.sliders ?? []).map((s) => [s.id, s.defaultValue])
      );
      setSliderValues(defaults);
    }
  }, [id, scenario, auditRecord, setActiveScenario]);

  useEffect(() => {
    if (!id || !isScenarioId(id) || !scenarioCatalog[id]) return;
    validateScenario({ scenarioId: id, nodeTypes: [], sliderValues, commit: false });
  }, [id, sliderValues, validateScenario, scenarioCatalog]);

  const handleValidate = useCallback(() => {
    if (!id || !isScenarioId(id)) { showNotice("Scenario not recognized."); return; }
    const { username } = useAuthStore.getState();
    auditRecord({ username, action: "scenario_validate", details: id });
    const result = validateScenario({ scenarioId: id, nodeTypes: [], sliderValues, commit: true });
    if (result.isValid && lastAwardedId !== id) {
      auditRecord({ username, action: "scenario_complete", details: id });
      const title = scenarioCatalog[id]?.title ?? "scenario";
      void awardScenarioXP({ baseXp: result.xpAwarded, autoRetrainBonus: false, reason: `Validated scenario: ${title}` });
      setLastAwardedId(id);
      showNotice("Challenge completed and XP awarded.");
    } else if (!result.isValid) {
      showNotice("Sliders not yet in the target range.");
    } else {
      showNotice("Already validated this session.");
    }
  }, [id, sliderValues, auditRecord, validateScenario, lastAwardedId, awardScenarioXP, scenarioCatalog, showNotice]);

  if (!scenario || !("sliders" in scenario.scene)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Slider scenario not found.</p>
      </div>
    );
  }

  const difficulty = getDifficulty(scenario.xpReward);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <NoticeToast message={notice} />
      <ChallengePageHeader
        title={scenario.title}
        xpReward={scenario.xpReward}
        difficulty={difficulty}
        difficultyClass={getDifficultyClass(difficulty)}
        modality="slider"
      />
      <SliderChallenge
        title={scenario.scene.title}
        description={scenario.scene.description}
        sliders={scenario.scene.sliders}
        onValuesChange={setSliderValues}
        validationResult={lastValidation}
      />
      <div className="mt-4">
        <ScenarioValidationPanel
          activeScenario={scenarioDef}
          lastValidation={lastValidation}
          successCards={[]}
          validationNotice=""
          onValidate={handleValidate}
          modality="slider"
          objectiveFeedback={id && isScenarioId(id) ? getObjectiveFeedback(id) : {}}
        />
      </div>
    </div>
  );
}
