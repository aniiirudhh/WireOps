import { memo } from "react";
import { MessageSquareWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-slate-300">
        <p>{isSyncing ? "Syncing progress..." : hydrated ? "Progress synced" : "Hydration pending"}</p>
        <Button
          size="sm"
          variant="outline"
          onClick={onOpenFeedback}
          className="w-full justify-start"
        >
          <MessageSquareWarning className="h-4 w-4" />
          Open monitor feedback
        </Button>
      </CardContent>
    </Card>
  );
});
