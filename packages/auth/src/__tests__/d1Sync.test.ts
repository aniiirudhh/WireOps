import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  capGuestImportEvents,
  createD1SyncAdapter,
  deriveEventId,
  importGuestXpOnce,
  selectEventsToAdd,
  selectEventsToPush,
  toSyncEvent,
  type D1SyncDeps,
  type LocalXpEvent,
  type ServerSyncState,
  type SyncXpEvent
} from "../d1Sync";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

function serverState(overrides: Partial<ServerSyncState> = {}): ServerSyncState {
  return {
    xpEvents: [],
    progress: [],
    totals: { xp: 0, verifiedXp: 0 },
    ...overrides
  };
}

const localEvent = (delta: number, reason: string, createdAt: number): LocalXpEvent => ({
  delta,
  reason,
  createdAt
});

describe("d1Sync pure reconcile helpers", () => {
  it("derives deterministic, server-safe event ids", () => {
    const id = deriveEventId("basic-deployment", 1717000000000);
    expect(id).toBe("basic-deployment:1717000000000");
    expect(deriveEventId("basic-deployment", 1717000000000)).toBe(id);
    expect(id.length).toBeLessThanOrEqual(128);
    // unsafe characters collapsed, long reasons truncated
    expect(deriveEventId("weird reason: with spaces!", 1)).toBe("weird_reason_with_spaces_:1");
    expect(deriveEventId("x".repeat(500), 1).length).toBeLessThanOrEqual(128);
    expect(deriveEventId("", 5)).toBe("unknown:5");
  });

  it("converts local rows to the server wire shape with clamped amounts", () => {
    const event = toSyncEvent(localEvent(120, "basic-deployment", 1717000000000));
    expect(event).toEqual({
      id: "basic-deployment:1717000000000",
      scenarioId: "basic-deployment",
      amount: 120,
      source: "validation",
      createdAt: new Date(1717000000000).toISOString()
    });
    expect(toSyncEvent(localEvent(5000, "x", 1)).amount).toBe(1000);
    expect(toSyncEvent(localEvent(-5, "x", 1)).amount).toBe(0);
  });

  it("pushes only events unknown to the server, deduped by id", () => {
    const locals = [
      localEvent(100, "a", 1),
      localEvent(100, "a", 1), // duplicate row → same id, pushed once
      localEvent(50, "b", 2)
    ];
    const toPush = selectEventsToPush(locals, new Set(["a:1"]));
    expect(toPush.map((e) => e.id)).toEqual(["b:2"]);
    // idempotent: pushing again against the now-known ids yields nothing
    expect(selectEventsToPush(locals, new Set(["a:1", "b:2"]))).toEqual([]);
  });

  it("adds only server events unknown locally (round-trip idempotent)", () => {
    const locals = [localEvent(100, "a", 1)];
    const server: SyncXpEvent[] = [
      { id: "a:1", scenarioId: "a", amount: 100, source: "validation", createdAt: new Date(1).toISOString() },
      { id: "c:3", scenarioId: "c", amount: 75, source: "validation", createdAt: new Date(3).toISOString() }
    ];
    const toAdd = selectEventsToAdd(server, locals);
    expect(toAdd).toEqual([{ delta: 75, reason: "c", createdAt: 3 }]);
    // after adding, a second pass adds nothing
    expect(selectEventsToAdd(server, [...locals, ...toAdd])).toEqual([]);
  });

  it("caps guest import batches at the server XP total limit", () => {
    const events = Array.from({ length: 10 }, (_, i) =>
      toSyncEvent(localEvent(1000, `s${i}`, i))
    );
    const capped = capGuestImportEvents(events);
    expect(capped).toHaveLength(5); // 5 * 1000 = 5000 cap
  });
});

