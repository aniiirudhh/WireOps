import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PRO_SCENARIO_INDEX, type ProScenarioMeta, type ScenarioCard, type ScenarioCategory } from "@wireops/scenarios";
import {
  ArrowRight,
  Boxes,
  BrainCircuit,
  Check,
  Cloud,
  Compass,
  Crown,
  GitBranch,
  GripVertical,
  HelpCircle,
  Info,
  Layers,
  Lock,
  Network,
  Shield,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useEntitlement, useScenarioStore } from "@wireops/core";
import { getScenarioRecommendation } from "@/lib/recommendation";
import { getLoadedProScenario, loadProScenario } from "@/lib/proContent";
import { proDefinitionToCard, proMetasForCategory } from "@/lib/proCatalog";
import { trackEvent } from "@/lib/telemetry";
import { UpgradeDialog } from "@/components/UpgradeDialog";

interface ScenarioPickerProps {
  scenarios: ScenarioCard[];
  categories: ScenarioCategory[];
  onSelect: (scenario: ScenarioCard) => void;
  /** Opens the existing auth flow; forwarded to the upgrade dialog for guests. */
  onRequestSignIn?: () => void;
}

type Difficulty = "Easy" | "Medium" | "Hard";
type Modality = "canvas" | "slider" | "dnd" | "quiz";

const CATEGORY_ICON: Record<string, LucideIcon> = {
  cloud: Cloud,
  mlops: BrainCircuit,
  "docker-k8s": Boxes,
  networking: Network,
  cicd: GitBranch,
  security: Shield,
  "platform-engineering": Layers,
  challenges: Zap,
};

const CATEGORY_COLOR: Record<string, string> = {
  cloud: "#4FC3E0",
  mlops: "#A47DE8",
  "docker-k8s": "#4ADE80",
  networking: "#5B9CFF",
  cicd: "#E8995E",
  security: "#E87676",
  "platform-engineering": "#5EE8C0",
  challenges: "#E8C85E",
};

const MODALITY_META: Record<Modality, { label: string; color: string; icon: LucideIcon }> = {
  canvas: { label: "Canvas", color: "#A47DE8", icon: Workflow },
  slider: { label: "Sliders", color: "#E8995E", icon: Zap },
  dnd: { label: "Drag & Drop", color: "#4ADE80", icon: GripVertical },
  quiz: { label: "Quiz", color: "#4FC3E0", icon: HelpCircle },
};

const DIFFS = ["All", "Easy", "Medium", "Hard"] as const;

function getDifficulty(scenario: ScenarioCard): Difficulty {
  if (scenario.difficulty === "beginner") return "Easy";
  if (scenario.difficulty === "intermediate") return "Medium";
  if (scenario.difficulty === "advanced") return "Hard";
  if (scenario.xpReward >= 240) return "Hard";
  if (scenario.xpReward >= 170) return "Medium";
  return "Easy";
}

function getEstimatedTime(scenario: ScenarioCard): string {
  if (scenario.xpReward >= 240) return "15-20m";
  if (scenario.xpReward >= 170) return "10-15m";
  return "5-10m";
}

function diffColor(d: Difficulty) {
  return d === "Easy" ? "var(--green)" : d === "Medium" ? "var(--orange)" : "var(--red)";
}

function ScenarioGridCard({
  scenario,
  done,
  onPick,
}: {
  scenario: ScenarioCard;
  done: boolean;
  onPick: (s: ScenarioCard) => void;
}) {
  const modality = (scenario.modality ?? "canvas") as Modality;
  const m = MODALITY_META[modality];
  const ModIcon = m.icon;
  const diff = getDifficulty(scenario);
  return (
    <button
      className={`scn-card2 ${done ? "done" : ""}`}
      style={{ ["--c" as string]: m.color, textAlign: "left" }}
      onClick={() => onPick(scenario)}
    >
      <div className="scn-card2-top">
        <span className="scn-modality" style={{ color: m.color }}>
          <ModIcon className="h-3 w-3" aria-hidden="true" /> {m.label}
        </span>
        {done ? (
          <span className="scn-done"><Check className="h-3 w-3" aria-hidden="true" /> Cleared</span>
        ) : (
          <span className="scn-diff" style={{ color: diffColor(diff), borderColor: "currentColor" }}>{diff}</span>
        )}
      </div>
      <h4 className="scn-card2-title">{scenario.title}</h4>
      <p className="scn-card2-blurb">{scenario.description}</p>
      <div className="scn-card2-foot">
        <span className="scn-xp"><Zap className="h-[11px] w-[11px]" aria-hidden="true" /> +{scenario.xpReward} XP</span>
        <span className="scn-time">≈ {getEstimatedTime(scenario)}</span>
        <span className="scn-launch">{done ? "Replay" : "Launch"} <ArrowRight className="h-[11px] w-[11px]" aria-hidden="true" /></span>
      </div>
    </button>
  );
}

