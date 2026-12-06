import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import VO from "./vo.json";
import MG from "./mapgeo.json";
import SAT from "./sat.json";

// v69 hook (مست‌ترین پادشاه‌ها): top-down Sentinel-2 dive from all of Iran onto Persepolis → the Tachara photo at golden hour →
// a gold cup tips, the wine runs across the gravel and catches fire, the fire runs to the terrace and the palace burns →
// the title over the fire → the camera climbs back to the wide Blue Marble map with five «؟» medallions.
// Realistic, not cartoon (user, 2026-12-06): photo + coded objects with light and texture, no bounce, no logo.
export const FPS = 30, SW = 1080, SH = 1920;
const FA_T = "Estedad", FA_UI = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v69 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- palette + time ---------- */
const GOLD = "#F2B860", INK = "#FBEBCB", BG = "#0E0805";
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const OUT = Easing.bezier(0.2, 0.8, 0.2, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const LIN = (x: number) => x;
const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const norm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌]/g, "");
const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 14px rgba(0,0,0,.75))", padding: "0.32em 0.14em", margin: "-0.32em -0.14em",
};

/* ---------- narration timing ---------- */
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const Wd = (n: number, w: string) => {
  const x = LINES[n].words.find((q) => norm(q.w) === norm(w));
  if (!x) throw new Error(`word ${w} not in line ${n}`);
  return x.s;
};
const T_ADAM = Wd(0, "آدم"), T_MAST = Wd(0, "مست"), T_ATISH = Wd(0, "آتیش"), T_ZAD = Wd(0, "زد");
const L1 = LINES[1].s, T_PAD = Wd(1, "پادشاه‌های"), T_KIA = Wd(1, "کیا"), L2 = LINES[2].s;
const DIVE_END = T_ADAM + 0.02;          // the satellite dive lands
const PH_IN = DIVE_END - 0.22;           // the photo dissolves in
const TIP = T_MAST;                      // the cup tips
const SPILL0 = TIP + 0.26, SPILL1 = T_ZAD;
const IGN0 = T_ATISH + 0.03, IGN1 = T_ZAD + 0.06; // flame runs along the spilled wine
const PULL = T_KIA - 0.32, PULL_END = L2 - 0.06;
export const HOOK_END = L2 + 0.32;
export const HOOK_FRAMES = Math.ceil(HOOK_END * FPS);

/* ---------- geography (web-mercator units, 0..1) ---------- */
const U = (lon: number) => (lon + 180) / 360;
const V = (lat: number) => { const r = (lat * Math.PI) / 180; return (1 - Math.log(Math.tan(Math.PI / 4 + r / 2)) / Math.PI) / 2; };
type LL = [number, number];
const PP = { u: U(52.8908), v: V(29.9347) };               // Persepolis terrace
const ANCHOR = { x: 540, y: 880 };                           // where Persepolis sits on screen while diving
const PLACES: { ll: LL; key: string }[] = [
  { key: "babylon", ll: [44.42, 32.54] }, { key: "karakorum", ll: [102.83, 47.2] }, { key: "lahore", ll: [74.35, 31.55] },
  { key: "kashan", ll: [51.44, 33.98] }, { key: "petersburg", ll: [30.31, 59.94] },
];
const WIDE = (() => {
  const pts = [...PLACES.map((p) => p.ll), [52.89, 29.93] as LL];
  const us = pts.map(([lo]) => U(lo)), vs = pts.map(([, la]) => V(la));
  const du = Math.max(...us) - Math.min(...us), dv = Math.max(...vs) - Math.min(...vs);
  const Z = Math.min((SW - 2 * 95) / du, 640 / dv);
  const cu = (Math.min(...us) + Math.max(...us)) / 2, cv = (Math.min(...vs) + Math.max(...vs)) / 2;
  return { Z, x: 540 + (PP.u - cu) * Z, y: 905 + (PP.v - cv) * Z };
})();
const ppd2Z = (p: number) => p * 360;
const Z0 = ppd2Z(46), Z1 = ppd2Z(20000), ZC = ppd2Z(26000);
type Cam = { Z: number; x: number; y: number }; // Z = screen px per mercator unit; (x, y) = Persepolis on screen
const camAt = (t: number): Cam => {
  if (t <= PULL) {
    const a = ramp(t, 0, DIVE_END, Easing.bezier(0.5, 0, 0.12, 1));
    const lz = lerp(Math.log(Z0), Math.log(Z1), a) + (Math.log(ZC) - Math.log(Z1)) * ramp(t, DIVE_END, PULL, LIN);
    return { Z: Math.exp(lz), ...ANCHOR };
  }
  const a = ramp(t, PULL, PULL_END, Easing.bezier(0.55, 0, 0.2, 1));
  return { Z: Math.exp(lerp(Math.log(ZC), Math.log(WIDE.Z), a)), x: lerp(ANCHOR.x, WIDE.x, a), y: lerp(ANCHOR.y, WIDE.y, a) };
};
const scr = (c: Cam, u: number, v: number) => ({ x: c.x + (u - PP.u) * c.Z, y: c.y + (v - PP.v) * c.Z });
const scrLL = (c: Cam, [lo, la]: LL) => scr(c, U(lo), V(la));

