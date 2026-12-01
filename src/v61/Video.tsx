import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import VO from "./vo.json";

// v61 · Agarlogy short · «پزشکی سمی قرن ۱۸» (the user's text + Gemini take, tempo 1.25).
// Same family as v59/v60 (brown/gold, top card with archive pictures, chips, medals, panels, word captions), but the
// "map" is a vintage anatomy chart of the patient: the camera flies over the body. The body is a blood gauge
// (it drains on «سفید شه» and on Washington's 4 litres), leeches crawl on the arm, Washington gets his wig, the saw and
// Liston's cleaver take the leg (and two fingers), the theatre panel buries three people, mercury knocks the teeth out and
// switches the kidneys off, and three gravestones say how many times you'd be dead. Self-contained for the GitHub render.
export const V61_FPS = 30;
type Wt = { w: string; s: number; e: number };
export const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
export const TOTAL = VO.total + 0.4;
export const V61_FRAMES = Math.ceil(TOTAL * V61_FPS);
export const SW = 1080, SH = 1920;

export const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
if (typeof window !== "undefined") {
  const h = delayRender("v61 fonts");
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
export const GOLD = "#F2B860", INK = "#FBEBCB", BRICK = "#D0643F", BG = "#0E0805";
export const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  // padded so background-clip:text no longer cuts the dots of «ق» or the top of «گ» (v64 fix)
  filter: "drop-shadow(0 4px 12px rgba(0,0,0,.6))", padding: "0.32em 0.14em", margin: "-0.32em -0.14em",
};
export const PILL: React.CSSProperties = { background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", color: "#1A0F06" };
export const BPILL: React.CSSProperties = { background: "linear-gradient(180deg,#F59A74 0%,#D0643F 60%,#9E4226 100%)", color: "#FFF4EA" };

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
export const norm = (s: string) => s.replace(/[ً-ْـ«»!؟?،؛.,:…‌]/g, "");
export const S = (n: number) => LINES[n].s;
export const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) { const v = norm(x.w); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } }
  }
  throw new Error(`v61 Wd: "${w}" not in line ${n}`);
};
export const wob = (t: number, seed: number) => 0.6 * Math.sin(t * 0.9 + seed) + 0.4 * Math.sin(t * 0.53 + seed * 2.1);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export type Pt = { x: number; y: number };

/* ---------- word times ---------- */
export const T_COLD = Wd(0, "سرما"), T_RISK = Wd(0, "احتمال"), T_DOC0 = Wd(0, "دکتر"), T_10 = Wd(0, "۱۰");
export const T_MURDER = Wd(1, "قتل");
export const T_FASD = Wd(2, "فصد"), T_LEECH = Wd(2, "زالو");
export const T_HEAD = Wd(3, "سردرد"), T_BELLY = Wd(3, "اسهال"), T_LEG = Wd(3, "قطع"), T_DRAIN = Wd(3, "انقدر"), T_WHITE = Wd(3, "سفید");
export const T_GEORGE = Wd(4, "جورج");
export const T_THROAT = Wd(5, "گلودرد"), T_DOCS = Wd(5, "دکترا"), T_24 = Wd(5, "۲۴"), T_4L = Wd(5, "۴"), T_POOR = Wd(5, "بخت‌برگشته"), T_DIE1 = Wd(5, "سقط");
export const T_KILL = Wd(6, "کشتنش");
export const T_NOPAIN = Wd(7, "حسی"), T_NOSLEEP = Wd(7, "هوشی");
export const T_BUTCHER = Wd(8, "قصاب"), T_30 = Wd(8, "۳۰"), T_SAW = Wd(8, "اره");
export const T_LISTON = Wd(9, "رابرت");
export const T_RUSH = Wd(10, "عجله"), T_CLEAVER = Wd(10, "ساطور"), T_LEGCUT = Wd(10, "برید"), T_FINGERS = Wd(10, "انگشت‌های");
export const T_INFECT = Wd(12, "عفونت"), T_SPECT = Wd(12, "بیننده"), T_FEAR = Wd(12, "وحشت"), T_STROKE = Wd(12, "سکته");
export const T_ONE = Wd(13, "یک"), T_THREE = Wd(13, "۳"), T_GRAVE = Wd(13, "قبرستون");
export const T_SYPH = Wd(14, "سفلیس"), T_PILES = Wd(14, "بواسیر"), T_MERC = Wd(14, "جیوه");
export const T_TEETH = Wd(15, "دندونای"), T_KIDNEY = Wd(15, "کلیه‌ش");
export const T_PROUD = Wd(16, "افتخار"), T_LOOK = Wd(16, "ببین"), T_TOXIN = Wd(16, "سموم");
export const T_POISON = Wd(17, "مسموم"), T_DIE2 = Wd(17, "سقط");
export const T_LUCK = Wd(18, "شانس"), T_TIMES = Wd(18, "چند"), T_BURY = Wd(18, "زیر");
export const LAST = LINES.length - 1;
export const T_FOLLOW = Wd(LAST, "دنبال");

/* ---------- the patient (body chart space, 1200 × 2600) ---------- */
const B = {
  head: { x: 600, y: 300 }, mouth: { x: 600, y: 386 }, throat: { x: 600, y: 470 }, forearm: { x: 285, y: 1110 }, belly: { x: 600, y: 1040 },
  leg: { x: 740, y: 1880 }, kidneys: { x: 600, y: 1000 }, chest: { x: 600, y: 760 }, legCut: 1700, armCut: 1060,
};
const TOP = 150, BOT = 2470;
// blood in the body, 0..1 (the body is the gauge)
const blood = (t: number) => {
  let f = 1;
  f -= 0.95 * ramp(t, T_DRAIN, T_WHITE + 0.3, IO);
  f += 0.95 * ramp(t, S(4) - 0.1, S(4) + 0.6, IO);
  f -= 0.78 * ramp(t, T_4L - 0.05, T_POOR, IO);
  f += 0.78 * ramp(t, S(7) - 0.1, S(7) + 0.6, IO);
  return cl(f);
};
const dead = (t: number) => Math.max(win(t, T_DIE1 - 0.05, S(7) - 0.05, 0.2, 0.3), win(t, T_DIE2 - 0.05, S(18) + 0.3, 0.2, 0.3));
const wig = (t: number) => win(t, S(4) - 0.1, S(7) - 0.1, 0.4, 0.35);
const legGone = (t: number) => ramp(t, T_LEGCUT - 0.15, T_LEGCUT + 0.6, Easing.in(Easing.quad)) * (1 - ramp(t, S(14) - 0.3, S(14) + 0.2));
const poison = (t: number) => ramp(t, T_POISON - 0.2, T_POISON + 0.4) * (1 - ramp(t, S(18) - 0.1, S(18) + 0.4));
const mouthOpen = (t: number) => Math.max(win(t, T_COLD - 0.1, S(1) - 0.2, 0.2, 0.3), win(t, T_MERC - 0.2, S(17) + 0.2, 0.25, 0.3));
const panicEyes = (t: number) => win(t, S(7) - 0.1, S(9) + 0.2, 0.2, 0.3);
const TEETH = Array.from({ length: 6 }, (_, i) => ({ x: 576 + i * 9.6, fall: T_TEETH + 0.25 + i * 0.13 }));
const kidneyOff = (t: number) => ramp(t, T_KIDNEY - 0.05, T_KIDNEY + 0.4) * (1 - ramp(t, S(18) - 0.1, S(18) + 0.4));

/* ---------- camera ---------- */
export type MCam = { x: number; y: number; s: number };
type Key = MCam & { t: number; e: (u: number) => number };
const YS = 985;
const K = (t: number, p: Pt, s: number, e: (u: number) => number = IO): Key => ({ t, x: p.x, y: p.y, s, e });
const holdK = (k: Key, t: number, z = 1.04): Key => ({ ...k, t, s: k.s * z, e: LIN });
const UPPER = { x: 600, y: 640 }, WHOLE = { x: 600, y: 1330 };
const KEYS: Key[] = (() => {
  const k: Key[] = [];
  const add = (...ks: Key[]) => k.push(...ks);
  const a0 = K(0, { x: 600, y: 560 }, 0.62, LIN);
  add(a0, holdK(a0, S(2) - 0.3, 1.08));
  const arm = K(S(2) + 0.35, B.forearm, 1.15, WHIP);
  add(arm, holdK(arm, T_HEAD - 0.35, 1.04));
  const hd = K(T_HEAD - 0.05, { x: 600, y: 330 }, 1.0, WHIP), bl = K(T_BELLY - 0.05, B.belly, 0.95, WHIP), lg = K(T_LEG - 0.05, { x: 700, y: 1760 }, 0.9, WHIP);
  add(hd, holdK(hd, T_BELLY - 0.3, 1.03), bl, holdK(bl, T_LEG - 0.3, 1.03), lg, holdK(lg, T_DRAIN - 0.2, 1.03));
  const w1 = K(T_DRAIN + 0.4, WHOLE, 0.27);
  add(w1, holdK(w1, S(4) - 0.25, 1.05));
  const wg = K(S(4) + 0.4, { x: 600, y: 430 }, 0.85, WHIP);
  add(wg, holdK(wg, T_THROAT - 0.3, 1.04));
  const th = K(T_THROAT + 0.1, B.throat, 1.45);
  add(th, holdK(th, T_DOCS - 0.3, 1.03));
  const dc = K(T_DOCS + 0.3, { x: 600, y: 620 }, 0.62);
  add(dc, holdK(dc, T_4L - 0.35, 1.03));
  const w2 = K(T_4L + 0.1, WHOLE, 0.27);
  add(w2, holdK(w2, S(7) - 0.2, 1.05));
  const up = K(S(7) + 0.4, { x: 600, y: 520 }, 0.75, WHIP);
  add(up, holdK(up, T_SAW - 0.6, 1.05));
  const w3 = K(T_SAW - 0.2, WHOLE, 0.27);
  add(w3, holdK(w3, S(9) - 0.2, 1.04));
  const lc = K(S(9) + 0.4, { x: 690, y: 1720 }, 0.85, WHIP);
  add(lc, holdK(lc, S(11) - 0.2, 1.05));
  const p0 = K(S(14) + 0.35, UPPER, 0.6, WHIP);
  add(p0, holdK(p0, T_MERC - 0.3, 1.04));
  const mo = K(T_MERC + 0.1, B.mouth, 1.7);
  add(mo, holdK(mo, T_KIDNEY - 0.35, 1.03));
  const kd = K(T_KIDNEY + 0.05, B.kidneys, 1.05);
  add(kd, holdK(kd, S(16) - 0.25, 1.03));
  const fc = K(S(16) + 0.3, { x: 700, y: 460 }, 1.0);
  add(fc, holdK(fc, S(17) - 0.2, 1.03));
  const up2 = K(S(17) + 0.3, UPPER, 0.6);
  add(up2, holdK(up2, S(18) - 0.2, 1.03));
  const w4 = K(S(18) + 0.4, { x: 900, y: 1450 }, 0.25);
  add(w4, holdK(w4, TOTAL, 1.03));
  return k.sort((a, b) => a.t - b.t);
})();
export const camAt = (t: number): MCam => {
  let i = 0;
  while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  if (t <= a.t || a === b) return a;
  const u = b.e(cl((t - a.t) / (b.t - a.t)));
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s: Math.exp(Math.log(a.s) + (Math.log(b.s) - Math.log(a.s)) * u) };
};

