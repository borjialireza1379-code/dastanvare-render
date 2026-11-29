import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import BD from "./borders.json";
import MG from "./mapgeo.json";
import VO from "./vo.json";

// v62 · Agarlogy short · «کثیف‌ترین عادت‌های اروپایی‌ها» (the user's text + Gemini take, tempo 1.25).
// The v59–v61 look (satellite map + brown/gold card with archive pictures + literal comic motion) on a new map of
// Western Europe: Versailles without a single toilet (nobles in the corridor corner, under the stairs, behind the curtain,
// a servant with a dustpan and the king's own pile wearing a crown), Louis XIV's lifeline with two baths, water = sickness,
// the dead-dog stink over France and the pink perfume cloud from Grasse, Roman stale-urine mouthwash (tooth, sunrise,
// amphora, gargle), imported Spanish urine sailing to Rome, the 18th-century wig (lard, flour, mice and their babies),
// and a follow card at the end. Self-contained for the GitHub render.
export const V62_FPS = 30;
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const TOTAL = VO.total + 2.6;
export const V62_FRAMES = Math.ceil(TOTAL * V62_FPS);
const SW = 1080, SH = 1920;

const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
if (typeof window !== "undefined") {
  const h = delayRender("v62 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
      [TAG, "fonts/ChakraPetch-SemiBold.ttf", { weight: "600" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) =>
      new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff)),
    ),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- palette ---------- */
const GOLD = "#F2B860", INK = "#FBEBCB", BG = "#0E0805";
const STINK = "#C9DB5A", PEE = "#F2D24A";
const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 12px rgba(0,0,0,.6))",
};
const PILL: React.CSSProperties = { background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", color: "#1A0F06" };
const BPILL: React.CSSProperties = { background: "linear-gradient(180deg,#F59A74 0%,#D0643F 60%,#9E4226 100%)", color: "#FFF4EA" };

/* ---------- time ---------- */
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const OUT = Easing.bezier(0.2, 0.8, 0.2, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const WHIP = Easing.bezier(0.8, 0, 0.2, 1);
const LIN = (x: number) => x;
const BACK = Easing.out(Easing.back(1.8));
const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.25) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b, IO));
const FA = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const FAN = (n: number) => FA(Math.round(n).toLocaleString("en-US").replace(/,/g, "٬"));
const norm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌]/g, "");
const S = (n: number) => LINES[n].s;
const E = (n: number) => LINES[n].e;
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) { const v = norm(x.w); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } }
  }
  throw new Error(`v62 Wd: "${w}" not in line ${n}`);
};
const wob = (t: number, seed: number) => 0.6 * Math.sin(t * 0.9 + seed) + 0.4 * Math.sin(t * 0.53 + seed * 2.1);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const count = (t: number, at: number, from: number, to: number, dur = 1.0, step = 1) =>
  FAN(Math.round((from + (to - from) * ramp(t, at, at + dur, Easing.out(Easing.cubic))) / step) * step);
const mix = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * cl(u))).join(",")})`;

/* ---------- map ---------- */
const MAP_W = MG.W, MAP_H = MG.H;
type LL = [number, number];
type Pt = { x: number; y: number };
const proj = (lon: number, lat: number): Pt => ({ x: (lon - MG.LON0) * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) });
const pl = (ll: LL) => proj(ll[0], ll[1]);
const C: Record<string, LL> = {
  versailles: [2.12, 48.8], paris: [2.35, 48.86], grasse: [6.92, 43.66], rome: [12.49, 41.89], ostia: [12.29, 41.75],
  spain_c: [-3.7, 40.0], cartagena: [-0.98, 37.6], madrid: [-3.7, 40.42], london: [-0.13, 51.51], france_c: [2.4, 46.6], italy_c: [12.6, 42.8],
};
const mp = (c: string) => pl(C[c]);
const PTS = BD.pts as Record<"europe" | "france", LL[]>;
// the sea route of the urine amphorae: Carthago Nova → past the Balearics and Sardinia → Ostia
const ROUTE: LL[] = [[-0.98, 37.55], [1.2, 38.0], [3.5, 38.6], [6.2, 39.4], [8.4, 39.0], [9.9, 39.6], [11.2, 40.7], [12.29, 41.72]];
const ROUTE_P = ROUTE.map(pl);
const ROUTE_L = (() => { const L = [0]; for (let i = 1; i < ROUTE_P.length; i++) L.push(L[i - 1] + Math.hypot(ROUTE_P[i].x - ROUTE_P[i - 1].x, ROUTE_P[i].y - ROUTE_P[i - 1].y)); return L; })();
const routeAt = (u: number): Pt => {
  const d = cl(u) * ROUTE_L[ROUTE_L.length - 1];
  let i = 1;
  while (i < ROUTE_L.length - 1 && ROUTE_L[i] < d) i++;
  const k = (d - ROUTE_L[i - 1]) / (ROUTE_L[i] - ROUTE_L[i - 1] || 1);
  return { x: ROUTE_P[i - 1].x + (ROUTE_P[i].x - ROUTE_P[i - 1].x) * k, y: ROUTE_P[i - 1].y + (ROUTE_P[i].y - ROUTE_P[i - 1].y) * k };
};

/* ---------- word times ---------- */
const T_EURO = Wd(0, "اروپایی");
const T_PALACES = Wd(1, "کاخ‌های"), T_NOTOILET = Wd(1, "بی‌دستشویی");
const T_REALLY = S(2);
const T_LUX = Wd(3, "فاخر"), T_VERSAI = Wd(3, "ورسای"), T_GRAND = Wd(3, "عظمت"), T_ONE = Wd(3, "دونه"), T_TOILET = Wd(3, "دستشویی"), T_NONE = Wd(3, "نداشت");
const T_CORNER = Wd(4, "گوشه"), T_STAIRS = Wd(4, "زیر"), T_CURTAIN = Wd(4, "پشت"), T_DID = Wd(4, "کارشونو");
const T_PAN = Wd(5, "خاک‌انداز"), T_PEE5 = Wd(5, "شاش"), T_KING5 = Wd(5, "شاه"), T_COURT = Wd(5, "درباریان"), T_COLLECT = Wd(5, "جمع");
const T_BATH6 = Wd(6, "حموم");
const T_LOUIS = Wd(7, "لویی"), T_LIFE = Wd(7, "عمر"), T_77 = Wd(7, "۷۷"), T_ONLY = Wd(7, "فقط"), T_2 = Wd(7, "۲"), T_BATH7 = Wd(7, "حموم");
const T_WATER = Wd(8, "آب"), T_SICK = Wd(8, "مریضی");
const T_SMELL = Wd(9, "بو"), T_DOG = Wd(9, "سگ"), T_PERF = Wd(9, "عطر"), T_SWEAT = Wd(9, "عرق"), T_COVER = Wd(9, "بپوشونه");
const T_MOUTHWASH = Wd(10, "دهان‌شویه"), T_OLDPEE = Wd(10, "شاش");
const T_ROME = Wd(11, "رم"), T_PEOPLE = Wd(11, "ملت"), T_SNOW = Wd(11, "برف"), T_MORNING = Wd(11, "صبح"), T_PEE11 = Wd(11, "شاش"), T_STALE = Wd(11, "مونده"), T_WASH = Wd(11, "می‌شستن");
const T_IMPORT = Wd(12, "وارداتی"), T_SPAIN = Wd(12, "اسپانیا"), T_PRICEY = Wd(12, "گرون‌تر"), T_AMMO = Wd(12, "آمونیاک"), T_BETTER = Wd(12, "خفن‌تر");
const T_WIGS = Wd(13, "کلاه‌گیس‌هایی"), T_NEST = Wd(13, "لونه‌ی");
const T_C18 = Wd(14, "قرن"), T_NEVER = Wd(14, "هیچ‌وقت"), T_LARD = Wd(14, "چربی"), T_FLOUR = Wd(14, "آرد"), T_FIX = Wd(14, "فیکس");
const T_FILTHY = Wd(15, "کثیف"), T_STINKY = Wd(15, "بوگندو"), T_NIGHT = Wd(15, "شب‌ها"), T_SLEEP = Wd(15, "خواب"), T_MICE = Wd(15, "موش‌ها"), T_INTO = Wd(15, "کلاه‌گیس"), T_NESTING = Wd(15, "لونه"), T_BABY = Wd(15, "بچه");
const T_LUCKY = Wd(16, "شانس"), T_NOW = Wd(16, "الان"), T_GARGLE = Wd(16, "قرقره");
const LAST = LINES.length - 1;
const T_END = E(LAST) + 0.2; // the follow card
const T_TAP = T_END + 1.6;

/* ---------- cards ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type Slide = { img: string; pos: string; zoom?: number; at: number };
type CardD = { from: number; to: number; pill: string; name: string; fs: number; sub: string; img: string; pos: string; zoom?: number; nameAt: number; rows: RowD[]; more?: Slide[] };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF9C78" }}>{children}</span>;
const CARDS: CardD[] = [
  {
    from: S(1), to: S(6), pill: "اولیش", name: "کاخِ بی‌دستشویی", fs: 88, sub: "ورسای · فرانسه", img: "versailles.jpg", pos: "40% 52%", zoom: 1.8, nameAt: T_NOTOILET,
    rows: [
      { label: "اتاق‌ها:", at: T_GRAND, val: (t) => <G>{count(t, T_GRAND, 0, 2300, 0.8, 50)} تا</G> },
      { label: "دستشویی:", at: T_TOILET, val: () => <R>صفر!</R> },
      { label: "نظافت:", at: T_PAN, val: () => <G>با خاک‌انداز!</G> },
    ],
  },
  {
    from: S(6), to: S(10), pill: "دومیش", name: "حموم نرفتن", fs: 96, sub: "لویی چهاردهم · پادشاه فرانسه", img: "louis.jpg", pos: "47% 15%", zoom: 2.7, nameAt: T_BATH6,
    rows: [
      { label: "عمر:", at: T_LIFE, val: () => <G>{FA(1638)} تا {FA(1715)}</G> },
      { label: "حموم:", at: T_2, val: () => <R>فقط {FA(2)} بار!</R> },
      { label: "راه‌حل:", at: T_PERF, val: () => <G>عطر فرانسوی</G> },
    ],
  },
  {
    from: S(10), to: S(13), pill: "سومیش", name: "دهان‌شویه‌ی شاش", fs: 80, sub: "رم باستان", img: "rome.jpg", pos: "55% 30%", zoom: 1.05, nameAt: T_MOUTHWASH,
    more: [{ img: "romestreet.jpg", pos: "68% 50%", zoom: 1.1, at: T_PEOPLE }, { img: "pompeii.jpg", pos: "22% 40%", at: T_IMPORT }],
    rows: [
      { label: "هدف:", at: T_SNOW, val: () => <G>دندون برفی</G> },
      { label: "جنس اعلا:", at: T_SPAIN, val: () => <G>از اسپانیا</G> },
      { label: "قیمت:", at: T_PRICEY, val: () => <R>گرون‌تر!</R> },
    ],
  },
  {
    from: S(13), to: S(16), pill: "چهارمیش", name: "کلاه‌گیسِ موشی", fs: 88, sub: "اروپا · قرن ۱۸", img: "wigs.jpg", pos: "50% 22%", zoom: 1.6, nameAt: T_WIGS,
    rows: [
      { label: "شستن:", at: T_NEVER, val: () => <R>هیچ‌وقت!</R> },
      { label: "ژل مو:", at: T_LARD, val: () => <G>چربی خوک و آرد</G> },
      { label: "مستأجر:", at: T_MICE, val: () => <G>خانواده‌ی موش</G> },
    ],
  },
];

/* ---------- camera ---------- */
type MCam = { x: number; y: number; s: number };
type Key = MCam & { t: number; e: (u: number) => number };
const FOCUS = { y0: 680, y1: 1230 };
const YS = (FOCUS.y0 + FOCUS.y1) / 2;
const SFLOOR = SW / MAP_W;
const TOP_SLACK = 560;
const frame = (pts: Pt[], t: number, e: (u: number) => number, sMax: number, padX = 150): Key => {
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const sc = Math.max(SFLOOR, Math.min(sMax, (SW - 2 * padX) / Math.max(w, 1), (FOCUS.y1 - FOCUS.y0 - 120) / Math.max(h, 1)));
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  return { t, x: cx, y: cy - (YS - SH / 2) / sc, s: sc, e };
};
const hold = (k: Key, t: number, z = 1.04): Key => ({ ...k, t, s: k.s * z, e: LIN });
const KEYS: Key[] = (() => {
  const P = (...cs: string[]) => cs.map(mp);
  const k: Key[] = [];
  const add = (...ks: Key[]) => k.push(...ks);
  // full-screen Western Europe (Madrid → Rome, London → Grasse): no black band under the map
  const wide = (t: number, e = IO): Key => ({ t, x: pl([4, 46.5]).x, y: pl([4, 46.5]).y + 7, s: 0.75, e });
  const w0 = wide(0, LIN);
  add(w0, hold(w0, S(1) - 0.2, 1.05));
  const v0 = frame(P("versailles"), S(1) + 0.4, WHIP, 1.45);
  add(v0, hold(v0, S(6) - 0.3, 1.08));
  const p0 = frame(P("paris"), S(6) + 0.3, IO, 1.25);
  add(p0, hold(p0, T_PERF - 0.15, 1.05));
  const g0 = frame(P("paris", "grasse"), T_PERF + 0.35, IO, 1.1);
  add(g0, hold(g0, S(10) - 0.15, 1.04));
  const r0 = frame(P("rome"), S(10) + 0.45, WHIP, 1.3);
  add(r0, hold(r0, T_IMPORT - 0.25, 1.06));
  const s0 = frame(P("cartagena", "rome", "madrid"), T_IMPORT + 0.35, IO, 1.0, 110);
  add(s0, hold(s0, S(13) - 0.15, 1.05));
  const l0 = frame(P("london", "paris"), S(13) + 0.45, WHIP, 1.2);
  add(l0, hold(l0, S(16) - 0.15, 1.06));
  const e0 = wide(S(16) + 0.45);
  add(e0, hold(e0, TOTAL, 1.04));
  return k.sort((a, b) => a.t - b.t);
})();
const keyCam = (t: number): MCam => {
  let i = 0;
  while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  if (t <= a.t || a === b) return a;
  const u = b.e(cl((t - a.t) / (b.t - a.t)));
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * u) };
};
const view = (t: number) => {
  const k = keyCam(t);
  const s = Math.max(k.s, SFLOOR);
  const hw = SW / 2 / s;
  const x = cl(k.x, hw, MAP_W - hw);
  const full = MAP_H * s;
  if (full >= SH) {
    const hh = SH / 2 / s, slack = TOP_SLACK / s;
    return { cam: { s, x, y: cl(k.y, Math.min(hh - slack, MAP_H - hh), MAP_H - hh) }, h: SH, top: 0 };
  }
  const top = cl(SH / 2 - k.y * s, 1240 - full, 640);
  return { cam: { s, x, y: MAP_H / 2 }, h: full, top };
};

const PANELS = [
  { a: T_VERSAI - 0.45, b: S(6) - 0.1 },
  { a: S(7) - 0.15, b: S(8) - 0.05 },
  { a: S(11) - 0.2, b: S(12) + 0.3 },
  { a: S(14) - 0.2, b: S(16) - 0.05 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- small drawn things (screen or panel space) ---------- */
const Fly: React.FC<{ x: number; y: number; t: number; seed: number; sc?: number; a?: number }> = ({ x, y, t, seed, sc = 1, a = 1 }) => {
  const flap = Math.sin(t * 95 + seed * 3) > 0 ? 1 : 0.4;
  const ang = 25 * Math.sin(t * 6 + seed);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${sc})`} opacity={a} style={{ filter: "drop-shadow(0 0 2px rgba(255,255,240,.85))" }}>
      <ellipse cx={-1} cy={-5} rx={6} ry={4.2 * flap} transform="rotate(-25)" fill="rgba(225,238,255,.8)" stroke="rgba(60,70,90,.5)" strokeWidth={0.6} />
      <ellipse cx={-1} cy={-5} rx={6} ry={4.2 * flap} transform="rotate(25)" fill="rgba(225,238,255,.8)" stroke="rgba(60,70,90,.5)" strokeWidth={0.6} />
      <ellipse cx={0} cy={0} rx={5.5} ry={3.6} fill="#1b1410" />
      <circle cx={4.6} cy={-0.4} r={2.7} fill="#1b1410" />
      <circle cx={5.6} cy={-1.3} r={1.1} fill="#B33A2A" />
    </g>
  );
};
/** n flies looping around (cx, cy) */
const swarm = (key: string, cx: number, cy: number, n: number, r: number, t: number, seed: number, sc = 1, a = 1) =>
  Array.from({ length: n }, (_, i) => {
    const ph = seed * 7.3 + i * 2.1;
    const x = cx + r * (Math.sin(t * (2.1 + 0.5 * (i % 3)) + ph) * 0.8 + 0.25 * Math.sin(t * 7.3 + ph * 2));
    const y = cy + r * 0.62 * (Math.sin(t * (2.9 + 0.35 * i) + ph * 1.7) * 0.85 + 0.2 * Math.cos(t * 9.1 + ph));
    return <Fly key={`${key}${i}`} x={x} y={y} t={t} seed={seed + i} sc={sc} a={a} />;
  });
