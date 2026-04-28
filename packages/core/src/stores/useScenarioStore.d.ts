import type { InfraNodeType, ScenarioDefinition, ScenarioId, ScenarioValidationResult } from "../types/simulation";
interface ScenarioValidationInput {
    scenarioId: ScenarioId;
    nodeTypes: InfraNodeType[];
    accuracy?: number;
    f1Score?: number;
    driftScore?: number;
    deployed?: boolean;
    totalCost?: number;
    uptime?: number;
    connectionCoverage?: number;
    latency?: number;
    throughput?: number;
    commit?: boolean;
}
interface ScenarioState {
    catalog: Record<ScenarioId, ScenarioDefinition>;
    activeScenarioId: ScenarioId | null;
    completedScenarioIds: ScenarioId[];
    lastValidation: ScenarioValidationResult | null;
    setActiveScenario: (scenarioId: ScenarioId) => void;
    getScenario: (scenarioId: ScenarioId) => ScenarioDefinition;
    validateScenario: (input: ScenarioValidationInput) => ScenarioValidationResult;
    completeObjectives: (scenarioId: ScenarioId, objectiveIds: string[]) => void;
    resetScenarioProgress: (scenarioId: ScenarioId) => void;
}
export declare const useScenarioStore: import("zustand").UseBoundStore<Omit<Omit<import("zustand").StoreApi<ScenarioState>, "setState" | "devtools"> & {
    setState(partial: ScenarioState | Partial<ScenarioState> | ((state: ScenarioState) => ScenarioState | Partial<ScenarioState>), replace?: false | undefined, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    setState(state: ScenarioState | ((state: ScenarioState) => ScenarioState), replace: true, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    devtools: {
        cleanup: () => void;
    };
}, "setState" | "persist"> & {
    setState(partial: ScenarioState | Partial<ScenarioState> | ((state: ScenarioState) => ScenarioState | Partial<ScenarioState>), replace?: false | undefined, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): unknown;
    setState(state: ScenarioState | ((state: ScenarioState) => ScenarioState), replace: true, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): unknown;
    persist: {
        setOptions: (options: Partial<import("zustand/middleware").PersistOptions<ScenarioState, {
            activeScenarioId: "basic-deployment" | "high-availability" | "cost-optimization" | "sentiment-analysis-data-pipeline" | "image-classification-end-to-end-training" | "deploy-and-scale-ml-model" | "dockerized-service-rollout" | "kubernetes-horizontal-scaling" | null;
            completedScenarioIds: ("basic-deployment" | "high-availability" | "cost-optimization" | "sentiment-analysis-data-pipeline" | "image-classification-end-to-end-training" | "deploy-and-scale-ml-model" | "dockerized-service-rollout" | "kubernetes-horizontal-scaling")[];
            catalog: Record<"basic-deployment" | "high-availability" | "cost-optimization" | "sentiment-analysis-data-pipeline" | "image-classification-end-to-end-training" | "deploy-and-scale-ml-model" | "dockerized-service-rollout" | "kubernetes-horizontal-scaling", ScenarioDefinition>;
        }, unknown>>) => void;
        clearStorage: () => void;
        rehydrate: () => Promise<void> | void;
        hasHydrated: () => boolean;
        onHydrate: (fn: (state: ScenarioState) => void) => () => void;
        onFinishHydration: (fn: (state: ScenarioState) => void) => () => void;
        getOptions: () => Partial<import("zustand/middleware").PersistOptions<ScenarioState, {
            activeScenarioId: "basic-deployment" | "high-availability" | "cost-optimization" | "sentiment-analysis-data-pipeline" | "image-classification-end-to-end-training" | "deploy-and-scale-ml-model" | "dockerized-service-rollout" | "kubernetes-horizontal-scaling" | null;
            completedScenarioIds: ("basic-deployment" | "high-availability" | "cost-optimization" | "sentiment-analysis-data-pipeline" | "image-classification-end-to-end-training" | "deploy-and-scale-ml-model" | "dockerized-service-rollout" | "kubernetes-horizontal-scaling")[];
            catalog: Record<"basic-deployment" | "high-availability" | "cost-optimization" | "sentiment-analysis-data-pipeline" | "image-classification-end-to-end-training" | "deploy-and-scale-ml-model" | "dockerized-service-rollout" | "kubernetes-horizontal-scaling", ScenarioDefinition>;
        }, unknown>>;
    };
}>;
export {};
//# sourceMappingURL=useScenarioStore.d.ts.map