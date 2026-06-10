import { describe, expect, it } from "vitest";
import {
  MAX_EVENTS_PER_REQUEST,
  MAX_GUEST_IMPORT_TOTAL_XP,
  mergeProgressRow,
  validateGuestImportPayload,
  validateSyncPayload
} from "../progress";

const event = (overrides: Record<string, unknown> = {}) => ({
  id: "evt-1",
  scenarioId: "load-balancer-basics",
  amount: 100,
  source: "validation",
  ...overrides
});

const progressRow = (overrides: Record<string, unknown> = {}) => ({
  scenarioId: "load-balancer-basics",
  completed: true,
  attemptCount: 2,
  completedAt: "2026-06-11T00:00:00.000Z",
  ...overrides
});

describe("validateSyncPayload", () => {
  it("accepts a valid payload", () => {
    const result = validateSyncPayload({ xpEvents: [event()], progress: [progressRow()] });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.xpEvents).toHaveLength(1);
      expect(result.value.progress[0].attemptCount).toBe(2);
    }
  });

  it("accepts empty/omitted arrays", () => {
    expect(validateSyncPayload({}).ok).toBe(true);
    expect(validateSyncPayload({ xpEvents: [], progress: [] }).ok).toBe(true);
  });

  it("rejects non-object bodies", () => {
    expect(validateSyncPayload(null).ok).toBe(false);
    expect(validateSyncPayload([]).ok).toBe(false);
    expect(validateSyncPayload("x").ok).toBe(false);
  });

  it("rejects unknown top-level fields", () => {
    const result = validateSyncPayload({ xpEvents: [], progress: [], totals: { xp: 99999 } });
    expect(result.ok).toBe(false);
  });

  it("rejects unknown fields on events and progress rows", () => {
    expect(validateSyncPayload({ xpEvents: [event({ admin: true })], progress: [] }).ok).toBe(false);
    expect(validateSyncPayload({ xpEvents: [], progress: [progressRow({ verified: 1 })] }).ok).toBe(false);
  });

  it("rejects out-of-bounds amounts", () => {
    expect(validateSyncPayload({ xpEvents: [event({ amount: -1 })], progress: [] }).ok).toBe(false);
    expect(validateSyncPayload({ xpEvents: [event({ amount: 1001 })], progress: [] }).ok).toBe(false);
    expect(validateSyncPayload({ xpEvents: [event({ amount: 10.5 })], progress: [] }).ok).toBe(false);
    expect(validateSyncPayload({ xpEvents: [event({ amount: 1000 })], progress: [] }).ok).toBe(true);
  });

  it("rejects more than the per-request event cap", () => {
    const events = Array.from({ length: MAX_EVENTS_PER_REQUEST + 1 }, (_, i) => event({ id: `evt-${i}` }));
    expect(validateSyncPayload({ xpEvents: events, progress: [] }).ok).toBe(false);
  });

  it("rejects malformed progress rows", () => {
    expect(validateSyncPayload({ xpEvents: [], progress: [progressRow({ completed: 1 })] }).ok).toBe(false);
    expect(validateSyncPayload({ xpEvents: [], progress: [progressRow({ attemptCount: -1 })] }).ok).toBe(false);
    expect(validateSyncPayload({ xpEvents: [], progress: [progressRow({ scenarioId: "" })] }).ok).toBe(false);
  });

  it("validates completedAt as a parseable date", () => {
    expect(validateSyncPayload({ xpEvents: [], progress: [progressRow({ completedAt: "not-a-date" })] }).ok).toBe(false);
    expect(validateSyncPayload({ xpEvents: [], progress: [progressRow({ completedAt: "2026-06-11T00:00:00.000Z" })] }).ok).toBe(true);
    expect(validateSyncPayload({ xpEvents: [], progress: [progressRow({ completedAt: null })] }).ok).toBe(true);
  });

  it("accepts optional client createdAt on events when valid", () => {
    const result = validateSyncPayload({
      xpEvents: [event({ createdAt: "2026-06-10T00:00:00.000Z" })],
      progress: []
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.xpEvents[0].createdAt).toBe("2026-06-10T00:00:00.000Z");
  });

  it("defaults event createdAt to null when omitted", () => {
    const result = validateSyncPayload({ xpEvents: [event()], progress: [] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.xpEvents[0].createdAt).toBeNull();
  });

  it("rejects unparseable or far-future event createdAt", () => {
    expect(validateSyncPayload({ xpEvents: [event({ createdAt: "garbage" })], progress: [] }).ok).toBe(false);
    const future = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    expect(validateSyncPayload({ xpEvents: [event({ createdAt: future })], progress: [] }).ok).toBe(false);
    const withinSkew = new Date(Date.now() + 60 * 1000).toISOString();
    expect(validateSyncPayload({ xpEvents: [event({ createdAt: withinSkew })], progress: [] }).ok).toBe(true);
    expect(validateSyncPayload({ xpEvents: [event({ createdAt: "x".repeat(80) })], progress: [] }).ok).toBe(false);
  });

  it("defaults event source to validation", () => {
    const raw = event();
    delete (raw as Record<string, unknown>)["source"];
    const result = validateSyncPayload({ xpEvents: [raw], progress: [] });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.xpEvents[0].source).toBe("validation");
  });
});

