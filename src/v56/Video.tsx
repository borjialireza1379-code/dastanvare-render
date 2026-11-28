import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import IRAN from "./iran.json";
import MG from "./mapgeo.json";
import VO from "./vo.json";

// v56 · Agarlogy short · «حشری‌ترین پادشاه‌های تاریخ» (the user's text + Gemini take, tempo 1.25).
// The v52 look (satellite map + brown/gold card) with comic motion that takes the narration literally:
// a fountain of babies from each capital, a hand pump on «تلمبه», the Caucasus breaking off Qajar Iran,
// the Mongol empire spreading, 1 gold man in 200, a simulation window, a 365-day calendar of babies,
// a horseshoe snapping for «قوی», and Ramesses' 12 sons dying of old age before the 13th gets the crown.
// Word times come from one forced alignment of the raw take (videos/56/build-vo.mjs). Self-contained for the GitHub render.
export const V56_FPS = 30;
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const TOTAL = VO.total + 0.4;
export const V56_FRAMES = Math.ceil(TOTAL * V56_FPS);
const SW = 1080, SH = 1920;

const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch", CODE = "Vazir Code";
if (typeof window !== "undefined") {
  const h = delayRender("v56 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
      [TAG, "fonts/ChakraPetch-SemiBold.ttf", { weight: "600" }],
      [CODE, "fonts/VazirCode.ttf", { weight: "400" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) =>
      new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff)),
    ),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- palette (series 15–52: dark brown + gold; the other side in brick) ---------- */
const GOLD = "#F2B860", INK = "#FBEBCB", BRICK = "#D0643F", BG = "#0E0805";
const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 12px rgba(0,0,0,.6))",
};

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
/** start time of a word (forced alignment), nth occurrence inside the line; exact matches first («یک» ≠ «ژنتیکی») */
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) {
      const v = norm(x.w);
      if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; }
    }
  }
  throw new Error(`v56 Wd: "${w}" not in line ${n}`);
};
const wob = (t: number, seed: number) => 0.6 * Math.sin(t * 0.9 + seed) + 0.4 * Math.sin(t * 0.53 + seed * 2.1);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const count = (t: number, at: number, from: number, to: number, dur = 1.0, step = 1) =>
  FAN(Math.round((from + (to - from) * ramp(t, at, at + dur, Easing.out(Easing.cubic))) / step) * step);

