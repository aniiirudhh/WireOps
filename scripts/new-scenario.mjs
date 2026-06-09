// Blueprint-compliant scenario scaffold (PRD section 7, epic 1.3).
// Usage: pnpm new:scenario <scenario-id> <category> <canvas|slider|dnd|quiz>
import { writeFile, access } from "node:fs/promises";
import path from "node:path";

const [id, category, modality] = process.argv.slice(2);
const MODALITIES = ["canvas", "slider", "dnd", "quiz"];

if (!id || !category || !MODALITIES.includes(modality ?? "")) {
  console.error("Usage: pnpm new:scenario <scenario-id> <category> <canvas|slider|dnd|quiz>");
  process.exit(1);
}
if (!/^[a-z0-9-]+$/.test(id)) {
  console.error("Scenario id must be kebab-case (a-z, 0-9, hyphens).");
  process.exit(1);
}

const file = path.resolve(`packages/scenarios/src/categories/drafts/${id}.ts`);
try {
  await access(file);
  console.error(`${file} already exists.`);
  process.exit(1);
} catch {}

const sceneStub = {
  canvas: `{
      nodes: [],
      edges: []
    }`,
  slider: `{
      modality: "slider",
      title: "TODO",
      description: "TODO",
      sliders: [
        { id: "param-1", label: "TODO", min: 0, max: 100, step: 1, defaultValue: 50, unit: "" }
      ]
    }`,
  dnd: `{
      modality: "dnd",
      title: "TODO",
      description: "TODO",
      dndItems: [{ id: "item-1", label: "TODO" }],
      dndZones: [{ id: "zone-1", label: "TODO" }]
    }`,
  quiz: `{
      modality: "quiz",
      title: "TODO",
      description: "TODO",
      questions: [
        {
          id: "q1",
          question: "TODO",
          options: [
            { id: "a", label: "TODO" },
            { id: "b", label: "TODO" }
          ],
          correctOptionId: "a",
          explanation: "TODO"
        }
      ]
    }`
}[modality];

const content = `import type { ScenarioCard } from "../../types";
import type { ObjectiveResolverFn, ScenarioSuccessCriteria } from "@wireops/core";

// DRAFT — move into the right category array (packages/scenarios/src/categories/<category>.ts
// or redesigned/<category>.ts) when ready. Read wireops-content-blueprint.md FIRST.
// Blueprint fields (briefing/activation/demonstration/integration) are CI-enforced
// for picker-visible scenarios (blueprintCompliance.test.ts).

export const ${id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())}Scenario: ScenarioCard = {
  id: "${id}",
  title: "TODO",
  description: "TODO",
  xpReward: 150,
  category: "${category}",
  modality: "${modality}",
  objectives: [{ id: "obj-1", label: "TODO" }],
  hints: [{ id: "${id}-hint-1", text: "TODO" }],
  successCriteria: {} as ScenarioSuccessCriteria,
  objectiveResolver: ((ctx) => ({
    "obj-1": false // TODO: derive from ctx (sliderValues / dndPlacements / quizAnswers / node context)
  })) as ObjectiveResolverFn,
  briefing: {
    situation: "TODO — the realistic problem (Merrill: PROBLEM)",
    role: "TODO — who the learner is",
    constraint: "TODO — what bounds the solution",
    question: "TODO — the driving question"
  },
  activation: {
    prior_knowledge: "TODO (Merrill: ACTIVATION)",
    mental_model: "TODO — analogy that frames the task",
    misconception_warning: "TODO — common mistake to pre-empt"
  },
  demonstration: {
    type: "reference_diagram",
    content: "TODO (Merrill: DEMONSTRATION)",
    caption: "TODO"
  },
  integration: {
    summary: "TODO (Merrill: INTEGRATION)",
    real_world: "TODO — where this shows up on the job",
    tradeoff: "TODO — what the naive answer misses",
    next_step: "TODO",
    connects_to: []
  },
  scene: ${sceneStub}
};
`;

await import("node:fs").then((fs) => fs.promises.mkdir(path.dirname(file), { recursive: true }));
await writeFile(file, content);
console.log(`Created ${file}`);
console.log("Next steps:");
console.log("  1. Fill every TODO (read wireops-content-blueprint.md first)");
console.log("  2. Move the scenario into its category array + register via categories/index.ts");
console.log("  3. pnpm --filter @wireops/scenarios test  (blueprint compliance gate)");
