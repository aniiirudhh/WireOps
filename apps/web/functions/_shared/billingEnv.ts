import type { Env } from "./auth";

// Single source of truth for billing-related bindings so the Dodo/cert env
// surface cannot drift across endpoints (checkout, webhook, entitlement, cert).
// All optional: each endpoint detects an unprovisioned billing backend and
// degrades gracefully (503 / free tier) instead of erroring.
export interface BillingEnv extends Env {
  DODO_PAYMENTS_API_KEY?: string;
  DODO_PRO_PRODUCT_ID?: string;
  DODO_WEBHOOK_SECRET?: string;
  DODO_ENV?: string;
}

export interface CertEnv extends Env {
  CERT_SIGNING_SECRET?: string;
}
