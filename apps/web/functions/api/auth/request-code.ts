import { json, normalizeEmail, normalizeRole, randomCode, sendLoginCode, storeLoginCode, upsertUser, type Env } from "../../../_shared/auth";

export async function onRequestPost(context: { request: Request; env: Env }) {
  const body = (await context.request.json().catch(() => null)) as { email?: string; role?: string } | null;
  const email = body?.email ? normalizeEmail(body.email) : "";
  if (!email.includes("@")) {
    return json({ ok: false, message: "Enter a valid email." }, { status: 400 });
  }

  const role = normalizeRole(body?.role);
  const code = randomCode();
  await upsertUser(context.env, email, role);
  await storeLoginCode(context.env, email, role, code);

  const debugDelivery = context.env.AUTH_EMAIL_MODE?.toLowerCase() === "stub" || context.env.AUTH_DEBUG_CODES === "true";
  const delivery = await sendLoginCode(context.env, email, code);
  if (!delivery.ok) {
    if (debugDelivery) {
      return json({ ok: true, data: { code }, message: "Debug code returned." });
    }
    return json({ ok: false, message: delivery.message }, { status: 500 });
  }

  if (debugDelivery) {
    return json({ ok: true, data: { code }, message: "Code sent." });
  }

  return json({ ok: true, message: "Code sent." });
}
