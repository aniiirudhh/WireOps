import { memo, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ScenarioCard, ScenarioCategory } from "@wireops/scenarios";
import { ArrowLeft, BrainCircuit, Boxes, ChevronDown, Cloud, GitBranch, GraduationCap, Layers, Network, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ScenarioHubProps {
  scenarios: ScenarioCard[];
  categories: ScenarioCategory[];
  activeScenarioId: string | null;
  onSelect: (scenario: ScenarioCard) => void;
  onBackToScenarios?: () => void;
}

function getIcon(category: string) {
  switch (category) {
    case "cloud": return Cloud;
    case "mlops": return BrainCircuit;
    case "docker-k8s": return Boxes;
    case "networking": return Network;
    case "cicd": return GitBranch;
    case "security": return Shield;
    case "platform-engineering": return Layers;
    default: return GraduationCap;
  }
}

function getCategoryColor(category: string): string {
  switch (category) {
    case "cloud": return "text-sky-300";
    case "mlops": return "text-fuchsia-300";
    case "docker-k8s": return "text-emerald-300";
    case "networking": return "text-cyan-300";
    case "cicd": return "text-violet-300";
    case "security": return "text-orange-300";
    case "platform-engineering": return "text-teal-300";
    default: return "text-slate-300";
  }
}

function getDifficulty(scenario: ScenarioCard): "Easy" | "Medium" | "Hard" {
  if (scenario.xpReward >= 240) return "Hard";
  if (scenario.xpReward >= 170) return "Medium";
  return "Easy";
}

const difficultyClass: Record<string, string> = {
  Easy: "bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/10",
  Medium: "bg-amber-500/10 text-amber-200 hover:bg-amber-500/10",
  Hard: "bg-rose-500/10 text-rose-200 hover:bg-rose-500/10"
};

export const ScenarioHub = memo(function ScenarioHub({
  scenarios,
  activeScenarioId,
  onBackToScenarios
}: ScenarioHubProps) {
  const [hintsOpen, setHintsOpen] = useState(false);

  const activeScenario = useMemo(
    () => scenarios.find((s) => s.id === activeScenarioId) ?? null,
    [activeScenarioId, scenarios]
  );

  if (!activeScenario) return null;

  const Icon = getIcon(activeScenario.category);
  const iconColor = getCategoryColor(activeScenario.category);
  const difficulty = getDifficulty(activeScenario);

  return (
    <section aria-label="Active scenario" className="overflow-hidden rounded-xl border border-sky-400/25 bg-card/60">
      {/* Header row */}
      <div className="flex items-center gap-2.5 px-4 py-3">
        <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-sky-100">
          {activeScenario.title}
        </span>
        <div className="flex shrink-0 items-center gap-1.5">
          <Badge variant="secondary" className="text-xs">+{activeScenario.xpReward} XP</Badge>
          <Badge className={`text-xs ${difficultyClass[difficulty]}`}>{difficulty}</Badge>
        </div>
        {onBackToScenarios && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onBackToScenarios}
            className="ml-1 flex h-7 shrink-0 items-center gap-1 px-2.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            Change
          </Button>
        )}
      </div>

      {/* Collapsible hints */}
      <div className="border-t border-sky-400/15 px-4 py-2">
        <button
          type="button"
          onClick={() => setHintsOpen((p) => !p)}
          className="flex w-full items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${hintsOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
          {hintsOpen ? "Hide hints" : "Show hints"}
        </button>
        <AnimatePresence>
          {hintsOpen && (
            <motion.ul
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2 space-y-1 overflow-hidden"
            >
              {activeScenario.hints.map((hint, i) => {
                const text = typeof hint === "string" ? hint : hint.text;
                const key = typeof hint === "string" ? `hint-${i}` : hint.id;
                return (
                <li key={key} className="flex gap-2 text-xs text-muted-foreground">
                  <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300/60" aria-hidden="true" />
                  <span>{text}</span>
                </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
});
