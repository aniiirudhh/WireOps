import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { GlowBackground } from "./components/GlowBackground";
import { S1_LogoReveal } from "./scenes/S1_LogoReveal";
import { S2_PlatformHero } from "./scenes/S2_PlatformHero";
import { S3_CanvasModality } from "./scenes/S3_CanvasModality";
import { S4_SliderModality } from "./scenes/S4_SliderModality";
import { S5_DragAndDrop } from "./scenes/S5_DragAndDrop";
import { S6_XPProgression } from "./scenes/S6_XPProgression";
import { S7_CategoryGrid } from "./scenes/S7_CategoryGrid";
import { S8_CTA } from "./scenes/S8_CTA";
import { SCENE } from "./constants/timing";

export const Video: React.FC = () => {
  return (
    <AbsoluteFill>
      <GlowBackground animated />

      <Sequence from={SCENE.LOGO_REVEAL.start} durationInFrames={SCENE.LOGO_REVEAL.duration}>
        <S1_LogoReveal />
      </Sequence>

      <Sequence from={SCENE.PLATFORM_HERO.start} durationInFrames={SCENE.PLATFORM_HERO.duration}>
        <S2_PlatformHero />
      </Sequence>

      <Sequence from={SCENE.CANVAS_MODALITY.start} durationInFrames={SCENE.CANVAS_MODALITY.duration}>
        <S3_CanvasModality />
      </Sequence>

      <Sequence from={SCENE.SLIDER_MODALITY.start} durationInFrames={SCENE.SLIDER_MODALITY.duration}>
        <S4_SliderModality />
      </Sequence>

      <Sequence from={SCENE.DRAG_AND_DROP.start} durationInFrames={SCENE.DRAG_AND_DROP.duration}>
        <S5_DragAndDrop />
      </Sequence>

      <Sequence from={SCENE.XP_PROGRESSION.start} durationInFrames={SCENE.XP_PROGRESSION.duration}>
        <S6_XPProgression />
      </Sequence>

      <Sequence from={SCENE.CATEGORY_GRID.start} durationInFrames={SCENE.CATEGORY_GRID.duration}>
        <S7_CategoryGrid />
      </Sequence>

      <Sequence from={SCENE.CTA.start} durationInFrames={SCENE.CTA.duration}>
        <S8_CTA />
      </Sequence>
    </AbsoluteFill>
  );
};
