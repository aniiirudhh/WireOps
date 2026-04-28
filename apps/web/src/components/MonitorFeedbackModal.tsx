import { memo } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

interface MonitorFeedbackModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feedbackText: string;
  onFeedbackTextChange: (text: string) => void;
  onSubmit: () => void;
}

export const MonitorFeedbackModal = memo(function MonitorFeedbackModal({
  open,
  onOpenChange,
  feedbackText,
  onFeedbackTextChange,
  onSubmit
}: MonitorFeedbackModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Monitor Feedback</DialogTitle>
          <DialogDescription>
            Capture drift observations and user feedback to trigger retraining XP bonuses.
          </DialogDescription>
        </DialogHeader>

        <textarea
          value={feedbackText}
          onChange={(event) => onFeedbackTextChange(event.target.value)}
          placeholder="Example: false positives rising in new market segment after March release."
          className="min-h-32 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none ring-0 placeholder:text-muted-foreground"
          aria-label="Monitoring feedback"
        />

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onSubmit}>Submit Feedback</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});