/* ---------- map layers ---------- */
type Layer = { src: string; u0: number; u1: number; v0: number; v1: number; o: (ppd: number, t: number) => number };
// the dive starts on the Agarlogy map itself (Blue Marble + teal sea); closer Sentinel-2 layers are colour-matched to it
// (videos/69/grade-tiles.mjs) and dissolve in as the zoom passes half their native resolution
const satLayer = (k: keyof typeof SAT): Layer => {
  const g = SAT[k], n = 2 ** g.z, N = (256 * n) / 360;
  return {
    src: `v69/sat/g${g.z}.jpg`, u0: g.x0 / n, u1: (g.x0 + g.W / 256) / n, v0: g.y0 / n, v1: (g.y0 + g.H / 256) / n,
    o: (ppd) => ramp(ppd, N * 0.42, N * 0.6, LIN),
  };
};
const BM_LAYER: Layer = { src: "v69/map.jpg", u0: U(MG.LON0), u1: U(MG.LON0 + MG.SPAN), v0: V(MG.LATMAX), v1: V(MG.LATMIN), o: () => 1 };
const SAT_LAYERS = [BM_LAYER, satLayer("z9"), satLayer("z11"), satLayer("z13"), satLayer("z14")];

const MapStack: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const ppd = cam.Z / 360;
  const nx = camAt(t + 1 / FPS);
  const blur = Math.min(5, Math.abs(Math.log(nx.Z / cam.Z)) * 14);
  // draw the stack from the finest fully opaque layer up
  const ops = SAT_LAYERS.map((l) => l.o(ppd, t));
  let first = 0;
  ops.forEach((o, i) => { if (o >= 0.999) first = i; });
  const list: [Layer, number][] = SAT_LAYERS.map((l, i) => [l, ops[i]] as [Layer, number]).filter((_, i) => i >= first && ops[i] > 0.001);
  return (
    <AbsoluteFill style={{ background: BG, filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
      {list.map(([l, o]) => {
        const a = scr(cam, l.u0, l.v0), b = scr(cam, l.u1, l.v1);
        if (b.x - a.x > 40000) return null;
        return <Img key={l.src} src={staticFile(l.src)} style={{ position: "absolute", left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y, maxWidth: "none", opacity: o }} />;
      })}
    </AbsoluteFill>
  );
};

/* the terrace outline + glow while diving, the burning ember on the wide map after the climb */
const MapMarks: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const ppd = cam.Z / 360;
  const p = scr(cam, PP.u, PP.v);
  const dotA = (1 - ramp(ppd, 1800, 3500, LIN)) * (1 - ramp(t, PH_IN, DIVE_END, LIN)) * (t < PULL ? 1 : 0);
  const rectA = ramp(ppd, 2500, 5000, LIN) * (1 - ramp(t, PH_IN, DIVE_END + 0.05, LIN)) * (t < PULL ? 1 : 0);
  const r0 = scrLL(cam, [52.8893, 29.9374]), r1 = scrLL(cam, [52.8929, 29.9328]);
  const emb = ramp(t, PULL + 0.25, PULL_END, LIN);
  const fl = 0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 9.1 + 1);
  const pulse = (t * 1.3) % 1;
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
      {dotA > 0.01 && (
        <g opacity={dotA}>
          <circle cx={p.x} cy={p.y} r={14 + 40 * pulse} fill="none" stroke={GOLD} strokeWidth={3} opacity={1 - pulse} />
          <circle cx={p.x} cy={p.y} r={9} fill={GOLD} stroke="#2a1a0e" strokeWidth={3} />
        </g>
      )}
      {rectA > 0.01 && (
        <rect x={r0.x} y={r0.y} width={r1.x - r0.x} height={r1.y - r0.y} rx={6} fill="rgba(242,184,96,.12)" stroke={GOLD} strokeWidth={3.5}
          opacity={rectA} style={{ filter: "drop-shadow(0 0 10px rgba(242,184,96,.9))" }} />
      )}
      {emb > 0.01 && (
        <g opacity={emb}>
          <circle cx={p.x} cy={p.y} r={46 * fl} fill="url(#emb)" />
          <circle cx={p.x} cy={p.y} r={7} fill="#FFE3A0" />
        </g>
      )}
      <defs>
        <radialGradient id="emb">
          <stop offset="0" stopColor="#FFD27A" stopOpacity={0.95} />
          <stop offset="0.35" stopColor="#FF8A2A" stopOpacity={0.6} />
          <stop offset="1" stopColor="#FF5A10" stopOpacity={0} />
        </radialGradient>
      </defs>
    </svg>
  );
};

