import { memo, useState, type ReactNode } from "react";
import { ArrowLeft, BookOpen, Clock, Lightbulb, Shield, Zap } from "lucide-react";
import type { ScenarioBriefing, ScenarioActivation, ScenarioDemonstration } from "@wireops/scenarios";

type Modality = "canvas" | "slider" | "dnd" | "quiz";

const MODALITY_META: Record<Modality, { label: string; color: string }> = {
  canvas: { label: "Canvas", color: "#A47DE8" },
  slider: { label: "Sliders", color: "#E8995E" },
  dnd: { label: "Drag & Drop", color: "#4ADE80" },
  quiz: { label: "Quiz", color: "#4FC3E0" },
};

interface ProblemShellProps {
  modality: Modality;
  title: string;
  xpReward: number;
  time: string;
  difficulty: string;
  onBack: () => void;
  briefing?: ScenarioBriefing | undefined;
  activation?: ScenarioActivation | undefined;
  demonstration?: ScenarioDemonstration | undefined;
  /** Called the first time the user opens the demonstration (Reference) panel. */
  onDemonstrationViewed?: (() => void) | undefined;
  hints: Array<{ id: string; text: string }>;
  children: ReactNode;
}

function DemonstrationBlock({
  demonstration,
  onViewed,
}: {
  demonstration: ScenarioDemonstration;
  onViewed?: (() => void) | undefined;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="prob-block" data-testid="demonstration-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          if (!open) onViewed?.();
        }}
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", textAlign: "left", background: "none", border: "none", padding: 0, cursor: "pointer", color: "inherit" }}
        className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <h4 style={{ margin: 0 }}><BookOpen className="h-3 w-3" /> Reference</h4>
        <span style={{ fontSize: 11, color: "var(--ink-3)" }}>{open ? "Hide" : "Show worked example"}</span>
      </button>
      {open && (
        <div style={{ marginTop: 8 }}>
          <p style={{ color: "var(--ink-2)", marginBottom: 6 }}>{demonstration.caption}</p>
          <p>{demonstration.content}</p>
        </div>
      )}
    </div>
  );
}

function HintRow({ index, text }: { index: number; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      className={`hint ${open ? "open" : "locked"}`}
      onClick={() => setOpen((v) => !v)}
      style={{ textAlign: "left", width: "100%" }}
      aria-expanded={open}
    >
      <span className="no">{String(index + 1).padStart(2, "0")}</span>
      <span className="txt">{open ? text : "Tap to reveal hint"}</span>
    </button>
  );
}

export const ProblemShell = memo(function ProblemShell({
  modality,
  title,
  xpReward,
  time,
  difficulty,
  onBack,
  briefing,
  activation,
  demonstration,
  onDemonstrationViewed,
  hints,
  children,
}: ProblemShellProps) {
  const m = MODALITY_META[modality];
  const diffColor = difficulty === "Hard" ? "var(--red)" : difficulty === "Medium" ? "var(--orange)" : "var(--green)";

  return (
    <div className="prob-shell">
      <aside className="prob-side">
        <div className="prob-side-head">
          <button className="prob-back" onClick={onBack} aria-label="Back to scenarios">
            <ArrowLeft className="h-3.5 w-3.5" /> Scenarios
          </button>
          <span className="prob-tag" style={{ color: m.color, borderColor: "currentColor" }}>{m.label}</span>
        </div>

        <h1 className="prob-title">{title}</h1>
        <div className="prob-stats">
          <span className="prob-stat"><Zap className="h-3 w-3" style={{ color: "var(--cyan)" }} /> +{xpReward} XP</span>
          <span className="prob-stat"><Clock className="h-3 w-3" /> ≈ {time}</span>
          <span className="prob-stat" style={{ color: diffColor }}>{difficulty}</span>
        </div>

        {briefing && (
          <div className="prob-block">
            <h4><BookOpen className="h-3 w-3" /> Mission brief</h4>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
              <span className="prob-tag" style={{ color: "var(--cyan)", borderColor: "currentColor" }}>{briefing.role}</span>
              <span className="prob-tag">{briefing.constraint}</span>
            </div>
            <p>{briefing.situation}</p>
            {briefing.question && <p style={{ marginTop: 8, color: "var(--ink-2)", fontStyle: "italic" }}>{briefing.question}</p>}
          </div>
        )}

        {activation && (
          <div className="prob-block">
            <h4><Shield className="h-3 w-3" /> Before you start</h4>
            <p>{activation.prior_knowledge}</p>
            <p style={{ marginTop: 8, color: "var(--ink-2)" }}><b style={{ color: "var(--ink)" }}>Mental model: </b>{activation.mental_model}</p>
            {activation.misconception_warning && (
              <p style={{ marginTop: 8, color: "var(--orange)" }}>{activation.misconception_warning}</p>
            )}
          </div>
        )}

        {demonstration && (
          <DemonstrationBlock demonstration={demonstration} onViewed={onDemonstrationViewed} />
        )}

        {hints.length > 0 && (
          <div className="prob-block">
            <h4><Lightbulb className="h-3 w-3" /> Hints</h4>
            <div className="hint-row">
              {hints.map((h, i) => (
                <HintRow key={h.id} index={i} text={h.text} />
              ))}
            </div>
          </div>
        )}
      </aside>

      <main className="prob-main">{children}</main>
    </div>
  );
});
