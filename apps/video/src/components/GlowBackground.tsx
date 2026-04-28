import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { COLORS } from "../constants/colors";

interface Props {
  animated?: boolean;
}

export const GlowBackground: React.FC<Props> = ({ animated = false }) => {
  const frame = useCurrentFrame();
  const pulse = animated
    ? interpolate(Math.sin(frame / 40), [-1, 1], [0.8, 1.2])
    : 1;

  return (
    <AbsoluteFill
      style={{
        background: `
          radial-gradient(ellipse 80% 60% at 20% 30%, rgba(14,165,233,${0.14 * pulse}) 0%, transparent 70%),
          radial-gradient(ellipse 60% 50% at 80% 70%, rgba(99,102,241,${0.10 * pulse}) 0%, transparent 65%),
          radial-gradient(ellipse 100% 80% at 50% 0%, rgba(14,165,233,0.05) 0%, transparent 60%),
          linear-gradient(160deg, #0a0f1e 0%, #020817 40%, #060d1a 100%)
        `,
      }}
    />
  );
};
