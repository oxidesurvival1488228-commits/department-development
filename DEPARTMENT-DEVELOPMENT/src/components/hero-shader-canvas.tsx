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
      gl={{ powerPreference: "low-power", antialias: false, alpha: true }}
    >
      <ShaderGradient
        control="props"
        type="sphere"
        animate="on"
        color1="#773BFF"
        color2="#397CFF"
        color3="#090A10"
        uSpeed={0.12}
        uStrength={2.1}
        uDensity={1.25}
        uFrequency={4.8}
        cDistance={4.8}
        cPolarAngle={92}
        cAzimuthAngle={270}
        grain="on"
        brightness={1.15}
        envPreset="city"
        enableTransition
      />
    </ShaderGradientCanvas>
  );
}
