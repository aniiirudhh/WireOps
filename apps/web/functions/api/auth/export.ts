import { isAllowedOrigin, json, listUserSessions, requireSession, logAuthEvent, type Env } from "../../_shared/auth";

interface UserRow {
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
}

async function safeAll<T>(env: Env, sql: string, ...binds: unknown[]): Promise<T[]> {
  try {
    const result = await env.DB.prepare(sql).bind(...binds).all<T>();
    return (result.results ?? []) as T[];
  } catch {
    // Table may not exist on partially-migrated databases — export what we can.
    return [];
  }
}

// GET /api/auth/export — full personal data dump (GDPR portability).
// Sessions are metadata only (truncated ids), never raw tokens.
export async function onRequestGet(context: { request: Request; env: Env }) {
  const { request, env } = context;
  if (!isAllowedOrigin(request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }
  const auth = await requireSession(context);
  if (!auth.ok) return auth.response;

  const user = await env.DB.prepare(
    `SELECT email, role, created_at, updated_at, last_login_at FROM users WHERE email = ?1`
  ).bind(auth.email).first<UserRow>();

  const sessions = await listUserSessions(env, auth.email, auth.tokenHash);
  const xpEvents = await safeAll(
    env,
    `SELECT id, scenario_id, amount, source, verified, created_at FROM xp_events WHERE user_id = ?1 ORDER BY created_at`,
    auth.email
  );
  const progress = await safeAll(
    env,
    `SELECT scenario_id, completed, attempt_count, completed_at, updated_at FROM progress WHERE user_id = ?1`,
    auth.email
  );
  // Audit history for portability — ip_hash deliberately excluded, email implicit.
  const auditEvents = await safeAll(
    env,
    `SELECT event, detail, created_at FROM auth_audit_log WHERE email = ?1 ORDER BY created_at`,
    auth.email
  );

  await logAuthEvent(env, request, "data_exported", auth.email);

  return json(
    {
      ok: true,
      data: {
        exportedAt: new Date().toISOString(),
        user: user ?? { email: auth.email, role: auth.role },
        sessions,
        xpEvents,
        progress,
        auditEvents
      }
    },
    { headers: { "Content-Disposition": 'attachment; filename="wireops-data-export.json"' } }
  );
}
