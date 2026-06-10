import { memo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ScenarioBriefing, ScenarioActivation, ScenarioDemonstration } from "@wireops/scenarios";

interface BriefingPanelProps {
  briefing: ScenarioBriefing;
  activation?: ScenarioActivation | undefined;
  demonstration?: ScenarioDemonstration | undefined;
  defaultExpanded?: boolean | undefined;
  /** Called the first time the user opens the demonstration (Reference) section. */
  onDemonstrationViewed?: (() => void) | undefined;
}

export const BriefingPanel = memo(function BriefingPanel({
  briefing,
  activation,
  demonstration,
  defaultExpanded = true,
  onDemonstrationViewed,
}: BriefingPanelProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <Card className="border-border bg-card/95">
      <CardHeader className="pb-0 pt-3">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        >
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span className="text-sm font-semibold">Mission Brief</span>
          </div>
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </button>
      </CardHeader>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="briefing-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <CardContent className="space-y-4 pt-3 pb-4">
              {/* Situation */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
                    {briefing.role}
                  </span>
                  <span className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-xs text-muted-foreground">
                    {briefing.constraint}
                  </span>
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed">{briefing.situation}</p>
                <p className="text-sm italic text-muted-foreground">{briefing.question}</p>
              </div>

              {/* Activation */}
              {activation && (
                <div className="space-y-2 border-t border-border pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Before You Start
                  </p>
                  <p className="text-sm text-foreground/80">{activation.prior_knowledge}</p>
                  <div className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Mental model: </span>
                      {activation.mental_model}
                    </p>
                  </div>
                  {activation.misconception_warning && (
                    <div className="flex gap-2 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
                      <p className="text-xs text-amber-200/90">{activation.misconception_warning}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Demonstration */}
              {demonstration && (
                <div className="space-y-1.5 border-t border-border pt-3">
                  <button
                    type="button"
                    aria-expanded={demoOpen}
                    onClick={() => {
                      setDemoOpen((v) => !v);
                      if (!demoOpen) onDemonstrationViewed?.();
                    }}
                    className="flex w-full items-center justify-between rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Reference
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {demoOpen ? "Hide" : "Show worked example"}
                    </span>
                  </button>
                  {demoOpen && (
                    <>
                      <p className="text-xs font-medium text-foreground/70">{demonstration.caption}</p>
                      <p className="text-sm text-foreground/80 leading-relaxed">{demonstration.content}</p>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
});
