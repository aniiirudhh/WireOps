// Client-side D1 sync adapter (PRD 2.2). Talks to the Pages Functions backend:
//   GET/POST /api/progress/sync   — two-way reconcile, server-authoritative totals
//   POST /api/progress/import-guest — one-time unverified guest XP import (409 on repeat)
//
// Design constraints:
// - Dexie stays the local source of truth; this module never touches Dexie
//   directly. Storage access is injected (D1SyncDeps) by the app wiring layer,
//   keeping packages/auth dependency-free and unit-testable.
// - Endpoint-unavailable (404/405/non-JSON 2xx/network error) degrades silently
//   to local-only — same resilience philosophy as the auth adapter fallback.
// - Idempotent both directions: events carry deterministic client-generated ids;
//   the server dedupes with INSERT OR IGNORE, the client dedupes by the same id.

const MAX_EVENTS_PER_REQUEST = 200;
const MAX_AMOUNT_PER_EVENT = 1000;
const MAX_GUEST_IMPORT_TOTAL_XP = 5000;
const GUEST_IMPORT_FLAG_PREFIX = "wireops-guest-import-done:";

// Local Dexie xpEvents row shape (structural subset of core's XPEventRecord).
// NOTE: createdAt here is epoch milliseconds (Dexie/local convention), while
// SyncXpEvent.createdAt is an ISO-8601 string (wire convention). The ONLY
// conversion point is toSyncEvent() — never mix the two representations.
export interface LocalXpEvent {
  delta: number;
  reason: string;
  /** Epoch milliseconds (local). Converted to ISO string only in toSyncEvent(). */
  createdAt: number;
}

// Wire shapes — must match apps/web/functions/_shared/progress.ts exactly.
export interface SyncXpEvent {
  id: string;
  scenarioId: string;
  amount: number;
  source: string;
  createdAt: string | null;
}

export interface SyncProgressRow {
  scenarioId: string;
  completed: boolean;
  attemptCount: number;
  completedAt: string | null;
}

export interface ServerSyncState {
  xpEvents: Array<SyncXpEvent & { verified: boolean }>;
  progress: Array<SyncProgressRow & { updatedAt?: string }>;
  totals: { xp: number; verifiedXp: number };
}

// Structural twin of packages/core SyncAdapter (auth cannot depend on core —
// core depends on auth). TypeScript structural typing keeps them assignable.
export interface D1CompatibleSyncAdapter {
  pushXPEvent(username: string, delta: number, reason: string): Promise<void>;
  pullXPEvents(username: string): Promise<Array<{ id: number; delta: number; reason: string; created_at: string }>>;
  pushSavedCanvas(username: string, canvas: unknown): Promise<void>;
  pullSavedCanvases(username: string): Promise<never[]>;
  deleteSavedCanvas(username: string, canvasId: string): Promise<void>;
}

export interface D1SyncDeps {
  getLocalEvents(): Promise<LocalXpEvent[]>;
  addLocalEvent(event: LocalXpEvent): Promise<void>;
  getLocalProgress(): Promise<SyncProgressRow[]>;
  applyServerProgress(rows: SyncProgressRow[]): void | Promise<void>;
}

// ---------------------------------------------------------------------------
// Pure reconcile helpers (unit-tested in __tests__/d1Sync.test.ts)
// ---------------------------------------------------------------------------

// Deterministic event id: re-deriving from the same local row (or from the
// server row written back locally) always yields the same id, which is what
// makes push/pull idempotent without a Dexie schema change.
export function deriveEventId(reason: string, createdAt: number): string {
  const slug = (reason || "unknown").replace(/[^\w.-]+/g, "_").slice(0, 96);
  return `${slug}:${createdAt}`;
}

export function toSyncEvent(local: LocalXpEvent): SyncXpEvent {
  const amount = Math.min(
    MAX_AMOUNT_PER_EVENT,
    Math.max(0, Math.floor(Number.isFinite(local.delta) ? local.delta : 0))
  );
  return {
    id: deriveEventId(local.reason, local.createdAt),
    scenarioId: (local.reason || "unknown").slice(0, 128),
    amount,
    source: "validation",
    createdAt: new Date(local.createdAt).toISOString()
  };
}

// Local rows not yet known to the server, deduped by id (client → server).
export function selectEventsToPush(
  localEvents: LocalXpEvent[],
  serverIds: ReadonlySet<string>
): SyncXpEvent[] {
  const seen = new Set<string>();
  const out: SyncXpEvent[] = [];
  for (const local of localEvents) {
    const event = toSyncEvent(local);
    if (serverIds.has(event.id) || seen.has(event.id)) continue;
    seen.add(event.id);
    out.push(event);
  }
  return out;
}

