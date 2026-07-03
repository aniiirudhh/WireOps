import { create } from "zustand";
import { devtools } from "zustand/middleware";
import {
  deriveEntitlement,
  FREE_ENTITLEMENT,
  type ClientEntitlement
} from "../lib/entitlement";

// UX-ONLY entitlement state.
//
// SECURITY: this store gates presentational affordances (badges, upsell CTAs,
// "pro" labels). It is NEVER the security boundary. The server endpoint
// /api/billing/entitlement is authoritative and pro content is served only behind
// authenticated server checks. We intentionally do NOT persist this state: a
// cached/tampered tier in localStorage must never grant pro; every session
// re-derives from the server (and degrades to free on any error).

const ENTITLEMENT_ENDPOINT = "/api/billing/entitlement";

interface EntitlementState {
  entitlement: ClientEntitlement;
  loading: boolean;
  loaded: boolean;
  refresh: () => Promise<void>;
}

export const useEntitlementStore = create<EntitlementState>()(
  devtools(
    (set) => ({
      entitlement: FREE_ENTITLEMENT,
      loading: false,
      loaded: false,
      refresh: async () => {
        set({ loading: true }, false, "entitlement/refresh:start");
        try {
          const res = await fetch(ENTITLEMENT_ENDPOINT, {
            method: "GET",
            credentials: "include",
            headers: { Accept: "application/json" }
          });
          // Any non-OK response (incl. the endpoint being absent on a static-only
          // deploy) degrades to free rather than surfacing an error.
          const json: unknown = res.ok ? await res.json() : null;
          const entitlement = deriveEntitlement(json, Date.now());
          set(
            { entitlement, loading: false, loaded: true },
            false,
            "entitlement/refresh:done"
          );
        } catch {
          // Offline / guest / network error -> free. Never throw to the UI.
          set(
            { entitlement: FREE_ENTITLEMENT, loading: false, loaded: true },
            false,
            "entitlement/refresh:error"
          );
        }
      }
    }),
    { name: "wireops-entitlement-store" }
  )
);

/**
 * UX gate hook. Returns the current (presentational) entitlement, an `isPro`
 * convenience flag, the loading state, and a `refresh` action.
 *
 * SECURITY: `isPro` is for UI only. Do not use it to authorize anything — real
 * enforcement is server-side.
 */
export function useEntitlement() {
  const entitlement = useEntitlementStore((s) => s.entitlement);
  const loading = useEntitlementStore((s) => s.loading);
  const refresh = useEntitlementStore((s) => s.refresh);
  return {
    entitlement,
    isPro: entitlement.tier === "pro",
    loading,
    refresh
  };
}
