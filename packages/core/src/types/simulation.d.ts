import type { Edge, Node } from "@xyflow/react";
export declare const ROLE_VALUES: readonly ["Developer", "Reviewer", "Admin"];
export type UserRole = (typeof ROLE_VALUES)[number];
export declare const INFRA_NODE_TYPES: readonly ["ec2", "rds", "lb", "vpc", "datasetFetcher", "modelTrainer", "evaluator", "mlopsDeployer", "monitor"];
export type InfraNodeType = (typeof INFRA_NODE_TYPES)[number];
export declare const SCENARIO_IDS: readonly ["basic-deployment", "high-availability", "cost-optimization", "sentiment-analysis-data-pipeline", "image-classification-end-to-end-training", "deploy-and-scale-ml-model", "dockerized-service-rollout", "kubernetes-horizontal-scaling"];
export type ScenarioId = (typeof SCENARIO_IDS)[number];
export interface NodeConfig {
    cpu: number;
    ram: number;
    cost: number;
}
export interface InfraNodeData extends Record<string, unknown> {
    label: string;
    description: string;
    config: NodeConfig;
}
export interface RuntimeInfraNodeData extends InfraNodeData {
    highlighted?: boolean;
    onOpenConfig?: (nodeId: string) => void;
    onHighlightNode?: (nodeId: string) => void;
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
export interface ScenarioSuccessCriteria {
    minimumAccuracy?: number;
    minimumF1?: number;
    maximumDrift?: number;
    maximumLatency?: number;
    minimumUptime?: number;
    maximumTotalCost?: number;
    minimumConnectionCoverage?: number;
    requiresDeployment?: boolean;
    requiredNodeTypes?: InfraNodeType[];
}
export interface ScenarioDefinition {
    id: ScenarioId;
    title: string;
    objectives: ScenarioObjective[];
    hints: ScenarioHint[];
    successCriteria: ScenarioSuccessCriteria;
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
export declare const XP_LEVELS: readonly [{
    readonly minXp: 0;
    readonly label: "Developer";
}, {
    readonly minXp: 600;
    readonly label: "Cloud Architect";
}, {
    readonly minXp: 1800;
    readonly label: "DevOps Legend";
}];
export type LevelLabel = (typeof XP_LEVELS)[number]["label"];
export declare function resolveLevelByXp(xp: number): LevelLabel;
export declare function sanitizeScenePayload(scene: ScenePayload): ScenePayload;
//# sourceMappingURL=simulation.d.ts.map