import type { UserRole } from "../types/simulation";
interface AuthState {
    isAuthenticated: boolean;
    username: string;
    role: UserRole;
    isLoginModalOpen: boolean;
    openLoginModal: () => void;
    closeLoginModal: () => void;
    login: (input: {
        username: string;
        role: UserRole;
    }) => Promise<{
        ok: boolean;
        message?: string;
    }>;
    setRole: (role: UserRole) => void;
    logout: () => Promise<void>;
    initializeSession: () => Promise<void>;
}
export declare const useAuthStore: import("zustand").UseBoundStore<Omit<Omit<import("zustand").StoreApi<AuthState>, "setState" | "devtools"> & {
    setState(partial: AuthState | Partial<AuthState> | ((state: AuthState) => AuthState | Partial<AuthState>), replace?: false | undefined, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    setState(state: AuthState | ((state: AuthState) => AuthState), replace: true, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): void;
    devtools: {
        cleanup: () => void;
    };
}, "setState" | "persist"> & {
    setState(partial: AuthState | Partial<AuthState> | ((state: AuthState) => AuthState | Partial<AuthState>), replace?: false | undefined, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): unknown;
    setState(state: AuthState | ((state: AuthState) => AuthState), replace: true, action?: (string | {
        [x: string]: unknown;
        [x: number]: unknown;
        [x: symbol]: unknown;
        type: string;
    }) | undefined): unknown;
    persist: {
        setOptions: (options: Partial<import("zustand/middleware").PersistOptions<AuthState, {
            isAuthenticated: boolean;
            username: string;
            role: "Developer" | "Reviewer" | "Admin";
        }, unknown>>) => void;
        clearStorage: () => void;
        rehydrate: () => Promise<void> | void;
        hasHydrated: () => boolean;
        onHydrate: (fn: (state: AuthState) => void) => () => void;
        onFinishHydration: (fn: (state: AuthState) => void) => () => void;
        getOptions: () => Partial<import("zustand/middleware").PersistOptions<AuthState, {
            isAuthenticated: boolean;
            username: string;
            role: "Developer" | "Reviewer" | "Admin";
        }, unknown>>;
    };
}>;
export {};
//# sourceMappingURL=useAuthStore.d.ts.map