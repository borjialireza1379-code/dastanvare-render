import React from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile } from "remotion";
import WORDS from "./words.json";
import MG from "./mapgeo.json";
import SAT from "./sat.json";
import GEO from "./geo.json";

// v75 «آریوبرزن و تنگه‌ی تکاب» (Agarlogy): shared look, timing, geography, the map camera and the map layers.
// Copied from src/v70/base.tsx (Babak) and moved onto the ElevenLabs word times of the user's own take.
export const FPS = 30, SW = 1080, SH = 1920;
export const FA_T = "Estedad", FA_UI = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v75 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- palette + easing ---------- */
export const GOLD = "#F2B860", INK = "#FBEBCB", BG = "#0E0805", RED = "#C0262D", RED_D = "#7E0E14", COBALT = "#4A6BD8", NIGHT = "rgba(6,10,28,.62)";
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const OUT = Easing.bezier(0.2, 0.8, 0.2, 1);
export const IO = Easing.bezier(0.65, 0, 0.35, 1);
export const SOFT = Easing.bezier(0.45, 0, 0.25, 1);
export const LIN = (x: number) => x;
export const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
export const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(ramp(t, a, a + fi, OUT), 1 - ramp(t, b - fo, b, IO));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const norm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌]/g, "");
export const FA = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
export const SHADOW = "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)";
export const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 14px rgba(0,0,0,.75))", padding: "0.32em 0.14em", margin: "-0.32em -0.14em",
};

/* ---------- narration timing: every visual event hangs on a word of src/v75/words.json ---------- */
export type Wd = { si: number; wi: number; w: string; s: number; e: number };
export const WS = WORDS as Wd[];
export const W = (si: number, w: string, nth = 0) => {
  const xs = WS.filter((q) => q.si === si && norm(q.w) === norm(w));
  if (!xs[nth]) throw new Error(`word ${w}#${nth} not in line ${si}`);
  return xs[nth].s;
};
export const VO_END = WS[WS.length - 1].e;
export const TOTAL = VO_END + 1.6;
export const FRAMES = Math.ceil(TOTAL * FPS);

/* ---------- geography (web-mercator 0..1) ---------- */
export type LL = [number, number];
export const U = (lon: number) => (lon + 180) / 360;
export const V = (lat: number) => { const r = (lat * Math.PI) / 180; return (1 - Math.log(Math.tan(Math.PI / 4 + r / 2)) / Math.PI) / 2; };
export const C: Record<string, LL> = {
  babylon: [44.42, 32.54], susa: [48.25, 32.19], gate: [51.5986, 30.7083], persepolis: [52.89, 29.935],
  issus: [36.2, 36.85], thapsacus: [38.3, 35.95], gaugamela: [43.3, 36.55], west: [33.0, 36.9],
};
export const RIVERS = GEO.rivers as unknown as Record<string, LL[]>;

/* ---------- the map camera: a point (u, v) drawn at screen (540, YC), zoom Z = screen px per mercator unit ---------- */
export const YC = 960;
export type Cam = { u: number; v: number; Z: number };
export type P = { x: number; y: number };
export const ppdZ = (ppd: number) => ppd * 360;
export const tgt = (ll: LL, ppd: number, sy = YC, sx = 540): Cam => { const Z = ppdZ(ppd); return { u: U(ll[0]) - (sx - 540) / Z, v: V(ll[1]) - (sy - YC) / Z, Z }; };
export const fit = (pts: LL[], sy = YC, padX = 110, hMax = 560): Cam => {
  const us = pts.map((p) => U(p[0])), vs = pts.map((p) => V(p[1]));
  const Z = Math.min((SW - 2 * padX) / (Math.max(...us) - Math.min(...us)), hMax / Math.max(1e-6, Math.max(...vs) - Math.min(...vs)));
  return { u: (Math.min(...us) + Math.max(...us)) / 2, v: (Math.min(...vs) + Math.max(...vs)) / 2 - (sy - YC) / Z, Z };
};
export const scrUV = (c: Cam, u: number, v: number): P => ({ x: 540 + (u - c.u) * c.Z, y: YC + (v - c.v) * c.Z });
export const scr = (c: Cam, ll: LL) => scrUV(c, U(ll[0]), V(ll[1]));
export type Key = Cam & { t: number; e: (x: number) => number };
export const camFrom = (keys: Key[]) => (t: number): Cam => {
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  if (t <= a.t || a === b) return a;
  const u = b.e(cl((t - a.t) / (b.t - a.t)));
  // zoom in log space; the centre moves in screen space of the interpolated zoom so dives stay locked on their target
  const lz = lerp(Math.log(a.Z), Math.log(b.Z), u), Z = Math.exp(lz);
  const w = a.Z === b.Z ? u : (1 / Z - 1 / a.Z) / (1 / b.Z - 1 / a.Z);
  return { u: lerp(a.u, b.u, w), v: lerp(a.v, b.v, w), Z };
};