// Server events unknown locally, converted back to Dexie rows (server → client).
export function selectEventsToAdd(
  serverEvents: SyncXpEvent[],
  localEvents: LocalXpEvent[]
): LocalXpEvent[] {
  const localIds = new Set(localEvents.map((e) => deriveEventId(e.reason, e.createdAt)));
  const out: LocalXpEvent[] = [];
  for (const remote of serverEvents) {
    if (localIds.has(remote.id)) continue;
    const createdAt = remote.createdAt ? Date.parse(remote.createdAt) : Date.now();
    if (Number.isNaN(createdAt)) continue;
    localIds.add(remote.id);
    out.push({ delta: remote.amount, reason: remote.scenarioId, createdAt });
  }
  return out;
}

// Cap a guest-import batch at the server's event-count and total-XP limits.
export function capGuestImportEvents(events: SyncXpEvent[]): SyncXpEvent[] {
  const out: SyncXpEvent[] = [];
  let total = 0;
  for (const event of events.slice(0, MAX_EVENTS_PER_REQUEST)) {
    if (total + event.amount > MAX_GUEST_IMPORT_TOTAL_XP) break;
    total += event.amount;
    out.push(event);
  }
  return out;
}

// ---------------------------------------------------------------------------
// HTTP layer with silent endpoint-unavailable degradation
// ---------------------------------------------------------------------------

type SyncRequestResult =
  | { ok: true; data: ServerSyncState }
  | { ok: false; status?: number; endpointUnavailable?: boolean };

async function syncRequest(method: "GET" | "POST", body?: unknown): Promise<SyncRequestResult> {
  if (typeof fetch === "undefined") return { ok: false, endpointUnavailable: true };
  try {
    const init: RequestInit = { method, credentials: "include" };
    if (body !== undefined) {
      init.headers = { "Content-Type": "application/json" };
      init.body = JSON.stringify(body);
    }
    const response = await fetch("/api/progress/sync", init);
    if (response.status === 404 || response.status === 405) {
      return { ok: false, status: response.status, endpointUnavailable: true };
    }
    const contentType = response.headers.get("Content-Type") ?? "";
    // Static-only deploys: SPA catch-all serves 200 text/html for /api/* —
    // treat as "no backend" (same heuristic as the auth adapter).
    if (response.ok && !contentType.includes("application/json")) {
      return { ok: false, endpointUnavailable: true };
    }
    if (!response.ok) return { ok: false, status: response.status };
    const payload = (await response.json().catch(() => null)) as
      | { ok?: boolean; data?: ServerSyncState }
      | null;
    if (!payload?.ok || !payload.data) return { ok: false };
    return { ok: true, data: payload.data };
  } catch {
    return { ok: false, endpointUnavailable: true };
  }
}

// ---------------------------------------------------------------------------
// Adapter
// ---------------------------------------------------------------------------

