"use client";

import { LiquidMetal } from "@paper-design/shaders-react";

export default function OwnerMetalMark() {
  return <LiquidMetal
    width={190}
    height={190}
    image="/department-mark.svg"
    colorBack="#090A10"
    colorTint="#B8A4FF"
    speed={0.22}
    scale={0.78}
    repetition={3.2}
    contour={0.52}
    distortion={0.16}
    softness={0.28}
    angle={38}
    shiftRed={0.16}
    shiftBlue={0.2}
    fit="contain"
  />;
}
