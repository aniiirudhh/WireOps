import { useMemo } from "react";
import {
  buildDomainGraph,
  computeMastery,
  topologicalOrder,
  useScenarioStore,
  useShallow
} from "@wireops/core";
import { scenarioCategories, type ScenarioCard } from "@wireops/scenarios";
import { Check, Sparkles } from "lucide-react";
import { useScenarioNavigation } from "@/hooks/useScenarioNavigation";

type ChipState = "completed" | "ready" | "upcoming";

const CHIP_STATE_LABEL: Record<ChipState, string> = {
  completed: "completed",
  ready: "suggested next",
  upcoming: "upcoming"
};

/**
 * Per-domain skill tree (PRD 3.1). Visual guidance only — every chip is
 * clickable; "upcoming" is a recommended-order presentation, never a hard
 * lock. Order = topological sort of the connects_to pedagogy graph with a
 * stable definition-order fallback on cycles.
 */
export function SkillTree() {
  const completedScenarioIds = useScenarioStore(
    useShallow((s) => s.completedScenarioIds)
  );
  const { navigateToScenario } = useScenarioNavigation();

  const domains = useMemo(() => {
    const completed = new Set<string>(completedScenarioIds);
    return scenarioCategories.map((category) => {
      const visible = category.scenarios.filter((s) => !s.hidden);
      const byId = new Map(visible.map((s) => [s.id, s]));
      const graph = buildDomainGraph(visible);
      const mastery = computeMastery(visible, completed);
      const ready = new Set(mastery.readyNext);
      const ordered = topologicalOrder(graph)
        .map((id) => byId.get(id))
        .filter((s): s is ScenarioCard => s !== undefined);
      return { category, mastery, ordered, completed, ready };
    });
  }, [completedScenarioIds]);

  return (
    <section className="space-y-6" data-testid="skill-tree">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Skill tree
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Recommended order per domain. Everything stays open — highlighted
          scenarios are the suggested next step.
        </p>
      </div>

      {domains.map(({ category, mastery, ordered, completed, ready }) => (
        <div
          key={category.id}
          className="rounded-xl border border-border bg-card/60 p-5 backdrop-blur"
          data-testid={`skill-tree-${category.id}`}
        >
          <div className="mb-3 flex items-center justify-between gap-4">
            <h3 className="text-sm font-semibold text-foreground">{category.label}</h3>
            <span className="text-xs tabular-nums text-muted-foreground">
              {mastery.completedCount}/{mastery.totalCount} · {mastery.completionPct}%
            </span>
          </div>

          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted/40">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${mastery.completionPct}%` }}
              role="progressbar"
              aria-valuenow={mastery.completionPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${category.label} completion`}
            />
          </div>

          <ol className="flex flex-wrap gap-2">
            {ordered.map((scenario) => {
              const state: ChipState = completed.has(scenario.id)
                ? "completed"
                : ready.has(scenario.id)
                  ? "ready"
                  : "upcoming";
              return (
                <li key={scenario.id}>
                  <button
                    type="button"
                    onClick={() => navigateToScenario(scenario)}
                    data-state={state}
                    aria-label={`${scenario.title} — ${CHIP_STATE_LABEL[state]}`}
                    className={
                      state === "completed"
                        ? "inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs text-primary transition-colors hover:bg-primary/20"
                        : state === "ready"
                          ? "inline-flex items-center gap-1.5 rounded-full border border-primary/60 bg-primary/15 px-3 py-1 text-xs font-medium text-foreground shadow-[0_0_12px_-4px_hsl(var(--primary))] transition-colors hover:bg-primary/25"
                          : "inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/20 px-3 py-1 text-xs text-muted-foreground opacity-60 transition-opacity hover:opacity-100"
                    }
                  >
                    {state === "completed" && (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    )}
                    {state === "ready" && (
                      <Sparkles className="h-3 w-3 text-primary" aria-hidden="true" />
                    )}
                    {scenario.title}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </section>
  );
}
