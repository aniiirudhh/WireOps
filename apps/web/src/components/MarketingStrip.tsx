import { memo } from "react";
import { motion } from "framer-motion";

const items = [
  { text: "Cloud Infrastructure Simulations", highlight: false },
  { text: "AI/ML End-to-End Pipelines", highlight: true },
  { text: "Docker & Kubernetes Deployments", highlight: false },
  { text: "MLOps Mastery", highlight: true },
  { text: "Metrics & Validation", highlight: false },
  { text: "Earn XP & Unlock Badges", highlight: true },
  { text: "Share Scenarios via URL", highlight: false },
  { text: "Multi-tab Collab", highlight: false },
  { text: "Cost & Uptime Gates", highlight: true },
  { text: "Model Drift Detection", highlight: false },
  { text: "Guided Scenario Objectives", highlight: false },
  { text: "Containerized Rollouts", highlight: true },
];

const Separator = () => (
  <span className="mx-5 text-slate-600/60 select-none" aria-hidden="true">
    •
  </span>
);

function StripContent() {
  return (
    <div className="flex items-center whitespace-nowrap">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span
            className={
              item.highlight
                ? "text-sky-300/80 font-medium"
                : "text-muted-foreground/60"
            }
          >
            {item.text}
          </span>
          <Separator />
        </span>
      ))}
    </div>
  );
}

export const MarketingStrip = memo(function MarketingStrip() {
  return (
    <div className="border-y border-border/20 bg-card/20 backdrop-blur-sm py-2.5 overflow-hidden">
      <motion.div
        className="flex"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: 32,
          repeat: Infinity,
          ease: "linear",
        }}
        aria-hidden="true"
      >
        {/* Render twice for seamless loop */}
        <StripContent />
        <StripContent />
      </motion.div>
    </div>
  );
});
