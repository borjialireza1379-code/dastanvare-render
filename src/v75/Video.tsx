import React from "react";
import { AbsoluteFill, Html5Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { K, FinishDefs, FinishTop, Part } from "./ink70";
import type { Pt } from "./ink70";
import { Hand, GoldCoin } from "./cast";
import type { Ex, ArmPose } from "./cast";
import { NameTag } from "./cast70";
import { Ariobarzan, AriobarzanHead, Youtab, Alexander, AlexanderHead, Shepherd, Hoplite, PersianSoldier, Boulder, Arrow, Akinakes, Spear, Bow } from "./cast75";
import {
  FPS, TOTAL, FRAMES, W, WS, cl, lerp, rnd, ramp, win, IO, OUT, SOFT, LIN, GOLD, INK, COBALT, RED, SHADOW, FA_T, FA_UI, goldText, norm,
  C, tgt, fit, scr, camFrom, MapLayer, arcPts, along, ptsD, Chip,
} from "./base";
import type { Cam as MCam, Key, LL, P, Wd } from "./base";
import { BloodSmear, Flame, Smoke, Embers, Blade, FollowBtn, YearCounter } from "./parts";

// v75 «آریوبرزن و تنگه‌ی تکاب» (Agarlogy reel). The user's own take (1.25×, pauses ≤ 0.3 s), text verbatim.
// v70 format: the hook is hand-inked cel animation (cast coded in cast75.tsx on the backgrounds the user generated from
// videos/75/backgrounds.md), the march and the encirclement on the satellite map, the battle and the ending back on the
// painted sets. Calm, purposeful motion (v73): eased poses, hard cuts, slow camera; symbolic violence only. No logo.
export const V75_FPS = FPS, V75_FRAMES = FRAMES;
export { FPS, FRAMES };

/* ---------- timing: every event hangs on a spoken word ---------- */
const T = {
  jenaze: W(0, "جنازه"), sarbaz0: W(0, "سرباز"),
  in1: W(1, "این"), dast: W(1, "دست"), sepah1: W(1, "سپاه"), eskandar1: W(1, "اسکندر"), ru1: W(1, "رو"), zamin: W(1, "زمین‌گیر"),
  amma2: W(2, "اما"), bozorg: W(2, "بزرگ‌ترین"), tarikh2: W(2, "تاریخ"), posht2: W(2, "پشت"), tange2: W(2, "تنگه"), motevaghef: W(2, "متوقف"),
  hame3: W(3, "همه‌چیز"), eskandar3: W(3, "اسکندر"), babel: W(3, "بابل"), sepahi: W(3, "سپاهی"), samt: W(3, "سمت"), takht3: W(3, "تخت‌جمشید"),
  mitakht: W(3, "می‌تاخت"), tanha: W(3, "تنها"), barik3: W(3, "باریک"), kuhestan3: W(3, "کوهستان"), tekabT: W(3, "تنگه", 1),
  ario4: W(4, "آریوبرزن"), youtab: W(4, "یوتاب"), mosht: W(4, "مشتی"), balaye: W(4, "بالای"), sangar: W(4, "سنگر"),
  ba4: W(4, "با"), raha: W(4, "رها"), ghool: W(4, "غول‌پیکر"), tir: W(4, "تیراندازی"), lezhion: W(4, "لژیون‌های"), khak: W(4, "خاک‌وخون"),
  eskandar4: W(4, "اسکندر", 1), avalin: W(4, "اولین"), majbur: W(4, "مجبور"), aghab: W(4, "عقب‌نشینی"),
  amma5: W(5, "اما"), shamshir5: W(5, "شمشیر"), khianat: W(5, "خیانت"), yek5: W(5, "یک"), sekke: W(5, "سکه‌های"), tala: W(5, "طلا"),
  rah5: W(5, "راه"), makhfi: W(5, "مخفی"), posht5: W(5, "پشت"), lo: W(5, "لو"),
  sepah6: W(6, "سپاه"), shab: W(6, "شب"), zad6: W(6, "زد"), jelo: W(6, "جلو"), aghab6: W(6, "عقب"), mohasere: W(6, "محاصره"),
  ario6: W(6, "آریوبرزن"), did: W(6, "دید"), hich: W(6, "هیچ"), nist: W(6, "نیست"), shamshir6: W(6, "شمشیر"), keshid: W(6, "کشید"), ta6: W(6, "تا"),
  khun: W(6, "خون"), amma6: W(6, "اما"),
  shayad: W(7, "شاید"), amma7: W(7, "اما"), baha: W(7, "بهای"),
  va8: W(8, "و"), esmesho: W(8, "اسمشو"),
  page: W(9, "پیجمو"), donbal: W(9, "دنبال"),
};

/* ---------- calm motion helpers (v73) ---------- */
const sm = (t: number, keys: [number, number][], d = 0.45) => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  if (i === 0 || t < keys[i][0]) return keys[0][1];
  return lerp(keys[i - 1][1], keys[i][1], IO(cl((t - keys[i][0]) / d)));
};
const smP = (t: number, keys: [number, ArmPose][], d = 0.45): ArmPose => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const u = i === 0 ? 1 : cl((t - keys[i][0]) / d);
  return [sm(t, keys.map(([k, p]) => [k, p[0]]), d), sm(t, keys.map(([k, p]) => [k, p[1]]), d), (u > 0.5 || i === 0 ? keys[i][1][2] : keys[i - 1][1][2])];
};
/* a living face, kept quiet: a blink every ~3.5 s, a small glance every ~1.8 s */
const live = (ex: Ex, t: number, seed: number): Ex => {
  const p = 3.2 + rnd(seed) * 1.2, ph = (t + rnd(seed + 1) * p) % p;
  const b = ex.shock || ex.open < 0.15 ? 1 : ph < 0.1 ? 0.05 : 1;
  const st = Math.floor(t / 1.8 + rnd(seed + 2) * 3);
  return { ...ex, open: ex.open * b, look: [cl(ex.look[0] + (rnd(seed + st * 7) - 0.5) * 0.12, -1, 1), cl(ex.look[1] + (rnd(seed + st * 13) - 0.5) * 0.08, -1, 1)] };
};
const breathe = (t: number, k = 1) => Math.sin(t * 1.9) * k;
const X: Record<string, Ex> = {
  neutral: { brow: 0.15, open: 0.9, look: [0, 0], mouth: "line" },
  anger: { brow: 1, open: 0.75, look: [0, 0], mouth: "shout", jaw: 0.5, pupil: 0.5, flare: 1 },
  shock: { brow: -0.6, open: 1, look: [0, 0], mouth: "open", jaw: 1, shock: true },
  smug: { brow: -0.15, open: 0.55, look: [0.3, 0.1], mouth: "smirk", browUp: 0.7 },
  grin: { brow: -0.25, open: 0.5, look: [0.4, 0], mouth: "grin", jaw: 0.15 },
  sly: { brow: 0.35, open: 0.55, look: [0, 0], mouth: "smirk", browUp: 0.3 },
  resolve: { brow: 0.55, open: 0.85, look: [0, 0], mouth: "clench" },
  calm: { brow: 0.35, open: 0.8, look: [0, 0], mouth: "line" },
  clench: { brow: 0.95, open: 0.72, look: [0, 0], mouth: "clench", flare: 0.7 },
  strain: { brow: 0.85, open: 0.6, look: [-0.6, 0.25], mouth: "clench", flare: 0.8 },
  tired: { brow: 0.3, open: 0.5, look: [0, 0.45], mouth: "frown", sad: 0.4 },
};
/* the war cry: the jaw follows the spoken words of a line */
const shout = (t: number, si: number, base: Ex = X.anger): Ex => {
  const w = WS.find((q) => q.si === si && t >= q.s && t <= q.e + 0.04);
  const env = w ? Math.sin(Math.PI * cl((t - w.s) / Math.max(0.05, w.e - w.s + 0.04))) : 0;
  return { ...base, mouth: "shout", jaw: 0.22 + 0.55 * env };
};