/** three wavy stink lines rising from (x, y) */
const Stink: React.FC<{ x: number; y: number; t: number; sc?: number; a?: number; color?: string; seed?: number }> = ({ x, y, t, sc = 1, a = 1, color = STINK, seed = 0 }) => {
  if (a <= 0.01) return null;
  return (
    <g opacity={a}>
      {[0, 1, 2].map((i) => {
        const u = (t * 0.6 + i / 3 + seed * 0.37) % 1;
        const dx = (i - 1) * 17 * sc, y0 = y - u * 50 * sc;
        const d = `M${x + dx},${y0} c${-9 * sc},${-10 * sc} ${9 * sc},${-18 * sc} 0,${-28 * sc} c${-9 * sc},${-10 * sc} ${9 * sc},${-18 * sc} 0,${-28 * sc}`;
        return <path key={i} d={d} fill="none" stroke={color} strokeWidth={4.2 * sc} strokeLinecap="round" opacity={Math.sin(Math.PI * u)} style={{ filter: "drop-shadow(0 0 3px rgba(30,40,0,.9))" }} />;
      })}
    </g>
  );
};
const Cross: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0.01) return null;
  const q = r * Math.min(1, k);
  return (
    <g opacity={Math.min(1, k * 2)}>
      <path d={`M${x - q},${y - q} L${x + q},${y + q} M${x + q},${y - q} L${x - q},${y + q}`} stroke="#FFF4EA" strokeWidth={r * 0.42} strokeLinecap="round" />
      <path d={`M${x - q},${y - q} L${x + q},${y + q} M${x + q},${y - q} L${x - q},${y + q}`} stroke="#E0482E" strokeWidth={r * 0.26} strokeLinecap="round" />
    </g>
  );
};
const Sparkle: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) =>
  a <= 0.01 ? null : <path d={`M${x},${y - r} Q${x + r * 0.16},${y - r * 0.16} ${x + r},${y} Q${x + r * 0.16},${y + r * 0.16} ${x},${y + r} Q${x - r * 0.16},${y + r * 0.16} ${x - r},${y} Q${x - r * 0.16},${y - r * 0.16} ${x},${y - r} Z`} fill="#FFF8E0" opacity={a} style={{ filter: "drop-shadow(0 0 5px rgba(255,230,160,.95))" }} />;

