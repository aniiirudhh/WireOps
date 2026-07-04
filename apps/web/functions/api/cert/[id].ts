import { checkActionRateLimit, json } from "../../_shared/auth";
import type { CertEnv } from "../../_shared/billingEnv";
import { isMissingSchemaError } from "../../_shared/progress";
import { verifyCertSignature } from "../../_shared/cert";

const MAX_ID_LENGTH = 128;

interface CertRow {
  id: string;
  user_id: string;
  track_id: string;
  issued_at: string;
  revoked: number;
}

// Mask an email for a PUBLIC surface: first character + *** + @domain. A full
// holder email must never be exposed on an unauthenticated verification page.
// Non-email or unexpected values collapse to a generic mask.
function maskHolder(email: string): string {
  const at = email.indexOf("@");
  if (at <= 0 || at === email.length - 1) return "***";
  const first = email[0];
  const domain = email.slice(at + 1);
  return `${first}***@${domain}`;
}

// Public certificate verification. No session, no mutating methods.
// 503 when certs are not provisioned (secret unset OR migration missing) so the
// client treats it as "unavailable" rather than a hard error.
export async function onRequestGet(context: { request: Request; env: CertEnv; params: { id?: string } }) {
  const { request, env, params } = context;

  if (!env.CERT_SIGNING_SECRET) {
    return json({ valid: false, message: "Certificate verification is unavailable." }, { status: 503 });
  }

  // Public endpoint: rate limit per client IP (CF-Connecting-IP is set by
  // Cloudflare) to slow cert-id enumeration. Generous window — legit viewers
  // load one cert page, not thirty.
  const clientIp = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const limit = await checkActionRateLimit(env, `cert-verify:${clientIp}`, 30, 10);
  if (!limit.ok) {
    return json({ valid: false, message: limit.message }, { status: 429 });
  }

  const id = typeof params.id === "string" ? params.id : "";
  if (!id || id.length > MAX_ID_LENGTH) {
    return json({ valid: false }, { status: 404 });
  }

  let row: CertRow | null;
  try {
    row = await env.DB.prepare(
      `SELECT id, user_id, track_id, issued_at, revoked FROM certificates WHERE id = ?1`
    ).bind(id).first<CertRow>();
  } catch (error) {
    if (isMissingSchemaError(error)) {
      return json({ valid: false, message: "Certificate verification is unavailable." }, { status: 503 });
    }
    throw error;
  }

  if (!row) {
    return json({ valid: false }, { status: 404 });
  }

  // A forged/tampered id that happens to collide with a row must still fail the
  // signature check — recompute over the stored fields before trusting the row.
  const signatureValid = await verifyCertSignature({
    secret: env.CERT_SIGNING_SECRET,
    id: row.id,
    userId: row.user_id,
    trackId: row.track_id,
    issuedAt: row.issued_at
  });
  if (!signatureValid) {
    return json({ valid: false }, { status: 404 });
  }

  if (row.revoked) {
    return json({
      valid: false,
      revoked: true,
      trackId: row.track_id,
      issuedAt: row.issued_at
    });
  }

  return json({
    valid: true,
    trackId: row.track_id,
    issuedAt: row.issued_at,
    holder: maskHolder(row.user_id)
  });
}
