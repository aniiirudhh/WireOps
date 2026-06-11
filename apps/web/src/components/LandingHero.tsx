import { memo, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Boxes,
  BrainCircuit,
  Cloud,
  GitBranch,
  Layers,
  Network,
  Shield,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { XP_LEVELS, useAuthStore, useProgressStore, useScenarioStore } from "@wireops/core";
import { SCENARIOS } from "@wireops/scenarios";
import { AmbientBg } from "@/components/AmbientBg";
import { useScenarioNavigation } from "@/hooks/useScenarioNavigation";

interface LandingHeroProps {
  onGetStarted: () => void;
  onTryDemo: () => void;
}

const ICONS: Record<string, LucideIcon> = {
  cloud: Cloud,
  brain: BrainCircuit,
  box: Boxes,
  flow: GitBranch,
  shield: Shield,
  net: Network,
  layer: Layers,
  bolt: Zap,
};

const FEATURES = [
  { icon: "cloud", color: "#4FC3E0", t: "Cloud Infra", d: "AWS, GCP, Azure simulations with cost & uptime gates" },
  { icon: "brain", color: "#A47DE8", t: "AI & MLOps", d: "Model deployment, drift detection, retraining loops" },
  { icon: "box", color: "#4ADE80", t: "Docker & K8s", d: "Container orchestration, scaling, and health checks" },
] as const;

const STRIP_ITEMS = [
  "End-to-End Pipelines", "Docker & Kubernetes Deployments", "MLOps Mastery",
  "Metrics & Validation", "Earn XP & Unlock Badges", "Share Scenarios via URL",
  "Cost & Uptime Gates", "Model Drift Replays",
];

// Real category -> design accent + icon (matches ScenarioPicker mapping).
const CATEGORY_META: Record<string, { color: string; icon: string; label: string }> = {
  cloud: { color: "#4FC3E0", icon: "cloud", label: "Cloud" },
  mlops: { color: "#A47DE8", icon: "brain", label: "MLOps" },
  "docker-k8s": { color: "#4ADE80", icon: "box", label: "Docker/K8s" },
  networking: { color: "#5B9CFF", icon: "net", label: "Networking" },
  cicd: { color: "#E8995E", icon: "flow", label: "CI/CD" },
  security: { color: "#E87676", icon: "shield", label: "Security" },
  "platform-engineering": { color: "#5EE8C0", icon: "layer", label: "Platform" },
  challenges: { color: "#E8C85E", icon: "bolt", label: "Challenges" },
};

function catMeta(category: string) {
  return CATEGORY_META[category] ?? { color: "#4FC3E0", icon: "cloud", label: category };
}

function getDifficulty(xpReward: number, difficulty?: string): "Easy" | "Medium" | "Hard" {
  if (difficulty === "beginner") return "Easy";
  if (difficulty === "intermediate") return "Medium";
  if (difficulty === "advanced") return "Hard";
  if (xpReward >= 240) return "Hard";
  if (xpReward >= 170) return "Medium";
  return "Easy";
}

function getEstimatedTime(xpReward: number): string {
  if (xpReward >= 240) return "15-20m";
  if (xpReward >= 170) return "10-15m";
  return "5-10m";
}

// Real progression tiers — sourced from XP_LEVELS (no fabricated levels).
const LEVEL_PATH = XP_LEVELS.map((tier, i) => ({
  tier: i + 1,
  name: tier.label,
  minXp: tier.minXp,
}));

function diffStyle(diff: string) {
  if (diff === "Easy") return { background: "rgba(74,222,128,0.12)", color: "var(--green)", border: "1px solid currentColor" };
  if (diff === "Medium") return { background: "rgba(232,153,94,0.14)", color: "var(--orange)", border: "1px solid currentColor" };
  return { background: "rgba(232,118,118,0.14)", color: "var(--red)", border: "1px solid currentColor" };
}

function HeroPreview() {
  const [t, setT] = useState(0);
  useEffect(() => {
    const i = window.setInterval(() => setT((v) => v + 1), 1600);
    return () => window.clearInterval(i);
  }, []);
  return (
    <div className="preview-card">
      <div className="preview-head">
        <div className="preview-tabs">
          <div className="preview-tab active">scenario.wire</div>
          <div className="preview-tab">metrics</div>
          <div className="preview-tab">logs</div>
        </div>
        <div className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>canary · 23%</div>
      </div>
      <div className="preview-canvas">
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} viewBox="0 0 400 300" preserveAspectRatio="none">
          <defs>
            <linearGradient id="wo-pw" x1="0" x2="1">
              <stop offset="0" stopColor="#4FC3E0" stopOpacity="0.2" />
              <stop offset="1" stopColor="#4FC3E0" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <path className="flow-wire" d="M70 60 C 140 60, 140 150, 200 150" stroke="url(#wo-pw)" strokeWidth="1.5" fill="none" />
          <path className="flow-wire" style={{ animationDelay: "-0.4s" }} d="M200 150 C 260 150, 260 80, 330 80" stroke="url(#wo-pw)" strokeWidth="1.5" fill="none" />
          <path className="flow-wire" style={{ animationDelay: "-0.8s" }} d="M200 150 C 260 150, 260 220, 330 220" stroke="url(#wo-pw)" strokeWidth="1.5" fill="none" />
          <path className="flow-wire" style={{ animationDelay: "-0.2s" }} d="M70 240 C 140 240, 140 150, 200 150" stroke="url(#wo-pw)" strokeWidth="1.5" fill="none" />
        </svg>
        <div className="node" style={{ left: "8%", top: "15%" }}><span className="dot" style={{ background: "#4FC3E0" }} />ingress</div>
        <div className="node" style={{ left: "8%", top: "75%" }}><span className="dot" style={{ background: "#5B9CFF" }} />auth-svc</div>
        <div className="node router-node" style={{ left: "50%", top: "50%", transform: "translate(-50%,-50%)", borderColor: "rgba(79,195,224,0.55)", background: "#102230", zIndex: 2 }}>
          <span className="dot" style={{ background: "#4FC3E0", boxShadow: "0 0 8px #4FC3E0" }} />router
        </div>
        <div className="node" style={{ left: "78%", top: "22%" }}><span className="dot" style={{ background: "#4ADE80" }} />checkout v2</div>
        <div className="node" style={{ left: "78%", top: "68%" }}><span className="dot" style={{ background: "#A47DE8" }} />checkout v1</div>
      </div>
      <div className="preview-stats">
        <div className="preview-stat"><div className="lab">p95 latency</div><div className="val" style={{ color: "var(--green)" }}>184<span style={{ fontSize: 11, color: "var(--ink-3)" }}>ms</span></div></div>
        <div className="preview-stat"><div className="lab">error rate</div><div className="val">0.{6 + (t % 3)}<span style={{ fontSize: 11, color: "var(--ink-3)" }}>%</span></div></div>
        <div className="preview-stat"><div className="lab">xp gained</div><div className="val" style={{ color: "var(--cyan)" }}>+240</div></div>
      </div>
    </div>
  );
}

