import {
  checkActionRateLimit,
  clearSessionCookie,
  isAllowedOrigin,
  json,
  rateLimitKeysForEmail,
  requireSession,
  sha256,
  validateDeleteConfirmation,
  type Env
} from "../../_shared/auth";

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MINUTES = 10;

// POST /api/auth/delete-account — GDPR erasure. Requires { confirm: "DELETE" }.
// users row CASCADE-deletes xp_events + progress (migration 0003); sessions and
// login_codes have no FK to users, so they are deleted explicitly.
// A retained audit entry stores only a hash of the email — no PII.
// NOTE: scripts/verify-deletion-purge.mjs mirrors this batch SQL against a
// local D1 database — keep both in sync when changing the statements below.
export async function onRequestPost(context: { request: Request; env: Env }) {
  const { request, env } = context;
  if (!isAllowedOrigin(request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireSession(context);
  if (!auth.ok) return auth.response;

  const rate = await checkActionRateLimit(env, `delete-account:${auth.email}`, RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MINUTES);
  if (!rate.ok) {
    return json({ ok: false, message: rate.message }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as unknown;
  const confirmation = validateDeleteConfirmation(body);
  if (!confirmation.ok) {
    return json({ ok: false, message: confirmation.message }, { status: 400 });
  }

  const emailHash = await sha256(auth.email);
  const now = new Date().toISOString();

  // One transactional batch: erase everything tied to the account, then the
  // user row itself (CASCADE removes xp_events + progress).
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM sessions WHERE email = ?1`).bind(auth.email),
    env.DB.prepare(`DELETE FROM login_codes WHERE email = ?1`).bind(auth.email),
    // GDPR: anonymize prior audit rows that logged this email (code_requested,
    // login_success, data_exported, ...). Event types are kept for ops counts;
    // identity (email + ip_hash) is stripped.
    env.DB.prepare(
      `UPDATE auth_audit_log
       SET email = NULL, ip_hash = NULL, detail = 'redacted:account_deleted'
       WHERE email = ?1`
    ).bind(auth.email),
    // GDPR: purge plaintext-email rate-limit keys (exact-match, known prefixes).
    // The delete-account key inserted for THIS request is included — the request
    // is already authorized, so removing it is safe.
    env.DB.prepare(`DELETE FROM auth_rate_limits WHERE key IN (?1, ?2, ?3, ?4)`)
      .bind(...rateLimitKeysForEmail(auth.email)),
    env.DB.prepare(`DELETE FROM users WHERE email = ?1`).bind(auth.email),
    // Retained anonymized audit entry — email column intentionally NULL.
    env.DB.prepare(
      `INSERT INTO auth_audit_log (event, email, ip_hash, detail, created_at)
       VALUES ('account_deleted', NULL, NULL, ?1, ?2)`
    ).bind(`email_hash:${emailHash}`, now)
  ]);

  return json({ ok: true, data: { deleted: true } }, {
    headers: { "Set-Cookie": clearSessionCookie(request) }
  });
}