/* ---------- cards ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type CardD = { from: number; to: number; pill: string; name: string; fs: number; sub: string; img: string; pos: string; zoom?: number; nameAt: number; rows: RowD[] };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF9C78" }}>{children}</span>;
export const CARDS: CardD[] = [
  {
    from: S(2), to: S(4), pill: "درمان شماره‌ی ۱", name: "فصد و زالو", fs: 100, sub: "برای هر دردی!", img: "leech.jpg", pos: "45% 28%", zoom: 1.15, nameAt: S(2) + 0.15,
    rows: [
      { label: "سردرد:", at: T_HEAD, val: () => <G>خون‌گیری</G> },
      { label: "اسهال:", at: T_BELLY, val: () => <G>خون‌گیری</G> },
      { label: "قطع پا:", at: T_LEG, val: () => <R>باز هم خون‌گیری!</R> },
    ],
  },
  {
    from: S(4), to: S(7), pill: "نمونه‌ی بارز", name: "جورج واشنگتن", fs: 86, sub: "اولین رئیس‌جمهور آمریکا · ۱۷۹۹", img: "washington.jpg", pos: "50% 17%", zoom: 1.55, nameAt: T_GEORGE,
    rows: [
      { label: "بیماری:", at: T_THROAT, val: () => <G>گلودرد ساده</G> },
      { label: "مدت درمان:", at: T_24, val: () => <>کمتر از <G>{FA(24)} ساعت</G></> },
      { label: "خون کشیده‌شده:", at: T_4L, val: (t) => <R>{FA(Math.round(4 * ramp(t, T_4L, T_POOR, IO)))} لیتر</R> },
    ],
  },
  {
    from: S(7), to: S(9), pill: "درمان شماره‌ی ۲", name: "جراحی زنده!", fs: 100, sub: "قبل از اختراع بی‌هوشی", img: "amputation.jpg", pos: "50% 52%", zoom: 1.1, nameAt: S(7) + 0.15,
    rows: [
      { label: "بی‌حسی:", at: T_NOPAIN, val: () => <R>نداشت</R> },
      { label: "بی‌هوشی:", at: T_NOSLEEP, val: () => <R>نداشت</R> },
      { label: "جراح خوب:", at: T_30, val: () => <><G>{FA(30)} ثانیه</G>، مثل قصاب</> },
    ],
  },
  {
    from: S(9), to: S(14), pill: "شاهکار تاریخ", name: "رابرت لیستن", fs: 92, sub: "جراح لندنی · دهه‌ی ۱۸۴۰", img: "liston.jpg", pos: "50% 26%", zoom: 1.1, nameAt: T_LISTON,
    rows: [
      { label: "عجله:", at: T_RUSH, val: () => <G>خیلی زیاد!</G> },
      { label: "تلفات یه عمل:", at: T_THREE, val: () => <R>{FA(3)} نفر</R> },
      { label: "مرگ‌ومیر:", at: T_GRAVE, val: () => <R>{FA(300)}٪</R> },
    ],
  },
  {
    from: S(14), to: S(18), pill: "تیر آخر", name: "جیوه!", fs: 104, sub: "داروی همه‌چی، از سفلیس تا بواسیر", img: "mercury.jpg", pos: "52% 30%", zoom: 1.2, nameAt: S(14) + 0.15,
    rows: [
      { label: "دندون:", at: T_TEETH, val: () => <R>ریخت!</R> },
      { label: "کلیه:", at: T_KIDNEY, val: () => <R>از کار افتاد</R> },
      { label: "دکتر:", at: T_PROUD, val: () => <G>افتخار می‌کرد!</G> },
    ],
  },
];
export const PANELS = [
  { a: S(11) - 0.2, b: S(14) - 0.05 },
  { a: S(1) + 0.1, b: S(2) - 0.1 },
];
export const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- component ---------- */
export const V61: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V61_FPS;
  const cam = camAt(t);
  const nx = camAt(t + 1 / V61_FPS);
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 5 * wob(t * 0.15, 1), y: 5 * wob(t * 0.15, 4) };
  const atB = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: YS + (p.y - cam.y) * cam.s + dr.y });
  const pa = panelA(t);
  const dim = 1 - 0.9 * pa;
  const bf = blood(t);

  type Ch = { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick"; strike?: number };
  const chips: Ch[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tone?: "brick", strike?: number) => {
    if (t < a0 - 0.15 || t > a1 + 0.05) return;
    chips.push({ key, p, text, an, k: ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)), big, tone, strike });
  };
  chip("achoo", atB({ x: 700, y: 250 }), "اَچه!", "r", T_COLD + 0.25, T_RISK + 0.6, 1);
  chip("head", atB({ x: 600, y: 150 }), "سردرد", "u", T_HEAD, T_BELLY - 0.1, 1);
  chip("belly", atB({ x: 600, y: 1170 }), "اسهال", "d", T_BELLY, T_LEG - 0.1, 1);
  chip("legc", atB({ x: 760, y: B.legCut }), "قطع پا", "r", T_LEG, T_DRAIN, 1, "brick");
  chip("blood", atB({ x: 900, y: 700 }), `خون: ${FA(Math.max(0, Math.round(bf * 5 * 10) / 10)).replace(".", "٫")} لیتر`, "r", T_DRAIN, S(4) + 0.6, 1, bf < 0.4 ? "brick" : undefined);
  chip("white", atB({ x: 600, y: 1300 }), "سفید شد!", "c", T_WHITE, S(4) - 0.1, 1);
  chip("gw", atB({ x: 600, y: 150 }), "بیمار: جورج واشنگتن", "u", T_GEORGE + 0.2, T_THROAT - 0.1, 1);
  chip("throat", atB({ x: 660, y: 470 }), "گلودرد ساده", "r", T_THROAT + 0.2, T_DOCS, 1);
  chip("blood2", atB({ x: 250, y: 700 }), `خون: ${FA(Math.round((1 - 0.78 * ramp(t, T_4L - 0.05, T_POOR, IO)) * 50) / 10).replace(".", "٫")} لیتر`, "l", T_4L, S(7) - 0.1, 1, t > T_POOR - 0.5 ? "brick" : undefined);
  chip("nopain", atB({ x: 470, y: 220 }), "بی‌حسی", "l", T_NOPAIN, S(8) + 0.3, 1, "brick", ramp(t, T_NOPAIN + 0.1, T_NOPAIN + 0.4));
  chip("nosleep", atB({ x: 730, y: 220 }), "بی‌هوشی", "r", T_NOSLEEP, S(8) + 0.3, 1, "brick", ramp(t, T_NOSLEEP + 0.1, T_NOSLEEP + 0.4));
  chip("rush", atB({ x: 600, y: 1500 }), "عجله!", "c", T_RUSH, T_CLEAVER - 0.1, 1, "brick");
  chip("syph", atB({ x: 470, y: 1120 }), "سفلیس", "l", T_SYPH, S(15) - 0.1, 1);
  chip("piles", atB({ x: 730, y: 1120 }), "بواسیر", "r", T_PILES, S(15) - 0.1, 1);
  chip("kid", atB({ x: 600, y: 1100 }), "کلیه: خاموش", "d", T_KIDNEY + 0.35, S(16), 1, "brick");
  chip("luck", { x: 760, y: 860 }, "شانس آوردیم!", "c", T_LUCK, T_TIMES, 1);
  chip("look", { x: 760, y: 1205 }, "ببین! سموم داره می‌زنه بیرون!", "d", T_LOOK, S(17) - 0.1, 1);

  const band = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - 650) / 100) * cl((1460 - p.y) / 100);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * band(body(c)) * dim })).filter((c) => c.k > 0.01);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <World cam={cam} dr={dr} blur={blur} t={t} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.7) 0%, rgba(14,8,5,.35) 55%, rgba(14,8,5,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(0deg, rgba(14,8,5,.6) 0%, rgba(14,8,5,0) 100%)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          <Props t={t} atB={atB} cam={cam} />
          {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
        </g>
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      <Medals t={t} />
      <DeathPrint t={t} />
      <Stamp x={540} y={1180} text="رسماً کشتنش!" k={ramp(t, T_KILL - 0.1, T_KILL + 0.25, BACK) * win(t, T_KILL - 0.15, S(7) + 0.1, 0.1, 0.3)} />
      <Stamp x={540} y={1200} text="مسموم!" k={ramp(t, T_POISON - 0.05, T_POISON + 0.3, BACK) * win(t, T_POISON - 0.1, S(18) + 0.05, 0.1, 0.3)} />
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <LicensePanel t={t} />
      <TheatrePanel t={t} />
      <Stamp x={540} y={1000} text="نتیجه چی شد؟" tone="gold" fs={70} rot={-4} k={ramp(t, S(11) - 0.1, S(11) + 0.2, BACK) * win(t, S(11) - 0.15, S(12) + 0.15, 0.1, 0.25)} />
      <HookTitle t={t} />
      {CARDS.map((d) => <Card key={d.from} d={d} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v61/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};

/* ---------- the chart world ---------- */
const TORSO = "M548,505 C500,530 440,545 400,560 C368,572 360,600 362,650 L402,700 C410,850 440,980 440,1060 C430,1110 418,1160 420,1215 L780,1215 C782,1160 770,1110 760,1060 C760,980 790,850 798,700 L838,650 C840,600 832,572 800,560 C760,545 700,530 652,505 Z";
const ARM = "M368,600 C330,700 302,820 287,950 L257,1280 C242,1302 228,1350 238,1395 C248,1420 278,1416 288,1386 L302,1302 L342,960 C362,840 394,720 407,640 Z";
const LEG = "M424,1195 C419,1400 439,1600 449,1760 C454,1950 447,2150 439,2360 C419,2400 394,2430 404,2455 L502,2455 C507,2420 497,2390 494,2360 C502,2150 517,1950 522,1760 C542,1600 577,1400 600,1215 Z";
const MIR = "translate(1200 0) scale(-1 1)";
const Shapes: React.FC<{ p: React.SVGProps<SVGPathElement> }> = ({ p }) => (
  <>
    <ellipse cx={600} cy={300} rx={112} ry={140} {...(p as React.SVGProps<SVGEllipseElement>)} />
    <ellipse cx={488} cy={312} rx={18} ry={32} {...(p as React.SVGProps<SVGEllipseElement>)} />
    <ellipse cx={712} cy={312} rx={18} ry={32} {...(p as React.SVGProps<SVGEllipseElement>)} />
    <rect x={552} y={400} width={96} height={130} {...(p as React.SVGProps<SVGRectElement>)} />
    <path d={TORSO} {...p} />
    <path d={ARM} {...p} />
    <path d={ARM} transform={MIR} {...p} />
    <path d={LEG} {...p} />
    <path d={LEG} transform={MIR} {...p} />
  </>
);
/** everything that belongs to the patient's skin (outline, pale base, blood level, poison), in chart space */
const BodyArt: React.FC<{ t: number; s: number }> = ({ t, s }) => {
  const bf = blood(t);
  const lvl = BOT - bf * (BOT - TOP);
  const wave = Array.from({ length: 49 }, (_, i) => { const x = -100 + i * 30; return `${i ? "L" : "M"}${x},${(lvl + 7 * Math.sin(t * 4 + i * 0.7)).toFixed(1)}`; }).join("") + " L1340,2700 L-100,2700 Z";
  const pz = poison(t), dd = dead(t);
  const sw = Math.max(5, 2.2 / s);
  return (
    <g>
      <Shapes p={{ fill: "none", stroke: "#F2B860", strokeWidth: sw * 2, strokeLinejoin: "round" }} />
      <Shapes p={{ fill: "#F1E6D6" }} />
      <g clipPath="url(#v61body)">
        <path d={wave} fill="url(#v61blood)" opacity={0.82} />
        {bf > 0.02 && <path d={Array.from({ length: 49 }, (_, i) => { const x = -100 + i * 30; return `${i ? "L" : "M"}${x},${(lvl + 7 * Math.sin(t * 4 + i * 0.7)).toFixed(1)}`; }).join("")} fill="none" stroke="#FFD0B8" strokeWidth={sw} opacity={0.8} />}
        {pz > 0.01 && <rect x={-100} y={0} width={1400} height={2700} fill={`rgba(120,170,96,${0.45 * pz})`} />}
        {dd > 0.01 && <rect x={-100} y={0} width={1400} height={2700} fill={`rgba(170,170,170,${0.25 * dd})`} />}
      </g>
    </g>
  );
};
const Organs: React.FC<{ t: number }> = ({ t }) => {
  const kd = kidneyOff(t);
  const kFill = `rgba(${Math.round(176 - 60 * kd)},${Math.round(84 + 40 * kd)},${Math.round(60 + 70 * kd)},.85)`;
  const L = { fill: "none", stroke: "rgba(122,70,24,.55)", strokeWidth: 5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g>
      <path d="M560,640 C500,650 470,720 478,820 C484,880 530,900 560,860 C572,800 572,700 560,640 Z" {...L} />
      <path d="M640,640 C700,650 730,720 722,820 C716,880 670,900 640,860 C628,800 628,700 640,640 Z" {...L} />
      <path d="M612,742 C596,722 570,740 586,766 L618,800 L650,766 C666,740 640,722 624,742 Z" fill={`rgba(200,72,52,${0.6 + 0.2 * Math.sin(t * 7)})`} stroke="rgba(122,40,20,.7)" strokeWidth={3} />
      <path d="M500,880 C530,860 600,870 610,900 C600,960 540,980 505,950 Z" {...L} />
      <path d="M640,890 C690,870 720,900 705,950 C690,990 640,985 630,950 Z" {...L} />
      <path d="M520,1060 C560,1040 640,1040 680,1060 C700,1080 690,1110 660,1110 C630,1110 620,1090 600,1092 C580,1094 570,1112 540,1112 C510,1112 500,1080 520,1060 Z M530,1140 C580,1120 620,1160 670,1140" {...L} />
      <g transform={`rotate(${kd > 0.5 ? 3 * Math.sin(t * 20) * (1 - ramp(t, T_KIDNEY + 0.6, T_KIDNEY + 1.2)) : 0} 600 1000)`}>
        <path d="M512,960 C485,962 476,1000 488,1030 C498,1052 528,1050 534,1028 C524,1012 526,994 538,982 C536,966 526,958 512,960 Z" fill={kFill} stroke="rgba(90,40,20,.8)" strokeWidth={3} />
        <path d="M688,960 C715,962 724,1000 712,1030 C702,1052 672,1050 666,1028 C676,1012 674,994 662,982 C664,966 674,958 688,960 Z" fill={kFill} stroke="rgba(90,40,20,.8)" strokeWidth={3} />
        {kd > 0.5 && <path d="M488,972 L534,1040 M534,972 L488,1040 M666,972 L712,1040 M712,972 L666,1040" stroke="#D0643F" strokeWidth={6} strokeLinecap="round" opacity={ramp(t, T_KIDNEY + 0.3, T_KIDNEY + 0.5)} />}
      </g>
      <path d="M270,1000 C262,1080 258,1160 262,1240 M300,1010 C292,1090 288,1160 284,1240" stroke="rgba(110,120,200,.6)" strokeWidth={4} fill="none" />
    </g>
  );
};
const Face: React.FC<{ t: number }> = ({ t }) => {
  const dd = dead(t) > 0.5, pe = panicEyes(t), mo = mouthOpen(t), wg = wig(t);
  const blink = (t % 3.7) < 0.12 ? 0.15 : 1;
  const eye = (x: number) => dd ? (
    <path d={`M${x - 14},276 L${x + 14},304 M${x + 14},276 L${x - 14},304`} stroke="#3a2210" strokeWidth={6} strokeLinecap="round" />
  ) : pe > 0.3 ? (
    <g><circle cx={x} cy={290} r={20} fill="#fff" stroke="#3a2210" strokeWidth={4} /><circle cx={x + 3 * Math.sin(t * 9)} cy={290} r={7} fill="#2a1a10" /></g>
  ) : (
    <ellipse cx={x} cy={290} rx={11} ry={13 * blink} fill="#2a1a10" />
  );
  return (
    <g>
      {/* hair: the patient, or Washington's powdered wig */}
      <path d="M490,262 C492,170 540,150 600,150 C660,150 708,170 710,262 C690,212 650,200 600,200 C550,200 510,212 490,262 Z" fill="#5a3a1c" opacity={1 - wg} />
      {wg > 0.01 && (
        <g opacity={wg} transform={`translate(0 ${(1 - wg) * -80})`}>
          <path d="M482,300 C478,170 540,138 600,138 C660,138 722,170 718,300 C700,226 660,206 600,206 C540,206 500,226 482,300 Z" fill="#F4F0E8" stroke="#B8AFA0" strokeWidth={4} />
          {[0, 1].map((i) => <g key={i}><ellipse cx={478} cy={300 + i * 44} rx={26} ry={20} fill="#F4F0E8" stroke="#B8AFA0" strokeWidth={4} /><ellipse cx={722} cy={300 + i * 44} rx={26} ry={20} fill="#F4F0E8" stroke="#B8AFA0" strokeWidth={4} /></g>)}
        </g>
      )}
      <path d={pe > 0.3 ? "M535,248 L582,262 M665,248 L618,262" : "M538,262 Q560,252 582,262 M618,262 Q640,252 662,262"} stroke="#5a3a1c" strokeWidth={6} strokeLinecap="round" fill="none" />
      {eye(560)}{eye(640)}
      <path d="M600,300 L588,345 Q600,352 612,345" stroke="#8a5a2a" strokeWidth={4} fill="none" strokeLinecap="round" />
      {pe > 0.3 && [0, 1].map((i) => <path key={i} d={`M${700 + i * 18},${236 + 30 * ((t * 1.2 + i * 0.5) % 1)} q-6,10 0,16 q6,-6 0,-16 Z`} fill="#9CD6FF" opacity={pe} />)}
      {mo > 0.05 ? (
        <g>
          <ellipse cx={600} cy={388} rx={36} ry={26 * mo} fill="#4a1a10" stroke="#8a4a2a" strokeWidth={4} />
          {TEETH.map((th, i) => {
            const u = ramp(t, th.fall, th.fall + 0.7, Easing.in(Easing.quad)) * (1 - ramp(t, S(18) - 0.2, S(18) + 0.2));
            return <rect key={i} x={th.x - 4} y={366 - 2 * mo + u * 260} width={8.4} height={12} rx={2} fill="#FFFDF4" stroke="#B8AFA0" strokeWidth={1.2} opacity={Math.min(1, mo * 2) * (1 - ramp(t, th.fall + 0.5, th.fall + 0.8))} transform={`rotate(${u * 200 * (i % 2 ? 1 : -1)} ${th.x} ${372 + u * 260})`} />;
          })}
          {t > T_TOXIN - 0.3 && t < S(18) && [0, 1, 2].map((i) => { const u = ((t - T_TOXIN) * 0.8 + i / 3) % 1; return <ellipse key={i} cx={606 + 4 * i} cy={412 + u * 120} rx={6} ry={9} fill="#C8D2DC" opacity={(1 - u) * ramp(t, T_TOXIN - 0.3, T_TOXIN)} />; })}
        </g>
      ) : (
        <path d={dd ? "M572,392 Q600,378 628,392" : "M572,384 Q600,398 628,384"} stroke="#8a4a2a" strokeWidth={5} fill="none" strokeLinecap="round" />
      )}
    </g>
  );
};
export const World: React.FC<{ cam: MCam; dr: Pt; blur: number; t: number }> = ({ cam, dr, blur, t }) => {
  const lg = legGone(t);
  const fx = (lg * 260), fy = lg * 420, fr = lg * 50;
  const soil = ramp(t, T_BURY - 0.3, T_BURY + 0.8, IO);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, #2a1a0d 0%, #170e07 60%, #0e0805 100%)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${SW / 2 - cam.x * cam.s + dr.x}px, ${YS - cam.y * cam.s + dr.y}px) scale(${cam.s})`, filter: blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
        <svg width={1200} height={2600} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs>
            <clipPath id="v61body"><Shapes p={{}} /></clipPath>
            <clipPath id="v61keep"><path d={`M-2000,-2000 H3200 V${B.legCut} H600 V5000 H-2000 Z`} /></clipPath>
            <clipPath id="v61piece"><rect x={600} y={B.legCut} width={700} height={1200} /></clipPath>
            <linearGradient id="v61blood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0705A" /><stop offset="1" stopColor="#A8392A" /></linearGradient>
            <pattern id="v61grid" width={100} height={100} patternUnits="userSpaceOnUse"><path d="M100,0 L0,0 L0,100" fill="none" stroke="rgba(242,184,96,.07)" strokeWidth={2} /></pattern>
          </defs>
          <rect x={-3000} y={-2000} width={7200} height={7000} fill="url(#v61grid)" />
          {/* chart frame + ruler, like an old anatomy plate */}
          <rect x={110} y={40} width={980} height={2520} fill="none" stroke="rgba(242,184,96,.35)" strokeWidth={4} />
          <rect x={130} y={60} width={940} height={2480} fill="none" stroke="rgba(242,184,96,.18)" strokeWidth={2} />
          {Array.from({ length: 25 }, (_, i) => <line key={i} x1={110} y1={100 + i * 100} x2={i % 5 ? 140 : 160} y2={100 + i * 100} stroke="rgba(242,184,96,.4)" strokeWidth={3} />)}
          <text x={1060} y={2520} textAnchor="end" fontFamily={TAG} fontWeight={600} fontSize={40} fill="rgba(242,184,96,.35)">TAB. I · 1799</text>
          <line x1={-600} y1={2470} x2={1800} y2={2470} stroke="rgba(242,184,96,.25)" strokeWidth={4} />
          <g clipPath="url(#v61keep)"><BodyArt t={t} s={cam.s} /></g>
          <g transform={`translate(${fx} ${fy}) rotate(${fr} 740 ${B.legCut})`} opacity={1 - ramp(t, T_LEGCUT + 0.7, T_LEGCUT + 1.2)}>
            <g clipPath="url(#v61piece)"><BodyArt t={t} s={cam.s} /></g>
          </g>
          <Organs t={t} />
          <Face t={t} />
          {/* the throat */}
          {t > T_THROAT - 0.2 && t < S(7) && <circle cx={600} cy={470} r={46 + 6 * Math.sin(t * 6)} fill="url(#v61hot)" opacity={win(t, T_THROAT - 0.1, S(7) - 0.1, 0.3, 0.4)} />}
          <radialGradient id="v61hot"><stop offset="0" stopColor="rgba(255,90,60,.85)" /><stop offset="1" stopColor="rgba(255,90,60,0)" /></radialGradient>
          {/* cut lines */}
          <CutLine x1={455} x2={575} y={B.legCut} k={Math.max(win(t, T_LEG - 0.1, T_DRAIN + 0.2), win(t, T_SAW - 0.2, S(9) - 0.1))} mirror />
          <CutLine x1={250} x2={350} y={B.armCut} k={win(t, T_SAW - 0.2, S(9) - 0.1)} />
          <CutLine x1={455} x2={575} y={B.legCut} k={win(t, S(9) + 0.2, T_LEGCUT)} mirror />
          {/* the soil: «رفته بودیم زیر خاک» */}
          {soil > 0.01 && (
            <g>
              <path d={`M-1400,${2470 - soil * 2500} ${Array.from({ length: 28 }, (_, i) => `L${-1400 + i * 150},${2470 - soil * 2500 + 18 * Math.sin(i * 1.7)}`).join(" ")} L2800,5000 L-1400,5000 Z`} fill="#3a2414" stroke="#8a5a2a" strokeWidth={8} />
              {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-1300 + rnd(i) * 3900} cy={2470 - soil * 2500 + 60 + rnd(i + 5) * 2400} r={10 + rnd(i + 9) * 18} fill="rgba(90,58,28,.8)" />)}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
};
const CutLine: React.FC<{ x1: number; x2: number; y: number; k: number; mirror?: boolean }> = ({ x1, x2, y, k, mirror }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={mirror ? MIR : undefined} opacity={Math.min(1, k)}>
      <line x1={x1 - 30} y1={y} x2={x1 - 30 + (x2 - x1 + 60) * Math.min(1, k)} y2={y} stroke="#D0643F" strokeWidth={8} strokeDasharray="22 14" strokeLinecap="round" />
    </g>
  );
};

/* ---------- props drawn in screen space ---------- */
export const Props: React.FC<{ t: number; atB: (p: Pt) => Pt; cam: MCam; inWindow?: boolean }> = ({ t, atB, cam, inWindow }) => {
  const s = cam.s;
  const out: React.ReactNode[] = [];
  // cold: thermometer + snowflakes
  {
    const a = win(t, T_COLD - 0.2, S(1) - 0.1, 0.3, 0.3);
    if (a > 0.01) {
      const m = atB({ x: 622, y: 392 });
      out.push(<g key="thermo" opacity={a} transform={`rotate(-28 ${m.x} ${m.y})`}><rect x={m.x} y={m.y - 7} width={120 * s} height={14} rx={7} fill="#F3F6F8" stroke="#8E99A4" strokeWidth={2} /><circle cx={m.x + 120 * s} cy={m.y} r={12} fill="#D0643F" /><rect x={m.x + 6} y={m.y - 3} width={(100 * s) * ramp(t, T_COLD, T_COLD + 1.2)} height={6} rx={3} fill="#D0643F" /></g>);
      for (let i = 0; i < 9; i++) {
        const u = (t * 0.35 + i / 9) % 1;
        const p = atB({ x: 380 + rnd(i) * 440, y: 80 + u * 520 });
        out.push(<g key={`sn${i}`} opacity={a * Math.sin(Math.PI * u)} transform={`translate(${p.x} ${p.y}) rotate(${t * 40 + i * 20})`}>{[0, 60, 120].map((r) => <line key={r} x1={-14} y1={0} x2={14} y2={0} transform={`rotate(${r})`} stroke="#CFE8FF" strokeWidth={3.5} strokeLinecap="round" />)}</g>);
      }
    }
  }
  // leeches on the forearm, the head, the belly, the leg
  const leech = (key: string, p: Pt, t0: number, t1: number, ang: number) => {
    const k = win(t, t0, t1, 0.35, 0.3);
    if (k <= 0.01) return;
    const land = ramp(t, t0, t0 + 0.4, BACK);
    const sz = Math.max(38, 120 * s);
    const wig = 1 + 0.12 * Math.sin(t * 7 + p.x);
    out.push(<use key={key} href="#v61leech" x={p.x - sz / 2} y={p.y - sz * 0.25 - (1 - land) * 140} width={sz * wig} height={sz * 0.5} opacity={Math.min(1, k)} transform={`rotate(${ang + 8 * Math.sin(t * 3 + p.y)} ${p.x} ${p.y})`} />);
  };
  [[262, 1040, 70], [300, 1130, 80], [280, 1210, 75], [250, 1110, 95], [322, 1060, 85]].forEach(([x, y, a], i) => leech(`la${i}`, atB({ x, y }), T_LEECH - 0.2 + i * 0.1, S(4) - 0.1, a));
  leech("lh", atB({ x: 600, y: 215 }), T_HEAD + 0.05, S(4) - 0.1, 0);
  leech("lb", atB({ x: 610, y: 1050 }), T_BELLY + 0.05, S(4) - 0.1, 15);
  leech("ll", atB({ x: 770, y: 1640 }), T_LEG + 0.05, S(4) - 0.1, 80);
  // the lancet cut and the bowl (فصد)
  {
    const a = win(t, T_FASD - 0.15, S(3) + 0.2, 0.25, 0.3);
    if (a > 0.01) {
      const p = atB({ x: 268, y: 1240 }), b = atB({ x: 230, y: 1330 });
      out.push(<g key="fasd" opacity={a}>
        <path d={`M${p.x - 40},${p.y - 40} L${p.x + 4},${p.y + 4}`} stroke="#E8ECF0" strokeWidth={7} strokeLinecap="round" />
        {[0, 1, 2].map((i) => { const u = ((t - T_FASD) * 1.4 + i / 3) % 1; return <ellipse key={i} cx={p.x + (b.x - p.x) * u} cy={p.y + (b.y - p.y) * u} rx={6} ry={9} fill="#C0392B" opacity={1 - u * 0.5} />; })}
        <path d={`M${b.x - 60},${b.y} Q${b.x},${b.y + 60} ${b.x + 60},${b.y} Z`} fill="#C9D1D9" stroke="#5f6a75" strokeWidth={3} />
        <ellipse cx={b.x} cy={b.y + 4} rx={50} ry={10} fill="#A8392A" />
      </g>);
    }
  }
  // Washington's doctors with their lancets
  {
    const a = inWindow ? 0 : win(t, T_DOCS - 0.2, T_4L + 0.4, 0.3, 0.35);
    if (a > 0.01) [0, 1, 2].forEach((i) => {
      const u = ramp(t, T_DOCS - 0.1 + i * 0.15, T_DOCS + 0.5 + i * 0.15, OUT);
      const x = (i === 1 ? 940 : 150 + i * 40) + (1 - u) * (i === 1 ? 500 : -500), y = i === 1 ? 1110 : 980 + i * 60;
      out.push(<g key={`doc${i}`} opacity={a} transform={`translate(${x} ${y + 4 * Math.sin(t * 5 + i)}) scale(${i === 1 ? -1.6 : 1.6} 1.6)`}><use href="#v61doctor" x={-55} y={-120} width={110} height={170} /></g>);
    });
  }
  // the 4 litre bowls next to Washington
  {
    const a = win(t, T_4L - 0.2, S(7) - 0.1, 0.3, 0.3);
    if (a > 0.01) [0, 1, 2, 3].forEach((i) => {
      const fill = ramp(t, T_4L + i * ((T_POOR - T_4L) / 4), T_4L + (i + 1) * ((T_POOR - T_4L) / 4), LIN);
      const x = 860, y = 760 + i * 135;
      out.push(<g key={`bw${i}`} opacity={a * ramp(t, T_4L - 0.1 + i * 0.1, T_4L + 0.2 + i * 0.1)}>
        <path d={`M${x - 70},${y} L${x + 70},${y} L${x + 52},${y + 70} L${x - 52},${y + 70} Z`} fill="rgba(201,209,217,.25)" stroke="#C9D1D9" strokeWidth={3} />
        <clipPath id={`v61bw${i}`}><path d={`M${x - 70},${y} L${x + 70},${y} L${x + 52},${y + 70} L${x - 52},${y + 70} Z`} /></clipPath>
        <rect x={x - 72} y={y + 70 - 70 * fill} width={144} height={70} fill="#B8402F" clipPath={`url(#v61bw${i})`} />
        <text x={x - 90} y={y + 48} textAnchor="end" fontFamily={FA_UI} fontWeight={900} fontSize={34} fill={INK} direction="rtl">{FA(i + 1)} لیتر</text>
      </g>);
    });
  }
  // the saw on the arm and the leg («دست و پا رو اره کنه»)
  {
    const a = win(t, T_SAW - 0.15, S(9) - 0.05, 0.2, 0.3);
    if (a > 0.01) [[{ x: 300, y: B.armCut }, -10], [{ x: 740, y: B.legCut }, 8]].forEach(([p, r], i) => {
      const q = atB(p as Pt), sx = 26 * Math.sin(t * 22 + i);
      out.push(<g key={`saw${i}`} opacity={a} transform={`translate(${q.x + sx} ${q.y - 30}) rotate(${r as number})`}><use href="#v61saw" x={-110} y={-40} width={220} height={80} /></g>);
    });
  }
  // Liston's cleaver: one swing through the leg, two fingers fly
  {
    const a = win(t, T_CLEAVER - 0.5, S(11) - 0.1, 0.2, 0.3);
    if (a > 0.01) {
      const p = atB({ x: 740, y: B.legCut });
      const sw = ramp(t, T_CLEAVER - 0.1, T_CLEAVER + 0.25, Easing.in(Easing.cubic));
      const ang = -70 + 150 * sw;
      out.push(<g key="cleaver" opacity={a * (1 - 0.6 * ramp(t, T_LEGCUT + 0.2, T_LEGCUT + 0.6))} transform={`translate(${p.x - 80} ${p.y - 220}) rotate(${ang} 0 220)`}><use href="#v61cleaver" x={-40} y={0} width={110} height={240} /></g>);
      if (sw > 0.3 && sw < 1) for (let i = 0; i < 4; i++) out.push(<path key={`sl${i}`} d={`M${p.x - 260},${p.y - 120 + i * 30} L${p.x + 140},${p.y - 60 + i * 30}`} stroke="rgba(255,240,220,.6)" strokeWidth={4} strokeLinecap="round" opacity={1 - sw} />);
      const hk = win(t, T_FINGERS - 0.5, S(11) - 0.1, 0.3, 0.3);
      if (hk > 0.01) {
        const h = { x: 880, y: 1080 };
        const fly = ramp(t, T_FINGERS + 0.15, T_FINGERS + 0.9, Easing.out(Easing.quad));
        out.push(<g key="hand" opacity={hk}>
          <use href="#v61hand" x={h.x - 80} y={h.y - 90} width={160} height={180} />
          {[0, 1].map((i) => <rect key={i} x={h.x - 18 + i * 26 + fly * (60 + i * 50)} y={h.y - 88 - fly * (120 - i * 40) + fly * fly * 160} width={20} height={64} rx={10} fill="#EFC394" stroke="#8a5a2a" strokeWidth={3} transform={`rotate(${fly * 300 * (i ? -1 : 1)} ${h.x - 8 + i * 26 + fly * (60 + i * 50)} ${h.y - 56 - fly * (120 - i * 40) + fly * fly * 160})`} />)}
          {fly > 0.2 && <text x={h.x} y={h.y + 130} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={44} fill="#FF9C78" direction="rtl">{FA(2)} انگشت دستیار پرید!</text>}
        </g>);
      }
    }
  }
  // mercury: the bottle, the drops into the mouth, the skull on the label
  {
    const a = win(t, T_MERC - 0.4, S(18) - 0.05, 0.3, 0.3);
    if (a > 0.01) {
      const m = atB(B.mouth);
      const bx = Math.min(940, m.x + 260), by = Math.max(720, m.y - 170);
      const tilt = -60 * ramp(t, T_MERC - 0.2, T_MERC + 0.3, IO) * (1 - ramp(t, T_TEETH - 0.3, T_TEETH));
      out.push(<g key="bottle" opacity={a} transform={`rotate(${tilt} ${bx} ${by})`}>
        <use href="#v61bottle" x={bx - 60} y={by - 100} width={120} height={200} />
        {t > T_POISON - 0.3 && <g opacity={ramp(t, T_POISON - 0.3, T_POISON)} transform={`translate(${bx} ${by + 52})`}><path d="M-22,22 L22,-2 M22,22 L-22,-2" stroke="#F3E6C8" strokeWidth={6} strokeLinecap="round" /><circle cx={0} cy={-14} r={16} fill="#F3E6C8" /><rect x={-9} y={-2} width={18} height={10} rx={3} fill="#F3E6C8" /><circle cx={-6} cy={-15} r={4.5} fill="#1a0f06" /><circle cx={6} cy={-15} r={4.5} fill="#1a0f06" /></g>}
      </g>);
      if (t > T_MERC - 0.1 && t < T_TEETH) for (let i = 0; i < 5; i++) {
        const u = ((t - T_MERC) * 1.6 + i / 5) % 1;
        out.push(<circle key={`hg${i}`} cx={bx - 60 + (m.x - bx + 60) * u} cy={by - 30 + (m.y - by + 30) * u + 40 * Math.sin(Math.PI * u)} r={9} fill="url(#v61silver)" opacity={0.95} />);
      }
    }
  }
  // the proud doctor and his speech bubble
  {
    const a = win(t, T_PROUD - 0.4, S(17) - 0.05, 0.3, 0.3);
    if (a > 0.01) {
      out.push(<g key="proud" opacity={a} transform={`translate(${880} ${1100 + 4 * Math.sin(t * 3)}) scale(-1.9 1.9) rotate(${-4 * ramp(t, T_PROUD, T_PROUD + 0.3)})`}><use href="#v61doctor" x={-55} y={-120} width={110} height={170} /></g>);
      out.push(<g key="medal" opacity={a * ramp(t, T_PROUD, T_PROUD + 0.3, BACK)}><path d="M870,1040 L862,1008 M894,1040 L902,1008" stroke="#D0643F" strokeWidth={9} /><circle cx={882} cy={1056} r={22} fill="url(#v61g)" stroke="#6b3d10" strokeWidth={2.5} /></g>);
    }
  }
  // the three gravestones of «you»: bloodletting, surgery, mercury
  {
    const a = inWindow ? 0 : win(t, T_TIMES - 0.3, S(LAST) + 0.2, 0.3, 0.3);
    if (a > 0.01) ["فصد", "جراحی", "جیوه"].forEach((n, i) => {
      const u = ramp(t, T_TIMES - 0.2 + i * 0.22, T_TIMES + 0.3 + i * 0.22, BACK);
      const x = 620 + i * 170, y = 1180;
      out.push(<g key={`gr${i}`} opacity={a * Math.min(1, u * 2)} transform={`translate(${x} ${y + (1 - u) * 120})`}>
        <path d="M-70,60 L-70,-70 Q-70,-130 0,-130 Q70,-130 70,-70 L70,60 Z" fill="#6E6A62" stroke="#2a241c" strokeWidth={4} />
        <text x={0} y={-50} textAnchor="middle" fontFamily={TAG} fontWeight={600} fontSize={30} fill="#2a241c">R.I.P</text>
        <text x={0} y={10} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={36} fill="#FBEBCB" direction="rtl">{n}</text>
        <rect x={-100} y={56} width={200} height={16} rx={8} fill="#3a2414" />
      </g>);
    });
  }
  return <>{out}</>;
};

/* ---------- symbols ---------- */
export const DEFS = (
  <defs>
    <linearGradient id="v61g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <linearGradient id="v61silver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#C9D1D9" /><stop offset="1" stopColor="#8E99A4" />
    </linearGradient>
    <symbol id="v61leech" viewBox="-60 -15 120 30">
      <path d="M-56,0 C-50,-12 -20,-14 0,-13 C26,-12 50,-10 56,0 C50,10 26,12 0,13 C-20,14 -50,12 -56,0 Z" fill="#4A3A22" stroke="#1a120a" strokeWidth={2} />
      {[-36, -22, -8, 6, 20, 34].map((x) => <path key={x} d={`M${x},-11 Q${x + 3},0 ${x},11`} stroke="#6E5A36" strokeWidth={2} fill="none" />)}
      <path d="M-50,-4 C-30,-8 10,-8 48,-3" stroke="#B89A5A" strokeWidth={2} fill="none" opacity={0.7} />
    </symbol>
    <symbol id="v61doctor" viewBox="-55 -120 110 170">
      <rect x={-30} y={-118} width={60} height={46} rx={4} fill="#1a120a" /><rect x={-42} y={-76} width={84} height={8} rx={4} fill="#1a120a" />
      <circle cx={0} cy={-46} r={26} fill="#EFC394" stroke="#8a5a2a" strokeWidth={2.5} />
      <circle cx={-9} cy={-48} r={3.5} fill="#2a1a10" /><circle cx={9} cy={-48} r={3.5} fill="#2a1a10" />
      <path d="M-14,-34 Q0,-26 14,-34" stroke="#5a3a1c" strokeWidth={4} fill="none" />
      <path d="M-38,48 L-34,-12 Q0,-24 34,-12 L38,48 Z" fill="#2E2318" stroke="#0e0805" strokeWidth={2.5} />
      <path d="M-6,-16 L0,10 L6,-16" fill="#F3E6C8" />
      <path d="M30,0 L70,-30" stroke="#E8ECF0" strokeWidth={5} strokeLinecap="round" />
      <rect x={-56} y={14} width={34} height={26} rx={5} fill="#5a3518" stroke="#E0A85A" strokeWidth={2} />
    </symbol>
    <symbol id="v61saw" viewBox="-110 -40 220 80">
      <path d="M-60,-22 L100,-22 L100,6 L-60,6 Z" fill="#D6DCE2" stroke="#5f6a75" strokeWidth={2.5} />
      <path d={`M-60,6 ${Array.from({ length: 16 }, (_, i) => `L${-55 + i * 10},14 L${-50 + i * 10},6`).join(" ")}`} fill="#D6DCE2" stroke="#5f6a75" strokeWidth={2} />
      <path d="M-108,-34 L-60,-34 L-60,16 L-108,16 Q-118,-9 -108,-34 Z" fill="#7A4A22" stroke="#2a1608" strokeWidth={3} />
      <ellipse cx={-84} cy={-9} rx={12} ry={16} fill="#1a0f06" />
    </symbol>
    <symbol id="v61cleaver" viewBox="-40 0 110 240">
      <rect x={-8} y={150} width={22} height={88} rx={8} fill="#7A4A22" stroke="#2a1608" strokeWidth={3} />
      <path d="M-30,10 L60,10 L66,150 L-30,150 Z" fill="#D6DCE2" stroke="#5f6a75" strokeWidth={3} />
      <circle cx={-12} cy={30} r={8} fill="#0e0805" />
      <path d="M58,14 L64,146" stroke="#FFFFFF" strokeWidth={3} opacity={0.8} />
    </symbol>
    <symbol id="v61hand" viewBox="-80 -90 160 180">
      <path d="M-50,90 L-50,0 Q-52,-20 -36,-24 L40,-24 Q60,-20 56,0 L56,90 Z" fill="#3a2a1a" />
      {[-34, -8, 18, 44].map((x, i) => <rect key={i} x={x - 10} y={-88 + (i === 0 || i === 3 ? 10 : 0)} width={20} height={i === 1 || i === 2 ? 0 : 64} rx={10} fill="#EFC394" stroke="#8a5a2a" strokeWidth={3} />)}
      <path d="M-46,-20 L52,-20 L52,40 Q0,56 -46,40 Z" fill="#EFC394" stroke="#8a5a2a" strokeWidth={3} />
      <path d="M-46,10 Q-80,-6 -70,-36" stroke="#8a5a2a" strokeWidth={3} fill="#EFC394" />
    </symbol>
    <symbol id="v61bottle" viewBox="-60 -100 120 200">
      <rect x={-16} y={-98} width={32} height={22} rx={4} fill="#7A4A22" stroke="#2a1608" strokeWidth={2} />
      <path d="M-14,-76 L14,-76 L14,-50 Q48,-36 48,0 L48,82 Q48,96 34,96 L-34,96 Q-48,96 -48,82 L-48,0 Q-48,-36 -14,-50 Z" fill="rgba(200,215,225,.35)" stroke="#E8ECF0" strokeWidth={3} />
      <path d="M-44,20 L44,20 L44,82 Q44,92 34,92 L-34,92 Q-44,92 -44,82 Z" fill="url(#v61silver)" />
      <rect x={-36} y={-16} width={72} height={30} rx={4} fill="#F3E6C8" stroke="#8a6a3a" strokeWidth={2} />
      <text x={0} y={6} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={20} fill="#3a2210" direction="rtl">جیوه</text>
    </symbol>
  </defs>
);
const LINE = { fill: "none", stroke: "url(#v61g)", strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/* ---------- overlays ---------- */
export type An = "u" | "d" | "l" | "r";
export const Leader: React.FC<{ p: Pt; an: An; k: number }> = ({ p, an, k }) => {
  const d = 24 * Math.min(1, k);
  const [dx, dy] = an === "u" ? [0, -d] : an === "d" ? [0, d] : an === "l" ? [-d, 0] : [d, 0];
  return <line x1={p.x + dx * 0.3} y1={p.y + dy * 0.3} x2={p.x + dx} y2={p.y + dy} stroke="rgba(255,226,160,.9)" strokeWidth={1.8} opacity={Math.min(1, k)} />;
};
export const Chip: React.FC<{ x: number; y: number; text: string; an: An | "c"; k: number; big: number; t: number; tone?: "brick"; strike?: number }> = ({ x, y, text, an, k, big, t, tone, strike }) => {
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
    }}>
      {text}
      {strike !== undefined && strike > 0 && <div style={{ position: "absolute", left: "6%", top: "52%", height: 7, width: `${88 * strike}%`, background: BRICK, borderRadius: 4, transform: "rotate(-8deg)", boxShadow: "0 0 10px rgba(208,100,63,.8)" }} />}
    </div>
  );
};
export const Stamp: React.FC<{ x: number; y: number; text: string; k: number; tone?: "brick" | "gold"; fs?: number; rot?: number }> = ({ x, y, text, k, tone = "brick", fs = 66, rot = -6 }) => {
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
export const Medal: React.FC<{ x: number; y: number; size: number; k: number; t: number; label?: string; warn?: boolean; children: React.ReactNode }> = ({ x, y, size, k, t, label, warn, children }) => (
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
/** a clock (24 hours racing) or a stopwatch (30 seconds) */
const Clock: React.FC<{ t: number; at: number; dur: number; turns: number; watch?: boolean }> = ({ t, at, dur, turns, watch }) => {
  const u = ramp(t, at, at + dur, LIN);
  const a1 = u * turns * 360, a2 = u * turns * 30;
  return (
    <g>
      {watch && <><rect x={90} y={14} width={20} height={18} rx={3} fill="url(#v61g)" /><path d="M140,34 L150,24" {...LINE} /></>}
      <circle cx={100} cy={108} r={72} fill="#F3E6C8" stroke="url(#v61g)" strokeWidth={6} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={100 + 60 * Math.sin(a)} y1={108 - 60 * Math.cos(a)} x2={100 + 68 * Math.sin(a)} y2={108 - 68 * Math.cos(a)} stroke="#3a2210" strokeWidth={i % 3 ? 2 : 4} />; })}
      {watch && <path d={`M100,108 L100,40 A68,68 0 ${u > 0.5 ? 1 : 0},1 ${100 + 68 * Math.sin(u * Math.PI * 2)},${108 - 68 * Math.cos(u * Math.PI * 2)} Z`} fill="rgba(208,100,63,.4)" />}
      {!watch && <line x1={100} y1={108} x2={100 + 34 * Math.sin((a2 * Math.PI) / 180)} y2={108 - 34 * Math.cos((a2 * Math.PI) / 180)} stroke="#3a2210" strokeWidth={6} strokeLinecap="round" />}
      <line x1={100} y1={108} x2={100 + 56 * Math.sin((a1 * Math.PI) / 180)} y2={108 - 56 * Math.cos((a1 * Math.PI) / 180)} stroke="#D0643F" strokeWidth={4} strokeLinecap="round" />
      <circle cx={100} cy={108} r={6} fill="#3a2210" />
    </g>
  );
};
export const Medals: React.FC<{ t: number; pos?: Pt; size?: number; noRisk?: boolean }> = ({ t, pos = { x: 845, y: 820 }, size = 250, noRisk }) => {
  const els: React.ReactNode[] = [];
  {
    const a = win(t, T_24 - 0.25, T_4L + 0.1, 0.3, 0.3);
    if (a > 0.01) els.push(<Medal key="24" x={pos.x - 10} y={pos.y} size={size} k={ramp(t, T_24 - 0.25, T_24 + 0.15, BACK) * a} t={t} label={`کمتر از ${FA(24)} ساعت`}><Clock t={t} at={T_24} dur={1.1} turns={24} /></Medal>);
  }
  {
    // «مثل قصاب» (a cleaver), then «تو ۳۰ ثانیه» (the stopwatch runs out)
    const a = win(t, T_BUTCHER - 0.25, T_SAW + 0.2, 0.3, 0.3);
    if (a > 0.01) {
      const left = Math.max(0, 30 - Math.floor(30 * ramp(t, T_30, T_30 + 0.75, LIN)));
      const watch = t >= T_30 - 0.1;
      els.push(<Medal key="30" x={pos.x} y={pos.y} size={size} k={ramp(t, T_BUTCHER - 0.25, T_BUTCHER + 0.15, BACK) * a} t={t} label={watch ? `${FA(left)} ثانیه!` : "مثل قصاب!"} warn={watch && left < 10}>
        {watch ? <Clock t={t} at={T_30} dur={0.75} turns={1} watch /> : <g transform={`translate(100 100) rotate(${-30 + 20 * Math.sin(t * 12)}) translate(-50 -108) scale(0.9)`}><use href="#v61cleaver" x={0} y={0} width={110} height={240} /></g>}
      </Medal>);
    }
  }
  {
    const a = win(t, T_RISK - 0.2, S(1) - 0.05, 0.3, 0.3);
    if (a > 0.01 && !noRisk) els.push(<RiskMeter key="risk" t={t} a={a} />);
  }
  return <>{els}</>;
};
/** «احتمال اینکه دکتر به گات بده ۱۰ برابر بیشتر از خود مریضی بود» */
const RiskMeter: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const r1 = ramp(t, T_RISK, T_RISK + 0.4), r2 = ramp(t, T_DOC0, T_10 + 0.4, IO);
  const W1 = 64, W2 = 640;
  const row = (y: number, label: string, w: number, k: number, x: string, tone: "gold" | "brick") => (
    <div dir="rtl" style={{ position: "absolute", left: 40, right: 40, top: y, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, k * 2) }}>
      <div style={{ width: 210, fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: INK, whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ height: 40, width: w * k, borderRadius: 10, ...(tone === "gold" ? PILL : BPILL), boxShadow: "0 6px 16px rgba(0,0,0,.4)" }} />
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 44, color: tone === "gold" ? GOLD : "#FF9C78", whiteSpace: "nowrap" }}>{x}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1040, height: 220, borderRadius: 26, background: "rgba(20,12,6,.9)", border: "1.5px solid rgba(242,184,96,.6)", boxShadow: "0 14px 34px rgba(0,0,0,.55)", opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: GOLD }}>احتمال مرگ</div>
      {row(64, "از خود مریضی", W1, r1, `×${FA(1)}`, "gold")}
      {t > T_DOC0 - 0.1 && row(138, "از دکترت!", Math.min(W2, 30 + W2 * r2 * 0.92), Math.min(1, r2 * 3), `×${FA(Math.max(1, Math.round(10 * r2)))}`, "brick")}
    </div>
  );
};
/** the doctor's licence, then «قتل عمد» stamped across it */
export const LicensePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[1].a, PANELS[1].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const st = ramp(t, T_MURDER - 0.05, T_MURDER + 0.3, BACK);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 150, right: 150, top: 700, height: 470, borderRadius: 12, opacity: a, transform: `translateY(${(1 - a) * 40}px) rotate(${-2 + 1 * Math.sin(t)}deg)`,
      background: "linear-gradient(180deg,#F3E6C8,#E2CFA4)", border: "10px double #A8692A", boxShadow: "0 20px 50px rgba(0,0,0,.6)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 56, color: "#5a3518" }}>مجوز طبابت</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 102, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: "#7a5a2a" }}>دارنده‌ی این برگه حق دارد بیمار را «درمان» کند</div>
      {[170, 210, 250, 290].map((y) => <div key={y} style={{ position: "absolute", left: 60, right: 60, top: y, height: 3, background: "rgba(122,90,42,.35)" }} />)}
      <div style={{ position: "absolute", left: 40, top: 320, width: 110, height: 110, borderRadius: 55, background: "radial-gradient(circle at 40% 35%, #D9604A, #8E2A1C)", boxShadow: "0 4px 10px rgba(0,0,0,.4)" }} />
      <div style={{ position: "absolute", right: 60, top: 380, width: 260, height: 3, background: "#5a3518" }} />
      <div style={{ position: "absolute", right: 60, top: 390, width: 260, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 24, color: "#7a5a2a" }}>امضای دکتر</div>
      {st > 0.01 && <div style={{ position: "absolute", left: "50%", top: 230, transform: `translate(-50%,-50%) rotate(-12deg) scale(${1.8 - 0.8 * st})`, opacity: Math.min(1, st * 1.5), fontFamily: FA_T, fontWeight: 900, fontSize: 88, color: "#C0392B", border: "8px solid #C0392B", borderRadius: 18, padding: "0 30px 10px", whiteSpace: "nowrap", background: "rgba(243,230,200,.6)" }}>قتل عمد!</div>}
    </div>
  );
};
/** Washington's death print («Death of Washington, Dec. 14, 1799») */
export const DeathPrint: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, T_POOR - 0.1, S(7) - 0.05, 0.35, 0.3);
  if (a <= 0.01) return null;
  const k = ramp(t, T_POOR - 0.1, T_POOR + 0.35, BACK);
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: 720, height: 600, opacity: a, transform: `translateY(${(1 - Math.min(1, k)) * 60}px) rotate(${-2.5 + 0.6 * Math.sin(t * 0.8)}deg) scale(${0.9 + 0.1 * k})` }}>
      <div style={{ position: "absolute", inset: 0, background: "#F3E6C8", padding: 16, boxShadow: "0 24px 60px rgba(0,0,0,.65)" }}>
        <Img src={staticFile("v61/footage/deathbed.jpg")} style={{ width: "100%", height: 500, objectFit: "cover", objectPosition: "50% 45%", filter: "sepia(.25) contrast(1.05)" }} />
        <div dir="rtl" style={{ textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: "#3a2210", marginTop: 8 }}>مرگ واشنگتن، ۱۴ دسامبر ۱۷۹۹</div>
      </div>
      <div style={{ position: "absolute", left: 380, top: -22, width: 140, height: 44, background: "rgba(242,184,96,.55)", transform: "rotate(3deg)" }} />
    </div>
  );
};

