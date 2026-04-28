import React from "react";
import { useCurrentFrame } from "remotion";
import { GlassmorphicPanel } from "./GlassmorphicPanel";
import { SliderControl } from "./SliderControl";
import { COLORS } from "../constants/colors";

export const SliderPanel: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <GlassmorphicPanel width={480} height={300} style={{ padding: 32 }}>
      <div
        style={{
          marginBottom: 24,
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: COLORS.cyan,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            fontWeight: 600,
            marginBottom: 4,
          }}
        >
          Auto Scaling — Configure Parameters
        </div>
        <div style={{ fontSize: 18, color: COLORS.foreground, fontWeight: 700 }}>
          Production Fleet
        </div>
      </div>

      <SliderControl
        label="Min Instances"
        unit=""
        min={1}
        max={10}
        targetValue={3}
        frame={frame}
        startFrame={10}
        color={COLORS.cyan}
      />
      <SliderControl
        label="Max Instances"
        unit=""
        min={3}
        max={50}
        targetValue={24}
        frame={frame}
        startFrame={25}
        color={COLORS.indigo}
      />
      <SliderControl
        label="Cooldown Period"
        unit="s"
        min={60}
        max={600}
        targetValue={300}
        frame={frame}
        startFrame={40}
        color={COLORS.amber}
      />
    </GlassmorphicPanel>
  );
};