/* ---------- placing ---------- */
type Pl = { x: number; y: number; s: number; m?: 1 | -1; rot?: number; op?: number };
const At: React.FC<Pl & { children: React.ReactNode }> = ({ x, y, s, m = 1, rot = 0, op, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * m} ${s}) translate(-500 -1890)`} opacity={op}>{children}</g>
);
const Shadow: React.FC<{ x: number; y: number; w: number; op?: number }> = ({ x, y, w, op = 0.42 }) => (
  <ellipse cx={x} cy={y} rx={w} ry={w * 0.15} fill="#1a0c06" opacity={op} style={{ filter: "blur(9px)" }} />
);
const SWORD = (g = 0) => <g transform="rotate(90)"><Akinakes glint={g} /></g>;
const SPEAR = <g transform="rotate(-90)"><Spear /></g>;
const BOW_AIM = (d: number) => <g transform="rotate(-90)"><Bow draw={d} /></g>;
const AIM_L: ArmPose = [-95, 5, "hold"], AIM_R: ArmPose = [100, 170, "pinch"];

/* ---------- the ink scene: the user's painted set (an <Img>) + the coded cast in the cel finish ---------- */
type Cm = { x: number; y: number; z: number };
const camL = (a: Cm, b: Cm, u: number): Cm => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) });
const clampBg = (c: Cm): Cm => { const hw = 540 / c.z, hh = 960 / c.z; return { ...c, x: cl(c.x, hw, 1080 - hw), y: cl(c.y, hh, 1920 - hh) }; };
const camT = (c: Cm) => `translate(540 960) scale(${c.z}) translate(${-c.x} ${-c.y})`;
const toScr = (c: Cm, x: number, y: number): P => ({ x: 540 + (x - c.x) * c.z, y: 960 + (y - c.y) * c.z });
const TINTS = {
  day: "1 0.02 0 0 0.01  0 0.97 0.01 0 0  0 0.02 0.93 0 0  0 0 0 1 0",
  dusk: "1.02 0.05 0 0 0.03  0.01 0.92 0.02 0 0.01  0 0.03 0.84 0 0.01  0 0 0 1 0",
  night: "0.42 0.05 0.05 0 0.0  0.03 0.48 0.07 0 0.02  0.05 0.09 0.74 0 0.06  0 0 0 1 0",
  firelit: "0.92 0.12 0 0 0.05  0.05 0.6 0 0 0.01  0 0.03 0.4 0 0.02  0 0 0 1 0",
  dawn: "0.96 0.06 0.02 0 0.03  0.02 0.88 0.06 0 0.02  0.04 0.05 0.92 0 0.04  0 0 0 1 0",
  fire: "1.04 0.1 0 0 0.05  0.03 0.8 0 0 0.0  0 0.02 0.64 0 0  0 0 0 1 0",
  gold: "1.04 0.1 0 0 0.05  0.03 0.94 0 0 0.02  0 0.03 0.78 0 0  0 0 0 1 0",
};
type Tint = keyof typeof TINTS;
type InkO = { t: number; f: number; u: number; bg: string; b: [Cm, Cm]; c?: [Cm, Cm]; tint: Tint; blur?: number; bgFx?: string };
// cast: tinted, in world space · over: world space, untinted (fire, glow, lit doubles) · fx: screen-space SVG · html: on top
const ink = (o: InkO, cast: React.ReactNode, over?: React.ReactNode, fx?: (cc: Cm) => React.ReactNode, html?: (cc: Cm) => React.ReactNode) => {
  const e = IO(o.u), bgc = clampBg(camL(o.b[0], o.b[1], e)), cc = o.c ? camL(o.c[0], o.c[1], e) : bgc;
  const bf = [o.blur && o.blur > 0.2 ? `blur(${o.blur}px)` : "", o.bgFx ?? ""].join(" ").trim();
  return (
    <AbsoluteFill style={{ background: "#1a0c06", overflow: "hidden" }}>
      <Img src={staticFile(`v75/bg/${o.bg}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, maxWidth: "none", transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${bgc.z}) translate(${-bgc.x}px, ${-bgc.y}px)`, filter: bf || undefined }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <FinishDefs seed={7 + (o.f % 3)} />
        <defs>{(Object.keys(TINTS) as Tint[]).map((k) => <filter key={k} id={`t_${k}`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={TINTS[k]} /></filter>)}</defs>
        <g filter="url(#cel)">
          <g transform={camT(cc)}>
            <g filter={`url(#t_${o.tint})`}>{cast}</g>
            {over}
          </g>
        </g>
        {fx?.(cc)}
        <FinishTop t={o.t} w={1080} h={1920} />
      </svg>
      {html?.(cc)}
    </AbsoluteFill>
  );
};
const BG1 = "bg1-cliff-dusk", BG2 = "bg2-gorge-above", BG3 = "bg3-gorge-floor", BG4 = "bg4-shepherd-night", BG5 = "bg5-last-stand-dawn", BG6 = "bg6-persepolis-fire";

/* ---------- the Macedonian column seen from the cliff top (bg2): tiny figures on the gorge road ---------- */
// traced on bg2 from the first render (QC 2026-12-13: the first path ran along the cliff foot, left of the road)
const ROAD: P[] = [[578, 470], [562, 600], [542, 740], [517, 900], [493, 1060], [462, 1240], [418, 1400], [363, 1550], [308, 1710]].map(([x, y]) => ({ x, y }));
const Mini: React.FC<{ x: number; y: number; s: number; fall?: number; op?: number }> = ({ x, y, s, fall = 0, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${fall * 80}) scale(${s})`} opacity={op}>
    <line x1={-6} y1={12} x2={14} y2={-44} stroke="#4e2f1a" strokeWidth={2.6} />
    <ellipse cx={0} cy={9} rx={9} ry={12} fill={K.cobaltD} stroke={K.ink} strokeWidth={1.6} />
    <circle cx={-5} cy={7} r={7.5} fill={K.cobalt} stroke="#c99042" strokeWidth={2} />
    <circle cx={2} cy={-6} r={5.2} fill="#c99042" stroke={K.ink} strokeWidth={1.4} />
    <path d="M -2 -11 L 6 -9" stroke={K.red} strokeWidth={2.6} strokeLinecap="round" />
  </g>
);
type Hit = { u: number; t: number };
const colAt = (i: number, t: number) => ((i / 34) * 0.96 + t * 0.008) % 0.96 + 0.02;
const Column: React.FC<{ t: number; stop?: number; hits?: Hit[] }> = ({ t, stop = 1e9, hits = [] }) => {
  const tm = Math.min(t, stop);
  return (
    <g>
      {Array.from({ length: 34 }, (_, i) => {
        const u = colAt(i, tm), p = along(ROAD, u), s = lerp(0.6, 1.55, u);
        const side = i % 2 ? 1 : -1, nx = -Math.sin(p.ang), ny = Math.cos(p.ang);
        let fall = 0;
        for (const h of hits) if (Math.abs(u - h.u) < 0.045 && t > h.t) fall = Math.max(fall, ramp(t, h.t, h.t + 0.45, IO) * (0.7 + 0.3 * rnd(i)));
        const op = Math.min(1, (u - 0.02) / 0.05, (0.98 - u) / 0.05) * (1 - 0.35 * fall);
        return <Mini key={i} x={p.x + nx * side * 9 * s} y={p.y + ny * side * 9 * s} s={s} fall={fall * side} op={op} />;
      })}
    </g>
  );
};

/* ---------- Macedonian ranks in the gorge (bg3), receding into the gap ---------- */
const RANKS = [
  { y: 1395, s: 0.045, xs: [610, 640, 670, 700] },
  { y: 1430, s: 0.06, xs: [580, 620, 660, 700, 740] },
  { y: 1480, s: 0.08, xs: [530, 585, 640, 695, 750] },
  { y: 1555, s: 0.105, xs: [440, 515, 590, 665, 740, 815] },
  { y: 1660, s: 0.14, xs: [290, 390, 720, 820, 930] },
];
const Ranks: React.FC<{ t: number; stop?: number }> = ({ t, stop = 1e9 }) => (
  <g>
    {RANKS.map((r, j) => r.xs.map((x, i) => (
      <At key={`${j}-${i}`} x={x} y={r.y} s={r.s}><Hoplite s={9101 + j * 40 + i * 7} t={t} walk={t < stop ? 1 : 0} /></At>
    )))}
  </g>
);

/* ---------- arrows ---------- */
const ArrowAt: React.FC<{ x: number; y: number; ang: number; s?: number; op?: number }> = ({ x, y, ang, s = 1, op = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${(ang * 180) / Math.PI}) scale(${s})`} opacity={op}><Arrow s={9311} len={240} /></g>
);
// a volley arcing from the archers (bottom right, off frame) over the sky down into the gorge (left)
const Volley: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => (
  <g>
    {Array.from({ length: 16 }, (_, i) => {
      const ts = t0 + i * 0.05 + rnd(i) * 0.08, d = 0.95;
      const p = (t - ts) / d;
      if (p <= 0 || p >= 1) return null;
      const x0 = 1180 + rnd(i + 3) * 120, y0 = 1250 + rnd(i + 5) * 260, x1 = -160 - rnd(i + 7) * 100, y1 = 900 + rnd(i + 9) * 300, h = 760 + rnd(i + 11) * 200;
      const x = lerp(x0, x1, p), y = lerp(y0, y1, p) - h * 4 * p * (1 - p);
      const vx = x1 - x0, vy = y1 - y0 - h * 4 * (1 - 2 * p);
      return <ArrowAt key={i} x={x} y={y} ang={Math.atan2(vy, vx)} s={0.8 + 0.3 * rnd(i + 13)} />;
    })}
  </g>
);
// arrows raining into the gorge (steep, from the cliff tops)
const Rain: React.FC<{ t: number; t0: number; n?: number }> = ({ t, t0, n = 22 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const ts = t0 + i * 0.095 + rnd(i + 1) * 0.06, d = 0.5;
      const p = (t - ts) / d;
      if (p <= 0 || p >= 1) return null;
      const x0 = -80 + rnd(i + 21) * 1000, y0 = -150, ang = 1.22 + (rnd(i + 23) - 0.5) * 0.2;
      const L = 2300 * p;
      return <ArrowAt key={i} x={x0 + Math.cos(ang) * L} y={y0 + Math.sin(ang) * L} ang={ang} s={1.1} />;
    })}
  </g>
);

