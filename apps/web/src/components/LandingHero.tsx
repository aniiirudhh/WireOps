import { memo } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Boxes, BrainCircuit, Cloud, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketingStrip } from "@/components/MarketingStrip";

interface LandingHeroProps {
  onGetStarted: () => void;
}

const features = [
  {
    icon: Cloud,
    color: "text-sky-300",
    borderColor: "border-sky-400/20",
    bgColor: "bg-sky-500/5",
    title: "Cloud Infra",
    description: "AWS, GCP, Azure simulations with cost & uptime gates"
  },
  {
    icon: BrainCircuit,
    color: "text-fuchsia-300",
    borderColor: "border-fuchsia-400/20",
    bgColor: "bg-fuchsia-500/5",
    title: "AI & MLOps",
    description: "Model deployment, drift detection, retraining loops"
  },
  {
    icon: Boxes,
    color: "text-emerald-300",
    borderColor: "border-emerald-400/20",
    bgColor: "bg-emerald-500/5",
    title: "Docker & K8s",
    description: "Container orchestration, scaling, and health checks"
  }
] as const;

export const LandingHero = memo(function LandingHero({ onGetStarted }: LandingHeroProps) {
  return (
    <main className="relative flex min-h-[calc(100vh-64px)] flex-col overflow-hidden bg-gradient-to-br from-sky-500/5 via-transparent to-fuchsia-500/5">
      {/* Ambient blobs */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-fuchsia-500/10 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/5 blur-3xl" />

      <div className="relative mx-auto flex flex-1 items-center px-4 py-12 md:px-8">
      <div className="grid w-full max-w-[1200px] mx-auto items-center gap-12 md:grid-cols-2">
        {/* Left: hero copy */}
        <div className="flex flex-col">
          {/* Logo row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0, duration: 0.35, ease: "easeOut" }}
            className="flex items-center gap-2"
          >
            <div className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card/60">
              <Sparkles className="h-4 w-4 text-sky-300" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-muted-foreground">WireOps</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.35, ease: "easeOut" }}
            className="mt-6 text-4xl font-bold leading-tight tracking-tight md:text-5xl"
          >
            <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
              Build. Simulate.
            </span>
            <br />
            Level Up.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.35, ease: "easeOut" }}
            className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground"
          >
            Drag nodes, tune sliders, and earn XP as you master Cloud, DevOps, and AI/ML workflows — all in the browser.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.35, ease: "easeOut" }}
            className="mt-8"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Button
                size="lg"
                className="w-full gap-2 text-base sm:w-auto sm:min-w-[200px]"
                onClick={onGetStarted}
              >
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </motion.div>
          </motion.div>

          {/* Footnote */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.3 }}
            className="mt-4 text-xs text-muted-foreground/50"
          >
            Free · Client-side only · No account required
          </motion.p>
        </div>

        {/* Right: feature cards (desktop only) */}
        <div className="hidden flex-col gap-4 md:flex">
          {features.map(({ icon: Icon, color, borderColor, bgColor, title, description }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 + i * 0.08, duration: 0.35, ease: "easeOut" }}
              className={`flex items-start gap-4 rounded-xl border ${borderColor} ${bgColor} px-5 py-4`}
            >
              <div className={`mt-0.5 shrink-0 ${color}`}>
                <Icon className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      </div>

      {/* Marketing strip — pinned to the bottom of the hero */}
      <div className="relative mt-auto">
        <MarketingStrip />
      </div>
    </main>
  );
});
