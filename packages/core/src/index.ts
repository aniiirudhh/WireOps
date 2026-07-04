export { InteractiveCanvas, type InteractiveCanvasProps } from "./components/InteractiveCanvas";
export { ConfigPanel, type ConfigPanelProps } from "./components/ConfigPanel";

export { EC2Node } from "./components/nodes/EC2Node";
export { RDSNode } from "./components/nodes/RDSNode";
export { LBNode } from "./components/nodes/LBNode";
export { VPCNode } from "./components/nodes/VPCNode";
export { DatasetFetcherNode } from "./components/nodes/DatasetFetcherNode";
export { ModelTrainerNode } from "./components/nodes/ModelTrainerNode";
export { EvaluatorNode } from "./components/nodes/EvaluatorNode";
export { MLOpsDeployerNode } from "./components/nodes/MLOpsDeployerNode";
export { MonitorNode } from "./components/nodes/MonitorNode";

export { useShallow } from "zustand/react/shallow";

export { useAuthStore } from "./stores/useAuthStore";
export { useProgressStore } from "./stores/useProgressStore";
export {
  useScenarioStore,
  registerScenarios,
  registerAdditionalScenarios,
  assertScenarioCatalogReady
} from "./stores/useScenarioStore";
export { type ScenarioRegistration } from "./stores/scenarioRegistry";
export { useSessionStore } from "./stores/useSessionStore";
export { useAuditStore } from "./stores/useAuditStore";
export { useEntitlementStore, useEntitlement } from "./stores/useEntitlementStore";
export { deriveEntitlement, FREE_ENTITLEMENT, type ClientEntitlement } from "./lib/entitlement";

export { devSimDb, type XPEventRecord, type SessionRecord, type AuditLogRecord, type AuditAction, type SystemLogEntry, type LogLevel, type ValidationAttemptRecord } from "./lib/db";
export { computeLearningStats, type LearningStats, type ScenarioAttemptStats, type WeakObjective, type ValidationTrend } from "./lib/learningStats";
export { getScenarioDefinition } from "./stores/scenarioRegistry";
export { logger } from "./lib/logger";
export { computeStreak, dayKeyFor, type StreakOptions, type StreakResult } from "./lib/streak";
export { useStreak } from "./hooks/useStreak";
export { useLearningStats } from "./hooks/useLearningStats";
export {
  buildDomainGraph,
  topologicalOrder,
  computeMastery,
  computeBadges,
  visibleScenarios,
  type MasteryScenario,
  type DomainGraph,
  type MasterySummary,
  type DomainGroup,
  type Badge,
  type BadgeKind
} from "./lib/mastery";
export {
  recommendNext,
  type Recommendation,
  type RecommendationReason,
  type RecommendInput
} from "./lib/recommend";
export {
  acknowledgeDemonstration,
  initialPlayerSessionState,
  isDemoGateActive,
  pickTargetedHint,
  recordValidationOutcome,
  shouldShowTargetedHint,
  type PlayerSessionState,
  type TargetedHint
} from "./lib/playerSession";

export {
  configureSyncAdapter,
  getActiveSyncAdapter,
  noopSyncAdapter,
  type SyncAdapter,
  type XPEventRemote,
  type SavedCanvasRemote
} from "./lib/syncAdapter";

export {
  INFRA_NODE_TYPES,
  ROLE_VALUES,
  XP_LEVELS,
  isScenarioId,
  resolveLevelByXp,
  sanitizeScenePayload,
  type InfraEdge,
  type InfraNode,
  type InfraNodeData,
  type InfraNodeType,
  type LevelLabel,
  type NodeConfig,
  type ObjectiveContext,
  type Difficulty,
  type ObjectiveResolverFn,
  type ObjectiveResolverFnV2,
  type ResolvedObjective,
  type RuntimeInfraNodeData,
  type SavedCanvasRecord,
  type ScenarioDefinition,
  type ScenarioHint,
  type ScenarioId,
  type ScenarioObjective,
  type ScenarioSuccessCriteria,
  type ScenarioValidationResult,
  type ScenePayload,
  type UserRole
} from "./types/simulation";

export {
  infraNodeDataSchema,
  loginPayloadSchema,
  nodeConfigSchema,
  saveCanvasSchema,
  scenarioDefinitionSchema,
  scenarioHintSchema,
  scenarioObjectiveSchema,
  scenarioSuccessCriteriaSchema,
  scenarioValidationResultSchema,
  scenePayloadSchema,
  userRoleSchema,
  type LoginPayload,
  type NodeConfigInput
} from "./schemas/simulationSchemas";

export * from "./utils/nodePerformance";

