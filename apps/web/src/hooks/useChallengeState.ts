import { useCallback, useMemo, useState } from "react";
import {
  sanitizeScenePayload,
  useScenarioStore,
  isScenarioId,
  type ScenePayload
} from "@wireops/core";
import { SCENARIOS, type ScenarioCard } from "@wireops/scenarios";
import { getInitialScene } from "@/lib/defaults";

export function useChallengeState() {
  const setActiveScenario = useScenarioStore((state) => state.setActiveScenario);
  const resetScenarioProgress = useScenarioStore((state) => state.resetScenarioProgress);

  const initial = useMemo(getInitialScene, []);

  const [canvasSeed, setCanvasSeed] = useState(0);
  const [canvasInitialScene, setCanvasInitialScene] = useState<ScenePayload>(initial.scene);
  const [currentScene, setCurrentScene] = useState<ScenePayload>(initial.scene);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(initial.scenarioId);
  const [loadedScenarioIds, setLoadedScenarioIds] = useState<string[]>(
    initial.scenarioId ? [initial.scenarioId] : []
  );
  const [currentChallengeValues, setCurrentChallengeValues] = useState<Record<string, number>>({});
  const [currentDnDPlacements, setCurrentDnDPlacements] = useState<Record<string, string[]>>({});
  const [currentQuizAnswers, setCurrentQuizAnswers] = useState<Record<string, string>>({});

  const applyScene = useCallback(
    (scene: ScenePayload, scenarioId: string | null) => {
      const normalized = sanitizeScenePayload(scene);
      setCanvasInitialScene(normalized);
      setCurrentScene(normalized);
      setCanvasSeed((prev) => prev + 1);
      setActiveScenarioId(scenarioId);
      if (scenarioId) {
        setLoadedScenarioIds((prev) => (prev.includes(scenarioId) ? prev : [...prev, scenarioId]));
      }
      if (isScenarioId(scenarioId)) {
        resetScenarioProgress(scenarioId);
        setActiveScenario(scenarioId);
      }
    },
    [resetScenarioProgress, setActiveScenario]
  );

  const initForScenario = useCallback(
    (scenario: ScenarioCard) => {
      const modality = scenario.modality ?? "canvas";
      if (modality === "slider" && "sliders" in scenario.scene) {
        const defaultValues = Object.fromEntries(
          (scenario.scene.sliders ?? []).map((s) => [s.id, s.defaultValue])
        );
        setCurrentChallengeValues(defaultValues);
        setCurrentDnDPlacements({});
        setCurrentQuizAnswers({});
        applyScene({ nodes: [], edges: [] }, scenario.id);
      } else if (modality === "dnd" && "dndItems" in scenario.scene) {
        setCurrentDnDPlacements(
          Object.fromEntries((scenario.scene.dndZones ?? []).map((z) => [z.id, []]))
        );
        setCurrentChallengeValues({});
        setCurrentQuizAnswers({});
        applyScene({ nodes: [], edges: [] }, scenario.id);
      } else if (modality === "quiz" && "questions" in scenario.scene) {
        setCurrentQuizAnswers({});
        setCurrentChallengeValues({});
        setCurrentDnDPlacements({});
        applyScene({ nodes: [], edges: [] }, scenario.id);
      } else {
        setCurrentChallengeValues({});
        setCurrentDnDPlacements({});
        setCurrentQuizAnswers({});
        applyScene(scenario.scene as ScenePayload, scenario.id);
      }

      const url = new URL(window.location.href);
      url.searchParams.delete("scene");
      window.history.replaceState({}, "", url);
    },
    [applyScene]
  );

  const loadedScenarioCards = useMemo(
    () =>
      loadedScenarioIds
        .map((id) => SCENARIOS.find((s) => s.id === id))
        .filter((s): s is ScenarioCard => Boolean(s)),
    [loadedScenarioIds]
  );

  return {
    canvasSeed,
    canvasInitialScene,
    currentScene,
    setCurrentScene,
    activeScenarioId,
    setActiveScenarioId,
    loadedScenarioIds,
    loadedScenarioCards,
    currentChallengeValues,
    setCurrentChallengeValues,
    currentDnDPlacements,
    setCurrentDnDPlacements,
    currentQuizAnswers,
    setCurrentQuizAnswers,
    applyScene,
    initForScenario
  };
}
