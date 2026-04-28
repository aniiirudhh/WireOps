import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { ScenarioCard } from "@wireops/scenarios";

export function useScenarioNavigation() {
  const navigate = useNavigate();

  const navigateToScenario = useCallback(
    (scenario: ScenarioCard) => {
      const modality = scenario.modality ?? "canvas";
      if (modality === "quiz") {
        navigate(`/challenge/quiz/${scenario.id}`);
      } else if (modality === "dnd") {
        navigate(`/challenge/dnd/${scenario.id}`);
      } else if (modality === "slider") {
        navigate(`/challenge/slider/${scenario.id}`);
      } else {
        navigate(`/canvas/${scenario.id}`);
      }
    },
    [navigate]
  );

  return { navigateToScenario };
}
