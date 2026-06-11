import { json, requireRole, type Env } from "../../../_shared/auth";

// GET /api/admin/ping — server-checked Admin role guard (PRD 2.1A).
// Returns 401 unauthenticated, 403 non-admin. The client AdminGuard stays a
// cosmetic UI gate; this proves the authoritative check lives server-side.
export async function onRequestGet(context: { request: Request; env: Env }) {
  const auth = await requireRole(context, "Admin");
  if (!auth.ok) return auth.response;

  return json({ ok: true, data: { pong: true, role: auth.role } });
}
