import Dexie, { type Table } from "dexie";
import type { SavedCanvasRecord } from "../types/simulation";

export interface XPEventRecord {
  id?: number;
  delta: number;
  reason: string;
  createdAt: number;
}

export interface SessionRecord {
  id?: number;
  username: string;
  sessionId: string;
  isNew: boolean;
  createdAt: number;
  lastActive: number;
}

export type AuditAction =
  | "login"
  | "logout"
  | "scenario_start"
  | "scenario_validate"
  | "scenario_complete"
  | "xp_award";

export interface AuditLogRecord {
  id?: number;
  username: string;
  action: AuditAction;
  details: string;
  createdAt: number;
}

export type LogLevel = "info" | "warn" | "error";

export interface SystemLogEntry {
  id?: number;
  level: LogLevel;
  context: string;
  message: string;
  details?: string;
  createdAt: number;
}

/**
 * One committed validation attempt (PRD 3.3 learning analytics). Written
 * observe-only from the web validation path — never from XP logic. Local-only
 * table: the Phase 2 sync layer converges the xp_events ledger across devices
 * into local Dexie, so Journey analytics reading LOCAL data serves both guest
 * and account holders without a server round trip.
 */
export interface ValidationAttemptRecord {
  id?: number;
  scenarioId: string;
  isValid: boolean;
  unmetObjectiveIds: string[];
  /** Time from scenario load/start to this validate click. */
  durationMs: number;
  createdAt: number;
}

class DevSimDexie extends Dexie {
  xpEvents!: Table<XPEventRecord, number>;
  savedCanvases!: Table<SavedCanvasRecord, string>;
  sessions!: Table<SessionRecord, number>;
  auditLog!: Table<AuditLogRecord, number>;
  systemLog!: Table<SystemLogEntry, number>;
  validationAttempts!: Table<ValidationAttemptRecord, number>;

  constructor() {
    super("wireops-db");

    this.version(1).stores({
      xpEvents: "++id,createdAt,reason",
      savedCanvases: "id,updatedAt,name"
    });

    this.version(2).stores({
      xpEvents: "++id,createdAt,reason",
      savedCanvases: "id,updatedAt,name",
      sessions: "++id,username,sessionId,createdAt"
    });

    this.version(3).stores({
      xpEvents: "++id,createdAt,reason",
      savedCanvases: "id,updatedAt,name",
      sessions: "++id,username,sessionId,createdAt",
      auditLog: "++id,username,action,createdAt"
    });

    this.version(4).stores({
      xpEvents: "++id,createdAt,reason",
      savedCanvases: "id,updatedAt,name",
      sessions: "++id,username,sessionId,createdAt",
      auditLog: "++id,username,action,createdAt",
      systemLog: "++id,level,context,createdAt"
    });

    // v5 is purely additive (new table only) so the upgrade path is a no-op
    // for existing stores — Dexie migrates v1-v4 data untouched.
    this.version(5).stores({
      xpEvents: "++id,createdAt,reason",
      savedCanvases: "id,updatedAt,name",
      sessions: "++id,username,sessionId,createdAt",
      auditLog: "++id,username,action,createdAt",
      systemLog: "++id,level,context,createdAt",
      validationAttempts: "++id,scenarioId,createdAt"
    });
  }
}

export const devSimDb = new DevSimDexie();
