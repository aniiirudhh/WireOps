// Pure validation + reconciliation logic for the progress sync endpoints.
// No D1 / runtime dependencies so it is unit-testable with vitest (PRD 2.2).

const MAX_EVENTS_PER_REQUEST = 200;
const MAX_AMOUNT_PER_EVENT = 1000;
const MAX_GUEST_IMPORT_TOTAL_XP = 5000;
const MAX_ID_LENGTH = 128;
const MAX_SCENARIO_ID_LENGTH = 128;
const MAX_SOURCE_LENGTH = 64;
const MAX_TIMESTAMP_LENGTH = 64;
const MAX_FUTURE_SKEW_MS = 5 * 60 * 1000;

interface XpEventInput {
  id: string;
  scenarioId: string;
  amount: number;
  source: string;
  createdAt: string | null;
}

interface ProgressInput {
  scenarioId: string;
  completed: boolean;
  attemptCount: number;
  completedAt: string | null;
}

interface SyncPayload {
  xpEvents: XpEventInput[];
  progress: ProgressInput[];
}

type ValidationResult<T> = { ok: true; value: T } | { ok: false; message: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(obj: Record<string, unknown>, allowed: readonly string[]) {
  return Object.keys(obj).every((key) => allowed.includes(key));
}

function isBoundedString(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maxLength;
}

function validateXpEvent(raw: unknown, index: number): ValidationResult<XpEventInput> {
  if (!isPlainObject(raw)) return { ok: false, message: `xpEvents[${index}] must be an object.` };
  if (!hasOnlyKeys(raw, ["id", "scenarioId", "amount", "source", "createdAt"])) {
    return { ok: false, message: `xpEvents[${index}] contains unknown fields.` };
  }
  if (!isBoundedString(raw["id"], MAX_ID_LENGTH)) {
    return { ok: false, message: `xpEvents[${index}].id must be a non-empty string.` };
  }
  if (!isBoundedString(raw["scenarioId"], MAX_SCENARIO_ID_LENGTH)) {
    return { ok: false, message: `xpEvents[${index}].scenarioId must be a non-empty string.` };
  }
  const amount = raw["amount"];
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount < 0 || amount > MAX_AMOUNT_PER_EVENT) {
    return { ok: false, message: `xpEvents[${index}].amount must be an integer between 0 and ${MAX_AMOUNT_PER_EVENT}.` };
  }
  const source = raw["source"] ?? "validation";
  if (!isBoundedString(source, MAX_SOURCE_LENGTH)) {
    return { ok: false, message: `xpEvents[${index}].source must be a non-empty string.` };
  }
  const createdAt = raw["createdAt"] ?? null;
  if (createdAt !== null) {
    if (!isBoundedString(createdAt, MAX_TIMESTAMP_LENGTH) || Number.isNaN(Date.parse(createdAt))) {
      return { ok: false, message: `xpEvents[${index}].createdAt must be a parseable date string or null.` };
    }
    if (Date.parse(createdAt) > Date.now() + MAX_FUTURE_SKEW_MS) {
      return { ok: false, message: `xpEvents[${index}].createdAt must not be in the future.` };
    }
  }
  return {
    ok: true,
    value: { id: raw["id"], scenarioId: raw["scenarioId"], amount, source, createdAt }
  };
}

function validateProgressRow(raw: unknown, index: number): ValidationResult<ProgressInput> {
  if (!isPlainObject(raw)) return { ok: false, message: `progress[${index}] must be an object.` };
  if (!hasOnlyKeys(raw, ["scenarioId", "completed", "attemptCount", "completedAt"])) {
    return { ok: false, message: `progress[${index}] contains unknown fields.` };
  }
  if (!isBoundedString(raw["scenarioId"], MAX_SCENARIO_ID_LENGTH)) {
    return { ok: false, message: `progress[${index}].scenarioId must be a non-empty string.` };
  }
  if (typeof raw["completed"] !== "boolean") {
    return { ok: false, message: `progress[${index}].completed must be a boolean.` };
  }
  const attemptCount = raw["attemptCount"];
  if (typeof attemptCount !== "number" || !Number.isInteger(attemptCount) || attemptCount < 0 || attemptCount > 100000) {
    return { ok: false, message: `progress[${index}].attemptCount must be a non-negative integer.` };
  }
  const completedAt = raw["completedAt"] ?? null;
  if (
    completedAt !== null &&
    (!isBoundedString(completedAt, MAX_TIMESTAMP_LENGTH) || Number.isNaN(Date.parse(completedAt)))
  ) {
    return { ok: false, message: `progress[${index}].completedAt must be a parseable date string or null.` };
  }
  return {
    ok: true,
    value: {
      scenarioId: raw["scenarioId"],
      completed: raw["completed"],
      attemptCount,
      completedAt
    }
  };
}

