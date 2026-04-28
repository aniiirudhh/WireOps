import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { devSimDb, type AuditAction, type AuditLogRecord } from "../lib/db";

interface AuditFilters {
  readonly username?: string;
  readonly action?: AuditAction;
  readonly since?: number;
}

interface AuditState {
  readonly logs: readonly AuditLogRecord[];
  readonly isLoading: boolean;
  record: (entry: Omit<AuditLogRecord, "id" | "createdAt">) => void;
  loadLogs: (filters?: AuditFilters) => Promise<void>;
  clearLogs: () => Promise<void>;
}

export const useAuditStore = create<AuditState>()(
  devtools(
    (set) => ({
      logs: [],
      isLoading: false,

      record: (entry) => {
        void devSimDb.auditLog
          .add({ ...entry, createdAt: Date.now() })
          .catch((err) => {
            console.error("[audit] write failed:", err);
          });
      },

      loadLogs: async (filters) => {
        set({ isLoading: true }, false, "audit/loadLogs:start");

        try {
          let collection;

          // Use indexed queries when a single filter matches an index
          if (filters?.action && !filters.username && !filters.since) {
            collection = devSimDb.auditLog
              .where("action")
              .equals(filters.action)
              .reverse()
              .limit(500);
          } else if (filters?.username && !filters.action && !filters.since) {
            collection = devSimDb.auditLog
              .where("username")
              .equals(filters.username)
              .reverse()
              .limit(500);
          } else {
            collection = devSimDb.auditLog
              .orderBy("createdAt")
              .reverse()
              .limit(500);
          }

          let records = await collection.toArray();

          // Apply remaining filters if compound
          if (filters?.action && filters.username) {
            records = records.filter((r) => r.action === filters.action && r.username === filters.username);
          }
          if (filters?.since) {
            records = records.filter((r) => r.createdAt >= filters.since!);
          }

          set({ logs: records, isLoading: false }, false, "audit/loadLogs:done");
        } catch (err) {
          console.error("[audit] loadLogs failed:", err);
          set({ isLoading: false }, false, "audit/loadLogs:error");
        }
      },

      clearLogs: async () => {
        await devSimDb.auditLog.clear();
        set({ logs: [] }, false, "audit/clearLogs");
      }
    }),
    { name: "wireops-audit-store" }
  )
);