/* ---------- map ---------- */
const MAP_W = MG.W, MAP_H = MG.H;
type LL = [number, number];
type Pt = { x: number; y: number };
const proj = (lon: number, lat: number): Pt => {
  let e = lon - MG.LON0;
  while (e < -60) e += 360;
  while (e >= 300) e -= 360;
  return { x: e * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) };
};
const pl = (ll: LL) => proj(ll[0], ll[1]);
const polyD = (lls: LL[]) => lls.map((ll, i) => { const p = pl(ll); return `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join("") + "Z";
// the Iran outline was traced on the v03 map (LON0 230, YTOP 3589.74): same scale, only shifted
const IRAN_SHIFT = { x: (230 - MG.LON0) * MG.PPD, y: MG.YTOP - 3589.742228192563 };
const C: Record<string, LL> = {
  tehran: [51.39, 35.69], karakorum: [102.83, 47.2], meknes: [-5.55, 33.9], warsaw: [21.01, 52.23], thebes: [32.64, 25.7],
  beijing: [116.4, 39.9], samarkand: [66.96, 39.65], bukhara: [64.42, 39.77], merv: [61.83, 37.66], nishapur: [58.8, 36.21],
  herat: [62.2, 34.35], baghdad: [44.36, 33.31], kyiv: [30.52, 50.45], urgench: [60.63, 42.33], otrar: [68.3, 42.85],
  russia: [45.6, 48.6], golestan: [46.2, 42.2], turkmenchay: [44.9, 40.0], harem_eg: [31.3, 28.4],
  madrid: [-3.7, 40.4], london: [-0.13, 51.5], paris: [2.35, 48.86], istanbul: [28.98, 41.01], moscow: [37.6, 55.75], delhi: [77.2, 28.6],
};
const mp = (c: string) => pl(C[c]);

// lost to Russia: Golestan 1813 (Georgia, Dagestan, most of today's Azerbaijan) and Turkmenchay 1828 (Erivan, Nakhchivan). Rough outlines.
const PIECE_A: LL[] = [
  [39.95, 43.43], [41.5, 43.25], [43.0, 42.9], [44.6, 42.75], [45.6, 42.7], [46.3, 43.9], [47.0, 44.5], [47.6, 43.9], [47.5, 42.98],
  [48.29, 42.06], [48.9, 41.4], [49.5, 40.6], [50.3, 40.45], [49.6, 40.0], [49.3, 39.4], [48.85, 38.75], [48.87, 38.43], [48.3, 38.6],
  [48.0, 39.0], [48.0, 39.45], [47.4, 39.5], [46.9, 39.2], [46.55, 38.88], [46.4, 39.2], [46.6, 39.6], [45.8, 40.2], [45.6, 40.9],
  [45.0, 41.2], [44.4, 41.2], [43.45, 41.1], [42.8, 41.5], [41.55, 41.52], [41.6, 42.1], [41.3, 42.6], [40.6, 43.05],
];
const PIECE_B: LL[] = [
  [43.45, 41.1], [44.4, 41.2], [45.0, 41.2], [45.6, 40.9], [45.8, 40.2], [46.6, 39.6], [46.4, 39.2], [46.55, 38.88], [46.1, 38.87],
  [45.6, 38.95], [45.0, 39.3], [44.8, 39.7], [44.3, 39.75], [43.8, 40.1], [43.6, 40.5], [43.7, 40.95],
];
// the Mongol empire at its widest (rough), revealed as a circle growing from Karakorum
const MONGOL: LL[] = [
  [125, 42], [125, 52], [120, 56.5], [100, 57.5], [80, 57.5], [60, 57.5], [45, 57], [35, 56], [28, 53], [25, 51], [24, 48.5], [28.5, 45.5],
  [30.7, 46.5], [33, 45], [36, 45.3], [38, 44.5], [41, 42], [35, 41.6], [32, 41], [30, 39], [31, 37], [36, 36.8], [38, 36], [40, 35],
  [42, 33.5], [46, 31], [48, 30], [50.5, 29.5], [52, 27.5], [56, 27], [57.5, 25.7], [61.5, 25.2], [62, 27], [66, 29], [69, 30.5],
  [70, 33.5], [72, 34.5], [75, 35.5], [78, 33], [80, 31], [85, 29], [90, 28], [95, 28.5], [98, 25], [98, 24], [100, 21.5], [104, 22.5],
  [106.5, 21.8], [108, 21.6], [110, 20.2], [113, 22.2], [117, 23.5], [119, 25.5], [120.5, 28], [122, 30], [121, 32], [120.3, 34.5],
  [122.5, 37], [118, 39], [121, 39], [124, 40],
];

/* ---------- the five kings ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type King = { line: number; end: number; rank: number; name: string; fs: number; sub: string; img: string; pos: string; c: string; nameAt: number; rows: RowD[] };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const T_2000 = Wd(8, "۲۰۰۰");
const KINGS: King[] = [
  {
    line: 2, end: S(6), rank: 1, name: "فتحعلی‌شاه", fs: 98, sub: "قاجار · ایران", img: "fath.jpg", pos: "50% 6%", c: "tehran", nameAt: Wd(2, "فتحعلی‌شاه"),
    rows: [
      { label: "زن و کنیز:", at: Wd(4, "۱۰۰۰"), val: (t) => <>بیش از <G>{count(t, Wd(4, "۱۰۰۰"), 0, 1000, 0.8, 10)}</G></> },
      { label: "بچه:", at: Wd(4, "۲۶۰"), val: (t) => <>حداقل <G>{count(t, Wd(4, "۲۶۰"), 0, 260, 0.9)}</G></> },
    ],
  },
  {
    line: 6, end: S(10), rank: 2, name: "چنگیز خان", fs: 104, sub: "امپراتور مغول", img: "genghis.jpg", pos: "50% 26%", c: "karakorum", nameAt: Wd(6, "چنگیز"),
    rows: [
      { label: "فتح:", at: Wd(7, "نصف"), val: () => <G>نصف دنیا</G> },
      {
        label: "بچه:", at: Wd(8, "۱۰۰۰"), val: (t) => (t < T_2000 ? <G>{count(t, Wd(8, "۱۰۰۰"), 0, 1000, 0.35, 10)}</G>
          : t < T_2000 + 0.75 ? <G>{FAN(1000 + Math.round((0.5 + 0.5 * Math.sin(t * 41) * Math.cos(t * 17)) * 100) * 10)}؟</G> // the estimate can't make up its mind
            : <><G>{FAN(1000)}</G> تا <G>{FAN(2000)}</G></>),
      },
    ],
  },
  {
    line: 10, end: S(15), rank: 3, name: "مولای اسماعیل", fs: 86, sub: "سلطان مراکش", img: "ismail.jpg", pos: "50% 30%", c: "meknes", nameAt: Wd(10, "مولای"),
    rows: [
      { label: "رکورد:", at: Wd(11, "بیشترین"), val: () => "بیشترین بچه در تاریخ" },
      { label: "حرم‌سرا:", at: Wd(12, "۵۰۰"), val: (t) => <><G>{count(t, Wd(12, "۵۰۰"), 0, 500, 0.6)}</G> نفر</> },
      { label: "بچه:", at: Wd(12, "۱۱۷۰"), val: (t) => <>بیش از <G>{count(t, Wd(12, "۱۱۷۰"), 0, 1170, 1.0, 10)}</G></> },
    ],
  },
  {
    line: 15, end: S(19), rank: 4, name: "آگوستوس قوی", fs: 90, sub: "پادشاه لهستان", img: "augustus.jpg", pos: "50% 22%", c: "warsaw", nameAt: Wd(15, "آگوستوس"),
    rows: [
      { label: "لقب:", at: Wd(16, "قوی"), val: () => <G>«قوی»</G> },
      { label: "بچه:", at: Wd(17, "۳۶۵"), val: (t) => <><G>{count(t, Wd(17, "۳۶۵"), 0, 365, 0.55)}</G>{t >= Wd(17, "۳۸۲") - 0.05 && <> تا <G>{count(t, Wd(17, "۳۸۲") - 0.05, 365, 382, 0.4)}</G></>}</> },
    ],
  },
  {
    line: 19, end: S(22), rank: 5, name: "رامسس دوم", fs: 104, sub: "فرعون مصر", img: "ramesses.jpg", pos: "44% 18%", c: "thebes", nameAt: Wd(19, "رامسس"),
    rows: [
      { label: "زن:", at: Wd(20, "ده‌ها"), val: () => "ده‌ها" },
      { label: "بچه:", at: Wd(20, "۱۶۰"), val: (t) => <>بیش از <G>{count(t, Wd(20, "۱۶۰"), 0, 160, 0.8)}</G></> },
      { label: "حکومت:", at: Wd(21, "طولانی"), val: (t) => <><G>{count(t, Wd(21, "طولانی"), 0, 66, 0.9)}</G> سال</> },
    ],
  },
];
const kingAt = (t: number) => KINGS.findIndex((k) => t >= S(k.line) - 0.3 && t < k.end - 0.1);
const LAST = LINES.length - 1;
const T_END = S(22);

/* comic events */
const T_WAR = Wd(3, "جنگ"), T_LEFT = Wd(3, "رها"), T_HAREM = Wd(3, "حرم‌سرا");
const T_CRACK1 = Wd(5, "تیکه", 0), T_CRACK2 = Wd(5, "تیکه", 1), T_PUMP_IN = Wd(5, "ایشون"), T_PUMP = Wd(5, "تلمبه");
const T_HALF = Wd(7, "نصف"), T_CITIES = Wd(7, "شهری");
const T_GENE = Wd(9, "تحقیقات"), T_16M = Wd(9, "۱۶"), T_GRID = Wd(9, "هر"), T_ONE = Wd(9, "یک"), T_LINK = Wd(9, "مستقیماً");
const T_RECORD = Wd(11, "رکورددار"), T_BOOK = Wd(11, "کتاب");
const T_SIM = Wd(13, "شبیه‌سازی"), T_HOW = Wd(13, "چطور"), T_32 = Wd(14, "۳۲"), T_DAYS = Wd(14, "هر"), T_PUMP2 = Wd(14, "تلمبه"), T_OK = Wd(14, "رکورد");
const T_HS = Wd(16, "کمرش"), T_SNAP = Wd(16, "قوی");
const T_CAL = Wd(18, "قاطعانه"), T_CALFILL = Wd(18, "برای"), T_ROW = Wd(18, "ردیف");
const T_WIDE = Wd(20, "عریض"), T_LONG = Wd(20, "طویلش");
const T_SONS = Wd(21, "که"), T_OLD = Wd(21, "پیری"), T_DIE = Wd(21, "مردن"), T_13 = Wd(21, "سیزدهمش"), T_THRONE = Wd(21, "رسید");

/* baby fountains: every baby flies out of the capital in an arc and lands somewhere around it */
type Fount = { c: string; t0: number; dur: number; n: number; r: number; sx?: number; sy?: number; until: number };
const FOUNTS: Fount[] = [
  ...["meknes", "warsaw", "thebes", "tehran", "karakorum"].map((c, i) => ({ c, t0: Wd(1, "رکوردهایی") + i * 0.12, dur: 2.0, n: c === "meknes" ? 16 : 8, r: c === "meknes" ? 900 : 620, until: S(2) - 0.05 })),
  { c: "tehran", t0: Wd(4, "۲۶۰") - 0.05, dur: 1.4, n: 44, r: 420, until: S(6) - 0.3 },
  ...["beijing", "samarkand", "nishapur", "baghdad", "kyiv", "karakorum"].map((c, i) => ({ c, t0: Wd(8, "۱۰۰۰") + i * 0.1, dur: 1.2, n: 9, r: 330, until: T_GENE + 0.1 })),
  { c: "meknes", t0: Wd(12, "۱۱۷۰") - 0.05, dur: 1.7, n: 110, r: 640, until: T_SIM - 0.1 },
  { c: "warsaw", t0: Wd(17, "۳۶۵") - 0.05, dur: 1.2, n: 40, r: 380, until: S(19) - 0.3 },
  { c: "thebes", t0: Wd(20, "۱۶۰") - 0.05, dur: 1.1, n: 34, r: 330, sx: 0.55, sy: 1.6, until: T_SONS },
];
/* harems: a swarm of tiny gold lights around the palace */
type Swarm = { c: string; t0: number; n: number; r: number; sx?: number; sy?: number; until: number };
const SWARMS: Swarm[] = [
  { c: "tehran", t0: Wd(4, "۱۰۰۰") - 0.05, n: 320, r: 230, until: S(6) - 0.3 },
  { c: "meknes", t0: Wd(12, "۵۰۰") - 0.05, n: 200, r: 190, until: T_SIM - 0.1 },
  { c: "harem_eg", t0: Wd(20, "ده‌ها") - 0.05, n: 60, r: 110, sx: 0.7, sy: 1.4, until: T_SONS },
];

/* the end: question marks over the next candidates */
const NEXTQ = ["london", "paris", "istanbul", "moscow", "delhi", "beijing"];
const T_Q = Wd(23, "کدوم") - 0.25;

/* ---------- camera (map px). Zooming out past the screen height closes the map into a band ---------- */
type MCam = { x: number; y: number; s: number };
type Key = MCam & { t: number; e: (u: number) => number };
const FOCUS = { y0: 680, y1: 1230 }; // free band between the card and the captions
const YS = (FOCUS.y0 + FOCUS.y1) / 2;
const SFLOOR = SW / MAP_W;
const TOP_SLACK = 330;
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
  const L = (...ll: LL[]) => ll.map(pl);
  const k: Key[] = [];
  const add = (...ks: Key[]) => k.push(...ks);
  // hook: the whole stage, Morocco to Mongolia
  const h0 = frame(P("meknes", "karakorum", "warsaw", "thebes"), 0, LIN, 0.3, 50);
  add(h0, hold(h0, S(2) - 0.3, 1.07));
  // 1 · Fath-Ali Shah: Qajar Iran with the Caucasus → the Russian front → Tehran (harem, babies) → the pieces break → the pump
  const f0 = frame(L([44, 39.6], [62, 35.5], [56.5, 26.5], [47.6, 43.8]), S(2) + 0.45, WHIP, 0.75);
  const f1 = frame(L([42.5, 48.6], [51.4, 35.7], [49, 41]), T_WAR + 0.45, IO, 0.85);
  const f2 = frame(P("tehran"), T_HAREM + 0.35, IO, 1.0);
  const f3 = frame(L([42, 39.6], [60, 35.5], [52, 28], [46, 47]), Wd(5, "کشور") + 0.15, IO, 0.75);
  const f4 = frame(P("tehran"), T_PUMP + 0.1, IO, 1.2);
  add(f0, hold(f0, T_WAR - 0.25), f1, hold(f1, T_HAREM - 0.3), f2, hold(f2, S(5) - 0.05), f3, hold(f3, T_PUMP_IN - 0.15), f4, hold(f4, S(6) - 0.3, 1.05));
  // 2 · Genghis: Karakorum → the empire
  const g0 = frame(P("karakorum"), S(6) + 0.4, WHIP, 0.9);
  const g1 = frame(P("kyiv", "beijing", "baghdad", "karakorum", "herat"), T_HALF + 1.0, IO, 0.5, 60);
  add(g0, hold(g0, T_HALF - 0.05), g1, hold(g1, S(10) - 0.35, 1.05));
  // 3 · Moulay Ismail: Meknes → pull back while the babies flood Morocco
  const m0 = frame(P("meknes"), S(10) + 0.45, WHIP, 1.0);
  const m1 = frame(L([-15, 37], [3, 37], [-13, 27.5], [1, 28]), Wd(12, "۱۱۷۰") + 0.9, IO, 0.85);
  add(m0, hold(m0, Wd(12, "۱۱۷۰") - 0.1), m1, hold(m1, S(15) - 0.35, 1.04));
  // 4 · Augustus: Warsaw
  const a0 = frame(P("warsaw"), S(15) + 0.45, WHIP, 1.0);
  add(a0, hold(a0, S(19) - 0.35, 1.07));
  // 5 · Ramesses: the Nile from the delta to Thebes
  const r0 = frame(L([31.8, 31.2], [32.9, 24.6]), S(19) + 0.45, WHIP, 1.0);
  add(r0, hold(r0, T_END - 0.05, 1.05));
  // the end: everything in a band
  const e0 = frame(P("madrid", "moscow", "beijing", "delhi", "thebes", "meknes", "karakorum"), T_END + 0.8, IO, 0.3, 40);
  add(e0, hold(e0, TOTAL, 1.03));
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
  const h = Math.min(SH, MAP_H * s);
  const top = (SH - h) / 2;
  const hw = SW / 2 / s, hh = h / 2 / s;
  const slack = h >= SH ? TOP_SLACK / s : 0;
  return { cam: { s, x: cl(k.x, hw, MAP_W - hw), y: cl(k.y, Math.min(hh - slack, MAP_H - hh), MAP_H - hh) }, h, top };
};

/* panels over the free band (the map dims under them) */
const PANELS = [
  { a: T_GENE - 0.25, b: S(10) - 0.15 },
  { a: S(13) - 0.25, b: S(15) - 0.12 },
  { a: T_CAL - 0.3, b: S(19) - 0.15 },
  { a: T_SONS - 0.2, b: T_END + 0.2 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- component ---------- */
export const V56: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V56_FPS;
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / V56_FPS).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 6 * wob(t * 0.15, 1), y: 6 * wob(t * 0.15, 4) };
  const atP = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: top + h / 2 + (p.y - cam.y) * cam.s + dr.y });
  const at = (c: string): Pt => atP(mp(c));
  const atL = (ll: LL): Pt => atP(pl(ll));
  const ki = kingAt(t);
  const pa = panelA(t);

  type Ch = { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" };
  const chips: Ch[] = [];
  const dots: { p: Pt; k: number; pulse: number; tone?: "brick" }[] = [];

  /* Iran: gold when its king is on, a soft glow otherwise */
  const fathA = win(t, S(2) - 0.1, S(6) - 0.2, 0.4, 0.4);
  const iranGlow = 0.2 + 0.1 * Math.sin(t * 2.2) + 0.55 * ramp(t, Wd(2, "خودی") - 0.1, Wd(2, "خودی") + 0.3) * fathA;
  /* the Caucasus breaking off */
  const crA = ramp(t, T_CRACK1 - 0.05, T_CRACK1 + 0.7, Easing.in(Easing.quad));
  const crB = ramp(t, T_CRACK2 - 0.05, T_CRACK2 + 0.7, Easing.in(Easing.quad));
  if (fathA > 0.01) {
    if (t > T_WAR - 0.05) {
      chips.push({ key: "ru", p: at("russia"), text: "روسیه", an: "u", k: ramp(t, T_WAR - 0.05, T_WAR + 0.3, BACK) * fathA * (1 - ramp(t, T_HAREM - 0.4, T_HAREM)), big: 0, tone: "brick" });
      // «رها کرده بود»: the front is simply abandoned
      if (t > T_LEFT - 0.05) chips.push({ key: "left", p: atL([45.6, 42.2]), text: "جبهه: رها شد!", an: "c", k: ramp(t, T_LEFT - 0.05, T_LEFT + 0.3, BACK) * fathA * (1 - ramp(t, T_HAREM - 0.4, T_HAREM)), big: 1, tone: "brick" });
    }
    if (crA > 0.02) chips.push({ key: "gol", p: atL([46.4, 43.2 + 1.6 * crA]), text: "گلستان", an: "c", k: ramp(t, T_CRACK1 + 0.1, T_CRACK1 + 0.45, BACK) * fathA, big: 1, tone: "brick" });
    if (crB > 0.02) chips.push({ key: "trk", p: atL([44.2, 40.0 + 1.4 * crB]), text: "ترکمنچای", an: "c", k: ramp(t, T_CRACK2 + 0.1, T_CRACK2 + 0.45, BACK) * fathA, big: 1, tone: "brick" });
    if (t > T_HAREM - 0.1) chips.push({ key: "harem", p: at("tehran"), text: "حرم‌سرا", an: "d", k: ramp(t, T_HAREM - 0.1, T_HAREM + 0.25, BACK) * fathA * (1 - ramp(t, S(5) - 0.2, S(5) + 0.1)), big: 1 });
  }
  /* the Mongols */
  const monA = win(t, T_HALF - 0.2, S(10) - 0.2, 0.2, 0.4);
  const monR = 2800 * ramp(t, T_HALF - 0.1, T_HALF + 1.4, Easing.inOut(Easing.cubic));
  const CITIES = ["beijing", "otrar", "bukhara", "samarkand", "urgench", "merv", "nishapur", "herat", "baghdad", "kyiv"];
  if (monA > 0.01) {
    CITIES.forEach((c, i) => {
      const t0 = T_CITIES - 0.1 + i * 0.1;
      const k = ramp(t, t0, t0 + 0.2) * monA;
      if (k > 0.01) dots.push({ p: at(c), k, pulse: (t - t0) / 0.7, tone: "brick" });
    });
    chips.push({ key: "mon", p: atL([78, 44]), text: "امپراتوری مغول", an: "c", k: ramp(t, T_HALF + 0.5, T_HALF + 0.85, BACK) * monA * (1 - pa), big: 1, tone: "brick" });
  }
  /* Morocco: the record book */
  const ismA = win(t, S(10) - 0.1, T_SIM - 0.1, 0.3, 0.3);
  /* Egypt: the harem that stretches */
  const ramA = win(t, S(19) - 0.1, T_SONS, 0.3, 0.3);
  if (ramA > 0.01) chips.push({ key: "hEg", p: at("harem_eg"), text: "حرم‌سرا", an: "c", k: ramp(t, Wd(20, "حرم‌سرای") - 0.1, Wd(20, "حرم‌سرای") + 0.25, BACK) * ramA, big: 1 });
  /* the end: question marks */
  const endA = ramp(t, T_END + 0.2, T_END + 0.6);
  NEXTQ.forEach((c, i) => {
    const t0 = T_Q + i * 0.11;
    const k = ramp(t, t0, t0 + 0.3, BACK);
    if (k > 0.01) { chips.push({ key: `q${i}`, p: at(c), text: "؟", an: "u", k, big: 1 }); dots.push({ p: at(c), k: ramp(t, t0 - 0.1, t0 + 0.1), pulse: (t - t0) / 0.8 }); }
  });

  // capitals: the active king's dot pulses
  KINGS.forEach((kg) => {
    const k = win(t, S(kg.line) + 0.3, kg.end - 0.2, 0.2, 0.3);
    if (k > 0.01) dots.push({ p: at(kg.c), k, pulse: ((t - S(kg.line) - 0.3) % 1.6) / 0.9 });
    if (endA > 0) dots.push({ p: at(kg.c), k: endA * 0.9, pulse: 0 });
  });

  const mapTop = top + h / 2 - cam.y * cam.s;
  const edge = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - Math.max(560, top, mapTop)) / 120) * cl((Math.min(1460, top + h) - p.y) / 120);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * edge(body(c)) * (1 - 0.85 * pa) })).filter((c) => c.k > 0.01);
  const band = cl((SH - h) / 160);
  const babyR = 22 + 12 * cl((cam.s - 0.25) / 0.75);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <clipPath id="v56mc"><circle cx={mp("karakorum").x} cy={mp("karakorum").y} r={monR} /></clipPath>
          </defs>
          {monA > 0.01 && (
            <path d={polyD(MONGOL)} clipPath="url(#v56mc)" fill={`rgba(208,100,63,${0.36 * monA})`} stroke={`rgba(255,170,130,${0.9 * monA})`} strokeWidth={3 / cam.s} strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 ${6 / cam.s}px rgba(208,100,63,.8))` }} />
          )}
          <path d={IRAN.d} transform={`translate(${IRAN_SHIFT.x} ${IRAN_SHIFT.y})`} fill={`rgba(255,196,84,${0.12 + 0.34 * Math.min(1, iranGlow)})`} stroke="#fff"
            strokeWidth={(2.6 / cam.s) * 1.2} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${(2.6 / cam.s) * 3}px rgba(255,196,84,${0.45 + 0.4 * Math.min(1, iranGlow)}))` }} />
          {fathA > 0.01 && [{ d: PIECE_A, k: crA, dx: -30, dy: -190, rot: -6 }, { d: PIECE_B, k: crB, dx: -10, dy: -150, rot: 4 }].map((pc, i) => {
            const c0 = pl(pc.d[Math.floor(pc.d.length / 2)]);
            const col = pc.k > 0.05 ? `rgba(208,100,63,${0.5 * fathA})` : `rgba(255,196,84,${(0.12 + 0.34 * Math.min(1, iranGlow)) * fathA})`;
            return (
              <g key={i} transform={`translate(${pc.dx * pc.k} ${pc.dy * pc.k}) rotate(${pc.rot * pc.k} ${c0.x} ${c0.y})`} opacity={fathA * (1 - 0.35 * pc.k)}>
                <path d={polyD(pc.d)} fill={col} stroke={pc.k > 0.05 ? "rgba(255,170,130,.95)" : "#fff"} strokeWidth={(2.2 / cam.s) * 1.2} strokeLinejoin="round" strokeDasharray={pc.k > 0.05 ? undefined : `${8 / cam.s} ${5 / cam.s}`} />
              </g>
            );
          })}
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
        {/* Russian push into the Caucasus */}
        {fathA > 0.01 && t > T_WAR - 0.1 && [[[43.6, 47.8], [44.3, 43.4]], [[47.4, 47.3], [47.9, 43.6]]].map((ab, i) => (
          <WarArrow key={i} a={atL(ab[0] as LL)} b={atL(ab[1] as LL)} p={ramp(t, T_WAR - 0.05 + i * 0.12, T_WAR + 0.55 + i * 0.12, IO)} alpha={fathA * (1 - ramp(t, T_HAREM - 0.4, T_HAREM))} />
        ))}
        {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
        {dots.map((d, i) => <Dot key={i} {...d} />)}
        {/* harems */}
        {SWARMS.map((sw, si) => {
          const a = win(t, sw.t0, sw.until, 0.05, 0.35);
          if (a <= 0.01) return null;
          const o = mp(sw.c);
          return (
            <g key={si} opacity={a}>
              {Array.from({ length: sw.n }, (_, i) => {
                const ti = sw.t0 + (i / sw.n) * 0.85;
                const k = ramp(t, ti, ti + 0.18);
                if (k <= 0) return null;
                const rr = sw.r * Math.sqrt((i + 0.5) / sw.n), an = i * 2.39996;
                const p = atP({ x: o.x + Math.cos(an) * rr * (sw.sx ?? 1), y: o.y + Math.sin(an) * rr * (sw.sy ?? 1) });
                return <circle key={i} cx={p.x} cy={p.y} r={2.6 + 1.2 * rnd(i)} fill="#FFDCA0" opacity={(0.55 + 0.45 * Math.sin(t * 3 + i)) * k} />;
              })}
            </g>
          );
        })}
        {/* crowns on every capital */}
        {KINGS.map((kg, i) => {
          const drop = ramp(t, -0.35 + i * 0.14, 0.15 + i * 0.14, Easing.bounce);
          const active = ki === i ? win(t, S(kg.line) - 0.2, kg.end - 0.1, 0.3, 0.3) : 0;
          const size = (t < S(2) ? 66 : 40) + 40 * active + 26 * endA;
          const p = at(kg.c);
          const y = p.y - size * 0.62 - (1 - drop) * 260;
          return (
            <use key={i} href="#v56crown" x={p.x - size / 2} y={y - size * 0.4 + 3 * Math.sin(t * 2 + i)} width={size} height={size * 0.8}
              opacity={drop * (1 - 0.85 * pa) * edge({ x: p.x, y: Math.max(y, 600) })} />
          );
        })}
        {/* baby fountains */}
        {FOUNTS.map((fn, fi) => {
          const a = win(t, fn.t0, fn.until, 0.05, 0.35);
          if (a <= 0.01) return null;
          const o = mp(fn.c), po = atP(o);
          return (
            <g key={fi} opacity={a * (1 - 0.9 * pa)}>
              {Array.from({ length: fn.n }, (_, i) => {
                const ti = fn.t0 + (i / fn.n) * fn.dur;
                const u = ramp(t, ti, ti + 0.55, LIN);
                if (u <= 0) return null;
                const rr = fn.r * (0.35 + 0.65 * Math.sqrt(rnd(i * 3 + fi))), an = i * 2.39996 + fi;
                const tg = atP({ x: o.x + Math.cos(an) * rr * (fn.sx ?? 1), y: o.y + Math.sin(an) * rr * (fn.sy ?? 1) });
                const x = po.x + (tg.x - po.x) * u, y = po.y + (tg.y - po.y) * u - Math.sin(Math.PI * u) * (90 + 80 * rnd(i));
                const land = ramp(t, ti + 0.5, ti + 0.75, BACK);
                const sz = babyR * (0.55 + 0.45 * Math.min(1, u * 2)) * (u >= 1 ? 0.9 + 0.1 * land : 1);
                const bob = u >= 1 ? 2 * Math.sin(t * 3 + i) : 0;
                return <use key={i} href="#v56baby" x={x - sz / 2} y={y - sz / 2 + bob} width={sz} height={sz * 1.1}
                  transform={`rotate(${(1 - u) * 300 * (rnd(i) - 0.5) + 8 * Math.sin(t * 2 + i)} ${x} ${y})`} />;
              })}
            </g>
          );
        })}
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} stretch={key === "hEg" ? [1 + 1.2 * ramp(t, T_WIDE - 0.05, T_WIDE + 0.35, BACK), 1 + 0.9 * ramp(t, T_LONG - 0.05, T_LONG + 0.35, BACK)] : undefined} />)}
      {/* the pump (Fath-Ali Shah) */}
      {(() => {
        const a = win(t, T_PUMP_IN - 0.05, S(6) + 0.25, 0.3, 0.3);
        if (a <= 0.01) return null;
        const p = at("tehran");
        return <Medal x={p.x} y={p.y - 150} size={300} k={ramp(t, T_PUMP_IN - 0.05, T_PUMP_IN + 0.35, BACK) * a} t={t}><Pump t={t} amp={0.35 + 0.65 * ramp(t, T_PUMP - 0.15, T_PUMP + 0.1)} /></Medal>;
      })()}
      {/* the record book (Moulay Ismail) */}
      {ismA > 0.01 && t > T_BOOK - 0.1 && (() => {
        const p = at("meknes");
        const k = ramp(t, T_BOOK - 0.1, T_BOOK + 0.3, BACK) * ismA * (1 - ramp(t, Wd(12, "۵۰۰") - 0.3, Wd(12, "۵۰۰")));
        return k > 0.01 && <Medal x={p.x + 250} y={p.y - 40} size={240} k={k} t={t} label="کتاب گینس"><Book t={t} /></Medal>;
      })()}
      {/* the horseshoe (Augustus) */}
      {(() => {
        const a = win(t, T_HS - 0.1, T_CAL - 0.3, 0.3, 0.3);
        if (a <= 0.01) return null;
        const p = at("warsaw");
        return <Medal x={p.x - 230} y={p.y + 30} size={250} k={ramp(t, T_HS - 0.1, T_HS + 0.3, BACK) * a} t={t}
          label={t > T_SNAP + 0.15 ? "نعل اسب رو با دست می‌شکست!" : undefined}><Horseshoe t={t} snap={T_SNAP} /></Medal>;
      })()}
      {/* panels */}
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <GenePanel t={t} />
      <SimPanel t={t} />
      <CalendarPanel t={t} />
      <SonsPanel t={t} />
      <HookTitle t={t} />
      {KINGS.map((kg) => <Card key={kg.line} d={kg} t={t} />)}
      <RecordStamp t={t} />
      <EndTitle t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v56/mix-norm.wav")} />}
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
      <Img src={staticFile("v56/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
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
      <circle cx={p.x} cy={p.y} r={7} fill={tone === "brick" ? "#FFC2A8" : "#fff4d6"} stroke="rgba(120,70,10,.6)" strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 6px rgba(${ring},.95))` }} />
    </g>
  );
};
const Leader: React.FC<{ p: Pt; an: An; k: number }> = ({ p, an, k }) => {
  const d = 24 * Math.min(1, k);
  const [dx, dy] = an === "u" ? [0, -d] : an === "d" ? [0, d] : an === "l" ? [-d, 0] : [d, 0];
  return <line x1={p.x + dx * 0.3} y1={p.y + dy * 0.3} x2={p.x + dx} y2={p.y + dy} stroke="rgba(255,226,160,.9)" strokeWidth={1.8} opacity={Math.min(1, k)} />;
};
/** a red army arrow, drawn from a to b up to p */
const WarArrow: React.FC<{ a: Pt; b: Pt; p: number; alpha: number }> = ({ a, b, p, alpha }) => {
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
/** big = gold Estedad name, else a place label; an "c" = centred on (x, y); tone brick = the other side */
const Chip: React.FC<{ x: number; y: number; text: string; an: An | "c"; k: number; big: number; t: number; tone?: "brick"; stretch?: [number, number] }> = ({ x, y, text, an, k, big, t, tone, stretch }) => {
  const fs = big ? 46 : 34;
  const off = an === "c" ? 0 : 24;
  const [tx, ty, ox, oy] = an === "u" ? ["-50%", "-100%", 0, -off] : an === "d" ? ["-50%", "0%", 0, off] : an === "l" ? ["-100%", "-50%", -off, 0] : an === "r" ? ["0%", "-50%", off, 0] : ["-50%", "-50%", 0, 0];
  const edgeC = tone === "brick" ? "rgba(255,150,110," : "rgba(242,184,96,";
  return (
    <div dir="rtl" style={{
      position: "absolute", left: x + ox, top: y + oy + 3 * Math.sin(t * 1.7 + x * 0.01),
      transform: `translate(${tx}, ${ty}) translateY(${(1 - Math.min(1, k)) * 14}px) scale(${0.7 + 0.3 * k})${stretch ? ` scale(${stretch[0]}, ${stretch[1]})` : ""}`,
      transformOrigin: an === "u" ? "50% 100%" : an === "d" ? "50% 0%" : an === "l" ? "100% 50%" : an === "r" ? "0% 50%" : "50% 50%",
      opacity: Math.min(1, k), whiteSpace: "nowrap", padding: `${fs * 0.12}px ${fs * 0.45}px ${fs * 0.2}px`, borderRadius: fs * 0.38,
      background: tone === "brick" ? "rgba(40,12,6,.88)" : "rgba(20,12,6,.86)", border: `1.5px solid ${edgeC}${big ? 0.9 : 0.6})`,
      boxShadow: `0 0 ${big ? 26 : 12}px ${edgeC}${big ? 0.35 : 0.15}), 0 8px 20px rgba(0,0,0,.55)`,
      fontFamily: big ? FA_T : FA_UI, fontWeight: big ? 900 : 700, fontSize: fs, lineHeight: 1.2, color: tone === "brick" ? "#FFB79A" : big ? GOLD : INK,
    }}>{text}</div>
  );
};

/* ---------- symbols ---------- */
const DEFS = (
  <defs>
    <linearGradient id="v56g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <symbol id="v56crown" viewBox="-32 -26 64 52">
      <path d="M-26,12 L-28,-12 L-13,1 L0,-19 L13,1 L28,-12 L26,12 Z" fill="url(#v56g)" stroke="#6b3d10" strokeWidth={2} strokeLinejoin="round" />
      <rect x={-27} y={11} width={54} height={10} rx={3} fill="url(#v56g)" stroke="#6b3d10" strokeWidth={2} />
      {[[-28, -12], [0, -19], [28, -12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#FFF3D0" stroke="#6b3d10" strokeWidth={1.5} />)}
      <circle cx={0} cy={16} r={3} fill="#D0643F" />
    </symbol>
    <symbol id="v56baby" viewBox="-20 -22 40 44">
      <circle cx={0} cy={3} r={15} fill="#FFE3B0" stroke="#B9772E" strokeWidth={2} />
      <path d="M-1,-11 C-6,-19 5,-21 4,-15 C3,-12 0,-13 1,-15" fill="none" stroke="#B9772E" strokeWidth={2.4} strokeLinecap="round" />
      <circle cx={-5.5} cy={1} r={2} fill="#4a2a10" /><circle cx={5.5} cy={1} r={2} fill="#4a2a10" />
      <circle cx={-9} cy={7} r={2.8} fill="rgba(230,120,80,.45)" /><circle cx={9} cy={7} r={2.8} fill="rgba(230,120,80,.45)" />
      <circle cx={0} cy={10} r={4} fill="#F2B860" stroke="#8a5520" strokeWidth={1.3} />
    </symbol>
    <symbol id="v56man" viewBox="-11 -13 22 26">
      <circle cx={0} cy={-6} r={4.6} fill="currentColor" />
      <path d="M-8.5,11 Q-8.5,0 0,0 Q8.5,0 8.5,11 Z" fill="currentColor" />
    </symbol>
  </defs>
);
const LINE = { fill: "none", stroke: "url(#v56g)", strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const FILL = "rgba(242,184,96,.14)";

/** a round gold medallion on the map holding a line icon */
const Medal: React.FC<{ x: number; y: number; size: number; k: number; t: number; label?: string; children: React.ReactNode }> = ({ x, y, size, k, t, label, children }) => (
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
        background: "rgba(20,12,6,.9)", border: "1.5px solid rgba(242,184,96,.7)", fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: INK,
      }}>{label}</div>
    )}
  </div>
);
/** an old cast-iron hand pump, its handle going up and down */
const Pump: React.FC<{ t: number; amp: number }> = ({ t, amp }) => {
  const ph = Math.sin(t * Math.PI * 2 * 3.4);
  const a = -10 + 24 * amp * ph;
  const rod = 7 * amp * ph;
  return (
    <g>
      {amp > 0.05 && [0, 1, 2].map((i) => {
        const u = (t * 2.8 + i / 3) % 1;
        return <path key={i} d={`M161,${122 + u * 52} q-5,8 0,11 q5,-3 0,-11 Z`} fill="#FFF3D0" opacity={amp * (1 - u) * 0.9} />;
      })}
      <path d="M54,182 L146,182 L138,168 L62,168 Z" {...LINE} fill={FILL} />
      <rect x={80} y={78} width={40} height={90} rx={8} {...LINE} fill={FILL} />
      <path d="M80,100 L120,100 M80,148 L120,148" {...LINE} strokeWidth={3} />
      <path d="M120,92 L152,92 Q166,92 166,106 L166,118 L156,118 L156,108 Q156,104 152,104 L120,104" {...LINE} fill={FILL} />
      <rect x={74} y={66} width={52} height={12} rx={4} {...LINE} fill={FILL} />
      <line x1={100} y1={66} x2={100} y2={46 + rod} {...LINE} strokeWidth={5} />
      <g transform={`rotate(${a} 104 48)`}>
        <path d="M104,48 L36,30" {...LINE} strokeWidth={8} />
        <circle cx={32} cy={29} r={8} fill="url(#v56g)" stroke="#6b3d10" strokeWidth={1.5} />
        <circle cx={104} cy={48} r={6} fill="url(#v56g)" stroke="#6b3d10" strokeWidth={1.5} />
      </g>
      {[0, 1].map((i) => <path key={i} d={`M${18 - i * 10},${ph > 0 ? 58 : 14} q${-8},${ph > 0 ? -10 : 10} 0,${ph > 0 ? -20 : 20}`} {...LINE} strokeWidth={3} opacity={0.6 * amp} />)}
    </g>
  );
};
/** a fat gold record book */
const Book: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`rotate(${-8 + 3 * Math.sin(t * 1.5)} 100 100)`}>
    <path d="M52,46 L140,40 L150,150 L62,158 Z" {...LINE} fill="rgba(242,184,96,.22)" />
    <path d="M52,46 L44,52 L54,164 L62,158" {...LINE} fill={FILL} />
    <path d="M54,164 L146,158" {...LINE} strokeWidth={3} />
    <path d="M98,78 l7,14 l15,2 l-11,10 l3,15 l-14,-7 l-13,8 l2,-15 l-11,-10 l15,-3 Z" fill="url(#v56g)" stroke="#6b3d10" strokeWidth={1.5} />
    <path d="M72,132 L132,127" {...LINE} strokeWidth={3} />
  </g>
);
/** a horseshoe, strained and then snapped on «قوی» */
const Horseshoe: React.FC<{ t: number; snap: number }> = ({ t, snap }) => {
  const strain = ramp(t, snap - 0.7, snap, Easing.in(Easing.quad));
  const br = ramp(t, snap, snap + 0.35, BACK);
  const sh = (1 - br) * strain * 3 * Math.sin(t * 70);
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * 16 * br} ${6 * br}) rotate(${side * (6 * strain + 30 * br)} 100 150)`}>
      <path d={side < 0 ? "M62,52 C58,112 74,146 100,150" : "M138,52 C142,112 126,146 100,150"} fill="none" stroke="url(#v56g)" strokeWidth={22} strokeLinecap="butt" />
      <path d={side < 0 ? "M62,52 C58,112 74,146 100,150" : "M138,52 C142,112 126,146 100,150"} fill="none" stroke="rgba(60,30,8,.55)" strokeWidth={3} strokeDasharray="2 16" />
    </g>
  );
  return (
    <g transform={`rotate(${sh} 100 100)`}>
      {half(-1)}{half(1)}
      {br > 0 && br < 1 && [0, 1, 2, 3, 4].map((i) => {
        const an = -Math.PI / 2 + (i - 2) * 0.5;
        return <line key={i} x1={100 + Math.cos(an) * 14} y1={150 + Math.sin(an) * 14} x2={100 + Math.cos(an) * (24 + 30 * br)} y2={150 + Math.sin(an) * (24 + 30 * br)} {...LINE} strokeWidth={3.5} opacity={1 - br} />;
      })}
    </g>
  );
};

/* ---------- hook ---------- */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.2, S(1) + 0.05, 0.3, 0.3);
  const b = win(t, S(1) - 0.05, S(2) - 0.05, 0.25, 0.3);
  const k1 = ramp(t, -0.25, 0.15, BACK), k2 = ramp(t, 0.15, 0.55, BACK);
  const pill = ramp(t, Wd(1, "سخته") - 0.05, Wd(1, "سخته") + 0.25, BACK);
  const n = 1170 * ramp(t, Wd(1, "رکوردهایی"), Wd(1, "سخته") - 0.15, Easing.inOut(Easing.cubic));
  return (
    <>
      {a > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 150, lineHeight: 1.1, transform: `scale(${0.8 + 0.2 * k1})`, ...goldText }}>حشری‌ترین</div>
          <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 62, color: "#fff", opacity: Math.min(1, k2), transform: `translateY(${(1 - Math.min(1, k2)) * 16}px)`, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>
            پادشاه‌های تاریخ کیا بودن؟
          </div>
        </div>
      )}
      {b > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center", opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>
          <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 52, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>رکورد فقط یه پادشاه:</div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
            <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 150, lineHeight: 1.15, ...goldText, transform: `rotate(${pill > 0 ? 0 : 1.2 * Math.sin(t * 40)}deg)` }}>{FAN(n)}</div>
            <div style={{
              padding: "2px 34px 12px", borderRadius: 18, background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#C98A3F 100%)",
              boxShadow: "0 10px 30px rgba(0,0,0,.55), 0 0 40px rgba(242,184,96,.45)", fontFamily: FA_T, fontWeight: 900, fontSize: 84, lineHeight: 1.2, color: "#1A0F06",
              opacity: Math.min(1, pill * 1.5), transform: `rotate(-5deg) scale(${pill > 0 ? 1.7 - 0.7 * pill : 0})`,
            }}>بچه!</div>
          </div>
        </div>
      )}
    </>
  );
};

/* ---------- king card ---------- */
const Row: React.FC<{ t: number; at: number; label: string; children: React.ReactNode }> = ({ t, at, label, children }) => {
  const k = ramp(t, at - 0.05, at + 0.35, BACK);
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 14, fontFamily: FA_UI, lineHeight: 1.32, opacity: Math.min(1, k), transform: `translateX(${(1 - Math.min(1, k)) * 26}px)` }}>
      <span style={{ fontWeight: 700, fontSize: 30, color: GOLD, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ fontWeight: 900, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{children}</span>
    </div>
  );
};
const Card: React.FC<{ d: King; t: number }> = ({ d, t }) => {
  const a0 = S(d.line) - 0.3, a1 = d.end - 0.38;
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
        <div style={{ display: "inline-block", fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: "#1A0F06", padding: "2px 22px 6px", borderRadius: 999, background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)" }}>
          رتبه {FA(d.rank)}
        </div>
        <div style={{ height: d.fs * 1.14, position: "relative", marginTop: 2 }}>
          {nk > 0 ? (
            <div style={{ clipPath: `inset(-20% -2% -20% ${(1 - nk) * 100}%)`, fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, whiteSpace: "nowrap", ...goldText }}>{d.name}</div>
          ) : (
            <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, color: "rgba(242,184,96,.3)", letterSpacing: 6 }}>؟؟؟</div>
          )}
        </div>
        <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 32, lineHeight: 1.3, color: "rgba(251,235,203,.85)", opacity: nk }}>{d.sub}</div>
        <div style={{ marginTop: 6 }}>
          {d.rows.map((r) => <Row key={r.label} t={t} at={r.at} label={r.label}>{r.val(t)}</Row>)}
        </div>
      </div>
      <Portrait src={d.img} pos={d.pos} t={t} at={d.nameAt} />
    </div>
  );
};
/** arched gold frame: a «؟» until the name is said, then it flips to the portrait */
const Portrait: React.FC<{ src: string; pos: string; t: number; at: number }> = ({ src, pos, t, at }) => {
  const fl = ramp(t, at - 0.2, at + 0.2, IO);
  const sx = Math.max(0.02, Math.abs(Math.cos(fl * Math.PI)));
  return (
    <div style={{ width: 238, height: 322, position: "relative", flex: "none", transform: `scaleX(${sx}) rotate(${0.8 * Math.sin(t * 1.3)}deg)` }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: "119px 119px 16px 16px", overflow: "hidden", background: "radial-gradient(circle at 50% 35%, #3d2611 0%, #1c1209 70%)",
        boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 34px rgba(0,0,0,.6)",
      }}>
        {fl >= 0.5 ? (
          <Img src={staticFile(`v56/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 190, color: "rgba(242,184,96,.55)", paddingBottom: 30 }}>؟</div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.45) 100%)" }} />
      </div>
    </div>
  );
};
/** «رکورددار» seal slammed onto Moulay Ismail's portrait */
const RecordStamp: React.FC<{ t: number }> = ({ t }) => {
  const kg = KINGS[2];
  const k = ramp(t, T_RECORD - 0.05, T_RECORD + 0.2, Easing.in(Easing.quad));
  const out = ramp(t, kg.end - 0.63, kg.end - 0.38, IO);
  if (k <= 0 || out >= 1) return null;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 210, top: 470, width: 196, height: 196, borderRadius: "50%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      border: "5px solid #D0643F", boxShadow: "inset 0 0 0 4px rgba(14,8,5,.9), inset 0 0 0 7px #D0643F", background: "rgba(40,12,6,.82)",
      color: "#FFB79A", fontFamily: FA_T, fontWeight: 900, textAlign: "center", lineHeight: 1.1,
      opacity: Math.min(1, k * 1.5) * (1 - out), transform: `rotate(-14deg) scale(${2.2 - 1.2 * k})`,
    }}>
      <div style={{ fontSize: 22, fontFamily: FA_UI }}>رکورد رسمی</div>
      <div style={{ fontSize: 40 }}>بیشترین</div>
      <div style={{ fontSize: 40 }}>بچه</div>
    </div>
  );
};

