// v82 «ملکه‌ای که حکم بازداشت خودش رو خوند» (Agarlogy, 47.7 s): fonts, sound and clock around the pure frame in frame.tsx.
import React from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { TOTAL, V82Frame } from "./frame";

export const V82_FPS = 30;
export const V82_FRAMES = Math.round(TOTAL * V82_FPS);

const FONTS: [string, string, string][] = [
  ["Vazirmatn", "fonts/Vazirmatn-Black.ttf", "900"],
  ["FellI", "fonts/IMFellEnglish-Italic.ttf", "400"],
];
if (typeof document !== "undefined") {
  const h = delayRender("v82 fonts");
  Promise.all(FONTS.map(async ([n, f, w]) => { const x = new FontFace(n, `url(${staticFile(f)})`, { weight: w }); await x.load(); (document.fonts as unknown as { add: (q: FontFace) => void }).add(x); }))
    .then(() => continueRender(h)).catch((e) => cancelRender(e));
}

export const V82: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0E0704" }}>
      <V82Frame t={f / V82_FPS} />
      {!silent && <Audio src={staticFile("v82/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
