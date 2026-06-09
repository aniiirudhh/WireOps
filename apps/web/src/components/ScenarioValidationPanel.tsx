import { memo } from "react";
import { motion } from "framer-motion";
import type { ScenarioDefinition, ScenarioValidationResult } from "@wireops/core";
import { AlertTriangle, CheckCircle2, Lightbulb, ShieldCheck } from "lucide-react";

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
  if (!activeScenario) {
    return (
      <div className="prob-block">
        <h4><ShieldCheck className="h-3 w-3" /> Validation</h4>
        <p style={{ color: "var(--ink-3)" }}>Load a built-in scenario to activate guided validation.</p>
      </div>
    );
  }

  return (
    <div className="prob-block" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {lastValidation?.isValid ? (
          <CheckCircle2 className="h-4 w-4" style={{ color: "var(--green)" }} />
        ) : (
          <AlertTriangle className="h-4 w-4" style={{ color: "var(--orange)" }} />
        )}
        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>{activeScenario.title}</span>
      </div>

      {/* Objectives */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {activeScenario.objectives.map((objective, i) => (
          <motion.div
            key={objective.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.22 }}
            className={`vp-row ${objective.completed ? "is-ok" : ""}`.trim()}
          >
            {objective.label}
            {!objective.completed && objectiveFeedback?.[objective.id] && (
              <p style={{ marginTop: 4, fontSize: 11, color: "var(--orange)" }}>{objectiveFeedback[objective.id]}</p>
            )}
          </motion.div>
        ))}
      </div>

      {lastValidation?.isValid && objectiveFeedback && Object.keys(objectiveFeedback).length > 0 && (
        <div style={{ borderRadius: 10, border: "1px solid rgba(74,222,128,0.2)", background: "rgba(74,222,128,0.05)", padding: "10px 12px", fontSize: 12, color: "var(--green)" }}>
          <p style={{ fontWeight: 600, marginBottom: 4 }}>Nice — here's why this matters:</p>
          {Object.values(objectiveFeedback).map((msg, i) => (
            <p key={i}>• {msg}</p>
          ))}
        </div>
      )}

      {/* Live metric chips (canvas) */}
      {(modality === "canvas" || !modality) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {successCards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04, duration: 0.2 }}
              className={`vp-chip ${card.state ? "is-ok" : "is-warn"}`}
            >
              <div className="vp-chip-l">{card.label}</div>
              <div className="mono vp-chip-v">{card.value}</div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Live criteria */}
      {lastValidation?.criteria.length ? (
        <div style={{ borderRadius: 10, border: "1px solid var(--line)", background: "rgba(255,255,255,0.02)", padding: 12 }}>
          <div className="mono" style={{ display: "flex", justifyContent: "space-between", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink-3)", marginBottom: 8 }}>
            <span>Live criteria</span>
            <span>{lastValidation.isValid ? "Ready" : "In progress"}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {lastValidation.criteria.map((criterion) => (
              <div
                key={criterion.id}
                className={`vp-row ${criterion.passed ? "is-ok" : "is-warn"}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 8,
                  padding: "5px 8px",
                }}
              >
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600 }}>{criterion.label}</p>
                  <p className="mono" style={{ fontSize: 10, color: "var(--ink-3)" }}>
                    {typeof criterion.actual === "number" ? criterion.actual : criterion.actual ? "Yes" : "No"} /{" "}
                    {typeof criterion.target === "number" ? criterion.target : criterion.target ? "Yes" : "No"}
                  </p>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{criterion.passed ? "✓" : "⚠"}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <button className="btn btn-primary btn-sm" style={{ width: "100%" }} onClick={onValidate}>
        <ShieldCheck className="h-3.5 w-3.5" /> Validate scenario
      </button>
      <p style={{ fontSize: 11, color: "var(--ink-3)", margin: 0 }}>
        Validate commits the metrics once all goalposts are green.
      </p>

      {/* Hints */}
      <div style={{ borderRadius: 10, border: "1px solid var(--line)", background: "rgba(255,255,255,0.02)", padding: 12 }}>
        <div className="mono" style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--ink-3)", marginBottom: 8 }}>
          <Lightbulb className="h-3 w-3" /> Hints
        </div>
        <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>
          {activeScenario.hints.map((hint) => (
            <li key={hint.id}>{hint.text}</li>
          ))}
        </ul>
      </div>

      {validationNotice ? <p style={{ fontSize: 13, color: "var(--ink-2)", margin: 0 }}>{validationNotice}</p> : null}
    </div>
  );
});
