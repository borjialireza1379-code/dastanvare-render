// v76 quicker cut: same film, played through the time map from tools/v76-fast.mjs (narration ×T, pauses capped).
import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import fastData from "./fast.json";
import { FPS } from "./script";
import { V76 } from "./Video";

const FJ = fastData as { T: number; GAP: number; dur: number; knots: [number, number][] };
/** new (fast) seconds → original seconds */
export const toOld = (n: number) => {
  const K = FJ.knots;
  if (n <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) {
    const [n0, o0] = K[i], [n1, o1] = K[i + 1];
    if (n <= n1) return o0 + ((n - n0) / Math.max(1e-6, n1 - n0)) * (o1 - o0);
  }
  return K[K.length - 1][1];
};

export const V76FAST_FPS = FPS;
export const V76FAST_FRAMES = Math.round(FJ.dur * FPS);
export const V76FAST: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const t = toOld(useCurrentFrame() / FPS);
  return (
    <>
      <V76 tOverride={t} silent />
      {!silent && <Audio src={staticFile("v76/mix-fast.wav")} />}
    </>
  );
};
