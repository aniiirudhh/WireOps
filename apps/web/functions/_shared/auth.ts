type UserRole = "Developer" | "Reviewer" | "Admin";

interface Env {
  DB: D1Database;
  RESEND_API_KEY?: string;
  AUTH_FROM_EMAIL?: string;
  AUTH_DEBUG_CODES?: string;
  AUTH_EMAIL_MODE?: string;
}

interface LoginCodeRow {
  id: number;
  email: string;
  role: UserRole;
  code_hash: string;
  expires_at: string;
  attempts: number;
  consumed_at: string | null;
}

interface SessionRow {
  token_hash: string;
  email: string;
  role: UserRole;
  expires_at: string;
  revoked_at: string | null;
}

interface EmailService {
  sendLoginCode(email: string, code: string): Promise<{ ok: boolean; message?: string }>;
}

const CODE_TTL_MINUTES = 10;
const SESSION_TTL_DAYS = 7;
const COOKIE_NAME = "wireops_session";
const RATE_LIMIT_WINDOW_MINUTES = 10;
const RATE_LIMIT_MAX_PER_EMAIL = 3;
const RATE_LIMIT_MAX_PER_IP = 10;

function isLocalRequest(request: Request) {
  try {
    const hostname = new URL(request.url).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  } catch {
    return false;
  }
}

// Debug code delivery (codes echoed in responses/logs) is only honored on
// localhost — a stray AUTH_DEBUG_CODES/stub env var in production must never
// turn into an auth bypass.
function isDebugDeliveryAllowed(env: Env, request: Request) {
  if (!isLocalRequest(request)) return false;
  return env.AUTH_EMAIL_MODE?.toLowerCase() === "stub" || env.AUTH_DEBUG_CODES === "true";
}

// CSRF guard: state-changing auth endpoints only accept requests whose Origin
// (when present) matches the request host. SameSite=Lax covers cookies; this
// blocks credentialed cross-origin fetches.
function isAllowedOrigin(request: Request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
}

async function ensureRateLimitTable(env: Env) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS auth_rate_limits (
       key TEXT NOT NULL,
       created_at TEXT NOT NULL
     )`
  ).run();
}

async function checkRateLimit(env: Env, request: Request, email: string) {
  await ensureRateLimitTable(env);
  const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000).toISOString();
  await env.DB.prepare(`DELETE FROM auth_rate_limits WHERE created_at < ?1`).bind(windowStart).run();

  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const ipKey = `ip:${await sha256(ip)}`;
  const emailKey = `email:${email}`;

  const counts = await env.DB.prepare(
    `SELECT
       SUM(CASE WHEN key = ?1 THEN 1 ELSE 0 END) AS email_count,
       SUM(CASE WHEN key = ?2 THEN 1 ELSE 0 END) AS ip_count
     FROM auth_rate_limits
     WHERE created_at >= ?3`
  ).bind(emailKey, ipKey, windowStart).first<{ email_count: number | null; ip_count: number | null }>();

  if ((counts?.email_count ?? 0) >= RATE_LIMIT_MAX_PER_EMAIL || (counts?.ip_count ?? 0) >= RATE_LIMIT_MAX_PER_IP) {
    return { ok: false as const, message: "Too many code requests. Try again later." };
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO auth_rate_limits (key, created_at) VALUES (?1, ?3), (?2, ?3)`
  ).bind(emailKey, ipKey, now).run();
  return { ok: true as const };
}