/* ---------- map pieces ---------- */
const rp = (c: MCam, lls: LL[], bend = 0.06) => arcPts(lls.map((l) => scr(c, l)), bend);
// the army's route: a glowing gold light band with a bright comet head, as on the earlier Agarlogy maps (user, 2026-12-13)
const Route: React.FC<{ pts: P[]; u: number; w?: number; dash?: boolean; head?: boolean; op?: number }> = ({ pts, u, w = 10, dash, head = true, op = 1 }) => {
  if (u <= 0.001 || op <= 0.001) return null;
  const d = ptsD(pts, u), tip = along(pts, u), da = dash ? `${w * 1.7} ${w * 1.5}` : undefined;
  const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: da } as const;
  return (
    <g opacity={op}>
      <path d={d} {...line} stroke="#F2B860" strokeWidth={w * 3.4} opacity={0.3} style={{ filter: "blur(8px)" }} />
      <path d={d} {...line} stroke="#F2B860" strokeWidth={w} style={{ filter: "drop-shadow(0 0 8px #F2B860) drop-shadow(0 0 20px rgba(242,184,96,.85))" }} />
      <path d={d} {...line} stroke="#FFF4D6" strokeWidth={w * 0.36} opacity={0.95} />
      {head && <g transform={`translate(${tip.x} ${tip.y})`}><circle r={w * 2.8} fill="url(#rhead)" /><circle r={w * 0.8} fill="#FFF8E6" /></g>}
    </g>
  );
};
const RouteDefs = () => (
  <defs><radialGradient id="rhead"><stop offset="0" stopColor="#FFF4D6" stopOpacity={0.95} /><stop offset="0.35" stopColor="#F2B860" stopOpacity={0.6} /><stop offset="1" stopColor="#F2B860" stopOpacity={0} /></radialGradient></defs>
);
const Pin: React.FC<{ p: P; k: number; color?: string; r?: number }> = ({ p, k, color = GOLD, r = 13 }) => (k <= 0.001 ? null : (
  <g opacity={k} transform={`translate(${p.x} ${p.y}) scale(${0.75 + 0.25 * k})`}>
    <circle r={r * 2.3} fill={color} opacity={0.2} />
    <circle r={r} fill={color} stroke="#1a0f08" strokeWidth={4} />
  </g>
));
const MapCard: React.FC<{ p: P; k: number; who: "al" | "ar"; r?: number; id: string }> = ({ p, k, who, r = 64, id }) => (k <= 0.001 ? null : (
  <g transform={`translate(${p.x} ${p.y - r - 34}) scale(${0.85 + 0.15 * k})`} opacity={k}>
    <defs><clipPath id={`mc${id}`}><circle r={r} /></clipPath></defs>
    <path d={`M -14 ${r + 4} L 0 ${r + 30} L 14 ${r + 4} Z`} fill={who === "al" ? COBALT : RED} />
    <circle r={r + 8} fill={who === "al" ? "#2c43a0" : "#9a1218"} stroke="#120a04" strokeWidth={4} />
    <g clipPath={`url(#mc${id})`}>
      <circle r={r} fill={who === "al" ? "#d8c8a6" : "#e2cfa6"} />
      {who === "al"
        ? <g transform={`scale(${r / 300}) translate(-500 -470)`}><AlexanderHead ex={X.smug} /></g>
        : <g transform={`scale(${r / 330}) translate(-500 -420)`}><AriobarzanHead ex={X.resolve} /></g>}
    </g>
  </g>
));
const R1: LL[] = [C.west, C.issus, C.thapsacus, C.gaugamela, C.babylon];
const R2: LL[] = [C.babylon, C.susa, [51.12, 30.97]];
const R3a: LL[] = [C.babylon, C.susa];
const R3b: LL[] = [C.susa, [50.3, 31.4], C.gate, C.persepolis];
// the Persian Gate on the Sentinel-2 tiles: a short NW–SE defile across the ridge grain
const GA: LL = [51.585, 30.716], GB: LL = [51.612, 30.7], GMID: LL = [51.5986, 30.7083];
const CAMP: LL = [51.548, 30.744];
const SECRET: LL[] = [CAMP, [51.556, 30.768], [51.585, 30.781], [51.622, 30.778], [51.648, 30.757], [51.652, 30.727], [51.632, 30.701]];
const rims = (c: MCam, ppd: number) => {
  const a = scr(c, GA), b = scr(c, GB), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const off = Math.max(9, 0.0026 * ppd * 1.15);
  return [-1, 1].flatMap((side) => Array.from({ length: 7 }, (_, i) => { const f = 0.06 + (0.88 * i) / 6; return { x: a.x + dx * f + nx * off * side, y: a.y + dy * f + ny * off * side, i, side }; }));
};
const RedDots: React.FC<{ c: MCam; ppd: number; t: number; t0: number; r?: number }> = ({ c, ppd, t, t0, r = 11 }) => (
  <g>
    {rims(c, ppd).map((d) => {
      const k = ramp(t, t0 + d.i * 0.09 + (d.side > 0 ? 0.05 : 0), t0 + d.i * 0.09 + 0.3 + (d.side > 0 ? 0.05 : 0));
      return k > 0 ? <g key={`${d.side}${d.i}`} opacity={k} transform={`translate(${d.x} ${d.y}) scale(${0.6 + 0.4 * k})`}><circle r={r * 2} fill={RED} opacity={0.25} /><circle r={r} fill="#E0343C" stroke="#2a0608" strokeWidth={3} /></g> : null;
    })}
  </g>
);
const Gorge: React.FC<{ c: MCam; ppd: number; k: number }> = ({ c, ppd, k }) => (k <= 0.001 ? null : (
  <path d={rp(c, [[51.574, 30.723], GA, GMID, GB, [51.623, 30.694]], 0.02).map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ")}
    fill="none" stroke="#FFD27A" strokeWidth={Math.max(5, Math.min(16, 0.0018 * ppd))} strokeLinecap="round" opacity={k} style={{ filter: "drop-shadow(0 0 10px #F2B860) drop-shadow(0 0 22px #F2B860)" }} />
));
const mapView = (t: number, keys: Key[], night: number, svg: (c: MCam, ppd: number) => React.ReactNode, html?: (c: MCam, ppd: number) => React.ReactNode) => {
  const cf = camFrom(keys), c = cf(t), nx = cf(t + 1 / FPS), ppd = c.Z / 360;
  return (
    <AbsoluteFill>
      <MapLayer cam={c} next={nx} dim={0} night={night} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}><RouteDefs />{svg(c, ppd)}</svg>
      {html?.(c, ppd)}
    </AbsoluteFill>
  );
};
const k_ = (c: MCam, t: number, e: (x: number) => number = IO): Key => ({ ...c, t, e });
// the overview stays inside the map image (QC: a wider fit showed black above 46° N); the route enters from the west edge
const OVER = tgt([42.6, 33.0], 70, 1000);
const BP = fit([C.babylon, C.persepolis], 1000, 140, 620);
const KEYS6 = [k_(tgt(GMID, 2600), T.amma2), k_(OVER, T.amma2 + 1.3), k_(OVER, T.posht2 - 0.15), k_(tgt([50.1, 31.25], 145, 1000), T.motevaghef - 0.05), k_(tgt([50.1, 31.25], 152, 1000), T.hame3, LIN)];
const KEYS7 = [k_(tgt(C.babylon, 165, 980), T.hame3), k_(tgt(C.babylon, 150, 980), T.babel + 0.4), k_(BP, T.mitakht + 0.3), k_(BP, T.tanha, LIN)];
const KEYS8 = [k_(BP, T.tanha), k_(tgt(GMID, 320, 980), T.tanha + 1.15), k_(tgt(GMID, 7600), T.kuhestan3 + 0.45), k_(tgt(GMID, 8600), T.ario4, LIN)];
const KEYS10 = [k_(tgt(GMID, 8600), T.balaye), k_(tgt(GMID, 9600), T.ba4, LIN)];
const KEYS14 = [k_(tgt([51.47, 30.78], 1500, 1000), T.majbur), k_(tgt([51.44, 30.8], 1380, 1000), T.amma5, LIN)];
const KEYS18 = [k_(tgt([51.605, 30.738], 3300, 990), T.posht5 - 0.01), k_(tgt([51.605, 30.738], 3750, 990), T.ario6, LIN)];
const NOFLIP = 23.0;

