type UserRole = "Developer" | "Reviewer" | "Admin";

interface LocalSessionRecord {
  email: string;
  role: UserRole;
  expires_at: string;
}

interface RequestLoginCodeInput {
  email: string;
  role: UserRole;
}

interface VerifyLoginCodeInput {
  email: string;
  code: string;
}

export interface SessionInfo {
  id: string;
  current: boolean;
  createdAt: string | null;
  lastSeenAt: string | null;
  userAgent: string | null;
  expiresAt: string;
}

export interface SessionListResult {
  available: boolean;
  sessions: SessionInfo[];
}

export interface AccountActionResult {
  ok: boolean;
  message?: string;
}

export interface AuthAdapter {
  requestLoginCode: (params: RequestLoginCodeInput) => Promise<{ ok: boolean; message?: string; data?: { code?: string } }>;
  verifyLoginCode: (params: VerifyLoginCodeInput) => Promise<{ ok: boolean; message?: string; data?: { email?: string; role?: UserRole } }>;
  logout: () => Promise<void>;
  getSession: () => Promise<{ username: string; role: UserRole } | null>;
  listSessions: () => Promise<SessionListResult>;
  revokeAllSessions: (params?: { includeCurrent?: boolean }) => Promise<AccountActionResult>;
  exportData: () => Promise<unknown | null>;
  deleteAccount: (params: { confirm: string }) => Promise<AccountActionResult>;
}

const FALLBACK_SESSION_STORAGE_KEY = "wireops-fallback-session";
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

type JsonRequestResult<T> = { ok: boolean; data?: T; message?: string; endpointUnavailable?: boolean };

function getStoredFallbackSession(): LocalSessionRecord | null {
  if (typeof window === "undefined" || !window.localStorage) return null;
  const rawValue = window.localStorage.getItem(FALLBACK_SESSION_STORAGE_KEY);
  if (!rawValue) return null;

  try {
    const parsed = JSON.parse(rawValue) as Partial<LocalSessionRecord>;
    if (!parsed.email || !parsed.role || !parsed.expires_at) {
      window.localStorage.removeItem(FALLBACK_SESSION_STORAGE_KEY);
      return null;
    }

    if (new Date(parsed.expires_at).getTime() < Date.now()) {
      window.localStorage.removeItem(FALLBACK_SESSION_STORAGE_KEY);
      return null;
    }

    return {
      email: parsed.email,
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

async function jsonRequest<T>(
  path: string,
  body: Record<string, unknown>
): Promise<JsonRequestResult<T>> {
  if (typeof fetch === "undefined") return { ok: false, message: "Network unavailable." };

  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body)
    });

    if (response.status === 404 || response.status === 405) {
      return { ok: false, message: "Auth endpoints are unavailable.", endpointUnavailable: true };
    }

    const contentType = response.headers.get("Content-Type") ?? "";
    const isJson = contentType.includes("application/json");
    // Static-only deploys: the SPA catch-all redirect serves 200 text/html for
    // /api/* — treat that as "no backend" so the local fallback takes over.
    if (response.ok && !isJson) {
      return { ok: false, message: "Auth endpoints are unavailable.", endpointUnavailable: true };
    }
    const payload = (await (isJson ? response.json() : Promise.resolve(null)).catch(() => null)) as
      | { ok?: boolean; message?: string; data?: T }
      | null;
    if (!response.ok) {
      return { ok: false, message: payload?.message ?? "Request failed." };
    }

    const result: { ok: boolean; data?: T; message?: string } = { ok: Boolean(payload?.ok ?? true) };
    if (payload?.data !== undefined) result.data = payload.data;
    if (payload?.message !== undefined) result.message = payload.message;
    return result;
  } catch {
    return { ok: false, message: "Request failed.", endpointUnavailable: true };
  }
}

async function jsonGetRequest<T>(path: string): Promise<JsonRequestResult<T>> {
  if (typeof fetch === "undefined") {
    return { ok: false, message: "Network unavailable.", endpointUnavailable: true };
  }

  try {
    const response = await fetch(path, { credentials: "include" });
    if (response.status === 404 || response.status === 405) {
      return { ok: false, message: "Auth endpoints are unavailable.", endpointUnavailable: true };
    }
    const contentType = response.headers.get("Content-Type") ?? "";
    const isJson = contentType.includes("application/json");
    if (response.ok && !isJson) {
      return { ok: false, message: "Auth endpoints are unavailable.", endpointUnavailable: true };
    }
    const payload = (await (isJson ? response.json() : Promise.resolve(null)).catch(() => null)) as
      | { ok?: boolean; message?: string; data?: T }
      | null;
    if (!response.ok) {
      return { ok: false, message: payload?.message ?? "Request failed." };
    }
    const result: JsonRequestResult<T> = { ok: Boolean(payload?.ok ?? true) };
    if (payload?.data !== undefined) result.data = payload.data;
    if (payload?.message !== undefined) result.message = payload.message;
    return result;
  } catch {
    return { ok: false, message: "Request failed.", endpointUnavailable: true };
  }
}