/* ---------- hook ---------- */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.3, S(2) - 0.15, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k0 = ramp(t, -0.3, 0.1, BACK), k1 = ramp(t, -0.2, 0.2, BACK), k2 = ramp(t, -0.1, 0.3, BACK);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 224, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
      <div style={{ marginTop: 30, transform: `scale(${(0.8 + 0.2 * k1) * (0.9 + 0.1 * Math.min(1.1, k0))})` }}>
        <div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: 140, lineHeight: 1.12, ...goldText }}>پزشکی قرن ۱۸</div>
      </div>
      <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 52, color: "#fff", opacity: Math.min(1, k2), textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>دکتر یا جلاد؟</div>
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
export const Card: React.FC<{ d: CardD; t: number }> = ({ d, t }) => {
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
        <div style={{ height: d.fs * 1.3, position: "relative", marginTop: 2 }}>
          {nk > 0 ? (
            <div style={{ clipPath: `inset(-20% -2% -20% ${(1 - nk) * 100}%)`, fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, whiteSpace: "nowrap", ...goldText }}>{d.name}</div>
          ) : (
            <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, color: "rgba(242,184,96,.3)", letterSpacing: 6 }}>؟؟؟</div>
          )}
        </div>
        <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, lineHeight: 1.3, color: "rgba(251,235,203,.85)", opacity: nk, whiteSpace: "nowrap" }}>{d.sub}</div>
        <div style={{ marginTop: 6 }}>{d.rows.map((r) => <Row key={r.label} t={t} at={r.at} label={r.label}>{r.val(t)}</Row>)}</div>
      </div>
      <Portrait src={d.img} pos={d.pos} zoom={d.zoom ?? 1} t={t} at={d.nameAt} />
    </div>
  );
};
const Portrait: React.FC<{ src: string; pos: string; zoom: number; t: number; at: number }> = ({ src, pos, zoom, t, at }) => {
  const fl = ramp(t, at - 0.2, at + 0.2, IO);
  const sx = Math.max(0.02, Math.abs(Math.cos(fl * Math.PI)));
  return (
    <div style={{ width: 238, height: 322, position: "relative", flex: "none", transform: `scaleX(${sx}) rotate(${0.8 * Math.sin(t * 1.3)}deg)` }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: "119px 119px 16px 16px", overflow: "hidden", background: "radial-gradient(circle at 50% 35%, #3d2611 0%, #1c1209 70%)",
        boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 34px rgba(0,0,0,.6)",
      }}>
        {fl >= 0.5 ? (
          <Img src={staticFile(`v61/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1 + 0.04 * ramp(t, at, at + 4, LIN))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 190, color: "rgba(242,184,96,.55)", paddingBottom: 30 }}>؟</div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.45) 100%)" }} />
      </div>
    </div>
  );
};

/* ---------- Liston's operating theatre ---------- */
const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number }> = ({ a, children, top = 690, height = 560 }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`,
    background: "linear-gradient(180deg, rgba(36,22,10,.97), rgba(14,8,5,.97))", border: "1.5px solid rgba(242,184,96,.55)",
    boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
  }}>{children}</div>
);
const Person: React.FC<{ x: number; y: number; robe: string; dead: number; scared?: number; lie?: boolean; rot?: number; hat?: boolean; sc?: number }> = ({ x, y, robe, dead, scared = 0, lie, rot = 0, hat, sc = 1.3 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <g transform={lie ? "rotate(-90)" : undefined}>
      <rect x={-36} y={-110} width={72} height={110} rx={32} fill={robe} stroke="#1a0f06" strokeWidth={2.5} />
      <circle cx={0} cy={-140} r={32} fill={dead > 0.5 ? "#B8C9A8" : "#EFC394"} stroke="#8a5a2a" strokeWidth={2.5} />
      {hat && <><rect x={-22} y={-200} width={44} height={36} rx={3} fill="#1a120a" /><rect x={-32} y={-168} width={64} height={7} rx={3} fill="#1a120a" /></>}
      {dead > 0.5 ? (
        <path d="M-18,-150 L-6,-138 M-6,-150 L-18,-138 M6,-150 L18,-138 M18,-150 L6,-138" stroke="#2a1a10" strokeWidth={3.5} strokeLinecap="round" />
      ) : scared > 0.3 ? (
        <g><circle cx={-11} cy={-144} r={8} fill="#fff" stroke="#2a1a10" strokeWidth={2} /><circle cx={11} cy={-144} r={8} fill="#fff" stroke="#2a1a10" strokeWidth={2} /><circle cx={-11} cy={-144} r={3} fill="#2a1a10" /><circle cx={11} cy={-144} r={3} fill="#2a1a10" /><ellipse cx={0} cy={-124} rx={7} ry={9} fill="#4a1a10" /></g>
      ) : (
        <g fill="#2a1a10"><circle cx={-11} cy={-144} r={3.5} /><circle cx={11} cy={-144} r={3.5} /></g>
      )}
    </g>
  </g>
);
export const TheatrePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[0].a, PANELS[0].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const graves = ramp(t, S(13) - 0.1, S(13) + 0.3);
  const inf = ramp(t, T_INFECT - 0.1, T_INFECT + 0.5);
  const d1 = ramp(t, T_INFECT + 0.3, T_INFECT + 0.5), fear = ramp(t, T_FEAR - 0.1, T_FEAR + 0.2), fall = ramp(t, T_STROKE, T_STROKE + 0.5, Easing.bounce);
  const spec = ramp(t, T_SPECT - 0.15, T_SPECT + 0.2, BACK);
  return (
    <Panel a={a}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 48, ...goldText }}>{graves > 0.5 ? "یه عمل، سه تا قبر!" : "سالن جراحی لیستن"}</div>
      <svg width={960} height={560} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <g opacity={1 - graves}>
          {/* the gallery benches */}
          {[0, 1, 2].map((i) => <path key={i} d={`M${40 + i * 30},${150 + i * 50} Q480,${110 + i * 50} ${920 - i * 30},${150 + i * 50}`} fill="none" stroke="rgba(242,184,96,.35)" strokeWidth={10} />)}
          {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={120 + i * 90} cy={128 + (i % 2) * 50} r={16} fill="rgba(239,195,148,.35)" />)}
          {/* the table */}
          <rect x={300} y={400} width={360} height={26} rx={8} fill="#5a3518" stroke="#E0A85A" strokeWidth={2} />
          <path d="M330,426 L320,500 M630,426 L640,500" stroke="#E0A85A" strokeWidth={6} />
          <Person x={650} y={353} robe="#E8DCC0" dead={d1} lie rot={0} />
          <text x={480} y={470} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={28} fill={INK} direction="rtl">بیمار</text>
          <Person x={800} y={500} robe="#4A3020" dead={d1} rot={d1 * -70} />
          <text x={800} y={538} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={28} fill={INK} direction="rtl">دستیار</text>
          <Person x={170} y={500} robe="#2E2318" dead={0} hat />
          <text x={170} y={538} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={28} fill={GOLD} direction="rtl">لیستن</text>
          {spec > 0.01 && <g opacity={Math.min(1, spec)}><Person x={700} y={262} robe="#5E4A8A" dead={fall > 0.6 ? 1 : 0} scared={fear} rot={fall * -80} sc={0.95} />{fear > 0.3 && fall < 0.5 && <text x={748} y={120} fontFamily={FA_T} fontWeight={900} fontSize={58} fill="#FF9C78">!</text>}<text x={830} y={236} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={28} fill={INK} direction="rtl">بیننده</text></g>}
          {/* germs */}
          {inf > 0.01 && Array.from({ length: 14 }, (_, i) => {
            const tx = i % 2 ? 520 + (rnd(i) - 0.5) * 300 : 800 + (rnd(i) - 0.5) * 150, ty = i % 2 ? 340 + (rnd(i + 3) - 0.5) * 90 : 400 + (rnd(i + 3) - 0.5) * 160;
            return <g key={i} opacity={inf * (1 - ramp(t, S(13) - 0.3, S(13)))} transform={`translate(${tx + 6 * Math.sin(t * 4 + i)} ${ty + 6 * Math.cos(t * 3 + i)}) rotate(${t * 90 + i * 40})`}>
              <circle r={12} fill="#7DBA5A" stroke="#3E6A2A" strokeWidth={2} />{[0, 1, 2, 3, 4, 5].map((j) => <line key={j} x1={0} y1={0} x2={18 * Math.cos(j)} y2={18 * Math.sin(j)} stroke="#3E6A2A" strokeWidth={2.5} />)}
            </g>;
          })}
        </g>
        {graves > 0.01 && ["بیمار", "دستیار", "بیننده"].map((n, i) => {
          const u = ramp(t, S(13) + i * 0.18, S(13) + 0.45 + i * 0.18, BACK);
          const x = 760 - i * 280, y = 420;
          return (
            <g key={i} opacity={graves * Math.min(1, u * 2)} transform={`translate(${x} ${y + (1 - u) * 140})`}>
              <path d="M-80,80 L-80,-80 Q-80,-150 0,-150 Q80,-150 80,-80 L80,80 Z" fill="#6E6A62" stroke="#2a241c" strokeWidth={4} />
              <text x={0} y={-60} textAnchor="middle" fontFamily={TAG} fontWeight={600} fontSize={34} fill="#2a241c">R.I.P</text>
              <text x={0} y={10} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={40} fill="#FBEBCB" direction="rtl">{n}</text>
              <rect x={-120} y={76} width={240} height={18} rx={9} fill="#3a2414" />
            </g>
          );
        })}
      </svg>
      {graves > 0.01 && <div style={{ position: "absolute", left: 40, top: 96, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 52, padding: "0 24px 8px", borderRadius: 16, transform: `rotate(-5deg) scale(${1.6 - 0.6 * ramp(t, T_GRAVE - 0.05, T_GRAVE + 0.3, BACK)})`, opacity: ramp(t, T_GRAVE - 0.05, T_GRAVE + 0.2) }}>مرگ‌ومیر {FA(300)}٪!</div>}
      {graves > 0.01 && t < T_GRAVE && <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 40, color: INK, opacity: ramp(t, T_ONE - 0.1, T_ONE + 0.2) }}><span style={{ textDecoration: "line-through", textDecorationColor: BRICK }}>{FA(1)} نفر درمان</span> ← <span style={{ color: "#FF9C78" }}>{FA(3)} نفر قبرستون</span></div>}
    </Panel>
  );
};

