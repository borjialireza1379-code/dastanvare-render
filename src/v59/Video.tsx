import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import IRAN from "./iran.json";
import MG from "./mapgeo.json";
import VO from "./vo.json";

// v59 · Agarlogy short · «حشری‌ترین پادشاه‌های تاریخ، پارت ۲» (the user's text + Gemini take, tempo 1.25).
// Same look and parts as v56 (satellite map + brown/gold rank card + real portraits + literal comic motion):
// Khosrow II's two harems and the Roman arrows, Emperor Wu's sheep cart among the palace doors (bamboo + salt),
// Sultan Ibrahim's scale and the sacks in the Bosphorus, Sobhuza II's 1000 grandchildren turning into a city,
// Ibn Saud's marriage threads across Arabia and the chain of his sons who became kings. Self-contained for the GitHub render.
export const V59_FPS = 30;
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const TOTAL = VO.total + 0.4;
export const V59_FRAMES = Math.ceil(TOTAL * V59_FPS);
const SW = 1080, SH = 1920;

const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
if (typeof window !== "undefined") {
  const h = delayRender("v59 fonts");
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
const GOLD = "#F2B860", INK = "#FBEBCB", BRICK = "#D0643F", BG = "#0E0805";
const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 12px rgba(0,0,0,.6))",
};
const PILL: React.CSSProperties = { background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", color: "#1A0F06" };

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
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) { const v = norm(x.w); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } }
  }
  throw new Error(`v59 Wd: "${w}" not in line ${n}`);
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
// the Iran outline was traced on the v03 map (LON0 230, YTOP 3589.74): same scale, only shifted
const IRAN_SHIFT = { x: proj(51.39, 0).x - (51.39 - 230 + 360) * MG.PPD, y: MG.YTOP - 3589.742228192563 };
const C: Record<string, LL> = {
  ctesiphon: [44.58, 33.09], luoyang: [112.45, 34.62], istanbul: [28.98, 41.01], lobamba: [31.2, -26.45], riyadh: [46.72, 24.63],
  rome_e: [29.4, 41.6], marmara: [28.6, 40.75], harem_ct: [44.2, 32.6],
};
const mp = (c: string) => pl(C[c]);
const TRIBES: LL[] = [[39.6, 24.5], [43.9, 26.3], [41.7, 27.5], [49.6, 25.4], [45, 21], [42.5, 19.5], [47.5, 28.5], [40.4, 21.4], [44.2, 17.5], [50.1, 26.4], [38.5, 28], [46, 23], [36.6, 27.4], [48.5, 18.6]];

/* ---------- the five kings ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type King = { line: number; end: number; rank: number; name: string; fs: number; sub: string; img: string; pos: string; c: string; nameAt: number; rows: RowD[] };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const KINGS: King[] = [
  {
    line: 2, end: S(6), rank: 1, name: "خسرو پرویز", fs: 98, sub: "شاه ساسانی · ایران", img: "khosrow.jpg", pos: "48% 18%", c: "ctesiphon", nameAt: Wd(2, "خسرو"),
    rows: [
      { label: "زن و کنیز:", at: Wd(4, "۳۰۰۰", 0), val: (t) => <>بیش از <G>{count(t, Wd(4, "۳۰۰۰", 0), 0, 3000, 0.8, 10)}</G></> },
      { label: "خواننده و رقاص:", at: Wd(4, "۳۰۰۰", 1), val: (t) => <G>{count(t, Wd(4, "۳۰۰۰", 1), 0, 3000, 0.8, 10)}</G> },
    ],
  },
  {
    line: 6, end: S(12), rank: 2, name: "امپراتور وو", fs: 96, sub: "سلسله‌ی جین · چین", img: "wu.jpg", pos: "53% 20%", c: "luoyang", nameAt: Wd(6, "امپراتور"),
    rows: [
      { label: "زن و کنیز:", at: Wd(7, "۱۰"), val: (t) => <>بیش از <G>{count(t, Wd(7, "۱۰"), 0, 10000, 0.9, 100)}</G></> },
      { label: "مسیریاب:", at: Wd(9, "گوسفند"), val: () => <G>گوسفندها!</G> },
    ],
  },
  {
    line: 12, end: S(16), rank: 3, name: "ابراهیم دیوانه", fs: 90, sub: "سلطان عثمانی", img: "ibrahim.jpg", pos: "50% 27%", c: "istanbul", nameAt: Wd(12, "ابراهیم"),
    rows: [
      { label: "حکومت:", at: Wd(13, "رها"), val: () => "رها شد" },
      { label: "علاقه:", at: Wd(13, "چاق"), val: () => <G>سنگین‌ترین‌ها</G> },
      { label: "حرم‌سرا:", at: Wd(15, "۲۸۰"), val: (t) => <><G>{count(t, Wd(15, "۲۸۰"), 0, 280, 0.7)}</G> زن</> },
    ],
  },
  {
    line: 16, end: S(20), rank: 4, name: "سوبوزای دوم", fs: 94, sub: "پادشاه سوازیلند", img: "sobhuza.jpg", pos: "57% 27%", c: "lobamba", nameAt: Wd(16, "سوبوزای"),
    rows: [
      { label: "حکومت:", at: Wd(17, "۸۲"), val: (t) => <><G>{count(t, Wd(17, "۸۲"), 0, 82, 0.7)}</G> سال</> },
      { label: "زن رسمی:", at: Wd(17, "۷۰"), val: (t) => <G>{count(t, Wd(17, "۷۰"), 0, 70, 0.6)}</G> },
      { label: "بچه:", at: Wd(17, "۲۱۰"), val: (t) => <G>{count(t, Wd(17, "۲۱۰"), 0, 210, 0.7)}</G> },
    ],
  },
  {
    line: 20, end: S(23), rank: 5, name: "عبدالعزیز", fs: 100, sub: "آل سعود · بنیان‌گذار عربستان", img: "ibnsaud.jpg", pos: "52% 18%", c: "riyadh", nameAt: Wd(20, "عبدالعزیز"),
    rows: [
      { label: "زن رسمی:", at: Wd(22, "۳۰"), val: (t) => <>بیش از <G>{count(t, Wd(22, "۳۰"), 0, 30, 0.5)}</G></> },
      { label: "پسر:", at: Wd(22, "۴۵"), val: (t) => <G>{count(t, Wd(22, "۴۵"), 0, 45, 0.6)}</G> },
    ],
  },
];
const kingAt = (t: number) => KINGS.findIndex((k) => t >= S(k.line) - 0.3 && t < k.end - 0.1);
const LAST = LINES.length - 1;

/* comic events */
const T_WASH = Wd(1, "شستن"), T_ASIDE = Wd(1, "کنار");
const T_LUX = Wd(3, "لاکچری‌بازی"), T_HAREM = Wd(3, "حرم‌سرا");
const T_ROME = Wd(5, "روم"), T_PARTY = Wd(5, "اما");
const T_WHICH = Wd(8, "نمی‌دونست"), T_CART = Wd(9, "ارابه‌ای"), T_SHEEP = Wd(9, "گوسفند"), T_STOP = Wd(10, "وامی‌ستادن"), T_NIGHT = Wd(10, "شب"), T_PUMP = Wd(10, "تلمبه");
const T_BAMBOO = Wd(11, "بامبو"), T_SALT = Wd(11, "آب‌نمک"), T_COME = Wd(11, "شاه");
const T_FAT = Wd(13, "چاق"), T_HEAVY = Wd(14, "سنگین‌ترین"), T_SACK = Wd(15, "گونی"), T_SEA = Wd(15, "دریا");
const T_GRAND = Wd(18, "۱۰۰۰"), T_CITY = Wd(19, "شهر");
const T_TRIBE = Wd(21, "قبایل"), T_WED = Wd(21, "ازدواج"), T_HEIRS = Wd(22, "که"), T_TODAY = Wd(22, "امروز");
const T_FOLLOW = Wd(23, "دنبال");

