import { AnalyticsSummaryCards } from "@/components/admin/AnalyticsSummaryCards";
import { XPHistoryChart } from "@/components/admin/XPHistoryChart";
import { ScenarioCompletionChart } from "@/components/admin/ScenarioCompletionChart";
import { SessionActivityTimeline } from "@/components/admin/SessionActivityTimeline";
import { AuditLogPanel } from "@/components/admin/AuditLogPanel";
import { SupabaseAnalyticsPanel } from "@/components/admin/SupabaseAnalyticsPanel";
import { SystemLogPanel } from "@/components/admin/SystemLogPanel";
import { BarChart3 } from "lucide-react";

export function AdminAnalyticsPage() {
  return (
    <div className="admin space-y-6">
      <div className="admin-head">
        <div>
          <span className="admin-tag"><BarChart3 className="h-3 w-3" /> Analytics</span>
          <h1>Admin Analytics</h1>
          <p>Overview of platform activity and learner progress — sourced from local session data.</p>
        </div>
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
