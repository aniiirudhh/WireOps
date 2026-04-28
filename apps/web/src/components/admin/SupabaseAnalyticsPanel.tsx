import { useEffect, useState } from "react";
import { Database, Users } from "lucide-react";
import { getSupabaseClient } from "@wireops/core";

interface MultiUserStats {
  readonly userCount: number;
  readonly totalXp: number;
  readonly activeUsers7d: number;
  readonly topScenarios: readonly { readonly scenario: string; readonly count: number }[];
}

export function SupabaseAnalyticsPanel() {
  const [stats, setStats] = useState<MultiUserStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setError("not_connected");
      return;
    }

    void (async () => {
      try {
        const [sessionsRes, xpRes] = await Promise.all([
          client.from("sessions").select("username, created_at").limit(5000),
          client.from("xp_events").select("delta, reason, username").limit(5000)
        ]);

        if (sessionsRes.error || xpRes.error) {
          setError("query_failed");
          return;
        }

        const sessions = sessionsRes.data ?? [];
        const xpEvents = xpRes.data ?? [];

        const uniqueUsers = new Set(sessions.map((s: { username: string }) => s.username));
        const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const activeUsers7d = new Set(
          sessions
            .filter((s: { created_at: string }) => new Date(s.created_at).getTime() > sevenDaysAgo)
            .map((s: { username: string }) => s.username)
        );

        const totalXp = xpEvents.reduce((sum: number, e: { delta: number }) => sum + e.delta, 0);

        const scenarioMap = new Map<string, number>();
        for (const e of xpEvents) {
          const reason = (e as { reason: string }).reason;
          scenarioMap.set(reason, (scenarioMap.get(reason) ?? 0) + 1);
        }
        const topScenarios = Array.from(scenarioMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([scenario, count]) => ({ scenario, count }));

        setStats({
          userCount: uniqueUsers.size,
          totalXp,
          activeUsers7d: activeUsers7d.size,
          topScenarios
        });
      } catch {
        setError("query_failed");
      }
    })();
  }, []);

  if (error === "not_connected") {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/40 p-6 text-center backdrop-blur-md">
        <Database className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />
        <h3 className="mb-1 text-sm font-medium">Connect Supabase</h3>
        <p className="text-xs text-muted-foreground">
          Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to see multi-user analytics.
        </p>
      </div>
    );
  }

  if (error === "query_failed") {
    return (
      <div className="rounded-xl border border-rose-500/20 bg-card/40 p-5 backdrop-blur-md">
        <p className="text-sm text-rose-300">Failed to load Supabase analytics. Check your connection.</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-border bg-card/60 backdrop-blur-md">
        <p className="text-sm text-muted-foreground">Loading multi-user stats...</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center gap-2">
        <Users className="h-4 w-4 text-violet-400" />
        <h3 className="text-sm font-medium text-muted-foreground">Multi-User Analytics (Supabase)</h3>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border/50 bg-card/40 p-3">
          <p className="text-xs text-muted-foreground">Total Users</p>
          <p className="text-xl font-semibold">{stats.userCount}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card/40 p-3">
          <p className="text-xs text-muted-foreground">Total XP (all users)</p>
          <p className="text-xl font-semibold">{stats.totalXp.toLocaleString()}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card/40 p-3">
          <p className="text-xs text-muted-foreground">Active Users (7d)</p>
          <p className="text-xl font-semibold">{stats.activeUsers7d}</p>
        </div>
      </div>

      {stats.topScenarios.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs text-muted-foreground">Most Popular Scenarios</p>
          <div className="space-y-1">
            {stats.topScenarios.map((s) => (
              <div key={s.scenario} className="flex items-center justify-between rounded px-2 py-1 text-sm">
                <span className="truncate">{s.scenario}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{s.count}x</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
