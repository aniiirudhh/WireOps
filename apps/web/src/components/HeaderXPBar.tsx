import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { XP_LEVELS } from "@wireops/core";

interface HeaderXPBarProps {
  xp: number;
  level: string;
}

export function HeaderXPBar({ xp, level }: HeaderXPBarProps) {
  const prevXpRef = useRef(xp);
  const [isGlowing, setIsGlowing] = useState(false);

  // Compute progress within current level
  const currentLevelIndex = XP_LEVELS.reduce((idx, entry, i) => (xp >= entry.minXp ? i : idx), 0);
  const nextThreshold = XP_LEVELS[currentLevelIndex + 1]?.minXp;
  const currentThreshold = XP_LEVELS[currentLevelIndex]?.minXp ?? 0;
  const fallbackGoal = XP_LEVELS[XP_LEVELS.length - 1]?.minXp ?? 1;
  const goal = nextThreshold !== undefined ? nextThreshold - currentThreshold : fallbackGoal;
  const current = Math.min(Math.max(0, xp - currentThreshold), goal);
  const progressPercent = goal > 0 ? (current / goal) * 100 : 100;

  useEffect(() => {
    if (xp > prevXpRef.current) {
      setIsGlowing(true);
      const timer = window.setTimeout(() => setIsGlowing(false), 1400);
      prevXpRef.current = xp;
      return () => window.clearTimeout(timer);
    }
    prevXpRef.current = xp;
  }, [xp]);

  return (
    <div className="border-t border-border/40 bg-background/30 px-4 py-2">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 md:px-6">
        {/* Level label */}
        <span className="w-28 shrink-0 truncate text-xs text-muted-foreground" aria-label="Current level">
          {level}
        </span>

        {/* Bar track */}
        <div
          className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800/70"
          role="progressbar"
          aria-valuenow={Math.round(progressPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="XP progress"
        >
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400"
            animate={{
              width: `${progressPercent}%`,
              boxShadow: isGlowing
                ? "0 0 10px rgba(56,189,248,0.95), 0 0 22px rgba(56,189,248,0.55)"
                : "0 0 5px rgba(56,189,248,0.35)"
            }}
            transition={{ type: "spring", stiffness: 80, damping: 18 }}
          />
        </div>

        {/* XP counter — re-animates on each XP change */}
        <motion.span
          key={xp}
          initial={{ scale: 1.25, color: "rgb(56,189,248)" }}
          animate={{ scale: 1, color: "rgb(100,116,139)" }}
          transition={{ duration: 0.45 }}
          className="w-24 shrink-0 text-right text-xs font-medium tabular-nums"
          aria-live="polite"
        >
          {current} / {goal} XP
        </motion.span>
      </div>
    </div>
  );
}
