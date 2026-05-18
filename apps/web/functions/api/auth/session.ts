import { fetchSession, json, readCookie, type Env } from "../../../_shared/auth";

export async function onRequestGet(context: { request: Request; env: Env }) {
  const token = readCookie(context.request, "wireops_session");
  if (!token) return json({ ok: true, data: null });

  const session = await fetchSession(context.env, token);
  if (!session || session.revoked_at || new Date(session.expires_at).getTime() < Date.now()) {
    return json({ ok: true, data: null });
  }

  return json({ ok: true, data: { email: session.email, role: session.role } });
}
