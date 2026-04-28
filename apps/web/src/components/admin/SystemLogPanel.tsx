import { useCallback, useEffect, useState } from "react";
import { devSimDb, logger, type SystemLogEntry } from "@wireops/core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const LEVEL_STYLES: Record<string, string> = {
  error: "bg-rose-500/15 text-rose-300 border-rose-400/30",
  warn: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  info: "bg-sky-500/15 text-sky-300 border-sky-400/30"
};

function formatTs(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour12: false }) + "." + String(d.getMilliseconds()).padStart(3, "0");
}

export function SystemLogPanel() {
  const [entries, setEntries] = useState<SystemLogEntry[]>([]);
  const [filter, setFilter] = useState<"all" | "error" | "warn" | "info">("all");
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async () => {
    const rows = await devSimDb.systemLog
      .orderBy("createdAt")
      .reverse()
      .limit(300)
      .toArray();
    setEntries(rows);
  }, []);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(id);
  }, [load]);

  const handleClear = useCallback(async () => {
    await logger.clearAll();
    setEntries([]);
  }, []);

  const visible = filter === "all" ? entries : entries.filter((e) => e.level === filter);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-base">System Log</CardTitle>
        <div className="flex items-center gap-2">
          {(["all", "error", "warn", "info"] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setFilter(l)}
              className={`rounded px-2 py-0.5 text-xs font-medium border transition-colors ${
                filter === l
                  ? l === "error" ? LEVEL_STYLES.error
                    : l === "warn" ? LEVEL_STYLES.warn
                    : l === "info" ? LEVEL_STYLES.info
                    : "bg-muted text-muted-foreground border-border"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              {l}
            </button>
          ))}
          <Button variant="ghost" size="sm" className="h-6 text-xs px-2 text-muted-foreground" onClick={() => void handleClear()}>
            Clear
          </Button>
          <Button variant="ghost" size="sm" className="h-6 text-xs px-2 text-muted-foreground" onClick={() => void load()}>
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {visible.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">No log entries.</p>
        ) : (
          <div className="max-h-[480px] overflow-y-auto font-mono text-xs">
            {visible.map((entry) => (
              <div
                key={entry.id}
                className="border-b border-border/40 px-4 py-2 hover:bg-muted/30 cursor-pointer"
                onClick={() => setExpanded(expanded === entry.id ? null : entry.id ?? null)}
              >
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 shrink-0 rounded border px-1.5 py-px text-[10px] font-semibold uppercase ${LEVEL_STYLES[entry.level]}`}>
                    {entry.level}
                  </span>
                  <span className="shrink-0 text-muted-foreground">{formatTs(entry.createdAt)}</span>
                  <span className="shrink-0 text-sky-400/80">[{entry.context}]</span>
                  <span className="text-foreground/90 break-all">{entry.message}</span>
                </div>
                {expanded === entry.id && entry.details && (
                  <pre className="mt-2 ml-[calc(theme(spacing.3)+3rem)] max-h-48 overflow-auto rounded bg-muted/40 p-2 text-[10px] text-muted-foreground whitespace-pre-wrap break-all">
                    {(() => {
                      try { return JSON.stringify(JSON.parse(entry.details), null, 2); }
                      catch { return entry.details; }
                    })()}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
