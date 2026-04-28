import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { useAuditStore, type AuditAction } from "@wireops/core";

const ACTION_LABELS: Record<AuditAction, string> = {
  login: "Login",
  logout: "Logout",
  scenario_start: "Scenario Start",
  scenario_validate: "Scenario Validate",
  scenario_complete: "Scenario Complete",
  xp_award: "XP Award"
};

const ACTION_COLORS: Record<AuditAction, string> = {
  login: "text-emerald-400",
  logout: "text-rose-400",
  scenario_start: "text-sky-400",
  scenario_validate: "text-violet-400",
  scenario_complete: "text-amber-400",
  xp_award: "text-sky-300"
};

const ALL_ACTIONS: readonly AuditAction[] = [
  "login", "logout", "scenario_start", "scenario_validate", "scenario_complete", "xp_award"
];

export function AuditLogPanel() {
  const logs = useAuditStore((s) => s.logs);
  const isLoading = useAuditStore((s) => s.isLoading);
  const loadLogs = useAuditStore((s) => s.loadLogs);

  const [filterAction, setFilterAction] = useState<AuditAction | "all">("all");

  useEffect(() => {
    void loadLogs(filterAction === "all" ? undefined : { action: filterAction });
  }, [loadLogs, filterAction]);

  return (
    <div className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium text-muted-foreground">Audit Log</h3>
        <select
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value as AuditAction | "all")}
          className="rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground"
        >
          <option value="all">All actions</option>
          {ALL_ACTIONS.map((action) => (
            <option key={action} value={action}>{ACTION_LABELS[action]}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">Loading...</p>
      ) : logs.length === 0 ? (
        <div className="flex h-32 items-center justify-center">
          <div className="text-center">
            <FileText className="mx-auto mb-2 h-6 w-6 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No audit entries yet.</p>
          </div>
        </div>
      ) : (
        <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/40 px-3 py-2"
            >
              <span className={`shrink-0 text-xs font-medium ${ACTION_COLORS[log.action]}`}>
                {ACTION_LABELS[log.action]}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm">{log.username}</span>
              <span className="shrink-0 text-xs text-muted-foreground/70">{log.details}</span>
              <span className="shrink-0 text-[10px] text-muted-foreground">
                {new Date(log.createdAt).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
