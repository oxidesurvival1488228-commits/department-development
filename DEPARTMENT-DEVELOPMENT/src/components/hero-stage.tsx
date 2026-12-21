"use client";

import dynamic from "next/dynamic";

const ShaderCanvas = dynamic(() => import("@/components/hero-shader-canvas"), {
  ssr: false,
  loading: () => <div className="hero-shader-fallback" aria-hidden="true" />,
});

const fragments = [
  { mark: "</>", label: "DEVELOPMENT", className: "fragment-code" },
  { mark: "{ }", label: "API / SYSTEMS", className: "fragment-api" },
  { mark: "⌘", label: "CREATOR TOOLS", className: "fragment-tools" },
  { mark: "◈", label: "DIGITAL PRODUCTS", className: "fragment-products" },
  { mark: "01", label: "BUILD / SHIP", className: "fragment-build" },
];

export function HeroStage() {
  return (
    <div className="hero-shader-stage" aria-hidden="true">
      <ShaderCanvas />
      <div className="core-atmosphere" />
      <div className="core-fragments">
        {fragments.map((fragment) => (
          <div key={fragment.className} className={`core-fragment ${fragment.className}`}>
            <span>{fragment.mark}</span><small>{fragment.label}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
