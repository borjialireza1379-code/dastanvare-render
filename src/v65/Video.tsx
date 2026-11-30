import React from "react";
import { AbsoluteFill, Html5Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { LS, LE, VO_TOTAL, ramp, lerp, IO, OUT, FT, FA, C, fa } from "./kit";
import { D1_SHOTS, d1HideLabel } from "./d1";
import { D3_SHOTS } from "./d3";
import { D10_SHOTS } from "./d10";
import { D21_SHOTS } from "./d21";

// v65 · «۳۰ روز ترک» (YouTube, 16:9). The user's text + Gemini take (tempo 1.2, pause-mapped, no STT).
// Inspired by a "what happens when you quit for 30 days" film: the same day-by-day frame and the same kind of hook
// (one room, one promise, then the pull-back over hundreds of identical rooms), drawn with our own character and sets.
// Day title cards: the big «روز N» shrinks into the top label while the scene fades in. Self-contained for the GitHub render.
export const V65_FPS = 30;
const END = VO_TOTAL + 5.6;
export const V65_FRAMES = Math.ceil(END * V65_FPS);

if (typeof window !== "undefined") {
  const h = delayRender("v65 fonts");
  Promise.all(
    ([
      [FA, "fonts/Vazirmatn-SemiBold.ttf", { weight: "600" }],
      [FA, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FT, "fonts/Lalezar-Regular.ttf", { weight: "400" }],
      ["Chakra Petch", "fonts/ChakraPetch-SemiBold.ttf", { weight: "600" }],
      ["Inter", "fonts/Inter.ttf", { weight: "100 900" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) =>
      new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff)),
    ),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

type Shot = { a: number; R: React.FC<{ t: number }> };
const SHOTS: Shot[] = [...D1_SHOTS, ...D3_SHOTS, ...D10_SHOTS, ...D21_SHOTS].sort((x, y) => x.a - y.a);

/* day sections: heading line → day number */
const HEADS: [number, number][] = [[0, 1], [4, 3], [8, 7], [12, 10], [16, 14], [20, 21], [23, 30]];
const secA = (h: number) => (h === 0 ? -9 : LS(HEADS[h][0]) - 0.8); // fade to black starts
const revA = (h: number) => LS(HEADS[h][0] + 1) - 0.5; // scene starts to show
const revB = (h: number) => LS(HEADS[h][0] + 1) + 0.05;
const END_A = LE(25) + 0.3;
const D30_GRID = D21_SHOTS[D21_SHOTS.length - 1].a; // the ending grid has its own labels
function titleState(t: number) {
  let h = 0;
  for (let i = 0; i < HEADS.length; i++) if (t >= secA(i)) h = i;
  const a = secA(h);
  const black = h === 0 ? 1 - ramp(t, revA(0), revB(0)) : ramp(t, a, a + 0.3, OUT) * (1 - ramp(t, revA(h), revB(h)));
  const big = h === 0 ? 1 : ramp(t, a + 0.25, a + 0.5);
  const k = ramp(t, revA(h), revB(h), IO); // 0 = centre big, 1 = top label
  const nextA = h + 1 < HEADS.length ? secA(h + 1) : END_A;
  const out = 1 - ramp(t, nextA, nextA + 0.3);
  return { h, day: HEADS[h][1], black, big: big * out, k };
}

const DayTitle: React.FC<{ t: number }> = ({ t }) => {
  const { day, big, k, h } = titleState(t);
  const hide = (h === 0 && d1HideLabel(t)) || (h === 6 && t > D30_GRID);
  if (big <= 0.001 || hide) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{
        fontFamily: FT, fontSize: 216, color: C.text, direction: "rtl", lineHeight: 1, opacity: big,
        transform: `translateY(${lerp(0, -468, k)}px) scale(${lerp(1, 0.25, k)})`, textShadow: `0 0 ${lerp(40, 14, k)}px rgba(255,226,180,${lerp(0.28, 0.5, k)})`,
      }}>روز {fa(day)}</div>
    </div>
  );
};

const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const a = END_A + 0.35;
  const k1 = ramp(t, a, a + 0.6, OUT), k2 = ramp(t, a + 1.4, a + 2.0, OUT);
  const press = ramp(t, a + 2.6, a + 2.8) * (1 - ramp(t, a + 2.85, a + 3.05));
  const done = t > a + 2.85;
  if (t < a) return null;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1b1712 0%, #0a0a0c 70%)", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
      <div style={{ fontFamily: FT, fontSize: 104, color: C.text, opacity: k1, transform: `translateY(${lerp(30, -40, k1)}px)`, textShadow: "0 0 30px rgba(255,214,150,.25)" }}>روز اولت رو از همین امروز شروع کن.</div>
      <div style={{ position: "absolute", top: 640, display: "flex", gap: 36, alignItems: "center", opacity: k2, transform: `translateY(${lerp(24, 0, k2)}px)` }}>
        <div style={{ fontFamily: FA, fontWeight: 600, fontSize: 40, color: C.dim }}>اگه این ویدیو کمکت کرد، لایک و سابسکرایب کن</div>
        <div style={{ fontFamily: FA, fontWeight: 900, fontSize: 34, padding: "14px 34px", borderRadius: 40, background: done ? "#2a2b31" : "#e8e1d0", color: done ? "#bfbfc6" : "#121214", transform: `scale(${1 - 0.08 * press})` }}>{done ? "سابسکرایب شدی" : "سابسکرایب"}</div>
      </div>
    </AbsoluteFill>
  );
};

export const V65: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V65_FPS;
  let shot = SHOTS[0];
  for (const s of SHOTS) if (t >= s.a) shot = s;
  const { black } = titleState(t);
  const endBlack = ramp(t, END_A, END_A + 0.3);
  const R = shot.R;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {!silent && !times && <Html5Audio src={staticFile("v65/mix-norm.wav")} />}
      {t < END_A + 0.4 && <R t={t} />}
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(black, endBlack) }} />
      {t < END_A + 0.4 && <DayTitle t={t} />}
      <EndCard t={t} />
    </AbsoluteFill>
  );
};

/** key moments for -Look stills */
export const V65_LOOK: number[] = [3.0, 5.3, 9.1, 71.8, 75.5, 86.6, 127.4, 0.3];
