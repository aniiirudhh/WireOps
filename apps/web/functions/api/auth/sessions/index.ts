import { json, listUserSessions, requireSession, type Env } from "../../../../_shared/auth";

// GET /api/auth/sessions — active sessions for the signed-in user.
// Session ids are truncated token hashes; raw tokens are never returned.
export async function onRequestGet(context: { request: Request; env: Env }) {
  const auth = await requireSession(context);
  if (!auth.ok) return auth.response;

  const sessions = await listUserSessions(context.env, auth.email, auth.tokenHash);
  return json({ ok: true, data: { sessions } });
}
