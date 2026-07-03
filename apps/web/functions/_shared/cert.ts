// Pure HMAC-SHA256 certificate signing + verification for track-completion
// certificates (PRD 4.7). Workers runtime only — uses Web Crypto (crypto.subtle),
// never node:crypto. Every input is injected (secret + fields): no env reads, no
// Date.now(), so the module is fully deterministic and unit-testable with vitest.

const CERT_ID_PREFIX = "cert_";

interface CertFields {
  userId: string;
  trackId: string;
  issuedAt: string;
}

interface SignParams extends CertFields {
  secret: string;
}

interface VerifyParams extends SignParams {
  id: string;
}

interface CertRow {
  id: string;
  user_id: string;
  track_id: string;
  issued_at: string;
  revoked: number;
}

// Stable, unambiguous signing message. Fields are dot-joined; userId/trackId/
// issuedAt are opaque strings here (boundary validation happens at the endpoint),
// so the canonical form is the single source of truth for what the HMAC covers.
function signingMessage({ userId, trackId, issuedAt }: CertFields) {
  return `${userId}.${trackId}.${issuedAt}`;
}

function toHex(bytes: Uint8Array) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmacSha256Hex(secret: string, message: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toHex(new Uint8Array(signature));
}

// Constant-time string compare (mirrors the XOR-accumulate pattern used for the
// Dodo webhook signature check). Always walks the full length of both inputs and
// folds a length mismatch into the result so neither timing nor early-return
// leaks how much of a forged value matched.
function constantTimeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i += 1) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

// Deterministic certificate id = cert_ + HMAC-SHA256(secret, "userId.trackId.issuedAt").
// Same inputs always yield the same id, so re-issuing a cert is idempotent (the
// row's primary key never changes for an unchanged completion).
async function buildCertId(params: SignParams): Promise<string> {
  const digest = await hmacSha256Hex(params.secret, signingMessage(params));
  return `${CERT_ID_PREFIX}${digest}`;
}

// Recompute the expected id from the claimed fields and constant-time compare it
// against the presented id. Returns false on any mismatch (tampered id, forged
// userId/trackId/issuedAt, wrong secret, or malformed id) and never throws.
async function verifyCertSignature(params: VerifyParams): Promise<boolean> {
  try {
    const expected = await buildCertId(params);
    return constantTimeEqual(expected, params.id);
  } catch {
    return false;
  }
}

// Build the D1 row a future issuer inserts into the `certificates` table. The id
// is signed; revoked defaults to 0 (active). Issuance wiring (the trigger on track
// completion) is owned by later integration — this only provides the row shape.
async function buildCertRow(params: SignParams): Promise<CertRow> {
  return {
    id: await buildCertId(params),
    user_id: params.userId,
    track_id: params.trackId,
    issued_at: params.issuedAt,
    revoked: 0
  };
}

export { CERT_ID_PREFIX, buildCertId, buildCertRow, verifyCertSignature };
export type { CertFields, CertRow, SignParams, VerifyParams };
