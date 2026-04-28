import React from "react";
import { interpolate } from "remotion";
import { COLORS } from "../constants/colors";

interface Props {
  frame: number;
  triggerFrame: number;
  count?: number;
}

export const ParticleBurst: React.FC<Props> = ({
  frame,
  triggerFrame,
  count = 12,
}) => {
  const localFrame = frame - triggerFrame;
  if (localFrame < 0 || localFrame > 50) return null;

  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const speed = 80 + (i % 3) * 40;
        const progress = interpolate(localFrame, [0, 45], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = interpolate(localFrame, [0, 15, 45], [1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const x = Math.cos(angle) * speed * progress;
        const y = Math.sin(angle) * speed * progress - 40 * progress * progress;
        const size = interpolate(progress, [0, 1], [6, 2]);
        const color = i % 3 === 0 ? COLORS.cyan : i % 3 === 1 ? COLORS.indigo : "#22C55E";

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: size,
              height: size,
              borderRadius: "50%",
              background: color,
              opacity,
              transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              boxShadow: `0 0 6px ${color}`,
            }}
          />
        );
      })}
    </>
  );
};