type Fount = { c: string; t0: number; dur: number; n: number; r: number; until: number };
const FOUNTS: Fount[] = [
  ...KINGS.map((k, i) => ({ c: k.c, t0: Wd(1, "شاه") + i * 0.12, dur: 1.6, n: 7, r: 700, until: S(2) - 0.05 })),
  { c: "lobamba", t0: Wd(17, "۲۱۰") - 0.05, dur: 1.2, n: 50, r: 400, until: S(18) - 0.1 },
  { c: "riyadh", t0: Wd(22, "۴۵") - 0.05, dur: 1.0, n: 34, r: 380, until: T_HEIRS - 0.1 },
];
type Swarm = { c: string; t0: number; n: number; r: number; rIn?: number; until: number; col: string };
const SWARMS: Swarm[] = [
  { c: "harem_ct", t0: Wd(4, "۳۰۰۰", 0) - 0.05, n: 300, r: 230, until: S(6) - 0.3, col: "#FFDCA0" },
  { c: "harem_ct", t0: Wd(4, "۳۰۰۰", 1) - 0.05, n: 300, r: 360, rIn: 250, until: S(6) - 0.3, col: "#FFF6E2" },
  { c: "luoyang", t0: Wd(7, "۱۰") - 0.05, n: 520, r: 380, until: S(8) + 0.1, col: "#FFDCA0" },
];

/* ---------- camera ---------- */
type MCam = { x: number; y: number; s: number };
type Key = MCam & { t: number; e: (u: number) => number };
const FOCUS = { y0: 680, y1: 1230 };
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
  const k: Key[] = [];
  const add = (...ks: Key[]) => k.push(...ks);
  const h0 = frame(P("istanbul", "luoyang", "lobamba", "riyadh"), 0, LIN, 0.3, 50);
  add(h0, hold(h0, S(2) - 0.3, 1.06));
  const k0 = frame(P("ctesiphon"), S(2) + 0.45, WHIP, 0.95);
  const k1 = frame(P("istanbul", "ctesiphon"), T_ROME + 0.5, IO, 0.8);
  add(k0, hold(k0, T_ROME - 0.25), k1, hold(k1, S(6) - 0.3, 1.05));
  const w0 = frame(P("luoyang"), S(6) + 0.45, WHIP, 1.0);
  add(w0, hold(w0, S(12) - 0.3, 1.08));
  const i0 = frame(P("istanbul"), S(12) + 0.45, WHIP, 1.0);
  const i1 = frame(P("marmara"), T_SACK - 0.1, IO, 1.5);
  add(i0, hold(i0, T_SACK - 0.8), i1, hold(i1, S(16) - 0.3, 1.05));
  const s0 = frame(P("lobamba"), S(16) + 0.45, WHIP, 0.95);
  add(s0, hold(s0, S(20) - 0.3, 1.06));
  const a0 = frame(TRIBES.map(pl).concat(P("riyadh")), S(20) + 0.45, WHIP, 0.9, 120);
  add(a0, hold(a0, S(23) - 0.1, 1.04));
  const e0 = frame(P("istanbul", "luoyang", "lobamba", "riyadh"), S(23) + 0.7, IO, 0.3, 50);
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