export const cloudflareAuthAdapter: AuthAdapter = {
  async requestLoginCode({ email, role }) {
    const result = await jsonRequest<{ code?: string }>("/api/auth/request-code", { email, role });
    if (result.endpointUnavailable) {
      activeAdapter = inMemoryAuthAdapter;
      return inMemoryAuthAdapter.requestLoginCode({ email, role });
    }
    const out: { ok: boolean; message?: string; data?: { code?: string } } = { ok: result.ok };
    if (result.message !== undefined) out.message = result.message;
    if (result.data !== undefined) out.data = result.data;
    return out;
  },
  async verifyLoginCode({ email, code }) {
    const result = await jsonRequest<{ email?: string; role?: UserRole }>("/api/auth/verify-code", { email, code });
    if (result.endpointUnavailable) {
      activeAdapter = inMemoryAuthAdapter;
      return inMemoryAuthAdapter.verifyLoginCode({ email, code });
    }
    const out: { ok: boolean; message?: string; data?: { email?: string; role?: UserRole } } = { ok: result.ok };
    if (result.message !== undefined) out.message = result.message;
    if (result.data !== undefined) out.data = result.data;
    return out;
  },
  async logout() {
    const result = await jsonRequest("/api/auth/logout", {});
    if (result.endpointUnavailable) {
      activeAdapter = inMemoryAuthAdapter;
      await inMemoryAuthAdapter.logout();
      return;
    }
    setStoredFallbackSession(null);
  },
  async getSession() {
    if (typeof fetch === "undefined") return null;

    try {
      const response = await fetch("/api/auth/session", { credentials: "include" });
      const sessionContentType = response.headers.get("Content-Type") ?? "";
      if (
        response.status === 404 ||
        response.status === 405 ||
        (response.ok && !sessionContentType.includes("application/json"))
      ) {
        activeAdapter = inMemoryAuthAdapter;
        return inMemoryAuthAdapter.getSession();
      }
      if (!response.ok) return null;
      const payload = (await response.json().catch(() => null)) as
        | { ok?: boolean; data?: { email: string; role: UserRole } }
        | null;
      if (!payload?.data?.email || !payload?.data?.role) return null;
      return { username: payload.data.email, role: payload.data.role };
    } catch {
      activeAdapter = inMemoryAuthAdapter;
      return inMemoryAuthAdapter.getSession();
    }
  },
  async listSessions() {
    const result = await jsonGetRequest<{ sessions?: SessionInfo[] }>("/api/auth/sessions");
    if (result.endpointUnavailable) {
      return inMemoryAuthAdapter.listSessions();
    }
    if (!result.ok) return { available: false, sessions: [] };
    return { available: true, sessions: result.data?.sessions ?? [] };
  },
  async revokeAllSessions(params) {
    const result = await jsonRequest("/api/auth/sessions/revoke-all", {
      includeCurrent: params?.includeCurrent === true
    });
    if (result.endpointUnavailable) {
      return inMemoryAuthAdapter.revokeAllSessions(params);
    }
    const out: AccountActionResult = { ok: result.ok };
    if (result.message !== undefined) out.message = result.message;
    return out;
  },
  async exportData() {
    const result = await jsonGetRequest<unknown>("/api/auth/export");
    if (result.endpointUnavailable || !result.ok) return null;
    return result.data ?? null;
  },
  async deleteAccount({ confirm }) {
    const result = await jsonRequest("/api/auth/delete-account", { confirm });
    if (result.endpointUnavailable) {
      return inMemoryAuthAdapter.deleteAccount({ confirm });
    }
    if (result.ok) setStoredFallbackSession(null);
    const out: AccountActionResult = { ok: result.ok };
    if (result.message !== undefined) out.message = result.message;
    return out;
  }
};

export const inMemoryAuthAdapter: AuthAdapter = {
  async requestLoginCode({ email, role }) {
    setStoredFallbackSession({
      email,
      role,
      expires_at: new Date(Date.now() + SESSION_DURATION_MS).toISOString()
    });
    return { ok: true };
  },
  async verifyLoginCode({ email }) {
    const session = getStoredFallbackSession();
    if (!session || session.email !== email) {
      return { ok: false, message: "Session expired. Try again." };
    }
    return { ok: true, data: { email: session.email, role: session.role } };
  },
  async logout() {
    setStoredFallbackSession(null);
  },
  async getSession() {
    const session = getStoredFallbackSession();
    if (!session) return null;
    return {
      username: session.email,
      role: session.role
    };
  },
  async listSessions() {
    // Offline fallback has no server sessions — report unavailable, never throw.
    return { available: false, sessions: [] };
  },
  async revokeAllSessions(params) {
    // Only the local pseudo-session exists; clear it when includeCurrent is set.
    if (params?.includeCurrent === true) {
      setStoredFallbackSession(null);
    }
    return { ok: true };
  },
  async exportData() {
    // No server-side data offline — export is unavailable.
    return null;
  },
  async deleteAccount({ confirm }) {
    if (confirm !== "DELETE") {
      return { ok: false, message: 'Type "DELETE" to confirm account deletion.' };
    }
    setStoredFallbackSession(null);
    return { ok: true };
  }
};

const serviceAvailable = typeof fetch !== "undefined";
let activeAdapter: AuthAdapter = serviceAvailable ? cloudflareAuthAdapter : inMemoryAuthAdapter;

export function overrideAuthAdapter(adapter: AuthAdapter) {
  activeAdapter = adapter;
}

export function getAuthAdapter() {
  return activeAdapter;
}

export {
  capGuestImportEvents,
  createD1SyncAdapter,
  deriveEventId,
  hasAttemptedGuestImport,
  importGuestXpOnce,
  selectEventsToAdd,
  selectEventsToPush,
  toSyncEvent
} from "./d1Sync";
export type {
  D1CompatibleSyncAdapter,
  D1SyncDeps,
  LocalXpEvent,
  ServerSyncState,
  SyncProgressRow,
  SyncXpEvent
} from "./d1Sync";
