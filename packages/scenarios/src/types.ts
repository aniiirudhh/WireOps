import type { ScenePayload, ScenarioSuccessCriteria, ObjectiveResolverFn, ObjectiveResolverFnV2, Difficulty } from "@wireops/core";

export interface SliderItem {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  targetMin: number;
  targetMax: number;
  description?: string;
}

export interface DnDItem {
  id: string;
  label: string;
  icon?: string;
  description?: string;
}

export interface DnDZone {
  id: string;
  label: string;
  description?: string;
  acceptedItemIds: string[];
  maxItems?: number;
}

export interface SliderChallengePayload {
  modality: "slider";
  title: string;
  description: string;
  sliders: SliderItem[];
}

export interface DnDChallengePayload {
  modality: "dnd";
  title: string;
  description: string;
  dndItems: DnDItem[];
  dndZones: DnDZone[];
}

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface QuizChallengePayload {
  modality: "quiz";
  title: string;
  description: string;
  questions: QuizQuestion[];
}

export type ChallengePayload = SliderChallengePayload | DnDChallengePayload | QuizChallengePayload;

export interface ScenarioBriefing {
  situation: string
  role: string
  constraint: string
  question: string
}

export interface ScenarioActivation {
  prior_knowledge: string
  mental_model: string
  misconception_warning?: string
}

export interface ScenarioDemonstration {
  type: 'before_state' | 'worked_example' | 'reference_diagram' | 'extreme_case'
  content: string
  caption: string
}

export interface ScenarioIntegration {
  summary: string
  real_world: string
  tradeoff: string
  next_step: string
  connects_to?: string[]
}

export interface ScenarioCard {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  objectives: Array<{ id: string; label: string }> | string[];
  hints: Array<{ id: string; text: string }> | string[];
  scene: ScenePayload | ChallengePayload;
  category: string;
  modality?: "canvas" | "slider" | "dnd" | "quiz";
  // Content tier. Absent means "free". Pro cards may ship METADATA in the
  // bundle (id, title, description, category, modality, tier) so the picker can
  // render locked cards, but their DEFINITION (scene, successCriteria,
  // objectives, hints, resolver config) is served only by /api/content/[id]
  // behind a server-side entitlement check. See docs/design/paid-content-split.md.
  tier?: "free" | "pro";
  hidden?: boolean;
  // Optional during migration — will become required once legacy store code is deleted
  successCriteria?: ScenarioSuccessCriteria;
  objectiveResolver?: ObjectiveResolverFn | ObjectiveResolverFnV2;
  // Curriculum and feedback fields
  difficulty?: Difficulty;
  prerequisites?: string[];
  feedback?: Record<string, string>;
  briefing?: ScenarioBriefing
  activation?: ScenarioActivation
  demonstration?: ScenarioDemonstration
  integration?: ScenarioIntegration
}

export function normalizeObjectives(
  objectives: ScenarioCard["objectives"]
): Array<{ id: string; label: string }> {
  return objectives.map((obj, i) =>
    typeof obj === "string" ? { id: `obj-${i}`, label: obj } : obj
  );
}

export function normalizeHints(
  hints: ScenarioCard["hints"]
): Array<{ id: string; text: string }> {
  return hints.map((hint, i) =>
    typeof hint === "string" ? { id: `hint-${i}`, text: hint } : hint
  );
}

export interface ScenarioCategory {
  id: string;
  label: string;
  icon: string;
  scenarios: ScenarioCard[];
}
