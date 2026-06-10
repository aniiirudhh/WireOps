import { memo } from "react";
import { ArrowRight, BookOpen, Lightbulb, ShieldCheck, X } from "lucide-react";

interface ValidateGateProps {
  feedback: string[];
  onValidate: () => void;
  hint?: string;
  label?: string;
  /** Shown when the demonstration gate blocks the first Validate click. */
  gateNudge?: { onSkip: () => void } | null;
  /** Targeted hint surfaced after repeated failed validations. */
  targetedHint?: string | null;
}

/**
 * Design "validation gate" panel. Metrics update live; XP is only awarded on
 * an explicit Validate click. When the last validation failed, the real
 * feedback list is shown (invalid -> feedback, no XP, stay).
 */
export const ValidateGate = memo(function ValidateGate({
  feedback,
  onValidate,
  hint,
  label = "Validate scenario",
  gateNudge = null,
  targetedHint = null,
}: ValidateGateProps) {
  const failed = feedback.length > 0;
  return (
    <div className={`validate-panel ${failed ? "has-feedback" : ""}`}>
      <div className="validate-row">
        <div className="validate-meta">
          <div className="validate-title"><ShieldCheck className="h-3.5 w-3.5" /> Validation gate</div>
          <div className="validate-sub">{hint || "Metrics update live — XP is only awarded when you validate."}</div>
        </div>
        <button className="btn btn-primary validate-btn" onClick={onValidate}>
          {label} <ArrowRight className="h-3 w-3" />
        </button>
      </div>
      {gateNudge && (
        <div
          role="status"
          className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2"
        >
          <p className="flex items-center gap-1.5 text-xs text-sky-200/90">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-sky-400" aria-hidden="true" />
            Open the Reference example first — it shows a worked solution for this scenario.
          </p>
          <button
            type="button"
            onClick={gateNudge.onSkip}
            className="rounded-md border border-sky-400/40 px-2.5 py-1 text-xs font-medium text-sky-200 hover:bg-sky-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Skip and validate
          </button>
        </div>
      )}
      {targetedHint && (
        <div
          role="status"
          className="mt-2 flex gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2"
        >
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
          <p className="text-xs text-amber-200/90">{targetedHint}</p>
        </div>
      )}
      {failed && (
        <div className="validate-feedback">
          <div className="vf-head"><X className="h-3 w-3" /> Not yet — {feedback.length} issue{feedback.length > 1 ? "s" : ""} to fix</div>
          <ul>{feedback.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </div>
      )}
    </div>
  );
});
