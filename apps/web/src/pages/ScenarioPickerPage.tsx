import { Suspense, lazy } from "react";
import { useScenarioNavigation } from "@/hooks/useScenarioNavigation";
import { SCENARIOS, scenarioCategories } from "@wireops/scenarios";

const ScenarioPicker = lazy(() =>
  import("@/components/ScenarioPicker").then((m) => ({ default: m.ScenarioPicker }))
);

interface ScenarioPickerPageProps {
  /** Opens the existing auth flow; used by the pro upgrade dialog for guests. */
  onRequestSignIn?: () => void;
}

export function ScenarioPickerPage({ onRequestSignIn }: ScenarioPickerPageProps) {
  const { navigateToScenario } = useScenarioNavigation();

  return (
    <Suspense fallback={null}>
      <ScenarioPicker
        scenarios={SCENARIOS}
        categories={scenarioCategories}
        onSelect={navigateToScenario}
        {...(onRequestSignIn && { onRequestSignIn })}
      />
    </Suspense>
  );
}