/* five dark medallions with «؟» on the wide map */
const Pins: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => (
  <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
    {PLACES.map((pl, i) => {
      const k = ramp(t, T_KIA - 0.02 + i * 0.085, T_KIA + 0.3 + i * 0.085);
      if (k <= 0.001) return null;
      const p = scrLL(cam, pl.ll);
      const lift = 62;
      return (
        <g key={pl.key} opacity={k} transform={`translate(${p.x} ${p.y})`}>
          <circle r={6} fill={GOLD} stroke="#1a0f08" strokeWidth={2.5} />
          <line x1={0} y1={-6} x2={0} y2={-lift + 34} stroke={GOLD} strokeWidth={3} />
          <g transform={`translate(0 ${-lift}) scale(${0.82 + 0.18 * k})`}>
            <circle r={36} fill="#140b06" stroke={GOLD} strokeWidth={4} style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,.7))" }} />
            <circle r={29} fill="none" stroke="rgba(242,184,96,.45)" strokeWidth={1.5} />
            <text y={14} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={44} fill={GOLD}>؟</text>
          </g>
        </g>
      );
    })}
  </svg>
);

/* ---------- the Persepolis scene (photo space = the Tachara photo at height 1920, doorway centred) ---------- */
// photo 3840x2544 → scale 0.7547 (2898x1920); placed at left -909, top -220 so the gravel ends at y 1700
const PH = { left: -909, top: -220, w: 2898, h: 1920 };
const CUP = { x: 790, y: 1640 };          // foot centre on the gravel
const CS = 0.84;                           // cup scale
const PIVOT = { x: CUP.x - 58 * CS, y: CUP.y }; // the cup falls over its left foot edge
const TIP_DEG = -96;
const rot = (x: number, y: number, deg: number) => { const a = (deg * Math.PI) / 180; return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }; };
const RIM_TIPPED = (() => { const r = rot(58 * CS, -210 * CS, TIP_DEG); return { x: PIVOT.x + r.x, y: PIVOT.y + r.y }; })();
// the wine's path: from under the rim, back-left across the gravel to the foot of the terrace wall
const TRAIL: { x: number; y: number }[] = [
  { x: RIM_TIPPED.x + 6, y: CUP.y - 4 }, { x: 480, y: 1630 }, { x: 415, y: 1614 }, { x: 350, y: 1597 }, { x: 300, y: 1581 }, { x: 268, y: 1566 },
];
const trailAt = (u: number) => {
  const seg: number[] = []; let L = 0;
  for (let i = 1; i < TRAIL.length; i++) { const d = Math.hypot(TRAIL[i].x - TRAIL[i - 1].x, TRAIL[i].y - TRAIL[i - 1].y); seg.push(d); L += d; }
  let s = cl(u) * L;
  for (let i = 0; i < seg.length; i++) {
    if (s <= seg[i] || i === seg.length - 1) { const f = cl(s / seg[i]); return { x: lerp(TRAIL[i].x, TRAIL[i + 1].x, f), y: lerp(TRAIL[i].y, TRAIL[i + 1].y, f) }; }
    s -= seg[i];
  }
  return TRAIL[TRAIL.length - 1];
};
const BASE_Y = 1560, TERRACE_Y = 1100, WALL0 = TRAIL[TRAIL.length - 1].x;

