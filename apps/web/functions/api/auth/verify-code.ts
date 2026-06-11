import { createSession, consumeLoginCode, isAllowedOrigin, json, logAuthEvent, normalizeEmail, setSessionCookie, type Env } from "../../../_shared/auth";

export async function onRequestPost(context: { request: Request; env: Env }) {
  if (!isAllowedOrigin(context.request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const body = (await context.request.json().catch(() => null)) as { email?: string; code?: string } | null;
  const email = body?.email ? normalizeEmail(body.email) : "";
  const code = body?.code?.trim() ?? "";

  if (!email.includes("@") || code.length < 4) {
    return json({ ok: false, message: "Enter email and code." }, { status: 400 });
  }

  const result = await consumeLoginCode(context.env, email, code);
  if (!result.ok) {
    await logAuthEvent(context.env, context.request, "login_failed", email, result.message);
    return json({ ok: false, message: result.message }, { status: 401 });
  }

  await context.env.DB.prepare(`UPDATE users SET last_login_at = ?1 WHERE email = ?2`).bind(new Date().toISOString(), email).run();
  const session = await createSession(context.env, email, result.role, context.request);
  await logAuthEvent(context.env, context.request, "login_success", email);
  return json(
    { ok: true, data: { email, role: result.role } },
    { headers: { "Set-Cookie": setSessionCookie(context.request, session.token) } }
  );
}
