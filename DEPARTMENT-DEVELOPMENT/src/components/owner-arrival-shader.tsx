"use client";

import { MeshGradient } from "@paper-design/shaders-react";

export default function OwnerArrivalShader() {
  return (
    <div className="owner-arrival-shader" aria-hidden="true">
      <MeshGradient
        colors={["#130D2D", "#5525C8", "#1D4C9B", "#080912"]}
        distortion={0.8}
        swirl={0.42}
        speed={0.18}
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
