// v96 «حرمسرای مردونه» (Agarlogy, about 74 s): fonts, sound and clock around the pure picture in frame.tsx
import React from "react";
import { AbsoluteFill, Html5Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { FPS, TOTAL, V96Frame } from "./frame";

export const V96_FPS = FPS;
export const V96_FRAMES = Math.ceil(TOTAL * FPS);
if (typeof window !== "undefined") {
  const h = delayRender("v96 fonts");
  Promise.all(([
    ["Vazirmatn", "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
    ["Vazirmatn", "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
    ["Estedad", "fonts/Estedad-Black.woff2", { weight: "900" }],
    ["Chakra Petch", "fonts/ChakraPetch-SemiBold.ttf", { weight: "600" }],
  ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))))
    .then(() => continueRender(h)).catch(() => continueRender(h));
}
export const V96: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#0E0805" }}>
      <V96Frame t={f / FPS} />
      {!silent && <Html5Audio src={staticFile("v96/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};