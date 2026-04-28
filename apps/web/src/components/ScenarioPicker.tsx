import { memo, useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ScenarioCard, ScenarioCategory } from "@wireops/scenarios";
import { Activity, BrainCircuit, Boxes, ChevronLeft, Clock, Cloud, GitBranch, GraduationCap, Layers, Lock, Network, Shield, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useScenarioStore } from "@wireops/core";

interface ScenarioPickerProps {
  scenarios: ScenarioCard[];
  categories: ScenarioCategory[];
  onSelect: (scenario: ScenarioCard) => void;
}

type Difficulty = "Easy" | "Medium" | "Hard";
type Step = "select" | "browse";

function getIcon(category: string) {
  switch (category) {
    case "cloud": return Cloud;
    case "mlops": return BrainCircuit;
    case "docker-k8s": return Boxes;
    case "networking": return Network;
    case "cicd": return GitBranch;
    case "security": return Shield;
    case "platform-engineering": return Layers;
    case "challenges": return Zap;
    default: return GraduationCap;
  }
}

function getCategoryColor(category: string) {
  switch (category) {
    case "cloud": return "text-sky-300";
    case "mlops": return "text-fuchsia-300";
    case "docker-k8s": return "text-emerald-300";
    case "networking": return "text-cyan-300";
    case "cicd": return "text-violet-300";
    case "security": return "text-orange-300";
    case "platform-engineering": return "text-teal-300";
    case "challenges": return "text-yellow-300";
    default: return "text-slate-300";
  }
}

function getCategoryBg(category: string) {
  switch (category) {
    case "cloud": return "from-sky-500/10 to-sky-500/5 border-sky-400/25 hover:border-sky-400/50";
    case "mlops": return "from-fuchsia-500/10 to-fuchsia-500/5 border-fuchsia-400/25 hover:border-fuchsia-400/50";
    case "docker-k8s": return "from-emerald-500/10 to-emerald-500/5 border-emerald-400/25 hover:border-emerald-400/50";
    case "networking": return "from-cyan-500/10 to-cyan-500/5 border-cyan-400/25 hover:border-cyan-400/50";
    case "cicd": return "from-violet-500/10 to-violet-500/5 border-violet-400/25 hover:border-violet-400/50";
    case "security": return "from-orange-500/10 to-orange-500/5 border-orange-400/25 hover:border-orange-400/50";
    case "platform-engineering": return "from-teal-500/10 to-teal-500/5 border-teal-400/25 hover:border-teal-400/50";
    case "challenges": return "from-yellow-500/10 to-amber-500/5 border-yellow-400/25 hover:border-yellow-400/50";
    default: return "from-slate-500/10 to-slate-500/5 border-slate-400/25 hover:border-slate-400/50";
  }
}

function getDifficulty(scenario: ScenarioCard): Difficulty {
  if (scenario.difficulty === "beginner") return "Easy";
  if (scenario.difficulty === "intermediate") return "Medium";
  if (scenario.difficulty === "advanced") return "Hard";
  if (scenario.xpReward >= 240) return "Hard";
  if (scenario.xpReward >= 170) return "Medium";
  return "Easy";
}

function getEstimatedTime(scenario: ScenarioCard): string {
  if (scenario.xpReward >= 240) return "15-20 min";
  if (scenario.xpReward >= 170) return "10-15 min";
  return "5-10 min";
}

const difficultyClass: Record<Difficulty, string> = {
  Easy: "bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/10",
  Medium: "bg-amber-500/10 text-amber-200 hover:bg-amber-500/10",
  Hard: "bg-rose-500/10 text-rose-200 hover:bg-rose-500/10"
};

const difficultyPill: Record<Difficulty, string> = {
  Easy: "border-emerald-400/40 bg-emerald-500/10 text-emerald-200",
  Medium: "border-amber-400/40 bg-amber-500/10 text-amber-200",
  Hard: "border-rose-400/40 bg-rose-500/10 text-rose-200"
};

const difficultyActivePill: Record<Difficulty, string> = {
  Easy: "border-emerald-400/70 bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-400/40",
  Medium: "border-amber-400/70 bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/40",
  Hard: "border-rose-400/70 bg-rose-500/20 text-rose-100 ring-1 ring-rose-400/40"
};

const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

