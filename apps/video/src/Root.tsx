import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { TOTAL_FRAMES, FPS } from "./constants/timing";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="WireOpsVideo"
      component={Video}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};