type ProCardState = "idle" | "loading" | "error";

// Locked pro card. Metadata only — the definition (scene, criteria, hints)
// is never in the bundle; it is fetched behind the server entitlement check
// when an entitled user picks the card.
function ProScenarioGridCard({
  meta,
  state,
  onPick,
}: {
  meta: ProScenarioMeta;
  state: ProCardState;
  onPick: (meta: ProScenarioMeta) => void;
}) {
  const m = MODALITY_META[meta.modality];
  const ModIcon = m.icon;
  return (
    <button
      className="scn-card2"
      style={{ ["--c" as string]: m.color, textAlign: "left" }}
      onClick={() => onPick(meta)}
      disabled={state === "loading"}
      aria-label={`${meta.title} — Pro scenario`}
    >
      <div className="scn-card2-top">
        <span className="scn-modality" style={{ color: m.color }}>
          <ModIcon className="h-3 w-3" aria-hidden="true" /> {m.label}
        </span>
        <span className="scn-diff" style={{ color: "var(--orange)", borderColor: "currentColor" }}>
          <Crown className="h-3 w-3" aria-hidden="true" /> Pro
        </span>
      </div>
      <h4 className="scn-card2-title">{meta.title}</h4>
      <p className="scn-card2-blurb">{meta.description}</p>
      <div className="scn-card2-foot">
        <span className="scn-xp">
          <Lock className="h-[11px] w-[11px]" aria-hidden="true" /> Locked
        </span>
        <span className="scn-launch">
          {state === "loading" ? "Loading…" : "Unlock"} <ArrowRight className="h-[11px] w-[11px]" aria-hidden="true" />
        </span>
      </div>
      {state === "error" && (
        <span role="alert" style={{ display: "block", marginTop: 6, fontSize: 11, color: "var(--red)" }}>
          Could not load — try again.
        </span>
      )}
    </button>
  );
}