export const ScenarioPicker = memo(function ScenarioPicker({
  scenarios,
  categories,
  onSelect
}: ScenarioPickerProps) {
  const [step, setStep] = useState<Step>("select");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);
  const completedIds = useScenarioStore((s) => s.completedScenarioIds);

  const canBrowse = selectedCategory !== null && selectedDifficulty !== null;

  const filtered = useMemo(() => {
    if (!selectedCategory || !selectedDifficulty) return [];
    const catObj = categories.find((c) => c.id === selectedCategory);
    return (catObj?.scenarios ?? []).filter(
      (s) => getDifficulty(s) === selectedDifficulty && !s.hidden
    );
  }, [categories, selectedCategory, selectedDifficulty]);

  const handleSelect = useCallback((scenario: ScenarioCard) => {
    onSelect(scenario);
  }, [onSelect]);

  function goToBrowse() {
    if (canBrowse) setStep("browse");
  }

  function goBack() {
    setStep("select");
  }

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-6 md:py-10">
      <AnimatePresence mode="wait">
        {step === "select" ? (
          /* ── Step 1: Category + Difficulty ── */
          <motion.div
            key="select"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="mb-8 text-center"
            >
              <h2 className="text-3xl font-semibold tracking-tight">Choose your challenge</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pick a category and difficulty to find the right scenario for you.
              </p>
            </motion.div>

            {/* Category cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {categories.map((cat, i) => {
                const Icon = getIcon(cat.id);
                const color = getCategoryColor(cat.id);
                const bg = getCategoryBg(cat.id);
                const count = (categories.find((c) => c.id === cat.id)?.scenarios ?? []).filter((s) => !s.hidden).length;
                const isActive = selectedCategory === cat.id;

                return (
                  <motion.button
                    key={cat.id}
                    type="button"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07, duration: 0.28 }}
                    whileHover={{ y: -3, transition: { duration: 0.15 } }}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${bg} ${
                      isActive ? "ring-2 ring-sky-400/50 shadow-lg shadow-sky-500/10" : "shadow-sm"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="cat-active-ring"
                        className="absolute inset-0 rounded-2xl border-2 border-sky-400/60"
                      />
                    )}
                    <div className="relative space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="grid h-11 w-11 place-items-center rounded-xl border border-border bg-background/40">
                          <Icon className={`h-5 w-5 ${color}`} aria-hidden="true" />
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          <Activity className="mr-1 h-2.5 w-2.5" aria-hidden="true" />
                          {count} scenarios
                        </Badge>
                      </div>
                      <div>
                        <p className="text-base font-semibold">{cat.label}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {cat.id === "cloud" && "Infrastructure, HA, cost optimization"}
                          {cat.id === "mlops" && "Data pipelines, training, deployment"}
                          {cat.id === "docker-k8s" && "Containers, orchestration, scaling"}
                          {cat.id === "networking" && "VPCs, routing, service mesh"}
                          {cat.id === "cicd" && "Pipelines, blue-green, canary releases"}
                          {cat.id === "security" && "IAM, WAF, zero trust architecture"}
                          {cat.id === "platform-engineering" && "Catalogs, GitOps, internal platforms"}
                          {cat.id === "challenges" && "Sliders, drag-and-drop, and interactive parameter tuning"}
                        </p>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Difficulty pills */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.25 }}
              className="mb-8"
            >
              <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Difficulty
              </p>
              <div className="flex justify-center gap-3">
                {DIFFICULTIES.map((d) => {
                  const isActive = selectedDifficulty === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDifficulty(d)}
                      className={`rounded-full border px-6 py-2 text-sm font-medium transition-all duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                        isActive ? difficultyActivePill[d] : `${difficultyPill[d]} opacity-70 hover:opacity-100`
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* CTA */}
            <div className="flex justify-center">
              <motion.div
                animate={canBrowse ? { scale: [1, 1.03, 1] } : {}}
                transition={{ duration: 0.4 }}
              >
                <Button
                  size="lg"
                  disabled={!canBrowse}
                  onClick={goToBrowse}
                  className="px-8"
                >
                  Browse Scenarios →
                </Button>
              </motion.div>
            </div>
            {!canBrowse && (
              <p className="mt-3 text-center text-xs text-muted-foreground/60">
                Select a category and difficulty above to continue
              </p>
            )}
          </motion.div>
        ) : (
          /* ── Step 2: Filtered scenario grid ── */
          <motion.div
            key="browse"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {/* Back + heading */}
            <div className="mb-8 flex items-center gap-4">
              <button
                type="button"
                onClick={goBack}
                className="flex items-center gap-1.5 rounded-full border border-border bg-card/40 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-slate-500/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back
              </button>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  {categories.find((c) => c.id === selectedCategory)?.label} · {selectedDifficulty}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {filtered.length} scenario{filtered.length !== 1 ? "s" : ""} available
                </p>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-muted-foreground">No scenarios match this combination yet.</p>
                <Button variant="ghost" className="mt-4" onClick={goBack}>
                  ← Try a different filter
                </Button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filtered.map((scenario, index) => {
                    const difficulty = getDifficulty(scenario);
                    const estimatedTime = getEstimatedTime(scenario);
                    const Icon = getIcon(scenario.category);
                    const iconColor = getCategoryColor(scenario.category);

                    return (
                      <motion.div
                        key={scenario.id}
                        layout
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: index * 0.045, duration: 0.28, ease: "easeOut" }}
                        whileHover={{ y: -5, transition: { duration: 0.15 } }}
                      >
                        {(() => {
                          const prereqs = scenario.prerequisites ?? [];
                          const unmet = prereqs.filter(p => !completedIds.includes(p as never));
                          const isLocked = unmet.length > 0;
                          return (
                        <div className={`group relative h-full overflow-hidden rounded-2xl border bg-gradient-to-br from-card/80 to-card/50 p-5 shadow-sm transition-all duration-200 hover:shadow-lg ${isLocked ? "border-slate-700/50 hover:border-slate-600/60 hover:shadow-slate-500/5" : "border-border hover:border-sky-400/30 hover:shadow-sky-500/10"}`}>
                          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-sky-500/8 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                          <div className="relative space-y-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-background/40">
                                <Icon className={`h-5 w-5 ${iconColor}`} aria-hidden="true" />
                              </div>
                              <div className="flex flex-col items-end gap-1.5">
                                <div className="flex gap-1.5">
                                  <Badge variant="secondary" className="text-xs">+{scenario.xpReward} XP</Badge>
                                  {scenario.modality && scenario.modality !== "canvas" && (
                                    <Badge className="text-xs bg-sky-500/10 text-sky-200 border border-sky-400/40 hover:bg-sky-500/10">
                                      {scenario.modality === "slider" ? "Sliders"
                                        : scenario.modality === "dnd" ? "Drag & Drop"
                                        : scenario.modality === "quiz" ? "Quiz"
                                        : null}
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex gap-1.5">
                                  <Badge className={difficultyClass[difficulty]}>{difficulty}</Badge>
                                  <Badge variant="outline" className="gap-1 text-xs text-muted-foreground">
                                    <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                                    {estimatedTime}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div>
                              <h3 className="text-base font-semibold leading-snug">{scenario.title}</h3>
                              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{scenario.description}</p>
                            </div>
                            {isLocked && (
                              <div className="flex items-center gap-1.5 rounded-md border border-slate-600/40 bg-slate-800/50 px-2.5 py-1.5 text-xs text-slate-400">
                                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span>Complete <span className="text-slate-300">{scenarios.find(s => s.id === unmet[0])?.title ?? unmet[0]}</span> first</span>
                              </div>
                            )}
                            <div className="rounded-xl border border-border bg-background/40 p-3">
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                                Objectives
                              </p>
                              <ul className="mt-2 space-y-1.5 text-sm">
                                {scenario.objectives.slice(0, 2).map((obj, i) => {
                                  const label = typeof obj === "string" ? obj : obj.label;
                                  const key = typeof obj === "string" ? `obj-${i}` : obj.id;
                                  return (
                                  <li key={key} className="flex gap-2">
                                    <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300/70" aria-hidden="true" />
                                    <span className="min-w-0 flex-1 text-muted-foreground">{label}</span>
                                  </li>
                                  );
                                })}
                              </ul>
                            </div>
                            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                              <Button className="w-full" variant={isLocked ? "outline" : "default"} onClick={() => handleSelect(scenario)}>
                                {isLocked ? "Start Anyway →" : "Start Challenge →"}
                              </Button>
                            </motion.div>
                          </div>
                        </div>
                          );
                        })()}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
});