/* ---------- map layers: the Agarlogy map + Sentinel-2 layers colour-matched to it, dissolving in by zoom ---------- */
type Layer = { src: string; u0: number; u1: number; v0: number; v1: number; o: (ppd: number) => number };
const satLayer = (k: keyof typeof SAT): Layer => {
  const g = SAT[k], n = 2 ** g.z, N = (256 * n) / 360;
  return { src: `v75/sat/g${g.z}.jpg`, u0: g.x0 / n, u1: (g.x0 + g.W / 256) / n, v0: g.y0 / n, v1: (g.y0 + g.H / 256) / n, o: (ppd) => ramp(ppd, N * 0.38, N * 0.58, LIN) };
};
const LAYERS: Layer[] = [
  { src: "v75/map.jpg", u0: U(MG.LON0), u1: U(MG.LON0 + MG.SPAN), v0: V(MG.LATMAX), v1: V(MG.LATMIN), o: () => 1 },
  satLayer("z9"), satLayer("z11"), satLayer("z13"), satLayer("z14"),
];
export const MapLayer: React.FC<{ cam: Cam; next: Cam; dim: number; night: number }> = ({ cam, next, dim, night }) => {
  const ppd = cam.Z / 360;
  const vel = Math.hypot((next.u - cam.u) * cam.Z, (next.v - cam.v) * cam.Z) + Math.abs(Math.log(next.Z / cam.Z)) * 700;
  const blur = Math.min(8, Math.max(0, vel - 10) * 0.16) + 3 * dim;
  const ops = LAYERS.map((l) => l.o(ppd));
  // skip layers hidden under a finer opaque one that covers the whole screen
  let first = 0;
  LAYERS.forEach((l, i) => {
    if (ops[i] < 0.999) return;
    const a = scrUV(cam, l.u0, l.v0), b = scrUV(cam, l.u1, l.v1);
    if (a.x <= -4 && a.y <= -4 && b.x >= SW + 4 && b.y >= SH + 4) first = i;
  });
  const f = [`brightness(${(1 - 0.5 * dim - 0.3 * night).toFixed(3)})`, `saturate(${(1 - 0.4 * night).toFixed(3)})`, blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : ""].join(" ");
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ filter: f }}>
        {LAYERS.map((l, i) => {
          if (i < first || ops[i] <= 0.001) return null;
          const a = scrUV(cam, l.u0, l.v0), b = scrUV(cam, l.u1, l.v1);
          if (b.x - a.x > 42000 || b.x < -50 || a.x > SW + 50 || b.y < -50 || a.y > SH + 50) return null;
          return <Img key={l.src} src={staticFile(l.src)} style={{ position: "absolute", left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y, maxWidth: "none", opacity: ops[i] }} />;
        })}
      </AbsoluteFill>
      {night > 0.01 && <AbsoluteFill style={{ background: NIGHT, opacity: night }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(14,8,5,.6) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ---------- path helpers ---------- */
export const path = (cam: Cam, pts: LL[], close = false) => pts.map((p, i) => { const s = scr(cam, p); return `${i ? "L" : "M"} ${s.x.toFixed(1)},${s.y.toFixed(1)}`; }).join(" ") + (close ? " Z" : "");
// polyline through screen points with a gentle arch per leg; returns points sampled every ~6 px
export const arcPts = (P0: P[], bend = 0.12): P[] => {
  const out: P[] = [];
  for (let i = 1; i < P0.length; i++) {
    const a = P0[i - 1], b = P0[i], d = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    const c = { x: (a.x + b.x) / 2 + ((a.y - b.y) / d) * d * bend, y: (a.y + b.y) / 2 + ((b.x - a.x) / d) * d * bend };
    const n = Math.max(2, Math.ceil(d / 6));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const s = k / n;
      out.push({ x: (1 - s) ** 2 * a.x + 2 * (1 - s) * s * c.x + s * s * b.x, y: (1 - s) ** 2 * a.y + 2 * (1 - s) * s * c.y + s * s * b.y });
    }
  }
  return out;
};
export const polyLen = (pts: P[]) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); return L; };
export const along = (pts: P[], u: number): P & { ang: number } => {
  const L = polyLen(pts) * cl(u);
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (acc + d >= L) { const f = d ? (L - acc) / d : 0; return { x: lerp(pts[i - 1].x, pts[i].x, f), y: lerp(pts[i - 1].y, pts[i].y, f), ang: Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x) }; }
    acc += d;
  }
  const n = pts.length - 1;
  return { ...pts[n], ang: n > 0 ? Math.atan2(pts[n].y - pts[n - 1].y, pts[n].x - pts[n - 1].x) : 0 };
};
export const ptsD = (pts: P[], u = 1) => {
  if (u <= 0 || pts.length < 2) return "";
  const L = polyLen(pts) * cl(u);
  let acc = 0, d = `M ${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const s = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (acc + s >= L) { const f = s ? (L - acc) / s : 0; d += ` L ${lerp(pts[i - 1].x, pts[i].x, f).toFixed(1)},${lerp(pts[i - 1].y, pts[i].y, f).toFixed(1)}`; break; }
    d += ` L ${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)}`;
    acc += s;
  }
  return d;
};

/* ---------- map chip ---------- */
export const Chip: React.FC<{ p: P; text: string; k: number; up?: boolean; tone?: "red" | "dark" | "blue"; size?: number; dx?: number }> = ({ p, text, k, up, tone, size = 34, dx = 0 }) => {
  if (k <= 0.001) return null;
  const bg = tone === "red" ? "#4a0c10" : tone === "blue" ? "#141c44" : "#1a0f08", bd = tone === "red" ? "#E0565C" : tone === "blue" ? "#7F9BFF" : tone === "dark" ? "rgba(251,235,203,.55)" : GOLD;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: p.x + dx, top: p.y + (up ? -24 : 24), transform: `translate(-50%, ${up ? "-100%" : "0"}) scale(${0.94 + 0.06 * k})`, opacity: k,
      background: bg, border: `2px solid ${bd}`, color: INK, whiteSpace: "nowrap", fontFamily: FA_UI, fontWeight: 900, fontSize: size, padding: "5px 18px", borderRadius: 10,
      boxShadow: "0 8px 20px rgba(0,0,0,.55)",
    }}>{text}</div>
  );
};
