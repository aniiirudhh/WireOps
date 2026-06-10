import {
  checkActionRateLimit,
  isAllowedOrigin,
  json,
  requireSession,
  type Env
} from "../../../_shared/auth";
import { validateGuestImportPayload } from "../../../_shared/progress";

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

  // Atomically claim the one-time flag — a second call (or a concurrent one)
  // matches zero rows and gets a 409.
  const claim = await env.DB.prepare(
    `UPDATE users SET guest_import_done = 1, updated_at = ?1
     WHERE email = ?2 AND guest_import_done = 0`
  ).bind(new Date().toISOString(), session.email).run();

  if ((claim.meta?.changes ?? 0) === 0) {
    return json({ ok: false, message: "Guest XP has already been imported." }, { status: 409 });
  }

  const now = new Date().toISOString();
  for (const event of validated.value.xpEvents) {
    await env.DB.prepare(
      `INSERT OR IGNORE INTO xp_events (id, user_id, scenario_id, amount, source, verified, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5, 0, ?6)`
    ).bind(event.id, session.email, event.scenarioId, event.amount, event.source, now).run();
  }

  return json({ ok: true, data: { imported: validated.value.xpEvents.length } });
}