/* ---------- component ---------- */
export const V62: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V62_FPS;
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / V62_FPS).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 6 * wob(t * 0.15, 1), y: 6 * wob(t * 0.15, 4) };
  const atP = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: top + h / 2 + (p.y - cam.y) * cam.s + dr.y });
  const at = (c: string): Pt => atP(mp(c));
  const pa = panelA(t);
  const dim = 1 - 0.9 * pa;
  const endA = ramp(t, S(LAST) + 0.2, S(LAST) + 0.8);

  type Ch = { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" };
  const chips: Ch[] = [];
  const dots: { p: Pt; k: number; pulse: number; tone?: "brick" }[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tone?: "brick") => {
    if (t < a0 - 0.15 || t > a1 + 0.05) return;
    chips.push({ key, p, text, an, k: ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)), big, tone });
  };
  const dot = (c: string, a0: number, a1: number, tone?: "brick") => { const k = win(t, a0, a1, 0.3, 0.3); if (k > 0.01) dots.push({ p: at(c), k, pulse: ((t - a0) % 1.5) / 0.9, tone }); };

  /* country looks */
  const frA = Math.max(win(t, S(1) + 0.2, S(10) - 0.1), 0.55 * endA, 0.5 * win(t, -0.3, S(1) + 0.2));
  const itA = Math.max(win(t, S(10) + 0.2, S(13) - 0.1), 0.55 * endA, 0.5 * win(t, -0.3, S(1) + 0.2));
  const esA = Math.max(win(t, T_SPAIN - 0.15, S(13) - 0.1), 0.55 * endA, 0.5 * win(t, -0.3, S(1) + 0.2));
  const ukA = Math.max(win(t, S(13) + 0.2, S(16) - 0.1), 0.55 * endA, 0.5 * win(t, -0.3, S(1) + 0.2));
  const frStink = Math.max(win(t, T_SMELL - 0.1, S(10) - 0.1, 0.4, 0.4) * (1 - 0.6 * ramp(t, T_COVER - 0.4, T_COVER + 0.4)), win(t, -0.3, S(1) + 0.2));
  const sw = 2.6 / cam.s;
  const country = (id: string, a: number, rgb: string, stroke: string, fillA: number) =>
    a > 0.01 ? (
      <path key={id} d={(BD.countries as Record<string, string>)[id]} fill={`rgba(${rgb},${fillA * a})`} stroke={stroke} strokeOpacity={a} strokeWidth={sw * 1.15} strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 ${sw * 3}px rgba(${rgb},${0.55 * a}))` }} />
    ) : null;
  const frRGB = frStink > 0.3 ? "190,210,80" : "255,196,84";

  /* chips + dots */
  dot("versailles", S(1) + 0.3, T_VERSAI);
  chip("vers", at("versailles"), "کاخ ورسای", "d", T_PALACES + 0.1, T_VERSAI - 0.3, 1);
  chip("fr1", at("france_c"), "فرانسه", "c", S(1) + 0.5, T_NOTOILET - 0.05, 0);
  dot("paris", S(6) + 0.2, S(7));
  chip("paris", at("paris"), "پاریس", "d", S(6) + 0.45, S(7) - 0.1, 0);
  dot("grasse", T_PERF + 0.2, S(10) - 0.1);
  chip("grasse", at("grasse"), "گراس، پایتخت عطر", "d", T_PERF + 0.35, S(10) - 0.15, 1);
  dot("rome", S(10) + 0.3, S(11), "brick");
  chip("rome", at("rome"), "رُم باستان", "u", S(10) + 0.55, S(11) - 0.1, 1);
  chip("spain", at("spain_c"), "اسپانیا", "c", T_SPAIN, S(13) - 0.15, 1);
  chip("import", atP(routeAt(0.3)), "شاشِ وارداتی!", "u", T_IMPORT + 0.25, T_PRICEY - 0.1, 1, "brick");
  chip("rome2", at("rome"), "رُم", "u", T_SPAIN + 0.2, S(13) - 0.15, 0);
  dot("london", S(13) + 0.3, S(14)); dot("paris", S(13) + 0.45, S(14));
  chip("ldn", at("london"), "لندن", "d", S(13) + 0.5, S(14) - 0.05, 0);
  chip("par2", at("paris"), "پاریس", "d", S(13) + 0.6, S(14) - 0.05, 0);

  const mapTop = top + h / 2 - cam.y * cam.s;
  const edge = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - Math.max(560, top, mapTop)) / 120) * cl((Math.min(1460, top + h) - p.y) / 120);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * edge(body(c)) * dim })).filter((c) => c.k > 0.01);
  const band = cl((SH - h) / 160);
  const icon = (key: string, p: Pt, sym: string, w: number, hgt: number, k: number, rot = 0) =>
    k <= 0.01 ? null : <use key={key} href={`#${sym}`} x={p.x - (w * k) / 2} y={p.y - (hgt * k) / 2} width={w * k} height={hgt * k} transform={rot ? `rotate(${rot} ${p.x} ${p.y})` : undefined} />;

  /* map-side gags */
  const hookA = win(t, -0.4, S(1) + 0.2, 0.3, 0.35);
  const vers = at("versailles"), par = at("paris"), gr = at("grasse"), rom = at("rome"), ldn = at("london");
  const wcK = Math.max(ramp(t, T_NOTOILET - 0.05, T_NOTOILET + 0.35, BACK) * win(t, T_NOTOILET - 0.1, T_VERSAI - 0.2, 0.1, 0.3), ramp(t, S(LAST) + 0.3, S(LAST) + 0.7, BACK));
  const tubK = Math.max(ramp(t, T_BATH6 - 0.05, T_BATH6 + 0.35, BACK) * win(t, T_BATH6 - 0.1, S(7) - 0.1, 0.1, 0.3), ramp(t, S(LAST) + 0.45, S(LAST) + 0.85, BACK));
  const perfK = Math.max(ramp(t, T_PERF + 0.1, T_PERF + 0.5, BACK) * win(t, T_PERF, S(10) - 0.1, 0.1, 0.3), ramp(t, S(LAST) + 0.6, S(LAST) + 1.0, BACK));
  const amphK = Math.max(ramp(t, T_OLDPEE - 0.05, T_OLDPEE + 0.35, BACK) * win(t, T_OLDPEE - 0.1, S(11) - 0.05, 0.1, 0.3), ramp(t, S(LAST) + 0.75, S(LAST) + 1.15, BACK));
  const wigK = Math.max(ramp(t, T_WIGS - 0.05, T_WIGS + 0.35, BACK) * win(t, T_WIGS - 0.1, S(14) - 0.05, 0.1, 0.3), ramp(t, S(LAST) + 0.9, S(LAST) + 1.3, BACK));
  const endIconsA = 1 - 0.75 * ramp(t, T_END - 0.1, T_END + 0.4);
  const mouseK = ramp(t, Math.min(T_NEST, T_WIGS + 0.7), Math.min(T_NEST, T_WIGS + 0.7) + 0.3, BACK);
  const pinkK = ramp(t, T_PERF + 0.6, T_COVER, IO) * win(t, T_PERF + 0.4, S(10) - 0.1, 0.3, 0.4);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {country("spain", esA, "255,196,84", "#fff", 0.14)}
          {country("italy", itA, "255,196,84", "#fff", 0.14)}
          {country("uk", ukA, "255,196,84", "#fff", 0.14)}
          {country("france", frA, frRGB, "#fff", 0.14 + 0.1 * frStink)}
        </svg>
      </MapLayer>
      {mapTop > 1 && <div style={{ position: "absolute", left: 0, right: 0, top: mapTop - 2, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      {band > 0.01 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: top - 2, height: 2, background: `rgba(242,196,110,${0.85 * band})`, boxShadow: `0 0 14px rgba(242,184,96,${0.5 * band})` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: top + h, height: 2, background: `rgba(242,196,110,${0.85 * band})`, boxShadow: `0 0 14px rgba(242,184,96,${0.5 * band})` }} />
        </>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.66) 0%, rgba(14,8,5,.32) 55%, rgba(14,8,5,0) 100%)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          {/* hook: Europe stinks — clouds, stink lines and flies over four capitals */}
          {hookA > 0.01 && PTS.europe.map((ll, i) => {
            const p = atP(pl([ll[0] + 0.3 * Math.sin(t * 0.6 + i), ll[1] + 0.2 * Math.cos(t * 0.5 + i * 1.3)]));
            const k = ramp(t, -0.4 + rnd(i) * 0.6, 0.1 + rnd(i) * 0.6) * hookA;
            return k > 0.01 ? <circle key={`he${i}`} cx={p.x} cy={p.y} r={(40 + 20 * rnd(i + 5)) * (0.7 + 0.3 * k)} fill="url(#v62stinkG)" opacity={0.85 * k} /> : null;
          })}
          {hookA > 0.01 && ["paris", "london", "rome", "madrid"].map((c, i) => {
            const p = at(c), k = ramp(t, -0.3 + i * 0.12, 0.2 + i * 0.12, BACK) * hookA;
            return (
              <g key={c} opacity={Math.min(1, k)}>
                {[0, 1, 2].map((j) => { const u = (t * 0.35 + j / 3 + i * 0.2) % 1; return <circle key={j} cx={p.x + 14 * Math.sin(t + j * 2 + i)} cy={p.y - 10 - u * 110} r={36 + u * 56} fill="url(#v62stinkG)" opacity={(1 - u)} />; })}
                <Stink x={p.x} y={p.y - 6} t={t} sc={1.45} seed={i} />
                {swarm(`hf${c}`, p.x, p.y - 40, 4, 70, t, i * 3, 1.5)}
              </g>
            );
          })}
          {/* the toilet sign over Versailles, crossed out */}
          {wcK > 0.01 && (
            <g opacity={t > S(LAST) ? endIconsA : 1}>
              {icon("wc", { x: vers.x - (t > S(LAST) ? 64 : 0), y: vers.y - 70 * Math.min(1, wcK) }, "v62wc", 96, 96, wcK, 4 * Math.sin(t * 2))}
              <Cross x={vers.x - (t > S(LAST) ? 64 : 0)} y={vers.y - 70 * Math.min(1, wcK)} r={42} k={ramp(t, (t > S(LAST) ? S(LAST) + 0.55 : T_NOTOILET + 0.25), (t > S(LAST) ? S(LAST) + 0.8 : T_NOTOILET + 0.5), BACK)} />
            </g>
          )}
          {/* «حموم نرفتن»: a bathtub over Paris, crossed out */}
          {tubK > 0.01 && (() => {
            const p = t > S(LAST) ? { x: par.x + 70, y: par.y - 40 } : { x: par.x, y: par.y - 80 };
            return (
              <g opacity={t > S(LAST) ? endIconsA : 1}>
                {icon("tub", p, "v62tub", 120, 74, tubK)}
                <Cross x={p.x} y={p.y} r={40} k={ramp(t, t > S(LAST) ? S(LAST) + 0.7 : T_BATH6 + 0.25, t > S(LAST) ? S(LAST) + 0.95 : T_BATH6 + 0.5, BACK)} />
              </g>
            );
          })()}
          {/* the stink over France spreads out of Paris («انقدر بو …») */}
          {t > T_SMELL - 0.2 && t < S(10) + 0.1 && PTS.france.map((ll, i) => {
            const m = pl(ll), pm = mp("paris");
            const d = Math.hypot(m.x - pm.x, m.y - pm.y);
            const k = ramp(t, T_SMELL - 0.1 + d / 900, T_SMELL + 0.3 + d / 900) * win(t, T_SMELL - 0.2, S(10) - 0.05, 0.2, 0.4);
            if (k <= 0.01) return null;
            const p = atP({ x: m.x + 14 * Math.sin(t * 0.6 + i), y: m.y + 10 * Math.cos(t * 0.5 + i * 1.3) });
            const r = (46 + 20 * rnd(i)) * cam.s * (0.6 + 0.4 * k);
            const under = 1 - 0.65 * pinkK * ramp(t, T_PERF + 0.4 + d / 1200, T_PERF + 0.9 + d / 1200);
            return <circle key={i} cx={p.x} cy={p.y} r={r} fill="url(#v62stinkG)" opacity={k * under} />;
          })}
          {t > T_SMELL - 0.2 && t < S(10) && (
            <g opacity={win(t, T_SMELL - 0.1, S(10) - 0.05, 0.3, 0.3)}>
              <Stink x={par.x} y={par.y - 20} t={t} sc={1.5} />
              {swarm("pf", par.x, par.y - 40, 6, 80, t, 9, 1.3)}
            </g>
          )}
          {/* the perfume bottle in Grasse sprays a pink cloud up to Paris */}
          {perfK > 0.01 && (
            <g opacity={t > S(LAST) ? endIconsA : 1}>
              {t < S(10) && <PinkFlow a={gr} b={par} t={t} t0={T_PERF + 0.55} t1={S(10) - 0.2} />}
              {t < S(10) && pinkK > 0.01 && PTS.france.map((ll, i) => {
                if (i % 2) return null;
                const m = pl(ll), pm = mp("paris");
                const d = Math.hypot(m.x - pm.x, m.y - pm.y);
                const k = pinkK * ramp(t, T_PERF + 0.6 + d / 1200, T_PERF + 1.1 + d / 1200);
                if (k <= 0.01) return null;
                const p = atP({ x: m.x + 18 * Math.sin(t * 0.5 + i * 1.7), y: m.y + 12 * Math.cos(t * 0.45 + i) });
                return <circle key={`pk${i}`} cx={p.x} cy={p.y} r={(52 + 22 * rnd(i + 3)) * cam.s * k} fill="url(#v62pink)" opacity={0.9 * k} />;
              })}
              {icon("perf", { x: (t > S(LAST) ? gr.x : gr.x - 10), y: gr.y - 66 * Math.min(1, perfK) }, "v62perf", 70, 100, perfK, -8 + 5 * Math.sin(t * 3))}
              {t < S(10) && t > T_PERF + 0.4 && [0, 1, 2, 3, 4].map((i) => { const u = (t * 1.6 + i / 5) % 1; return <circle key={i} cx={gr.x - 30 - u * 70} cy={gr.y - 100 - u * 40 + 10 * Math.sin(i * 3)} r={4 + u * 9} fill="rgba(255,170,210,.8)" opacity={(1 - u) * win(t, T_PERF + 0.4, S(10) - 0.1)} />; })}
            </g>
          )}
          {/* Rome: an amphora of stale urine */}
          {amphK > 0.01 && (
            <g opacity={t > S(LAST) ? endIconsA : 1}>
              {icon("amph", { x: rom.x + (t > S(LAST) ? 0 : 0), y: rom.y - 72 * Math.min(1, amphK) }, "v62amph", 62, 110, amphK, 6 * Math.sin(t * 2.2))}
              <Stink x={rom.x} y={rom.y - 128} t={t} sc={0.8} a={Math.min(1, amphK)} />
              {swarm("af", rom.x, rom.y - 100, 3, 50, t, 4, 1.0, Math.min(1, amphK))}
            </g>
          )}
          {/* Spanish urine sails to Rome */}
          {t > T_SPAIN - 0.2 && t < S(13) && (
            <g opacity={win(t, T_SPAIN - 0.1, S(13) - 0.1, 0.2, 0.3)}>
              <polyline points={Array.from({ length: 61 }, (_, i) => { const q = atP(routeAt((i / 60) * ramp(t, T_SPAIN, T_SPAIN + 1.0, IO))); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(" ")}
                fill="none" stroke="#FFE79A" strokeWidth={3.5} strokeDasharray="12 9" style={{ filter: "drop-shadow(0 0 6px rgba(242,210,74,.9))" }} />
              {[0, 1, 2].map((i) => {
                const u = ((t - T_SPAIN - 0.3 - i * 0.55) / 2.4) % 1;
                if (t < T_SPAIN + 0.3 + i * 0.55) return null;
                const q = atP(routeAt(u)), q2 = atP(routeAt(Math.min(1, u + 0.01)));
                return <use key={i} href="#v62galley" x={q.x - 40} y={q.y - 44 + 3 * Math.sin(t * 4 + i)} width={80} height={60} opacity={Math.min(1, u * 8, (1 - u) * 8)} transform={q2.x < q.x ? `scale(-1 1) translate(${-2 * q.x} 0)` : undefined} />;
              })}
              {(() => { const p = at("cartagena"); const k = ramp(t, T_SPAIN, T_SPAIN + 0.35, BACK); return k > 0.01 ? <use href="#v62amph" x={p.x - 24 * k} y={p.y - 96 * k} width={48 * k} height={86 * k} /> : null; })()}
              {/* coins pile up in Rome («گرون‌تر») */}
              {t > T_PRICEY - 0.1 && Array.from({ length: 7 }, (_, i) => {
                const u = ramp(t, T_PRICEY + i * 0.07, T_PRICEY + 0.3 + i * 0.07, Easing.bounce);
                if (u <= 0) return null;
                return <use key={`c${i}`} href="#v62coin" x={rom.x + 30 + (i % 3) * 10 - 14} y={rom.y - 10 - i * 9 - (1 - u) * 90} width={28} height={14} />;
              })}
            </g>
          )}
          {/* London and Paris: wigs with a mouse peeking out */}
          {wigK > 0.01 && [ldn, par].map((p0, i) => {
            if (t > S(LAST) && i === 1) return null;
            const p = { x: p0.x + (i ? 40 : 0), y: p0.y - 82 * Math.min(1, wigK) };
            const mk = mouseK * Math.min(1, wigK);
            return (
              <g key={i} opacity={t > S(LAST) ? endIconsA : 1}>
                {icon(`wig${i}`, p, "v62wighead", 136, 142, wigK, 3 * Math.sin(t * 2 + i))}
                {mk > 0.01 && <use href="#v62mouse" x={p.x - 8 + (i ? -44 : 22)} y={p.y - 66 - 18 * mk + 3 * Math.sin(t * 6 + i)} width={60 * mk} height={36 * mk} />}
              </g>
            );
          })}
          {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {dots.map((d, i) => <Dot key={i} {...d} />)}
        </g>
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      {/* stamps */}
      <Stamp x={540} y={1150} text="باور می‌کنی؟!" tone="gold" fs={74} rot={-4} k={ramp(t, T_REALLY - 0.08, T_REALLY + 0.2, BACK) * win(t, T_REALLY - 0.1, T_VERSAI - 0.35, 0.1, 0.25)} />
      <Stamp x={540} y={1060} text="شانس آوردیم!" tone="gold" fs={72} rot={-4} k={ramp(t, T_LUCKY - 0.08, T_LUCKY + 0.2, BACK) * win(t, T_LUCKY - 0.1, T_NOW - 0.1, 0.1, 0.25)} />
      {/* medals */}
      {(() => {
        const a = win(t, -0.4, S(1) + 0.1, 0.3, 0.35);
        if (a <= 0.01) return null;
        return <Medal x={540} y={995} size={370} k={ramp(t, -0.3, 0.15, BACK) * a} t={t} label={t > T_EURO - 0.1 ? "۴ عادت حال‌به‌هم‌زن" : undefined}><StinkKing t={t} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_WATER - 0.3, S(9) + 0.1, 0.3, 0.3);
        if (a <= 0.01) return null;
        const sick = ramp(t, T_SICK - 0.05, T_SICK + 0.35);
        return <Medal x={540} y={960} size={330} k={ramp(t, T_WATER - 0.3, T_WATER + 0.1, BACK) * a} t={t} label={sick > 0.5 ? "آب = مریضی!" : "آب"} warn={sick > 0.5}><WaterDrop t={t} sick={sick} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_DOG - 0.25, T_PERF - 0.05, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={800} y={1010} size={290} k={ramp(t, T_DOG - 0.25, T_DOG + 0.15, BACK) * a} t={t} label="بوی سگ مرده!" warn><DeadDog t={t} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_PRICEY - 0.25, S(13) - 0.1, 0.3, 0.3);
        if (a <= 0.01) return null;
        const ph = t < T_AMMO - 0.1 ? 0 : t < T_BETTER - 0.1 ? 1 : 2;
        const lab = ["قیمت: گرون‌تر!", "آمونیاک بیشتر!", "خفن‌تر تمیز!"][ph];
        return (
          <Medal x={800} y={1000} size={290} k={ramp(t, T_PRICEY - 0.25, T_PRICEY + 0.15, BACK) * a} t={t} label={lab}>
            {ph === 0 ? <PriceTag t={t} at={T_PRICEY} /> : ph === 1 ? <Flask t={t} at={T_AMMO} /> : <ShinyTooth t={t} at={T_BETTER} />}
          </Medal>
        );
      })()}
      {(() => {
        const a = win(t, T_NOW - 0.3, T_END + 0.1, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={540} y={990} size={340} k={ramp(t, T_NOW - 0.3, T_NOW + 0.1, BACK) * a} t={t} label="قرقره‌ی صبحگاهی!"><Gargle t={t} at={T_GARGLE} /></Medal>;
      })()}
      {/* archive prints: the king who "stank" (flies, then the pink cloud), Canaletto's Colosseum over Rome */}
      {(() => {
        const k = ramp(t, T_SWEAT - 0.35, T_SWEAT + 0.05, BACK) * win(t, T_SWEAT - 0.4, S(10) - 0.05, 0.1, 0.3);
        const pk = ramp(t, T_COVER - 0.1, T_COVER + 0.4, IO);
        return (
          <Print src="louis2.jpg" pos="50% 14%" x={235} y={985} w={290} h={360} rot={-5} k={k} caption="لویی چهاردهم" t={t}>
            <Stink x={135} y={150} t={t} sc={1.3} a={1 - 0.7 * pk} />
            {swarm("lp", 135, 110, 5, 90, t, 11, 1.5, 1 - 0.5 * pk)}
            {pk > 0.01 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={40 + i * 50} cy={180 + 40 * Math.sin(i * 2)} r={60 + 50 * pk} fill="url(#v62pink)" opacity={pk} />)}
            {pk > 0.3 && [[60, 90, 14], [210, 140, 12], [130, 260, 10]].map(([x, y, r], i) => <Sparkle key={i} x={x} y={y} r={r * (0.6 + 0.4 * Math.sin(t * 7 + i))} a={pk} />)}
          </Print>
        );
      })()}
      <Print src="colosseum.jpg" pos="40% 45%" x={250} y={1030} w={370} h={270} rot={4} k={ramp(t, S(10) + 0.45, S(10) + 0.85, BACK) * win(t, S(10) + 0.4, S(11) - 0.15, 0.1, 0.3)} caption="رُمِ باستان" t={t} />
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <PalacePanel t={t} />
      <LifePanel t={t} />
      <RomePanel t={t} />
      <WigPanel t={t} />
      <HookTitle t={t} />
      {CARDS.map((d) => <Card key={d.from} d={d} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v62/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};

/* ---------- map layer + marks ---------- */
const MapLayer: React.FC<{ cam: MCam; h: number; top: number; blur: number; children?: React.ReactNode }> = ({ cam, h, top, blur, children }) => (
  <div style={{ position: "absolute", left: 0, top, width: SW, height: h, overflow: "hidden", background: BG }}>
    <div style={{
      position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: "0 0",
      transform: `translate(${SW / 2 - cam.x * cam.s}px, ${h / 2 - cam.y * cam.s}px) scale(${cam.s})`,
      filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined,
    }}>
      <Img src={staticFile("v62/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
      {children}
    </div>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(14,8,5,.5) 100%)" }} />
  </div>
);
type An = "u" | "d" | "l" | "r";
const Dot: React.FC<{ p: Pt; k: number; pulse: number; tone?: "brick" }> = ({ p, k, pulse, tone }) => {
  if (k <= 0.01) return null;
  const ring = tone === "brick" ? "255,150,110" : "255,214,140";
  return (
    <g opacity={Math.min(1, k)}>
      {pulse > 0 && pulse < 1 && <circle cx={p.x} cy={p.y} r={8 + 46 * pulse} fill="none" stroke={`rgba(${ring},${1 - pulse})`} strokeWidth={2.5} />}
      <circle cx={p.x} cy={p.y} r={7} fill="#fff4d6" stroke="rgba(120,70,10,.6)" strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 6px rgba(${ring},.95))` }} />
    </g>
  );
};
const Leader: React.FC<{ p: Pt; an: An; k: number }> = ({ p, an, k }) => {
  const d = 24 * Math.min(1, k);
  const [dx, dy] = an === "u" ? [0, -d] : an === "d" ? [0, d] : an === "l" ? [-d, 0] : [d, 0];
  return <line x1={p.x + dx * 0.3} y1={p.y + dy * 0.3} x2={p.x + dx} y2={p.y + dy} stroke="rgba(255,226,160,.9)" strokeWidth={1.8} opacity={Math.min(1, k)} />;
};
const arcPt = (a: Pt, b: Pt, v: number): Pt => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  let nx = dy / len, ny = -dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const lift = Math.min(160, len * 0.22);
  const c = { x: (a.x + b.x) / 2 + nx * lift, y: (a.y + b.y) / 2 + ny * lift };
  return { x: (1 - v) ** 2 * a.x + 2 * (1 - v) * v * c.x + v * v * b.x, y: (1 - v) ** 2 * a.y + 2 * (1 - v) * v * c.y + v * v * b.y };
};
/** pink perfume puffs drifting from Grasse to Paris */
const PinkFlow: React.FC<{ a: Pt; b: Pt; t: number; t0: number; t1: number }> = ({ a, b, t, t0, t1 }) => {
  if (t < t0) return null;
  const al = win(t, t0, t1, 0.3, 0.4);
  return (
    <g opacity={al}>
      {Array.from({ length: 10 }, (_, i) => {
        const start = t0 + i * 0.12;
        if (t < start) return null;
        const u = ((t - start) / 1.4) % 1;
        const q = arcPt(a, b, u);
        return <circle key={i} cx={q.x} cy={q.y} r={18 + 26 * u} fill="url(#v62pink)" opacity={Math.min(1, u * 5, (1 - u) * 3)} />;
      })}
    </g>
  );
};
const Chip: React.FC<{ x: number; y: number; text: string; an: An | "c"; k: number; big: number; t: number; tone?: "brick" }> = ({ x, y, text, an, k, big, t, tone }) => {
  const fs = big ? 46 : 34;
  const off = an === "c" ? 0 : 24;
  const [tx, ty, ox, oy] = an === "u" ? ["-50%", "-100%", 0, -off] : an === "d" ? ["-50%", "0%", 0, off] : an === "l" ? ["-100%", "-50%", -off, 0] : an === "r" ? ["0%", "-50%", off, 0] : ["-50%", "-50%", 0, 0];
  const edgeC = tone === "brick" ? "rgba(255,150,110," : "rgba(242,184,96,";
  const w = text.length * fs * 0.5 + fs * 0.9;
  const cx = an === "u" || an === "d" || an === "c" ? cl(x, 34 + w / 2, SW - 34 - w / 2) : an === "l" ? Math.max(x, 34 + w + off) : Math.min(x, SW - 34 - w - off);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: cx + ox, top: y + oy + 3 * Math.sin(t * 1.7 + x * 0.01),
      transform: `translate(${tx}, ${ty}) translateY(${(1 - Math.min(1, k)) * 14}px) scale(${0.7 + 0.3 * k})`,
      transformOrigin: an === "u" ? "50% 100%" : an === "d" ? "50% 0%" : "50% 50%",
      opacity: Math.min(1, k), whiteSpace: "nowrap", padding: `${fs * 0.12}px ${fs * 0.45}px ${fs * 0.2}px`, borderRadius: fs * 0.38,
      background: tone === "brick" ? "rgba(40,12,6,.88)" : "rgba(20,12,6,.86)", border: `1.5px solid ${edgeC}${big ? 0.9 : 0.6})`,
      boxShadow: `0 0 ${big ? 26 : 12}px ${edgeC}${big ? 0.35 : 0.15}), 0 8px 20px rgba(0,0,0,.55)`,
      fontFamily: big ? FA_T : FA_UI, fontWeight: big ? 900 : 700, fontSize: fs, lineHeight: 1.2, color: tone === "brick" ? "#FFB79A" : big ? GOLD : INK,
    }}>{text}</div>
  );
};
const Stamp: React.FC<{ x: number; y: number; text: string; k: number; tone?: "brick" | "gold"; fs?: number; rot?: number }> = ({ x, y, text, k, tone = "brick", fs = 66, rot = -6 }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.55 + fs * 0.9;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: cl(x, 40 + w / 2, SW - 40 - w / 2), top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.7 - 0.7 * k})`, opacity: Math.min(1, k * 1.5),
      ...(tone === "brick" ? BPILL : PILL), fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.25, padding: `0 ${fs * 0.42}px ${fs * 0.14}px`, borderRadius: fs * 0.3,
      whiteSpace: "nowrap", boxShadow: "0 12px 34px rgba(0,0,0,.6)", border: "3px solid rgba(255,244,234,.85)",
    }}>{text}</div>
  );
};

/** a framed archive picture pinned over the map, with an optional overlay (flies, stink, perfume) */
const Print: React.FC<{ src: string; pos?: string; x: number; y: number; w: number; h: number; rot: number; k: number; caption: string; t: number; children?: React.ReactNode }> = ({ src, pos = "50% 50%", x, y, w, h, rot, k, caption, t, children }) => {
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h + 46, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - Math.min(1, k)) * 60}px) rotate(${rot + 1.2 * Math.sin(t * 1.3)}deg) scale(${0.75 + 0.25 * k})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h + 46, borderRadius: 10, background: "linear-gradient(180deg,#2a1a0c,#160d06)", boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 40px rgba(0,0,0,.65)" }} />
      <div style={{ position: "absolute", left: 10, top: 10, width: w - 20, height: h - 14, overflow: "hidden", borderRadius: 4 }}>
        <Img src={staticFile(`v62/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${1.04 + 0.05 * Math.min(1, k)})`, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        {children && <svg width={w - 20} height={h - 14} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{DEFS}{children}</svg>}
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: h + 2, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 28, color: INK }}>{caption}</div>
    </div>
  );
};