// Strict shape validation for POST /api/progress/sync bodies.
function validateSyncPayload(body: unknown): ValidationResult<SyncPayload> {
  if (!isPlainObject(body)) return { ok: false, message: "Body must be a JSON object." };
  if (!hasOnlyKeys(body, ["xpEvents", "progress"])) {
    return { ok: false, message: "Body contains unknown fields." };
  }
  const rawEvents = body["xpEvents"] ?? [];
  const rawProgress = body["progress"] ?? [];
  if (!Array.isArray(rawEvents)) return { ok: false, message: "xpEvents must be an array." };
  if (!Array.isArray(rawProgress)) return { ok: false, message: "progress must be an array." };
  if (rawEvents.length > MAX_EVENTS_PER_REQUEST) {
    return { ok: false, message: `Too many xpEvents (max ${MAX_EVENTS_PER_REQUEST}).` };
  }
  if (rawProgress.length > MAX_EVENTS_PER_REQUEST) {
    return { ok: false, message: `Too many progress rows (max ${MAX_EVENTS_PER_REQUEST}).` };
  }

  const xpEvents: XpEventInput[] = [];
  for (const [index, raw] of rawEvents.entries()) {
    const result = validateXpEvent(raw, index);
    if (!result.ok) return result;
    xpEvents.push(result.value);
  }

  const progress: ProgressInput[] = [];
  for (const [index, raw] of rawProgress.entries()) {
    const result = validateProgressRow(raw, index);
    if (!result.ok) return result;
    progress.push(result.value);
  }

  return { ok: true, value: { xpEvents, progress } };
}

// Guest import: same event shape, but total XP capped (anti-abuse for unverified XP).
function validateGuestImportPayload(body: unknown): ValidationResult<{ xpEvents: XpEventInput[] }> {
  if (!isPlainObject(body)) return { ok: false, message: "Body must be a JSON object." };
  if (!hasOnlyKeys(body, ["xpEvents"])) return { ok: false, message: "Body contains unknown fields." };
  const rawEvents = body["xpEvents"] ?? [];
  if (!Array.isArray(rawEvents)) return { ok: false, message: "xpEvents must be an array." };
  if (rawEvents.length > MAX_EVENTS_PER_REQUEST) {
    return { ok: false, message: `Too many xpEvents (max ${MAX_EVENTS_PER_REQUEST}).` };
  }

  const xpEvents: XpEventInput[] = [];
  let total = 0;
  for (const [index, raw] of rawEvents.entries()) {
    const result = validateXpEvent(raw, index);
    if (!result.ok) return result;
    total += result.value.amount;
    xpEvents.push(result.value);
  }
  if (total > MAX_GUEST_IMPORT_TOTAL_XP) {
    return { ok: false, message: `Guest import exceeds the ${MAX_GUEST_IMPORT_TOTAL_XP} XP cap.` };
  }

  return { ok: true, value: { xpEvents } };
}

interface ServerProgressRow {
  completed: number;
  attempt_count: number;
  completed_at: string | null;
}

// Server-wins-on-completion merge: a completed row never reverts;
// attempt_count is the max of both sides.
function mergeProgressRow(server: ServerProgressRow | null, client: ProgressInput, now: string) {
  const serverCompleted = (server?.completed ?? 0) === 1;
  const completed = serverCompleted || client.completed;
  const completedAt = serverCompleted
    ? server?.completed_at ?? null
    : client.completed
      ? client.completedAt ?? now
      : null;
  return {
    completed: completed ? 1 : 0,
    attempt_count: Math.max(server?.attempt_count ?? 0, client.attemptCount),
    completed_at: completedAt
  };
}

// True when a D1 error indicates migration 0003 has not been applied (missing
// xp_events/progress tables or columns). Callers degrade to 503 so the client
// treats the progress backend as unavailable instead of erroring.
function isMissingSchemaError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /no such table|no such column/i.test(message);
}

export {
  isMissingSchemaError,
  MAX_AMOUNT_PER_EVENT,
  MAX_EVENTS_PER_REQUEST,
  MAX_GUEST_IMPORT_TOTAL_XP,
  mergeProgressRow,
  validateGuestImportPayload,
  validateSyncPayload
};
export type { ProgressInput, ServerProgressRow, SyncPayload, XpEventInput };
