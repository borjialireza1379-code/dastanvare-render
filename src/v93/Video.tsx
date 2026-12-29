// v93 «کوفت» (Agarlogy, about 53 s): sound and clock around the pure frame in frame.tsx (fonts load in base.tsx).
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { FPS } from "./base";
import { TOTAL, V93Frame } from "./frame";

export const V93_FPS = FPS;
export const V93_FRAMES = Math.ceil(TOTAL * FPS);
export const V93: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0E0805" }}>
      <V93Frame t={f / FPS} />
      {!silent && <Audio src={staticFile("v93/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