/* ---------- symbols ---------- */
const DEFS = (
  <defs>
    <linearGradient id="v62g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <linearGradient id="v62pee" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFF0A0" /><stop offset=".5" stopColor="#F2D24A" /><stop offset="1" stopColor="#C9A227" />
    </linearGradient>
    <linearGradient id="v62clay" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8E4A22" /><stop offset=".45" stopColor="#C8743A" /><stop offset="1" stopColor="#7A3C1A" />
    </linearGradient>
    <linearGradient id="v62glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="rgba(255,190,220,.75)" /><stop offset=".5" stopColor="rgba(255,150,200,.9)" /><stop offset="1" stopColor="rgba(220,110,170,.8)" />
    </linearGradient>
    <radialGradient id="v62stinkG">
      <stop offset="0" stopColor="rgba(196,214,86,.55)" /><stop offset=".55" stopColor="rgba(170,190,70,.28)" /><stop offset="1" stopColor="rgba(160,180,60,0)" />
    </radialGradient>
    <radialGradient id="v62pink">
      <stop offset="0" stopColor="rgba(255,176,214,.7)" /><stop offset=".55" stopColor="rgba(255,150,200,.35)" /><stop offset="1" stopColor="rgba(255,150,200,0)" />
    </radialGradient>
    <radialGradient id="v62powder">
      <stop offset="0" stopColor="rgba(255,255,255,.85)" /><stop offset=".6" stopColor="rgba(250,248,240,.4)" /><stop offset="1" stopColor="rgba(250,248,240,0)" />
    </radialGradient>
    <symbol id="v62wc" viewBox="-24 -24 48 48">
      <rect x={-22} y={-22} width={44} height={44} rx={9} fill="url(#v62g)" stroke="#6b3d10" strokeWidth={2} />
      <rect x={-6} y={-16} width={14} height={11} rx={2} fill="#2a1a10" />
      <path d="M-13,-4 L15,-4 Q15,8 3,10 L5,17 L-7,17 L-5,10 Q-13,7 -13,-4 Z" fill="#2a1a10" />
      <text x={-17} y={-9} fontFamily="Chakra Petch" fontWeight={600} fontSize={9} fill="#2a1a10">WC</text>
    </symbol>
    <symbol id="v62tub" viewBox="-30 -18 60 36">
      <path d="M-4,-8 Q-6,-15 0,-16 Q6,-15 4,-12" fill="none" stroke="#C9D1D9" strokeWidth={2} />
      <path d="M-26,-6 L26,-6 L22,8 Q20,12 14,12 L-14,12 Q-20,12 -22,8 Z" fill="#F5F0E6" stroke="#6b3d10" strokeWidth={1.8} strokeLinejoin="round" />
      <rect x={-28} y={-9} width={56} height={4.5} rx={2.2} fill="url(#v62g)" stroke="#6b3d10" strokeWidth={1.2} />
      <path d="M-16,12 L-19,17 M16,12 L19,17" stroke="url(#v62g)" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={-6} cy={-6} rx={10} ry={2} fill="rgba(140,200,230,.7)" />
    </symbol>
    <symbol id="v62amph" viewBox="-16 -30 32 56">
      <path d="M-6,-24 L6,-24 L5,-18 Q14,-12 13,2 Q12,16 0,24 Q-12,16 -13,2 Q-14,-12 -5,-18 Z" fill="url(#v62clay)" stroke="#3a1a08" strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M-5,-20 Q-14,-20 -11,-9 M5,-20 Q14,-20 11,-9" fill="none" stroke="#7A3C1A" strokeWidth={2.4} />
      <path d="M-12,-2 Q0,2 12,-2 M-11,6 Q0,10 11,6" stroke="#E8B070" strokeWidth={1.3} fill="none" />
      <ellipse cx={0} cy={-24} rx={6} ry={1.8} fill={PEE} />
      <path d="M4,-24 Q6,-19 5,-15" stroke={PEE} strokeWidth={2.2} strokeLinecap="round" fill="none" />
    </symbol>
    <symbol id="v62perf" viewBox="-18 -32 36 52">
      <path d="M8,-20 Q16,-22 15,-14" fill="none" stroke="#6b3d10" strokeWidth={1.4} />
      <circle cx={15} cy={-11} r={4.5} fill="#D0643F" stroke="#6b1d10" strokeWidth={1.2} />
      <rect x={-4} y={-28} width={8} height={9} rx={1.5} fill="url(#v62g)" stroke="#6b3d10" strokeWidth={1.2} />
      <path d="M-4,-20 L4,-20 L5,-16 L-5,-16 Z" fill="url(#v62g)" stroke="#6b3d10" strokeWidth={1} />
      <path d="M-14,-12 Q-14,-16 -10,-16 L10,-16 Q14,-16 14,-12 L14,12 Q14,18 8,18 L-8,18 Q-14,18 -14,12 Z" fill="url(#v62glass)" stroke="#8a3a60" strokeWidth={1.4} />
      <path d="M-10,-12 L-10,12" stroke="rgba(255,255,255,.55)" strokeWidth={2.4} strokeLinecap="round" />
      <rect x={-8} y={-2} width={16} height={9} rx={2} fill="#FBEBCB" stroke="#8a3a60" strokeWidth={0.8} />
    </symbol>
    <symbol id="v62wig" viewBox="-44 -40 88 82">
      {/* powdered wig, front view: bouffant top, rolled side curls, the face hole left empty */}
      <path d="M-30,-6 Q-34,-36 0,-38 Q34,-36 30,-6 L22,-6 Q20,-24 0,-25 Q-20,-24 -22,-6 Z" fill="#F4F1EA" stroke="#9A9284" strokeWidth={1.6} />
      {[-30, -18, -6, 6, 18, 30].map((x, i) => <circle key={`t${i}`} cx={x * 0.9} cy={-30 + Math.abs(x) * 0.25} r={7.5} fill="#FBF9F3" stroke="#B8B0A0" strokeWidth={1.1} />)}
      {[0, 1, 2, 3].map((r) => (
        <React.Fragment key={r}>
          <rect x={-40} y={-8 + r * 11} width={20} height={10} rx={5} fill="#F7F4EC" stroke="#A8A090" strokeWidth={1.1} />
          <rect x={20} y={-8 + r * 11} width={20} height={10} rx={5} fill="#F7F4EC" stroke="#A8A090" strokeWidth={1.1} />
          <path d={`M-36,${-3 + r * 11} q4,-3 8,0 M28,${-3 + r * 11} q4,-3 8,0`} stroke="#C8C0B0" strokeWidth={1} fill="none" />
        </React.Fragment>
      ))}
    </symbol>
    <symbol id="v62wighead" viewBox="-44 -40 88 92">
      <rect x={-5} y={30} width={10} height={16} fill="#8A5E34" stroke="#3a2010" strokeWidth={1.2} />
      <ellipse cx={0} cy={48} rx={18} ry={4} fill="#6A4424" stroke="#3a2010" strokeWidth={1.2} />
      <ellipse cx={0} cy={4} rx={19} ry={25} fill="#C8925A" stroke="#6a4424" strokeWidth={1.4} />
      <use href="#v62wig" x={-44} y={-40} width={88} height={82} />
    </symbol>
    <symbol id="v62mouse" viewBox="-22 -14 44 26">
      <path d="M14,4 Q22,8 20,-2" fill="none" stroke="#C88A8A" strokeWidth={1.6} strokeLinecap="round" />
      <ellipse cx={2} cy={2} rx={13} ry={8} fill="#9A938A" stroke="#4a443c" strokeWidth={1.2} />
      <circle cx={-10} cy={-2} r={7} fill="#A8A198" stroke="#4a443c" strokeWidth={1.2} />
      <circle cx={-8} cy={-9} r={4.5} fill="#E8B4B4" stroke="#4a443c" strokeWidth={1} />
      <circle cx={-13} cy={-3} r={1.4} fill="#111" />
      <circle cx={-17} cy={0} r={1.6} fill="#E08A8A" />
      <path d="M-16,1 L-22,-1 M-16,2 L-22,3" stroke="#4a443c" strokeWidth={0.6} />
    </symbol>
    <symbol id="v62coin" viewBox="-14 -7 28 14">
      <ellipse cx={0} cy={0} rx={13} ry={6} fill="url(#v62g)" stroke="#6b3d10" strokeWidth={1.2} />
      <ellipse cx={0} cy={-1} rx={8} ry={3} fill="none" stroke="#A8692A" strokeWidth={1} />
    </symbol>
    <symbol id="v62galley" viewBox="-40 -40 80 60">
      <path d="M-2,4 L-2,-36" stroke="#2a1a10" strokeWidth={2.2} />
      <path d="M-24,-32 Q-2,-26 20,-32 L20,-8 Q-2,-2 -24,-8 Z" fill="#F3E6C8" stroke="#8a6a3a" strokeWidth={1.2} />
      <path d="M-12,-24 L8,-24 L8,-14 L-12,-14 Z" fill="none" stroke="#D0643F" strokeWidth={2} />
      <path d="M-36,4 L34,4 L26,14 Q-2,18 -30,14 Z" fill="#5a3518" stroke="#1a0f06" strokeWidth={1.5} strokeLinejoin="round" />
      <path d="M34,4 Q40,-2 36,-8" fill="none" stroke="#5a3518" strokeWidth={3} />
      {[-24, -12, 0, 12].map((x) => <use key={x} href="#v62amph" x={x - 4} y={-10} width={9} height={15} />)}
      {[-26, -16, -6, 4, 14, 24].map((x) => <path key={`o${x}`} d={`M${x},12 L${x - 5},22`} stroke="#8a5a2a" strokeWidth={1.4} />)}
    </symbol>
    <symbol id="v62poo" viewBox="-22 -26 44 34">
      <ellipse cx={0} cy={2} rx={20} ry={6.5} fill="#6E4320" stroke="#3a2010" strokeWidth={1.4} />
      <ellipse cx={0} cy={-5} rx={15} ry={6} fill="#7E4E26" stroke="#3a2010" strokeWidth={1.4} />
      <ellipse cx={0} cy={-11.5} rx={10} ry={5} fill="#8B5A2E" stroke="#3a2010" strokeWidth={1.4} />
      <path d="M-4,-15 Q0,-26 6,-18 Q2,-17 -4,-15 Z" fill="#8B5A2E" stroke="#3a2010" strokeWidth={1.3} />
      <path d="M-11,-6 Q-6,-8 -2,-6 M-6,-12 Q-3,-14 0,-12" stroke="rgba(255,220,170,.5)" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </symbol>
    <symbol id="v62crown" viewBox="-16 -13 32 22">
      <path d="M-13,7 L-14,-8 L-6,-1 L0,-11 L6,-1 L14,-8 L13,7 Z" fill="url(#v62g)" stroke="#6b3d10" strokeWidth={1.4} strokeLinejoin="round" />
      <circle cx={0} cy={2} r={2.4} fill="#D0643F" /><circle cx={-8} cy={3} r={1.8} fill="#5E8AC8" /><circle cx={8} cy={3} r={1.8} fill="#5E8AC8" />
    </symbol>
  </defs>
);

const Medal: React.FC<{ x: number; y: number; size: number; k: number; t: number; label?: string; warn?: boolean; children: React.ReactNode }> = ({ x, y, size, k, t, label, warn, children }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: Math.min(1, k), transform: `scale(${0.6 + 0.4 * k})` }}>
    <svg viewBox="0 0 260 260" width={size} height={size} style={{ position: "absolute", inset: 0, transform: `rotate(${t * 9}deg)` }}>
      <circle cx={130} cy={130} r={126} fill="none" stroke="rgba(242,184,96,.5)" strokeWidth={1.5} strokeDasharray="3 9" />
    </svg>
    <div style={{
      position: "absolute", left: size * 0.054, top: size * 0.054, width: size * 0.892, height: size * 0.892, borderRadius: "50%", overflow: "hidden",
      background: "radial-gradient(circle at 36% 30%, #3d2611 0%, #1c1209 62%, #0e0805 100%)",
      boxShadow: "0 0 0 2.5px rgba(242,184,96,.9), 0 0 30px rgba(255,186,84,.3), 0 14px 30px rgba(0,0,0,.6), inset 0 0 34px rgba(0,0,0,.6)",
    }}>
      <svg viewBox="0 0 200 200" width={size * 0.892} height={size * 0.892} style={{ position: "absolute", inset: 0 }}>{DEFS}{children}</svg>
    </div>
    {label && (
      <div dir="rtl" style={{
        position: "absolute", left: "50%", top: size + 6, transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "4px 18px 8px", borderRadius: 16,
        background: warn ? "rgba(40,12,6,.92)" : "rgba(20,12,6,.9)", border: `1.5px solid ${warn ? "rgba(255,150,110,.85)" : "rgba(242,184,96,.7)"}`,
        fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: warn ? "#FFB79A" : INK,
      }}>{label}</div>
    )}
  </div>
);

