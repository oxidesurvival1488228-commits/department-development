"use client";

import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";

export default function HeroShaderCanvas() {
  return (
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      pixelDensity={1}
      fov={45}
      lazyLoad
      threshold={0.15}
    >
      <ShaderGradient
        control="props"
        type="sphere"
        animate="on"
        color1="#BFC9D2"
        color2="#087FA8"
        color3="#05090D"
        uSpeed={0.16}
        uStrength={2.25}
        uDensity={1.35}
        uFrequency={5.2}
        cDistance={4.5}
        cPolarAngle={92}
        cAzimuthAngle={270}
        grain="on"
        brightness={1.2}
        envPreset="city"
        enableTransition
      />
    </ShaderGradientCanvas>
  );
}
