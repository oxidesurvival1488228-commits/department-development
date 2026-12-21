"use client";

import { useEffect, useState } from "react";
import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";

export default function HeroShaderCanvas() {
  const [motionEnabled, setMotionEnabled] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setMotionEnabled(!preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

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
        animate={motionEnabled ? "on" : "off"}
        color1="#BFC9D2"
        color2="#087FA8"
        color3="#05090D"
        uSpeed={motionEnabled ? 0.16 : 0}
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
