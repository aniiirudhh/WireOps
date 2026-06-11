import {
  checkActionRateLimit,
  isAllowedOrigin,
  json,
  requireSession,
  type Env
} from "../../_shared/auth";
import {
  isMissingSchemaError,
  mergeProgressRow,
  validateSyncPayload,
  type ServerProgressRow,
  type SyncPayload
} from "../../_shared/progress";

const POST_RATE_LIMIT_MAX = 30;
const POST_RATE_LIMIT_WINDOW_MINUTES = 10;

interface XpEventRow {
  id: string;
  scenario_id: string;
  amount: number;
  source: string;
  verified: number;
  created_at: string;
}

interface ProgressRow extends ServerProgressRow {
  scenario_id: string;
  updated_at: string;
}

// Server state snapshot — totals are always computed server-side by SUM over the
// ledger (anti-tamper: client-claimed totals are never echoed back).
async function fetchServerState(env: Env, email: string) {
  const [events, progress, totals] = await Promise.all([
    env.DB.prepare(
      `SELECT id, scenario_id, amount, source, verified, created_at
       FROM xp_events WHERE user_id = ?1 ORDER BY created_at ASC`
    ).bind(email).all<XpEventRow>(),
    env.DB.prepare(
      `SELECT scenario_id, completed, attempt_count, completed_at, updated_at
       FROM progress WHERE user_id = ?1`
    ).bind(email).all<ProgressRow>(),
    env.DB.prepare(
      `SELECT
         COALESCE(SUM(amount), 0) AS xp,
         COALESCE(SUM(CASE WHEN verified = 1 THEN amount ELSE 0 END), 0) AS verified_xp
       FROM xp_events WHERE user_id = ?1`
    ).bind(email).first<{ xp: number; verified_xp: number }>()
  ]);

  return {
    xpEvents: (events.results ?? []).map((row) => ({
      id: row.id,
      scenarioId: row.scenario_id,
      amount: row.amount,
      source: row.source,
      verified: row.verified === 1,
      createdAt: row.created_at
    })),
    progress: (progress.results ?? []).map((row) => ({
      scenarioId: row.scenario_id,
      completed: row.completed === 1,
      attemptCount: row.attempt_count,
      completedAt: row.completed_at,
      updatedAt: row.updated_at
    })),
    totals: { xp: totals?.xp ?? 0, verifiedXp: totals?.verified_xp ?? 0 }
  };
}

async function applySync(env: Env, email: string, payload: SyncPayload) {
  const now = new Date().toISOString();

  // Append-only ledger with id dedupe — replayed events are silently ignored.
  for (const event of payload.xpEvents) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO xp_events (id, user_id, scenario_id, amount, source, verified, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6)`
    ).bind(event.id, email, event.scenarioId, event.amount, event.source, event.createdAt ?? now).run();
  }

  // Server-wins-on-completion upsert (merge semantics in _shared/progress.ts).
  for (const row of payload.progress) {
    const server = await env.DB.prepare(
      `SELECT completed, attempt_count, completed_at
       FROM progress WHERE user_id = ?1 AND scenario_id = ?2`
    ).bind(email, row.scenarioId).first<ServerProgressRow>();
    const merged = mergeProgressRow(server ?? null, row, now);
    await env.DB.prepare(
      `INSERT INTO progress (user_id, scenario_id, completed, attempt_count, completed_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6)
       ON CONFLICT(user_id, scenario_id) DO UPDATE SET
         completed = excluded.completed,
         attempt_count = excluded.attempt_count,
         completed_at = excluded.completed_at,
         updated_at = excluded.updated_at`
    ).bind(email, row.scenarioId, merged.completed, merged.attempt_count, merged.completed_at, now).run();
  }
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  if (!isAllowedOrigin(context.request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }
  const session = await requireSession(context);
  if (!session.ok) return session.response;
  return json({ ok: true, data: await fetchServerState(context.env, session.email) });
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { request, env } = context;
  if (!isAllowedOrigin(request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const session = await requireSession(context);
  if (!session.ok) return session.response;

  const limit = await checkActionRateLimit(
    env,
    `progress:${session.email}`,
    POST_RATE_LIMIT_MAX,
    POST_RATE_LIMIT_WINDOW_MINUTES
  );
  if (!limit.ok) return json({ ok: false, message: limit.message }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, message: "Invalid JSON body." }, { status: 400 });
  }

  const validated = validateSyncPayload(body);
  if (!validated.ok) return json({ ok: false, message: validated.message }, { status: 400 });

  try {
    await applySync(env, session.email, validated.value);
    // Respond with fresh server state so the client reconciles in one round trip.
    return json({ ok: true, data: await fetchServerState(env, session.email) });
  } catch (error) {
    if (isMissingSchemaError(error)) {
      // Migration 0003 not applied — degrade like an unavailable endpoint so the
      // client silently falls back to local-only mode instead of surfacing a 500.
      return json({ ok: false, success: false, message: "progress backend not provisioned" }, { status: 503 });
    }
    throw error;
  }
}

export { fetchServerState };
