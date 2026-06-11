import {
  checkActionRateLimit,
  isAllowedOrigin,
  json,
  requireSession,
  type Env
} from "../../_shared/auth";
import { isMissingSchemaError, validateGuestImportPayload } from "../../_shared/progress";

const POST_RATE_LIMIT_MAX = 30;
const POST_RATE_LIMIT_WINDOW_MINUTES = 10;

// One-time import of guest (pre-signup) XP. Events land with verified = 0 so they
// never count toward certificates. Second call returns 409.
export async function onRequestPost(context: { request: Request; env: Env }) {
  const { request, env } = context;
  if (!isAllowedOrigin(request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const session = await requireSession(context);
  if (!session.ok) return session.response;

  const limit = await checkActionRateLimit(
    env,
    `progress-import:${session.email}`,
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

  const validated = validateGuestImportPayload(body);
  if (!validated.ok) return json({ ok: false, message: validated.message }, { status: 400 });

  // All inserts + flag-claim run in ONE transactional D1 batch. Each INSERT is
  // gated in SQL on guest_import_done = 0, so on replay (flag already burned)
  // every INSERT matches zero rows and nothing lands — even with brand-new event
  // ids. The flag-claim UPDATE runs LAST; zero changes there means already
  // imported and we return 409.
  const now = new Date().toISOString();
  const statements = [
    ...validated.value.xpEvents.map((event) =>
      env.DB.prepare(
        `INSERT OR IGNORE INTO xp_events (id, user_id, scenario_id, amount, source, verified, created_at)
         SELECT ?1, ?2, ?3, ?4, ?5, 0, ?6
         WHERE (SELECT guest_import_done FROM users WHERE email = ?2) = 0`
      ).bind(event.id, session.email, event.scenarioId, event.amount, event.source, event.createdAt ?? now)
    ),
    env.DB.prepare(
      `UPDATE users SET guest_import_done = 1, updated_at = ?1
       WHERE email = ?2 AND guest_import_done = 0`
    ).bind(now, session.email)
  ];
  let results;
  try {
    results = await env.DB.batch(statements);
  } catch (error) {
    if (isMissingSchemaError(error)) {
      // Migration 0003 not applied — degrade like an unavailable endpoint so the
      // client silently falls back to local-only mode instead of surfacing a 500.
      return json({ ok: false, success: false, message: "progress backend not provisioned" }, { status: 503 });
    }
    throw error;
  }

  if ((results[results.length - 1]?.meta?.changes ?? 0) === 0) {
    return json({ ok: false, message: "Guest XP has already been imported." }, { status: 409 });
  }

  return json({ ok: true, data: { imported: validated.value.xpEvents.length } });
}