/* ---------- panels in the free band ---------- */
const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number }> = ({ a, children, top = 690, height = 540 }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`,
    background: "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))", border: "1.5px solid rgba(242,184,96,.55)",
    boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
  }}>{children}</div>
);
/** genetics: 16 million men, 1 in 200 */
const GenePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[0].a, PANELS[0].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const one = ramp(t, T_ONE - 0.05, T_ONE + 0.3, BACK);
  const link = ramp(t, T_LINK - 0.05, T_LINK + 0.6, IO);
  const GI = 137; // the chosen one (row 6, col 17)
  const cx = (i: number) => 960 - 70 - (i % 20) * 43.5, cy = (i: number) => 176 + Math.floor(i / 20) * 29;
  return (
    <>
      <Panel a={a}>
        <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
          {DEFS}
          {/* a turning double helix */}
          <g transform="translate(830 92)">
            {Array.from({ length: 11 }, (_, i) => {
              const y = -62 + i * 12.4, ph = t * 3 + i * 0.6, x1 = 30 * Math.sin(ph), x2 = -x1;
              return <g key={i}><line x1={x1} y1={y} x2={x2} y2={y} stroke="rgba(242,184,96,.45)" strokeWidth={2.5} />
                <circle cx={x1} cy={y} r={4 + 1.5 * Math.cos(ph)} fill={GOLD} /><circle cx={x2} cy={y} r={4 - 1.5 * Math.cos(ph)} fill="#FFE2A6" /></g>;
            })}
          </g>
          {Array.from({ length: 200 }, (_, i) => {
            const ti = T_GRID - 0.1 + ((i % 20) + Math.floor(i / 20)) * 0.022;
            const k = ramp(t, ti, ti + 0.2, BACK);
            if (k <= 0) return null;
            const gold = i === GI ? one : 0;
            const s = 24 * Math.min(1.2, k) * (1 + 0.45 * gold);
            return <use key={i} href="#v56man" x={cx(i) - s / 2} y={cy(i) - s / 2} width={s} height={s * 1.18}
              style={{ color: gold > 0.01 ? GOLD : "rgba(251,235,203,.38)" }} />;
          })}
          {one > 0.01 && <use href="#v56crown" x={cx(GI) - 17} y={cy(GI) - 44} width={34} height={27} opacity={Math.min(1, one)} />}
          {one > 0.01 && <circle cx={cx(GI)} cy={cy(GI) + 2} r={22 + 10 * Math.sin(t * 5)} fill="none" stroke={`rgba(255,214,140,${0.7 * Math.min(1, one)})`} strokeWidth={2.5} />}
        </svg>
        <div style={{ position: "absolute", right: 150, top: 28, textAlign: "right" }}>
          <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: GOLD, opacity: ramp(t, T_GENE - 0.1, T_GENE + 0.3) }}>تحقیقات ژنتیکی:</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, opacity: ramp(t, T_16M - 0.1, T_16M + 0.2) }}>
            <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 84, lineHeight: 1.15, ...goldText }}>{count(t, T_16M - 0.05, 0, 16000000, 0.9, 1000)}</span>
            <span style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 44, color: INK }}>مرد</span>
          </div>
        </div>
        <div style={{
          position: "absolute", left: 40, bottom: 16, fontFamily: FA_UI, fontWeight: 900, fontSize: 40, color: "#1A0F06", padding: "2px 24px 8px", borderRadius: 16,
          background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", opacity: Math.min(1, one), transform: `scale(${0.6 + 0.4 * Math.min(1.1, one)})`,
        }}>از هر {FA(200)} نفر، {FA(1)} نفر</div>
      </Panel>
      {/* the gold thread from the chosen man up to Genghis' portrait */}
      {link > 0 && (
        <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: a }}>
          {(() => {
            const p0 = { x: 60 + cx(GI), y: 690 + cy(GI) - 20 }, p1 = { x: 204, y: 606 };
            const c = { x: (p0.x + p1.x) / 2, y: Math.min(p0.y, p1.y) - 40 };
            return <path d={`M${p0.x},${p0.y} Q${c.x},${c.y} ${p1.x},${p1.y}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - link} fill="none" stroke="#ffd98f" strokeWidth={4} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 7px rgba(255,190,80,.95))" }} />;
          })()}
        </svg>
      )}
    </>
  );
};
/** the computer simulation of Moulay Ismail's record */
const SimPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[1].a, PANELS[1].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const AMBER = "#FFC46B";
  const prog = ramp(t, T_SIM + 0.1, T_HOW + 0.45, LIN);
  const ok = ramp(t, T_OK - 0.05, T_OK + 0.25, Easing.in(Easing.quad));
  const pump = ramp(t, T_PUMP2 - 0.25, T_PUMP2 + 0.15, BACK);
  const line = (at: number, text: string, extra?: React.ReactNode) => {
    const k = ramp(t, at - 0.05, at + 0.35, LIN);
    if (k <= 0) return null;
    return (
      <div style={{ position: "relative", fontFamily: CODE, fontSize: 38, color: AMBER, lineHeight: 1.6, whiteSpace: "nowrap", textShadow: "0 0 10px rgba(255,180,80,.55)" }}>
        <span style={{ display: "inline-block", clipPath: `inset(-20% -2% -20% ${(1 - k) * 100}%)` }}>{text}{extra}</span>
      </div>
    );
  };
  return (
    <Panel a={a}>
      {/* title bar */}
      <div style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", background: "rgba(242,184,96,.16)", borderBottom: "1.5px solid rgba(242,184,96,.45)" }}>
        <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 26, color: INK, direction: "ltr" }}>SIMULATION.EXE</div>
        <div style={{ display: "flex", gap: 10 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 9, border: `2px solid ${GOLD}`, background: i === 0 ? GOLD : "none" }} />)}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 58, bottom: 0, background: "repeating-linear-gradient(180deg, rgba(255,196,107,.04) 0 2px, transparent 2px 6px)" }} />
      <div style={{ position: "absolute", right: 40, top: 84, left: 40 }}>
        {line(T_SIM - 0.05, "▪ شبیه‌سازی رکورد مولای اسماعیل")}
        {t > T_SIM && (
          <div style={{ display: "flex", alignItems: "center", gap: 18, margin: "8px 0 6px" }}>
            <div style={{ flex: 1, height: 26, borderRadius: 6, border: `2px solid ${AMBER}`, padding: 3 }}>
              <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 3, background: `repeating-linear-gradient(90deg, ${AMBER} 0 14px, rgba(255,196,107,.5) 14px 18px)` }} />
            </div>
            <div style={{ fontFamily: CODE, fontSize: 34, color: AMBER, width: 110 }}>{FA(Math.round(prog * 100))}٪</div>
          </div>
        )}
        {line(T_HOW - 0.05, "▪ چطور ممکنه؟",<span style={{ opacity: t < T_32 && Math.floor(t * 3) % 2 === 0 ? 1 : 0 }}>▌</span>)}
        {t > T_32 - 0.05 && (
          <div style={{ display: "flex", gap: 40, marginTop: 6 }}>
            <div style={{ fontFamily: CODE, fontSize: 38, color: AMBER, lineHeight: 1.5 }}>مدت: <span style={{ fontFamily: FA_T, fontSize: 64, color: "#FFE2A6" }}>{count(t, T_32 - 0.05, 0, 32, 0.6)}</span> سال</div>
            {t > T_DAYS - 0.05 && <div style={{ fontFamily: CODE, fontSize: 38, color: AMBER, lineHeight: 1.5 }}>روز: <span style={{ fontFamily: FA_T, fontSize: 64, color: "#FFE2A6" }}>{count(t, T_DAYS - 0.05, 0, 11680, 0.9, 10)}</span></div>}
          </div>
        )}
      </div>
      {pump > 0.01 && (
        <div style={{ position: "absolute", left: 30, bottom: 18, width: 190, height: 190, opacity: Math.min(1, pump), transform: `scale(${0.5 + 0.5 * pump})` }}>
          <svg viewBox="0 0 200 200" width={190} height={190}>{DEFS}<Pump t={t} amp={1} /></svg>
        </div>
      )}
      {ok > 0 && (
        <div style={{
          position: "absolute", left: 300, bottom: 50, padding: "4px 30px 12px", borderRadius: 16, border: `5px solid ${GOLD}`, color: GOLD, background: "rgba(14,8,5,.85)",
          fontFamily: FA_T, fontWeight: 900, fontSize: 70, lineHeight: 1.2, opacity: Math.min(1, ok * 1.5), transform: `rotate(-8deg) scale(${2 - ok})`,
          boxShadow: "0 0 30px rgba(242,184,96,.45)",
        }}>ممکنه!</div>
      )}
    </Panel>
  );
};
/** a year of days, one baby per day */
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const CalendarPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[2].a, PANELS[2].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const CELL = 17, GAP = 3, MW = 7 * (CELL + GAP), MH = 5 * (CELL + GAP);
  const fill0 = T_CALFILL - 0.05, fillDur = T_ROW - fill0 + 0.1;
  let idx = 0;
  const total = Math.round(365 * ramp(t, fill0, fill0 + fillDur, LIN));
  const done = ramp(t, fill0 + fillDur, fill0 + fillDur + 0.3, BACK);
  return (
    <Panel a={a}>
      <div style={{ position: "absolute", right: 44, top: 22, textAlign: "right", fontFamily: FA_T, fontWeight: 900, fontSize: 58, lineHeight: 1.2 }}>
        <span style={{ ...goldText }}>{FA(365)} روز</span><span style={{ color: INK }}> = </span><span style={{ ...goldText }}>{FAN(total)} بچه</span>
      </div>
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DAYS.map((nd, m) => {
          const col = m % 4, row = Math.floor(m / 4);
          const x0 = 960 - 121 - (col + 1) * MW - col * 34, y0 = 130 + row * (MH + 40);
          return (
            <g key={m}>
              <text x={x0 + MW / 2} y={y0 - 8} textAnchor="middle" fontFamily={FA_UI} fontWeight={700} fontSize={22} fill="rgba(242,184,96,.75)">ماه {FA(m + 1)}</text>
              {Array.from({ length: nd }, (_, d) => {
                const i = idx++;
                const x = x0 + MW - (d % 7 + 1) * (CELL + GAP), y = y0 + Math.floor(d / 7) * (CELL + GAP);
                const on = i < total;
                return on
                  ? <use key={d} href="#v56baby" x={x - 1} y={y - 2} width={CELL + 2} height={(CELL + 2) * 1.1} />
                  : <rect key={d} x={x} y={y} width={CELL} height={CELL} rx={4} fill="none" stroke="rgba(242,184,96,.3)" strokeWidth={1.5} />;
              })}
            </g>
          );
        })}
      </svg>
      {done > 0 && (
        <div style={{
          position: "absolute", left: 40, top: 30, padding: "2px 26px 8px", borderRadius: 16, fontFamily: FA_UI, fontWeight: 900, fontSize: 40, color: "#1A0F06",
          background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", transform: `rotate(-4deg) scale(${0.5 + 0.5 * done})`, opacity: Math.min(1, done),
        }}>هر روز یکی!</div>
      )}
    </Panel>
  );
};
/** Ramesses' sons: twelve die of old age, the thirteenth gets the crown */
const SonsPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[3].a, PANELS[3].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const crown = ramp(t, T_THRONE - 0.05, T_THRONE + 0.45, Easing.bounce);
  const glow13 = ramp(t, T_13 - 0.1, T_13 + 0.3, BACK);
  return (
    <Panel a={a} top={720} height={500}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 24, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 54, lineHeight: 1.2, ...goldText }}>پسرهای ارشد رامسس</div>
      <svg width={960} height={500} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 13 }, (_, i) => {
          const x = 960 - 56 - i * 70, base = 370;
          const tin = T_SONS + i * 0.06;
          const k = ramp(t, tin, tin + 0.3, BACK);
          if (k <= 0) return null;
          const last = i === 12;
          const old = last ? 0 : ramp(t, T_OLD - 0.1 + i * 0.03, T_OLD + 0.25 + i * 0.03);
          const fall = last ? 0 : ramp(t, T_DIE - 0.05 + i * 0.06, T_DIE + 0.3 + i * 0.06, Easing.in(Easing.quad));
          const tomb = last ? 0 : ramp(t, T_DIE + 0.3 + i * 0.06, T_DIE + 0.55 + i * 0.06);
          const s13 = last ? 1 + 0.25 * glow13 : 1;
          return (
            <g key={i} transform={`translate(${x} ${base}) scale(${Math.min(1, k) * s13})`} opacity={Math.min(1, k)}>
              {tomb < 1 && (
                <g transform={`rotate(${-90 * fall + 6 * old} 0 0)`} opacity={1 - tomb}>
                  <Son old={old} t={t} />
                </g>
              )}
              {tomb > 0 && (
                <g opacity={tomb}>
                  <path d="M-17,0 L-17,-40 Q-17,-58 0,-58 Q17,-58 17,-40 L17,0 Z" fill="rgba(140,120,100,.35)" stroke="rgba(200,180,150,.7)" strokeWidth={2.5} />
                  <path d="M-8,-36 L8,-36 M0,-44 L0,-22" stroke="rgba(200,180,150,.6)" strokeWidth={2.5} />
                </g>
              )}
              {last && glow13 > 0 && <circle cx={0} cy={-62} r={58 + 6 * Math.sin(t * 5)} fill="none" stroke={`rgba(255,214,140,${0.75 * glow13})`} strokeWidth={3} />}
              {last && crown > 0 && <use href="#v56crown" x={-24} y={-150 - (1 - crown) * 140} width={48} height={38} />}
              <text x={0} y={34} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={24} fill={last ? GOLD : "rgba(251,235,203,.6)"}>{FA(i + 1)}</text>
            </g>
          );
        })}
      </svg>
      {crown > 0.5 && (
        <div style={{
          position: "absolute", left: 18, top: 112, padding: "2px 20px 8px", borderRadius: 16, fontFamily: FA_T, fontWeight: 900, fontSize: 44, color: "#1A0F06",
          background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", transform: `scale(${ramp(t, T_THRONE + 0.15, T_THRONE + 0.5, BACK)})`,
        }}>مرنپتاه</div>
      )}
    </Panel>
  );
};
/** a son of Pharaoh: nemes headdress and kilt; «old» turns him white-bearded with a cane */
const Son: React.FC<{ old: number; t: number }> = ({ old, t }) => {
  const g = old > 0.5 ? "rgba(220,210,190,.9)" : "url(#v56g)";
  return (
    <g transform={`translate(0 ${-2 * Math.abs(Math.sin(t * 2))})`}>
      <path d="M-14,-108 L14,-108 L22,-80 L-22,-80 Z" fill={g} stroke="#6b3d10" strokeWidth={1.5} />
      <circle cx={0} cy={-92} r={10} fill="#E8B27A" stroke="#6b3d10" strokeWidth={1.5} />
      {old > 0.01 && <path d="M-8,-86 Q0,-62 8,-86 Z" fill="#fff" opacity={old} />}
      <path d="M-14,-76 L14,-76 L11,-38 L-11,-38 Z" fill={FILL} stroke={g} strokeWidth={3} />
      <path d="M-13,-38 L13,-38 L17,-14 L-17,-14 Z" fill={g} stroke="#6b3d10" strokeWidth={1.5} />
      <path d="M-7,-14 L-8,0 M7,-14 L8,0" stroke={g} strokeWidth={4} strokeLinecap="round" />
      {old > 0.01 && <path d="M16,-50 L22,0 M16,-50 Q12,-56 8,-52" stroke="#d8c8a8" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={old} />}
    </g>
  );
};