const PANELS = [
  { a: S(8) - 0.25, b: S(12) - 0.15 },
  { a: S(18) - 0.25, b: S(20) - 0.15 },
  { a: T_HEIRS - 0.25, b: S(23) - 0.1 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- component ---------- */
export const V59: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V59_FPS;
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / V59_FPS).cam;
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
  const arcs: { a: Pt; b: Pt; p: number; alpha: number }[] = [];

  const khA = win(t, S(2) - 0.1, S(6) - 0.2, 0.4, 0.4);
  const iranGlow = 0.2 + 0.1 * Math.sin(t * 2.2) + 0.5 * khA;
  if (khA > 0.01) {
    chips.push({ key: "cap", p: at("ctesiphon"), text: "تیسفون", an: "u", k: ramp(t, S(2) + 0.4, S(2) + 0.8, BACK) * khA * (1 - ramp(t, T_LUX - 0.2, T_LUX + 0.1)), big: 0 });
    chips.push({ key: "lux", p: at("ctesiphon"), text: "لاکچری‌بازی!", an: "u", k: ramp(t, T_LUX - 0.1, T_LUX + 0.25, BACK) * khA * (1 - ramp(t, T_HAREM - 0.2, T_HAREM + 0.1)), big: 1 });
    chips.push({ key: "harem", p: at("ctesiphon"), text: "حرم‌سرا", an: "u", k: ramp(t, T_HAREM - 0.1, T_HAREM + 0.25, BACK) * khA * (1 - ramp(t, T_ROME - 0.3, T_ROME)), big: 1 });
    if (t > T_ROME - 0.1) chips.push({ key: "rome", p: at("istanbul"), text: "روم و بیزانس", an: "u", k: ramp(t, T_ROME - 0.1, T_ROME + 0.25, BACK) * khA, big: 1, tone: "brick" });
  }
  const ibA = win(t, S(12) - 0.1, S(16) - 0.2, 0.3, 0.3);
  if (ibA > 0.01 && t > T_SACK - 0.4) chips.push({ key: "bos", p: atL([29.05, 41.15]), text: "بسفر", an: "u", k: ramp(t, T_SACK - 0.4, T_SACK, BACK) * ibA, big: 0 });
  const saA = win(t, S(20) - 0.1, S(23) - 0.1, 0.3, 0.3);
  if (saA > 0.01) {
    TRIBES.forEach((tr, i) => {
      const t0 = T_TRIBE - 0.1 + i * 0.12;
      const p = ramp(t, t0, t0 + 0.6, IO);
      if (p > 0) arcs.push({ a: atL(tr), b: at("riyadh"), p, alpha: saA * (1 - 0.9 * pa) });
      const k = ramp(t, t0 - 0.1, t0 + 0.1) * saA;
      if (k > 0.01) dots.push({ p: atL(tr), k, pulse: (t - t0) / 0.8 });
    });
    if (t > T_TRIBE - 0.1) chips.push({ key: "tr", p: atL([42.3, 22.5]), text: "عشایر عرب", an: "c", k: ramp(t, T_TRIBE + 0.3, T_TRIBE + 0.7, BACK) * saA * (1 - ramp(t, T_WED - 0.2, T_WED)), big: 1 });
    if (t > T_WED - 0.1) chips.push({ key: "wed", p: atL([42.3, 22.5]), text: "با دختر همه‌شون ازدواج کرد!", an: "c", k: ramp(t, T_WED - 0.05, T_WED + 0.3, BACK) * saA * (1 - ramp(t, Wd(22, "۳۰") + 0.4, Wd(22, "۳۰") + 0.7)), big: 1 });
  }
  const endA = ramp(t, S(23) + 0.2, S(23) + 0.6);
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
  const babyR = t < S(2) ? 40 : 32 + 6 * cl((cam.s - 0.3) / 0.7);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={IRAN.d} transform={`translate(${IRAN_SHIFT.x} ${IRAN_SHIFT.y})`} fill={`rgba(255,196,84,${0.12 + 0.34 * Math.min(1, iranGlow)})`} stroke="#fff"
            strokeWidth={(2.6 / cam.s) * 1.2} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${(2.6 / cam.s) * 3}px rgba(255,196,84,${0.45 + 0.4 * Math.min(1, iranGlow)}))` }} />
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
        {khA > 0.01 && t > T_ROME - 0.1 && [[[29.4, 40.6], [43.2, 33.6]], [[36.2, 37.2], [43.6, 33.9]]].map((ab, i) => (
          <WarArrow key={i} a={atL(ab[0] as LL)} b={atL(ab[1] as LL)} p={ramp(t, T_ROME - 0.05 + i * 0.15, T_ROME + 0.6 + i * 0.15, IO)} alpha={khA * (1 - ramp(t, T_PARTY + 0.4, T_PARTY + 0.8))} />
        ))}
        {arcs.map((a, i) => <Arc key={i} {...a} />)}
        {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
        {dots.map((d, i) => <Dot key={i} {...d} />)}
        {SWARMS.map((sw, si) => {
          const a = win(t, sw.t0, sw.until, 0.05, 0.35) * (1 - 0.9 * pa);
          if (a <= 0.01) return null;
          const o = mp(sw.c);
          return (
            <g key={si} opacity={a}>
              {Array.from({ length: sw.n }, (_, i) => {
                const ti = sw.t0 + (i / sw.n) * 0.85;
                const k = ramp(t, ti, ti + 0.18);
                if (k <= 0) return null;
                const r0 = sw.rIn ?? 0, rr = r0 + (sw.r - r0) * Math.sqrt((i + 0.5) / sw.n), an = i * 2.39996 + si;
                const p = atP({ x: o.x + Math.cos(an) * rr, y: o.y + Math.sin(an) * rr });
                return <circle key={i} cx={p.x} cy={p.y} r={2.6 + 1.2 * rnd(i + si)} fill={sw.col} opacity={(0.55 + 0.45 * Math.sin(t * 3 + i)) * k} />;
              })}
            </g>
          );
        })}
        {/* the sacks sinking in the Sea of Marmara */}
        {ibA > 0.01 && t > T_SACK - 0.2 && Array.from({ length: 40 }, (_, i) => {
          const o = mp("marmara");
          const ti = T_SACK - 0.1 + i * 0.045;
          const u = ramp(t, ti, ti + 0.45, Easing.in(Easing.quad));
          if (u <= 0) return null;
          const an = i * 2.39996, rr = 160 * Math.sqrt((i + 0.5) / 40);
          const tg = atP({ x: o.x + Math.cos(an) * rr * 1.4, y: o.y + Math.sin(an) * rr * 0.7 });
          const sink = ramp(t, ti + 0.45, ti + 1.4);
          const y = tg.y - (1 - u) * 260;
          return (
            <g key={i} opacity={ibA * (1 - sink)}>
              {u >= 1 && <ellipse cx={tg.x} cy={tg.y + 6} rx={10 + 30 * sink} ry={(10 + 30 * sink) * 0.4} fill="none" stroke={`rgba(220,240,255,${0.7 * (1 - sink)})`} strokeWidth={2} />}
              <use href="#v59sack" x={tg.x - 14} y={y - 16 + 10 * sink} width={28} height={32} />
            </g>
          );
        })}
        {KINGS.map((kg, i) => {
          const drop = ramp(t, -0.35 + i * 0.14, 0.15 + i * 0.14, Easing.bounce);
          const active = ki === i ? win(t, S(kg.line) - 0.2, kg.end - 0.1, 0.3, 0.3) : 0;
          const size = (t < S(2) ? 66 : 40) + 40 * active + 26 * endA;
          const p = at(kg.c);
          const y = p.y - size * 0.62 - (1 - drop) * 260;
          return <use key={i} href="#v59crown" x={p.x - size / 2} y={y - size * 0.4 + 3 * Math.sin(t * 2 + i)} width={size} height={size * 0.8} opacity={drop * (1 - 0.85 * pa) * edge({ x: p.x, y: Math.max(y, 600) })} />;
        })}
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
                const tg = atP({ x: o.x + Math.cos(an) * rr, y: o.y + Math.sin(an) * rr });
                const x = po.x + (tg.x - po.x) * u, y = po.y + (tg.y - po.y) * u - Math.sin(Math.PI * u) * (90 + 80 * rnd(i));
                const sz = babyR * (0.55 + 0.45 * Math.min(1, u * 2));
                return <use key={i} href="#v59baby" x={x - sz / 2} y={y - sz / 2 + (u >= 1 ? 2 * Math.sin(t * 3 + i) : 0)} width={sz} height={sz * 1.1}
                  transform={`rotate(${(1 - u) * 300 * (rnd(i) - 0.5) + 8 * Math.sin(t * 2 + i)} ${x} ${y})`} />;
              })}
            </g>
          );
        })}
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      {/* Khosrow: day and night of feasting */}
      {(() => {
        const a = win(t, T_PARTY - 0.1, S(6) + 0.2, 0.3, 0.3);
        if (a <= 0.01) return null;
        const p = at("ctesiphon");
        return <Medal x={p.x - 40} y={p.y + 210} size={300} k={ramp(t, T_PARTY - 0.1, T_PARTY + 0.3, BACK) * a} t={t} label="صب تا شب: بزم!"><Feast t={t} /></Medal>;
      })()}
      {/* Ibrahim: the scale */}
      {(() => {
        const a = win(t, T_FAT - 0.15, Wd(15, "آخر") - 0.05, 0.3, 0.3);
        if (a <= 0.01) return null;
        const p = at("istanbul");
        return <Medal x={p.x + 170} y={p.y + 230} size={290} k={ramp(t, T_FAT - 0.15, T_FAT + 0.25, BACK) * a} t={t} label={t > T_HEAVY - 0.1 ? "دنبال سنگین‌ترین‌ها!" : undefined}><Scale t={t} at={T_HEAVY} /></Medal>;
      })()}
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <PalacePanel t={t} />
      <FamilyPanel t={t} />
      <HeirsPanel t={t} />
      <HookTitle t={t} />
      {KINGS.map((kg) => <Card key={kg.line} d={kg} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v59/mix-norm.wav")} />}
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
      <Img src={staticFile("v59/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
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
const Arc: React.FC<{ a: Pt; b: Pt; p: number; alpha: number }> = ({ a, b, p, alpha }) => {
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
const Chip: React.FC<{ x: number; y: number; text: string; an: An | "c"; k: number; big: number; t: number; tone?: "brick" }> = ({ x, y, text, an, k, big, t, tone }) => {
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

/* ---------- symbols ---------- */
const DEFS = (
  <defs>
    <linearGradient id="v59g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <symbol id="v59crown" viewBox="-32 -26 64 52">
      <path d="M-26,12 L-28,-12 L-13,1 L0,-19 L13,1 L28,-12 L26,12 Z" fill="url(#v59g)" stroke="#6b3d10" strokeWidth={2} strokeLinejoin="round" />
      <rect x={-27} y={11} width={54} height={10} rx={3} fill="url(#v59g)" stroke="#6b3d10" strokeWidth={2} />
      {[[-28, -12], [0, -19], [28, -12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#FFF3D0" stroke="#6b3d10" strokeWidth={1.5} />)}
      <circle cx={0} cy={16} r={3} fill="#D0643F" />
    </symbol>
    <symbol id="v59baby" viewBox="-20 -22 40 44">
      <circle cx={0} cy={3} r={15} fill="#FFE3B0" stroke="#B9772E" strokeWidth={2} />
      <path d="M-1,-11 C-6,-19 5,-21 4,-15 C3,-12 0,-13 1,-15" fill="none" stroke="#B9772E" strokeWidth={2.4} strokeLinecap="round" />
      <circle cx={-5.5} cy={1} r={2} fill="#4a2a10" /><circle cx={5.5} cy={1} r={2} fill="#4a2a10" />
      <circle cx={-9} cy={7} r={2.8} fill="rgba(230,120,80,.45)" /><circle cx={9} cy={7} r={2.8} fill="rgba(230,120,80,.45)" />
      <circle cx={0} cy={10} r={4} fill="#F2B860" stroke="#8a5520" strokeWidth={1.3} />
    </symbol>
    <symbol id="v59sack" viewBox="-16 -18 32 36">
      <path d="M-11,15 Q-16,0 -7,-8 L-5,-12 L5,-12 L7,-8 Q16,0 11,15 Z" fill="#C9A46A" stroke="#5a3a14" strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M-6,-9 Q0,-6 6,-9" stroke="#5a3a14" strokeWidth={2} fill="none" />
      <path d="M-5,-12 L-8,-16 M5,-12 L8,-16" stroke="#5a3a14" strokeWidth={1.8} strokeLinecap="round" />
    </symbol>
    <symbol id="v59sheep" viewBox="-30 -22 60 44">
      {[[-12, -2], [-4, -8], [6, -7], [12, 0], [2, 3], [-8, 5]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#FFF8EA" stroke="#B9A27A" strokeWidth={1.2} />)}
      <ellipse cx={20} cy={-6} rx={7} ry={5.5} fill="#4a2a10" />
      <path d="M17,-11 L14,-15 M22,-11 L25,-15" stroke="#4a2a10" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M-10,12 L-10,20 M-2,12 L-2,20 M6,12 L6,20 M12,10 L12,18" stroke="#4a2a10" strokeWidth={2.6} strokeLinecap="round" />
    </symbol>
  </defs>
);
const LINE = { fill: "none", stroke: "url(#v59g)", strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const FILL = "rgba(242,184,96,.14)";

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
/** a wine goblet while the sun and the moon chase each other around it */
const Feast: React.FC<{ t: number }> = ({ t }) => {
  const an = t * 5;
  const sx = 100 + 70 * Math.cos(an), sy = 100 + 70 * Math.sin(an), mx = 100 - 70 * Math.cos(an), my = 100 - 70 * Math.sin(an);
  return (
    <g>
      <circle cx={sx} cy={sy} r={13} fill="url(#v59g)" />
      {Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={sx + 17 * Math.cos(a)} y1={sy + 17 * Math.sin(a)} x2={sx + 23 * Math.cos(a)} y2={sy + 23 * Math.sin(a)} {...LINE} strokeWidth={3} />; })}
      <path d={`M${mx - 4},${my - 12} A12,12 0 1,0 ${mx - 4},${my + 12} A9,9 0 1,1 ${mx - 4},${my - 12} Z`} fill="#FFF3D0" />
      <g transform={`rotate(${6 * Math.sin(t * 3)} 100 150)`}>
        <path d="M72,72 L128,72 Q128,112 100,118 Q72,112 72,72 Z" {...LINE} fill="rgba(208,100,63,.55)" />
        <path d="M100,118 L100,146 M80,150 L120,150" {...LINE} />
      </g>
    </g>
  );
};
/** a balance scale crashing down on the heavy side */
const Scale: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const tilt = 26 * ramp(t, at - 0.3, at + 0.2, Easing.bounce) + 2 * Math.sin(t * 2);
  return (
    <g>
      <path d="M100,52 L100,160 M70,166 L130,166" {...LINE} />
      <g transform={`rotate(${tilt} 100 56)`}>
        <line x1={40} y1={56} x2={160} y2={56} {...LINE} />
        <g transform={`rotate(${-tilt} 40 56)`}><path d="M40,56 L24,96 M40,56 L56,96 M20,96 L60,96" {...LINE} strokeWidth={3} /><circle cx={40} cy={90} r={4} fill="#FFF3D0" /></g>
        <g transform={`rotate(${-tilt} 160 56)`}>
          <path d="M160,56 L144,96 M160,56 L176,96 M140,96 L180,96" {...LINE} strokeWidth={3} />
          <ellipse cx={160} cy={82} rx={20} ry={15} fill="url(#v59g)" stroke="#6b3d10" strokeWidth={1.5} />
          <text x={160} y={88} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={15} fill="#1A0F06">سنگین</text>
        </g>
      </g>
      <circle cx={100} cy={56} r={6} fill="url(#v59g)" />
    </g>
  );
};
/** the hand pump from part 1 */
const Pump: React.FC<{ t: number }> = ({ t }) => {
  const ph = Math.sin(t * Math.PI * 2 * 3.4);
  return (
    <g>
      <path d="M54,182 L146,182 L138,168 L62,168 Z" {...LINE} fill={FILL} />
      <rect x={80} y={78} width={40} height={90} rx={8} {...LINE} fill={FILL} />
      <path d="M120,92 L152,92 Q166,92 166,106 L166,118 L156,118 L156,108 Q156,104 152,104 L120,104" {...LINE} fill={FILL} />
      <rect x={74} y={66} width={52} height={12} rx={4} {...LINE} fill={FILL} />
      <line x1={100} y1={66} x2={100} y2={46 + 7 * ph} {...LINE} strokeWidth={5} />
      <g transform={`rotate(${-10 + 24 * ph} 104 48)`}>
        <path d="M104,48 L36,30" {...LINE} strokeWidth={8} />
        <circle cx={32} cy={29} r={8} fill="url(#v59g)" stroke="#6b3d10" strokeWidth={1.5} />
      </g>
    </g>
  );
};

/* ---------- hook ---------- */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.2, S(1) + 0.05, 0.3, 0.3);
  const b = win(t, S(1) - 0.05, S(2) - 0.1, 0.25, 0.3);
  const k0 = ramp(t, -0.3, 0.1, BACK), k1 = ramp(t, -0.2, 0.2, BACK), k2 = ramp(t, -0.1, 0.3, BACK);
  const strike = ramp(t, T_WASH - 0.05, T_WASH + 0.35, IO);
  const away = ramp(t, T_ASIDE - 0.15, T_ASIDE + 0.25, Easing.in(Easing.quad));
  return (
    <>
      {a > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 224, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
          <div style={{ display: "inline-block", ...PILL, fontFamily: FA_T, fontWeight: 900, fontSize: 46, padding: "0 30px 6px", borderRadius: 18, transform: `rotate(-3deg) scale(${0.6 + 0.4 * Math.min(1.1, k0)})` }}>پارت {FA(2)}</div>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 140, lineHeight: 1.1, transform: `scale(${0.8 + 0.2 * k1})`, ...goldText }}>حشری‌ترین</div>
          <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 60, color: "#fff", opacity: Math.min(1, k2), textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>پادشاه‌های تاریخ</div>
        </div>
      )}
      {b > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: b * (1 - away), transform: `translateX(${-900 * away}px) rotate(${-8 * away}deg)` }}>
          <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 50, color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>رکورد پارت اول:</div>
          <div style={{ position: "relative", display: "inline-block" }}>
            <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 140, lineHeight: 1.15, ...goldText, opacity: 1 - 0.45 * strike }}>{FAN(1170)} بچه</div>
            <div style={{ position: "absolute", right: 0, top: "52%", height: 14, borderRadius: 7, width: `${100 * strike}%`, background: BRICK, boxShadow: "0 0 18px rgba(208,100,63,.8)", transform: "rotate(-6deg)" }} />
          </div>
          {strike > 0.4 && <div style={{ display: "inline-block", ...PILL, marginTop: 4, fontFamily: FA_T, fontWeight: 900, fontSize: 58, padding: "0 28px 8px", borderRadius: 16, transform: `rotate(-4deg) scale(${1.6 - 0.6 * ramp(t, T_WASH + 0.1, T_WASH + 0.4, BACK)})` }}>شسته شد!</div>}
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
        <div style={{ display: "inline-block", ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 30, padding: "2px 22px 6px", borderRadius: 999 }}>رتبه {FA(d.rank)}</div>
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
      <Portrait src={d.img} pos={d.pos} t={t} at={d.nameAt} />
    </div>
  );
};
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
          <Img src={staticFile(`v59/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 190, color: "rgba(242,184,96,.55)", paddingBottom: 30 }}>؟</div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.45) 100%)" }} />
      </div>
    </div>
  );
};

