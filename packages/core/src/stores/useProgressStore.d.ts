import { type LevelLabel, type SavedCanvasRecord, type ScenePayload } from "../types/simulation";
interface ProgressState {
    xp: number;
    level: LevelLabel;
    savedCanvases: SavedCanvasRecord[];
    hydrated: boolean;
    isSyncing: boolean;
    hydrate: () => Promise<void>;
    addXP: (delta: number, reason: string) => Promise<void>;
    awardScenarioXP: (input: {
        baseXp: number;
        autoRetrainBonus?: boolean;
        reason: string;
    }) => Promise<number>;
    saveCanvas: (input: {
        id: string;
        name: string;
        payload: ScenePayload;
    }) => Promise<void>;
    deleteCanvas: (id: string) => Promise<void>;
    loadCanvas: (id: string) => Promise<ScenePayload | null>;
    clearProgress: () => Promise<void>;
}
export declare const useProgressStore: import("zustand").UseBoundStore<Omit<Omit<import("zustand").StoreApi<ProgressState>, "setState" | "devtools"> & {
    setState(partial: ProgressState | Partial<ProgressState> | ((state: ProgressState) => ProgressState | Partial<ProgressState>), replace?: false | undefined, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    setState(state: ProgressState | ((state: ProgressState) => ProgressState), replace: true, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    devtools: {
        cleanup: () => void;
    };
}, "setState" | "persist"> & {
    setState(partial: ProgressState | Partial<ProgressState> | ((state: ProgressState) => ProgressState | Partial<ProgressState>), replace?: false | undefined, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): unknown;
    setState(state: ProgressState | ((state: ProgressState) => ProgressState), replace: true, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): unknown;
    persist: {
        setOptions: (options: Partial<import("zustand/middleware").PersistOptions<ProgressState, {
            xp: number;
            level: "Developer" | "Cloud Architect" | "DevOps Legend";
        }, unknown>>) => void;
        clearStorage: () => void;
        rehydrate: () => Promise<void> | void;
        hasHydrated: () => boolean;
        onHydrate: (fn: (state: ProgressState) => void) => () => void;
        onFinishHydration: (fn: (state: ProgressState) => void) => () => void;
        getOptions: () => Partial<import("zustand/middleware").PersistOptions<ProgressState, {
            xp: number;
            level: "Developer" | "Cloud Architect" | "DevOps Legend";
        }, unknown>>;
    };
}>;
export {};
//# sourceMappingURL=useProgressStore.d.ts.map