describe("createD1SyncAdapter", () => {
  let deps: D1SyncDeps;
  let added: LocalXpEvent[];
  let appliedProgress: unknown[];

  beforeEach(() => {
    added = [];
    appliedProgress = [];
    deps = {
      getLocalEvents: vi.fn(async () => [localEvent(120, "basic-deployment", 1000)]),
      addLocalEvent: vi.fn(async (event: LocalXpEvent) => {
        added.push(event);
      }),
      getLocalProgress: vi.fn(async () => [
        { scenarioId: "basic-deployment", completed: true, attemptCount: 1, completedAt: null }
      ]),
      applyServerProgress: vi.fn((rows) => {
        appliedProgress.push(rows);
      })
    };
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("POSTs local events + progress with credentials and merges the response", async () => {
    const remoteEvent: SyncXpEvent & { verified: boolean } = {
      id: "other-scenario:2000",
      scenarioId: "other-scenario",
      amount: 80,
      source: "validation",
      verified: true,
      createdAt: new Date(2000).toISOString()
    };
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        ok: true,
        data: serverState({
          xpEvents: [remoteEvent],
          progress: [{ scenarioId: "other-scenario", completed: true, attemptCount: 2, completedAt: null }],
          totals: { xp: 200, verifiedXp: 200 }
        })
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const adapter = createD1SyncAdapter(deps);
    await adapter.pushXPEvent("user@example.com", 120, "basic-deployment");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/progress/sync");
    expect(init.method).toBe("POST");
    expect(init.credentials).toBe("include");
    const body = JSON.parse(String(init.body)) as { xpEvents: SyncXpEvent[]; progress: unknown[] };
    expect(body.xpEvents).toEqual([
      {
        id: "basic-deployment:1000",
        scenarioId: "basic-deployment",
        amount: 120,
        source: "validation",
        createdAt: new Date(1000).toISOString()
      }
    ]);
    expect(body.progress).toHaveLength(1);

    // unknown server event written back to local storage; known one skipped
    expect(added).toEqual([{ delta: 80, reason: "other-scenario", createdAt: 2000 }]);
    expect(appliedProgress).toHaveLength(1);
  });

  it("pullXPEvents reconciles and returns [] (store must not re-merge)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ ok: true, data: serverState() })));
    const adapter = createD1SyncAdapter(deps);
    await expect(adapter.pullXPEvents("user@example.com")).resolves.toEqual([]);
  });

  it("degrades silently on 404 and stops calling the endpoint", async () => {
    const fetchMock = vi.fn(async () => new Response("not found", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    const adapter = createD1SyncAdapter(deps);

    await expect(adapter.pushXPEvent("u", 10, "x")).resolves.toBeUndefined();
    await adapter.pushXPEvent("u", 10, "x");

    expect(fetchMock).toHaveBeenCalledTimes(1); // unavailable → no retry storm
    expect(added).toEqual([]);
    expect(appliedProgress).toEqual([]);
  });

  it("degrades silently on network failure and non-JSON 2xx (static deploy)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new TypeError("network down");
    }));
    await expect(createD1SyncAdapter(deps).pushXPEvent("u", 10, "x")).resolves.toBeUndefined();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("<html></html>", { status: 200, headers: { "Content-Type": "text/html" } }))
    );
    const adapter = createD1SyncAdapter(deps);
    await expect(adapter.pullXPEvents("u")).resolves.toEqual([]);
    expect(added).toEqual([]);
  });

  it("merges server events from EVERY chunk without duplicate local adds (>200 events)", async () => {
    // 250 local events → 2 chunks (200 + 50).
    const locals = Array.from({ length: 250 }, (_, i) => localEvent(10, `local-${i}`, i + 1));
    deps.getLocalEvents = vi.fn(async () => locals);

    const remote = (n: number): SyncXpEvent & { verified: boolean } => ({
      id: `remote-${n}:${9000 + n}`,
      scenarioId: `remote-${n}`,
      amount: 5,
      source: "validation",
      verified: true,
      createdAt: new Date(9000 + n).toISOString()
    });
    // Chunk 1 response carries remote-1 + remote-2; chunk 2 (the final one)
    // repeats remote-2 and adds remote-3. All three must land locally, once.
    const responses = [
      jsonResponse({ ok: true, data: serverState({ xpEvents: [remote(1), remote(2)] }) }),
      jsonResponse({ ok: true, data: serverState({ xpEvents: [remote(2), remote(3)] }) })
    ];
    const fetchMock = vi.fn(async () => responses.shift()!);
    vi.stubGlobal("fetch", fetchMock);

    const adapter = createD1SyncAdapter(deps);
    await adapter.pushXPEvent("u", 0, "x");

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const bodies = fetchMock.mock.calls.map(
      (call) => JSON.parse(String((call as unknown as [string, RequestInit])[1].body)) as { xpEvents: SyncXpEvent[] }
    );
    expect(bodies[0]!.xpEvents).toHaveLength(200);
    expect(bodies[1]!.xpEvents).toHaveLength(50);

    // every chunk's server events merged, each exactly once
    expect(added.map((e) => e.reason).sort()).toEqual(["remote-1", "remote-2", "remote-3"]);
    expect(new Set(added.map((e) => deriveEventId(e.reason, e.createdAt))).size).toBe(added.length);
  });

  it("seeds later reconciles with server-known ids — steady state pushes only the delta", async () => {
    const locals = [localEvent(100, "a", 1), localEvent(50, "b", 2)];
    deps.getLocalEvents = vi.fn(async () => locals);
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, data: serverState() }));
    vi.stubGlobal("fetch", fetchMock);

    const adapter = createD1SyncAdapter(deps);
    await adapter.pushXPEvent("u", 0, "x");
    // new local event between reconciles
    deps.getLocalEvents = vi.fn(async () => [...locals, localEvent(25, "c", 3)]);
    await adapter.pushXPEvent("u", 0, "x");

    const bodies = fetchMock.mock.calls.map(
      (call) => JSON.parse(String((call as unknown as [string, RequestInit])[1].body)) as { xpEvents: SyncXpEvent[] }
    );
    expect(bodies[0]!.xpEvents.map((e) => e.id)).toEqual(["a:1", "b:2"]);
    expect(bodies[1]!.xpEvents.map((e) => e.id)).toEqual(["c:3"]); // delta only
  });

  it("never recomputes or pushes XP outside the existing ledger rows", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ ok: true, data: serverState() })));
    const adapter = createD1SyncAdapter(deps);
    // delta/reason args are ignored — only Dexie ledger rows are pushed
    await adapter.pushXPEvent("u", 999999, "fabricated");
    expect(deps.getLocalEvents).toHaveBeenCalled();
  });
});

