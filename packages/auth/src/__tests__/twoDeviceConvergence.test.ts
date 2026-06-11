import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createD1SyncAdapter,
  deriveEventId,
  type D1SyncDeps,
  type LocalXpEvent,
  type SyncProgressRow,
  type SyncXpEvent
} from "../d1Sync";

// Phase 2 exit gate (PRD §8): "Same account on two devices shows identical
// progress within one sync cycle." Two independent createD1SyncAdapter
// instances (device A / device B) with separate local stores share one
// in-memory fake server that implements the real /api/progress/sync
// semantics from apps/web/functions/api/progress/sync.ts:
//   - xp_events: INSERT OR IGNORE by id (append-only ledger, replay-safe)
//   - progress: server-wins-on-completion merge (mergeProgressRow)
//   - response: full server state (events + progress + SUM totals)

interface ServerProgress {
  completed: boolean;
  attemptCount: number;
  completedAt: string | null;
}

function createFakeSyncServer() {
  const eventsById = new Map<string, SyncXpEvent>();
  const progress = new Map<string, ServerProgress>();

  const stateResponse = () => {
    const xpEvents = [...eventsById.values()].map((e) => ({ ...e, verified: true }));
    const rows: SyncProgressRow[] = [...progress.entries()].map(([scenarioId, p]) => ({
      scenarioId,
      completed: p.completed,
      attemptCount: p.attemptCount,
      completedAt: p.completedAt
    }));
    const xp = xpEvents.reduce((sum, e) => sum + e.amount, 0);
    return {
      ok: true,
      data: { xpEvents, progress: rows, totals: { xp, verifiedXp: xp } }
    };
  };

  const fetchImpl = async (_url: string, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      xpEvents?: SyncXpEvent[];
      progress?: SyncProgressRow[];
    };
    // INSERT OR IGNORE by id
    for (const event of body.xpEvents ?? []) {
      if (!eventsById.has(event.id)) eventsById.set(event.id, event);
    }
    // server-wins completion, max attempt count
    for (const row of body.progress ?? []) {
      const server = progress.get(row.scenarioId) ?? null;
      const completed = (server?.completed ?? false) || row.completed;
      progress.set(row.scenarioId, {
        completed,
        attemptCount: Math.max(server?.attemptCount ?? 0, row.attemptCount),
        completedAt: server?.completed
          ? server.completedAt
          : completed
            ? row.completedAt ?? new Date().toISOString()
            : null
      });
    }
    return new Response(JSON.stringify(stateResponse()), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  };

  return { fetchImpl };
}

interface Device {
  adapter: ReturnType<typeof createD1SyncAdapter>;
  events: LocalXpEvent[];
  progress: Map<string, SyncProgressRow>;
  sync(): Promise<void>;
}

function createDevice(): Device {
  const events: LocalXpEvent[] = [];
  const progress = new Map<string, SyncProgressRow>();
  const deps: D1SyncDeps = {
    getLocalEvents: async () => [...events],
    addLocalEvent: async (event) => {
      events.push(event);
    },
    getLocalProgress: async () => [...progress.values()],
    applyServerProgress: (rows) => {
      for (const row of rows) progress.set(row.scenarioId, row);
    }
  };
  const adapter = createD1SyncAdapter(deps);
  return {
    adapter,
    events,
    progress,
    // One sync cycle = one reconcile round trip.
    sync: () => adapter.pushXPEvent("user@example.com", 0, "sync")
  };
}

const completedRow = (scenarioId: string, completedAt: number): SyncProgressRow => ({
  scenarioId,
  completed: true,
  attemptCount: 1,
  completedAt: new Date(completedAt).toISOString()
});

describe("two-device convergence (Phase 2 exit gate)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("both devices hold identical events and completions within one sync cycle each", async () => {
    const server = createFakeSyncServer();
    vi.stubGlobal("fetch", vi.fn(server.fetchImpl));

    const deviceA = createDevice();
    const deviceB = createDevice();

    // Device A earns e1, e2 and completes s1.
    deviceA.events.push({ delta: 100, reason: "e1", createdAt: 1000 });
    deviceA.events.push({ delta: 50, reason: "e2", createdAt: 2000 });
    deviceA.progress.set("s1", completedRow("s1", 2000));

    // Device B earns e3 and completes s2.
    deviceB.events.push({ delta: 75, reason: "e3", createdAt: 3000 });
    deviceB.progress.set("s2", completedRow("s2", 3000));

    // A syncs (pushes e1,e2,s1), B syncs (pushes e3,s2 + pulls A's state),
    // A syncs again (pulls B's state). One cycle per device after both pushed.
    await deviceA.sync();
    await deviceB.sync();
    await deviceA.sync();

    const idsOf = (events: LocalXpEvent[]) =>
      events.map((e) => deriveEventId(e.reason, e.createdAt)).sort();
    const expectedIds = ["e1:1000", "e2:2000", "e3:3000"];

    // Both local stores contain {e1, e2, e3} exactly once.
    expect(idsOf(deviceA.events)).toEqual(expectedIds);
    expect(idsOf(deviceB.events)).toEqual(expectedIds);
    expect(new Set(idsOf(deviceA.events)).size).toBe(deviceA.events.length);
    expect(new Set(idsOf(deviceB.events)).size).toBe(deviceB.events.length);

    // Both completion sets converged to {s1, s2}.
    const completedOn = (device: Device) =>
      [...device.progress.values()].filter((r) => r.completed).map((r) => r.scenarioId).sort();
    expect(completedOn(deviceA)).toEqual(["s1", "s2"]);
    expect(completedOn(deviceB)).toEqual(["s1", "s2"]);

    // Identical XP totals derivable from identical ledgers.
    const total = (events: LocalXpEvent[]) => events.reduce((sum, e) => sum + e.delta, 0);
    expect(total(deviceA.events)).toBe(225);
    expect(total(deviceB.events)).toBe(225);
  });

  it("a fourth sync cycle is a no-op (idempotent steady state)", async () => {
    const server = createFakeSyncServer();
    const fetchMock = vi.fn(server.fetchImpl);
    vi.stubGlobal("fetch", fetchMock);

    const deviceA = createDevice();
    const deviceB = createDevice();
    deviceA.events.push({ delta: 100, reason: "e1", createdAt: 1000 });
    deviceB.events.push({ delta: 75, reason: "e3", createdAt: 3000 });

    await deviceA.sync();
    await deviceB.sync();
    await deviceA.sync();
    const sizeA = deviceA.events.length;
    const sizeB = deviceB.events.length;

    await deviceB.sync();
    await deviceA.sync();

    expect(deviceA.events.length).toBe(sizeA);
    expect(deviceB.events.length).toBe(sizeB);
  });
});
