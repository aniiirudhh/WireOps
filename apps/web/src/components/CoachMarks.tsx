import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { trackEvent } from "@/lib/telemetry";

// First-run guided steps (PRD section 7, epic 1.1). Shown once, dismissible,
// completion tracked in the local activation funnel.

const STORAGE_KEY = "wireops-coachmarks-done";

const STEPS = [
  {
    title: "This is your canvas",
    body: "Every node is a real infrastructure component. Drag them around — the layout is yours."
  },
  {
    title: "Wire things together",
    body: "Drag from the edge of one node to another to create a connection. Watch the health dot react."
  },
  {
    title: "Tune the configs",
    body: "Click a node to open its config panel. CPU, memory, replicas — changes update the live metrics."
  },
  {
    title: "Validate to earn XP",
    body: "Metrics update live, but XP only comes from hitting Validate when the objectives pass. That's the whole game."
  }
] as const;

export function CoachMarks() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {}
  }, []);

  if (!visible) return null;

  const finish = (completed: boolean) => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    if (completed) trackEvent("tutorial_complete");
    setVisible(false);
  };

  const isLast = step === STEPS.length - 1;
  const current = STEPS[step]!;

  return (
    <div
      role="dialog"
      aria-label="Getting started guide"
      className="fixed bottom-5 right-5 z-50 w-80 rounded-xl border border-sky-400/30 bg-slate-900/95 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
          Step {step + 1} of {STEPS.length}
        </p>
        <button
          type="button"
          onClick={() => finish(false)}
          aria-label="Skip the guide"
          className="rounded p-0.5 text-slate-400 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <h3 className="mt-1 text-sm font-semibold text-slate-100">{current.title}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">{current.body}</p>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex gap-1" aria-hidden="true">
          {STEPS.map((_, index) => (
            <span
              key={index}
              className={`h-1.5 w-1.5 rounded-full ${index <= step ? "bg-sky-400" : "bg-slate-600"}`}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => (isLast ? finish(true) : setStep(step + 1))}
        >
          {isLast ? "Start building" : "Next"} <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