describe("importGuestXpOnce", () => {
  const username = "user@example.com";
  const getLocalEvents = async () => [localEvent(120, "basic-deployment", 1000)];

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("POSTs local events once and burns the local flag on success", async () => {
    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, data: { imported: 1 } }));
    vi.stubGlobal("fetch", fetchMock);

    await importGuestXpOnce(username, getLocalEvents);
    await importGuestXpOnce(username, getLocalEvents);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/progress/import-guest");
    expect(init.credentials).toBe("include");
  });

  it("treats 409 (already imported) as silent success", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ ok: false, message: "Guest XP has already been imported." }, 409)
    );
    vi.stubGlobal("fetch", fetchMock);

    await importGuestXpOnce(username, getLocalEvents);
    await importGuestXpOnce(username, getLocalEvents);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not burn the flag when the endpoint is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("not found", { status: 404 })));
    await importGuestXpOnce(username, getLocalEvents);

    const fetchMock = vi.fn(async () => jsonResponse({ ok: true, data: { imported: 1 } }));
    vi.stubGlobal("fetch", fetchMock);
    await importGuestXpOnce(username, getLocalEvents);
    expect(fetchMock).toHaveBeenCalledTimes(1); // retried on the next login
  });

  it("skips the network entirely when there is nothing to import", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await importGuestXpOnce(username, async () => []);
    expect(fetchMock).not.toHaveBeenCalled();
    // empty import burns the flag — nothing will ever need importing
    await importGuestXpOnce(username, getLocalEvents);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
