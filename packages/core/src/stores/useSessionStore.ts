import { create } from "zustand";
import { devSimDb } from "../lib/db";

function generateUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

interface SessionState {
  sessionId: string | null;
  isNewUser: boolean;
  createSession: (username: string) => Promise<void>;
  loadSession: (username: string) => Promise<void>;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  sessionId: null,
  isNewUser: false,

  createSession: async (username: string) => {
    const sessionId = generateUUID();
    const now = Date.now();
    await devSimDb.sessions.add({
      username,
      sessionId,
      isNew: true,
      createdAt: now,
      lastActive: now
    });
    set({ sessionId, isNewUser: true });
  },

  loadSession: async (username: string) => {
    const record = await devSimDb.sessions
      .where("username")
      .equals(username)
      .last();

    if (record) {
      await devSimDb.sessions.update(record.id!, { lastActive: Date.now() });
      set({ sessionId: record.sessionId, isNewUser: false });
    } else {
      // Edge case: authenticated but no Dexie session record — create one
      const sessionId = generateUUID();
      const now = Date.now();
      await devSimDb.sessions.add({
        username,
        sessionId,
        isNew: false,
        createdAt: now,
        lastActive: now
      });
      set({ sessionId, isNewUser: false });
    }
  },

  clearSession: () => {
    set({ sessionId: null, isNewUser: false });
  }
}));
