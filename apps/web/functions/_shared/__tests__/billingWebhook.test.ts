import { describe, expect, it } from "vitest";
import type { DodoWebhookEvent } from "../dodoWebhook";
import type { EntitlementRow } from "../entitlements";
import {
  changesFromRunResult,
  isFreshWebhook,
  resolveCustomerEmail,
  resolveProductId,
  resolveSubscriptionId,
  toEntitlementUpsertParams,
} from "../billingWebhookCore";
import { onRequestPost } from "../../api/billing/webhook";

// ---------------------------------------------------------------------------
// Pure helper tests
// ---------------------------------------------------------------------------

describe("resolveCustomerEmail", () => {
  it("reads a nested customer object", () => {
    const event: DodoWebhookEvent = {
      type: "subscription.active",
      data: { customer: { email: "Player@Example.com", customer_id: "cus_1" } },
    };
    expect(resolveCustomerEmail(event)).toBe("player@example.com");
  });

  it("falls back to flat customer_email", () => {
    const event: DodoWebhookEvent = {
      type: "payment.succeeded",
      data: { customer_email: "  Buyer@Example.com  " },
    };
    expect(resolveCustomerEmail(event)).toBe("buyer@example.com");
  });

  it("falls back to a bare email field", () => {
    const event: DodoWebhookEvent = {
      type: "payment.succeeded",
      data: { email: "raw@example.com" },
    };
    expect(resolveCustomerEmail(event)).toBe("raw@example.com");
  });

  it("returns null when no email is present", () => {
    const event: DodoWebhookEvent = { type: "subscription.active", data: {} };
    expect(resolveCustomerEmail(event)).toBeNull();
  });

  it("returns null for an empty nested email", () => {
    const event: DodoWebhookEvent = {
      type: "subscription.active",
      data: { customer: { email: "   " } },
    };
    expect(resolveCustomerEmail(event)).toBeNull();
  });
});

describe("resolveProductId / resolveSubscriptionId", () => {
  it("extracts product and subscription ids", () => {
    const event: DodoWebhookEvent = {
      type: "subscription.active",
      data: { product_id: "wireops_pro", subscription_id: "sub_42" },
    };
    expect(resolveProductId(event)).toBe("wireops_pro");
    expect(resolveSubscriptionId(event)).toBe("sub_42");
  });

  it("defaults product and subscription to null when absent", () => {
    const event: DodoWebhookEvent = { type: "subscription.active", data: {} };
    // Null product makes the handler no-op instead of upserting an
    // empty-string-keyed entitlement row invisible to the read endpoint.
    expect(resolveProductId(event)).toBeNull();
    expect(resolveSubscriptionId(event)).toBeNull();
  });
});

describe("changesFromRunResult / isFreshWebhook", () => {
  it("reads meta.changes (D1 shape)", () => {
    expect(changesFromRunResult({ meta: { changes: 1 } })).toBe(1);
    expect(changesFromRunResult({ meta: { changes: 0 } })).toBe(0);
  });

  it("reads a top-level changes (shim shape)", () => {
    expect(changesFromRunResult({ changes: 1 })).toBe(1);
  });

  it("defaults to 0 for unknown shapes", () => {
    expect(changesFromRunResult(undefined)).toBe(0);
    expect(changesFromRunResult({})).toBe(0);
  });

  it("treats >=1 change as a fresh (apply) webhook", () => {
    expect(isFreshWebhook(1)).toBe(true);
    expect(isFreshWebhook(0)).toBe(false);
  });
});

describe("toEntitlementUpsertParams", () => {
  it("maps a row to positional params in column order", () => {
    const row: EntitlementRow = {
      user_id: "player@example.com",
      product: "wireops_pro",
      tier: "pro",
      status: "active",
      subscription_id: "sub_1",
      current_period_end: 123,
      grace_until: null,
      source: "dodo",
      created_at: 100,
      updated_at: 200,
    };
    expect(toEntitlementUpsertParams(row)).toEqual([
      "player@example.com",
      "wireops_pro",
      "pro",
      "active",
      "sub_1",
      123,
      null,
      "dodo",
      100,
      200,
    ]);
  });
});

// ---------------------------------------------------------------------------
// Handler branch tests (minimal fake D1)
// ---------------------------------------------------------------------------

const SECRET = "c2VjcmV0LWtleS1mb3ItdGVzdGluZy0xMjM0NTY3ODkw"; // base64 raw key
const WEBHOOK_ID = "msg_test_1";
const USER_EMAIL = "player@example.com";
const PRODUCT = "wireops_pro";

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// Sign a body the same way verifyDodoWebhook expects (Standard Webhooks v1).
async function signedHeaders(rawBody: string, timestampSeconds: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    base64ToBytes(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signedContent = `${WEBHOOK_ID}.${timestampSeconds}.${rawBody}`;
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signedContent));
  const base64Sig = bytesToBase64(new Uint8Array(sig));
  return new Headers({
    "webhook-id": WEBHOOK_ID,
    "webhook-timestamp": String(timestampSeconds),
    "webhook-signature": `v1,${base64Sig}`,
    "content-type": "application/json",
  });
}

interface FakeDbOptions {
  userExists?: boolean;
  dedupeChanges?: number; // changes the INSERT OR IGNORE reports (1 = fresh, 0 = replay)
  existingEntitlement?: EntitlementDbRowLike | null;
  throwMissingSchema?: boolean;
}

