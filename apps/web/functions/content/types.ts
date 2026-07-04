// Wire types for server-served pro scenario definitions (Task 4.6).
//
// These modules compile ONLY into the Pages Functions worker. They must never
// be imported from client code (apps/web/src or any package) — CI enforces
// this via scripts/check-pro-bundle.mjs, which scans the built client bundle
// for PRO_CONTENT_MARKER and per-scenario content strings.
//
// Node/edge shapes are duplicated structurally instead of importing
// @wireops/core so the worker bundle never pulls in client/React code.

export const PRO_CONTENT_MARKER = "wireops-pro-content";

export type ObjectiveRuleOp = "gte" | "lte" | "eq";

// Declarative objective resolution: functions cannot cross the JSON wire, so
// each objective ships a list of AND-ed metric rules. The client converts them
// into an ObjectiveResolverFn with a generic interpreter that itself contains
// no scenario content. `metric` names a field of the client ObjectiveContext
// (e.g. "uptime", "ec2Count", "hasMonitor", "connectionCoverage").
export interface ObjectiveRule {
  metric: string;
  op: ObjectiveRuleOp;
  value: number | boolean;
}

export interface ProNodeConfig {
  cpu: number;
  ram: number;
  cost: number;
}

export interface ProSceneNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: { label: string; description: string; config: ProNodeConfig };
}

export interface ProSceneEdge {
  id: string;
  source: string;
  target: string;
}

export interface ProScenePayload {
  nodes: ProSceneNode[];
  edges: ProSceneEdge[];
}

export interface ProSuccessCriteria {
  requiredNodeTypes?: string[];
  minimumConnectionCoverage?: number;
  minimumUptime?: number;
  maximumTotalCost?: number;
  maximumLatency?: number;
  requiresDeployment?: boolean;
}

export interface ProBriefing {
  situation: string;
  role: string;
  constraint: string;
  question: string;
}

export interface ProActivation {
  prior_knowledge: string;
  mental_model: string;
  misconception_warning?: string;
}

export interface ProIntegration {
  summary: string;
  real_world: string;
  tradeoff: string;
  next_step: string;
  connects_to?: string[];
}

export interface ProScenarioContent {
  marker: typeof PRO_CONTENT_MARKER;
  id: string;
  title: string;
  description: string;
  xpReward: number;
  tier: "pro";
  category: string;
  modality: "canvas" | "slider" | "dnd" | "quiz";
  difficulty?: "beginner" | "intermediate" | "advanced";
  objectives: Array<{ id: string; label: string }>;
  hints: Array<{ id: string; text: string }>;
  scene: ProScenePayload;
  successCriteria: ProSuccessCriteria;
  objectiveRules: Record<string, ObjectiveRule[]>;
  feedback?: Record<string, string>;
  briefing?: ProBriefing;
  activation?: ProActivation;
  integration?: ProIntegration;
}
