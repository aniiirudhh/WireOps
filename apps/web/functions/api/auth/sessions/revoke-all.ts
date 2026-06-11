import {
  clearSessionCookie,
  isAllowedOrigin,
  json,
  logAuthEvent,
  requireSession,
  revokeUserSessions,
  type Env
} from "../../../../_shared/auth";

// POST /api/auth/sessions/revoke-all — "log out everywhere".
// Default: revokes every session except the current one.
// { includeCurrent: true }: revokes all sessions and clears the cookie.
export async function onRequestPost(context: { request: Request; env: Env }) {
  const { request, env } = context;
  if (!isAllowedOrigin(request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const auth = await requireSession(context);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as { includeCurrent?: unknown } | null;
  const includeCurrent = body?.includeCurrent === true;

  if (includeCurrent) {
    await revokeUserSessions(env, auth.email);
  } else {
    await revokeUserSessions(env, auth.email, auth.tokenHash);
  }
  await logAuthEvent(env, request, "sessions_revoked", auth.email, includeCurrent ? "all" : "all-except-current");

  if (includeCurrent) {
    return json({ ok: true, data: { includeCurrent: true } }, {
      headers: { "Set-Cookie": clearSessionCookie(request) }
    });
  }
  return json({ ok: true, data: { includeCurrent: false } });
}
