import { AnalyticsSummaryCards } from "@/components/admin/AnalyticsSummaryCards";
import { XPHistoryChart } from "@/components/admin/XPHistoryChart";
import { ScenarioCompletionChart } from "@/components/admin/ScenarioCompletionChart";
import { SessionActivityTimeline } from "@/components/admin/SessionActivityTimeline";
import { AuditLogPanel } from "@/components/admin/AuditLogPanel";
import { SupabaseAnalyticsPanel } from "@/components/admin/SupabaseAnalyticsPanel";
import { SystemLogPanel } from "@/components/admin/SystemLogPanel";

export function AdminAnalyticsPage() {
  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 md:px-6">
      <div>
        <h2 className="text-xl font-semibold">Admin Analytics</h2>
        <p className="text-sm text-muted-foreground">Overview of platform activity and learner progress.</p>
      </div>

      <AnalyticsSummaryCards />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <XPHistoryChart />
        <ScenarioCompletionChart />
      </div>

      <SessionActivityTimeline />

      <AuditLogPanel />

      <SystemLogPanel />

      <SupabaseAnalyticsPanel />
    </div>
  );
}
