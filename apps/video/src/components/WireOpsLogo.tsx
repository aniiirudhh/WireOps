import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS } from "../constants/colors";
import { springConfig } from "../utils/springConfig";

interface Props {
  size?: "sm" | "md" | "lg";
  animate?: boolean;
}

const SIZES = {
  sm: { text: 28, icon: 32, gap: 10 },
  md: { text: 48, icon: 52, gap: 14 },
  lg: { text: 72, icon: 80, gap: 20 },
};

export const WireOpsLogo: React.FC<Props> = ({ size = "lg", animate = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = SIZES[size];

  const scale = animate
    ? spring({ frame, fps, config: springConfig.gentle, durationInFrames: 45 })
    : 1;
  const opacity = animate ? interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const glowPulse = interpolate(Math.sin(frame / 30), [-1, 1], [0.6, 1]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: s.gap,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "center",
      }}
    >
      <svg width={s.icon} height={s.icon} viewBox="0 0 48 48" fill="none">
        <defs>
          <linearGradient id="logoGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={COLORS.cyan} />
            <stop offset="100%" stopColor={COLORS.indigo} />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect x="4" y="4" width="40" height="40" rx="10" fill="url(#logoGrad)" opacity={0.15} />
        <rect x="4" y="4" width="40" height="40" rx="10" stroke="url(#logoGrad)" strokeWidth="1.5" fill="none" />
        <circle cx="14" cy="24" r="3.5" fill={COLORS.cyan} filter="url(#glow)" opacity={glowPulse} />
        <circle cx="24" cy="14" r="3.5" fill={COLORS.indigo} filter="url(#glow)" />
        <circle cx="34" cy="24" r="3.5" fill={COLORS.cyan} filter="url(#glow)" />
        <circle cx="24" cy="34" r="3.5" fill={COLORS.indigo} filter="url(#glow)" />
        <line x1="14" y1="24" x2="24" y2="14" stroke="url(#logoGrad)" strokeWidth="1.5" opacity={0.7} />
        <line x1="24" y1="14" x2="34" y2="24" stroke="url(#logoGrad)" strokeWidth="1.5" opacity={0.7} />
        <line x1="34" y1="24" x2="24" y2="34" stroke="url(#logoGrad)" strokeWidth="1.5" opacity={0.7} />
        <line x1="24" y1="34" x2="14" y2="24" stroke="url(#logoGrad)" strokeWidth="1.5" opacity={0.7} />
      </svg>
      <span
        style={{
          fontSize: s.text,
          fontWeight: 700,
          fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
          letterSpacing: "-0.03em",
          background: `linear-gradient(135deg, ${COLORS.foreground} 0%, ${COLORS.cyan} 60%, ${COLORS.indigo} 100%)`,
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          filter: `drop-shadow(0 0 ${12 * glowPulse}px ${COLORS.cyanStrong})`,
        }}
      >
        WireOps
      </span>
    </div>
  );
};
