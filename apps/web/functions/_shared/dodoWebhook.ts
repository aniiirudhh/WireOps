// Pure Standard-Webhooks (https://standardwebhooks.com) signature verifier for
// Dodo Payments webhooks. Runs in the Cloudflare Pages Functions (Workers)
// runtime, so it uses ONLY the Web Crypto API and web-standard base64 — never
// node:crypto. The function is pure: no network, no D1, no env reads. `now` and
// `secret` are injected by the caller (Task 4.4 wires in the real request/env).

// Event types WireOps reacts to downstream (Task 4.4). Kept intentionally
// minimal — `event.data` is consumed loosely via `subscription_id`,
// `customer`/`customer_id`, `product_id`, `status`.
export type DodoSubscriptionEventType =
  | "subscription.active"
  | "subscription.updated"
  | "subscription.renewed"
  | "subscription.on_hold"
  | "subscription.cancelled"
  | "subscription.failed";

export type DodoPaymentEventType = "payment.succeeded" | "payment.failed";

export type DodoKnownEventType = DodoSubscriptionEventType | DodoPaymentEventType;

// Minimal shape: a string `type` plus an open `data` record. The known event
// union is a convenience for callers that want to narrow; unknown event types
// still parse so the handler can ignore them gracefully.
export interface DodoWebhookEvent {
  type: DodoKnownEventType | (string & {});
  data: Record<string, unknown>;
}

export type VerifyDodoWebhookReason =
  | "missing_headers"
  | "timestamp_out_of_window"
  | "invalid_signature"
  | "invalid_payload";

export interface VerifyDodoWebhookInput {
  // The dashboard webhook secret. May carry a `whsec_` prefix; the remainder is
  // base64 of the raw HMAC key bytes.
  secret: string;
  // A Headers object or a plain record. Lookup is case-insensitive.
  headers: Headers | Record<string, string | undefined>;
  // The raw request body text, exactly as received (NOT re-serialized JSON).
  rawBody: string;
  // Current time as epoch milliseconds (injected for testability).
  now: number;
}

export type VerifyDodoWebhookResult =
  | { ok: true; event: DodoWebhookEvent }
  | { ok: false; reason: VerifyDodoWebhookReason };

const TIMESTAMP_TOLERANCE_SECONDS = 5 * 60;

function getHeader(
  headers: Headers | Record<string, string | undefined>,
  name: string
): string | null {
  if (typeof Headers !== "undefined" && headers instanceof Headers) {
    return headers.get(name);
  }
  const lower = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === lower) {
      const value = (headers as Record<string, string | undefined>)[key];
      return value ?? null;
    }
  }
  return null;
}

// Standard base64 only (padded). Standard Webhooks secrets and v1 signatures are not
// url-safe, so do not swap in a url-safe decoder.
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

// Constant-time comparison over equal-length byte arrays. Unequal length is an
// immediate (non-leaking) false — lengths are not secret. Exported as the single
// shared implementation (cert signature verification reuses it).
export function constantTimeEquals(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function resolveKeyBytes(secret: string): Uint8Array {
  const stripped = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  return base64ToBytes(stripped);
}

async function computeSignature(
  keyBytes: Uint8Array,
  signedContent: string
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const data = new TextEncoder().encode(signedContent);
  const signature = await crypto.subtle.sign("HMAC", key, data);
  return bytesToBase64(new Uint8Array(signature));
}

// Extracts the base64 payloads of every `v1` token from a space-delimited
// `webhook-signature` header. Tokens are `version,signature`.
function extractV1Signatures(header: string): readonly string[] {
  return header
    .split(" ")
    .map((token) => token.trim())
    .filter((token) => token.length > 0)
    .map((token) => {
      const commaIndex = token.indexOf(",");
      if (commaIndex < 0) return null;
      const version = token.slice(0, commaIndex);
      if (version !== "v1") return null;
      return token.slice(commaIndex + 1);
    })
    .filter((value): value is string => value !== null && value.length > 0);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function verifyDodoWebhook(
  input: VerifyDodoWebhookInput
): Promise<VerifyDodoWebhookResult> {
  const { secret, headers, rawBody, now } = input;

  const webhookId = getHeader(headers, "webhook-id");
  const webhookTimestamp = getHeader(headers, "webhook-timestamp");
  const webhookSignature = getHeader(headers, "webhook-signature");

  if (!webhookId || !webhookTimestamp || !webhookSignature) {
    return { ok: false, reason: "missing_headers" };
  }

  // Replay protection: timestamp is unix seconds; `now` is epoch ms.
  const timestampSeconds = Number(webhookTimestamp);
  if (!Number.isFinite(timestampSeconds)) {
    return { ok: false, reason: "timestamp_out_of_window" };
  }
  const nowSeconds = Math.floor(now / 1000);
  if (Math.abs(nowSeconds - timestampSeconds) > TIMESTAMP_TOLERANCE_SECONDS) {
    return { ok: false, reason: "timestamp_out_of_window" };
  }

  let expectedBytes: Uint8Array;
  try {
    const keyBytes = resolveKeyBytes(secret);
    const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody}`;
    const expectedSignature = await computeSignature(keyBytes, signedContent);
    expectedBytes = new TextEncoder().encode(expectedSignature);
  } catch {
    // A malformed secret (e.g. non-base64) cannot produce a valid signature.
    return { ok: false, reason: "invalid_signature" };
  }

  const candidates = extractV1Signatures(webhookSignature);
  const matched = candidates.some((candidate) =>
    constantTimeEquals(expectedBytes, new TextEncoder().encode(candidate))
  );
  if (!matched) {
    return { ok: false, reason: "invalid_signature" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return { ok: false, reason: "invalid_payload" };
  }
  if (!isPlainObject(parsed) || typeof parsed.type !== "string") {
    return { ok: false, reason: "invalid_payload" };
  }

  // Lenient: a verified body whose `data` is missing/non-object still succeeds with
  // an empty object — downstream (4.4) reads `data` fields defensively.
  const data = isPlainObject(parsed.data) ? parsed.data : {};
  return { ok: true, event: { type: parsed.type, data } };
}
