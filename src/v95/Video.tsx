// v95 «عشقه» (Agarlogy, about 64 s): fonts, sound and clock around the pure film in film.ts.
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { paint, TOTAL } from "./film";

export const V95_FPS = 30;
export const V95_FRAMES = Math.round(TOTAL * V95_FPS);

const FONTS: [string, string, string, string][] = [
  ["Estedad", "fonts/Estedad-Black.woff2", "900", "normal"],
  ["Nastaliq", "fonts/NotoNastaliqUrdu.ttf", "400", "normal"],
  ["EBGaramond", "fonts/EBGaramond-Italic.ttf", "500", "italic"],
];
const fonts = typeof document === "undefined" ? Promise.resolve() : Promise.all(FONTS.map(async ([n, f, weight, style]) => { const x = new FontFace(n, `url(${staticFile(f)})`, { weight, style }); await x.load(); (document.fonts as unknown as { add: (q: FontFace) => void }).add(x); })).then(() => undefined);

export const V95: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), [h] = useState(() => delayRender("v95 fonts")), [ok, setOk] = useState(false);
  React.useEffect(() => { fonts.then(() => setOk(true)).catch((e) => cancelRender(e)); }, []);
  // the letters are carved from the fonts, so nothing is drawn before they are in
  useLayoutEffect(() => { if (!ok || !ref.current) return; const g = ref.current.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); paint(g, f / V95_FPS); continueRender(h); }, [f, ok, h]);
  return (
    <AbsoluteFill style={{ background: "#1c100a" }}>
      <canvas ref={ref} width={1080} height={1920} />
      {!silent && <Audio src={staticFile("v95/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};