/* ---------- the end ---------- */
const Typed: React.FC<{ t: number; a: number; b: number; children: React.ReactNode; style: React.CSSProperties }> = ({ t, a, b, children, style }) => {
  const k = ramp(t, a, b, LIN);
  if (k <= 0) return null;
  return <div style={{ display: "inline-block", clipPath: `inset(-20% -2% -20% ${(1 - k) * 100}%)`, ...style }}>{children}</div>;
};
const EndTitle: React.FC<{ t: number }> = ({ t }) => {
  const a0 = T_END - 0.05;
  if (t < a0) return null;
  const box = ramp(t, S(LAST) - 0.15, S(LAST) + 0.25, BACK);
  const b0 = S(23) - 0.05;
  return (
    <>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
        <Typed t={t} a={a0} b={a0 + 0.45} style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 130, lineHeight: 1.15, ...goldText }}>پارت {FA(2)}</Typed>
        <div />
        <Typed t={t} a={a0 + 0.4} b={a0 + 0.8} style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 50, lineHeight: 1.4, color: INK, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>تو راهه…</Typed>
        <div />
        <Typed t={t} a={b0} b={b0 + 0.6} style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 62, lineHeight: 1.35, color: GOLD, textShadow: "0 4px 20px rgba(0,0,0,.7)" }}>رتبه‌ی بعدی مال کدوم کشوره؟</Typed>
      </div>
      <div dir="rtl" style={{
        position: "absolute", left: 90, right: 90, top: 1350, height: 104, borderRadius: 52, display: "flex", alignItems: "center", gap: 22, padding: "0 30px",
        background: "rgba(20,12,6,.9)", border: "2px solid rgba(242,184,96,.75)", boxShadow: "0 0 30px rgba(255,186,84,.3)",
        opacity: Math.min(1, box), transform: `translateY(${(1 - Math.min(1, box)) * 30}px) scale(${0.9 + 0.1 * box})`,
      }}>
        <div style={{ width: 58, height: 58, borderRadius: 29, border: `2.5px solid ${GOLD}`, background: "radial-gradient(circle at 50% 38%, #F2B860 0 22%, transparent 23%), radial-gradient(circle at 50% 100%, #F2B860 0 45%, transparent 46%)", flex: "none" }} />
        <div style={{ flex: 1, fontFamily: FA_UI, fontWeight: 700, fontSize: 40, color: "rgba(251,235,203,.55)", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 4, height: 44, background: GOLD, opacity: Math.floor(t * 2.4) % 2 === 0 ? 1 : 0 }} />کدوم کشور؟ کامنت کن…
        </div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 36, color: GOLD }}>ارسال</div>
      </div>
    </>
  );
};

