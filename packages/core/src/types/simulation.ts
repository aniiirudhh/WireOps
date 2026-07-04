import type { Edge, Node } from "@xyflow/react";

export const ROLE_VALUES = ["Developer", "Reviewer", "Admin"] as const;
export type UserRole = (typeof ROLE_VALUES)[number];

export const INFRA_NODE_TYPES = [
  "ec2",
  "rds",
  "lb",
  "vpc",
  "datasetFetcher",
  "modelTrainer",
  "evaluator",
  "mlopsDeployer",
  "monitor",
  "lambda",
  "s3",
  "redis",
  "apigateway",
  "cloudfront"
] as const;
export type InfraNodeType = (typeof INFRA_NODE_TYPES)[number];

export const SCENARIO_MODALITIES = ["canvas", "slider", "dnd", "quiz"] as const;
export type ScenarioModality = (typeof SCENARIO_MODALITIES)[number];

const _registeredScenarioIds: Set<string> = new Set();

export function registerScenarioIds(ids: string[]): void {
  _registeredScenarioIds.clear();
  for (const id of ids) {
    _registeredScenarioIds.add(id);
  }
}

// Additive variant for runtime registration (server-served pro content):
// unlike registerScenarioIds it does NOT clear the existing set, so free
// scenario ids registered at startup stay valid.
export function appendScenarioIds(ids: string[]): void {
  for (const id of ids) {
    _registeredScenarioIds.add(id);
  }
}

export type ScenarioId = string;

export function isScenarioId(value: string | null | undefined): value is ScenarioId {
  return typeof value === "string" && _registeredScenarioIds.has(value);
}

export interface NodeConfig {
  cpu: number;
  ram: number;
  cost: number;
}

export interface InfraNodeData extends Record<string, unknown> {
  label: string;
  description: string;
  config: NodeConfig;
  variantOptions?: VariantOption[];
}

export interface VariantOption {
  id: string;
  label: string;
  config: NodeConfig;
}

export interface RuntimeInfraNodeData extends InfraNodeData {
  highlighted?: boolean;
  onOpenConfig?: (nodeId: string) => void;
  onHighlightNode?: (nodeId: string) => void;
  connectedEdgeCount?: number;
  throughput?: number;
  latency?: number;
  reliability?: number;
  onApplyVariant?: (nodeId: string, config: NodeConfig) => void;
  variantOptions?: VariantOption[];
}

export interface ScenarioObjective {
  id: string;
  label: string;
  completed: boolean;
}

export interface ScenarioHint {
  id: string;
  text: string;
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export interface ResolvedObjective {
  id: string;
  passed: boolean;
  label?: string;
}

export interface ScenarioSuccessCriteria {
  // Legacy metric-threshold fields (still used by existing validation)
  minimumAccuracy?: number;
  minimumF1?: number;
  maximumDrift?: number;
  maximumLatency?: number;
  minimumUptime?: number;
  maximumTotalCost?: number;
  minimumConnectionCoverage?: number;
  requiresDeployment?: boolean;
  requiredNodeTypes?: InfraNodeType[];
  // Structural and non-canvas criteria supported by scenario-specific validation flows.
  requiredEdges?: Array<{ from: string; to: string }>;
  requiredNodes?: Array<{ type: string; zone?: string }>;
  sliderRanges?: Record<string, { min: number; max: number }>;
  dndCorrectPlacements?: Record<string, string>;
  quizCorrectAnswers?: Record<string, string>;
  custom?: (ctx: ObjectiveContext) => boolean;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  title: string;
  xpReward: number;
  objectives: ScenarioObjective[];
  hints: ScenarioHint[];
  successCriteria: ScenarioSuccessCriteria;
  hidden?: boolean;
}

export interface ScenarioValidationResult {
  isValid: boolean;
  completedObjectiveIds: string[];
  xpAwarded: number;
  feedback: string[];
  criteria: Array<{
    id: string;
    label: string;
    passed: boolean;
    actual: number | boolean;
    target: number | boolean;
    operator: ">=" | "<=" | "=";
  }>;
}

export type InfraNode = Node<RuntimeInfraNodeData, InfraNodeType>;
export type InfraEdge = Edge;

export interface ScenePayload {
  nodes: InfraNode[];
  edges: InfraEdge[];
}

export interface SavedCanvasRecord {
  id: string;
  name: string;
  payload: ScenePayload;
  updatedAt: number;
}

export const XP_LEVELS = [
  { minXp: 0, label: "Developer" },
  { minXp: 600, label: "Cloud Architect" },
  { minXp: 1800, label: "DevOps Legend" }
] as const;

export type LevelLabel = (typeof XP_LEVELS)[number]["label"];

export function resolveLevelByXp(xp: number): LevelLabel {
  if (xp >= XP_LEVELS[2].minXp) return XP_LEVELS[2].label;
  if (xp >= XP_LEVELS[1].minXp) return XP_LEVELS[1].label;
  return XP_LEVELS[0].label;
}

export interface ObjectiveContext {
  hasRequiredNodeTypes: boolean;
  accuracy: number;
  f1Score: number;
  driftScore: number;
  deployed: boolean;
  totalCost: number;
  uptime: number;
  connectionCoverage: number;
  ec2Count: number;
  hasDatasetFetcher: boolean;
  hasTrainer: boolean;
  hasEvaluator: boolean;
  hasMLOpsDeployer: boolean;
  hasMonitor: boolean;
  hasRds: boolean;
  hasLambda: boolean;
  hasS3: boolean;
  hasRedis: boolean;
  hasApiGateway: boolean;
  hasCloudFront: boolean;
  sliderValues?: Record<string, number>;
  dndPlacements?: Record<string, string[]>;
  quizAnswers?: Record<string, string>;
  ec2Reliability?: number;
}

export type ObjectiveResolverFn = (context: ObjectiveContext) => Record<string, boolean>;
export type ObjectiveResolverFnV2 = (context: ObjectiveContext) => ResolvedObjective[];

export function sanitizeScenePayload(scene: ScenePayload): ScenePayload {
  return {
    nodes: scene.nodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        config: { ...node.data.config }
      }
    })),
    edges: scene.edges.map((edge) => ({ ...edge }))
  };
}
