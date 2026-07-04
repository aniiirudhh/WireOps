import {
  registerAdditionalScenarios,
  type ObjectiveResolverFn,
  type ScenarioSuccessCriteria,
  type ScenePayload
} from "@wireops/core";

// Fetch-and-register helper for server-served pro scenario definitions
// (Task 4.6). Picker UX (locked cards, loading states, upsell) is Task 4.8.
//
// SECURITY: this module is a transport, not a gate. /api/content/[id] enforces
// session + entitlement server-side; every failure mode here (401/403/404/503,
// network error, malformed payload) degrades to `false` — the card stays
// locked and free content is unaffected. Nothing in this file contains pro
// scenario content: objective rules arrive with the served definition and are
// interpreted by the generic rule engine below.

type ObjectiveRuleOp = "gte" | "lte" | "eq";

interface ObjectiveRule {
  metric: string;
  op: ObjectiveRuleOp;
  value: number | boolean;
}

export interface ProScenarioDefinition {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  tier: "pro";
  category: string;
  modality: "canvas" | "slider" | "dnd" | "quiz";
  objectives: Array<{ id: string; label: string }>;
  hints: Array<{ id: string; text: string }>;
  scene: ScenePayload;
  successCriteria: ScenarioSuccessCriteria;
  objectiveRules: Record<string, ObjectiveRule[]>;
  feedback?: Record<string, string>;
  briefing?: unknown;
  activation?: unknown;
  integration?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isProScenarioDefinition(value: unknown): value is ProScenarioDefinition {
  if (!isRecord(value)) return false;
  const scene = value.scene;
  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.xpReward === "number" &&
    Array.isArray(value.objectives) &&
    Array.isArray(value.hints) &&
    isRecord(scene) &&
    Array.isArray((scene as Record<string, unknown>).nodes) &&
    Array.isArray((scene as Record<string, unknown>).edges) &&
    isRecord(value.successCriteria) &&
    isRecord(value.objectiveRules)
  );
}

function evaluateRule(actual: unknown, rule: ObjectiveRule): boolean {
  if (rule.op === "eq") {
    return actual === rule.value;
  }
  if (typeof actual !== "number" || typeof rule.value !== "number") {
    return false;
  }
  return rule.op === "gte" ? actual >= rule.value : actual <= rule.value;
}

// Generic interpreter: converts served declarative rules into an
// ObjectiveResolverFn. Contains no scenario knowledge — the rules ARE the
// success criteria and only ever arrive over the entitled fetch.
function buildRuleResolver(rules: Record<string, ObjectiveRule[]>): ObjectiveResolverFn {
  return (context) => {
    const metrics = context as unknown as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(rules).map(([objectiveId, objectiveRules]) => [
        objectiveId,
        objectiveRules.every((rule) => evaluateRule(metrics[rule.metric], rule))
      ])
    );
  };
}

// Module-level cache of fetched definitions so Task 4.8 can hand the scene to
// the canvas without refetching. Not persisted: a downgraded user loses pro
// access on the next session.
const loadedProScenarios = new Map<string, ProScenarioDefinition>();

export function getLoadedProScenario(id: string): ProScenarioDefinition | undefined {
  return loadedProScenarios.get(id);
}

// Fetches the pro definition for `id` and merge-registers it into the runtime
// scenario registry. Returns true on success; false on ANY failure
// (401/403/404/503, network error, malformed payload). Never throws.
export async function loadProScenario(id: string): Promise<boolean> {
  if (loadedProScenarios.has(id)) {
    return true;
  }
  try {
    const res = await fetch(`/api/content/${encodeURIComponent(id)}`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" }
    });
    if (!res.ok) {
      return false;
    }
    const body: unknown = await res.json();
    const data = isRecord(body) ? body.data : undefined;
    if (!isProScenarioDefinition(data) || data.id !== id) {
      return false;
    }

    registerAdditionalScenarios([
      {
        id: data.id,
        title: data.title,
        xpReward: data.xpReward,
        objectives: data.objectives,
        hints: data.hints,
        successCriteria: data.successCriteria,
        objectiveResolver: buildRuleResolver(data.objectiveRules),
        ...(data.feedback !== undefined ? { feedback: data.feedback } : {})
      }
    ]);
    loadedProScenarios.set(id, data);
    return true;
  } catch {
    return false;
  }
}
