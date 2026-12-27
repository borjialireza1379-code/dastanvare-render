// v85 «بچه‌ی شیش‌ساله» (Agarlogy, about 60 s): fonts, sound and clock around the pure frame in frame.tsx.
import React from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { TOTAL, V85Frame } from "./frame";

export const V85_FPS = 30;
export const V85_FRAMES = Math.round(TOTAL * V85_FPS);

const FONTS: [string, string, string][] = [
  ["Vazirmatn", "fonts/Vazirmatn-Black.ttf", "900"],
  ["Nastaliq", "fonts/NotoNastaliqUrdu.ttf", "700"],
];
if (typeof document !== "undefined") {
  const h = delayRender("v85 fonts");
  Promise.all(FONTS.map(async ([n, f, w]) => { const x = new FontFace(n, `url(${staticFile(f)})`, { weight: w }); await x.load(); (document.fonts as unknown as { add: (q: FontFace) => void }).add(x); }))
    .then(() => continueRender(h)).catch((e) => cancelRender(e));
}

export const V85: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0E0704" }}>
      <V85Frame t={f / V85_FPS} />
      {!silent && <Audio src={staticFile("v85/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
