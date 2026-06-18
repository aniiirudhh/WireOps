import {
  checkActionRateLimit,
  isAllowedOrigin,
  json,
  requireSession,
  type Env
} from "../../_shared/auth";
import { createCheckoutSession } from "../../_shared/dodoClient";

const POST_RATE_LIMIT_MAX = 10;
const POST_RATE_LIMIT_WINDOW_MINUTES = 10;

// Billing-specific bindings layered onto the base auth Env. All optional so the
// endpoint can detect an unprovisioned billing backend and degrade gracefully.
interface BillingEnv extends Env {
  DODO_PAYMENTS_API_KEY?: string;
  DODO_PRO_PRODUCT_ID?: string;
  DODO_ENV?: string;
}

// Safe in-app return path the customer lands on after Dodo checkout completes.
function buildReturnUrl(request: Request): string {
  const origin = new URL(request.url).origin;
  return `${origin}/journey?upgraded=1`;
}

// Creates a Dodo Pro checkout session for the authenticated user. Guests and
// unauthenticated callers are rejected by requireSession (they hold no server
// session). When billing env is unset the app treats this as "billing not
// available" via a 503 degrade — never a 500.
export async function onRequestPost(context: { request: Request; env: BillingEnv }) {
  const { request, env } = context;
  if (!isAllowedOrigin(request)) {
    return json({ ok: false, message: "Invalid request origin." }, { status: 403 });
  }

  const session = await requireSession(context);
  if (!session.ok) return session.response;

  const limit = await checkActionRateLimit(
    env,
    `billing-checkout:${session.email}`,
    POST_RATE_LIMIT_MAX,
    POST_RATE_LIMIT_WINDOW_MINUTES
  );
  if (!limit.ok) return json({ ok: false, message: limit.message }, { status: 429 });

  // Feature flag / graceful degradation: billing is off unless BOTH the API key
  // and the Pro product id are configured. Mirror the progress endpoints' degrade
  // shape so the client falls back to "billing unavailable" instead of erroring.
  if (!env.DODO_PAYMENTS_API_KEY || !env.DODO_PRO_PRODUCT_ID) {
    return json(
      { ok: false, success: false, message: "billing_disabled" },
      { status: 503 }
    );
  }

  const result = await createCheckoutSession({
    env,
    params: {
      productId: env.DODO_PRO_PRODUCT_ID,
      email: session.email,
      name: session.email,
      returnUrl: buildReturnUrl(request)
    }
  });

  if (!result.ok) {
    // Never leak the upstream Dodo response body, status, or the API key.
    return json({ ok: false, message: "Unable to start checkout." }, { status: 502 });
  }

  return json({ ok: true, data: { checkout_url: result.checkoutUrl } });
}