/* ---------- medal drawings (200×200) ---------- */
/** a smug king in a huge powdered wig: crown, stink lines, flies */
const KingFace: React.FC<{ t: number; x?: number; y?: number; sc?: number; green?: number }> = ({ t, x = 100, y = 104, sc = 1, green = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    {/* wig lobes */}
    {[-1, 1].map((s) => [0, 1, 2, 3].map((r) => <circle key={`${s}${r}`} cx={s * (34 + r * 3)} cy={-10 + r * 18} r={17} fill="#3A2414" stroke="#1a0f06" strokeWidth={1.5} />))}
    {[-1, 1].map((s) => [0, 1, 2, 3].map((r) => <path key={`c${s}${r}`} d={`M${s * (26 + r * 3)},${-14 + r * 18} q${s * 8},-6 ${s * 16},0`} stroke="#6A4428" strokeWidth={2} fill="none" />))}
    <ellipse cx={0} cy={-34} rx={40} ry={22} fill="#3A2414" stroke="#1a0f06" strokeWidth={1.5} />
    <ellipse cx={0} cy={4} rx={27} ry={33} fill={mix([240, 199, 154], [190, 205, 120], green)} stroke="#8a5a2a" strokeWidth={2} />
    <path d="M-16,-4 Q-10,-8 -4,-4 M4,-4 Q10,-8 16,-4" stroke="#3a2210" strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <path d="M-15,-12 L-5,-14 M5,-14 L15,-12" stroke="#3a2210" strokeWidth={2.2} strokeLinecap="round" />
    <path d="M0,-2 Q4,8 -2,10" stroke="#8a5a2a" strokeWidth={2} fill="none" />
    <path d="M-10,16 Q0,13 10,16 M-12,14 Q-14,10 -18,11 M12,14 Q14,10 18,11" stroke="#3a2210" strokeWidth={2} fill="none" strokeLinecap="round" />
    <path d="M-8,22 Q0,27 8,22" stroke="#7a2a1a" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    <circle cx={-15} cy={10} r={4.5} fill="rgba(230,120,80,.35)" /><circle cx={15} cy={10} r={4.5} fill="rgba(230,120,80,.35)" />
    <g transform={`translate(0 -58) rotate(${4 * Math.sin(t * 2)})`}><use href="#v62crown" x={-26} y={-18} width={52} height={36} /></g>
  </g>
);
const StinkKing: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Stink x={52} y={78} t={t} sc={0.9} />
    <Stink x={150} y={82} t={t} sc={0.9} seed={0.5} />
    <g transform={`rotate(${3 * Math.sin(t * 1.6)} 100 150)`}><KingFace t={t} y={112} sc={1.05} /></g>
    {swarm("kf", 100, 92, 4, 70, t, 2, 1.3)}
  </g>
);
/** a water drop that turns green and ill on «مریضی» */
const WaterDrop: React.FC<{ t: number; sick: number }> = ({ t, sick }) => {
  const c = mix([110, 190, 235], [150, 200, 90], sick);
  const sh = sick * 3 * Math.sin(t * 22);
  return (
    <g transform={`translate(${sh} 0)`}>
      {sick > 0.05 && Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + t * 1.4;
        const x = 100 + 72 * Math.cos(a), y = 108 + 64 * Math.sin(a);
        return (
          <g key={i} opacity={sick} transform={`translate(${x} ${y}) rotate(${t * 90 + i * 40})`}>
            <circle r={8} fill="#8DB848" stroke="#3E5A1E" strokeWidth={1.5} />
            {[0, 1, 2, 3, 4, 5].map((j) => <path key={j} d={`M0,0 L${12 * Math.cos(j)},${12 * Math.sin(j)}`} stroke="#3E5A1E" strokeWidth={1.5} />)}
            <circle cx={-2.5} cy={-1.5} r={1.4} fill="#111" /><circle cx={2.5} cy={-1.5} r={1.4} fill="#111" />
          </g>
        );
      })}
      <path d="M100,40 C112,62 138,88 138,118 C138,142 120,160 100,160 C80,160 62,142 62,118 C62,88 88,62 100,40 Z" fill={c} stroke="rgba(20,40,60,.7)" strokeWidth={3} />
      <path d="M80,100 Q78,118 86,132" stroke="rgba(255,255,255,.6)" strokeWidth={6} fill="none" strokeLinecap="round" />
      {sick < 0.5 ? (
        <>
          <circle cx={88} cy={112} r={5} fill="#13202a" /><circle cx={112} cy={112} r={5} fill="#13202a" />
          <path d="M88,130 Q100,140 112,130" stroke="#13202a" strokeWidth={3.5} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M82,106 L94,116 M94,106 L82,116 M106,106 L118,116 M118,106 L106,116" stroke="#13202a" strokeWidth={3.5} strokeLinecap="round" />
          <path d="M86,138 Q93,130 100,138 Q107,146 114,138" stroke="#13202a" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <g transform="rotate(-25 112 138)"><rect x={110} y={134} width={40} height={7} rx={3.5} fill="#F5F0E6" stroke="#6b3d10" strokeWidth={1.4} /><circle cx={150} cy={137.5} r={5} fill="#E0482E" /></g>
        </>
      )}
    </g>
  );
};
/** a cartoon dead dog on its back: legs up, X eyes, flies */
const DeadDog: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Stink x={100} y={92} t={t} sc={1.0} />
    <g transform={`translate(0 ${2 * Math.sin(t * 3)})`}>
      {[64, 84, 116, 136].map((x, i) => <path key={i} d={`M${x},128 L${x + (i % 2 ? 4 : -4)},${96 + 3 * Math.sin(t * 2 + i)}`} stroke="#A87A4A" strokeWidth={9} strokeLinecap="round" />)}
      <path d="M150,132 Q170,124 172,110" stroke="#A87A4A" strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={100} cy={138} rx={56} ry={22} fill="#C4935E" stroke="#5a3a1c" strokeWidth={2.5} />
      <ellipse cx={100} cy={146} rx={34} ry={10} fill="#E3C49A" />
      <g transform="rotate(-12 46 140)">
        <ellipse cx={42} cy={140} rx={22} ry={18} fill="#C4935E" stroke="#5a3a1c" strokeWidth={2.5} />
        <path d="M30,126 Q22,108 34,112 L40,126 Z" fill="#8A5E34" stroke="#5a3a1c" strokeWidth={2} />
        <path d="M30,134 L38,142 M38,134 L30,142" stroke="#2a1a10" strokeWidth={2.6} strokeLinecap="round" />
        <ellipse cx={22} cy={146} rx={6} ry={4.5} fill="#2a1a10" />
        <path d="M36,152 Q38,164 32,166 Q28,160 32,152 Z" fill="#E07A8A" stroke="#8a3a40" strokeWidth={1.2} />
      </g>
    </g>
    {swarm("df", 100, 100, 4, 60, t, 5, 1.3)}
  </g>
);
const PriceTag: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <g>
    {Array.from({ length: 6 }, (_, i) => {
      const u = ramp(t, at + i * 0.09, at + 0.35 + i * 0.09, Easing.bounce);
      return u > 0 ? <use key={i} href="#v62coin" x={44 + (i % 2) * 6} y={150 - i * 10 - (1 - u) * 80} width={56} height={28} /> : null;
    })}
    <g transform={`rotate(${-10 + 6 * Math.sin(t * 2.5)} 136 52)`}>
      <line x1={136} y1={20} x2={136} y2={52} stroke="#E8DCC0" strokeWidth={2} />
      <path d="M110,60 L136,46 L162,60 L162,150 L110,150 Z" fill="url(#v62g)" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={136} cy={62} r={5} fill="#1c1209" />
      <text x={136} y={112} textAnchor="middle" fontFamily="Chakra Petch" fontWeight={600} fontSize={34} fill="#1a0f06">$$$</text>
    </g>
  </g>
);
const Flask: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <g>
    {Array.from({ length: 6 }, (_, i) => { const u = (t * 0.9 + i / 6) % 1; return <circle key={i} cx={100 + 16 * Math.sin(i * 2.3 + t)} cy={120 - u * 90} r={4 + u * 6} fill="rgba(255,240,160,.7)" opacity={(1 - u) * ramp(t, at - 0.1, at + 0.3)} />; })}
    <path d="M86,40 L114,40 L114,74 L148,148 Q150,160 138,160 L62,160 Q50,160 52,148 L86,74 Z" fill="rgba(200,230,240,.18)" stroke="url(#v62g)" strokeWidth={4} strokeLinejoin="round" />
    <path d="M70,112 L130,112 L146,148 Q148,156 138,156 L62,156 Q52,156 54,148 Z" fill="url(#v62pee)" opacity={0.92} />
    <rect x={70} y={120} width={60} height={26} rx={4} fill="#FBEBCB" stroke="#6b3d10" strokeWidth={1.4} />
    <text x={100} y={141} textAnchor="middle" fontFamily="Chakra Petch" fontWeight={600} fontSize={20} fill="#1a0f06">NH<tspan fontSize={13} dy={4}>3</tspan></text>
  </g>
);
const ShinyTooth: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const k = ramp(t, at - 0.05, at + 0.3, BACK);
  return (
    <g transform={`translate(100 108) scale(${0.85 + 0.15 * k}) translate(-100 -108)`}>
      <path d="M62,60 Q80,46 100,58 Q120,46 138,60 Q150,78 140,104 Q134,124 128,150 Q124,162 116,150 L106,118 Q100,110 94,118 L84,150 Q76,162 72,150 Q66,124 60,104 Q50,78 62,60 Z" fill="#FFFFFF" stroke="#8a9aa8" strokeWidth={3} />
      <path d="M74,66 Q70,80 74,94" stroke="#D8E4EE" strokeWidth={6} fill="none" strokeLinecap="round" />
      {[[150, 52, 14], [52, 64, 10], [140, 128, 9], [100, 34, 8]].map(([x, y, r], i) => <Sparkle key={i} x={x} y={y} r={r * (0.6 + 0.4 * Math.sin(t * 7 + i * 2))} a={k} />)}
    </g>
  );
};
/** a glass of yellow liquid, bubbling («قرقره») */
const Gargle: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const g = ramp(t, at - 0.1, at + 0.2);
  return (
    <g transform={`rotate(${g * 4 * Math.sin(t * 26)} 100 160)`}>
      {Array.from({ length: 10 }, (_, i) => { const u = (t * (0.8 + g * 1.4) + i / 10) % 1; return <circle key={i} cx={100 + 22 * Math.sin(i * 2.1 + t * 2)} cy={130 - u * (60 + 40 * g)} r={3 + u * 5} fill="none" stroke="rgba(255,240,170,.9)" strokeWidth={2} opacity={(1 - u) * (0.4 + 0.6 * g)} />; })}
      <path d="M64,62 L136,62 L126,164 Q125,172 116,172 L84,172 Q75,172 74,164 Z" fill="rgba(200,230,240,.16)" stroke="url(#v62g)" strokeWidth={4} strokeLinejoin="round" />
      <path d={`M69,${100 + 3 * Math.sin(t * 9) * g} Q100,${94 + 6 * Math.sin(t * 13) * g} 131,${100 - 3 * Math.sin(t * 9) * g} L126,164 Q125,170 116,170 L84,170 Q75,170 74,164 Z`} fill="url(#v62pee)" opacity={0.92} />
      <path d="M78,72 L84,160" stroke="rgba(255,255,255,.45)" strokeWidth={5} strokeLinecap="round" />
      {swarm("gf", 100, 54, 2, 40, t, 8, 1.2)}
    </g>
  );
};

/* ---------- hook ---------- */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.3, S(1) + 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, -0.3, 0.12, BACK), k2 = ramp(t, -0.2, 0.22, BACK), k3 = ramp(t, Wd(0, "باورت") - 0.25, Wd(0, "باورت") + 0.15, BACK);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 214, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 96, lineHeight: 1.16, transform: `scale(${0.8 + 0.2 * k1})`, ...goldText }}>کثیف‌ترین عادت‌های</div>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 132, lineHeight: 1.1, transform: `scale(${0.8 + 0.2 * k2}) rotate(${-2 * Math.min(1, k2)}deg)`, ...goldText }}>اروپایی‌ها</div>
      <div style={{ display: "inline-block", marginTop: 8, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 50, padding: "0 30px 8px", borderRadius: 18, opacity: Math.min(1, k3 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k3)})` }}>که باورت نمیشه!</div>
    </div>
  );
};

/* ---------- card ---------- */
const Row: React.FC<{ t: number; at: number; label: string; children: React.ReactNode }> = ({ t, at, label, children }) => {
  const k = ramp(t, at - 0.05, at + 0.35, BACK);
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 14, fontFamily: FA_UI, lineHeight: 1.32, opacity: Math.min(1, k), transform: `translateX(${(1 - Math.min(1, k)) * 26}px)` }}>
      <span style={{ fontWeight: 700, fontSize: 30, color: GOLD, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ fontWeight: 900, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{children}</span>
    </div>
  );
};
const Card: React.FC<{ d: CardD; t: number }> = ({ d, t }) => {
  const a0 = d.from - 0.3, a1 = d.to - 0.3;
  const kin = ramp(t, a0, a0 + 0.45, BACK), kout = ramp(t, a1 - 0.25, a1, IO);
  const a = Math.min(1, kin) * (1 - kout);
  if (a <= 0.005) return null;
  const sweep = ramp(t, a0 + 0.1, a0 + 0.9, LIN);
  const nk = ramp(t, d.nameAt - 0.08, d.nameAt + 0.35, LIN);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 50, right: 50, top: 232, height: 412, borderRadius: 30, overflow: "hidden",
      opacity: a, transform: `translateY(${(1 - Math.min(1, kin)) * -50 - kout * 40}px) scale(${0.94 + 0.06 * Math.min(1, kin)})`,
      background: "linear-gradient(180deg, rgba(36,22,10,.95), rgba(14,8,5,.93))",
      border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 20px 50px rgba(0,0,0,.55), 0 0 40px rgba(255,186,84,.12)",
      display: "flex", alignItems: "center", padding: "0 34px 0 40px", gap: 28,
    }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sweep * 140 - 30}%, rgba(255,226,160,.13) ${sweep * 140 - 15}%, transparent ${sweep * 140}%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 18, right: 18, top: 16, bottom: 16, borderRadius: 22, border: "1px solid rgba(242,184,96,.16)", pointerEvents: "none" }} />
      <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
        <div style={{ display: "inline-block", ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 30, padding: "2px 22px 6px", borderRadius: 999 }}>{d.pill}</div>
        <div style={{ height: d.fs * 1.14, position: "relative", marginTop: 2 }}>
          {nk > 0 ? (
            <div style={{ clipPath: `inset(-20% -2% -20% ${(1 - nk) * 100}%)`, fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, whiteSpace: "nowrap", ...goldText }}>{d.name}</div>
          ) : (
            <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, color: "rgba(242,184,96,.3)", letterSpacing: 6 }}>؟؟؟</div>
          )}
        </div>
        <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, lineHeight: 1.3, color: "rgba(251,235,203,.85)", opacity: nk, whiteSpace: "nowrap" }}>{d.sub}</div>
        <div style={{ marginTop: 6 }}>{d.rows.map((r) => <Row key={r.label} t={t} at={r.at} label={r.label}>{r.val(t)}</Row>)}</div>
      </div>
      <Portrait slides={[{ img: d.img, pos: d.pos, zoom: d.zoom, at: d.nameAt }, ...(d.more ?? [])]} t={t} />
    </div>
  );
};
/** the arched picture: «؟» until the name, then flips to each slide in turn */
const Portrait: React.FC<{ slides: Slide[]; t: number }> = ({ slides, t }) => {
  const cur = slides.filter((s) => t >= s.at).length - 1;
  const sx = Math.max(0.02, Math.min(...slides.map((s) => Math.abs(Math.cos(ramp(t, s.at - 0.2, s.at + 0.2, IO) * Math.PI)))));
  const fl = cur >= 0 ? 1 : ramp(t, slides[0].at - 0.2, slides[0].at + 0.2, IO);
  const sl = slides[Math.max(0, cur)];
  const src = sl.img, pos = sl.pos, zoom = sl.zoom ?? 1, at = sl.at;
  return (
    <div style={{ width: 238, height: 322, position: "relative", flex: "none", transform: `scaleX(${sx}) rotate(${0.8 * Math.sin(t * 1.3)}deg)` }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: "119px 119px 16px 16px", overflow: "hidden", background: "radial-gradient(circle at 50% 35%, #3d2611 0%, #1c1209 70%)",
        boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 34px rgba(0,0,0,.6)",
      }}>
        {fl >= 0.5 ? (
          <Img src={staticFile(`v62/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1 + 0.04 * ramp(t, at, at + 4, LIN))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 190, color: "rgba(242,184,96,.55)", paddingBottom: 30 }}>؟</div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.45) 100%)" }} />
      </div>
    </div>
  );
};

