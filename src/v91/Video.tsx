// v91 «نمکِ خزانه» (Agarlogy, about 54 s): fonts, sound and clock around the pure frame in frame.tsx.
import React from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { TOTAL, V91Frame } from "./frame";

export const V91_FPS = 30;
export const V91_FRAMES = Math.round(TOTAL * V91_FPS);

const FONTS: [string, string, string][] = [
  ["Vazirmatn", "fonts/Vazirmatn-Black.ttf", "900"],
  ["Naskh", "fonts/NotoNaskhArabic.ttf", "700"],
];
if (typeof document !== "undefined") {
  const h = delayRender("v91 fonts");
  Promise.all(FONTS.map(async ([n, f, w]) => { const x = new FontFace(n, `url(${staticFile(f)})`, { weight: w }); await x.load(); (document.fonts as unknown as { add: (q: FontFace) => void }).add(x); }))
    .then(() => continueRender(h)).catch((e) => cancelRender(e));
}

export const V91: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0E0704" }}>
      <V91Frame t={f / V91_FPS} />
      {!silent && <Audio src={staticFile("v91/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