/* ---------- shots ---------- */
type Shot = { t0: number; n: string; capTop?: number; inK?: number; outK?: number; draw: (t: number, lt: number, u: number, f: number) => React.ReactNode };
const SHOTS: Shot[] = [
  /* 1 «ایران فتح نمیشه، مگر از روی جنازه» — Ariobarzan on the cliff edge at dusk, sword up, the war cry */
  { t0: 0, n: "آریوبرزن روی لبه‌ی صخره، شمشیر بالا، فریاد", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG1, b: [{ x: 540, y: 960, z: 1.0 }, { x: 548, y: 905, z: 1.08 }], tint: "dusk" },
    <>
      {/* the same men and Youtab as in shot 2, so nobody pops in on the cut */}
      {[[90, 1600, 0.32, 0], [840, 1580, 0.32, 1], [990, 1610, 0.34, 2], [240, 1570, 0.3, 3]].map(([x, y, s, i]) => (
        <At key={i} x={x} y={y} s={s}><PersianSoldier s={9201 + i * 30} t={t} raise={0} /></At>
      ))}
      <At x={340} y={1700} s={0.46}><Youtab ex={live({ ...X.resolve, look: [-0.8, 0.2] }, t, 5)} armL={AIM_L} propL={BOW_AIM(0.9)} armR={AIM_R} breath={breathe(t, 0.6)} wind={1} t={t} /></At>
      <Shadow x={650} y={1745} w={250} />
      <At x={650} y={1740} s={0.6}>
        <Ariobarzan ex={live(shout(t, 0), t, 3)} armR={smP(t, [[0, [126, 32, "hold"]], [0.25, [150, 20, "hold"]]], 0.8)} propR={SWORD(win(t, 1.0, 2.0, 0.35, 0.45))}
          armL={[-20, 20, "hold"]} propL={SPEAR} breath={breathe(t)} wind={1} t={t} sheathed={false} />
      </At>
    </>) },
  /* 2 «آخرین سرباز این تنگه رد بشید» — closer: the cry; soldiers lift their spears; Youtab aims into the gorge */
  { t0: T.jenaze, n: "کلوزآپ فریاد؛ سربازها نیزه بالا؛ یوتاب با کمان", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG1, b: [{ x: 560, y: 930, z: 1.12 }, { x: 556, y: 925, z: 1.12 }], c: [{ x: 545, y: 1010, z: 1.22 }, { x: 550, y: 995, z: 1.28 }], tint: "dusk", blur: 1.6 },
    <>
      {[[90, 1600, 0.32, 0], [840, 1580, 0.32, 1], [990, 1610, 0.34, 2], [240, 1570, 0.3, 3]].map(([x, y, s, i]) => (
        <At key={i} x={x} y={y} s={s}><PersianSoldier s={9201 + i * 30} t={t} raise={ramp(t, T.sarbaz0 - 0.1 + i * 0.08, T.sarbaz0 + 0.5 + i * 0.08, IO)} /></At>
      ))}
      <At x={340} y={1700} s={0.46}><Youtab ex={live({ ...X.resolve, look: [-0.8, 0.2] }, t, 5)} armL={AIM_L} propL={BOW_AIM(0.9)} armR={AIM_R} breath={breathe(t, 0.6)} wind={1} t={t} /></At>
      <Shadow x={650} y={1745} w={250} />
      <At x={650} y={1740} s={0.6}><Ariobarzan ex={live(shout(t, 0), t, 3)} armR={[150, 20, "hold"]} propR={SWORD(0)} armL={[-20, 20, "hold"]} propL={SPEAR} breath={breathe(t)} wind={1} t={t} sheathed={false} /></At>
    </>) },
  /* 3 «این آخرین فریاد سرداری بود که با دست خالی» — from the rim: the Macedonian column crawls along the gorge road; his open hand on the rock */
  { t0: T.in1, n: "از بالای صخره: ستون مقدونی در دره؛ دست باز آریوبرزن روی سنگ", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG2, b: [{ x: 540, y: 960, z: 1.02 }, { x: 532, y: 992, z: 1.07 }], tint: "day" },
    <>
      <Column t={t} />
      <g transform={`translate(${780} ${1660 + (1 - ramp(t, T.dast - 0.35, T.dast + 0.5, OUT)) * 560}) rotate(168) scale(2.5)`}>
        <Part p={[[-62, 20], [62, 20], [78, -330], [-78, -330]]} c={K.red} s={9401} w={4} />
        <Part p={[[-64, -8], [64, -8], [64, 26], [-64, 26]]} c={K.gold} s={9403} w={3} />
        <Hand k="open" c={K.skin} s={9405} />
      </g>
    </>) },
  /* 4 «سپاه چند ده‌هزار نفری اسکندر مقدونی» — gorge floor: Alexander in front, ranks of sarissas behind him */
  { t0: T.sepah1, n: "کف دره: اسکندر جلو، ردیف‌های سرباز پشتش", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG3, b: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 935, z: 1.06 }], tint: "day" },
    <>
      <Ranks t={t} />
      <Shadow x={560} y={1885} w={220} />
      <At x={560} y={1880} s={0.6}><Alexander ex={live(X.smug, t, 7)} tilt={-10} armR={[24, -70, "fist"]} armL={[-24, 70, "fist"]} breath={breathe(t)} wind={0.4} t={t} /></At>
    </>, undefined, undefined,
    () => <NameTag x={540} y={300} name="اسکندر مقدونی" k={ramp(t, T.eskandar1 - 0.1, T.eskandar1 + 0.3)} />) },
  /* 5 «رو تو کوه‌ها زمین‌گیر کرد» — a boulder lands in front of him: dust; smug → shock → anger; the column stops */
  { t0: T.ru1, n: "تخته‌سنگ جلوی پایش؛ شوک، خشم؛ ستون می‌ایستد", draw: (t, lt, u, f) => {
    const fall = cl((t - (T.zamin - 0.5)) / 0.5);
    return ink({ t, f, u, bg: BG3, b: [{ x: 540, y: 950, z: 1.08 }, { x: 540, y: 945, z: 1.1 }], c: [{ x: 560, y: 1200, z: 1.3 }, { x: 560, y: 1185, z: 1.34 }], tint: "day", blur: 1.4 },
      <>
        <Ranks t={t} stop={T.zamin + 0.1} />
        <Shadow x={560} y={1885} w={220} />
        <At x={560} y={1880} s={0.6}>
          <Alexander ex={live(t < T.zamin ? X.smug : t < T.zamin + 0.6 ? X.shock : X.clench, t, 7)} tilt={sm(t, [[0, -10], [T.zamin, -2]], 0.4)}
            armR={smP(t, [[0, [24, -70, "fist"]], [T.zamin, [40, -30, "open"]], [T.zamin + 0.6, [20, -40, "fist"]]], 0.35)} armL={smP(t, [[0, [-24, 70, "fist"]], [T.zamin + 0.6, [-20, 30, "fist"]]], 0.4)} breath={breathe(t)} wind={0.4} t={t} />
        </At>
        {fall > 0 && <g transform={`translate(330 ${lerp(-260, 1800, fall * fall)})`}><Boulder s={9301} r={175} spin={fall * 40} /></g>}
        <Smoke dust once x={330} y={1880} t={t} t0={T.zamin} k={1} n={16} scale={1.7} />
      </>);
  } },
  /* 6 «اما چطور شد که یکی از بزرگ‌ترین ارتش‌های تاریخ، پشت یک تنگه باریک متوقف شد؟» — pull back to the map: the march, then the halt at the Zagros */
  { t0: T.amma2, n: "نقشه: مسیر اسکندر تا بابل، بعد توقف پشت تنگه در زاگرس", draw: (t) => mapView(t, KEYS6, 0, (c) => {
    const u1 = ramp(t, T.bozorg - 0.15, T.tarikh2 + 0.35, IO), u2 = ramp(t, T.posht2, T.motevaghef, IO), stop = ramp(t, T.motevaghef, T.motevaghef + 0.3);
    const p2 = rp(c, R2), tip = along(p2, 1), g = scr(c, C.gate);
    return (
      <>
        <Route pts={rp(c, R1, 0.08)} u={u1} head={u2 <= 0.02} />
        <Route pts={p2} u={u2} />
        {stop > 0 && (
          <g transform={`translate(${g.x} ${g.y})`} opacity={stop}>
            <circle r={22 + 80 * ramp(t, T.motevaghef, T.motevaghef + 1.0, OUT)} fill="none" stroke="#E0343C" strokeWidth={4} opacity={1 - ramp(t, T.motevaghef + 0.4, T.motevaghef + 1.1)} />
            <g transform={`rotate(${(tip.ang * 180) / Math.PI})`}><rect x={-7} y={-40} width={14} height={80} rx={5} fill="#E0343C" stroke="#1a0f08" strokeWidth={3} /></g>
          </g>
        )}
      </>
    );
  }, (c) => {
    const tip1 = along(rp(c, R1, 0.08), ramp(t, T.bozorg - 0.15, T.tarikh2 + 0.35, IO));
    return (
      <>
        <Chip p={tip1} text="سپاه اسکندر" tone="blue" up k={win(t, T.bozorg, T.posht2 + 0.2, 0.3, 0.3)} />
        <Chip p={scr(c, [48.9, 33.3])} text="کوه‌های زاگرس" tone="dark" k={ramp(t, T.tange2 - 0.2, T.tange2 + 0.3)} />
      </>
    );
  }) },
  /* 7 «همه‌چیز از روزی شروع شد که اسکندر بعد از فتح بابل، با سپاهی عظیم به سمت تخت‌جمشید می‌تاخت» — Babylon 331 BC → Susa → Persepolis */
  { t0: T.hame3, n: "بابل ۳۳۱ پ.م ← شوش ← پیکان به تخت‌جمشید؛ کارت اسکندر", draw: (t) => mapView(t, KEYS7, 0, (c) => {
    const ua = ramp(t, T.sepahi - 0.05, T.samt, IO), ub = ramp(t, T.samt, T.mitakht + 0.3, IO);
    return (
      <>
        <Route pts={rp(c, R1, 0.08)} u={1} head={false} op={0.4} />
        <Route pts={rp(c, R3a, 0.05)} u={ua} head={ub <= 0.02} w={13} />
        <Route pts={rp(c, R3b, 0.03)} u={ub} dash w={11} />
        <Pin p={scr(c, C.babylon)} k={ramp(t, T.babel - 0.15, T.babel + 0.25)} />
        <Pin p={scr(c, C.susa)} k={ramp(t, T.samt - 0.3, T.samt)} r={10} />
        <Pin p={scr(c, C.persepolis)} k={ramp(t, T.takht3 - 0.15, T.takht3 + 0.25)} />
        <MapCard id="al7" who="al" k={ramp(t, T.eskandar3 - 0.1, T.eskandar3 + 0.4)}
          p={ua < 0.02 ? scr(c, C.babylon) : ub < 0.02 ? along(rp(c, R3a, 0.05), ua) : along(rp(c, R3b, 0.03), ub * 0.42)} />
      </>
    );
  }, (c) => (
    <>
      <Chip p={scr(c, C.babylon)} text="بابل" k={ramp(t, T.babel - 0.1, T.babel + 0.3)} />
      <Chip p={scr(c, C.susa)} text="شوش" tone="dark" size={28} k={ramp(t, T.samt - 0.25, T.samt + 0.1)} />
      <Chip p={scr(c, C.persepolis)} text="تخت‌جمشید" k={ramp(t, T.takht3 - 0.1, T.takht3 + 0.3)} />
      <YearCounter k={ramp(t, T.hame3 + 0.2, T.hame3 + 0.7)} flip={0} />
    </>
  )) },
  /* 8 «تنها مانعش یک تنگه باریک و صخره‌ای تو دل کوهستان بود؛ تنگه تکاب» — satellite dive onto the Persian Gate */
  { t0: T.tanha, n: "شیرجه‌ی ماهواره‌ای روی زاگرس؛ دره روشن می‌شود؛ «تنگه تکاب»", draw: (t) => mapView(t, KEYS8, 0, (c, ppd) => {
    const fade = 1 - ramp(ppd, 700, 1800, LIN);
    const ub = ramp(t, T.tanha, T.tanha + 1.0, IO);
    return (
      <>
        <Route pts={rp(c, R3a, 0.05)} u={1} head={false} op={fade} w={13} />
        <Route pts={rp(c, R3b.slice(0, 3), 0.03)} u={ub} dash op={fade} />
        <Pin p={scr(c, C.persepolis)} k={fade} />
        <MapCard id="al8" who="al" k={fade} p={along(rp(c, R3b.slice(0, 3), 0.03), ub * 0.8)} />
        {ppd > 2000 && <rect width={1080} height={1920} fill="url(#gvig)" opacity={ramp(t, T.barik3, T.barik3 + 0.8) * ramp(ppd, 2500, 5000, LIN)} />}
        <defs><radialGradient id="gvig" cx="0.5" cy="0.5" r="0.62"><stop offset="0.3" stopColor="#0E0805" stopOpacity={0} /><stop offset="1" stopColor="#0E0805" stopOpacity={0.7} /></radialGradient></defs>
        <Gorge c={c} ppd={ppd} k={ramp(t, T.barik3, T.barik3 + 0.6) * ramp(ppd, 1500, 4000, LIN)} />
      </>
    );
  }, () => {
    const tk = ramp(t, T.tekabT - 0.05, T.tekabT + 0.45);
    return (
      <>
        <YearCounter k={1 - ramp(t, T.tekabT - 0.35, T.tekabT)} flip={ramp(t, NOFLIP, NOFLIP + 0.6, LIN)} />
        {tk > 0 && (
          <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: tk, transform: `translateY(${(1 - tk) * 18}px)` }}>
            <span style={{ ...goldText, fontFamily: FA_T, fontWeight: 900, fontSize: 132, lineHeight: 1.25 }}>تنگه تکاب</span>
            <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: INK, textShadow: SHADOW, marginTop: 6 }}>دروازه‌های پارس · نزدیک یاسوج</div>
          </div>
        )}
      </>
    );
  }) },
  /* 9 «آریوبرزن به همراه خواهر شجاعش یوتاب و مشتی سرباز وفادار» — the cliff: Ariobarzan, then Youtab beside him, then his men */
  { t0: T.ario4, n: "آریوبرزن با اسم‌برچسب؛ یوتاب کنارش؛ سربازهای وفادار", draw: (t, lt, u, f) => {
    const yk = ramp(t, T.youtab - 0.15, T.youtab + 0.55, IO), sk = ramp(t, T.mosht - 0.1, T.mosht + 0.5);
    return ink({ t, f, u, bg: BG1, b: [{ x: 540, y: 960, z: 1.0 }, { x: 556, y: 940, z: 1.06 }], tint: "dusk" },
      <>
        <g opacity={sk}>
          {[[110, 1600, 0.3, 0], [900, 1580, 0.3, 1], [1010, 1610, 0.32, 2]].map(([x, y, s, i]) => (
            <At key={i} x={x} y={y} s={s}><PersianSoldier s={9231 + i * 30} t={t} raise={0.3} bow={i === 1} /></At>
          ))}
        </g>
        <Shadow x={lerp(270, 340, yk)} y={1752} w={150} op={0.4 * yk} />
        <At x={lerp(270, 340, yk)} y={1750} s={0.54} op={yk}><Youtab ex={live(X.resolve, t, 5)} armL={[-15, 10, "hold"]} propL={<Bow />} breath={breathe(t, 0.6)} wind={1} t={t} /></At>
        <Shadow x={660} y={1745} w={240} />
        <At x={660} y={1740} s={0.56}><Ariobarzan ex={live(X.resolve, t, 3)} armL={[-20, 20, "hold"]} propL={SPEAR} armR={[14, -10, "relax"]} breath={breathe(t)} wind={1} t={t} /></At>
      </>, undefined, undefined,
      () => (
        <>
          <NameTag x={720} y={290} name="آریوبرزن" sub="ساتراپ پارس" red k={ramp(t, T.ario4 - 0.1, T.ario4 + 0.3)} />
          <NameTag x={330} y={540} name="یوتاب" sub="خواهر آریوبرزن" k={ramp(t, T.youtab - 0.05, T.youtab + 0.35)} />
        </>
      ));
  } },
  /* 10 «بالای صخره‌ها سنگر گرفتند» — satellite: red dots line up along both rims */
  { t0: T.balaye, n: "ماهواره: نقطه‌های سرخ روی دو لبه‌ی دره", draw: (t) => mapView(t, KEYS10, 0, (c, ppd) => (
    <>
      <rect width={1080} height={1920} fill="#0E0805" opacity={0.3} />
      <Gorge c={c} ppd={ppd} k={0.75} />
      <RedDots c={c} ppd={ppd} t={t} t0={T.balaye + 0.25} r={12} />
      <MapCard id="ar10" who="ar" k={ramp(t, T.balaye, T.balaye + 0.4)} p={scr(c, [51.5986, 30.731])} r={70} />
    </>
  ), (c) => (
    <>
      <Chip p={scr(c, [51.6, 30.693])} text="سپاه آریوبرزن" tone="red" k={ramp(t, T.sangar - 0.2, T.sangar + 0.2)} />
      <YearCounter k={1} flip={1} />
    </>
  )) },
  /* 11 «با رها کردن سنگ‌های غول‌پیکر» — the rim: he heaves a boulder over the edge; boulders fall onto the column */
  { t0: T.ba4, n: "لبه‌ی صخره: آریوبرزن تخته‌سنگ را هل می‌دهد؛ سنگ‌ها روی ستون", draw: (t, lt, u, f) => {
    const push = ramp(t, T.raha, T.raha + 0.5, IO), fall = cl((t - (T.raha + 0.5)) / (T.ghool - T.raha - 0.5));
    const hit0 = along(ROAD, 0.5), hit1 = along(ROAD, 0.36), hit2 = along(ROAD, 0.68);
    const t1 = T.ghool - 0.3, t2 = T.ghool + 0.35;
    const bx = fall > 0 ? lerp(500, hit0.x, fall) : lerp(540, 500, push), by = fall > 0 ? lerp(1360, hit0.y, fall * fall) : lerp(1450, 1360, push);
    const bs = fall > 0 ? lerp(1, 0.15, Math.pow(fall, 1.4)) : 1;
    const other = (h: P, tH: number, x0: number, s0: number, i: number) => {
      const q = cl((t - (tH - 0.75)) / 0.75);
      // the boulders stay where they land (QC: vanishing on impact read as a pop)
      return q > 0 ? <g key={i} transform={`translate(${lerp(x0, h.x, q)} ${lerp(1480, h.y, q * q)}) scale(${lerp(s0, 0.13, Math.pow(q, 1.4))})`}><Boulder s={9321 + i * 5} r={150} spin={q * 70} /></g> : null;
    };
    return ink({ t, f, u, bg: BG2, b: [{ x: 540, y: 980, z: 1.04 }, { x: 540, y: 1000, z: 1.08 }], tint: "day" },
      <>
        <Column t={t} hits={[{ u: 0.5, t: T.ghool }, { u: 0.36, t: t1 }, { u: 0.68, t: t2 }]} />
        <Smoke dust once x={hit0.x} y={hit0.y} t={t} t0={T.ghool} k={1} n={12} scale={0.55} />
        <Smoke dust once x={hit1.x} y={hit1.y} t={t} t0={t1} k={1} n={10} scale={0.45} />
        <Smoke dust once x={hit2.x} y={hit2.y} t={t} t0={t2} k={1} n={10} scale={0.6} />
        {other(hit1, t1, 1160, 0.9, 1)}
        {other(hit2, t2, 1200, 1.0, 2)}
        {<g transform={`translate(${bx} ${by}) scale(${bs})`}><Boulder s={9311} r={150} spin={push * 25 + fall * 60} /></g>}
        <Shadow x={870} y={1665} w={190} />
        <At x={870} y={1660} s={0.42}>
          <Ariobarzan ex={live(X.strain, t, 3)} lean={sm(t, [[0, -4], [T.raha, -10], [T.raha + 0.7, -3]], 0.5)}
            armL={smP(t, [[0, [-60, -20, "open"]], [T.raha + 0.6, [-40, 10, "open"]]], 0.5)} armR={smP(t, [[0, [-50, -40, "open"]], [T.raha + 0.6, [-20, -20, "open"]]], 0.5)}
            breath={breathe(t)} wind={1} t={t} />
        </At>
      </>);
  } },
  /* 12 «و تیراندازی بی‌امان» — Youtab looses; a volley arcs into the gorge */
  { t0: T.tir - 0.1, n: "یوتاب تیر رها می‌کند؛ رگبار تیر", draw: (t, lt, u, f) => {
    const rel = T.tir + 0.2, d = 1 - ramp(t, rel, rel + 0.1, LIN);
    return ink({ t, f, u, bg: BG1, b: [{ x: 560, y: 930, z: 1.1 }, { x: 560, y: 925, z: 1.12 }], c: [{ x: 520, y: 1150, z: 1.22 }, { x: 515, y: 1140, z: 1.26 }], tint: "dusk", blur: 1.6 },
      <>
        <Shadow x={640} y={1905} w={170} />
        <At x={640} y={1900} s={0.66}>
          <Youtab ex={live({ ...X.resolve, look: [-0.8, 0.15] }, t, 5)} armL={AIM_L} propL={BOW_AIM(0.95 * d)} armR={AIM_R} breath={breathe(t, 0.5)} wind={1} t={t} />
        </At>
      </>, undefined,
      () => <Volley t={t} t0={rel} />);
  } },
  /* 13 «لژیون‌های اسکندر رو به خاک‌وخون کشیدن» — in the gorge: the phalanx under arrows, men fall, dust; a wet red smear */
  { t0: T.lezhion, n: "کف دره: سربازهای مقدونی زیر تیر می‌افتند؛ ردّ خون", draw: (t, lt, u, f) => {
    const HOPS: { x: number; y: number; s: number; tf?: number; m?: 1 | -1 }[] = [
      { x: 600, y: 1420, s: 0.06 }, { x: 680, y: 1430, s: 0.065, tf: 37.3 }, { x: 560, y: 1470, s: 0.08, tf: 36.9 }, { x: 720, y: 1480, s: 0.085 },
      { x: 470, y: 1560, s: 0.11, tf: 37.6, m: -1 }, { x: 640, y: 1570, s: 0.115 }, { x: 800, y: 1560, s: 0.11, tf: 36.6 },
      { x: 330, y: 1700, s: 0.18, tf: 36.4, m: -1 }, { x: 600, y: 1710, s: 0.19 }, { x: 860, y: 1700, s: 0.18, tf: 37.0 },
      { x: 180, y: 1930, s: 0.3, tf: 37.8, m: -1 }, { x: 900, y: 1940, s: 0.31, tf: 36.75 },
    ];
    return ink({ t, f, u, bg: BG3, b: [{ x: 540, y: 960, z: 1.02 }, { x: 540, y: 985, z: 1.08 }], tint: "day" },
      <>
        {HOPS.map((h, i) => {
          const fl = h.tf ? ramp(t, h.tf, h.tf + 0.6, IO) : 0;
          return (
            <g key={i}>
              <At x={h.x} y={h.y} s={h.s} m={h.m ?? 1}><Hoplite s={9101 + i * 13} t={t} fall={fl} /></At>
              {h.tf && <Smoke dust once x={h.x} y={h.y} t={t} t0={h.tf + 0.4} k={1} n={8} scale={h.s * 3.2} />}
            </g>
          );
        })}
      </>, undefined,
      () => <Rain t={t} t0={T.lezhion - 0.1} />);
  } },
  /* 14 «اسکندر برای اولین بار تو عمرش» — close on Alexander: teeth set, then he looks away and down */
  { t0: T.eskandar4, n: "کلوزآپ اسکندر: خشم، بعد سر پایین و رو برمی‌گرداند", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG3, b: [{ x: 540, y: 950, z: 1.1 }, { x: 540, y: 955, z: 1.12 }], c: [{ x: 560, y: 1060, z: 1.62 }, { x: 560, y: 1045, z: 1.7 }], tint: "day", blur: 3 },
    <>
      {/* his men stay in the gorge behind him, soft like the set (QC: the phalanx vanished on the cut) */}
      <g style={{ filter: "blur(2.5px)" }}><Ranks t={t} stop={0} /></g>
      <At x={560} y={1880} s={0.6}>
        <Alexander ex={live(t < T.avalin + 0.2 ? X.clench : { ...X.clench, brow: 0.7, look: [0.7, 0.4] }, t, 7)} tilt={sm(t, [[0, -4], [T.avalin + 0.2, 7]], 0.8)}
          armR={[14, -10, "relax"]} armL={[-14, 10, "relax"]} breath={breathe(t)} wind={0.5} t={t} />
      </At>
    </>, undefined,
    () => <Embers t={t} n={26} ash k={0.5} />) },
  /* 15 «مجبور به عقب‌نشینی شد!» — the map: the cobalt arrow pulls back out of the gorge */
  { t0: T.majbur, n: "نقشه: پیکان کبالتی از دره عقب می‌کشد", draw: (t) => mapView(t, KEYS14, 0, (c, ppd) => {
    const inb = rp(c, [[51.3, 30.93], [51.5, 30.76], [51.57, 30.722]], 0.05), out = rp(c, [[51.565, 30.73], [51.42, 30.86], [51.27, 30.96]], -0.05);
    return (
      <>
        <Gorge c={c} ppd={ppd} k={0.6} />
        <RedDots c={c} ppd={ppd} t={t} t0={-10} r={8} />
        <Route pts={inb} u={1} op={1 - ramp(t, T.majbur + 0.1, T.aghab, IO)} />
        <Route pts={out} u={ramp(t, T.majbur + 0.15, T.aghab + 0.45, IO)} dash />
      </>
    );
  }, (c) => (
    <>
      <Chip p={scr(c, [51.3, 30.95])} text="اولین عقب‌نشینی اسکندر" tone="blue" up k={ramp(t, T.aghab - 0.1, T.aghab + 0.3)} />
      <YearCounter k={1} flip={1} />
    </>
  )) },
  /* 16 «اما ضربه اصلی نه از شمشیر دشمن، بلکه از خیانت بود» — night camp: a blade's glint; on «خیانت» the shepherd turns to us in the firelight */
  { t0: T.amma5, n: "شب: برق تیغه؛ روی «خیانت» چوپان رو به دوربین در نور آتش", draw: (t, lt, u, f) => {
    const lit = ramp(t, T.khianat - 0.1, T.khianat + 0.6, IO);
    const sh = (ex: Ex) => (
      <At x={800} y={1780} s={0.46}>
        <Shepherd ex={ex} crook={false} armR={[15, -10, "relax"]} armL={[-10, 12, "relax"]} tilt={sm(t, [[0, 12], [T.khianat, 2]], 0.7)} breath={breathe(t, 0.6)} />
      </At>
    );
    const ex = live(t < T.khianat ? { ...X.neutral, look: [-0.75, 0.25] } : X.sly, t, 9);
    return ink({ t, f, u, bg: BG4, b: [{ x: 540, y: 960, z: 1.02 }, { x: 560, y: 990, z: 1.08 }], tint: "night" },
      <><Shadow x={800} y={1782} w={150} />{sh(ex)}</>,
      <>
        <g filter="url(#t_firelit)" opacity={lit}>{sh(ex)}</g>
        <Flame x={420} y={1545} t={t} s={0.75} k={0.85} id="f16" />
      </>, undefined,
      () => <Blade u={ramp(t, T.shamshir5 - 0.05, T.shamshir5 + 0.85, IO)} glint={ramp(t, T.shamshir5 + 0.15, T.shamshir5 + 0.75, LIN)} />);
  } },
  /* 17 «یک چوپان محلی در ازای سکه‌های طلا» — close: the shepherd grins; gold coins drop into his palm */
  { t0: T.yek5, n: "چوپان با نیش باز؛ سکه‌های طلا در دستش", draw: (t, lt, u, f) => {
    const hand = { x: 608, y: 1332 };
    return ink({ t, f, u, bg: BG4, b: [{ x: 520, y: 1000, z: 1.1 }, { x: 520, y: 995, z: 1.12 }], c: [{ x: 760, y: 1180, z: 1.55 }, { x: 750, y: 1165, z: 1.6 }], tint: "firelit", blur: 3 },
      <>
        <At x={800} y={1780} s={0.46}>
          <Shepherd ex={live(t < T.sekke ? X.sly : X.grin, t, 9)} crook={false} armR={[15, -10, "relax"]} armL={smP(t, [[0, [-10, 12, "relax"]], [T.sekke - 0.55, [-35, -95, "open"]]], 0.5)} tilt={4} breath={breathe(t, 0.6)} />
        </At>
      </>,
      <>
        {Array.from({ length: 7 }, (_, i) => {
          const ts = T.sekke - 0.05 + i * 0.1, q = cl((t - ts) / 0.42);
          if (q <= 0) return null;
          const top = 1180 - 960 / 1.55 - 80;
          const x = hand.x + (rnd(i + 41) - 0.5) * 34, y = lerp(top, hand.y - i * 8, q * q);
          return <g key={i} transform={`translate(${x} ${y})`}><GoldCoin r={24} s={5101 + i * 3} tilt={0.42} spark={i === 6 && t > T.tala} /></g>;
        })}
        <Flame x={420} y={1545} t={t} s={0.75} k={0.85} id="f17" />
      </>);
  } },
  /* 18 «راه مخفی و باریک» — he points into the dark mountain; the hidden path glows */
  { t0: T.rah5, n: "چوپان به کوه اشاره می‌کند؛ راه مخفی روشن می‌شود", draw: (t, lt, u, f) => {
    const SP: P[] = [[1040, 760], [900, 690], [760, 680], [620, 630], [480, 600], [330, 560]].map(([x, y]) => ({ x, y }));
    const pu = ramp(t, T.makhfi - 0.1, T.posht5 - 0.05, IO);
    return ink({ t, f, u, bg: BG4, b: [{ x: 540, y: 960, z: 1.04 }, { x: 540, y: 935, z: 1.08 }], tint: "night" },
      <>
        <Shadow x={800} y={1782} w={150} />
        <At x={800} y={1780} s={0.46}>
          <Shepherd ex={live({ ...X.sly, look: [-0.7, -0.5] }, t, 9)} crook={false} armR={[15, -10, "relax"]} armL={smP(t, [[0, [-35, -95, "open"]], [T.rah5 + 0.02, [-140, -10, "point"]]], 0.5)} tilt={-6} breath={breathe(t, 0.6)} />
        </At>
      </>,
      <>
        {pu > 0 && <path d={ptsD(SP, pu)} fill="none" stroke="#FBEBCB" strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px #F2B860) drop-shadow(0 0 18px #F2B860)" }} />}
        <Flame x={420} y={1545} t={t} s={0.75} k={0.85} id="f18" />
      </>);
  } },
  /* 19 «پشت کوهستان رو به یونانی‌ها لو داد. سپاه اسکندر تو دل شب کوه رو دور زد و … محاصره کرد» — night satellite */
  { t0: T.posht5, n: "ماهواره‌ی شب: راه مخفی، دور زدن کوه، دو پیکان جلو و عقب، حلقه‌ی محاصره", draw: (t) => mapView(t, KEYS18, 0.5, (c, ppd) => {
    const sp = rp(c, SECRET, 0.02), pu = ramp(t, T.posht5 + 0.1, T.lo + 0.1, IO), mu = ramp(t, T.sepah6, T.zad6 + 0.1, IO);
    const front = rp(c, [CAMP, [51.57, 30.725], GA], 0.03), back = rp(c, [SECRET[SECRET.length - 1], GB], 0.02);
    const g = scr(c, GMID), rr = 0.034 * ppd * 1.15, ring = ramp(t, T.mohasere, T.mohasere + 0.75, IO);
    return (
      <>
        <Gorge c={c} ppd={ppd} k={0.45} />
        <RedDots c={c} ppd={ppd} t={t} t0={-10} r={9} />
        {[0, 1, 2, 3, 4].map((i) => { const p = scr(c, [CAMP[0] - 0.006 + (i % 3) * 0.006, CAMP[1] - 0.004 + Math.floor(i / 3) * 0.006]); return <rect key={i} x={p.x - 9} y={p.y - 9} width={18} height={18} rx={3} fill={COBALT} stroke="#0b1030" strokeWidth={3} />; })}
        {pu > 0 && <path d={ptsD(sp, pu)} fill="none" stroke="#FBEBCB" strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" opacity={0.9} style={{ filter: "drop-shadow(0 0 8px #F2B860)" }} />}
        <Route pts={sp} u={mu} w={10} />
        <Route pts={front} u={ramp(t, T.jelo - 0.15, T.jelo + 0.35, IO)} w={10} />
        <Route pts={back} u={ramp(t, T.aghab6 - 0.1, T.aghab6 + 0.35, IO)} w={10} />
        {ring > 0 && <ellipse cx={g.x} cy={g.y} rx={rr} ry={rr * 0.78} fill="none" stroke="#F2B860" strokeWidth={9} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ring} transform={`rotate(-28 ${g.x} ${g.y})`} style={{ filter: "drop-shadow(0 0 8px #F2B860) drop-shadow(0 0 20px rgba(242,184,96,.85))" }} />}
        <circle cx={980} cy={180} r={300} fill="url(#moon)" />
        <defs><radialGradient id="moon"><stop offset="0" stopColor="#c8d6ff" stopOpacity={0.22} /><stop offset="1" stopColor="#c8d6ff" stopOpacity={0} /></radialGradient></defs>
      </>
    );
  }, (c) => (
    <>
      <Chip p={scr(c, SECRET[2])} text="راه مخفی" tone="dark" up k={win(t, T.posht5 + 0.4, T.shab, 0.3, 0.4)} />
      <Chip p={scr(c, CAMP)} text="سپاه اسکندر" tone="blue" k={win(t, T.sepah6 - 0.2, T.jelo - 0.2, 0.3, 0.3)} />
      <Chip p={scr(c, [51.6, 30.68])} text="محاصره" tone="blue" k={ramp(t, T.mohasere + 0.4, T.mohasere + 0.7)} />
      <YearCounter k={1} flip={1} />
    </>
  )) },
  /* 20 «آریوبرزن وقتی دید هیچ راه فراری نیست» — dawn on the ridge: he looks left, right; spears close in; Youtab back to back */
  { t0: T.ario6, n: "سپیده‌دم: آریوبرزن به دو طرف نگاه می‌کند؛ نیزه‌ها از دو طرف؛ یوتاب پشت به پشت", draw: (t, lt, u, f) => {
    const k = ramp(t, T.did - 0.2, T.nist + 0.3, IO);
    return ink({ t, f, u, bg: BG5, b: [{ x: 540, y: 960, z: 1.02 }, { x: 540, y: 950, z: 1.06 }], tint: "dawn" },
      <>
        <Spears k={k} />
        <Shadow x={330} y={1802} w={150} />
        <At x={330} y={1800} s={0.5}><Youtab ex={live({ ...X.resolve, look: [-0.8, 0.1] }, t, 5)} armL={AIM_L} propL={BOW_AIM(0.9)} armR={AIM_R} breath={breathe(t, 0.5)} wind={1} t={t} /></At>
        <Shadow x={570} y={1762} w={240} />
        <At x={570} y={1760} s={0.58}>
          <Ariobarzan ex={live({ ...X.resolve, look: [sm(t, [[0, 0], [T.ario6 + 0.4, -0.85], [T.hich, 0.85], [T.nist, 0]], 0.45), 0.05] }, t, 3)}
            tilt={sm(t, [[0, 0], [T.ario6 + 0.4, -5], [T.hich, 5], [T.nist, 0]], 0.5)} armL={[-20, 20, "hold"]} propL={SPEAR} armR={[12, -8, "relax"]} breath={breathe(t)} wind={1} t={t} />
        </At>
      </>);
  } },
  /* 21 «شمشیر کشید و تا آخرین قطره خون تو دل دشمن زد» — the sword comes out (glint) and he charges; a wet red smear */
  { t0: T.shamshir6, n: "شمشیر کشیده می‌شود، حمله؛ ردّ خون", draw: (t, lt, u, f) => {
    const ch = ramp(t, T.ta6, T.khun - 0.05, IO);
    return ink({ t, f, u, bg: BG5, b: [{ x: 540, y: 960, z: 1.04 }, { x: 540, y: 1000, z: 1.12 }], tint: "dawn" },
      <>
        <Spears k={1} />
        <Shadow x={330} y={1802} w={150} />
        <At x={330} y={1800} s={0.5}><Youtab ex={live({ ...X.resolve, look: [-0.8, 0.1] }, t, 5)} armL={AIM_L} propL={BOW_AIM(0.9)} armR={AIM_R} breath={breathe(t, 0.5)} wind={1} t={t} /></At>
        <Shadow x={570} y={lerp(1762, 1902, ch)} w={lerp(240, 290, ch)} />
        <At x={lerp(570, 545, ch)} y={lerp(1760, 1900, ch)} s={lerp(0.58, 0.7, ch)}>
          <Ariobarzan ex={live(t < T.ta6 ? X.resolve : shout(t, 6), t, 3)} sheathed={t < T.keshid}
            armR={smP(t, [[0, [12, -8, "relax"]], [T.shamshir6, [10, -60, "hold"]], [T.keshid, [150, 20, "hold"]]], 0.4)}
            propR={t >= T.keshid ? SWORD(win(t, T.keshid + 0.15, T.keshid + 0.9, 0.25, 0.35)) : undefined}
            armL={[-20, 20, "hold"]} propL={SPEAR} lean={sm(t, [[0, 0], [T.ta6, -4]], 0.6)} breath={breathe(t)} wind={1} t={t} />
        </At>
      </>);
  } },
  /* 22 «اما تسلیم نشد…» — still: blood on his cheek, the sword lowered, the torn banner behind; cut to black */
  { t0: T.amma6, n: "آرام: خون روی گونه، شمشیر پایین، درفش پاره؛ کات به سیاهی", outK: 0.4, draw: (t, lt, u, f) => ink({ t, f, u, bg: BG5, b: [{ x: 580, y: 930, z: 1.1 }, { x: 580, y: 925, z: 1.12 }], c: [{ x: 570, y: 1080, z: 1.36 }, { x: 570, y: 1060, z: 1.42 }], tint: "dawn", blur: 2 },
    <>
      {/* same spears, Youtab and his own spear as in the two shots before (QC: they vanished on the cut); no blood (user) */}
      <Spears k={1} />
      <At x={330} y={1800} s={0.5}><Youtab ex={live({ ...X.resolve, look: [-0.8, 0.1] }, t, 5)} armL={AIM_L} propL={BOW_AIM(0.9)} armR={AIM_R} breath={breathe(t, 0.5)} wind={1} t={t} /></At>
      <At x={570} y={1760} s={0.58}>
        <Ariobarzan ex={live({ ...X.calm, look: [0, 0.05] }, t, 3)} armR={[18, -16, "hold"]} propR={SWORD(0)} armL={[-20, 20, "hold"]} propL={SPEAR} sheathed={false} breath={breathe(t, 0.6)} wind={0.8} t={t} />
      </At>
    </>) },
  /* 23 «شاید آریوبرزن نتونست جلوی سقوط تخت‌جمشید رو بگیره» — Persepolis burns, 330 BC */
  { t0: T.shayad, n: "تخت‌جمشید در آتش؛ ۳۳۰ پ.م", inK: 0.35, draw: (t, lt, u, f) => ink({ t, f, u, bg: BG6, b: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 1000, z: 1.08 }], tint: "fire" },
    <></>,
    <>
      <FireGlow t={t} />
      <Smoke x={600} y={420} t={t} t0={T.shayad - 3} k={0.9} n={12} scale={2.4} dark />
    </>,
    () => <Embers t={t} n={46} />,
    () => <YearCounter k={ramp(t, T.shayad + 0.2, T.shayad + 0.6)} flip={1} y={170} />) },
  /* 24 «اما کاری کرد که اسکندر برای رسیدن بهش بهای سنگینی بده» — Alexander before the fire: tired, grim; ash falls */
  { t0: T.amma7, n: "اسکندر جلوی آتش، خسته و عبوس؛ خاکستر می‌بارد", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG6, b: [{ x: 540, y: 1000, z: 1.04 }, { x: 540, y: 1060, z: 1.12 }], c: [{ x: 540, y: 1150, z: 1.04 }, { x: 540, y: 1120, z: 1.12 }], tint: "fire" },
    <>
      <Shadow x={600} y={1885} w={220} />
      <At x={600} y={1880} s={0.6}>
        <Alexander ex={live(t < T.baha ? X.tired : { ...X.tired, brow: 0.5, look: [0.2, 0.5] }, t, 7)} tilt={sm(t, [[0, 2], [T.baha, 6]], 0.8)} armR={[10, -6, "relax"]} armL={[-10, 6, "relax"]} breath={breathe(t, 0.6)} wind={0.6} t={t} />
      </At>
    </>,
    <FireGlow t={t} />,
    () => <Embers t={t} n={40} ash k={0.8} />) },
  /* 25 «و برای همیشه اسمشو تو تاریخ ایران جاودانه کرد» — sunrise on the cliff: Ariobarzan and Youtab; his name written in gold */
  { t0: T.va8, n: "طلوع روی صخره: آریوبرزن و یوتاب؛ اسم طلایی", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG1, b: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 945, z: 1.05 }], tint: "gold", bgFx: "sepia(0.28) saturate(1.25) hue-rotate(-6deg) brightness(1.06)" },
    <Duo t={t} />, undefined, undefined,
    () => <GoldName t={t} />) },
  /* 26 «پیجمو دنبال کن…» — the follow button over the same sunrise */
  { t0: T.page, n: "دکمه‌ی دنبال کن", draw: (t, lt, u, f) => ink({ t, f, u, bg: BG1, b: [{ x: 540, y: 945, z: 1.05 }, { x: 540, y: 940, z: 1.06 }], tint: "gold", bgFx: "sepia(0.28) saturate(1.25) hue-rotate(-6deg) brightness(1.06)" },
    <Duo t={t} />, undefined,
    // the scene darkens gently under the button (QC: a hard dim on the cut looked like the pair vanishing)
    () => <rect width={1080} height={1920} fill="#0E0805" opacity={0.42 * ramp(t, T.page, T.page + 0.7, IO)} />,
    () => (
      <>
        <GoldName t={t} k={1 - ramp(t, T.page, T.page + 0.4)} />
        <FollowBtn k={ramp(t, T.page + 0.05, T.page + 0.45)} press={ramp(t, T.donbal + 0.55, T.donbal + 0.8)} y={1080} />
      </>
    )) },
];
const SHOT_ENDS = SHOTS.map((s, i) => (SHOTS[i + 1] ? SHOTS[i + 1].t0 : TOTAL));