/* ---------- panels ---------- */
const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number }> = ({ a, children, top = 690, height = 540 }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`,
    background: "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))", border: "1.5px solid rgba(242,184,96,.55)",
    boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
  }}>{children}</div>
);
/** Emperor Wu's palace: 15 doors, the sheep cart picks one; bamboo + salt lure the sheep */
const DOORS = Array.from({ length: 15 }, (_, i) => ({ x: 960 - 110 - (i % 5) * 185, y: 128 + Math.floor(i / 5) * 140 }));
const PICK1 = 8, PICK2 = 2;
const PalacePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[0].a, PANELS[0].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const night = ramp(t, T_NIGHT - 0.1, T_NIGHT + 0.4);
  // the cart: idle at the right, drives to door PICK1 («وامی‌ستادن»), later to PICK2 («شاه بیاد تو»)
  const d1 = DOORS[PICK1], d2 = DOORS[PICK2];
  const go1 = ramp(t, T_STOP - 0.7, T_STOP, IO), go2 = ramp(t, T_COME - 0.6, T_COME, IO);
  const aisle = (d: { y: number }) => d.y + 92;
  const x0 = 1010, y0 = aisle(DOORS[10]);
  let cx = x0 + (d1.x + 70 - x0) * go1, cy = y0 + (aisle(d1) - y0) * go1;
  cx += (d2.x + 70 - (d1.x + 70)) * go2; cy += (aisle(d2) - aisle(d1)) * go2;
  const cartK = ramp(t, T_CART - 0.1, T_CART + 0.3, BACK), sheepK = ramp(t, T_SHEEP - 0.1, T_SHEEP + 0.3, BACK);
  const moving = (go1 > 0 && go1 < 1) || (go2 > 0 && go2 < 1);
  const lure = (i: number) => (i === PICK1 ? 0 : ramp(t, T_BAMBOO - 0.1 + (i % 7) * 0.06, T_BAMBOO + 0.25 + (i % 7) * 0.06, BACK));
  const salt = (i: number) => (i === PICK1 ? 0 : ramp(t, T_SALT - 0.1 + (i % 5) * 0.05, T_SALT + 0.25 + (i % 5) * 0.05, BACK));
  const which = win(t, T_WHICH - 0.1, T_CART - 0.1, 0.2, 0.2);
  const hop = Math.floor((t - T_WHICH) * 5) % 15;
  const pump = win(t, T_PUMP - 0.25, Wd(11, "زن‌ها") + 0.2, 0.2, 0.3);
  return (
    <Panel a={a}>
      <div style={{ position: "absolute", inset: 0, background: `rgba(10,14,40,${0.45 * night})` }} />
      <div style={{ position: "absolute", right: 30, top: 14, fontFamily: FA_T, fontWeight: 900, fontSize: 40, ...goldText }}>کاخ امپراتور وو</div>
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {night > 0.01 && <path d="M70,40 A22,22 0 1,0 70,84 A17,17 0 1,1 70,40 Z" fill="#FFF3D0" opacity={night} />}
        {DOORS.map((d, i) => {
          const k = ramp(t, PANELS[0].a + 0.1 + i * 0.03, PANELS[0].a + 0.4 + i * 0.03, BACK);
          const lit = (i === PICK1 ? ramp(t, T_STOP + 0.2, T_STOP + 0.6) * (1 - ramp(t, T_COME - 0.6, T_COME - 0.2)) : 0) + (i === PICK2 ? ramp(t, T_COME - 0.1, T_COME + 0.3) : 0);
          const q = which > 0.01 && hop === i ? which : 0;
          return (
            <g key={i} transform={`translate(${d.x} ${d.y}) scale(${Math.min(1, k)})`} opacity={Math.min(1, k)}>
              <rect x={-34} y={-46} width={68} height={92} rx={8} fill={lit > 0.01 ? `rgba(255,200,110,${0.25 + 0.5 * lit})` : "rgba(242,184,96,.08)"} stroke="url(#v59g)" strokeWidth={3} />
              <path d="M-34,-40 Q0,-66 34,-40" {...LINE} strokeWidth={3} />
              <circle cx={20} cy={4} r={3.5} fill={GOLD} />
              {lit > 0.01 && <rect x={-34} y={-46} width={68} height={92} rx={8} fill="none" stroke={`rgba(255,226,160,${lit})`} strokeWidth={6} style={{ filter: "drop-shadow(0 0 12px rgba(255,200,110,.9))" }} />}
              {q > 0 && <text x={0} y={-58} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={40} fill={GOLD} opacity={q}>؟</text>}
              {lure(i) > 0.01 && (
                <g transform={`translate(-30 48) scale(${lure(i)})`}>
                  <path d="M0,0 Q-4,-26 10,-40 Q8,-20 0,0 Z" fill="#7FB069" stroke="#3d6b2f" strokeWidth={1.5} />
                  <path d="M4,0 Q10,-22 24,-30 Q16,-12 4,0 Z" fill="#8CC274" stroke="#3d6b2f" strokeWidth={1.5} />
                </g>
              )}
              {salt(i) > 0.01 && (
                <g transform={`translate(22 50) scale(${salt(i)})`}>
                  <path d="M-12,-6 L12,-6 Q10,6 0,6 Q-10,6 -12,-6 Z" fill="#E8E4DA" stroke="#8a7a60" strokeWidth={1.5} />
                  {[-6, 0, 6].map((x) => <circle key={x} cx={x} cy={-8} r={2.2} fill="#fff" />)}
                </g>
              )}
            </g>
          );
        })}
        {which > 0.01 && t < T_CART && <use href="#v59crown" x={480 - 30 + 60 * Math.sin(t * 7)} y={480 - 40} width={60} height={48} opacity={which} />}
        {cartK > 0.01 && (
          <g transform={`translate(${cx} ${cy})`} opacity={Math.min(1, cartK)}>
            {/* sheep in front (to the left, the way it drives) */}
            {sheepK > 0.01 && [0, 1].map((s) => (
              <g key={s} transform={`translate(${-78 - s * 4} ${-10 + s * 18}) scale(${-Math.min(1, sheepK)} ${Math.min(1, sheepK)})`}>
                <use href="#v59sheep" x={-30} y={-22 + (moving ? 3 * Math.sin(t * 22 + s) : 0)} width={60} height={44} />
              </g>
            ))}
            {sheepK > 0.01 && <path d="M-50,0 L-20,0" stroke="#8a6a3a" strokeWidth={3} />}
            <path d="M-22,-24 L30,-24 L26,4 L-18,4 Z" fill="rgba(242,184,96,.25)" stroke="url(#v59g)" strokeWidth={3.5} strokeLinejoin="round" />
            <circle cx={4} cy={10} r={14} fill="none" stroke="url(#v59g)" strokeWidth={4} transform={`rotate(${moving ? t * 600 : 0} 4 10)`} />
            <use href="#v59crown" x={-10} y={-56} width={34} height={27} />
          </g>
        )}
        {pump > 0.01 && (
          <g transform={`translate(${d1.x - 128} ${d1.y - 58}) scale(${0.62 * Math.min(1, pump)})`} opacity={Math.min(1, pump)}><Pump t={t} /></g>
        )}
      </svg>
      {pump > 0.3 && <div style={{ position: "absolute", left: d1.x - 205, top: d1.y + 70, ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 30, padding: "0 16px 4px", borderRadius: 12, opacity: pump }}>تلمبه!</div>}
    </Panel>
  );
};
/** Sobhuza II: 210 children, 1000+ grandchildren, and they become a city */
const FamilyPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[1].a, PANELS[1].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const C0 = { x: 480, y: 300 };
  const city = ramp(t, T_CITY - 0.1, T_CITY + 0.9, IO);
  const stamp = ramp(t, T_CITY + 0.6, T_CITY + 0.95, BACK);
  // skyline: buildings along the bottom, windows = grandchildren
  const B = [[60, 150], [140, 230], [230, 180], [300, 290], [390, 210], [470, 320], [560, 240], [640, 300], [730, 190], [810, 260], [880, 170]];
  const wins: Pt[] = [];
  B.forEach(([x, hgt], bi) => { const w = bi === B.length - 1 ? 60 : 74; for (let yy = 518 - 16; yy > 518 - hgt + 14; yy -= 16) for (let xx = x + 8; xx < x + w - 8; xx += 13) wins.push({ x: xx, y: yy }); });
  return (
    <Panel a={a}>
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {city > 0.01 && B.map(([x, hgt], i) => <rect key={i} x={x} y={518 - hgt * city} width={i === B.length - 1 ? 60 : 74} height={hgt * city} fill="rgba(242,184,96,.08)" stroke="url(#v59g)" strokeWidth={2.5} />)}
        {Array.from({ length: 210 }, (_, i) => {
          const ti = PANELS[1].a + 0.2 + (i / 210) * 0.6;
          const k = ramp(t, ti, ti + 0.2);
          if (k <= 0) return null;
          const an = i * 2.39996, rr = 62 + 46 * Math.sqrt((i + 0.5) / 210);
          return <circle key={i} cx={C0.x + Math.cos(an) * rr} cy={C0.y + Math.sin(an) * rr * 0.92} r={3.6} fill={GOLD} opacity={k * (1 - city)} />;
        })}
        {Array.from({ length: 1000 }, (_, i) => {
          const ti = T_GRAND - 0.1 + (i / 1000) * 0.8;
          const k = ramp(t, ti, ti + 0.2);
          if (k <= 0) return null;
          const an = i * 2.39996, rr = 122 + 80 * Math.sqrt((i + 0.5) / 1000);
          const p0 = { x: C0.x + Math.cos(an) * rr * 1.25, y: C0.y + Math.sin(an) * rr * 0.92 };
          const w = wins[i % wins.length];
          const u = ramp(t, T_CITY - 0.1 + (i % 40) * 0.01, T_CITY + 0.7 + (i % 40) * 0.01, IO);
          return <circle key={i} cx={p0.x + (w.x - p0.x) * u} cy={p0.y + (w.y - p0.y) * u} r={2.4} fill="#FFF0CC" opacity={k * (0.7 + 0.3 * Math.sin(t * 4 + i))} />;
        })}
        <g opacity={1 - city}><use href="#v59crown" x={C0.x - 36} y={C0.y - 30} width={72} height={58} /></g>
      </svg>
      <div style={{ position: "absolute", right: 30, top: 18, textAlign: "right", opacity: 1 - 0.6 * city }}>
        <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: GOLD }}>بچه: {FA(210)}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, opacity: ramp(t, T_GRAND - 0.1, T_GRAND + 0.2) }}>
          <span style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: GOLD }}>نوه:</span>
          <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 64, ...goldText }}>{count(t, T_GRAND - 0.05, 0, 1000, 0.8, 10)}+</span>
        </div>
      </div>
      {stamp > 0.01 && (
        <div style={{ position: "absolute", left: 40, top: 30, ...PILL, fontFamily: FA_T, fontWeight: 900, fontSize: 56, padding: "0 26px 8px", borderRadius: 16, transform: `rotate(-5deg) scale(${1.6 - 0.6 * stamp})`, opacity: Math.min(1, stamp * 1.5) }}>یه شهر کامل!</div>
      )}
    </Panel>
  );
};
/** Ibn Saud's sons who became kings, down to today */
const HEIRS = ["عبدالعزیز", "سعود", "فیصل", "خالد", "فهد", "عبدالله", "سلمان"];
const HeirsPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[2].a, PANELS[2].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const today = ramp(t, T_TODAY - 0.1, T_TODAY + 0.3, BACK);
  return (
    <Panel a={a} top={760} height={400}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 46, ...goldText }}>پسرهاش، پادشاه‌های عربستان</div>
      <svg width={960} height={400} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {HEIRS.map((_, i) => {
          if (i === 0) return null;
          const x0 = 960 - 70 - (i - 1) * 136, x1 = 960 - 70 - i * 136;
          const k = ramp(t, T_HEIRS + 0.05 + i * 0.12, T_HEIRS + 0.25 + i * 0.12);
          return <line key={i} x1={x0 - 36} y1={200} x2={x0 - 36 - (x0 - x1 - 72) * k} y2={200} {...LINE} strokeWidth={3} strokeDasharray="6 6" />;
        })}
      </svg>
      {HEIRS.map((n, i) => {
        const k = ramp(t, T_HEIRS - 0.05 + i * 0.12, T_HEIRS + 0.25 + i * 0.12, BACK);
        const last = i === HEIRS.length - 1;
        return (
          <div key={i} style={{ position: "absolute", left: 960 - 70 - i * 136 - 60, top: 140, width: 120, textAlign: "center", opacity: Math.min(1, k), transform: `scale(${(0.5 + 0.5 * k) * (last ? 1 + 0.18 * today : 1)})` }}>
            <svg width={72} height={58} viewBox="-32 -26 64 52" style={{ display: "block", margin: "0 auto" }}>{DEFS}<use href="#v59crown" x={-32} y={-26} width={64} height={52} /></svg>
            <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: i === 0 ? 26 : 30, color: i === 0 || last ? GOLD : INK, marginTop: 6, whiteSpace: "nowrap" }}>{n}</div>
          </div>
        );
      })}
      {today > 0.01 && <div style={{ position: "absolute", left: 960 - 70 - 6 * 136 - 50, top: 296, ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 28, padding: "0 16px 4px", borderRadius: 12, transform: `scale(${today})` }}>تا امروز</div>}
    </Panel>
  );
};

/* ---------- the end: follow ---------- */
const EndFollow: React.FC<{ t: number }> = ({ t }) => {
  const a0 = S(LAST) - 0.05;
  if (t < a0) return null;
  const k = ramp(t, a0, a0 + 0.4, BACK);
  const tap = ramp(t, T_FOLLOW - 0.05, T_FOLLOW + 0.1);
  const done = ramp(t, T_FOLLOW + 0.05, T_FOLLOW + 0.35, BACK);
  const cur = ramp(t, a0 + 0.6, T_FOLLOW - 0.05, IO);
  return (
    <>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: Math.min(1, k) }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 96, lineHeight: 1.2, ...goldText }}>فکت‌های سمی تاریخ</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 50, color: INK, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>بقیه‌ش رو از دست نده</div>
      </div>
      <div dir="rtl" style={{
        position: "absolute", left: 140, right: 140, top: 1120, height: 150, borderRadius: 75, display: "flex", alignItems: "center", gap: 24, padding: "0 26px",
        background: "rgba(20,12,6,.94)", border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 0 40px rgba(255,186,84,.35)",
        opacity: Math.min(1, k), transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.05 * tap * (1 - done))})`,
      }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, border: `3px solid ${GOLD}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <Img src={staticFile("v59/logo-mark.png")} style={{ width: 66, height: 55 }} />
        </div>
        <div style={{ flex: 1, fontFamily: TAG, fontWeight: 600, fontSize: 44, color: INK, direction: "ltr", textAlign: "right" }}>Agarlogy</div>
        <div style={{
          fontFamily: FA_UI, fontWeight: 900, fontSize: 40, padding: "6px 30px 12px", borderRadius: 40, whiteSpace: "nowrap",
          ...(done > 0.5 ? { background: "transparent", color: GOLD, border: `2.5px solid ${GOLD}` } : { ...PILL, border: "2.5px solid transparent" }),
        }}>{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</div>
      </div>
      {/* a hand cursor taps the button */}
      <svg width={90} height={110} viewBox="0 0 60 74" style={{ position: "absolute", left: 300 + 300 * (1 - cur), top: 1205 + 260 * (1 - cur) + 10 * tap * (1 - done), opacity: Math.min(1, k) * (1 - ramp(t, T_FOLLOW + 0.8, T_FOLLOW + 1.1)) }}>
        <path d="M22,4 Q28,4 28,10 L28,30 L44,32 Q54,34 52,46 L48,62 Q46,70 38,70 L24,70 Q18,70 14,64 L4,46 Q2,40 8,38 Q12,38 16,44 L16,10 Q16,4 22,4 Z" fill="#FFF3D0" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ---------- logo + captions ---------- */
const Logo: React.FC = () => (
  <div style={{ position: "absolute", left: 38, top: 96, width: 112, display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.55 }}>
    <Img src={staticFile("v59/logo-mark.png")} style={{ width: 90, height: 75, filter: "drop-shadow(0 0 3px rgba(0,0,0,.6))" }} />
    <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 22, letterSpacing: 1.2, color: "#fff", marginTop: 2, textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>Agarlogy</div>
  </div>
);
const KW = ["خسرو", "پرویز", "وو", "ابراهیم", "دیوانه", "سوبوزای", "عبدالعزیز", "سعود", "تلمبه", "حرم‌سرا", "گوسفند", "گوسفندها", "۳۰۰۰", "۱۰", "۲۸۰", "۸۲", "۷۰", "۲۱۰", "۱۰۰۰", "۳۰", "۴۵", "۵"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
type Chunk = { words: { w: string; s: number; e: number; kw: boolean }[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  LINES.slice(1).forEach((ln) => {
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
  const y = t >= S(LAST) - 0.1 ? 1330 + 0 : 1330;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 50, right: 50, top: y, textAlign: "center",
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
export const V59_LOOK: number[] = [
  0.05, T_WASH + 0.5, Wd(4, "۳۰۰۰", 1) + 1.0, T_ROME + 0.9, T_PARTY + 0.8, Wd(7, "۱۰") + 1.0, T_WHICH + 0.4, T_STOP + 0.5, T_PUMP + 0.3, T_COME + 0.4,
  T_HEAVY + 0.4, T_SEA + 0.1, Wd(17, "۲۱۰") + 0.8, T_GRAND + 0.9, T_CITY + 1.0, T_WED + 0.4, T_TODAY + 0.4, T_FOLLOW + 0.6, TOTAL - 0.1,
];