export type Em = { x: number; y: number; ign: number; h: number; w: number; seed: number; smoke?: boolean };
const EMITTERS: Em[] = (() => {
  const e: Em[] = [];
  let s = 1;
  // along the spilled wine
  for (let i = 0; i <= 26; i++) { const u = i / 26; const p = trailAt(u); e.push({ ...p, ign: lerp(IGN0, IGN1, u), h: 110 + 50 * rnd(s), w: 36, seed: s++ }); }
  // along the foot of the relief wall, spreading both ways from where the wine reached it
  for (let x = -20; x <= SW + 20; x += 17) e.push({ x, y: BASE_Y + 6 * rnd(s), ign: IGN1 + Math.abs(x - WALL0) / 1500, h: 120 + 60 * rnd(s), w: 34, seed: s++ });
  // on the terrace, in front of the palace walls (the palace floor burning)
  for (let x = -20; x <= SW + 20; x += 16) {
    const plume = 0.55 + 0.9 * (0.5 + 0.5 * Math.sin(x * 0.0115 + 1.3)) * (0.6 + 0.4 * Math.sin(x * 0.031 + 0.4)); // a few tall plumes, lower between
    e.push({ x, y: TERRACE_Y + 8 * rnd(s), ign: T_ZAD + 0.18 + Math.abs(x - 540) / 1700, h: (220 + 140 * rnd(s)) * plume, w: 46, seed: s++, smoke: x % 64 < 16 });
  }
  // through the main doorway and the two windows
  for (let x = 460; x <= 620; x += 20) e.push({ x, y: 1088, ign: T_ZAD + 0.3, h: 420, w: 50, seed: s++, smoke: true });
  for (const [x0, x1, y] of [[90, 195, 955], [895, 995, 955]]) for (let x = x0; x <= x1; x += 18) e.push({ x, y, ign: T_ZAD + 0.42, h: 150, w: 30, seed: s++ });
  // roof beams: along the tops of the stone frames
  for (let x = 300; x <= 790; x += 22) e.push({ x, y: 345, ign: T_ZAD + 0.5 + Math.abs(x - 545) / 2500, h: 230, w: 40, seed: s++, smoke: true });
  for (const [x0, x1, y] of [[10, 280, 662], [808, 1075, 656]]) for (let x = x0; x <= x1; x += 22) e.push({ x, y, ign: T_ZAD + 0.55 + rnd(s) * 0.12, h: 200, w: 40, seed: s++, smoke: true });
  return e;
})();
const fireAmt = (t: number) => ramp(t, T_ZAD, T_ZAD + 0.7, LIN);