/* ---------- panels ---------- */
const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number; tone?: "brick"; bg?: string }> = ({ a, children, top = 690, height = 540, tone, bg }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`,
    background: bg ?? (tone === "brick" ? "linear-gradient(180deg, rgba(48,16,8,.96), rgba(18,8,5,.96))" : "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))"),
    border: `1.5px solid ${tone === "brick" ? "rgba(255,150,110,.7)" : "rgba(242,184,96,.55)"}`,
    boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
  }}>{children}</div>
);
const HudChip: React.FC<{ x: number; y: number; k: number; warn?: boolean; children: React.ReactNode }> = ({ x, y, k, warn, children }) =>
  k <= 0.01 ? null : (
    <div dir="rtl" style={{
      position: "absolute", right: x, top: y, padding: "2px 16px 6px", borderRadius: 14, opacity: Math.min(1, k), transform: `scale(${0.7 + 0.3 * Math.min(1.1, k)})`, transformOrigin: "100% 50%",
      background: warn ? "rgba(40,12,6,.92)" : "rgba(20,12,6,.88)", border: `1.5px solid ${warn ? "rgba(255,150,110,.85)" : "rgba(242,184,96,.7)"}`,
      fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: warn ? "#FFB79A" : INK, whiteSpace: "nowrap",
    }}>{children}</div>
  );

/** a noble in a long wig and a coat (panel space, feet at (x, y)) */
const Noble: React.FC<{ x: number; y: number; sc?: number; flip?: boolean; pose?: "stand" | "squat" | "back"; coat?: string; t: number; seed?: number }> = ({ x, y, sc = 1, flip, pose = "stand", coat = "#7A2E2A", t, seed = 0 }) => {
  const sq = pose === "squat";
  const bob = sq ? 0 : 1.5 * Math.sin(t * 6 + seed);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${(flip ? -1 : 1) * sc} ${sc})`}>
      {/* legs */}
      {sq ? (
        <>
          <path d="M-12,-30 L-20,-14 L-12,0 M10,-30 L18,-14 L10,0" stroke="#F5F0E6" strokeWidth={9} strokeLinecap="round" fill="none" />
          <path d="M-16,0 L-6,0 M6,0 L16,0" stroke="#2a1a10" strokeWidth={6} strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M-8,-46 L-10,-4 M8,-46 L10,-4" stroke="#F5F0E6" strokeWidth={9} strokeLinecap="round" />
          <path d="M-16,-1 L-4,-1 M4,-1 L16,-1" stroke="#2a1a10" strokeWidth={6} strokeLinecap="round" />
          <rect x={-14} y={-6} width={6} height={4} fill="#D0643F" /><rect x={8} y={-6} width={6} height={4} fill="#D0643F" />
        </>
      )}
      {/* coat */}
      <path d={sq ? "M-24,-30 Q-26,-70 0,-74 Q26,-70 24,-30 Q0,-22 -24,-30 Z" : "M-24,-44 Q-26,-96 0,-100 Q26,-96 24,-44 Q0,-36 -24,-44 Z"} fill={coat} stroke="#1a0f06" strokeWidth={2} />
      <path d={sq ? "M0,-72 L0,-30" : "M0,-98 L0,-44"} stroke="url(#v62g)" strokeWidth={3} />
      {/* head + wig */}
      <g transform={`translate(0 ${sq ? -84 : -110})`}>
        {pose === "back" ? (
          <>
            {[-1, 1].map((s) => [0, 1, 2].map((r) => <circle key={`${s}${r}`} cx={s * 12} cy={-2 + r * 12} r={10} fill="#5A3A1E" stroke="#1a0f06" strokeWidth={1.2} />))}
            <ellipse cx={0} cy={-8} rx={20} ry={16} fill="#5A3A1E" stroke="#1a0f06" strokeWidth={1.2} />
          </>
        ) : (
          <>
            {[-1, 1].map((s) => [0, 1, 2].map((r) => <circle key={`${s}${r}`} cx={s * 17} cy={-2 + r * 12} r={9} fill="#5A3A1E" stroke="#1a0f06" strokeWidth={1.2} />))}
            <ellipse cx={0} cy={-14} rx={20} ry={11} fill="#5A3A1E" stroke="#1a0f06" strokeWidth={1.2} />
            <ellipse cx={0} cy={0} rx={13} ry={15} fill="#EFC394" stroke="#8a5a2a" strokeWidth={1.5} />
            <circle cx={5} cy={-2} r={1.8} fill="#2a1a10" />
            <path d="M3,7 Q7,9 10,6" stroke="#7a2a1a" strokeWidth={1.6} fill="none" />
          </>
        )}
      </g>
    </g>
  );
};
/** the servant with a clothes-peg on his nose, a broom and a dustpan */
const Servant: React.FC<{ x: number; y: number; t: number; walk: number; sweep: number; load: number }> = ({ x, y, t, walk, sweep, load }) => {
  const step = walk * Math.sin(t * 12);
  return (
    <g transform={`translate(${x} ${y + Math.abs(step) * -3})`}>
      <path d={`M-8,-46 L${-10 + step * 6},-4 M8,-46 L${10 - step * 6},-4`} stroke="#F5F0E6" strokeWidth={9} strokeLinecap="round" />
      <path d={`M${-16 + step * 6},-1 L${-4 + step * 6},-1 M${4 - step * 6},-1 L${16 - step * 6},-1`} stroke="#2a1a10" strokeWidth={6} strokeLinecap="round" />
      <path d="M-22,-44 Q-24,-92 0,-96 Q24,-92 22,-44 Q0,-38 -22,-44 Z" fill="#2E4A7A" stroke="#1a0f06" strokeWidth={2} />
      <path d="M-22,-60 L22,-60" stroke="url(#v62g)" strokeWidth={3} />
      {/* broom: sweeping strokes */}
      <g transform={`rotate(${-28 + 18 * sweep * Math.sin(t * 14)} 14 -70)`}>
        <line x1={14} y1={-70} x2={-36} y2={-4} stroke="#8A5E34" strokeWidth={4} strokeLinecap="round" />
        <path d="M-30,-12 L-50,2 L-40,8 L-24,-6 Z" fill="#D9B46A" stroke="#7a5a2a" strokeWidth={1.4} />
      </g>
      {/* dustpan with what it has picked up */}
      <g transform="translate(-30 -10)">
        <line x1={6} y1={-40} x2={2} y2={-8} stroke="#5a5048" strokeWidth={3.5} strokeLinecap="round" />
        <path d="M-26,-8 L10,-8 L14,4 L-30,4 Z" fill="#8E99A4" stroke="#3a3430" strokeWidth={1.6} strokeLinejoin="round" />
        {load > 0.01 && <use href="#v62poo" x={-24} y={-26 - 6 * load} width={30 * (0.6 + 0.4 * load)} height={24 * (0.6 + 0.4 * load)} />}
      </g>
      <g transform="translate(0 -110)">
        <ellipse cx={0} cy={-6} rx={15} ry={9} fill="#F4F1EA" stroke="#9A9284" strokeWidth={1.2} />
        <ellipse cx={0} cy={2} rx={13} ry={15} fill="#EFC394" stroke="#8a5a2a" strokeWidth={1.5} />
        <path d="M-7,-1 L-3,1 M3,1 L7,-1" stroke="#2a1a10" strokeWidth={2} strokeLinecap="round" />
        <path d="M-4,11 Q0,8 4,11" stroke="#7a2a1a" strokeWidth={1.6} fill="none" />
        {/* clothes-peg on the nose */}
        <rect x={-3} y={2} width={6} height={10} rx={1.5} fill="#C9A46A" stroke="#5a3a14" strokeWidth={1} transform="rotate(-10 0 6)" />
      </g>
    </g>
  );
};

/** Versailles: the facade (L3), the corridor with nobles (L4), the servant with the dustpan (L5) */
const PalacePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[0].a, PANELS[0].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const inside = ramp(t, S(4) - 0.25, S(4) + 0.15, IO);
  const ext = 1 - inside;
  const grand = ramp(t, T_GRAND - 0.1, T_GRAND + 0.4, BACK);
  const lux = ramp(t, T_LUX - 0.1, T_LUX + 0.3);
  const scan = ramp(t, T_ONE - 0.1, T_NONE + 0.1, IO);
  const none = ramp(t, T_NONE - 0.05, T_NONE + 0.3, BACK);
  // corridor spots, right → left (RTL): corner of the corridor, under the stairs, behind the curtain
  const SPOTS = [
    { x: 815, at: T_CORNER, label: "گوشه‌ی راهرو" },
    { x: 560, at: T_STAIRS, label: "زیر پله" },
    { x: 160, at: T_CURTAIN, label: "پشت پرده" },
  ];
  const FLOOR = 470;
  const leave = ramp(t, T_DID + 0.55, T_DID + 1.3, IO);
  // servant walks right → left, stopping at each pile
  const stops = [T_PAN + 0.05, T_PEE5 + 0.05, T_COURT + 0.05];
  const sx = (() => {
    const pts = [[S(5) - 0.15, 1040], [stops[0], SPOTS[0].x + 62], [stops[1], SPOTS[1].x + 62], [stops[2], SPOTS[2].x + 62], [T_COLLECT + 0.6, SPOTS[2].x + 40]];
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const u = IO(cl((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]))); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u; }
    return pts[pts.length - 1][1];
  })();
  const walking = t > S(5) - 0.15 && t < T_COLLECT + 0.6 ? 1 : 0;
  const picked = (i: number) => ramp(t, stops[i] + 0.15, stops[i] + 0.45, Easing.in(Easing.quad));
  const load = cl(picked(0) + picked(1) + picked(2), 0, 3) / 3;
  const servA = ramp(t, S(5) - 0.2, S(5) + 0.1);
  const crownK = ramp(t, T_KING5 - 0.05, T_KING5 + 0.3, BACK);
  const nPicked = [0, 1, 2].filter((i) => picked(i) > 0.5).length;
  return (
    <Panel a={a} bg={inside > 0.5 ? "linear-gradient(180deg, #3A2614 0%, #24160A 70%, #1A0F06 100%)" : "linear-gradient(180deg, #F2C98A 0%, #E8A868 45%, #8EA868 72%, #5E7A44 100%)"}>
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {ext > 0.01 && (
          <g opacity={ext}>
            {/* the palace facade */}
            <rect x={0} y={420} width={960} height={120} fill="#6E8A4A" />
            <path d="M0,452 L960,452" stroke="rgba(255,240,200,.35)" strokeWidth={2} />
            {[...Array(9)].map((_, i) => <ellipse key={i} cx={60 + i * 105} cy={436} rx={30} ry={10} fill="#4E6A34" />)}
            <rect x={70} y={250} width={820} height={180} fill="#EBD6AE" stroke="#6b3d10" strokeWidth={2} />
            <path d="M60,250 L900,250 L880,222 L80,222 Z" fill="#4A4E5A" stroke="#22242a" strokeWidth={2} />
            <rect x={360} y={190} width={240} height={240} fill="#F2E0BA" stroke="#6b3d10" strokeWidth={2} />
            <path d="M340,192 L620,192 L480,120 Z" fill="#F2E0BA" stroke="#6b3d10" strokeWidth={2} />
            <path d="M380,184 L580,184 L480,134 Z" fill="none" stroke="url(#v62g)" strokeWidth={3} />
            <circle cx={480} cy={164} r={10} fill="url(#v62g)" />
            {[0, 1, 2].map((r) => [...Array(16)].map((_, c) => {
              const x = 92 + c * 50, y = 268 + r * 54;
              const lit = lux > 0 ? 0.6 + 0.4 * Math.sin(t * 3 + c + r) : 0.4;
              const found = scan > 0 && Math.abs((1 - scan) * 960 - x) < 70;
              return <rect key={`${r}-${c}`} x={x} y={y} width={26} height={38} rx={12} fill={found ? "#FFF3C0" : `rgba(255,214,140,${lit})`} stroke="url(#v62g)" strokeWidth={2} />;
            }))}
            <rect x={455} y={360} width={50} height={70} rx={24} fill="#5a3518" stroke="url(#v62g)" strokeWidth={3} />
            {/* «فاخر» «عظمت»: gold gleams and a crown on the roof */}
            {[[150, 230, 14], [800, 236, 12], [480, 100, 18], [300, 300, 10], [660, 310, 11], [420, 210, 9]].map(([x, y, r], i) => <Sparkle key={i} x={x} y={y} r={r * (0.6 + 0.4 * Math.sin(t * 6 + i * 1.7))} a={lux * ext} />)}
            {grand > 0.01 && <use href="#v62crown" x={480 - 46 * grand} y={64 - 30 * grand} width={92 * grand} height={64 * grand} />}
            {/* the toilet search: a magnifier sweeps the windows */}
            {scan > 0 && scan < 1 && (
              <g transform={`translate(${(1 - scan) * 960} ${300 + 30 * Math.sin(scan * 12)})`}>
                <circle r={46} fill="rgba(255,250,230,.25)" stroke="url(#v62g)" strokeWidth={8} />
                <line x1={32} y1={32} x2={70} y2={70} stroke="url(#v62g)" strokeWidth={12} strokeLinecap="round" />
              </g>
            )}
            {none > 0.01 && (
              <g transform={`translate(480 300) scale(${none})`}>
                <circle r={96} fill="rgba(20,12,6,.75)" />
                <use href="#v62wc" x={-70} y={-70} width={140} height={140} />
                <Cross x={0} y={0} r={74} k={ramp(t, T_NONE + 0.1, T_NONE + 0.35, BACK)} />
              </g>
            )}
          </g>
        )}
        {inside > 0.01 && (
          <g opacity={inside}>
            {/* the hall: panelled wall with mirrors, a chandelier, the floor */}
            {[...Array(6)].map((_, i) => (
              <g key={i}>
                <rect x={20 + i * 160} y={80} width={120} height={300} rx={60} fill="rgba(160,190,200,.16)" stroke="url(#v62g)" strokeWidth={4} />
                <path d={`M${40 + i * 160},140 L${70 + i * 160},120`} stroke="rgba(255,255,255,.25)" strokeWidth={6} strokeLinecap="round" />
              </g>
            ))}
            <rect x={0} y={FLOOR} width={960} height={70} fill="#5A3A1E" />
            {[...Array(12)].map((_, i) => <path key={i} d={`M${i * 90},${FLOOR} L${i * 90 + 45},540 M${i * 90 + 90},${FLOOR} L${i * 90 + 45},540`} stroke="rgba(242,184,96,.25)" strokeWidth={2} />)}
            <path d={`M0,${FLOOR} L960,${FLOOR}`} stroke="url(#v62g)" strokeWidth={3} />
            {/* corridor corner (right) */}
            <path d={`M900,40 L900,${FLOOR} M900,${FLOOR} L960,${FLOOR + 30}`} stroke="#1a0f06" strokeWidth={6} />
            <rect x={900} y={40} width={60} height={FLOOR - 40} fill="rgba(0,0,0,.35)" />
            {/* the staircase (middle) */}
            <path d={`M380,${FLOOR} L380,${FLOOR - 20} ${[...Array(9)].map((_, i) => `L${400 + i * 26},${FLOOR - 20 - i * 30} L${400 + i * 26},${FLOOR - 50 - i * 30}`).join(" ")} L640,${FLOOR - 290} L660,${FLOOR - 290} L660,${FLOOR - 270} L420,${FLOOR} Z`} fill="#7A4E2A" stroke="#1a0f06" strokeWidth={2.5} strokeLinejoin="round" />
            <path d={`M420,${FLOOR} L640,${FLOOR - 250} L640,${FLOOR} Z`} fill="rgba(10,5,2,.55)" />
            <path d={`M392,${FLOOR - 70} L652,${FLOOR - 350}`} stroke="url(#v62g)" strokeWidth={5} strokeLinecap="round" />
            {/* the velvet curtain (left) */}
            {(() => {
              const bulge = ramp(t, T_CURTAIN - 0.05, T_CURTAIN + 0.3, BACK) * (1 - leave) * (1 + 0.25 * Math.sin(t * 9));
              return (
                <g>
                  <rect x={60} y={50} width={220} height={18} rx={6} fill="url(#v62g)" />
                  <path d={`M70,68 Q${70 + 20 * bulge},${260} 80,${FLOOR} L${150},${FLOOR} Q${165 + 70 * bulge},${300} 160,68 Z`} fill="#8E2A24" stroke="#4a1210" strokeWidth={2} />
                  <path d={`M160,68 Q${150 + 60 * bulge},${300} 140,${FLOOR} L270,${FLOOR} Q250,260 270,68 Z`} fill="#A3322A" stroke="#4a1210" strokeWidth={2} />
                  {[100, 130, 200, 235].map((x, i) => <path key={i} d={`M${x},80 Q${x + 8 + 30 * bulge * (i < 2 ? 1 : 0.6)},280 ${x},${FLOOR - 10}`} stroke="rgba(0,0,0,.25)" strokeWidth={4} fill="none" />)}
                  <circle cx={270} cy={260} r={9} fill="url(#v62g)" />
                </g>
              );
            })()}
            {/* nobles at their spots, then the piles */}
            {SPOTS.map((sp, i) => {
              const k = ramp(t, sp.at - 0.35, sp.at + 0.1, OUT);
              const out = leave;
              const pile = ramp(t, T_DID + 0.1 + i * 0.12, T_DID + 0.4 + i * 0.12, BACK) * (1 - picked(i));
              const lbl = ramp(t, sp.at - 0.05, sp.at + 0.3, BACK) * (1 - ramp(t, T_DID - 0.2, T_DID + 0.1));
              const exitX = (i === 0 ? 1 : -1) * 500 * out;
              return (
                <g key={i}>
                  {k > 0.01 && i === 0 && <g opacity={1 - out}><Noble x={sp.x + 20 + (1 - k) * 200 + exitX} y={FLOOR} pose="back" t={t} seed={i} coat="#6A2A5A" sc={1.5} /></g>}
                  {k > 0.01 && i === 1 && <g opacity={1 - out}><Noble x={sp.x + 20 - (1 - k) * 300 + exitX} y={FLOOR} pose={k > 0.95 && out < 0.05 ? "squat" : "stand"} t={t} seed={i} coat="#2E5A4A" sc={1.4} /></g>}
                  {k > 0.01 && i === 2 && (
                    <g opacity={1 - out}>
                      {/* only the heels show under the bulging curtain */}
                      <path d={`M${sp.x - 6 + exitX},${FLOOR - 2} L${sp.x + 6 + exitX},${FLOOR - 2} M${sp.x + 18 + exitX},${FLOOR - 2} L${sp.x + 30 + exitX},${FLOOR - 2}`} stroke="#2a1a10" strokeWidth={6} strokeLinecap="round" />
                      <rect x={sp.x - 4 + exitX} y={FLOOR - 8} width={6} height={5} fill="#D0643F" /><rect x={sp.x + 20 + exitX} y={FLOOR - 8} width={6} height={5} fill="#D0643F" />
                    </g>
                  )}
                  {lbl > 0.01 && (
                    <g opacity={Math.min(1, lbl)} transform={`translate(${sp.x} ${FLOOR - 250 - (i === 1 ? 40 : 0)}) scale(${0.7 + 0.3 * Math.min(1.1, lbl)})`}>
                      <rect x={-92} y={-28} width={184} height={50} rx={14} fill="rgba(20,12,6,.9)" stroke="rgba(242,184,96,.8)" strokeWidth={1.5} />
                      <text x={0} y={8} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK}>{sp.label}</text>
                    </g>
                  )}
                  {pile > 0.01 && (
                    <g>
                      <use href="#v62poo" x={sp.x - 30 * pile} y={FLOOR - 44 * pile} width={60 * pile} height={46 * pile} />
                      {i === 2 && <use href="#v62crown" x={sp.x - 16 * crownK} y={FLOOR - 44 * pile - 22 * crownK} width={32 * crownK} height={22 * crownK} />}
                      <ellipse cx={sp.x + 44} cy={FLOOR - 3} rx={26 * pile} ry={5 * pile} fill="rgba(242,210,74,.75)" />
                      <Stink x={sp.x} y={FLOOR - 50} t={t} sc={0.8} a={Math.min(1, pile)} seed={i} />
                      {swarm(`pp${i}`, sp.x, FLOOR - 60, 2, 34, t, i * 4, 1.1, Math.min(1, pile))}
                    </g>
                  )}
                </g>
              );
            })}
            {servA > 0.01 && <g opacity={servA} transform={`translate(${sx} ${FLOOR}) scale(1.5) translate(${-sx} ${-FLOOR})`}><Servant x={sx} y={FLOOR} t={t} walk={walking} sweep={walking ? 0.4 : 1} load={load} /></g>}
          </g>
        )}
      </svg>
      {/* HUD: rooms and toilets (outside), the pile counter (inside) */}
      {ext > 0.5 && <HudChip x={22} y={20} k={grand}>اتاق: <span style={{ color: GOLD }}>{count(t, T_GRAND, 0, 2300, 0.8, 50)}</span></HudChip>}
      {ext > 0.5 && <HudChip x={22} y={82} k={ramp(t, T_TOILET - 0.05, T_TOILET + 0.3, BACK)} warn>دستشویی: {FA(0)}</HudChip>}
      {inside > 0.5 && <HudChip x={22} y={20} k={ramp(t, S(5) - 0.1, S(5) + 0.25, BACK)} warn={nPicked === 3}>جمع شد: {FA(nPicked)} از {FA(3)}</HudChip>}
      {inside > 0.5 && crownK > 0.01 && t < T_COURT + 0.4 && (
        <div dir="rtl" style={{ position: "absolute", left: 40, top: 150, padding: "2px 14px 6px", borderRadius: 12, background: "rgba(20,12,6,.9)", border: "1.5px solid rgba(242,184,96,.8)", fontFamily: FA_UI, fontWeight: 900, fontSize: 28, color: GOLD, opacity: Math.min(1, crownK), transform: `scale(${0.7 + 0.3 * crownK})` }}>مال شاه!</div>
      )}
    </Panel>
  );
};

