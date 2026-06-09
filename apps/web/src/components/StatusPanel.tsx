import { memo } from "react";
import { Activity, MessageSquareWarning } from "lucide-react";

interface StatusPanelProps {
  isSyncing: boolean;
  hydrated: boolean;
  onOpenFeedback: () => void;
}

export const StatusPanel = memo(function StatusPanel({
  isSyncing,
  hydrated,
  onOpenFeedback
}: StatusPanelProps) {
  const dotColor = isSyncing ? "var(--orange)" : hydrated ? "var(--green)" : "var(--ink-3)";
  return (
    <div className="prob-block">
      <h4><Activity className="h-3 w-3" /> Status</h4>
      <p style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: dotColor, boxShadow: `0 0 8px ${dotColor}` }} />
        {isSyncing ? "Syncing progress..." : hydrated ? "Progress synced" : "Hydration pending"}
      </p>
      <button className="btn btn-sm" style={{ width: "100%", marginTop: 10 }} onClick={onOpenFeedback}>
        <MessageSquareWarning className="h-3.5 w-3.5" /> Open monitor feedback
      </button>
    </div>
  );
});
