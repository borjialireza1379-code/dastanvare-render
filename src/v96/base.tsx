import React from "react";
import { Easing, Img, staticFile } from "remotion";
import MG from "./mapgeo.json";

// v96 · the parts taken over from v59 (palette, clock, map marks, chips, medal). Everything is a pure function of the time.
export const SW = 1080, SH = 1920;
export const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
declare global { var __pub: string | undefined }
/** a picture from public/: <Img> in Remotion, a plain <img> on the peek page */
export const Pic: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) =>
  globalThis.__pub ? <img src={globalThis.__pub + src} style={style} /> : <Img src={staticFile(src)} style={style} />;
/* ---------- palette ---------- */
export const GOLD = "#F2B860", INK = "#FBEBCB", BRICK = "#D0643F", BG = "#0E0805";
export const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 12px rgba(0,0,0,.6))",
};
export const PILL: React.CSSProperties = { background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", color: "#1A0F06" };

/* ---------- time ---------- */
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const OUT = Easing.bezier(0.2, 0.8, 0.2, 1);
export const IO = Easing.bezier(0.65, 0, 0.35, 1);
export const WHIP = Easing.bezier(0.8, 0, 0.2, 1);
export const LIN = (x: number) => x;
export const BACK = Easing.out(Easing.back(1.8));
export const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
export const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.25) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b, IO));
export const FA = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
export const FAN = (n: number) => FA(Math.round(n).toLocaleString("en-US").replace(/,/g, "٬"));
export const norm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌]/g, "");
export const wob = (t: number, seed: number) => 0.6 * Math.sin(t * 0.9 + seed) + 0.4 * Math.sin(t * 0.53 + seed * 2.1);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const count = (t: number, at: number, from: number, to: number, dur = 1.0, step = 1) =>
  FAN(Math.round((from + (to - from) * ramp(t, at, at + dur, Easing.out(Easing.cubic))) / step) * step);

/* ---------- map ---------- */
export const MAP_W = MG.W, MAP_H = MG.H;
export type LL = [number, number];
export type Pt = { x: number; y: number };
export const proj = (lon: number, lat: number): Pt => {
  let e = lon - MG.LON0;
  while (e < -60) e += 360;
  while (e >= 300) e -= 360;
  return { x: e * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) };
};
export const pl = (ll: LL) => proj(ll[0], ll[1]);
// the Iran outline was traced on the v03 map (LON0 230, YTOP 3589.74): same scale, only shifted

