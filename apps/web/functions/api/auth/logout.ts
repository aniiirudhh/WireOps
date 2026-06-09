import { clearSessionCookie, isAllowedOrigin, json, logAuthEvent, readCookie, type Env } from "../../../_shared/auth";

export async function onRequestPost(context: { request: Request; env: Env }) {
  if (!isAllowedOrigin(context.request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const token = readCookie(context.request, "wireops_session");
  if (token) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    const tokenHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    await context.env.DB.prepare(`UPDATE sessions SET revoked_at = ?1 WHERE token_hash = ?2`).bind(new Date().toISOString(), tokenHash).run();
    await logAuthEvent(context.env, context.request, "logout", null);
  }

  return json({ ok: true }, { headers: { "Set-Cookie": clearSessionCookie(context.request) } });
}
