// Thin, testable Dodo Payments REST client. Pure aside from the injected fetch
// so the handler logic stays trivial and the network shape is unit-tested in
// isolation. The API key is NEVER logged or echoed back to callers.

// Only the env fields this client touches — keeps it decoupled from the auth Env.
interface DodoEnv {
  DODO_PAYMENTS_API_KEY?: string;
  DODO_ENV?: string;
}

type FetchImpl = (input: string, init?: RequestInit) => Promise<Response>;

interface CheckoutParams {
  productId: string;
  email: string;
  name?: string | null;
  returnUrl: string;
}

interface CheckoutArgs {
  env: DodoEnv;
  params: CheckoutParams;
  fetchImpl?: FetchImpl;
}

type CheckoutResult =
  | { ok: true; checkoutUrl: string }
  | { ok: false; status: number; reason: string };

// Test mode is the default — only the explicit "live_mode" flag flips to live.
function dodoBaseUrl(env: DodoEnv): string {
  return env.DODO_ENV === "live_mode"
    ? "https://live.dodopayments.com"
    : "https://test.dodopayments.com";
}

// Build the request body Dodo expects: a single-product cart, the customer, and
// the in-app return URL. Quantity is always 1 (single Pro seat per checkout).
function buildCheckoutBody(params: CheckoutParams) {
  return {
    product_cart: [{ product_id: params.productId, quantity: 1 }],
    customer: { email: params.email, name: params.name ?? params.email },
    return_url: params.returnUrl
  };
}

async function createCheckoutSession({
  env,
  params,
  fetchImpl = fetch
}: CheckoutArgs): Promise<CheckoutResult> {
  const apiKey = env.DODO_PAYMENTS_API_KEY ?? "";
  const url = `${dodoBaseUrl(env)}/checkouts`;

  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: {
        // Bearer key — never logged.
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(buildCheckoutBody(params))
    });
  } catch {
    // Network/transport failure — degrade cleanly, never throw at the caller.
    return { ok: false, status: 0, reason: "network_error" };
  }

  if (!response.ok) {
    return { ok: false, status: response.status, reason: "checkout_failed" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, status: response.status, reason: "invalid_response" };
  }

  const checkoutUrl =
    typeof payload === "object" && payload !== null
      ? (payload as { checkout_url?: unknown }).checkout_url
      : undefined;

  if (typeof checkoutUrl !== "string" || checkoutUrl.length === 0) {
    return { ok: false, status: response.status, reason: "missing_checkout_url" };
  }

  return { ok: true, checkoutUrl };
}

export { dodoBaseUrl, createCheckoutSession };
export type { CheckoutParams, CheckoutResult, DodoEnv, FetchImpl };
