"use client";

import { LiquidMetal } from "@paper-design/shaders-react";

export default function OwnerMetalMark() {
  return <LiquidMetal
    width={190}
    height={190}
    image="/department-mark.svg"
    colorBack="#05090D"
    colorTint="#B9DCE8"
    speed={0.24}
    scale={0.78}
    repetition={3.2}
    contour={0.52}
    distortion={0.18}
    softness={0.24}
    angle={38}
    shiftRed={0.12}
    shiftBlue={0.22}
    fit="contain"
  />;
}