/** Louis XIV's lifeline 1638 → 1715 with only two baths on it */
const LifePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[1].a, PANELS[1].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const X0 = 850, X1 = 110, Y = 400;
  const prog = ramp(t, T_LIFE - 0.1, T_ONLY - 0.05, IO);
  const x = X0 + (X1 - X0) * prog;
  const year = Math.round(1638 + 77 * prog);
  const baths = [{ y: 1650, at: T_2 - 0.05 }, { y: 1702, at: T_2 + 0.3 }];
  const bx = (yr: number) => X0 + (X1 - X0) * ((yr - 1638) / 77);
  const dirt = prog;
  return (
    <Panel a={a}>
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <line x1={X0} y1={Y} x2={X1} y2={Y} stroke="rgba(242,184,96,.3)" strokeWidth={14} strokeLinecap="round" />
        <line x1={X0} y1={Y} x2={x} y2={Y} stroke="url(#v62g)" strokeWidth={14} strokeLinecap="round" />
        {[1640, 1660, 1680, 1700].map((yr) => <line key={yr} x1={bx(yr)} y1={Y + 14} x2={bx(yr)} y2={Y + 26} stroke="rgba(242,184,96,.5)" strokeWidth={2} />)}
        <text x={X0} y={Y + 62} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK}>{FA(1638)}</text>
        <text x={X1} y={Y + 62} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK} opacity={ramp(t, T_ONLY - 0.4, T_ONLY)}>{FA(1715)}</text>
        {/* the dirt rises along the years: stink lines over the filled part */}
        {[...Array(7)].map((_, i) => {
          const xi = X0 + (X1 - X0) * ((i + 0.5) / 7);
          const on = dirt > (i + 0.5) / 7 ? 1 : 0;
          return <Stink key={i} x={xi} y={Y - 30} t={t} sc={0.8 + 0.1 * i} a={on * 0.9} seed={i * 0.3} />;
        })}
        {/* the two baths drop onto the line */}
        {baths.map((b, i) => {
          const u = ramp(t, b.at, b.at + 0.4, Easing.bounce);
          if (u <= 0) return null;
          const p = { x: bx(b.y), y: Y - 52 - (1 - u) * 220 };
          return (
            <g key={i}>
              <use href="#v62tub" x={p.x - 75} y={p.y - 46} width={150} height={90} />
              <Sparkle x={p.x + 58} y={p.y - 44} r={16 * Math.min(1, u)} a={0.5 + 0.5 * Math.sin(t * 8 + i)} />
              <circle cx={p.x - 62} cy={p.y - 48} r={26} fill="#D0643F" stroke="#FFF4EA" strokeWidth={3} />
              <text x={p.x - 62} y={p.y - 36} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={36} fill="#FFF4EA">{FA(i + 1)}</text>
            </g>
          );
        })}
        {/* the king rides the line, flies collecting around him */}
        {(
          <g>
            {swarm("lf", x, Y - 170, Math.round(2 + 6 * dirt), 90 + 30 * dirt, t, 3, 1.7)}
            <g transform={`translate(${x} ${Y - 150})`}><KingFace t={t} x={0} y={0} sc={1.45} green={0.6 * dirt} /></g>
            <rect x={x - 72} y={Y - 330} width={144} height={50} rx={14} fill="rgba(20,12,6,.9)" stroke="rgba(242,184,96,.8)" strokeWidth={1.5} />
            <text x={x} y={Y - 293} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={34} fill={GOLD}>{FA(year)}</text>
          </g>
        )}
      </svg>
      <HudChip x={30} y={460} k={ramp(t, T_2 - 0.05, T_2 + 0.3, BACK)} warn>حموم: فقط {FA(baths.filter((b) => t > b.at + 0.1).length)} بار!</HudChip>
    </Panel>
  );
};

/** Rome: a citizen with yellow teeth, the snow-white goal, the sunrise, the amphora, the gargle */
const RomePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[2].a, PANELS[2].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const snow = ramp(t, T_SNOW - 0.1, T_SNOW + 0.3, BACK);
  const sun = ramp(t, T_MORNING - 0.15, T_MORNING + 0.6, IO);
  const sun2 = ramp(t, T_MORNING + 0.5, T_MORNING + 1.0, IO);
  const pour = ramp(t, T_PEE11 - 0.1, T_PEE11 + 0.3);
  const cupUp = ramp(t, T_WASH - 0.45, T_WASH - 0.05, IO);
  const gargle = ramp(t, T_WASH - 0.05, T_WASH + 0.2);
  const white = ramp(t, T_WASH + 0.1, T_WASH + 0.5);
  const yuck = ramp(t, T_STALE - 0.1, T_STALE + 0.3);
  const teethC = mix([226, 196, 92], [255, 255, 252], white);
  const sunY = 300 - 190 * (t < T_MORNING + 0.5 ? sun : sun2) + (t > T_MORNING + 0.45 && t < T_MORNING + 0.55 ? 0 : 0);
  return (
    <Panel a={a} bg="linear-gradient(180deg, #F3C07A 0%, #E89A5C 50%, #7A4A2A 100%)">
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {/* sunrise behind the temple: «صبح به صبح» (twice) */}
        <circle cx={480} cy={sunY} r={60} fill="#FFE8A0" opacity={0.95} style={{ filter: "drop-shadow(0 0 24px rgba(255,220,140,.9))" }} />
        <rect x={0} y={300} width={960} height={240} fill="#A86A3C" />
        {/* temple columns */}
        <path d="M220,150 L740,150 L480,80 Z" fill="#E8D2A6" stroke="#6b3d10" strokeWidth={2} />
        <rect x={210} y={150} width={540} height={20} fill="#D8C090" stroke="#6b3d10" strokeWidth={2} />
        {[...Array(8)].map((_, i) => <rect key={i} x={236 + i * 68} y={170} width={26} height={150} fill="#EDDDBA" stroke="#8a6a3a" strokeWidth={1.5} />)}
        <rect x={190} y={318} width={580} height={18} fill="#D8C090" stroke="#6b3d10" strokeWidth={2} />
        {/* snow-white goal («مثل برف سفید») */}
        {snow > 0.01 && (
          <g opacity={Math.min(1, snow)} transform={`translate(800 120) scale(${0.6 + 0.4 * Math.min(1.1, snow)})`}>
            <circle r={78} fill="rgba(20,12,6,.85)" stroke="rgba(242,184,96,.8)" strokeWidth={2} />
            <path d="M-30,-30 Q-18,-40 0,-32 Q18,-40 30,-30 Q38,-14 32,4 Q28,18 24,36 Q20,44 16,36 L8,14 Q0,8 -8,14 L-16,36 Q-20,44 -24,36 Q-28,18 -32,4 Q-38,-14 -30,-30 Z" fill="#fff" stroke="#9ab" strokeWidth={2} />
            {[...Array(8)].map((_, i) => {
              const u = (t * 0.5 + i / 8) % 1, x = -60 + ((i * 37) % 120), y = -70 + u * 140;
              return <g key={i} opacity={Math.sin(Math.PI * u)} transform={`translate(${x} ${y}) rotate(${t * 60 + i * 20})`}>{[0, 60, 120].map((r) => <line key={r} x1={-7} y1={0} x2={7} y2={0} stroke="#fff" strokeWidth={2} strokeLinecap="round" transform={`rotate(${r})`} />)}</g>;
            })}
            <text x={0} y={66} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={24} fill={GOLD}>هدف: برفی!</text>
          </g>
        )}
        {/* the Roman citizen (drawn before the cup so the cup reaches his mouth in front of the face) */}
        <Citizen t={t} gargle={gargle} white={white} yuck={yuck} teethC={teethC} />
        {/* the amphora pours into a cup */}
        {(() => {
          const tilt = -60 * pour * (1 - cupUp);
          return (
            <g>
              <g transform={`translate(760 430) rotate(${tilt})`}>
                <use href="#v62amph" x={-48} y={-170} width={96} height={170} />
              </g>
              {yuck > 0.01 && <><Stink x={760} y={240} t={t} sc={1.1} a={yuck * (1 - cupUp)} />{swarm("ra", 760, 230, 3, 50, t, 6, 1.4, yuck * (1 - cupUp))}</>}
              {pour > 0.05 && cupUp < 0.9 && <path d={`M${700},${300} Q${672},${360} 668,${420}`} stroke={PEE} strokeWidth={10 * pour * (1 - cupUp)} strokeLinecap="round" fill="none" />}
              {pour > 0.05 && (
                <g transform={`translate(${662 + (462 - 662) * cupUp} ${452 + (362 - 452) * cupUp}) rotate(${-55 * cupUp})`}>
                  <path d="M-26,-30 L26,-30 L20,24 Q19,30 12,30 L-12,30 Q-19,30 -20,24 Z" fill="rgba(200,230,240,.25)" stroke="url(#v62g)" strokeWidth={3} />
                  <path d={`M-24,${-6 - 16 * pour} L24,${-6 - 16 * pour} L20,24 Q19,28 12,28 L-12,28 Q-19,28 -20,24 Z`} fill="url(#v62pee)" />
                  {yuck > 0.01 && <text x={0} y={-40} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={22} fill="#FFE79A" opacity={yuck}>کهنه</text>}
                </g>
              )}
            </g>
          );
        })()}
      </svg>
      <HudChip x={24} y={20} k={sun}>هر روز صبح!</HudChip>
    </Panel>
  );
};
const Citizen: React.FC<{ t: number; gargle: number; white: number; yuck: number; teethC: string }> = ({ t, gargle, white, yuck, teethC }) => (
        <g transform={`translate(390 ${310 + 4 * Math.sin(t * 2)}) scale(1.18)`}>
          <path d="M-110,210 Q-100,90 0,80 Q100,90 110,210 Z" fill="#F5F0E6" stroke="#8a7a60" strokeWidth={2.5} />
          <path d="M-60,96 Q20,150 96,120" stroke="#B4503A" strokeWidth={14} fill="none" />
          <ellipse cx={0} cy={0} rx={64} ry={78} fill={mix([240, 199, 154], [190, 205, 120], gargle * (1 - white) + 0.35 * yuck * (1 - white))} stroke="#8a5a2a" strokeWidth={3} />
          <path d="M-62,-30 Q-50,-82 0,-84 Q50,-82 62,-30 Q48,-60 0,-64 Q-48,-60 -62,-30 Z" fill="#4A2E1A" />
          {/* laurel wreath */}
          {[...Array(7)].map((_, i) => <ellipse key={i} cx={-56 + i * 18} cy={-58 - 10 * Math.sin((i / 6) * Math.PI)} rx={10} ry={5} transform={`rotate(${-40 + i * 13} ${-56 + i * 18} ${-58 - 10 * Math.sin((i / 6) * Math.PI)})`} fill="#7A9A3A" stroke="#3E5A1E" strokeWidth={1.2} />)}
          {/* eyes: happy, then squeezed shut while gargling */}
          {gargle > 0.5 && white < 0.6 ? (
            <path d="M-34,-12 L-16,-6 L-34,0 M34,-12 L16,-6 L34,0" stroke="#2a1a10" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <><ellipse cx={-24} cy={-8} rx={7} ry={8} fill="#2a1a10" /><ellipse cx={24} cy={-8} rx={7} ry={8} fill="#2a1a10" /></>
          )}
          <path d="M0,0 Q8,18 -4,22" stroke="#8a5a2a" strokeWidth={3} fill="none" />
          {/* the grin and its teeth */}
          <path d="M-40,32 Q0,74 40,32 Z" fill="#5a1a14" stroke="#2a1a10" strokeWidth={3} />
          {[-28, -14, 0, 14].map((x, i) => <rect key={i} x={x} y={33} width={13} height={14} rx={3} fill={teethC} stroke="#8a7a50" strokeWidth={1} />)}
          {white > 0.3 && [[-50, 20, 14], [52, 30, 11], [0, 60, 9]].map(([x, y, r], i) => <Sparkle key={i} x={x} y={y} r={r * (0.6 + 0.4 * Math.sin(t * 8 + i))} a={white} />)}
          {/* gargle bubbles */}
          {gargle > 0.01 && Array.from({ length: 12 }, (_, i) => { const u = (t * 1.8 + i / 12) % 1; return <circle key={i} cx={-34 + (i * 23) % 68 + 12 * Math.sin(t * 6 + i)} cy={44 - u * 130} r={5 + u * 10} fill="rgba(255,255,255,.55)" stroke="#5E7F96" strokeWidth={2.5} opacity={(1 - u) * gargle} />; })}
        </g>
);

