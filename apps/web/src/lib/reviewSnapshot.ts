import type { ScenePayload } from "@wireops/core";
import type { ScenarioCard } from "@wireops/scenarios";

interface ReviewSnapshotInput {
  scenario: ScenarioCard | undefined;
  modality: string;
  scene?: ScenePayload | undefined;
  sliderValues?: Record<string, number> | undefined;
  placements?: Record<string, string[]> | undefined;
  quizAnswers?: Record<string, string> | undefined;
}

function nodeName(node: ScenePayload["nodes"][number]): string {
  const label = (node.data as { label?: unknown } | undefined)?.label;
  return typeof label === "string" && label.length > 0 ? label : node.type ?? "node";
}

/**
 * Builds the compact "Review what you built" lines for the success debrief.
 * Pure formatting only — no state, no persistence.
 */
export function buildReviewLines({
  scenario,
  modality,
  scene,
  sliderValues,
  placements,
  quizAnswers
}: ReviewSnapshotInput): string[] {
  if (modality === "canvas" && scene) {
    const names = scene.nodes.map(nodeName);
    if (names.length === 0) return [];
    return [
      `Nodes (${names.length}): ${names.join(", ")}`,
      `Connections: ${scene.edges.length}`
    ];
  }

  if (modality === "slider" && scenario && "sliders" in scenario.scene) {
    return scenario.scene.sliders.map((slider) => {
      const value = sliderValues?.[slider.id] ?? slider.defaultValue;
      return `${slider.label}: ${value}${slider.unit} (target ${slider.targetMin}-${slider.targetMax}${slider.unit})`;
    });
  }

  if (modality === "dnd" && scenario && "dndZones" in scenario.scene) {
    const itemLabel = (itemId: string) =>
      ("dndItems" in scenario.scene &&
        scenario.scene.dndItems.find((item) => item.id === itemId)?.label) ||
      itemId;
    return scenario.scene.dndZones.map((zone) => {
      const placed = placements?.[zone.id] ?? [];
      return `${zone.label}: ${placed.length > 0 ? placed.map(itemLabel).join(", ") : "empty"}`;
    });
  }

  if (modality === "quiz" && scenario && "questions" in scenario.scene) {
    return scenario.scene.questions.map((question) => {
      const chosenId = quizAnswers?.[question.id];
      const chosen = question.options.find((option) => option.id === chosenId);
      return `${question.question} — ${chosen?.label ?? "no answer"}`;
    });
  }

  return [];
}
