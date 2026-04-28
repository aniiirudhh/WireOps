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

class DevSimDexie extends Dexie {
  xpEvents!: Table<XPEventRecord, number>;
  savedCanvases!: Table<SavedCanvasRecord, string>;
  sessions!: Table<SessionRecord, number>;
  auditLog!: Table<AuditLogRecord, number>;
  systemLog!: Table<SystemLogEntry, number>;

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
  }
}

export const devSimDb = new DevSimDexie();
