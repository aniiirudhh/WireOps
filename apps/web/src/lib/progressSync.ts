// Wires the D1 sync adapter (packages/auth) to local state (packages/core).
// Dexie remains the local source of truth; this layer only injects storage
// accessors and flips the active sync adapter on auth transitions.
//
// Rules honored here (CLAUDE.md):
// - Guest / logged-out / fallback-auth sessions stay on noopSyncAdapter —
//   offline and guest play are never blocked by the backend.
// - XP is never awarded here; the ledger is only mirrored both directions.

import {
  configureSyncAdapter,
  devSimDb,
  isScenarioId,
  noopSyncAdapter,
  useAuthStore,
  useProgressStore,
  useScenarioStore
} from "@wireops/core";
import {
  cloudflareAuthAdapter,
  createD1SyncAdapter,
  getAuthAdapter,
  importGuestXpOnce,
  type D1SyncDeps,
  type SyncProgressRow
} from "@wireops/auth";

const syncDeps: D1SyncDeps = {
  getLocalEvents: async () =>
    (await devSimDb.xpEvents.toArray()).map(({ delta, reason, createdAt }) => ({
      delta,
      reason,
      createdAt
    })),
  addLocalEvent: async (event) => {
    await devSimDb.xpEvents.add({
      delta: event.delta,
      reason: event.reason,
      createdAt: event.createdAt
    });
  },
  getLocalProgress: async () =>
    useScenarioStore.getState().completedScenarioIds.map((scenarioId) => ({
      scenarioId,
      completed: true,
      attemptCount: 1,
      completedAt: null
    })),
  // Completion is server-wins: scenarios the server knows as completed are
  // merged into the local completed list (never removed by the server).
  applyServerProgress: (rows: SyncProgressRow[]) => {
    const serverCompleted = rows
      .filter((row) => row.completed)
      .map((row) => row.scenarioId)
      .filter(isScenarioId);
    if (serverCompleted.length === 0) return;
    useScenarioStore.setState((state) => {
      const known = new Set(state.completedScenarioIds);
      const additions = serverCompleted.filter((id) => {
        if (known.has(id)) return false;
        known.add(id);
        return true;
      });
      const merged = [...state.completedScenarioIds, ...additions];
      return merged.length === state.completedScenarioIds.length
        ? state
        : { ...state, completedScenarioIds: merged };
    });
  }
};

function isSyncableSession(isAuthenticated: boolean, username: string): boolean {
  return (
    isAuthenticated &&
    username.length > 0 &&
    username !== "guest" &&
    // The in-memory fallback adapter means no backend — local-only mode.
    getAuthAdapter() === cloudflareAuthAdapter
  );
}

let configuredUsername: string | null = null;

// Idempotent: safe to call on every auth-state change.
export function syncAdapterFromAuthState(): void {
  const { isAuthenticated, username } = useAuthStore.getState();

  if (!isSyncableSession(isAuthenticated, username)) {
    if (configuredUsername !== null) {
      configuredUsername = null;
      configureSyncAdapter(noopSyncAdapter, "");
    }
    return;
  }

  if (configuredUsername === username) return;
  configuredUsername = username;
  configureSyncAdapter(createD1SyncAdapter(syncDeps), username);

  // One-time guest import FIRST (so pre-signup XP lands unverified), then a
  // full hydrate which pulls/pushes the ledger through the adapter. Both are
  // fire-and-forget and degrade silently when the backend is unavailable.
  void importGuestXpOnce(username, syncDeps.getLocalEvents)
    .then(() => useProgressStore.getState().hydrate())
    .catch(() => {});
}

let unsubscribe: (() => void) | null = null;

// Reacts to login/logout/guest transitions for the lifetime of the app.
export function startProgressSyncWiring(): void {
  syncAdapterFromAuthState();
  if (unsubscribe) return;
  unsubscribe = useAuthStore.subscribe(() => {
    syncAdapterFromAuthState();
  });
}

// Tears down the auth subscription and resets module state. Guards against
// ghost subscriptions under HMR (module re-eval would otherwise stack
// subscribers) and lets tests reset wiring between cases.
export function stopProgressSyncWiring(): void {
  if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
  configuredUsername = null;
}
