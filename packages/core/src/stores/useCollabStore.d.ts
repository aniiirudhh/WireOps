interface CollabState {
    tabId: string;
    channelName: string;
    highlightedNodeId: string | null;
    isConnected: boolean;
    lastEventAt: number;
    initialize: (channelName?: string) => void;
    highlightNode: (nodeId: string) => void;
    clearHighlight: () => void;
    destroy: () => void;
}
export declare const useCollabStore: import("zustand").UseBoundStore<Omit<import("zustand").StoreApi<CollabState>, "setState" | "devtools"> & {
    setState(partial: CollabState | Partial<CollabState> | ((state: CollabState) => CollabState | Partial<CollabState>), replace?: false | undefined, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    setState(state: CollabState | ((state: CollabState) => CollabState), replace: true, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    devtools: {
        cleanup: () => void;
    };
}>;
export {};
//# sourceMappingURL=useCollabStore.d.ts.map