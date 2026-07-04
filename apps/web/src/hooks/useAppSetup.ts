import { useEffect, useState } from "react";
import { useAuthStore } from "@wireops/core";
import { useEntitlementStore } from "@wireops/core";
import { useProgressStore } from "@wireops/core";
import { useSessionStore } from "@wireops/core";
import { startProgressSyncWiring } from "../lib/progressSync";

export function useAppSetup() {
  const [isReady, setIsReady] = useState(false);
  const hydrateProgress = useProgressStore((state) => state.hydrate);
  const initializeSession = useAuthStore((state) => state.initializeSession);
  const loadSession = useSessionStore((state) => state.loadSession);

  useEffect(() => {
    void hydrateProgress();
  }, [hydrateProgress]);

  useEffect(() => {
    void initializeSession().then(async () => {
      const authenticated = useAuthStore.getState().isAuthenticated;
      const currentUsername = useAuthStore.getState().username;
      if (authenticated) {
        await loadSession(currentUsername);
      }
      // After the session is known, attach the D1 sync adapter for real
      // (non-guest, backend-backed) sessions and keep it in sync with future
      // login/logout transitions. Never blocks readiness.
      startProgressSyncWiring();
      // UX-only entitlement refresh for real (non-guest) sessions. Degrades
      // to free on any error and never blocks readiness — guests and offline
      // users keep full access to free content.
      if (authenticated && currentUsername !== "guest") {
        void useEntitlementStore.getState().refresh();
      }
      setIsReady(true);
    });
  }, [initializeSession, loadSession]);

  return { isReady };
}