export const LandingHero = memo(function LandingHero({ onGetStarted, onTryDemo }: LandingHeroProps) {
  const scenarioCount = useScenarioStore((s) => Object.keys(s.catalog).length);
  const xp = useProgressStore((s) => s.xp);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { navigateToScenario } = useScenarioNavigation();
  const currentTierIdx = LEVEL_PATH.reduce((acc, t, i) => (xp >= t.minXp ? i : acc), 0);

  // Real featured scenarios from the catalog (first 8 visible).
  const featured = SCENARIOS.filter((s) => !s.hidden).slice(0, 8);

  const pickScenario = (scenario: (typeof SCENARIOS)[number]) => {
    if (isAuthenticated) navigateToScenario(scenario);
    else onGetStarted();
  };

  const stats = [
    { n: String(scenarioCount), l: "Scenarios" },
    { n: "4", l: "Problem types" },
    { n: "8", l: "Categories" },
    { n: "100%", l: "Client-side" },
  ];

  return (
    <main className="app" style={{ position: "relative" }}>
      <AmbientBg />

      {/* Hero */}
      <section className="hero-wrap">
        <div className="hero">
          <div className="hero-grid">
            <div>
              <div className="hero-eyebrow">
                <span className="dot"><Zap className="h-3 w-3" aria-hidden="true" /></span>
                <span>WireOps · <strong>Gamified Cloud · AI/ML Simulations</strong></span>
              </div>
              <h1 className="hero-title">
                <span className="grad">Build. Simulate.</span><br />
                <span>Level Up.</span>
              </h1>
              <p className="hero-sub">
                Drag nodes, tune sliders, and earn XP as you master Cloud, DevOps,
                and AI/ML workflows — all in the browser. No YAML tears required.
              </p>
              <div className="hero-ctas">
                <button className="btn btn-primary btn-lg" onClick={onTryDemo}>
                  Try it now — no signup <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button className="btn btn-lg" onClick={onGetStarted}>
                  Sign in
                </button>
              </div>
              <div className="hero-meta">
                <span><span className="pulse" /> Runs 100% in your browser</span>
                <span>•</span>
                <span>Free · Client-side only · No account required</span>
              </div>
            </div>
            <div className="hero-preview">
              <HeroPreview />
              <div className="feat-stack" style={{ marginTop: 18 }}>
                {FEATURES.map((f) => {
                  const Icon = ICONS[f.icon] ?? ArrowRight;
                  return (
                    <div className="feat-row" key={f.t}>
                      <div className="feat-icon" style={{ background: `color-mix(in oklab, ${f.color} 18%, transparent)`, color: f.color, border: `1px solid color-mix(in oklab, ${f.color} 35%, transparent)` }}>
                        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                      </div>
                      <div className="feat-body">
                        <div className="feat-t">{f.t}</div>
                        <div className="feat-d">{f.d}</div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee strip */}
      <div className="strip">
        <div className="strip-track">
          {[...STRIP_ITEMS, ...STRIP_ITEMS].map((s, i) => (
            <span key={i} className="strip-item"><strong>›</strong> {s}</span>
          ))}
        </div>
      </div>

      {/* Stats band */}
      <section className="stats-band">
        {stats.map((s) => (
          <div className="stat-card" key={s.l}>
            <div className="num">{s.n}</div>
            <div className="lab">{s.l}</div>
          </div>
        ))}
      </section>

      {/* Featured scenarios */}
      <section className="section">
        <div className="section-head">
          <div>
            <div className="section-tag">› Featured scenarios</div>
            <h2 className="section-title">Learn by rewiring real systems.</h2>
            <p className="section-sub">Every scenario ships with a live simulator, scoring gates, and a shareable replay URL.</p>
          </div>
          <button className="btn" onClick={onGetStarted}>Browse all <ArrowRight className="h-3 w-3" aria-hidden="true" /></button>
        </div>
        <div className="scen-grid">
          {featured.map((s) => {
            const meta = catMeta(s.category);
            const Icon = ICONS[meta.icon] ?? ArrowRight;
            const diff = getDifficulty(s.xpReward, s.difficulty);
            return (
              <button className="scen-card" key={s.id} onClick={() => pickScenario(s)} style={{ ["--c" as string]: meta.color, textAlign: "left" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, display: "grid", placeItems: "center", background: `color-mix(in oklab, ${meta.color} 16%, transparent)`, color: meta.color, border: `1px solid color-mix(in oklab, ${meta.color} 30%, transparent)` }}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="mono" style={{ fontSize: 10, color: "var(--ink-3)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{meta.label}</span>
                </div>
                <div className="diff" style={diffStyle(diff)}>{diff}</div>
                <h4>{s.title}</h4>
                <p>{s.description}</p>
                <div className="foot">
                  <span>+{s.xpReward} XP</span>
                  <span>≈ {getEstimatedTime(s.xpReward)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Level path */}
      <section className="section">
        <div className="section-head">
          <div>
            <div className="section-tag">› The path</div>
            <h2 className="section-title">Cadet to legend, one wire at a time.</h2>
            <p className="section-sub">XP compounds across categories. Every few levels unlocks a harder scenario tier and a new badge.</p>
          </div>
        </div>
        <div className="path-wrap card card-pad">
          <div className="path-row">
            <div className="path-line" style={{ left: "7%", right: "7%" }} />
            {LEVEL_PATH.map((n, i) => (
              <div
                key={n.name}
                className={`path-node ${i < currentTierIdx ? "done" : ""} ${i === currentTierIdx && xp > 0 ? "current" : ""}`}
              >
                <div className="ring">{n.tier}</div>
                <div className="lab">{n.name}<br /><span className="mono" style={{ fontSize: 10, color: "var(--ink-3)" }}>{n.minXp}+ XP</span></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ textAlign: "center", maxWidth: 820 }}>
        <div className="section-tag">› Ready?</div>
        <h2 className="section-title" style={{ fontSize: 44, marginBottom: 14 }}>Your first +100 XP is one click away.</h2>
        <p className="section-sub" style={{ margin: "0 auto 26px" }}>
          No signup. No cloud bill. Pick a username, break something in a sandbox, and walk away a level higher.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn-primary btn-lg" onClick={onGetStarted}>Start learning <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></button>
        </div>
      </section>

      <footer style={{ borderTop: "1px solid var(--line)", padding: "30px 28px", textAlign: "center", fontSize: 12, color: "var(--ink-3)" }}>
        <div style={{ maxWidth: 1240, margin: "0 auto", display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
          <span>WireOps · client-side learning sandbox</span>
          <Link to="/privacy" style={{ color: "inherit" }}>Privacy</Link>
          <Link to="/terms" style={{ color: "inherit" }}>Terms</Link>
        </div>
      </footer>
    </main>
  );
});
