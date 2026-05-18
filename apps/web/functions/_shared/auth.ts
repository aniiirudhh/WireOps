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

function getEmailService(env: Env): EmailService {
  const mode = env.AUTH_EMAIL_MODE?.toLowerCase();
  if (mode === "stub" || env.AUTH_DEBUG_CODES === "true") {
    return createConsoleStubEmailService();
  }

  return createResendEmailService(env);
}

async function sendLoginCode(env: Env, email: string, code: string) {
  return getEmailService(env).sendLoginCode(email, code);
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

async function upsertUser(env: Env, email: string, role: UserRole) {
  await env.DB.prepare(
    `INSERT INTO users (email, role, created_at, updated_at, last_login_at)
     VALUES (?1, ?2, ?3, ?3, ?3)
     ON CONFLICT(email) DO UPDATE SET role = excluded.role, updated_at = excluded.updated_at, last_login_at = excluded.last_login_at`
  ).bind(email, role, new Date().toISOString()).run();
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

export {
  COOKIE_NAME,
  clearSessionCookie,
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
