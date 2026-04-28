import { Suspense, lazy } from "react";
import { useScenarioNavigation } from "@/hooks/useScenarioNavigation";
import { SCENARIOS, scenarioCategories } from "@wireops/scenarios";

const ScenarioPicker = lazy(() =>
  import("@/components/ScenarioPicker").then((m) => ({ default: m.ScenarioPicker }))
);

export function ScenarioPickerPage() {
  const { navigateToScenario } = useScenarioNavigation();

  return (
    <Suspense fallback={null}>
      <ScenarioPicker
        scenarios={SCENARIOS}
        categories={scenarioCategories}
        onSelect={navigateToScenario}
      />
    </Suspense>
  );
}