/* the painted Persepolis fires breathe: warm glows flicker over them (QC: flame sprites floated like candles) */
function FireGlow({ t }: { t: number }) {
  const G = [[330, 520, 260], [660, 470, 300], [990, 470, 280], [110, 640, 220], [720, 1000, 240], [1000, 1000, 240], [480, 1180, 180]];
  return (
    <g>
      <defs><radialGradient id="fglowP"><stop offset="0" stopColor="#FFB04A" stopOpacity={0.55} /><stop offset="0.5" stopColor="#FF7A1A" stopOpacity={0.22} /><stop offset="1" stopColor="#FF5A10" stopOpacity={0} /></radialGradient></defs>
      {G.map(([x, y, r], i) => {
        const fl = 0.55 + 0.25 * Math.sin(t * (5.3 + i) + i * 1.7) + 0.2 * Math.sin(t * (11.1 + i * 0.7) + i);
        return <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.8} fill="url(#fglowP)" opacity={0.45 + 0.4 * fl} />;
      })}
    </g>
  );
}
/* spears closing in from both sides of the frame (held by soldiers off frame) */
function Spears({ k }: { k: number }) {
  const L = [[1180, -8], [1330, 4], [1470, -3], [1590, 6]];
  return (
    <g>
      {L.map(([y, a], i) => (
        <g key={i}>
          <g transform={`translate(${lerp(-760, -500 + i * 18, k)} ${y}) rotate(${a})`}><Spear s={8741 + i} len={900} /></g>
          <g transform={`translate(${lerp(1840, 1580 - i * 18, k)} ${y + 30}) scale(-1 1) rotate(${a})`}><Spear s={8751 + i} len={900} /></g>
        </g>
      ))}
    </g>
  );
}
/* the last image: Ariobarzan and Youtab on the cliff at sunrise */
function Duo({ t }: { t: number }) {
  return (
    <>
      <Shadow x={350} y={1722} w={130} />
      <At x={350} y={1720} s={0.47}><Youtab ex={live({ ...X.calm, look: [0.3, -0.1] }, t, 5)} armL={[-15, 10, "hold"]} propL={<Bow />} breath={breathe(t, 0.6)} wind={1} t={t} /></At>
      <Shadow x={640} y={1722} w={210} />
      <At x={640} y={1720} s={0.5}><Ariobarzan ex={live({ ...X.calm, look: [-0.2, -0.1] }, t, 3)} armL={[-20, 20, "hold"]} propL={SPEAR} armR={[14, -10, "relax"]} breath={breathe(t)} wind={1} t={t} /></At>
    </>
  );
}
/* his name, written right-to-left in gold */
function GoldName({ t, k = 1 }: { t: number; k?: number }) {
  const w = ramp(t, T.esmesho - 0.1, T.esmesho + 0.9, SOFT);
  if (w <= 0 || k <= 0.001) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", opacity: k }}>
      <div style={{ display: "inline-block", clipPath: `inset(-30% 0 -30% ${(1 - w) * 100}%)` }}>
        <span style={{ ...goldText, fontFamily: FA_T, fontWeight: 900, fontSize: 150, lineHeight: 1.25 }}>آریوبرزن</span>
      </div>
      <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: INK, textShadow: SHADOW, marginTop: 4, opacity: ramp(t, T.esmesho + 0.7, T.esmesho + 1.2) }}>تنگه‌ی تکاب · زمستان ۳۳۰ پیش از میلاد</div>
    </div>
  );
}

