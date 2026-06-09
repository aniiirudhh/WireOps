import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { devSimDb, type SessionRecord } from "@wireops/core";
import { ListSkeleton } from "@/components/Skeleton";

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function SessionActivityTimeline() {
  const [sessions, setSessions] = useState<readonly SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void devSimDb.sessions
      .orderBy("createdAt")
      .reverse()
      .limit(50)
      .toArray()
      .then(setSessions)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ListSkeleton />;

  if (sessions.length === 0) {
    return (
      <div className="adm-card flex h-48 items-center justify-center">
        <p style={{ fontSize: 13, color: "var(--ink-3)" }}>No session history yet.</p>
      </div>
    );
  }

  return (
    <div className="adm-card">
      <div className="adm-card-head"><h3>Recent Sessions</h3></div>
      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {sessions.map((session) => (
          <div
            key={session.id}
            className="flex items-center gap-3 rounded-lg border border-border/50 bg-card/40 px-3 py-2"
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium">{session.username}</span>
              {session.isNew && (
                <span className="ml-2 text-[10px] font-medium uppercase text-emerald-400">new</span>
              )}
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatRelativeTime(session.createdAt)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
