import { createClient } from "@supabase/supabase-js";

type UserRole = "Developer" | "Reviewer" | "Admin";

interface AuthSessionRecord {
  username: string;
  role: UserRole;
  expires_at: string;
}

interface LocalSessionRecord {
  username: string;
  role: UserRole;
  expires_at: string;
}

export interface AuthAdapter {
  login: (params: { username: string; role: UserRole }) => Promise<{ ok: boolean; message?: string }>;
  logout: () => Promise<void>;
  getSession: () => Promise<{ username: string; role: UserRole } | null>;
}

const SESSION_STORAGE_KEY = "wireops-session";
const FALLBACK_SESSION_STORAGE_KEY = "wireops-fallback-session";
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

function getStoredSessionId(): string | null {
  if (typeof window === "undefined" || !window.localStorage) return null;
  return window.localStorage.getItem(SESSION_STORAGE_KEY);
}

function setStoredSessionId(value: string | null) {
  if (typeof window === "undefined" || !window.localStorage) return;
  if (value) {
    window.localStorage.setItem(SESSION_STORAGE_KEY, value);
  } else {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}

function getStoredFallbackSession(): LocalSessionRecord | null {
  if (typeof window === "undefined" || !window.localStorage) return null;
  const rawValue = window.localStorage.getItem(FALLBACK_SESSION_STORAGE_KEY);
  if (!rawValue) return null;

  try {
    const parsed = JSON.parse(rawValue) as Partial<LocalSessionRecord>;
    if (!parsed.username || !parsed.role || !parsed.expires_at) {
      window.localStorage.removeItem(FALLBACK_SESSION_STORAGE_KEY);
      return null;
    }

    if (new Date(parsed.expires_at).getTime() < Date.now()) {
      window.localStorage.removeItem(FALLBACK_SESSION_STORAGE_KEY);
      return null;
    }

    return {
      username: parsed.username,
      role: parsed.role,
      expires_at: parsed.expires_at
    };
  } catch {
    window.localStorage.removeItem(FALLBACK_SESSION_STORAGE_KEY);
    return null;
  }
}

function setStoredFallbackSession(value: LocalSessionRecord | null) {
  if (typeof window === "undefined" || !window.localStorage) return;
  if (value) {
    window.localStorage.setItem(FALLBACK_SESSION_STORAGE_KEY, JSON.stringify(value));
  } else {
    window.localStorage.removeItem(FALLBACK_SESSION_STORAGE_KEY);
  }
}

const resolveEnvValue = (key: string) => {
  const metaEnv =
    typeof import.meta !== "undefined" && "env" in import.meta ? (import.meta.env as Record<string, string | undefined>) : {};
  const runtimeProcess =
    typeof globalThis !== "undefined"
      ? (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process
      : undefined;
  return metaEnv[`VITE_${key}`] ?? metaEnv[key] ?? runtimeProcess?.env?.[key];
};

const supabaseUrl = resolveEnvValue("SUPABASE_URL");
const supabaseAnonKey = resolveEnvValue("SUPABASE_ANON_KEY");

const supabaseClient =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } })
    : null;

const serviceAvailable = Boolean(supabaseClient);

function createSessionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

async function upsertSessionRecord(
  sessionId: string,
  username: string,
  role: UserRole
): Promise<{ ok: boolean; message?: string }> {
  if (!supabaseClient) return { ok: false, message: "Supabase is not configured." };
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();
  const { error } = await supabaseClient
    .from("sessions")
    .upsert({ session_id: sessionId, username, role, expires_at: expiresAt, active: true }, { onConflict: "session_id" });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

async function fetchSessionPayload(sessionId: string): Promise<AuthSessionRecord | null> {
  if (!supabaseClient) return null;
  const { data, error } = await supabaseClient
    .from("sessions")
    .select("username, role, expires_at")
    .eq("session_id", sessionId)
    .eq("active", true)
    .single();
  if (error || !data) return null;
  const session = data as AuthSessionRecord;
  if (new Date(session.expires_at).getTime() < Date.now()) return null;
  return session;
}

async function deactivateSession(sessionId: string) {
  if (!supabaseClient) return;
  await supabaseClient.from("sessions").update({ active: false }).eq("session_id", sessionId);
}

export const supabaseAuthAdapter: AuthAdapter = {
  async login({ username, role }) {
    if (!serviceAvailable) return { ok: false, message: "Supabase credentials are missing." };
    const sessionId = createSessionId();
    const upsertUsers = await supabaseClient
      ?.from("users")
      .upsert({ username, role, updated_at: new Date().toISOString() }, { onConflict: "username" });
    if (upsertUsers?.error) {
      return { ok: false, message: upsertUsers.error.message };
    }
    const sessionResult = await upsertSessionRecord(sessionId, username, role);
    if (!sessionResult.ok) return sessionResult;
    setStoredFallbackSession(null);
    setStoredSessionId(sessionId);
    return { ok: true };
  },
  async logout() {
    const sessionId = getStoredSessionId();
    if (sessionId) {
      await deactivateSession(sessionId);
    }
    setStoredSessionId(null);
    setStoredFallbackSession(null);
  },
  async getSession() {
    const sessionId = getStoredSessionId();
    if (!sessionId || !serviceAvailable) return null;
    const session = await fetchSessionPayload(sessionId);
    if (!session) {
      setStoredSessionId(null);
      return null;
    }
    return { username: session.username, role: session.role };
  }
};

export const inMemoryAuthAdapter: AuthAdapter = {
  async login({ username, role }) {
    setStoredFallbackSession({
      username,
      role,
      expires_at: new Date(Date.now() + SESSION_DURATION_MS).toISOString()
    });
    setStoredSessionId(null);
    return { ok: true };
  },
  async logout() {
    setStoredFallbackSession(null);
    setStoredSessionId(null);
  },
  async getSession() {
    const session = getStoredFallbackSession();
    if (!session) return null;
    return {
      username: session.username,
      role: session.role
    };
  }
};

let activeAdapter: AuthAdapter = serviceAvailable ? supabaseAuthAdapter : inMemoryAuthAdapter;

export function overrideAuthAdapter(adapter: AuthAdapter) {
  activeAdapter = adapter;
}

export function getAuthAdapter() {
  return activeAdapter;
}

export function getSupabaseClient() {
  return supabaseClient;
}

export { createSupabaseSyncAdapter } from "./syncAdapter";