export type An = "u" | "d" | "l" | "r";
export const Dot: React.FC<{ p: Pt; k: number; pulse: number; tone?: "brick" }> = ({ p, k, pulse, tone }) => {
  if (k <= 0.01) return null;
  const ring = tone === "brick" ? "255,150,110" : "255,214,140";
  return (
    <g opacity={Math.min(1, k)}>
      {pulse > 0 && pulse < 1 && <circle cx={p.x} cy={p.y} r={8 + 46 * pulse} fill="none" stroke={`rgba(${ring},${1 - pulse})`} strokeWidth={2.5} />}
      <circle cx={p.x} cy={p.y} r={7} fill="#fff4d6" stroke="rgba(120,70,10,.6)" strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 6px rgba(${ring},.95))` }} />
    </g>
  );
};
export const Leader: React.FC<{ p: Pt; an: An; k: number }> = ({ p, an, k }) => {
  const d = 24 * Math.min(1, k);
  const [dx, dy] = an === "u" ? [0, -d] : an === "d" ? [0, d] : an === "l" ? [-d, 0] : [d, 0];
  return <line x1={p.x + dx * 0.3} y1={p.y + dy * 0.3} x2={p.x + dx} y2={p.y + dy} stroke="rgba(255,226,160,.9)" strokeWidth={1.8} opacity={Math.min(1, k)} />;
};
export const Arc: React.FC<{ a: Pt; b: Pt; p: number; alpha: number }> = ({ a, b, p, alpha }) => {
  if (alpha <= 0.01) return null;
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  let nx = dy / len, ny = -dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const lift = Math.min(160, len * 0.22);
  const c = { x: (a.x + b.x) / 2 + nx * lift, y: (a.y + b.y) / 2 + ny * lift };
  const q = (v: number) => ({ x: (1 - v) ** 2 * a.x + 2 * (1 - v) * v * c.x + v * v * b.x, y: (1 - v) ** 2 * a.y + 2 * (1 - v) * v * c.y + v * v * b.y });
  const pts: Pt[] = [];
  for (let i = 0; i <= 32; i++) pts.push(q((i / 32) * Math.min(1, p)));
  const d = pts.map((v, i) => `${i ? "L" : "M"}${v.x.toFixed(1)},${v.y.toFixed(1)}`).join("");
  return (
    <g opacity={alpha}>
      <path d={d} fill="none" stroke="rgba(255,186,84,.22)" strokeWidth={9} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#ffd98f" strokeWidth={3} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(255,190,80,.95))" }} />
    </g>
  );
};
export const WarArrow: React.FC<{ a: Pt; b: Pt; p: number; alpha: number }> = ({ a, b, p, alpha }) => {
  if (p <= 0 || alpha <= 0.01) return null;
  const x = a.x + (b.x - a.x) * p, y = a.y + (b.y - a.y) * p;
  const an = Math.atan2(b.y - a.y, b.x - a.x), L = 30;
  const h1 = { x: x - L * Math.cos(an - 0.5), y: y - L * Math.sin(an - 0.5) }, h2 = { x: x - L * Math.cos(an + 0.5), y: y - L * Math.sin(an + 0.5) };
  return (
    <g opacity={alpha} style={{ filter: "drop-shadow(0 0 8px rgba(208,100,63,.9))" }}>
      <path d={`M${a.x},${a.y} L${x},${y}`} stroke={BRICK} strokeWidth={13} strokeLinecap="round" />
      <path d={`M${h1.x},${h1.y} L${x + 8 * Math.cos(an)},${y + 8 * Math.sin(an)} L${h2.x},${h2.y} Z`} fill={BRICK} stroke={BRICK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};
export const Chip: React.FC<{ x: number; y: number; text: string; an: An | "c"; k: number; big: number; t: number; tone?: "brick" }> = ({ x, y, text, an, k, big, t, tone }) => {
  const fs = big ? 46 : 34;
  const off = an === "c" ? 0 : 24;
  const [tx, ty, ox, oy] = an === "u" ? ["-50%", "-100%", 0, -off] : an === "d" ? ["-50%", "0%", 0, off] : an === "l" ? ["-100%", "-50%", -off, 0] : an === "r" ? ["0%", "-50%", off, 0] : ["-50%", "-50%", 0, 0];
  const edgeC = tone === "brick" ? "rgba(255,150,110," : "rgba(242,184,96,";
  return (
    <div dir="rtl" style={{
      position: "absolute", left: x + ox, top: y + oy + 3 * Math.sin(t * 1.7 + x * 0.01),
      transform: `translate(${tx}, ${ty}) translateY(${(1 - Math.min(1, k)) * 14}px) scale(${0.7 + 0.3 * k})`,
      transformOrigin: an === "u" ? "50% 100%" : an === "d" ? "50% 0%" : "50% 50%",
      opacity: Math.min(1, k), whiteSpace: "nowrap", padding: `${fs * 0.12}px ${fs * 0.45}px ${fs * 0.2}px`, borderRadius: fs * 0.38,
      background: tone === "brick" ? "rgba(40,12,6,.88)" : "rgba(20,12,6,.86)", border: `1.5px solid ${edgeC}${big ? 0.9 : 0.6})`,
      boxShadow: `0 0 ${big ? 26 : 12}px ${edgeC}${big ? 0.35 : 0.15}), 0 8px 20px rgba(0,0,0,.55)`,
      fontFamily: big ? FA_T : FA_UI, fontWeight: big ? 900 : 700, fontSize: fs, lineHeight: 1.2, color: tone === "brick" ? "#FFB79A" : big ? GOLD : INK,
    }}>{text}</div>
  );
};

export const LINE = { fill: "none", stroke: "url(#g96)", strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
export const FILL = "rgba(242,184,96,.14)";

export const Medal: React.FC<{ x: number; y: number; size: number; k: number; t: number; label?: string; children: React.ReactNode }> = ({ x, y, size, k, t, label, children }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: Math.min(1, k), transform: `scale(${0.6 + 0.4 * k})` }}>
    <svg viewBox="0 0 260 260" width={size} height={size} style={{ position: "absolute", inset: 0, transform: `rotate(${t * 9}deg)` }}>
      <circle cx={130} cy={130} r={126} fill="none" stroke="rgba(242,184,96,.5)" strokeWidth={1.5} strokeDasharray="3 9" />
    </svg>
    <div style={{
      position: "absolute", left: size * 0.054, top: size * 0.054, width: size * 0.892, height: size * 0.892, borderRadius: "50%", overflow: "hidden",
      background: "radial-gradient(circle at 36% 30%, #3d2611 0%, #1c1209 62%, #0e0805 100%)",
      boxShadow: "0 0 0 2.5px rgba(242,184,96,.9), 0 0 30px rgba(255,186,84,.3), 0 14px 30px rgba(0,0,0,.6), inset 0 0 34px rgba(0,0,0,.6)",
    }}>
      <svg viewBox="0 0 200 200" width={size * 0.892} height={size * 0.892} style={{ position: "absolute", inset: 0 }}>{children}</svg>
    </div>
    {label && (
      <div dir="rtl" style={{
        position: "absolute", left: "50%", top: size + 6, transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "4px 18px 8px", borderRadius: 16,
        background: "rgba(20,12,6,.9)", border: "1.5px solid rgba(242,184,96,.7)", fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: INK,
      }}>{label}</div>
    )}
  </div>
);
export { Easing };
