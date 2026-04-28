import { useEffect, useState } from "react";
import {
  configureSyncAdapter,
  createSupabaseSyncAdapter,
  getSupabaseClient,
  useAuthStore
} from "@wireops/core";
import { useProgressStore } from "@wireops/core";
import { useSessionStore } from "@wireops/core";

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
      const client = getSupabaseClient();
      if (client && currentUsername) {
        configureSyncAdapter(createSupabaseSyncAdapter(client), currentUsername);
      }
      setIsReady(true);
    });
  }, [initializeSession, loadSession]);

  return { isReady };
}
