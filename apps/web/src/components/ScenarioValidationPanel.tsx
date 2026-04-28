import { memo } from "react";
import { motion } from "framer-motion";
import type { ScenarioDefinition, ScenarioValidationResult } from "@wireops/core";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SuccessCard {
  label: string;
  value: string;
  state: boolean;
}

interface ScenarioValidationPanelProps {
  activeScenario: ScenarioDefinition | null;
  lastValidation: ScenarioValidationResult | null;
  successCards: SuccessCard[];
  validationNotice: string;
  onValidate: () => void;
  modality?: string;
  objectiveFeedback?: Record<string, string>;
}

export const ScenarioValidationPanel = memo(function ScenarioValidationPanel({
  activeScenario,
  lastValidation,
  successCards,
  validationNotice,
  onValidate,
  modality,
  objectiveFeedback
}: ScenarioValidationPanelProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Scenario Validation</CardTitle>
        <CardDescription>Live objective tracking, metrics gates, and retraining feedback.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeScenario ? (
          <>
            <div className="flex items-center gap-2">
              {lastValidation?.isValid ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-300" />
              )}
              <p className="text-sm font-medium">{activeScenario.title}</p>
            </div>

            <div className="space-y-2">
              {activeScenario.objectives.map((objective, i) => (
                <motion.div
                  key={objective.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.22 }}
                  className={`rounded-md border px-3 py-2 text-sm ${
                    objective.completed
                      ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                      : "border-slate-700/70 bg-slate-900/50 text-slate-300"
                  }`}
                >
                  {objective.label}
                  {!objective.completed && objectiveFeedback?.[objective.id] && (
                    <p className="mt-1 text-[11px] text-amber-300/80">
                      {objectiveFeedback[objective.id]}
                    </p>
                  )}
                </motion.div>
              ))}
            </div>

            {lastValidation?.isValid && objectiveFeedback && Object.keys(objectiveFeedback).length > 0 && (
              <div className="rounded-md border border-emerald-400/20 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-200/90 space-y-1">
                <p className="font-semibold text-emerald-300">Nice — here's why this matters:</p>
                {Object.values(objectiveFeedback).map((msg, i) => (
                  <p key={i}>• {msg}</p>
                ))}
              </div>
            )}

            {(modality === "canvas" || !modality) && (
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {successCards.map((card, i) => (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04, duration: 0.2 }}
                    className={`rounded-md border px-3 py-2 ${
                      card.state
                        ? "border-emerald-400/30 bg-emerald-500/10"
                        : "border-amber-400/30 bg-amber-500/10"
                    }`}
                  >
                    <div className="text-xs text-slate-400">{card.label}</div>
                    <div className="mt-1 text-sm font-semibold text-slate-100">{card.value}</div>
                  </motion.div>
                ))}
              </div>
            )}

            {lastValidation?.criteria.length ? (
              <div className="space-y-2 rounded-xl border border-slate-700/70 bg-slate-900/50 px-3 py-3 text-xs text-slate-300">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-slate-500">
                  <span>Live criteria</span>
                  <span>{lastValidation.isValid ? "Ready" : "In progress"}</span>
                </div>
                <div className="space-y-1">
                  {lastValidation.criteria.map((criterion) => (
                    <div
                      key={criterion.id}
                      className={`flex items-center justify-between rounded-md border px-2 py-1 ${
                        criterion.passed
                          ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                          : "border-amber-400/30 bg-amber-500/10 text-amber-200"
                      }`}
                    >
                      <div>
                        <p className="text-[11px] font-semibold">{criterion.label}</p>
                        <p className="text-[10px] text-slate-300">
                          {typeof criterion.actual === "number" ? criterion.actual : criterion.actual ? "Yes" : "No"} /{" "}
                          {typeof criterion.target === "number" ? criterion.target : criterion.target ? "Yes" : "No"}
                        </p>
                      </div>
                      <div className="text-xs font-semibold">
                        {criterion.passed ? "✓" : "⚠"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" onClick={onValidate}>
                <CheckCircle2 className="h-4 w-4" />
                Validate scenario
              </Button>
              <p className="text-xs text-slate-400">
                The Validate button commits the metrics once all goalposts are green.
              </p>
            </div>

            <div className="rounded-md border border-slate-700/70 bg-slate-900/50 px-3 py-2">
              <p className="text-xs uppercase tracking-wide text-slate-400">Hints</p>
              <ul className="mt-2 space-y-1 text-sm text-slate-300">
                {activeScenario.hints.map((hint) => (
                  <li key={hint.id}>• {hint.text}</li>
                ))}
              </ul>
            </div>

            {validationNotice ? (
              <p className="text-sm text-slate-300">{validationNotice}</p>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-slate-400">Load a built-in scenario to activate guided validation.</p>
        )}
      </CardContent>
    </Card>
  );
});