export function createD1SyncAdapter(deps: D1SyncDeps): D1CompatibleSyncAdapter {
  // Once the endpoint proves unavailable, stop trying for this adapter instance
  // (a fresh instance is created on the next login).
  let endpointUnavailable = false;
  let inFlight: Promise<void> | null = null;
  // Ids the server is known to hold (confirmed by prior reconciles). Seeds the
  // push selection so steady-state reconciles only push the local delta.
  let serverKnownIds: ReadonlySet<string> = new Set<string>();

  async function reconcileOnce(): Promise<void> {
    if (endpointUnavailable) return;

    const localEvents = await deps.getLocalEvents();
    const localProgress = await deps.getLocalProgress();

    // POST local rows the server doesn't already know (server still dedupes by
    // id via INSERT OR IGNORE). Chunked to respect the server's 200-row cap.
    const allEvents = selectEventsToPush(localEvents, serverKnownIds);
    const eventChunks: SyncXpEvent[][] = [];
    for (let i = 0; i < allEvents.length; i += MAX_EVENTS_PER_REQUEST) {
      eventChunks.push(allEvents.slice(i, i + MAX_EVENTS_PER_REQUEST));
    }
    if (eventChunks.length === 0) eventChunks.push([]);

    // Running sets across chunks: localKnownIds prevents duplicate local adds
    // when the same server event shows up in multiple chunk responses;
    // confirmedServerIds becomes next reconcile's push-exclusion baseline.
    const localKnownIds = new Set(localEvents.map((e) => deriveEventId(e.reason, e.createdAt)));
    const confirmedServerIds = new Set(serverKnownIds);
    const eventsToAdd: LocalXpEvent[] = [];
    let serverProgress: ServerSyncState["progress"] | null = null;

    for (const [index, chunk] of eventChunks.entries()) {
      const result = await syncRequest("POST", {
        xpEvents: chunk,
        progress: index === 0 ? localProgress.slice(0, MAX_EVENTS_PER_REQUEST) : []
      });
      if (!result.ok) {
        if (result.endpointUnavailable) endpointUnavailable = true;
        // Keep ids confirmed by chunks that did land, then degrade silently.
        serverKnownIds = confirmedServerIds;
        return;
      }
      // The server accepted this chunk and returned its current view — fold
      // BOTH into the running sets so no chunk's server events are dropped.
      for (const pushed of chunk) confirmedServerIds.add(pushed.id);
      for (const remote of result.data.xpEvents) {
        confirmedServerIds.add(remote.id);
        if (localKnownIds.has(remote.id)) continue;
        const createdAt = remote.createdAt ? Date.parse(remote.createdAt) : Date.now();
        if (Number.isNaN(createdAt)) continue;
        localKnownIds.add(remote.id);
        eventsToAdd.push({ delta: remote.amount, reason: remote.scenarioId, createdAt });
      }
      serverProgress = result.data.progress;
    }
    serverKnownIds = confirmedServerIds;
    if (!serverProgress) return;

    // Merge response into local state. Completion is server-wins; XP totals are
    // server-authoritative via the merged ledger (unknown server events land in
    // Dexie and the progress store recomputes from the full ledger).
    for (const event of eventsToAdd) {
      await deps.addLocalEvent(event);
    }
    await deps.applyServerProgress(
      serverProgress.map(({ scenarioId, completed, attemptCount, completedAt }) => ({
        scenarioId,
        completed,
        attemptCount,
        completedAt: completedAt ?? null
      }))
    );
  }

  // Serialize overlapping sync triggers (hydrate + addXP can race).
  function runReconcile(): Promise<void> {
    if (!inFlight) {
      inFlight = reconcileOnce()
        .catch((error) => {
          // Degradation contract unchanged (never throws to callers), but keep
          // failures dev-visible instead of swallowing them entirely.
          console.warn("[wireops] d1 sync reconcile failed:", error);
        })
        .finally(() => {
          inFlight = null;
        });
    }
    return inFlight;
  }

  return {
    async pushXPEvent() {
      await runReconcile();
    },
    async pullXPEvents() {
      // Reconcile writes unknown server events straight into Dexie via deps;
      // returning [] keeps the store's legacy fuzzy-key merge from re-adding.
      await runReconcile();
      return [];
    },
    // No server-side canvas storage in Phase 2.2 — canvases stay local-only.
    async pushSavedCanvas() {},
    async pullSavedCanvases() {
      return [];
    },
    async deleteSavedCanvas() {}
  };
}

// ---------------------------------------------------------------------------
// One-time guest XP import (fire-and-forget after first authenticated sync)
// ---------------------------------------------------------------------------

function guestImportFlagKey(username: string) {
  return `${GUEST_IMPORT_FLAG_PREFIX}${username}`;
}

export function hasAttemptedGuestImport(username: string): boolean {
  if (typeof window === "undefined" || !window.localStorage) return true;
  return window.localStorage.getItem(guestImportFlagKey(username)) !== null;
}

function markGuestImportAttempted(username: string) {
  if (typeof window === "undefined" || !window.localStorage) return;
  window.localStorage.setItem(guestImportFlagKey(username), new Date().toISOString());
}

// Imports pre-signup local XP as unverified server events. Must run BEFORE the
// first reconcile push so guest events land with verified = 0 (the later sync
// push is then a no-op for those ids). 409 (already imported) is silently
// treated as success; endpoint-unavailable leaves the flag unset for retry.
export async function importGuestXpOnce(
  username: string,
  getLocalEvents: D1SyncDeps["getLocalEvents"]
): Promise<void> {
  if (typeof fetch === "undefined") return;
  if (!username || hasAttemptedGuestImport(username)) return;

  const localEvents = await getLocalEvents();
  const xpEvents = capGuestImportEvents(selectEventsToPush(localEvents, new Set()));
  if (xpEvents.length === 0) {
    markGuestImportAttempted(username);
    return;
  }

  try {
    const response = await fetch("/api/progress/import-guest", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ xpEvents })
    });
    const contentType = response.headers.get("Content-Type") ?? "";
    if (response.status === 404 || response.status === 405 || (response.ok && !contentType.includes("application/json"))) {
      return; // backend absent — retry on a future login
    }
    if (response.ok || response.status === 409) {
      markGuestImportAttempted(username);
    }
  } catch {
    // network failure — silently retry next time
  }
}
