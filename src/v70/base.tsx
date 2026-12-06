import React from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile } from "remotion";
import VO from "./vo.json";
import MG from "./mapgeo.json";
import SAT from "./sat.json";
import GEO from "./geo.json";

// v70 «بابک خرمدین» (Agarlogy): shared look, timing, geography, the one map camera and the map layers.
// User: story on the map, smart motion that carries the feeling, nothing cartoonish; renders only on the public GitHub repo.
export const FPS = 30, SW = 1080, SH = 1920;
export const FA_T = "Estedad", FA_UI = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v70 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- palette + easing ---------- */
export const GOLD = "#F2B860", INK = "#FBEBCB", BG = "#0E0805", RED = "#C0262D", RED_D = "#7E0E14", NIGHT = "rgba(6,10,28,.62)";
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
export const FA_SEP = (n: number) => FA(Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "٬"));
export const SHADOW = "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)";
export const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 14px rgba(0,0,0,.75))", padding: "0.32em 0.14em", margin: "-0.32em -0.14em",
};
export const redText: React.CSSProperties = {
  ...goldText, background: "linear-gradient(180deg,#FF8A7A 0%,#D3333A 50%,#7E0E14 100%)", WebkitBackgroundClip: "text", backgroundClip: "text",
};

/* ---------- narration timing (every visual event hangs on a word) ---------- */
type Wt = { w: string; s: number; e: number };
export const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
export const S = (n: number) => LINES[n].s, E = (n: number) => LINES[n].e;
export const Wn = (n: number, w: string, nth = 0) => {
  const xs = LINES[n].words.filter((q) => norm(q.w) === norm(w));
  if (!xs[nth]) throw new Error(`word ${w}#${nth} not in line ${n}`);
  return xs[nth].s;
};
export const T_END = E(32) + 0.35;
export const TOTAL = Math.max(VO.total, T_END + 2.6);
export const FRAMES = Math.ceil(TOTAL * FPS);

