"use client";

import { LiquidMetal } from "@paper-design/shaders-react";

export function DepartmentMetalMark({ size = 38 }: { size?: number }) {
  return (
    <span className="department-metal-mark" aria-hidden="true" style={{ width: size, height: size }}>
      <LiquidMetal
        width={size}
        height={size}
        image="/department-mark.svg"
        colorBack="#07101A"
        colorTint="#C6E8F8"
        speed={0.28}
        scale={0.78}
        repetition={3.1}
        contour={0.55}
        distortion={0.2}
        softness={0.2}
        angle={38}
        shiftRed={0.08}
        shiftBlue={0.2}
        fit="contain"
      />
    </span>
  );
}
