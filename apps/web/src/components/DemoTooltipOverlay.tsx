import { memo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DemoTooltipOverlayProps {
  visible: boolean;
  onDismiss: () => void;
}

const steps = [
  {
    icon: Sparkles,
    iconColor: "text-sky-300",
    title: "Connect the nodes",
    body: "Drag from a node's handle to connect it to another. Wire up all three nodes to complete the topology.",
    cta: "Next →",
    visual: (
      <svg viewBox="0 0 120 48" className="w-28 opacity-80" aria-hidden="true">
        <circle cx="18" cy="24" r="10" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
        <circle cx="18" cy="24" r="3" fill="#38bdf8" />
        <circle cx="102" cy="24" r="10" fill="none" stroke="#a78bfa" strokeWidth="1.5" />
        <circle cx="102" cy="24" r="3" fill="#a78bfa" />
        <line x1="28" y1="24" x2="92" y2="24" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="5 3">
          <animate attributeName="stroke-dashoffset" values="0;-16" dur="1.2s" repeatCount="indefinite" />
        </line>
        <polygon points="92,20 102,24 92,28" fill="#38bdf8" opacity="0.8" />
      </svg>
    )
  },
  {
    icon: Zap,
    iconColor: "text-amber-300",
    title: "Validate your setup",
    body: "Once everything is connected, hit Validate to check your work and earn XP.",
    cta: "Got it →",
    visual: (
      <motion.div
        animate={{ scale: [1, 1.05, 1], boxShadow: ["0 0 0px #f59e0b00", "0 0 14px #f59e0b66", "0 0 0px #f59e0b00"] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-4 py-1.5 text-sm font-semibold text-amber-200"
      >
        Validate ✓
      </motion.div>
    )
  }
];

export const DemoTooltipOverlay = memo(function DemoTooltipOverlay({
  visible,
  onDismiss
}: DemoTooltipOverlayProps) {
  const [step, setStep] = useState<0 | 1>(0);

  const current = steps[step] as (typeof steps)[number];
  const Icon = current.icon;

  function handleCta() {
    if (step === 0) {
      setStep(1);
    } else {
      setStep(0);
      onDismiss();
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-8 left-1/2 z-50 w-[340px] -translate-x-1/2 overflow-hidden rounded-2xl border border-sky-400/25 bg-card/90 shadow-xl shadow-black/30 backdrop-blur-md"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex flex-col gap-3 px-5 py-4"
            >
              {/* Header */}
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 shrink-0 ${current.iconColor}`} aria-hidden="true" />
                <span className="text-sm font-semibold text-foreground">{current.title}</span>
              </div>

              {/* Visual */}
              <div className="flex justify-center py-1">{current.visual}</div>

              {/* Body */}
              <p className="text-xs leading-relaxed text-muted-foreground">{current.body}</p>

              {/* Footer */}
              <div className="flex items-center justify-between pt-1">
                {/* Step dots */}
                <div className="flex gap-1.5">
                  {steps.map((_, i) => (
                    <span
                      key={i}
                      className={`inline-block h-1.5 rounded-full transition-all duration-200 ${i === step ? "w-4 bg-sky-400" : "w-1.5 bg-slate-600"}`}
                    />
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCta}
                  className="h-7 px-3 text-xs font-medium text-sky-300 hover:text-sky-200"
                >
                  {current.cta}
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
});