export const ScenarioPicker = memo(function ScenarioPicker({
  scenarios,
  categories,
  onSelect,
  onRequestSignIn,
}: ScenarioPickerProps) {
  const [catId, setCatId] = useState<string>("all");
  const [diff, setDiff] = useState<(typeof DIFFS)[number]>("All");
  const completedIds = useScenarioStore((s) => s.completedScenarioIds);
  const completed = useMemo(() => new Set(completedIds), [completedIds]);

  // Pro locked cards (Task 4.8). `isPro` is a UX gate only — the definition
  // fetch is authorized server-side; a non-entitled click opens the upsell.
  const { isPro } = useEntitlement();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [proStates, setProStates] = useState<Record<string, ProCardState>>({});

  const handleProPick = useCallback(
    async (meta: ProScenarioMeta) => {
      if (!isPro) {
        setUpgradeOpen(true);
        return;
      }
      setProStates((prev) => ({ ...prev, [meta.id]: "loading" }));
      const ok = await loadProScenario(meta.id);
      const definition = ok ? getLoadedProScenario(meta.id) : undefined;
      if (!definition) {
        setProStates((prev) => ({ ...prev, [meta.id]: "error" }));
        return;
      }
      setProStates((prev) => ({ ...prev, [meta.id]: "idle" }));
      // Same path as free cards: hand a full ScenarioCard to onSelect.
      onSelect(proDefinitionToCard(meta, definition));
    },
    [isPro, onSelect]
  );

  // Membership is determined by categories[].scenarios (per project rule), not s.category.
  const visible = useMemo(() => scenarios.filter((s) => !s.hidden), [scenarios]);

  const countFor = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of categories) {
      const proCount = PRO_SCENARIO_INDEX.filter((meta) => meta.category === c.id).length;
      map.set(c.id, (c.scenarios ?? []).filter((s) => !s.hidden).length + proCount);
    }
    return map;
  }, [categories]);

  const filtered = useMemo(() => {
    const base =
      catId === "all"
        ? visible
        : (categories.find((c) => c.id === catId)?.scenarios ?? []).filter((s) => !s.hidden);
    return base.filter((s) => diff === "All" || getDifficulty(s) === diff);
  }, [catId, diff, visible, categories]);

  // Pro content is advanced-track material: surface it under "All" and "Hard".
  const proFiltered = useMemo(
    () => (diff === "All" || diff === "Hard" ? proMetasForCategory(PRO_SCENARIO_INDEX, catId) : []),
    [catId, diff]
  );

  const clearedCount = visible.filter((s) => completed.has(s.id)).length;

  // "Continue your journey" strip (PRD 3.2): only once the user has cleared
  // at least one scenario. Impression tracked once per picker mount.
  const recommendation = useMemo(
    () => (clearedCount > 0 ? getScenarioRecommendation(completedIds) : null),
    [clearedCount, completedIds]
  );
  // Dedupe ref resets whenever the recommendation disappears, so the
  // impression fires once per strip appearance regardless of mount behavior.
  const impressionTracked = useRef(false);
  useEffect(() => {
    if (!recommendation) {
      impressionTracked.current = false;
      return;
    }
    if (!impressionTracked.current) {
      impressionTracked.current = true;
      trackEvent("recommendation_shown_home");
    }
  }, [recommendation]);

  return (
    <div className="dash">
      <div className="dash-head">
        <h1>Scenario library</h1>
        <p>
          Filter by category and difficulty, then open a card to launch its challenge.{" "}
          {clearedCount > 0 && <b style={{ color: "var(--cyan)" }}>{clearedCount} cleared.</b>}
        </p>
      </div>

      {recommendation && (
        <div
          data-testid="picker-recommendation"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 16,
            padding: "10px 14px",
            borderRadius: 12,
            border: "1px solid color-mix(in srgb, var(--cyan) 35%, transparent)",
            background: "color-mix(in srgb, var(--cyan) 8%, transparent)",
          }}
        >
          <Compass className="h-4 w-4" style={{ color: "var(--cyan)", flexShrink: 0 }} aria-hidden="true" />
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--cyan)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Continue your journey
            </div>
            <div style={{ fontSize: 13 }}>
              <b>{recommendation.scenario.title}</b>
              <span style={{ color: "var(--ink-3)" }}> — {recommendation.reasonText}</span>
            </div>
          </div>
          <button
            className="cat-chip on"
            onClick={() => {
              trackEvent("recommendation_click_home");
              onSelect(recommendation.scenario);
            }}
          >
            Jump in <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="picker-filters">
        <div className="cat-chips">
          <button className={`cat-chip ${catId === "all" ? "on" : ""}`} onClick={() => setCatId("all")}>
            <Layers className="h-3 w-3" aria-hidden="true" /> All <span className="cc-count">{visible.length + PRO_SCENARIO_INDEX.length}</span>
          </button>
          {categories.map((c) => {
            const n = countFor.get(c.id) ?? 0;
            if (!n) return null;
            const Icon = CATEGORY_ICON[c.id] ?? Layers;
            const color = CATEGORY_COLOR[c.id] ?? "var(--cyan)";
            return (
              <button
                key={c.id}
                className={`cat-chip ${catId === c.id ? "on" : ""}`}
                style={catId === c.id ? ({ ["--cc" as string]: color }) : undefined}
                onClick={() => setCatId(c.id)}
              >
                <span style={{ color, display: "inline-flex" }}><Icon className="h-3 w-3" aria-hidden="true" /></span>
                {c.label} <span className="cc-count">{n}</span>
              </button>
            );
          })}
        </div>
        <div className="diff-pills">
          {DIFFS.map((d) => (
            <button
              key={d}
              className={`pill ${d === "Easy" ? "easy" : d === "Medium" ? "med" : d === "Hard" ? "hard" : ""} ${diff === d ? "on" : ""}`}
              onClick={() => setDiff(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="scn-grid2">
        {filtered.map((s) => (
          <ScenarioGridCard key={s.id} scenario={s} done={completed.has(s.id)} onPick={onSelect} />
        ))}
        {proFiltered.map((meta) => (
          <ProScenarioGridCard
            key={meta.id}
            meta={meta}
            state={proStates[meta.id] ?? "idle"}
            onPick={(m) => void handleProPick(m)}
          />
        ))}
      </div>

      {filtered.length === 0 && proFiltered.length === 0 && (
        <div className="picker-empty">
          <Info className="h-5 w-5" aria-hidden="true" />
          <div>No scenarios match this filter. Try a different category or difficulty.</div>
        </div>
      )}

      <UpgradeDialog
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        onRequestSignIn={onRequestSignIn}
      />
    </div>
  );
});
