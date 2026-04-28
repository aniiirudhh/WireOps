import { sanitizeScenePayload, type ScenePayload } from "@wireops/core";
import { SCENARIOS, type ScenarioCard } from "@wireops/scenarios";
import { decodeScene } from "@/lib/sceneShare";

const DEFAULT_SCENARIO: ScenarioCard = SCENARIOS[0] ?? {
  id: "default-scenario",
  title: "Default Scenario",
  description: "Fallback simulation scene",
  xpReward: 0,
  category: "cloud",
  objectives: ["Load a scenario to begin the simulation."],
  hints: ["Use the scenario hub to start with a prepared canvas."],
  scene: {
    nodes: [],
    edges: []
  }
};

export function getInitialScene(): { scene: ScenePayload; scenarioId: string | null } {
  const params = new URLSearchParams(window.location.search);
  const sceneParam = params.get("scene");

  if (sceneParam) {
    const decoded = decodeScene(sceneParam);
    if (decoded) {
      return { scene: sanitizeScenePayload(decoded), scenarioId: null };
    }
  }

  const defaultScenePayload = "nodes" in DEFAULT_SCENARIO.scene && "edges" in DEFAULT_SCENARIO.scene
    ? (DEFAULT_SCENARIO.scene as ScenePayload)
    : { nodes: [], edges: [] };

  return {
    scene: sanitizeScenePayload(defaultScenePayload),
    scenarioId: DEFAULT_SCENARIO.id
  };
}
