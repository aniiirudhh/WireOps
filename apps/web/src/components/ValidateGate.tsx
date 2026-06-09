import { memo } from "react";
import { ArrowRight, ShieldCheck, X } from "lucide-react";

interface ValidateGateProps {
  feedback: string[];
  onValidate: () => void;
  hint?: string;
  label?: string;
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
      {failed && (
        <div className="validate-feedback">
          <div className="vf-head"><X className="h-3 w-3" /> Not yet — {feedback.length} issue{feedback.length > 1 ? "s" : ""} to fix</div>
          <ul>{feedback.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </div>
      )}
    </div>
  );
});
