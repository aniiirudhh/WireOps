import { memo, useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  Share2,
  Building2,
  Scale,
  ArrowRight,
  BookOpen,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/telemetry";
import type { ScenarioIntegration } from "@wireops/scenarios";

export interface DebriefRecommendation {
  title: string;
  /** One-line reason copy from the recommender. */
  reason: string;
  onGo: () => void;
}

interface DebriefPanelProps {
  integration: ScenarioIntegration;
  scenarioTitle: string;
  xpEarned: number;
  totalXp: number;
  level: string;
  username: string | null;
  shareUrl: string;
  onNextScenario?: (() => void) | undefined;
  onBackToPicker: () => void;
  /** Compact summary lines of what the user built/answered, shown collapsibly. */
  reviewLines?: string[] | undefined;
  /** Rule-based "Recommended next" card (PRD 3.2). Button only, never auto-navigates. */
  recommendation?: DebriefRecommendation | undefined;
}

function buildShareText(scenarioTitle: string, xpEarned: number, level: string): string {
  return `Just completed "${scenarioTitle}" on WireOps — earned ${xpEarned} XP (Level: ${level}). Practice cloud architecture, Kubernetes, DevOps, and AI/ML simulations.`;
}

export const DebriefPanel = memo(function DebriefPanel({
  integration,
  scenarioTitle,
  xpEarned,
  totalXp,
  level,
  username,
  shareUrl,
  onNextScenario,
  onBackToPicker,
  reviewLines,
  recommendation,
}: DebriefPanelProps) {
  const shareText = buildShareText(scenarioTitle, xpEarned, level);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Impression telemetry, deduped per debrief OPEN. The ref resets whenever
  // the recommendation goes away (debrief closed / no rec), so the dedupe
  // works whether the panel is unmounted or merely hidden between opens.
  const impressionTracked = useRef(false);
  useEffect(() => {
    if (!recommendation) {
      impressionTracked.current = false;
      return;
    }
    if (!impressionTracked.current) {
      impressionTracked.current = true;
      trackEvent("recommendation_shown_debrief");
    }
  }, [recommendation]);

  const handleRecommendationGo = useCallback(() => {
    trackEvent("recommendation_click_debrief");
    recommendation?.onGo();
  }, [recommendation]);

  const handleShareLinkedIn = useCallback(() => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}&summary=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }, [shareUrl, shareText]);

  const handleShareX = useCallback(() => {
    const url = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }, [shareUrl, shareText]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="h-[70vh] overflow-y-auto rounded-2xl border border-border bg-card/95 p-6 shadow-xl backdrop-blur-md"
    >
      {/* Completion header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-400/30 bg-emerald-500/10">
          <CheckCircle2 className="h-6 w-6 text-emerald-400" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Scenario Complete
          </p>
          <h2 className="text-lg font-semibold leading-tight">{scenarioTitle}</h2>
        </div>
      </div>

      {/* XP stats */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-background/60 p-3 text-center">
          <p className="text-xl font-bold text-sky-300">+{xpEarned}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">XP Earned</p>
        </div>
        <div className="rounded-xl border border-border bg-background/60 p-3 text-center">
          <p className="text-xl font-bold">{totalXp}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Total XP</p>
        </div>
        <div className="rounded-xl border border-border bg-background/60 p-3 text-center">
          <p className="text-sm font-bold leading-tight text-fuchsia-300">{level}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Level</p>
        </div>
      </div>

      {username && (
        <p className="mb-5 text-center text-xs text-muted-foreground">
          Completed by{" "}
          <span className="font-medium text-foreground">{username}</span> on WireOps
        </p>
      )}

      {/* What You Learned */}
      <div className="mb-5 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          What You Learned
        </p>

        <div className="rounded-lg border border-border bg-background/60 px-3 py-2.5">
          <div className="mb-1 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-sky-400" />
            <span className="text-xs font-semibold text-sky-300">Pattern</span>
          </div>
          <p className="text-sm text-foreground/90">{integration.summary}</p>
        </div>

        {integration.real_world && (
          <div className="rounded-lg border border-border bg-background/60 px-3 py-2.5">
            <div className="mb-1 flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-300">Real World</span>
            </div>
            <p className="text-sm text-foreground/80">{integration.real_world}</p>
          </div>
        )}

        {integration.tradeoff && (
          <div className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2.5">
            <div className="mb-1 flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-semibold text-amber-300">Tradeoff</span>
            </div>
            <p className="text-sm text-amber-100/80">{integration.tradeoff}</p>
          </div>
        )}

        {integration.next_step && (
          <div className="rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-2.5">
            <div className="mb-1 flex items-center gap-1.5">
              <ArrowRight className="h-3.5 w-3.5 text-sky-400" />
              <span className="text-xs font-semibold text-sky-300">Next Step</span>
            </div>
            <p className="text-sm text-sky-100/80">{integration.next_step}</p>
          </div>
        )}
      </div>

      {/* Review what you built */}
      {reviewLines && reviewLines.length > 0 && (
        <div className="mb-5 rounded-lg border border-border bg-background/60">
          <button
            type="button"
            aria-expanded={reviewOpen}
            onClick={() => setReviewOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-fuchsia-400" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Review what you built
              </span>
            </span>
            {reviewOpen ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            )}
          </button>
          {reviewOpen && (
            <ul className="space-y-1 border-t border-border px-3 py-2.5">
              {reviewLines.map((line) => (
                <li key={line} className="text-sm text-foreground/80">
                  {line}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Recommended next (PRD 3.2) */}
      {recommendation && (
        <div
          className="mb-5 rounded-lg border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-2.5"
          data-testid="debrief-recommendation"
        >
          <div className="mb-1 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-fuchsia-400" aria-hidden="true" />
            <span className="text-xs font-semibold text-fuchsia-300">Recommended next</span>
          </div>
          <p className="text-sm font-medium text-foreground/90">{recommendation.title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{recommendation.reason}</p>
          <Button
            size="sm"
            variant="outline"
            className="mt-2 gap-1.5 border-fuchsia-400/40 text-fuchsia-300 hover:bg-fuchsia-500/10"
            onClick={handleRecommendationGo}
          >
            Start scenario
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      )}

      {/* Share */}
      <div className="mb-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Share your achievement
        </p>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 gap-1.5 border-sky-500/40 text-sky-300 hover:bg-sky-500/10"
            onClick={handleShareLinkedIn}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            LinkedIn
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="flex-1 gap-1.5 border-slate-400/40 hover:bg-slate-500/10"
            onClick={handleShareX}
          >
            <Share2 className="h-3.5 w-3.5" />
            Share on X
          </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1"
          onClick={onBackToPicker}
        >
          Back to Scenarios
        </Button>
        {/* Legacy next-scenario CTA — suppressed when the recommendation card
            already offers a destination, so the debrief shows a single CTA. */}
        {onNextScenario && !recommendation && (
          <Button
            size="sm"
            className="flex-1 gap-1.5 bg-sky-600 hover:bg-sky-500 text-white"
            onClick={onNextScenario}
          >
            Next Scenario
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </motion.div>
  );
});