interface EntitlementDbRowLike {
  user_id: string;
  product: string;
  tier: string;
  status: string;
  subscription_id: string | null;
  current_period_end: number | null;
  grace_until: number | null;
  source: string;
  created_at: number;
  updated_at: number;
}

interface UpsertCapture {
  params: readonly unknown[];
}

// Records the entitlement upsert so tests can assert user_id was set.
function makeFakeDb(options: FakeDbOptions) {
  const upserts: UpsertCapture[] = [];
  const db = {
    prepare(sql: string) {
      const statement = {
        _params: [] as unknown[],
        bind(...params: unknown[]) {
          this._params = params;
          return this;
        },
        async run() {
          if (options.throwMissingSchema) {
            throw new Error("no such table: billing_webhook_events");
          }
          if (sql.includes("INSERT OR IGNORE INTO billing_webhook_events")) {
            return { meta: { changes: options.dedupeChanges ?? 1 } };
          }
          if (sql.includes("INSERT INTO entitlements")) {
            upserts.push({ params: this._params });
            return { meta: { changes: 1 } };
          }
          return { meta: { changes: 0 } };
        },
        async first<T>() {
          if (sql.includes("FROM users")) {
            return options.userExists === false ? null : ({ email: USER_EMAIL } as T);
          }
          if (sql.includes("FROM entitlements")) {
            return (options.existingEntitlement ?? null) as T | null;
          }
          return null as T | null;
        },
      };
      return statement;
    },
  };
  return { db, upserts };
}

function context(env: Record<string, unknown>, headers: Headers, rawBody: string) {
  return {
    request: new Request("https://wireops.pages.dev/api/billing/webhook", {
      method: "POST",
      headers,
      body: rawBody,
    }),
    env: env as never,
  };
}

describe("onRequestPost — webhook handler", () => {
  it("returns 503 when the secret is unset", async () => {
    const rawBody = JSON.stringify({ type: "subscription.active", data: {} });
    const headers = new Headers({ "webhook-id": WEBHOOK_ID });
    const { db } = makeFakeDb({});
    const res = await onRequestPost(context({ DB: db }, headers, rawBody));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "billing_disabled" });
  });

  it("returns 400 on a bad signature", async () => {
    const rawBody = JSON.stringify({ type: "subscription.active", data: {} });
    const headers = new Headers({
      "webhook-id": WEBHOOK_ID,
      "webhook-timestamp": String(Math.floor(Date.now() / 1000)),
      "webhook-signature": "v1,not-a-valid-signature",
    });
    const { db } = makeFakeDb({});
    const res = await onRequestPost(context({ DB: db, DODO_WEBHOOK_SECRET: SECRET }, headers, rawBody));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid_webhook" });
  });

  it("dedupes a replayed webhook_id without applying", async () => {
    const ts = Math.floor(Date.now() / 1000);
    const rawBody = JSON.stringify({
      type: "subscription.active",
      data: { customer: { email: USER_EMAIL }, product_id: PRODUCT },
    });
    const headers = await signedHeaders(rawBody, ts);
    const { db, upserts } = makeFakeDb({ dedupeChanges: 0 });
    const res = await onRequestPost(context({ DB: db, DODO_WEBHOOK_SECRET: SECRET }, headers, rawBody));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true, deduped: true });
    expect(upserts).toHaveLength(0);
  });

  it("no-ops (200) for an unknown customer", async () => {
    const ts = Math.floor(Date.now() / 1000);
    const rawBody = JSON.stringify({
      type: "subscription.active",
      data: { customer: { email: "ghost@example.com" }, product_id: PRODUCT },
    });
    const headers = await signedHeaders(rawBody, ts);
    const { db, upserts } = makeFakeDb({ userExists: false, dedupeChanges: 1 });
    const res = await onRequestPost(context({ DB: db, DODO_WEBHOOK_SECRET: SECRET }, headers, rawBody));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true });
    expect(upserts).toHaveLength(0);
  });

  it("upserts a valid event with user_id set to the resolved email", async () => {
    const ts = Math.floor(Date.now() / 1000);
    const rawBody = JSON.stringify({
      type: "subscription.active",
      data: { customer: { email: USER_EMAIL }, product_id: PRODUCT, subscription_id: "sub_9" },
    });
    const headers = await signedHeaders(rawBody, ts);
    const { db, upserts } = makeFakeDb({ userExists: true, dedupeChanges: 1 });
    const res = await onRequestPost(context({ DB: db, DODO_WEBHOOK_SECRET: SECRET }, headers, rawBody));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true });
    expect(upserts).toHaveLength(1);
    // First positional param is user_id — must be the resolved email, not "".
    expect(upserts[0].params[0]).toBe(USER_EMAIL);
    // status (4th param) is driven by subscription.active.
    expect(upserts[0].params[3]).toBe("active");
  });

  it("returns 503 when the billing schema is missing", async () => {
    const ts = Math.floor(Date.now() / 1000);
    const rawBody = JSON.stringify({
      type: "subscription.active",
      data: { customer: { email: USER_EMAIL }, product_id: PRODUCT },
    });
    const headers = await signedHeaders(rawBody, ts);
    const { db } = makeFakeDb({ throwMissingSchema: true });
    const res = await onRequestPost(context({ DB: db, DODO_WEBHOOK_SECRET: SECRET }, headers, rawBody));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: "billing_disabled" });
  });
});
