"use client";

import dynamic from "next/dynamic";

const ShaderCanvas = dynamic(() => import("@/components/hero-shader-canvas"), {
  ssr: false,
  loading: () => <div className="hero-shader-fallback" aria-hidden="true" />,
});

const fragments = [
  { mark: "</>", label: "DEVELOPMENT / JSX", className: "fragment-code" },
  { mark: "{ API }", label: "SYSTEMS / CONNECT", className: "fragment-api" },
  { mark: "npm", label: "CREATOR TOOLCHAIN", className: "fragment-tools" },
  { mark: "◈", label: "DIGITAL PRODUCT", className: "fragment-products" },
  { mark: "git", label: "COMMIT / DEPLOY", className: "fragment-build" },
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