/** the 18th-century wig: never washed, lard and flour, stink, night, mice and their babies */
const WigPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[3].a, PANELS[3].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const c18 = ramp(t, T_C18 - 0.1, T_C18 + 0.3, BACK);
  const soap = ramp(t, T_NEVER - 0.2, T_NEVER + 0.35, IO);
  const bounce = ramp(t, T_NEVER + 0.35, T_NEVER + 0.8, OUT);
  const lard = ramp(t, T_LARD - 0.1, T_LARD + 0.3, BACK);
  const glob = ramp(t, T_LARD + 0.25, T_LARD + 0.7, IO);
  const flour = ramp(t, T_FLOUR - 0.1, T_FLOUR + 0.3, BACK);
  const powder = ramp(t, T_FLOUR + 0.2, T_FLOUR + 0.6);
  const fix = ramp(t, T_FIX - 0.05, T_FIX + 0.3, BACK);
  const dirty = ramp(t, T_FILTHY - 0.1, T_FILTHY + 0.4);
  const stink = ramp(t, T_STINKY - 0.1, T_STINKY + 0.3);
  const night = ramp(t, T_NIGHT - 0.15, T_NIGHT + 0.4, IO);
  const nest = ramp(t, T_NESTING - 0.1, T_NESTING + 0.3) * (1 - ramp(t, T_BABY + 0.6, T_BABY + 1.2));
  const props = 1 - ramp(t, T_FILTHY - 0.3, T_FILTHY + 0.1);
  const WX = 480, WY = 250; // wig centre
  const shake = nest * 6 * Math.sin(t * 30);
  const mice = [{ from: -120, at: T_MICE - 0.05 }, { from: 1080, at: T_MICE + 0.15 }, { from: -160, at: T_MICE + 0.35 }];
  const babies = [...Array(7)].map((_, i) => ({ x: WX - 90 + i * 30, y: WY - 30 + (i % 2) * 40 + (i === 3 ? -60 : 0), at: T_BABY + i * 0.1 }));
  const nBabies = babies.filter((b) => t > b.at + 0.1).length;
  return (
    <Panel a={a} bg={night > 0.5 ? "linear-gradient(180deg, #1A2238 0%, #121828 70%, #0A0E18 100%)" : "linear-gradient(180deg, #4A2E18 0%, #301C0E 70%, #1E1208 100%)"}>
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {/* the room: wall panels, a window (moon at night), the floor */}
        {[...Array(5)].map((_, i) => <rect key={i} x={30 + i * 190} y={40} width={150} height={370} rx={8} fill="none" stroke={night > 0.5 ? "rgba(150,170,220,.18)" : "rgba(242,184,96,.18)"} strokeWidth={3} />)}
        <rect x={70} y={70} width={170} height={200} rx={80} fill={night > 0.5 ? "#0C1220" : "#9EC4D8"} stroke="url(#v62g)" strokeWidth={5} />
        {night > 0.01 && <g opacity={night}><circle cx={180} cy={140} r={34} fill="#F4EFD8" /><circle cx={196} cy={130} r={30} fill="#0C1220" />{[[110, 110], [140, 200], [210, 220], [100, 170]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 4 + i)} />)}</g>}
        <rect x={0} y={460} width={960} height={80} fill={night > 0.5 ? "#141A2A" : "#3A2414"} />
        <path d="M0,460 L960,460" stroke="url(#v62g)" strokeWidth={3} />
        {/* the wig stand: a wooden head on a pole */}
        <rect x={WX - 8} y={WY + 40} width={16} height={180} fill="#8A5E34" stroke="#3a2010" strokeWidth={2} />
        <ellipse cx={WX} cy={WY + 222} rx={70} ry={12} fill="#6A4424" stroke="#3a2010" strokeWidth={2} />
        <ellipse cx={WX} cy={WY + 6} rx={46} ry={56} fill="#C8925A" stroke="#6a4424" strokeWidth={2} />
        <g transform={`translate(${WX + shake} ${WY}) scale(${2.5})`}>
          <use href="#v62wig" x={-44} y={-40} width={88} height={82} />
          {/* lard shine, flour bloom, dirt */}
          {glob > 0.01 && [[-20, -24], [14, -20], [-32, 10], [30, 4]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={6} ry={2.5} fill="rgba(255,236,170,.75)" opacity={glob * (1 - 0.5 * powder)} />)}
          {dirty > 0.01 && [[-24, -28], [10, -32], [-34, 18], [32, 22], [24, -8], [-8, -20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5 + (i % 3)} fill="#7A5A30" opacity={0.75 * dirty} />)}
          {nest > 0.01 && [[-30, -26], [28, -24], [-4, -36]].map(([x, y], i) => <path key={i} d={`M${x},${y} l${8 - i * 3},-10 M${x + 3},${y} l-6,-9`} stroke="#C9A46A" strokeWidth={1.4} opacity={nest} />)}
        </g>
        {powder > 0.01 && powder < 1 && [...Array(9)].map((_, i) => <circle key={i} cx={WX - 120 + i * 30} cy={WY - 40 + 30 * Math.sin(i * 1.7)} r={30 + 50 * powder} fill="url(#v62powder)" opacity={1 - powder} />)}
        {/* soap flies in and bounces off («هیچ‌وقت نمی‌شستن») */}
        {soap > 0.01 && props > 0.01 && (
          <g opacity={props * (1 - ramp(t, T_LARD - 0.3, T_LARD))} transform={`translate(${-60 + (WX - 190) * soap - 160 * bounce} ${WY - 40 + 200 * bounce * bounce}) rotate(${bounce * -200}) scale(1.6)`}>
            <rect x={-38} y={-20} width={76} height={40} rx={14} fill="#F3D8E8" stroke="#8a5a7a" strokeWidth={2.5} />
            {[[-26, -30, 9], [22, -32, 7], [0, -40, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="rgba(200,230,250,.5)" stroke="#fff" strokeWidth={1.5} />)}
          </g>
        )}
        {soap > 0.5 && props > 0.01 && t < T_LARD && <Cross x={WX - 170} y={WY - 50} r={36} k={bounce} />}
        {/* pig + lard jar (right) */}
        {lard > 0.01 && props > 0.01 && (
          <g opacity={props} transform={`translate(780 ${360 + (1 - Math.min(1, lard)) * 160}) scale(1.35)`}>
            <rect x={-46} y={-20} width={70} height={70} rx={10} fill="#F2E8D0" stroke="#6b3d10" strokeWidth={2.5} />
            <text x={-11} y={24} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={20} fill="#5a3a14">چربی</text>
            <g transform="translate(60 -30)">
              <ellipse rx={44} ry={38} fill="#F2A6B0" stroke="#9A4A5A" strokeWidth={2.5} />
              <path d="M-34,-26 L-26,-50 L-14,-34 Z M34,-26 L26,-50 L14,-34 Z" fill="#F2A6B0" stroke="#9A4A5A" strokeWidth={2} />
              <ellipse cx={0} cy={10} rx={18} ry={13} fill="#E8909C" stroke="#9A4A5A" strokeWidth={2} />
              <ellipse cx={-6} cy={10} rx={3} ry={5} fill="#7A3040" /><ellipse cx={6} cy={10} rx={3} ry={5} fill="#7A3040" />
              <circle cx={-16} cy={-12} r={4} fill="#2a1a10" /><circle cx={16} cy={-12} r={4} fill="#2a1a10" />
            </g>
          </g>
        )}
        {glob > 0.01 && glob < 1 && <circle cx={760 + (WX + 40 - 760) * glob} cy={360 - 220 * Math.sin(Math.PI * glob) + (WY - 360) * glob} r={14} fill="#FFF0C0" stroke="#C9A46A" strokeWidth={2} />}
        {/* flour sack (left) pours a white cloud */}
        {flour > 0.01 && props > 0.01 && (
          <g opacity={props} transform={`translate(170 ${385 + (1 - Math.min(1, flour)) * 160}) rotate(${-30 * powder}) scale(1.4)`}>
            <path d="M-46,52 Q-60,0 -30,-30 L-24,-46 L24,-46 L30,-30 Q60,0 46,52 Z" fill="#F4F0E4" stroke="#8a7a60" strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M-24,-34 Q0,-26 24,-34" stroke="#8a7a60" strokeWidth={3} fill="none" />
            <text x={0} y={22} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill="#5a3a14">آرد</text>
          </g>
        )}
        {/* stink + flies */}
        {stink > 0.01 && <><Stink x={WX - 60} y={WY - 110} t={t} sc={1.2} a={stink} /><Stink x={WX + 70} y={WY - 100} t={t} sc={1.1} a={stink} seed={0.5} />{swarm("wf", WX, WY - 60, 5, 150, t, 7, 1.6, stink)}</>}
        {/* Zzz («موقع خواب») */}
        {night > 0.5 && [0, 1, 2].map((i) => { const u = ((t - T_SLEEP) * 0.7 + i / 3) % 1; return t > T_SLEEP - 0.2 ? <text key={i} x={300 + u * 60} y={230 - u * 90} fontFamily={TAG} fontWeight={600} fontSize={26 + 16 * u} fill="#CFE0FF" opacity={Math.sin(Math.PI * u)}>z</text> : null; })}
        {/* the mice run in, climb and dive into the wig */}
        {mice.map((m, i) => {
          const u = ramp(t, m.at, T_INTO + 0.1 + i * 0.12, IO);
          if (u <= 0 || t > T_INTO + 0.4 + i * 0.12) return null;
          const run = cl(u / 0.6), climb = cl((u - 0.6) / 0.4);
          const x = m.from + (WX - m.from) * run + (m.from < WX ? -14 : 14) * (1 - climb);
          const y = 448 - (448 - (WY + 10)) * climb;
          const dirL = m.from > WX;
          return <use key={i} href="#v62mouse" x={x - 48} y={y - 28 + 2 * Math.sin(t * 20 + i)} width={96} height={57} transform={`${dirL ? "" : `scale(-1 1) translate(${-2 * x} 0)`} rotate(${climb * (dirL ? 70 : -70)} ${x} ${y})`} />;
        })}
        {/* the babies pop out of the curls */}
        {babies.map((b, i) => {
          const k = ramp(t, b.at, b.at + 0.3, BACK);
          if (k <= 0.01) return null;
          return (
            <g key={i} transform={`translate(${b.x + shake} ${b.y - 14 * k + 2 * Math.sin(t * 7 + i)}) scale(${1.25 * k})`}>
              <circle cx={0} cy={0} r={13} fill="#A8A198" stroke="#4a443c" strokeWidth={1.5} />
              <circle cx={-10} cy={-10} r={6.5} fill="#E8B4B4" stroke="#4a443c" strokeWidth={1.2} /><circle cx={10} cy={-10} r={6.5} fill="#E8B4B4" stroke="#4a443c" strokeWidth={1.2} />
              <circle cx={-4} cy={-1} r={1.8} fill="#111" /><circle cx={4} cy={-1} r={1.8} fill="#111" /><circle cx={0} cy={5} r={2} fill="#E08A8A" />
            </g>
          );
        })}
      </svg>
      <HudChip x={24} y={20} k={c18}>قرن {FA(18)}</HudChip>
      {soap > 0.5 && t < T_LARD && <HudChip x={24} y={84} k={bounce} warn>شستن؟ هرگز!</HudChip>}
      {fix > 0.01 && t < T_FILTHY && <HudChip x={24} y={84} k={fix}>فیکس شد!</HudChip>}
      {t > T_FILTHY - 0.1 && t < T_MICE && <HudChip x={24} y={84} k={ramp(t, T_STINKY - 0.05, T_STINKY + 0.3, BACK)} warn>بوگندو!</HudChip>}
      {nBabies > 0 && <HudChip x={24} y={84} k={ramp(t, T_BABY, T_BABY + 0.3, BACK)}>بچه موش: +{FA(nBabies)}</HudChip>}
    </Panel>
  );
};

/* ---------- the end: follow ---------- */
const EndFollow: React.FC<{ t: number }> = ({ t }) => {
  const a0 = T_END;
  if (t < a0) return null;
  const k = ramp(t, a0, a0 + 0.4, BACK);
  const tap = ramp(t, T_TAP - 0.05, T_TAP + 0.1);
  const done = ramp(t, T_TAP + 0.05, T_TAP + 0.35, BACK);
  const cur = ramp(t, a0 + 0.5, T_TAP - 0.05, IO);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.45 * Math.min(1, k)})` }} />
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: Math.min(1, k) }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 92, lineHeight: 1.2, ...goldText }}>قسمت بعدی</div>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 92, lineHeight: 1.2, ...goldText }}>کثیف‌تره!</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 48, color: INK, marginTop: 10, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>پیج رو دنبال کن که از دستش ندی</div>
      </div>
      <div dir="rtl" style={{
        position: "absolute", left: 140, right: 140, top: 1120, height: 150, borderRadius: 75, display: "flex", alignItems: "center", gap: 24, padding: "0 26px",
        background: "rgba(20,12,6,.94)", border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 0 40px rgba(255,186,84,.35)",
        opacity: Math.min(1, k), transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.05 * tap * (1 - done))})`,
      }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, border: `3px solid ${GOLD}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <Img src={staticFile("v62/logo-mark.png")} style={{ width: 66, height: 55 }} />
        </div>
        <div style={{ flex: 1, fontFamily: TAG, fontWeight: 600, fontSize: 44, color: INK, direction: "ltr", textAlign: "right" }}>Agarlogy</div>
        <div style={{
          fontFamily: FA_UI, fontWeight: 900, fontSize: 40, padding: "6px 30px 12px", borderRadius: 40, whiteSpace: "nowrap",
          ...(done > 0.5 ? { background: "transparent", color: GOLD, border: `2.5px solid ${GOLD}` } : { ...PILL, border: "2.5px solid transparent" }),
        }}>{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</div>
      </div>
      <svg width={90} height={110} viewBox="0 0 60 74" style={{ position: "absolute", left: 300 + 300 * (1 - cur), top: 1205 + 260 * (1 - cur) + 10 * tap * (1 - done), opacity: Math.min(1, k) * (1 - ramp(t, T_TAP + 0.8, T_TAP + 1.1)) }}>
        <path d="M22,4 Q28,4 28,10 L28,30 L44,32 Q54,34 52,46 L48,62 Q46,70 38,70 L24,70 Q18,70 14,64 L4,46 Q2,40 8,38 Q12,38 16,44 L16,10 Q16,4 22,4 Z" fill="#FFF3D0" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ---------- logo + captions ---------- */
const Logo: React.FC = () => (
  <div style={{ position: "absolute", left: 38, top: 96, width: 112, display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.55 }}>
    <Img src={staticFile("v62/logo-mark.png")} style={{ width: 90, height: 75, filter: "drop-shadow(0 0 3px rgba(0,0,0,.6))" }} />
    <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 22, letterSpacing: 1.2, color: "#fff", marginTop: 2, textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>Agarlogy</div>
  </div>
);
const KW = ["کثیف‌ترین", "اروپایی", "بی‌دستشویی", "ورسای", "دستشویی", "خاک‌انداز", "گوه", "شاشِ", "شاه", "حموم", "حموم!", "لویی", "چهاردهم", "۷۷", "۲", "آب", "مریضی",
  "سگ", "مرده", "عطر", "فرانسوی", "دهان‌شویه", "شاش", "رم", "برف", "سفید", "کهنه", "اسپانیا", "گرون‌تر", "آمونیاک", "خفن‌تر", "کلاه‌گیس‌هایی", "موش", "۱۸", "چربی", "خوک", "آرد",
  "بوگندو", "موش‌ها", "کلاه‌گیس", "بچه", "شانس", "قرقره", "هیچ‌وقت"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
type Chunk = { words: { w: string; s: number; e: number; kw: boolean }[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  LINES.forEach((ln) => {
    const timed = ln.words.map((w) => ({ ...w, kw: isKW(w.w) }));
    for (let i = 0; i < timed.length; ) {
      let j = i + 1, chars = timed[i].w.length;
      while (j < timed.length && j - i < 4 && chars + timed[j].w.length < 22 && !/[.،؛؟:!…»]$/.test(timed[j - 1].w)) { chars += timed[j].w.length; j++; }
      const ws = timed.slice(i, j);
      out.push({ words: ws, s: ws[0].s, e: ws[ws.length - 1].e });
      i = j;
    }
  });
  return out;
})();
const SHADOW = "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)";
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = CHUNKS.findIndex((c, k) => t >= c.s - 0.08 && t < (CHUNKS[k + 1] ? Math.min(CHUNKS[k + 1].s - 0.08, c.e + 0.5) : c.e + 0.5));
  if (i < 0) return null;
  const c = CHUNKS[i];
  const k = cl((t - c.s + 0.08) / 0.14);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 50, right: 50, top: 1330, textAlign: "center",
      fontFamily: FA_UI, fontWeight: 900, fontSize: 64, lineHeight: 1.35,
      transform: `translateY(${(1 - k) * 16}px) scale(${0.96 + 0.04 * k})`, opacity: k,
    }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        return (
          <span key={j} style={{ color: w.kw ? (on ? GOLD : "rgba(242,184,96,.55)") : on ? "#fff" : "rgba(255,255,255,.55)", textShadow: SHADOW, margin: "0 8px", display: "inline-block" }}>
            {w.w.replace(/[ً-ْ]/g, "").replace(/[«»:…!؛]/g, "").replace(/[،.]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- look frames ---------- */
export const V62_LOOK: number[] = [
  0.05, 1.6, T_NOTOILET + 0.5, T_REALLY + 0.25, T_LUX + 0.4, T_GRAND + 0.5, T_ONE + 0.4, T_NONE + 0.4, T_CORNER + 0.4, T_STAIRS + 0.4, T_CURTAIN + 0.4, T_DID + 0.5,
  T_DID + 1.4, T_PAN + 0.3, T_KING5 + 0.3, T_COLLECT + 0.3, T_BATH6 + 0.5, T_LOUIS + 0.3, T_77 + 0.4, T_2 + 0.5, T_BATH7 + 0.3, T_WATER + 0.4, T_SICK + 0.5,
  T_DOG + 0.4, T_PERF + 0.8, T_SWEAT + 0.3, T_COVER + 0.3, T_MOUTHWASH + 0.5, T_ROME + 0.3, T_SNOW + 0.5, T_MORNING + 0.7, T_PEE11 + 0.4, T_STALE + 0.3, T_WASH + 0.4,
  T_IMPORT + 0.5, T_SPAIN + 0.8, T_PRICEY + 0.5, T_AMMO + 0.4, T_BETTER + 0.4, T_WIGS + 0.4, T_NEST + 0.4, T_C18 + 0.4, T_NEVER + 0.5, T_LARD + 0.6, T_FLOUR + 0.5, T_FIX + 0.3,
  T_STINKY + 0.4, T_NIGHT + 0.6, T_MICE + 0.6, T_NESTING + 0.2, T_BABY + 0.8, S(16) + 0.9, T_LUCKY + 0.3, T_GARGLE + 0.3, T_END + 0.8, T_TAP + 0.5, TOTAL - 0.1,
];