/* ---------- captions (v69/v71 look; v74 fixes: phrase-aware one-line chunks, a REAL space between word spans) ---------- */
const KW = ["ایران", "جنازه", "سرباز", "فریاد", "دست", "خالی", "اسکندر", "مقدونی", "زمین‌گیر", "بزرگ‌ترین", "ارتش‌های", "تنگه", "باریک", "متوقف", "بابل", "تخت‌جمشید",
  "تکاب", "آریوبرزن", "یوتاب", "سنگ‌های", "غول‌پیکر", "تیراندازی", "خاک‌وخون", "اولین", "عقب‌نشینی", "خیانت", "چوپان", "سکه‌های", "طلا", "مخفی", "شب", "محاصره",
  "شمشیر", "خون", "تسلیم", "سقوط", "سنگینی", "جاودانه"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
type Chunk = { s: number; e: number; words: (Wd & { kw: boolean })[] };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  const bare = (w: string) => w.replace(/[«»!؟?،؛.,:…]/g, "");
  const LEAD = new Set(["دور", "از", "که", "به", "تا", "یه", "یک", "سر", "تو", "و", "با", "در", "این", "اون", "هر", "چند", "پشت", "همین", "مگر", "روی", "بعد", "برای", "جلوی", "بالای", "نه"]);
  for (let si = 0; si <= 9; si++) {
    const ws = WS.filter((q) => q.si === si && bare(q.w).length > 0).map((q) => ({ ...q, kw: isKW(q.w) }));
    const phrases: (Wd & { kw: boolean })[][] = [[]];
    for (const w of ws) { phrases[phrases.length - 1].push(w); if (/[،.…:؟!؛»]$/.test(w.w)) phrases.push([]); }
    for (const p of phrases.filter((x) => x.length)) {
      const m = p.length, len = (i: number, j: number) => p.slice(i, j).reduce((q, x) => q + bare(x.w).length + 1, -1);
      const cost = (i: number, j: number) => {
        const L = len(i, j);
        let c = 12 + (L < 11 ? (11 - L) * 25 : 0) + (L > 22 ? (L - 22) * 40 : 0);
        if (j < m && LEAD.has(bare(p[j - 1].w))) c += 300;
        return c;
      };
      const best = [0], from = [0];
      for (let j = 1; j <= m; j++) { best[j] = Infinity; for (let i = 0; i < j; i++) { const c = best[i] + cost(i, j); if (c < best[j]) { best[j] = c; from[j] = i; } } }
      const parts: (Wd & { kw: boolean })[][] = [];
      for (let j = m; j > 0; j = from[j]) parts.unshift(p.slice(from[j], j));
      for (const c of parts) out.push({ s: c[0].s, e: c[c.length - 1].e, words: c });
    }
  }
  out.forEach((c, i) => { const n = out[i + 1]; c.e = n ? Math.min(n.s - 0.04, c.e + 0.55) : c.e + 0.8; });
  return out;
})();
const Captions: React.FC<{ t: number; top: number }> = ({ t, top }) => {
  const c = CHUNKS.find((x) => t >= x.s - 0.06 && t < x.e);
  if (!c) return null;
  const k = ramp(t, c.s - 0.06, c.s + 0.1);
  const L = c.words.reduce((q, x) => q + x.w.length + 1, -1);
  const fs = L > 18 ? Math.max(54, Math.round((70 * 18) / L)) : 70;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 40, right: 40, top, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: fs, lineHeight: 1.35, whiteSpace: "nowrap", opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        return (
          <React.Fragment key={j}>
            {j > 0 && " "}
            <span style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: fs, color: w.kw ? (on ? GOLD : "rgba(242,184,96,.6)") : on ? "#fff" : "rgba(255,255,255,.6)", textShadow: `${SHADOW}, 3px 3px 0 #120a04, -2px -2px 0 #120a04` }}>
              {w.w.replace(/[«»!؛*]/g, "").replace(/[،.…:]+$/, "")}
            </span>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ---------- the frame ---------- */