/* ---------- logo + captions ---------- */
const Logo: React.FC = () => (
  <div style={{ position: "absolute", left: 38, top: 96, width: 112, display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.55 }}>
    <Img src={staticFile("v56/logo-mark.png")} style={{ width: 90, height: 75, filter: "drop-shadow(0 0 3px rgba(0,0,0,.6))" }} />
    <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 22, letterSpacing: 1.2, color: "#fff", marginTop: 2, textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>Agarlogy</div>
  </div>
);
const KW = ["فتحعلی‌شاه", "قاجار", "چنگیز", "مغول", "مولای", "اسماعیل", "آگوستوس", "قوی", "رامسس", "تلمبه", "حرم‌سرا", "گینس", "۱۰۰۰", "۲۶۰", "۲۰۰۰", "۱۶", "۲۰۰", "۵۰۰", "۱۱۷۰", "۳۲", "۳۶۵", "۳۸۲", "۱۶۰", "۱۲"];
const isKW = (w: string) => KW.some((k) => norm(w) === k || norm(w).startsWith(k));
type Chunk = { words: { w: string; s: number; e: number; kw: boolean }[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  LINES.slice(1, LAST).forEach((ln) => {
    const timed = ln.words.map((w) => ({ ...w, kw: isKW(w.w) }));
    for (let i = 0; i < timed.length; ) {
      let j = i + 1, chars = timed[i].w.length;
      while (j < timed.length && j - i < 4 && chars + timed[j].w.length < 22 && !/[.،؛؟:!…]$/.test(timed[j - 1].w)) { chars += timed[j].w.length; j++; }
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
            {w.w.replace(/[«»:…!؛]/g, "").replace(/[،.]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- look frames ---------- */
export const V56_LOOK: number[] = [
  0.05,                        // first frame: title + crowns
  Wd(1, "سخته") + 0.35,        // hook: 1170 + «بچه!» + babies
  T_WAR + 0.7,                 // Russian arrows on the Caucasus
  Wd(4, "۲۶۰") + 1.0,          // harem swarm + babies around Tehran
  T_CRACK2 + 0.6,              // the Caucasus breaks off
  T_PUMP + 0.4,                // the pump
  T_CITIES + 0.6,              // the Mongol empire
  T_LINK + 0.7,                // 1 in 200
  T_RECORD + 0.5,              // the record stamp + book
  Wd(12, "۱۱۷۰") + 1.3,        // baby flood in Morocco
  T_OK + 0.4,                  // simulation: «ممکنه!»
  T_SNAP + 0.5,                // the horseshoe snaps
  T_ROW + 0.4,                 // 365 days of babies
  T_WIDE + 0.6,                // the stretched harem
  T_THRONE + 0.5,              // the 13th son crowned
  T_Q + 1.0,                   // the end: question marks
  TOTAL - 0.1,                 // last frame
];