/* ---------- geography (web-mercator 0..1) ---------- */
export type LL = [number, number];
export const U = (lon: number) => (lon + 180) / 360;
export const V = (lat: number) => { const r = (lat * Math.PI) / 180; return (1 - Math.log(Math.tan(Math.PI / 4 + r / 2)) / Math.PI) / 2; };
export const C: Record<string, LL> = {
  baghdad: [44.361, 33.312], samarra: [43.874, 34.198], badh: [46.9812, 38.8369], kaleybar: [47.0406, 38.8664], ush: [69.006, 39.911],
  nishapur: [58.793, 36.206], ardabil: [48.293, 38.249], ahar: [47.07, 38.478], barzand: [47.98, 39.05], sahl: [46.93, 39.74], camp: [47.42, 38.93],
  tabriz: [46.29, 38.08], zanjan: [48.48, 36.67], hamadan: [48.51, 34.8], valley: [46.86, 39.56], medina: [39.6, 24.47],
};
export const IRAN = GEO.iran as LL[];
export const RIVERS = GEO.rivers as unknown as Record<string, LL[]>;
// the Abbasid lands inside the map frame (rough, for the black ink only)
export const CALIPH: LL[] = [[33, 36.6], [36, 36.9], [38.5, 37.6], [41, 39.4], [43.5, 41.2], [46.5, 41.9], [49.5, 41.5], [52.5, 40.3], [55, 41.2], [58, 42.6], [61, 43.4], [66, 43.6],
  [70, 42.2], [73.5, 40.5], [73.5, 32], [70.5, 29.5], [67.5, 25], [61, 25.1], [57.5, 25.6], [56.4, 26.2], [54, 24.2], [51.6, 24.3], [50, 26.3], [48.4, 28.8], [47.5, 29.9],
  [45.5, 29.3], [42, 29.6], [38.6, 27.6], [36, 27.4], [33, 29.5]];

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
export const degPx = (c: Cam, deg: number) => (deg / 360) * c.Z; // a distance in degrees of longitude, on screen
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
  return { src: `v70/sat/g${g.z}.jpg`, u0: g.x0 / n, u1: (g.x0 + g.W / 256) / n, v0: g.y0 / n, v1: (g.y0 + g.H / 256) / n, o: (ppd) => ramp(ppd, N * 0.38, N * 0.58, LIN) };
};
const LAYERS: Layer[] = [
  { src: "v70/map.jpg", u0: U(MG.LON0), u1: U(MG.LON0 + MG.SPAN), v0: V(MG.LATMAX), v1: V(MG.LATMIN), o: () => 1 },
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
  const f = [`brightness(${(1 - 0.5 * dim - 0.25 * night).toFixed(3)})`, `saturate(${(1 - 0.35 * night).toFixed(3)})`, blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : ""].join(" ");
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

/* ---------- archive picture with a slow camera move (cover-fit, crop = centre + visible width fraction) ---------- */
export type Crop = { cx: number; cy: number; z: number };
export const coverBox = (iw: number, ih: number, w: number, h: number, c: Crop) => {
  let Wd = w / c.z, Hd = (Wd * ih) / iw;
  if (Hd < h) { Hd = h; Wd = (Hd * iw) / ih; }
  return { Wd, Hd, left: cl(w / 2 - c.cx * Wd, w - Wd, 0), top: cl(h / 2 - c.cy * Hd, h - Hd, 0) };
};
export const lerpCrop = (a: Crop, b: Crop, u: number): Crop => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), u)) });
export const Pic: React.FC<{ src: string; iw: number; ih: number; w: number; h: number; c: Crop; filter?: string }> = ({ src, iw, ih, w, h, c, filter }) => {
  const b = coverBox(iw, ih, w, h, c);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", left: b.left, top: b.top, width: b.Wd, height: b.Hd, maxWidth: "none", filter }} />
    </div>
  );
};
// a framed archive print (paper mat), for panels and cards
export const Print: React.FC<{
  src: string; iw: number; ih: number; x: number; y: number; w: number; h: number; c: Crop; k: number; rot?: number; caption?: string; grey?: number; filter?: string;
}> = ({ src, iw, ih, x, y, w, h, c, k, rot = 0, caption, grey = 0, filter }) => {
  if (k <= 0.001) return null;
  const pad = 10;
  const f = [grey > 0.01 ? `grayscale(${grey.toFixed(2)}) brightness(${(1 - 0.25 * grey).toFixed(2)})` : "", "sepia(0.1) contrast(1.04)", filter ?? ""].join(" ");
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, height: h, opacity: k, transform: `translateY(${(1 - k) * 24}px) rotate(${rot}deg)`,
      background: "linear-gradient(160deg,#f1e6cb,#d8c59b)", boxShadow: "0 22px 50px rgba(0,0,0,.65), 0 0 0 2px #2a1a0e", padding: pad, boxSizing: "border-box",
    }}>
      <div style={{ position: "relative", width: w - 2 * pad, height: h - 2 * pad, overflow: "hidden", boxShadow: "inset 0 0 0 1px rgba(60,40,15,.5)" }}>
        <Pic src={src} iw={iw} ih={ih} w={w - 2 * pad} h={h - 2 * pad} c={c} filter={f} />
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 50px rgba(30,15,5,.45)" }} />
      </div>
      {caption && (
        <div dir="rtl" style={{
          position: "absolute", left: "50%", bottom: -24, transform: "translateX(-50%)", whiteSpace: "nowrap",
          background: "#1a0f08", border: `1.5px solid ${GOLD}`, color: INK, fontFamily: FA_UI, fontWeight: 900, fontSize: 28, padding: "5px 18px", borderRadius: 8,
        }}>{caption}</div>
      )}
    </div>
  );
};

/* ---------- map chip ---------- */
export const Chip: React.FC<{ p: P; text: string; k: number; up?: boolean; tone?: "red" | "dark"; size?: number; dx?: number }> = ({ p, text, k, up, tone, size = 34, dx = 0 }) => {
  if (k <= 0.001) return null;
  const bg = tone === "red" ? "#4a0c10" : "#1a0f08", bd = tone === "red" ? "#E0565C" : tone === "dark" ? "rgba(251,235,203,.55)" : GOLD;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: p.x + dx, top: p.y + (up ? -24 : 24), transform: `translate(-50%, ${up ? "-100%" : "0"}) scale(${0.94 + 0.06 * k})`, opacity: k,
      background: bg, border: `2px solid ${bd}`, color: INK, whiteSpace: "nowrap", fontFamily: FA_UI, fontWeight: 900, fontSize: size, padding: "5px 18px", borderRadius: 10,
      boxShadow: "0 8px 20px rgba(0,0,0,.55)",
    }}>{text}</div>
  );
};

/* ---------- slow drifting dust for panels ---------- */
export const Dust: React.FC<{ t: number; w: number; h: number; n?: number }> = ({ t, w, h, n = 24 }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const x = (rnd(i) * w + t * (8 + 10 * rnd(i + 3))) % w, y = (rnd(i + 7) * h - t * (6 + 8 * rnd(i + 9)) + h * 4) % h;
      return <circle key={i} cx={x} cy={y} r={1 + 1.6 * rnd(i + 11)} fill="rgba(255,226,170,.32)" />;
    })}
  </svg>
);
