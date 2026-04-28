import React from "react";
import { interpolate } from "remotion";
import { COLORS } from "../constants/colors";

interface Props {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  frame: number;
  startFrame: number;
  duration?: number;
  color?: string;
}

export const AnimatedEdge: React.FC<Props> = ({
  x1,
  y1,
  x2,
  y2,
  frame,
  startFrame,
  duration = 30,
  color = COLORS.cyan,
}) => {
  const localFrame = frame - startFrame;
  const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);

  const progress = interpolate(localFrame, [0, duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacity = interpolate(localFrame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const dashOffset = length * (1 - progress);

  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - 30;
  const d = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
  const pathLength = length * 1.1;

  return (
    <path
      d={d}
      stroke={color}
      strokeWidth={2}
      fill="none"
      opacity={opacity}
      strokeDasharray={pathLength}
      strokeDashoffset={dashOffset}
      strokeLinecap="round"
      filter={`drop-shadow(0 0 4px ${color}80)`}
    />
  );
};
