import { useAuthStore } from "@wireops/core";
import type { UserRole } from "@wireops/core";
export interface AuthAdapter {
    login: (params: {
        username: string;
        role: UserRole;
    }) => Promise<{
        ok: boolean;
        message?: string;
    }>;
    logout: () => Promise<void>;
    getSession: () => Promise<{
        username: string;
        role: UserRole;
    } | null>;
}
export declare const supabaseAuthAdapter: AuthAdapter;
export declare const inMemoryAuthAdapter: AuthAdapter;
export declare function overrideAuthAdapter(adapter: AuthAdapter): void;
export declare function getAuthAdapter(): AuthAdapter;
export { useAuthStore };
//# sourceMappingURL=index.d.ts.map