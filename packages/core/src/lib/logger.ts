import { devSimDb } from "./db";
import type { LogLevel } from "./db";

const MAX_ENTRIES = 2000;

function serialize(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  try {
    return JSON.stringify(value, (_k, v) => {
      if (v instanceof Error) return { message: v.message, stack: v.stack, name: v.name };
      return v;
    });
  } catch {
    return String(value);
  }
}

async function write(level: LogLevel, context: string, message: string, details?: unknown): Promise<void> {
  try {
    const entry: import("./db").SystemLogEntry = {
      level,
      context,
      message,
      createdAt: Date.now()
    };
    const serialized = serialize(details);
    if (serialized !== undefined) entry.details = serialized;
    await devSimDb.systemLog.add(entry);
    // Prune oldest entries when over limit
    const count = await devSimDb.systemLog.count();
    if (count > MAX_ENTRIES) {
      const oldest = await devSimDb.systemLog.orderBy("createdAt").limit(count - MAX_ENTRIES).primaryKeys();
      await devSimDb.systemLog.bulkDelete(oldest as number[]);
    }
  } catch {
    // Swallow — logger must never crash the app
  }
}

export const logger = {
  info: (context: string, message: string, details?: unknown) => void write("info", context, message, details),
  warn: (context: string, message: string, details?: unknown) => void write("warn", context, message, details),
  error: (context: string, message: string, details?: unknown) => void write("error", context, message, details),

  clearAll: async (): Promise<void> => {
    try {
      await devSimDb.systemLog.clear();
    } catch {}
  }
};