function json(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function normalizeRole(role: unknown): UserRole {
  return role === "Reviewer" || role === "Admin" ? role : "Developer";
}

function randomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function isSecureRequest(request: Request) {
  const forwardedProto = request.headers.get("X-Forwarded-Proto")?.toLowerCase();
  if (forwardedProto === "https") return true;
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

function cookieAttrs(maxAgeSeconds: number, secure: boolean) {
  const secureAttr = secure ? " Secure;" : "";
  return `Path=/; HttpOnly;${secureAttr} SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

function setSessionCookie(request: Request, token: string) {
  return `${COOKIE_NAME}=${token}; ${cookieAttrs(SESSION_TTL_DAYS * 24 * 60 * 60, isSecureRequest(request))}`;
}

function clearSessionCookie(request: Request) {
  return `${COOKIE_NAME}=; ${cookieAttrs(0, isSecureRequest(request))}`;
}

function readCookie(request: Request, name: string) {
  const raw = request.headers.get("Cookie") ?? "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

function createConsoleStubEmailService(): EmailService {
  return {
    async sendLoginCode(email: string, code: string) {
      console.log(`[DEV] Login code for ${email}: ${code}`);
      return { ok: true, message: "Debug code logged." };
    }
  };
}

function createResendEmailService(env: Env): EmailService {
  return {
    async sendLoginCode(email: string, code: string) {
      if (!env.RESEND_API_KEY || !env.AUTH_FROM_EMAIL) {
        return { ok: false, message: "Email delivery is not configured." };
      }

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: env.AUTH_FROM_EMAIL,
          to: email,
          subject: "Your WireOps login code",
          text: `Your WireOps login code is ${code}. It expires in ${CODE_TTL_MINUTES} minutes.`
        })
      });

      if (!response.ok) {
        return { ok: false, message: "Failed to send login code." };
      }

      return { ok: true };
    }
  };
}

function getEmailService(env: Env, debugDeliveryAllowed: boolean): EmailService {
  if (debugDeliveryAllowed) {
    return createConsoleStubEmailService();
  }

  return createResendEmailService(env);
}

async function sendLoginCode(env: Env, email: string, code: string, debugDeliveryAllowed: boolean) {
  return getEmailService(env, debugDeliveryAllowed).sendLoginCode(email, code);
}

async function storeLoginCode(env: Env, email: string, role: UserRole, code: string) {
  const expiresAt = new Date(Date.now() + CODE_TTL_MINUTES * 60 * 1000).toISOString();
  const codeHash = await sha256(`${email}:${code}`);
  await env.DB.prepare(
    `INSERT INTO login_codes (email, role, code_hash, expires_at, attempts, consumed_at)
     VALUES (?1, ?2, ?3, ?4, 0, NULL)`
  ).bind(email, role, codeHash, expiresAt).run();
  return { expiresAt };
}

async function consumeLoginCode(env: Env, email: string, code: string) {
  const codeHash = await sha256(`${email}:${code}`);
  const row = await env.DB.prepare(
    `SELECT id, email, role, code_hash, expires_at, attempts, consumed_at
     FROM login_codes
     WHERE email = ?1 AND consumed_at IS NULL
     ORDER BY id DESC
     LIMIT 1`
  ).bind(email).first<LoginCodeRow>();

  if (!row) return { ok: false, message: "Code expired. Request a new one." };
  if (row.consumed_at) return { ok: false, message: "Code already used." };
  if (new Date(row.expires_at).getTime() < Date.now()) return { ok: false, message: "Code expired. Request a new one." };
  if (row.attempts >= 8) return { ok: false, message: "Too many attempts. Request a new code." };
  if (row.code_hash !== codeHash) {
    await env.DB.prepare(`UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?1`).bind(row.id).run();
    return { ok: false, message: "Invalid code." };
  }

  await env.DB.prepare(
    `UPDATE login_codes SET consumed_at = ?1 WHERE id = ?2`
  ).bind(new Date().toISOString(), row.id).run();

  return { ok: true, role: row.role };
}

// Role is set once at first signup and never updated from client input afterwards —
// otherwise any caller could silently escalate an existing account by re-requesting
// a code with role: "Admin". Role changes are a Phase 2 server-side concern.
async function upsertUser(env: Env, email: string, role: UserRole) {
  await env.DB.prepare(
    `INSERT INTO users (email, role, created_at, updated_at, last_login_at)
     VALUES (?1, ?2, ?3, ?3, ?3)
     ON CONFLICT(email) DO UPDATE SET updated_at = excluded.updated_at, last_login_at = excluded.last_login_at`
  ).bind(email, role, new Date().toISOString()).run();
}

// Revoke every active session for a user (used on role change / account actions).
async function revokeUserSessions(env: Env, email: string) {
  await env.DB.prepare(
    `UPDATE sessions SET revoked_at = ?1 WHERE email = ?2 AND revoked_at IS NULL`
  ).bind(new Date().toISOString(), email).run();
}

type AuthAuditEvent =
  | "code_requested"
  | "code_rate_limited"
  | "login_success"
  | "login_failed"
  | "logout"
  | "sessions_revoked";

// Best-effort structured audit log — never lets logging failures break auth flows.
async function logAuthEvent(
  env: Env,
  request: Request,
  event: AuthAuditEvent,
  email: string | null,
  detail?: string
) {
  try {
    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    await env.DB.prepare(
      `INSERT INTO auth_audit_log (event, email, ip_hash, detail, created_at)
       VALUES (?1, ?2, ?3, ?4, ?5)`
    ).bind(event, email, await sha256(ip), detail ?? null, new Date().toISOString()).run();
  } catch {
    // swallow — audit logging must not take down the auth path
  }
}

async function createSession(env: Env, email: string, role: UserRole) {
  const token = randomToken();
  const tokenHash = await sha256(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare(
    `INSERT INTO sessions (token_hash, email, role, expires_at, revoked_at)
     VALUES (?1, ?2, ?3, ?4, NULL)`
  ).bind(tokenHash, email, role, expiresAt).run();
  return { token, expiresAt };
}

async function fetchSession(env: Env, token: string) {
  const tokenHash = await sha256(token);
  return env.DB.prepare(
    `SELECT token_hash, email, role, expires_at, revoked_at
     FROM sessions
     WHERE token_hash = ?1
     ORDER BY rowid DESC
     LIMIT 1`
  ).bind(tokenHash).first<SessionRow>();
}

// Resolve the authenticated session from the request cookie, or a 401 JSON response.
async function requireSession(context: { request: Request; env: Env }) {
  const token = readCookie(context.request, COOKIE_NAME);
  if (token) {
    const session = await fetchSession(context.env, token);
    if (session && !session.revoked_at && new Date(session.expires_at).getTime() >= Date.now()) {
      return { ok: true as const, email: session.email, role: session.role };
    }
  }
  return { ok: false as const, response: json({ ok: false, message: "Authentication required." }, { status: 401 }) };
}

// Generic fixed-window rate limit keyed by an arbitrary string (reuses auth_rate_limits).
async function checkActionRateLimit(env: Env, key: string, max: number, windowMinutes: number) {
  await ensureRateLimitTable(env);
  const windowStart = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
  // Count + insert in one transactional D1 batch so concurrent requests are
  // serialized — closes the check-then-insert race of separate statements.
  const [countResult] = await env.DB.batch([
    env.DB.prepare(
      `SELECT COUNT(*) AS count FROM auth_rate_limits WHERE key = ?1 AND created_at >= ?2`
    ).bind(key, windowStart),
    env.DB.prepare(`INSERT INTO auth_rate_limits (key, created_at) VALUES (?1, ?2)`)
      .bind(key, new Date().toISOString())
  ]);
  const count = (countResult.results?.[0] as { count: number | null } | undefined)?.count ?? 0;
  if (count >= max) {
    return { ok: false as const, message: "Too many requests. Try again later." };
  }
  return { ok: true as const };
}

export {
  COOKIE_NAME,
  checkActionRateLimit,
  requireSession,
  checkRateLimit,
  clearSessionCookie,
  isAllowedOrigin,
  isDebugDeliveryAllowed,
  logAuthEvent,
  revokeUserSessions,
  cookieAttrs,
  consumeLoginCode,
  createSession,
  fetchSession,
  isSecureRequest,
  json,
  normalizeEmail,
  normalizeRole,
  randomCode,
  readCookie,
  sendLoginCode,
  setSessionCookie,
  storeLoginCode,
  upsertUser
};
export type { Env, UserRole };
