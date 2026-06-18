import { describe, expect, it } from "vitest";
import { verifyDodoWebhook } from "../dodoWebhook";

// Standard Webhooks test helpers. We compute signatures the SAME way the
// verifier does (Web Crypto HMAC-SHA256 over `${id}.${timestamp}.${body}`),
// so these tests exercise real crypto rather than mocks.

const RAW_KEY = "c2VjcmV0LWtleS1mb3ItdGVzdGluZy0xMjM0NTY3ODkw"; // base64 of a raw key
const WEBHOOK_ID = "msg_2KWPBgLlAfxdpx2AI54pPJ85s8N";
const TIMESTAMP_SECONDS = 1_700_000_000; // fixed signing timestamp (unix seconds)
const NOW_MS = TIMESTAMP_SECONDS * 1000; // injected `now` aligned to the timestamp

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function signV1(rawKeyB64: string, id: string, timestamp: number, body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    base64ToBytes(rawKeyB64),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const data = new TextEncoder().encode(`${id}.${timestamp}.${body}`);
  const sig = await crypto.subtle.sign("HMAC", key, data);
  return bytesToBase64(new Uint8Array(sig));
}

const validPayload = JSON.stringify({
  type: "subscription.active",
  data: {
    subscription_id: "sub_123",
    customer: { customer_id: "cus_1", email: "user@example.com" },
    product_id: "prod_pro",
    status: "active"
  }
});

async function buildValidInput(overrides: {
  secret?: string;
  body?: string;
  timestamp?: number;
  now?: number;
  signatureHeader?: string;
} = {}) {
  const body = overrides.body ?? validPayload;
  const timestamp = overrides.timestamp ?? TIMESTAMP_SECONDS;
  const sig = await signV1(RAW_KEY, WEBHOOK_ID, timestamp, body);
  return {
    secret: overrides.secret ?? RAW_KEY,
    headers: {
      "webhook-id": WEBHOOK_ID,
      "webhook-timestamp": String(timestamp),
      "webhook-signature": overrides.signatureHeader ?? `v1,${sig}`
    },
    rawBody: body,
    now: overrides.now ?? NOW_MS
  };
}

describe("verifyDodoWebhook", () => {
  it("accepts a valid signature and parses the event", async () => {
    const result = await verifyDodoWebhook(await buildValidInput());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.event.type).toBe("subscription.active");
      expect(result.event.data.subscription_id).toBe("sub_123");
      expect(result.event.data.product_id).toBe("prod_pro");
    }
  });

  it("accepts a whsec_-prefixed secret", async () => {
    const input = await buildValidInput({ secret: `whsec_${RAW_KEY}` });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(true);
  });

  it("accepts a bare base64 secret", async () => {
    const input = await buildValidInput({ secret: RAW_KEY });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(true);
  });

  it("accepts a Headers object (case-insensitive lookup)", async () => {
    const base = await buildValidInput();
    const headers = new Headers();
    headers.set("Webhook-Id", base.headers["webhook-id"]);
    headers.set("Webhook-Timestamp", base.headers["webhook-timestamp"]);
    headers.set("Webhook-Signature", base.headers["webhook-signature"]);
    const result = await verifyDodoWebhook({ ...base, headers });
    expect(result.ok).toBe(true);
  });

  it("accepts when one of several space-delimited signatures matches", async () => {
    const valid = await signV1(RAW_KEY, WEBHOOK_ID, TIMESTAMP_SECONDS, validPayload);
    const input = await buildValidInput({
      signatureHeader: `v1,aW52YWxpZHNpZ25hdHVyZXZhbHVlMDA= v1,${valid}`
    });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(true);
  });

  it("rejects a tampered body (invalid_signature)", async () => {
    const base = await buildValidInput();
    const result = await verifyDodoWebhook({ ...base, rawBody: base.rawBody + " " });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("invalid_signature");
  });

  it("rejects a wrong secret (invalid_signature)", async () => {
    const otherKey = "ZGlmZmVyZW50LWtleS12YWx1ZS1mb3ItbmVnYXRpdmUtdGVzdA==";
    const input = await buildValidInput({ secret: otherKey });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("invalid_signature");
  });

  it("ignores non-v1 signature versions", async () => {
    const sig = await signV1(RAW_KEY, WEBHOOK_ID, TIMESTAMP_SECONDS, validPayload);
    const input = await buildValidInput({ signatureHeader: `v2,${sig}` });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("invalid_signature");
  });

  it.each(["webhook-id", "webhook-timestamp", "webhook-signature"])(
    "rejects when %s header is missing (missing_headers)",
    async (missing) => {
      const base = await buildValidInput();
      const headers = { ...base.headers } as Record<string, string>;
      delete headers[missing];
      const result = await verifyDodoWebhook({ ...base, headers });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.reason).toBe("missing_headers");
    }
  );

  it("rejects a stale timestamp older than 5 minutes (timestamp_out_of_window)", async () => {
    const input = await buildValidInput({ now: NOW_MS + 6 * 60 * 1000 });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("timestamp_out_of_window");
  });

  it("rejects a future timestamp beyond 5 minutes (timestamp_out_of_window)", async () => {
    const input = await buildValidInput({ now: NOW_MS - 6 * 60 * 1000 });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("timestamp_out_of_window");
  });

  it("accepts a timestamp exactly within the 5-minute window", async () => {
    const input = await buildValidInput({ now: NOW_MS + 5 * 60 * 1000 });
    const result = await verifyDodoWebhook(input);
    expect(result.ok).toBe(true);
  });

  it("rejects a non-numeric timestamp (timestamp_out_of_window)", async () => {
    const base = await buildValidInput();
    const result = await verifyDodoWebhook({
      ...base,
      headers: { ...base.headers, "webhook-timestamp": "not-a-number" }
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("timestamp_out_of_window");
  });

  it("returns invalid_payload for malformed JSON with a valid signature", async () => {
    const badBody = "{ not valid json";
    const sig = await signV1(RAW_KEY, WEBHOOK_ID, TIMESTAMP_SECONDS, badBody);
    const result = await verifyDodoWebhook({
      secret: RAW_KEY,
      headers: {
        "webhook-id": WEBHOOK_ID,
        "webhook-timestamp": String(TIMESTAMP_SECONDS),
        "webhook-signature": `v1,${sig}`
      },
      rawBody: badBody,
      now: NOW_MS
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("invalid_payload");
  });

  it("returns invalid_payload when the verified body is a non-object JSON value", async () => {
    const body = JSON.stringify("just a string");
    const sig = await signV1(RAW_KEY, WEBHOOK_ID, TIMESTAMP_SECONDS, body);
    const result = await verifyDodoWebhook({
      secret: RAW_KEY,
      headers: {
        "webhook-id": WEBHOOK_ID,
        "webhook-timestamp": String(TIMESTAMP_SECONDS),
        "webhook-signature": `v1,${sig}`
      },
      rawBody: body,
      now: NOW_MS
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toBe("invalid_payload");
  });

  it("succeeds with empty data when a verified body has a non-object data field", async () => {
    const body = JSON.stringify({ type: "subscription.active", data: "nope" });
    const result = await verifyDodoWebhook(await buildValidInput({ body }));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.event.type).toBe("subscription.active");
      expect(result.event.data).toEqual({});
    }
  });
});
