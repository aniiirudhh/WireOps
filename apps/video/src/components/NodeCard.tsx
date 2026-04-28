import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS } from "../constants/colors";
import { springConfig } from "../utils/springConfig";

interface Props {
  label: string;
  sublabel?: string;
  icon: string;
  x: number;
  y: number;
  entryFrame: number;
  color?: string;
}

export const NodeCard: React.FC<Props> = ({
  label,
  sublabel,
  icon,
  x,
  y,
  entryFrame,
  color = COLORS.cyan,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - entryFrame;

  const scale = spring({
    frame: localFrame,
    fps,
    config: springConfig.snappy,
    durationInFrames: 30,
  });

  const opacity = interpolate(localFrame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (localFrame < 0) return null;

  return (
    <g transform={`translate(${x}, ${y})`}>
      <g transform={`scale(${scale})`} style={{ transformOrigin: "center" }}>
        <rect
          x={-56}
          y={-32}
          width={112}
          height={64}
          rx={10}
          fill="rgba(15,23,42,0.9)"
          stroke={color}
          strokeWidth={1.5}
          opacity={opacity}
          filter={`drop-shadow(0 0 8px ${color}40)`}
        />
        <rect
          x={-56}
          y={-32}
          width={112}
          height={4}
          rx={2}
          fill={color}
          opacity={opacity * 0.7}
        />
        <text
          x={0}
          y={-8}
          textAnchor="middle"
          fontSize={18}
          opacity={opacity}
        >
          {icon}
        </text>
        <text
          x={0}
          y={10}
          textAnchor="middle"
          fontSize={11}
          fontWeight={600}
          fontFamily="ui-sans-serif, system-ui, sans-serif"
          fill={COLORS.foreground}
          opacity={opacity}
          letterSpacing="-0.01em"
        >
          {label}
        </text>
        {sublabel && (
          <text
            x={0}
            y={23}
            textAnchor="middle"
            fontSize={9}
            fontFamily="ui-monospace, Menlo, monospace"
            fill={color}
            opacity={opacity * 0.8}
          >
            {sublabel}
          </text>
        )}
      </g>
    </g>
  );
};