describe("validateGuestImportPayload", () => {
  it("accepts events under the total XP cap", () => {
    const result = validateGuestImportPayload({ xpEvents: [event({ amount: 1000 })] });
    expect(result.ok).toBe(true);
  });

  it("rejects payloads whose total exceeds the guest cap", () => {
    const events = Array.from({ length: 6 }, (_, i) => event({ id: `evt-${i}`, amount: 1000 }));
    expect(events.length * 1000).toBeGreaterThan(MAX_GUEST_IMPORT_TOTAL_XP);
    expect(validateGuestImportPayload({ xpEvents: events }).ok).toBe(false);
  });

  it("rejects unknown top-level fields", () => {
    expect(validateGuestImportPayload({ xpEvents: [], verified: 1 }).ok).toBe(false);
  });
});

describe("mergeProgressRow", () => {
  const now = "2026-06-11T12:00:00.000Z";

  it("never reverts a server-completed row", () => {
    const server = { completed: 1, attempt_count: 3, completed_at: "2026-06-01T00:00:00.000Z" };
    const merged = mergeProgressRow(server, progressRow({ completed: false, attemptCount: 1, completedAt: null }), now);
    expect(merged.completed).toBe(1);
    expect(merged.completed_at).toBe("2026-06-01T00:00:00.000Z");
  });

  it("takes the max attempt count from either side", () => {
    const server = { completed: 0, attempt_count: 5, completed_at: null };
    expect(mergeProgressRow(server, progressRow({ attemptCount: 2 }), now).attempt_count).toBe(5);
    expect(mergeProgressRow(server, progressRow({ attemptCount: 9 }), now).attempt_count).toBe(9);
  });

  it("accepts client completion when server is incomplete", () => {
    const server = { completed: 0, attempt_count: 1, completed_at: null };
    const merged = mergeProgressRow(server, progressRow(), now);
    expect(merged.completed).toBe(1);
    expect(merged.completed_at).toBe("2026-06-11T00:00:00.000Z");
  });

  it("stamps now when client claims completion without a timestamp", () => {
    const merged = mergeProgressRow(null, progressRow({ completedAt: null }), now);
    expect(merged.completed).toBe(1);
    expect(merged.completed_at).toBe(now);
  });

  it("handles a missing server row and incomplete client", () => {
    const merged = mergeProgressRow(null, progressRow({ completed: false, completedAt: null }), now);
    expect(merged.completed).toBe(0);
    expect(merged.completed_at).toBeNull();
  });
});
