"use client";

import dynamic from "next/dynamic";

const ShaderCanvas = dynamic(() => import("@/components/hero-shader-canvas"), {
  ssr: false,
  loading: () => <div className="hero-shader-fallback" aria-hidden="true" />,
});

export function HeroStage() {
  return <div className="hero-shader-stage" aria-hidden="true"><ShaderCanvas /></div>;
}