/* ---------- the end: follow ---------- */
export const EndFollow: React.FC<{ t: number }> = ({ t }) => {
  const a0 = S(LAST) + 0.1;
  if (t < a0) return null;
  const k = ramp(t, a0, a0 + 0.4, BACK);
  const tap = ramp(t, T_FOLLOW - 0.05, T_FOLLOW + 0.1);
  const done = ramp(t, T_FOLLOW + 0.05, T_FOLLOW + 0.35, BACK);
  const cur = ramp(t, a0 + 0.6, T_FOLLOW - 0.05, IO);
  return (
    <>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: Math.min(1, k) }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 96, lineHeight: 1.2, ...goldText }}>فکت‌های سمی تاریخ</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 50, color: INK, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>بعدی‌ها دارک‌ترن!</div>
      </div>
      <div dir="rtl" style={{
        position: "absolute", left: 140, right: 140, top: 1110, height: 150, borderRadius: 75, display: "flex", alignItems: "center", gap: 24, padding: "0 26px",
        background: "rgba(20,12,6,.94)", border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 0 40px rgba(255,186,84,.35)",
        opacity: Math.min(1, k), transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.05 * tap * (1 - done))})`,
      }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, border: `3px solid ${GOLD}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <Img src={staticFile("v61/logo-mark.png")} style={{ width: 66, height: 55 }} />
        </div>
        <div style={{ flex: 1, fontFamily: TAG, fontWeight: 600, fontSize: 44, color: INK, direction: "ltr", textAlign: "right" }}>Agarlogy</div>
        <div style={{
          fontFamily: FA_UI, fontWeight: 900, fontSize: 40, padding: "6px 30px 12px", borderRadius: 40, whiteSpace: "nowrap",
          ...(done > 0.5 ? { background: "transparent", color: GOLD, border: `2.5px solid ${GOLD}` } : { ...PILL, border: "2.5px solid transparent" }),
        }}>{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</div>
      </div>
      <svg width={90} height={110} viewBox="0 0 60 74" style={{ position: "absolute", left: 300 + 300 * (1 - cur), top: 1195 + 260 * (1 - cur) + 10 * tap * (1 - done), opacity: Math.min(1, k) * (1 - ramp(t, T_FOLLOW + 0.8, T_FOLLOW + 1.1)) }}>
        <path d="M22,4 Q28,4 28,10 L28,30 L44,32 Q54,34 52,46 L48,62 Q46,70 38,70 L24,70 Q18,70 14,64 L4,46 Q2,40 8,38 Q12,38 16,44 L16,10 Q16,4 22,4 Z" fill="#FFF3D0" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ---------- logo + captions ---------- */
export const Logo: React.FC = () => (
  <div style={{ position: "absolute", left: 38, top: 96, width: 112, display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.55 }}>
    <Img src={staticFile("v61/logo-mark.png")} style={{ width: 90, height: 75, filter: "drop-shadow(0 0 3px rgba(0,0,0,.6))" }} />
    <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 22, letterSpacing: 1.2, color: "#fff", marginTop: 2, textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>Agarlogy</div>
  </div>
);
const KW = ["۱۸", "دکتر", "دکترا", "۱۰", "قتل", "عمد", "مجوز", "فصد", "حجامت", "زالو", "خون", "سفید", "جورج", "واشنگتن", "۲۴", "۴", "لیتر", "سقط", "کشتنش", "بی‌هوشی", "هوشی", "حسی",
  "قصاب", "۳۰", "اره", "رابرت", "لیستن", "ساطور", "انگشت‌های", "عفونت", "سکته", "۳", "قبرستون", "جیوه", "سفلیس", "بواسیر", "دندونای", "کلیه‌ش", "سموم", "مسموم", "خاک", "سمی", "دارکِ", "اگرلوژِی"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
const show = (w: string) => w.replace(/[ً-ْـ]/g, "").replace(/[«»:…!؛]/g, "").replace(/[،.]$/, "");
type Chunk = { words: { w: string; s: number; e: number; kw: boolean }[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  LINES.forEach((ln) => {
    const timed = ln.words.filter((w) => show(w.w).trim()).map((w) => ({ ...w, kw: isKW(w.w) }));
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
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = CHUNKS.findIndex((c, k) => t >= c.s - 0.08 && t < (CHUNKS[k + 1] ? Math.min(CHUNKS[k + 1].s - 0.08, c.e + 0.5) : c.e + 0.5));
  if (i < 0) return null;
  const c = CHUNKS[i];
  const k = cl((t - c.s + 0.08) / 0.14);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 50, right: 50, top: 1340, textAlign: "center",
      fontFamily: FA_UI, fontWeight: 900, fontSize: 64, lineHeight: 1.35,
      transform: `translateY(${(1 - k) * 16}px) scale(${0.96 + 0.04 * k})`, opacity: k,
    }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        return (
          <span key={j} style={{ color: w.kw ? (on ? GOLD : "rgba(242,184,96,.55)") : on ? "#fff" : "rgba(255,255,255,.55)", textShadow: SHADOW, margin: "0 8px", display: "inline-block" }}>
            {show(w.w)}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- look frames ---------- */
export const V61_LOOK: number[] = [
  0.05, T_COLD + 0.5, T_10 + 0.5, T_MURDER + 0.5, T_LEECH + 0.5, T_HEAD + 0.3, T_LEG + 0.3, T_WHITE + 0.3, T_GEORGE + 0.6, T_THROAT + 0.5,
  T_DOCS + 0.8, T_24 + 0.6, T_4L + 1.2, T_POOR + 0.8, T_KILL + 0.3, T_NOSLEEP + 0.5, T_BUTCHER + 0.3, T_30 + 0.5, T_SAW + 0.5, T_LISTON + 0.4,
  T_CLEAVER + 0.2, T_LEGCUT + 0.5, T_FINGERS + 0.6, S(11) + 0.3, T_INFECT + 0.6, T_STROKE + 0.5, T_GRAVE + 0.3, T_SYPH + 0.5, T_MERC + 0.5,
  T_TEETH + 0.9, T_KIDNEY + 0.6, T_LOOK + 0.5, T_POISON + 0.4, T_TIMES + 0.8, T_BURY + 0.6, T_FOLLOW + 0.6, TOTAL - 0.1,
];
