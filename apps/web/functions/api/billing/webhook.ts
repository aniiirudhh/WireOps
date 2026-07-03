// Dodo Payments webhook handler (Task 4.4). Server-to-server endpoint: there is
// NO user session here. The request is authenticated solely by the
// Standard-Webhooks HMAC signature (see _shared/dodoWebhook.ts).
//
// Flow:
//   1. Read the RAW body (signature is over the exact bytes — never re-serialize).
//   2. Verify the signature; missing secret -> 503 (billing disabled), bad
//      signature -> generic 400.
//   3. Idempotency: INSERT OR IGNORE the webhook_id; a replay (0 rows changed) is
//      acknowledged without re-applying.
//   4. Resolve the user by the event's customer email; unknown customer -> no-op 200.
//   5. Merge into the entitlement state machine and UPSERT.
//   6. Missing billing schema (migration 0005) -> 503, never 500.

import { isMissingSchemaError } from "../../_shared/progress";
import { json, normalizeEmail } from "../../_shared/auth";
import type { BillingEnv } from "../../_shared/billingEnv";
import { verifyDodoWebhook } from "../../_shared/dodoWebhook";
import { mergeEntitlementFromEvent, type EntitlementRow } from "../../_shared/entitlements";
import {
  changesFromRunResult,
  isFreshWebhook,
  resolveCustomerEmail,
  resolveProductId,
  resolveSubscriptionId,
  toEntitlementUpsertParams,
} from "../../_shared/billingWebhookCore";

interface UserRow {
  email: string;
}

interface EntitlementDbRow {
  user_id: string;
  product: string;
  tier: string;
  status: EntitlementRow["status"];
  subscription_id: string | null;
  current_period_end: number | null;
  grace_until: number | null;
  source: string;
  created_at: number;
  updated_at: number;
}

// 503 "billing disabled" — used both when the secret is unset and when the
// billing schema is missing, so the provider retries instead of treating the
// event as permanently rejected.
function billingDisabled() {
  return json({ error: "billing_disabled" }, { status: 503 });
}

export async function onRequestPost(context: { request: Request; env: BillingEnv }) {
  const { request, env } = context;

  // Graceful degrade: without a configured secret we cannot trust any payload.
  // Respond 503 (not 500) so the endpoint reads as "billing not provisioned".
  if (!env.DODO_WEBHOOK_SECRET) {
    return billingDisabled();
  }

  // RAW body — required for signature verification. Do NOT JSON.parse before verifying.
  const rawBody = await request.text();

  const verification = await verifyDodoWebhook({
    secret: env.DODO_WEBHOOK_SECRET,
    headers: request.headers,
    rawBody,
    now: Date.now(),
  });
  if (!verification.ok) {
    // Generic 400 — never echo the reason in a way that aids signature forgery.
    return json({ error: "invalid_webhook" }, { status: 400 });
  }

  const { event } = verification;
  const webhookId = request.headers.get("webhook-id");
  if (!webhookId) {
    // verifyDodoWebhook already requires this header, so this is defensive only.
    return json({ error: "invalid_webhook" }, { status: 400 });
  }

  try {
    // Step 3 — Idempotency/replay dedupe. INSERT OR IGNORE first and gate the
    // apply on the affected-row count, so a replayed webhook_id can never
    // double-apply the entitlement.
    const dedupe = await env.DB.prepare(
      `INSERT OR IGNORE INTO billing_webhook_events (webhook_id, event_type, subscription_id, received_at)
       VALUES (?1, ?2, ?3, ?4)`
    )
      .bind(webhookId, event.type, resolveSubscriptionId(event), Date.now())
      .run();

    if (!isFreshWebhook(changesFromRunResult(dedupe))) {
      // Already processed — acknowledge without re-applying.
      return json({ received: true, deduped: true });
    }

    // Step 4 — Resolve the user by the event's customer email. An unknown
    // customer must not error: ack 200 and stop (the dedupe row stays, so the
    // provider does not retry a forever-unknown customer).
    const customerEmail = resolveCustomerEmail(event);
    if (!customerEmail) {
      return json({ received: true });
    }
    const normalizedEmail = normalizeEmail(customerEmail);
    const user = await env.DB.prepare(`SELECT email FROM users WHERE email = ?1`)
      .bind(normalizedEmail)
      .first<UserRow>();
    if (!user) {
      // No-op for an unknown customer: acknowledged (200) so the provider does
      // not retry, but nothing is applied.
      return json({ received: true });
    }
    const userId = user.email;

    // Step 5 — Load existing entitlement for (user_id, product) and run the state machine.
    const product = resolveProductId(event);
    if (!product) {
      // No product on the event: acknowledge without applying. Upserting an
      // empty-string product would create a row invisible to the entitlement
      // read (which keys on DODO_PRO_PRODUCT_ID).
      return json({ received: true });
    }
    const prevRow = await env.DB.prepare(
      `SELECT user_id, product, tier, status, subscription_id, current_period_end,
              grace_until, source, created_at, updated_at
       FROM entitlements WHERE user_id = ?1 AND product = ?2`
    )
      .bind(userId, product)
      .first<EntitlementDbRow>();

    const merged = mergeEntitlementFromEvent(prevRow ?? null, event, Date.now());
    if (!merged) {
      // Unknown / no-op event with no row to create.
      return json({ received: true });
    }

    // The state machine leaves user_id "" on creation — set the resolved email.
    const rowToUpsert: EntitlementRow = { ...merged, user_id: userId };

    await env.DB.prepare(
      `INSERT INTO entitlements
         (user_id, product, tier, status, subscription_id, current_period_end,
          grace_until, source, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
       ON CONFLICT(user_id, product) DO UPDATE SET
         tier = excluded.tier,
         status = excluded.status,
         subscription_id = excluded.subscription_id,
         current_period_end = excluded.current_period_end,
         grace_until = excluded.grace_until,
         source = excluded.source,
         updated_at = excluded.updated_at`
    )
      .bind(...toEntitlementUpsertParams(rowToUpsert))
      .run();

    return json({ received: true });
  } catch (error) {
    if (isMissingSchemaError(error)) {
      // Migration 0005 not applied — degrade to "billing disabled" rather than 500.
      return billingDisabled();
    }
    throw error;
  }
}
