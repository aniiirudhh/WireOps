import {
  checkRateLimit,
  isAllowedOrigin,
  isDebugDeliveryAllowed,
  json,
  logAuthEvent,
  normalizeEmail,
  normalizeRole,
  randomCode,
  sendLoginCode,
  storeLoginCode,
  upsertUser,
  type Env
} from "../../_shared/auth";

export async function onRequestPost(context: { request: Request; env: Env }) {
  if (!isAllowedOrigin(context.request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const body = (await context.request.json().catch(() => null)) as { email?: string; role?: string } | null;
  const email = body?.email ? normalizeEmail(body.email) : "";
  if (!email.includes("@")) {
    return json({ ok: false, message: "Enter a valid email." }, { status: 400 });
  }

  const rateLimit = await checkRateLimit(context.env, context.request, email);
  if (!rateLimit.ok) {
    await logAuthEvent(context.env, context.request, "code_rate_limited", email);
    return json(
      {
        ok: false,
        message: rateLimit.message,
        data: { retryAfterSeconds: rateLimit.retryAfterSeconds }
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) }
      }
    );
  }

  const role = normalizeRole(body?.role);
  const code = randomCode();
  await upsertUser(context.env, email, role);
  await storeLoginCode(context.env, email, role, code);

  await logAuthEvent(context.env, context.request, "code_requested", email);
  const debugDelivery = isDebugDeliveryAllowed(context.env, context.request);
  const delivery = await sendLoginCode(context.env, email, code, debugDelivery);
  if (!delivery.ok) {
    return json({ ok: false, message: delivery.message }, { status: 500 });
  }

  if (debugDelivery) {
    return json({ ok: true, data: { code }, message: "Code sent." });
  }

  return json({ ok: true, message: "Code sent." });
}
