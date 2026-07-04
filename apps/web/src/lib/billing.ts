// Client-side billing helpers (Task 4.8). These are UX plumbing only — the
// server enforces entitlement and authenticates the checkout session; nothing
// here grants access to pro content.

export type CheckoutResult =
  | { status: "redirect"; checkoutUrl: string }
  | { status: "unauthenticated" }
  | { status: "unavailable" }
  | { status: "error" };

const CHECKOUT_ENDPOINT = "/api/billing/checkout";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Requests a Dodo checkout session from POST /api/billing/checkout.
 * Never throws — every failure mode maps to a discriminated result:
 * - 401 -> "unauthenticated" (prompt sign-in)
 * - 503 -> "unavailable" (billing backend not provisioned)
 * - anything else non-OK, malformed payload, non-https URL, or a network
 *   error -> "error"
 */
export async function requestCheckout(): Promise<CheckoutResult> {
  try {
    const res = await fetch(CHECKOUT_ENDPOINT, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" }
    });
    if (res.status === 401) return { status: "unauthenticated" };
    if (res.status === 503) return { status: "unavailable" };
    if (!res.ok) return { status: "error" };
    const body: unknown = await res.json();
    const data = isRecord(body) ? body.data : undefined;
    const checkoutUrl = isRecord(data) ? data.checkout_url : undefined;
    if (typeof checkoutUrl === "string" && checkoutUrl.startsWith("https://")) {
      return { status: "redirect", checkoutUrl };
    }
    return { status: "error" };
  } catch {
    return { status: "error" };
  }
}

/**
 * Dodo Customer Portal static login URL for the "Manage billing" link.
 * Returns null when the business id is not provisioned so callers hide the
 * link entirely.
 */
export function buildDodoPortalUrl(isProd: boolean, businessId: string): string | null {
  const trimmed = businessId.trim();
  if (!trimmed) return null;
  const base = isProd
    ? "https://customer.dodopayments.com/login/"
    : "https://test.customer.dodopayments.com/login/";
  return `${base}${encodeURIComponent(trimmed)}`;
}