export const V75Frame: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  let i = SHOTS.findIndex((s, k) => t >= s.t0 && t < SHOT_ENDS[k]);
  if (i < 0) i = SHOTS.length - 1;
  const S = SHOTS[i], lt = t - S.t0, dur = SHOT_ENDS[i] - S.t0, u = cl(lt / dur);
  const blk = Math.max(S.inK ? 1 - cl(lt / S.inK) : 0, S.outK ? cl((t - (SHOT_ENDS[i] - S.outK)) / (S.outK - 0.06)) : 0);
  return (
    <AbsoluteFill style={{ background: "#0E0805" }}>
      {S.draw(t, lt, u, f)}
      {blk > 0 && <AbsoluteFill style={{ background: "#050302", opacity: blk }} />}
      <Captions t={t} top={S.capTop ?? 1310} />
    </AbsoluteFill>
  );
};

export const V75: React.FC<{ silent?: boolean }> = ({ silent }) => {
  const f = useCurrentFrame();
  return (
    <>
      <V75Frame t={f / FPS} f={f} />
      {!silent && <Html5Audio src={staticFile("v75/vo.wav")} />}
    </>
  );
};
export const V75_SHOTS = SHOTS.map((s, i) => ({ n: s.n, t0: s.t0, t1: SHOT_ENDS[i] }));
export const V75_LOOK: number[] = SHOTS.map((s, i) => s.t0 + (SHOT_ENDS[i] - s.t0) * 0.6);