const drawFire = (c: CanvasRenderingContext2D, t: number) => drawFlames(c, t, EMITTERS, fireAmt(t));
// generic flames (also used by the main video): emitters with ignition times, smoke from those marked, embers by amount F
export const drawFlames = (c: CanvasRenderingContext2D, t: number, EMITTERS: Em[], F: number) => {
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  // smoke first (normal blend), rising and drifting right with the wind
  for (const em of EMITTERS) {
    if (!em.smoke) continue;
    const I = ramp(t, em.ign, em.ign + 0.5, LIN);
    if (I <= 0) continue;
    for (let k = 0; k < 4; k++) {
      const L = 2.4 + rnd(em.seed * 7 + k) * 0.8;
      const a = (((t - em.ign) + rnd(em.seed * 13 + k) * L) % L) / L;
      const age = t - em.ign;
      if (a * L > age + 0.05) continue; // not born yet
      const x = em.x + a * (110 + 60 * rnd(em.seed + k)) + 18 * Math.sin(t * 1.3 + em.seed);
      const y = em.y - em.h * 0.55 - a * 620;
      const r = 50 + a * 190;
      const al = 0.5 * I * Math.min(1, a / 0.12) * (1 - a);
      // lit from below by the fire near the flames, cooling to soot as it rises
      const sc = [Math.round(lerp(118, 46, a)), Math.round(lerp(84, 36, a)), Math.round(lerp(60, 30, a))].join(",");
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${sc},${al})`);
      g.addColorStop(1, `rgba(${sc},0)`);
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
  }
  c.globalCompositeOperation = "lighter";
  // flame tongues: tapered teardrops that flicker in height and sway at the tip, white-yellow at the root → orange → red at the tip
  for (const em of EMITTERS) {
    const I = ramp(t, em.ign, em.ign + 0.35, LIN);
    if (I <= 0) continue;
    for (let k = 0; k < 3; k++) {
      const sd = em.seed * 31 + k * 7;
      const n = 0.5 + 0.25 * Math.sin(t * (9 + 5 * rnd(sd)) + sd) + 0.25 * Math.sin(t * (17 + 7 * rnd(sd + 1)) + sd * 1.7);
      const H = em.h * (0.45 + 0.55 * I) * (0.5 + 0.7 * n) * (k === 0 ? 1 : 0.55 + 0.3 * rnd(sd + 2));
      const w = em.w * (k === 0 ? 1 : 0.6) * (0.75 + 0.25 * I);
      const x = em.x + (k - 1) * em.w * 0.35;
      const dx = Math.sin(t * 3.1 + sd) * H * 0.12 + Math.sin(t * 8.3 + sd * 2) * H * 0.05 + H * 0.06;
      const y = em.y;
      const yb = y + w * 0.45; // soft rounded root below the line: no hard edge where the tongues start
      const g = c.createLinearGradient(x, yb, x + dx, y - H);
      const al = (k === 0 ? 0.42 : 0.3) * I;
      const f0 = (yb - y) / (yb - y + H);
      g.addColorStop(0, "rgba(255,200,120,0)");
      g.addColorStop(f0 * 0.9, `rgba(255,214,140,${al * 0.7})`);
      g.addColorStop(f0 + 0.1, `rgba(255,190,85,${al})`);
      g.addColorStop(0.55, `rgba(245,105,28,${al * 0.75})`);
      g.addColorStop(1, "rgba(180,40,10,0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - w / 2, y);
      c.bezierCurveTo(x - w / 2, y - H * 0.38, x + dx - w * 0.2, y - H * 0.7, x + dx, y - H);
      c.bezierCurveTo(x + dx + w * 0.2, y - H * 0.7, x + w / 2, y - H * 0.38, x + w / 2, y);
      c.quadraticCurveTo(x, yb + w * 0.2, x - w / 2, y);
      c.closePath();
      c.fill();
    }
  }
  for (const em of EMITTERS) {
    const I = ramp(t, em.ign, em.ign + 0.35, LIN);
    if (I <= 0) continue;
    const K = 4;
    for (let k = 0; k < K; k++) {
      const L = 0.42 + 0.38 * rnd(em.seed * 3 + k);
      const a = ((t + rnd(em.seed * 5 + k) * L) % L) / L;
      const hx = em.h * (0.55 + 0.6 * rnd(em.seed * 11 + k)) * (0.35 + 0.65 * I);
      const x = em.x + (rnd(em.seed * 17 + k) - 0.5) * em.w + Math.sin(t * 6 + em.seed + k) * 7 * a;
      const y = em.y - a * hx;
      const r = em.w * 0.34 * Math.pow(1 - a, 0.65) * (0.45 + 0.55 * I) + 1.5;
      const al = 0.32 * I * Math.pow(1 - a, 1.1);
      const col = a < 0.22 ? "255,236,180" : a < 0.55 ? "255,160,60" : "225,72,22";
      c.save();
      c.translate(x, y);
      c.scale(1, 1.7);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, `rgba(${col},${al})`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      c.restore();
    }
  }
  // embers
  if (F > 0) {
    for (let i = 0; i < 140; i++) {
      const L = 1.2 + rnd(i * 3) * 0.9;
      const a = ((t + rnd(i * 7) * L) % L) / L;
      const src = EMITTERS[Math.floor(rnd(i * 19) * EMITTERS.length)];
      if (t < src.ign + 0.2) continue;
      const x = src.x + a * 140 * (rnd(i) - 0.3) + Math.sin(t * 4 + i) * 12;
      const y = src.y - 40 - a * (380 + 200 * rnd(i * 5));
      c.fillStyle = `rgba(255,${190 + Math.round(50 * rnd(i))},110,${0.9 * (1 - a) * F})`;
      c.beginPath(); c.arc(x, y, 1.6 + 1.6 * rnd(i * 23), 0, Math.PI * 2); c.fill();
    }
  }
  c.globalCompositeOperation = "source-over";
};

const FireCanvas: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (c) drawFire(c, t); }, [t]);
  return <canvas ref={ref} width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, filter: "blur(1.4px)" }} />;
};

/* a gold Achaemenid-style beaker (fluted, lotus band), lit from the setting sun on the right */
const Cup: React.FC<{ t: number }> = ({ t }) => {
  const u = ramp(t, TIP, TIP + 0.27, (x) => x * x);         // falls under gravity
  const settle = Math.sin(cl((t - TIP - 0.27) / 0.16) * Math.PI) * 3 * (t > TIP + 0.27 ? 1 : 0);
  const deg = TIP_DEG * u + settle;
  const wineIn = 1 - ramp(t, TIP + 0.1, TIP + 0.3, LIN);
  const flutes = [-60, -42, -24, -8, 8, 24, 42, 60];
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="cupG" x1="0" x2="1">
          <stop offset="0" stopColor="#4a2f0c" />
          <stop offset="0.22" stopColor="#a7741f" />
          <stop offset="0.44" stopColor="#f6d98f" />
          <stop offset="0.58" stopColor="#d6a23f" />
          <stop offset="0.8" stopColor="#8a5c18" />
          <stop offset="1" stopColor="#3a2407" />
        </linearGradient>
        <linearGradient id="cupV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff2c8" stopOpacity={0.35} />
          <stop offset="0.35" stopColor="#fff2c8" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.35} />
        </linearGradient>
        <radialGradient id="wineS" cx="0.4" cy="0.4">
          <stop offset="0" stopColor="#8e1a2a" />
          <stop offset="1" stopColor="#2a0409" />
        </radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      {/* contact shadow on the gravel */}
      <ellipse cx={CUP.x - 120 * u} cy={CUP.y + 4} rx={92 + 110 * u} ry={13} fill="rgba(0,0,0,.5)" filter="url(#soft)" />
      <g transform={`translate(${PIVOT.x} ${PIVOT.y}) rotate(${deg}) scale(${CS}) translate(58 0)`}>
        {/* foot */}
        <path d="M -58,0 C -54,-8 -30,-14 -18,-30 L 18,-30 C 30,-14 54,-8 58,0 Z" fill="url(#cupG)" />
        <ellipse cx={0} cy={0} rx={58} ry={7} fill="#5a3a10" />
        {/* body */}
        <path d="M -20,-30 C -62,-62 -88,-140 -86,-210 L 86,-210 C 88,-140 62,-62 20,-30 Z" fill="url(#cupG)" />
        {flutes.map((x, i) => (
          <path key={i} d={`M ${x * 0.28},-34 C ${x * 0.75},-70 ${x * 1.02},-140 ${x * 1.0},-196`} stroke={i % 2 ? "rgba(60,36,8,.45)" : "rgba(255,236,180,.28)"} strokeWidth={i % 2 ? 3 : 2} fill="none" />
        ))}
        {/* lotus band under the rim */}
        {Array.from({ length: 11 }, (_, i) => -75 + i * 15).map((x, i) => (
          <path key={i} d={`M ${x - 6},-186 Q ${x},-200 ${x + 6},-186`} stroke="rgba(70,42,10,.6)" strokeWidth={2.2} fill="none" />
        ))}
        <path d="M -86,-210 C -88,-140 -62,-62 -20,-30 L 20,-30 C 62,-62 88,-140 86,-210 Z" fill="url(#cupV)" />
        {/* rim + wine surface */}
        <ellipse cx={0} cy={-210} rx={86} ry={15} fill="#2b1704" />
        {wineIn > 0.01 && <ellipse cx={0} cy={-208} rx={78} ry={11} fill="url(#wineS)" opacity={wineIn} />}
        {wineIn > 0.01 && <ellipse cx={-22} cy={-210} rx={26} ry={3} fill="rgba(255,190,200,.35)" opacity={wineIn} />}
        <ellipse cx={0} cy={-210} rx={86} ry={15} fill="none" stroke="#ffe7a8" strokeWidth={3.5} />
        <path d="M 30,-205 C 60,-180 70,-120 52,-60" stroke="rgba(255,250,225,.55)" strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/* the wine: a pour from the rim, then a glossy dark-red run back across the gravel to the wall */
const Spill: React.FC<{ t: number }> = ({ t }) => {
  const pour = ramp(t, TIP + 0.24, TIP + 0.34, LIN) * (1 - ramp(t, SPILL1 - 0.1, SPILL1 + 0.2, LIN));
  const run = ramp(t, SPILL0, SPILL1, Easing.bezier(0.3, 0.5, 0.4, 1));
  const burnt = ramp(t, IGN0, IGN1 + 0.6, LIN); // the wine darkens as it burns
  if (run <= 0 && pour <= 0) return null;
  const n = 70;
  const blobs = Array.from({ length: n + 1 }, (_, i) => {
    const u = (i / n) * run;
    const p = trailAt(u);
    const w = lerp(44, 20, u) * (0.7 + 0.6 * rnd(i * 3.3)) * (i === n ? 0.8 : 1);
    return { x: p.x + (rnd(i * 7.1) - 0.5) * 10, y: p.y + (rnd(i * 5.7) - 0.5) * 5, rx: w, ry: w * 0.24 };
  });
  const pool = ramp(t, TIP + 0.26, SPILL1, OUT);
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="pourG" x1="0" x2="1">
          <stop offset="0" stopColor="#3a050d" />
          <stop offset="0.5" stopColor="#9e2235" />
          <stop offset="1" stopColor="#3a050d" />
        </linearGradient>
      </defs>
      {pour > 0.01 && (
        <path d={`M ${RIM_TIPPED.x - 4},${RIM_TIPPED.y - 10} C ${RIM_TIPPED.x - 14},${RIM_TIPPED.y + 4} ${RIM_TIPPED.x - 8},${CUP.y - 14} ${RIM_TIPPED.x + 2},${CUP.y - 4}`}
          stroke="url(#pourG)" strokeWidth={14 * pour} fill="none" strokeLinecap="round" opacity={0.95} />
      )}
      <g opacity={1 - 0.55 * burnt}>
        <ellipse cx={RIM_TIPPED.x + 10} cy={CUP.y - 3} rx={100 * pool} ry={20 * pool} fill="#3c060e" />
        {blobs.map((b, i) => <ellipse key={i} cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} fill="#4a0812" opacity={0.9} />)}
        {blobs.filter((_, i) => i % 4 === 0).map((b, i) => <ellipse key={i} cx={b.x - 4} cy={b.y - b.ry * 0.3} rx={b.rx * 0.4} ry={b.ry * 0.22} fill="rgba(230,120,135,.3)" />)}
        <ellipse cx={RIM_TIPPED.x - 8} cy={CUP.y - 7} rx={30 * pool} ry={4 * pool} fill="rgba(255,170,180,.35)" />
      </g>
    </svg>
  );
};

const Scene: React.FC<{ t: number }> = ({ t }) => {
  const inA = ramp(t, PH_IN, DIVE_END + 0.18, IO);
  const outA = ramp(t, PULL, PULL + 0.36, IO);
  const a = inA * (1 - outA);
  if (a <= 0.001) return null;
  const m = lerp(1.28, 1, ramp(t, PH_IN, DIVE_END + 0.3, OUT)) * lerp(1, 1.045, ramp(t, DIVE_END + 0.3, PULL, LIN)) * lerp(1, 0.32, ramp(t, PULL, PULL + 0.42, Easing.bezier(0.5, 0, 0.6, 1)));
  const bl = 9 * (1 - ramp(t, PH_IN, DIVE_END + 0.22, OUT)) + 6 * outA;
  const F = fireAmt(t);
  const fl = 0.86 + 0.14 * Math.sin(t * 19) * Math.sin(t * 7.3 + 2);
  const bright = lerp(1.0, 0.5, F);
  const photoF = `brightness(${bright.toFixed(3)}) sepia(${lerp(0.32, 0.42, F).toFixed(3)}) saturate(${lerp(1.12, 1.25, F).toFixed(3)}) contrast(1.06)${bl > 0.3 ? ` blur(${bl.toFixed(1)}px)` : ""}`;
  return (
    <AbsoluteFill style={{ opacity: a, transformOrigin: `${ANCHOR.x}px ${ANCHOR.y}px`, transform: `scale(${m.toFixed(4)})` }}>
      <Img src={staticFile("v69/footage/s00a.jpg")} style={{ position: "absolute", left: PH.left, top: PH.top, width: PH.w, height: PH.h, maxWidth: "none", filter: photoF }} />
      {/* golden hour, then night falls with the fire */}
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 760, background: `linear-gradient(180deg, rgba(255,150,60,${(0.34 * (1 - F)).toFixed(3)}) 0%, rgba(255,170,80,0) 100%)` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 900, background: `linear-gradient(180deg, rgba(16,7,4,${(0.82 * F).toFixed(3)}) 0%, rgba(16,7,4,${(0.55 * F).toFixed(3)}) 55%, rgba(16,7,4,0) 100%)` }} />
      {/* firelight on the stone */}
      <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: F * fl, background: "radial-gradient(ellipse 760px 520px at 540px 1180px, rgba(255,120,40,.55) 0%, rgba(255,90,30,.18) 55%, rgba(255,90,30,0) 100%), radial-gradient(ellipse 900px 260px at 380px 1580px, rgba(255,130,40,.45) 0%, rgba(255,130,40,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 1600, width: SW, height: 900, background: `linear-gradient(180deg, rgba(14,8,5,0) 0px, ${BG} 110px)` }} />
      <Spill t={t} />
      <Cup t={t} />
      <FireCanvas t={t} />
    </AbsoluteFill>
  );
};

/* ---------- title + captions ---------- */
const Title: React.FC<{ t: number }> = ({ t }) => {
  const a = ramp(t, L1 - 0.05, L1 + 0.35) * (1 - ramp(t, L2 - 0.2, L2 + 0.15, IO));
  if (a <= 0.001) return null;
  const k2 = ramp(t, T_PAD - 0.05, T_PAD + 0.3);
  const k3 = ramp(t, T_KIA - 0.05, T_KIA + 0.3);
  const bg = 1 - ramp(t, PULL + 0.3, PULL_END, LIN) * 0.3;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: a }}>
      <div style={{ position: "absolute", left: -40, right: -40, top: -140, height: 560, background: `radial-gradient(ellipse 620px 260px at 50% 50%, rgba(14,8,5,${0.55 * bg}) 0%, rgba(14,8,5,0) 100%)` }} />
      <div style={{ position: "relative", fontFamily: FA_T, fontWeight: 900, fontSize: 150, lineHeight: 1.15, transform: `translateY(${(1 - a) * 24}px)` }}>
        <span style={goldText}>مست‌ترین</span>
      </div>
      <div style={{ position: "relative", fontFamily: FA_T, fontWeight: 900, fontSize: 84, lineHeight: 1.3, color: INK, opacity: k2, transform: `translateY(${(1 - k2) * 18}px)`, textShadow: "0 4px 16px rgba(0,0,0,.85)" }}>
        پادشاه‌های تاریخ
      </div>
      <div style={{ position: "relative", marginTop: 14, fontFamily: FA_UI, fontWeight: 900, fontSize: 54, color: GOLD, opacity: k3, transform: `translateY(${(1 - k3) * 14}px)`, textShadow: "0 3px 12px rgba(0,0,0,.9)" }}>
        کیا بودن؟
      </div>
    </div>
  );
};

const KW = ["تخت", "جمشید", "مست", "آتیش", "زد"];
const SHADOW = "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)";
const HookCaption: React.FC<{ t: number }> = ({ t }) => {
  const ln = LINES[0];
  const a = ramp(t, ln.s - 0.1, ln.s + 0.05, LIN) * (1 - ramp(t, L1 - 0.12, L1 + 0.05, IO));
  if (a <= 0.001) return null;
  const chunks = [ln.words.slice(0, 3), ln.words.slice(3)];
  const ci = t < ln.words[3].s - 0.06 ? 0 : 1;
  const c = chunks[ci];
  const k = cl((t - c[0].s + 0.08) / 0.14);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 40, right: 40, top: 1300, textAlign: "center", opacity: a * k,
      fontFamily: FA_UI, fontWeight: 900, fontSize: 78, lineHeight: 1.3, transform: `translateY(${(1 - k) * 16}px)`,
    }}>
      {c.map((w, j) => {
        const on = t >= w.s - 0.03;
        const kw = KW.includes(norm(w.w));
        const big = norm(w.w) === "آتیش" || norm(w.w) === "زد";
        return (
          <span key={j} style={{
            color: kw ? (on ? GOLD : "rgba(242,184,96,.5)") : on ? "#fff" : "rgba(255,255,255,.5)", textShadow: SHADOW, margin: "0 10px",
            display: "inline-block", fontSize: big ? 96 : undefined,
          }}>
            {w.w.replace(/[«»:…!؛]/g, "")}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- composition ---------- */
export const V69Hook: React.FC<{ times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / FPS;
  return <HookScene t={t} />;
};
export const HookScene: React.FC<{ t: number }> = ({ t }) => {
  const cam = camAt(t);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapStack t={t} cam={cam} />
      <MapMarks t={t} cam={cam} />
      <Scene t={t} />
      <Pins t={t} cam={cam} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 52%, rgba(14,8,5,.55) 100%)" }} />
      <Title t={t} />
      <HookCaption t={t} />
    </AbsoluteFill>
  );
};

// shared with the main video (Video.tsx)
export { GOLD, INK, BG, FA_T, FA_UI, cl, OUT, IO, LIN, ramp, lerp, rnd, norm, goldText, LINES, Wd, U, V, PP, WIDE, PLACES, Title, SHADOW };
export type { LL };

// for the cloud render (tools/cloud-sync.mjs 69 --file=Hook --export=V69HOOK)
export const V69HOOK = V69Hook, V69HOOK_FPS = FPS, V69HOOK_FRAMES = HOOK_FRAMES;

export const HOOK_LOOK = [0, 0.45, DIVE_END - 0.15, DIVE_END + 0.2, TIP + 0.2, T_ZAD, T_ZAD + 0.35, L1 + 0.3, T_KIA, PULL + 0.4, HOOK_END - 0.05];
