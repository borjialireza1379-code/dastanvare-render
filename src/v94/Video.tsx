// v94 «مارکی دو لانژه» (Agarlogy, about 61 s): fonts, sound and clock around the pure frame in frame.tsx.
import React from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { TOTAL, V94Frame } from "./frame";

export const V94_FPS = 30;
export const V94_FRAMES = Math.round(TOTAL * V94_FPS);

const FONTS: [string, string, string][] = [
  ["Vazirmatn", "fonts/Vazirmatn-Black.ttf", "900"],
  ["Estedad", "fonts/Estedad-Black.woff2", "900"],
  ["Nastaliq", "fonts/NotoNastaliqUrdu.ttf", "400"],
];
if (typeof document !== "undefined") {
  const h = delayRender("v94 fonts");
  Promise.all(FONTS.map(async ([n, f, w]) => { const x = new FontFace(n, `url(${staticFile(f)})`, { weight: w }); await x.load(); (document.fonts as unknown as { add: (q: FontFace) => void }).add(x); }))
    .then(() => continueRender(h)).catch((e) => cancelRender(e));
}

export const V94: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0E0704" }}>
      <V94Frame t={f / V94_FPS} />
      {!silent && <Audio src={staticFile("v94/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
