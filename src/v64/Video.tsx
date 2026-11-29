import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import BD from "./borders.json";
import MG from "./mapgeo.json";
import VO from "./vo.json";

// v64 · Agarlogy short · «عرق سگی از کی شد سگی؟» (the user's text + Gemini take, tempo 1.25).
// The v62 look (satellite map + brown/gold card with archive pictures + literal comic motion) on a new map of Iran:
// the hook bottle with a hidden label that barks, a VHS rewind to the late 1330s, Lalehzar (archive photos), Meykadeh in Qazvin
// with bottles hopping to Tehran, a copper still and a 55 % gauge, a drinker whose throat burns and brain freezes, the label
// reveal (magnifier, the hunting dog, «اصیل» rosette, print stamp, the real Commons photo), the «alcohol + dog = سگی» equation,
// the rumour spreading through Tehran's cafés, the panicking managers peeling the dog off, the name locked in the brain and
// spoken all over Iran, and the follow card. Self-contained for the GitHub render.
export const V64_FPS = 30;
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const TOTAL = VO.total + 0.4;
export const V64_FRAMES = Math.ceil(TOTAL * V64_FPS);
const SW = 1080, SH = 1920;

const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
if (typeof window !== "undefined") {
  const h = delayRender("v64 fonts");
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
const OL = "#2a1a0e";
// background-clip:text only paints inside the element's box: the padding gives room for what sticks out of the line box
// (the top stroke of «گ», the dots of «ق», «ی» tails); the negative margin keeps the layout where it was.
// Use it on single-line blocks only (two lines → one block with <br />), or sibling margins collapse.
const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 12px rgba(0,0,0,.6))", padding: "0.32em 0.14em", margin: "-0.32em -0.14em",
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
const pop = (t: number, a: number, d = 0.35) => ramp(t, a - 0.05, a - 0.05 + d, BACK);
const FA = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
const norm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌]/g, "");
const S = (n: number) => LINES[n].s;
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) { const v = norm(x.w); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } }
  }
  throw new Error(`v64 Wd: "${w}" not in line ${n}`);
};
const wob = (t: number, seed: number) => 0.6 * Math.sin(t * 0.9 + seed) + 0.4 * Math.sin(t * 0.53 + seed * 2.1);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * cl(u))).join(",")})`;

/* ---------- map ---------- */
const MAP_W = MG.W, MAP_H = MG.H;
type LL = [number, number];
type Pt = { x: number; y: number };
const proj = (lon: number, lat: number): Pt => ({ x: (lon - MG.LON0) * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) });
const pl = (ll: LL) => proj(ll[0], ll[1]);
const C: Record<string, LL> = {
  tehran: [51.42, 35.69], qazvin: [50.0, 36.27], tabriz: [46.29, 38.08], mashhad: [59.6, 36.3], isfahan: [51.67, 32.65], shiraz: [52.53, 29.6],
  rasht: [49.58, 37.28], hamedan: [48.51, 34.8], kerman: [57.08, 30.28], ahvaz: [48.67, 31.32], yazd: [54.36, 31.9], kermanshah: [47.06, 34.31],
  gorgan: [54.43, 36.84], arak: [49.69, 34.09], bandar: [56.27, 27.18], zahedan: [60.86, 29.5], urmia: [45.07, 37.55], sari: [53.06, 36.56],
  bushehr: [50.84, 28.97], iran_c: [53.6, 32.4],
};
const mp = (c: string) => pl(C[c]);
const CITIES = ["tehran", "qazvin", "tabriz", "mashhad", "isfahan", "shiraz", "rasht", "hamedan", "kerman", "ahvaz", "yazd", "kermanshah", "gorgan", "bandar", "zahedan", "urmia", "bushehr"];

/* ---------- word times ---------- */
const T_SAGI = Wd(0, "سگی", 1), T_TOXIC = Wd(0, "سمی");
const T_BACK = Wd(1, "برمی‌گرده"), T_LATE = Wd(1, "اواخر"), T_30 = Wd(1, "۳۰");
const T_HOODS = Wd(2, "محله‌های"), T_LALE = Wd(2, "لاله‌زار"), T_AHL = Wd(2, "اهلِ"), T_DRINK = Wd(2, "نوشیدنی"), T_KALLE = Wd(2, "کله‌پاشون");
const T_MEY = Wd(3, "میکده"), T_POTION = Wd(3, "معجونِ"), T_MARKET = Wd(3, "روانه");
const T_RAISIN = Wd(4, "کشمش"), T_PURE = Wd(4, "خالص"), T_MADE = Wd(4, "تولید"), T_DEG = Wd(4, "درجه"), T_HEAVY = Wd(4, "سنگینِ"), T_55 = Wd(4, "۵۵");
const T_WILD = Wd(5, "وحشی"), T_DOWN = Wd(5, "می‌رفتی"), T_BURN = Wd(5, "می‌سوزوند"), T_3 = Wd(5, "۳"), T_NUMB = Wd(5, "سِر");
const T_SECRET = Wd(6, "راز"), T_LABEL6 = Wd(6, "برچسبِ"), T_HIDDEN = Wd(6, "قایم");
const T_MIDDLE = Wd(7, "وسط"), T_DOG7 = Wd(7, "سگ"), T_PURE7 = Wd(7, "اصیل"), T_PRINT = Wd(7, "چاپ");
const T_DOG8 = Wd(8, "سگ"), T_CAUSE = Wd(8, "باعث"), T_PEOPLE = Wd(8, "ملت"), T_SAY = Wd(8, "بگن"), T_SAGIYE = Wd(8, "سگیه");
const T_LAT = Wd(9, "لات‌خونه‌ها"), T_CAFE = Wd(9, "کافه‌های"), T_SPREAD = Wd(9, "پیچید"), T_DASH = Wd(9, "داش");
const T_SAW = Wd(10, "دیدن"), T_CHIC = Wd(10, "شیک"), T_CURSE = Wd(10, "فحشِ"), T_PANIC = Wd(10, "هَراسان"), T_REMOVE = Wd(10, "برداشتن"), T_FIX = Wd(10, "درست");
const T_PAST = Wd(11, "گذشته");
const T_TOXIC12 = Wd(12, "سمی"), T_LATI = Wd(12, "لاتی"), T_WENT = Wd(12, "رفت"), T_CORNER = Wd(12, "گوشه"), T_FOREVER = Wd(12, "همیشه"), T_ORAL = Wd(12, "شفاهی"), T_STAY = Wd(12, "ماندگار");
const T_FOLLOW = Wd(13, "دنبال");
const LAST = LINES.length - 1;
const T_END = S(LAST) - 0.05; // the follow card
const T_TAP = T_FOLLOW + 0.12;

/* ---------- cards ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type Slide = { img: string; pos: string; zoom?: number; at: number };
type CardD = { from: number; to: number; pill: string; name: string; fs: number; sub: string; img: string; pos: string; zoom?: number; nameAt: number; rows: RowD[]; more?: Slide[] };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF9C78" }}>{children}</span>;
const CARDS: CardD[] = [
  {
    from: S(1), to: S(3), pill: "شروع ماجرا", name: "تهرانِ قدیم", fs: 96, sub: "لاله‌زار · پاتوقِ اهلِ دل", img: "lalehzar61.jpg", pos: "50% 45%", zoom: 1.15, nameAt: S(1) + 0.35,
    more: [{ img: "cafepars.jpg", pos: "50% 40%", zoom: 1.1, at: T_LALE }, { img: "lalehzar-cart.jpg", pos: "40% 50%", zoom: 1.05, at: T_DRINK }],
    rows: [
      { label: "زمان:", at: T_LATE, val: () => <G>اواخر دهه‌ی {FA(30)}</G> },
      { label: "پاتوق:", at: T_LALE, val: () => <G>لاله‌زار</G> },
      { label: "سفارش:", at: T_KALLE, val: () => <R>یه چیز کله‌پاکن!</R> },
    ],
  },
  {
    from: S(3), to: S(6), pill: "سازنده", name: "میکده‌ی قزوین", fs: 86, sub: "شرکت سهامی میکده · قزوین", img: "bottle.jpg", pos: "50% 64%", zoom: 1.0, nameAt: T_MEY,
    rows: [
      { label: "مواد:", at: T_RAISIN, val: () => <G>کشمشِ خالص</G> },
      { label: "درجه:", at: T_55, val: () => <R>{FA(55)} درصد!</R> },
      { label: "اثر:", at: T_3, val: () => <G>{FA(3)} ثانیه تا سِر شدن</G> },
    ],
  },
  {
    from: S(6), to: S(10), pill: "رازِ برچسب", name: "سگِ شکاری", fs: 96, sub: "صاف وسطِ برچسبِ شیشه", img: "bottle.jpg", pos: "47% 57%", zoom: 2.3, nameAt: T_DOG7,
    more: [{ img: "lalehzar73.jpg", pos: "45% 50%", zoom: 1.1, at: T_CAFE }],
    rows: [
      { label: "نژاد:", at: T_PURE7, val: () => <G>شکاریِ اصیل</G> },
      { label: "فرمول:", at: T_DOG8, val: () => <G>الکلِ وحشی + سگ</G> },
      { label: "لقب:", at: T_SAGIYE, val: () => <R>عرقِ سگی!</R> },
    ],
  },
  {
    from: S(10), to: S(13), pill: "واکنش کارخونه", name: "سگ‌زدایی!", fs: 96, sub: "مسئولینِ هراسونِ میکده", img: "bottle.jpg", pos: "50% 80%", zoom: 1.7, nameAt: S(10) + 0.35,
    rows: [
      { label: "اقدام:", at: T_REMOVE, val: () => <G>کندنِ عکسِ سگ</G> },
      { label: "نتیجه:", at: T_PAST, val: () => <R>دیر شده بود!</R> },
      { label: "ماندگاری:", at: T_FOREVER, val: () => <G>برای همیشه</G> },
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
  const wide = (t: number, e = IO): Key => ({ t, x: pl(C.iran_c).x, y: pl(C.iran_c).y, s: 0.86, e });
  const w0 = wide(0, LIN);
  add(w0, hold(w0, S(1) - 0.15, 1.06));
  const th = frame(P("tehran"), S(1) + 0.4, WHIP, 2.2);
  add(th, hold(th, S(3) - 0.15, 1.08));
  const qt = frame(P("qazvin", "tehran"), S(3) + 0.4, IO, 2.4);
  add(qt, hold(qt, S(9) - 0.2, 1.12));
  const t9 = frame(P("tehran"), S(9) + 0.35, WHIP, 1.9);
  add(t9, hold(t9, S(10) - 0.15, 1.06));
  const q10 = frame(P("qazvin"), S(10) + 0.3, IO, 2.0);
  add(q10, hold(q10, S(12) - 0.15, 1.04));
  const e0 = wide(S(12) + 0.4);
  add(e0, hold(e0, TOTAL, 1.05));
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

/* dark covers over the map: the still/drinker panel, the hero bottle (no box), the equation panel, the office panel */
const PANELS = [
  { a: S(4) - 0.15, b: S(6) - 0.1 },
  { a: S(6) - 0.25, b: S(8) - 0.05 },
  { a: S(8) - 0.15, b: S(9) - 0.05 },
  { a: S(10) - 0.15, b: S(12) - 0.05 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- component ---------- */
export const V64: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V64_FPS;
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / V64_FPS).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 6 * wob(t * 0.15, 1), y: 6 * wob(t * 0.15, 4) };
  const atP = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: top + h / 2 + (p.y - cam.y) * cam.s + dr.y });
  const at = (c: string): Pt => atP(mp(c));
  const pa = panelA(t);
  const dim = 1 - 0.9 * pa;
  const sep = 0.6 * win(t, S(1) - 0.1, S(3) + 0.3, 0.5, 0.6);

  type Ch = { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" };
  const chips: Ch[] = [];
  const dots: { p: Pt; k: number; pulse: number; tone?: "brick" }[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tone?: "brick") => {
    if (t < a0 - 0.15 || t > a1 + 0.05) return;
    chips.push({ key, p, text, an, k: ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)), big, tone });
  };
  const dot = (c: string, a0: number, a1: number, tone?: "brick") => { const k = win(t, a0, a1, 0.3, 0.3); if (k > 0.01) dots.push({ p: at(c), k, pulse: ((t - a0) % 1.5) / 0.9, tone }); };

  /* Iran glows gold in the hook and at the end */
  const irA = Math.max(win(t, -0.3, S(1) + 0.1, 0.3, 0.4), ramp(t, S(12) + 0.2, S(12) + 0.8));
  const sw = 2.6 / cam.s;

  /* chips + dots */
  dot("tehran", S(1) + 0.3, S(3) + 0.1);
  chip("teh", at("tehran"), "تهران", "u", S(2) - 0.1, T_LALE - 0.05, 0);
  chip("lale", at("tehran"), "لاله‌زار", "u", T_LALE, S(3) - 0.1, 1);
  dot("qazvin", S(3) + 0.3, S(4));
  chip("qaz", at("qazvin"), "قزوین", "d", S(3) + 0.5, T_MEY - 0.05, 0);
  chip("mey", at("qazvin"), "میکده‌ی قزوین", "d", T_MEY, S(4) - 0.1, 1);
  dot("tehran", S(3) + 0.5, S(4));
  chip("bazar", at("tehran"), "بازارِ تهران", "d", T_MARKET + 0.3, S(4) - 0.1, 0);
  dot("tehran", S(9) + 0.3, S(10));
  chip("lale9", at("tehran"), "لاله‌زار", "d", S(9) + 0.45, T_DASH - 0.1, 0);

  const mapTop = top + h / 2 - cam.y * cam.s;
  const edge = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - Math.max(560, top, mapTop)) / 120) * cl((Math.min(1460, top + h) - p.y) / 120);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * edge(body(c)) * dim })).filter((c) => c.k > 0.01);

  const th = at("tehran"), qz = at("qazvin");
  /* L3: the factory in Qazvin, a bubbling flask, bottles hopping to Tehran */
  const facK = pop(t, T_MEY, 0.4) * win(t, T_MEY - 0.1, S(4) + 0.1, 0.1, 0.35);
  const flaskK = pop(t, T_POTION, 0.4) * win(t, T_POTION - 0.1, S(4) + 0.1, 0.1, 0.35);
  /* L9: cafés around Lalehzar */
  const CAFES = [[-190, -40], [170, -110], [-90, 110], [215, 70], [-250, 60], [60, -175], [-60, -150], [120, 160], [-180, 175], [280, -20], [10, 210], [-300, -90]];

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur} sep={sep}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {irA > 0.01 && (
            <path d={(BD.countries as Record<string, string>).iran} fill={`rgba(255,196,84,${0.12 * irA})`} stroke="#FFE2A6" strokeOpacity={irA} strokeWidth={sw * 1.2} strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 ${sw * 4}px rgba(255,196,84,${0.6 * irA}))` }} />
          )}
        </svg>
      </MapLayer>
      {mapTop > 1 && <div style={{ position: "absolute", left: 0, right: 0, top: mapTop - 2, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.66) 0%, rgba(14,8,5,.32) 55%, rgba(14,8,5,0) 100%)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          {/* Qazvin: the Meykadeh factory and a bubbling flask */}
          {facK > 0.01 && (
            <g>
              {[0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1; return <circle key={i} cx={qz.x + 36 + 12 * Math.sin(t + i)} cy={qz.y - 205 - u * 80} r={12 + u * 22} fill="rgba(230,220,205,.55)" opacity={(1 - u) * Math.min(1, facK)} />; })}
              <use href="#v64factory" x={qz.x - 85 * facK} y={qz.y - 184 * facK - 14} width={170 * facK} height={149 * facK} />
            </g>
          )}
          {flaskK > 0.01 && (
            <g transform={`translate(${qz.x + 130} ${qz.y - 84}) rotate(${6 * Math.sin(t * 5)}) scale(${1.4 * flaskK})`}>
              {[0, 1, 2, 3].map((i) => { const u = (t * 1.3 + i / 4) % 1; return <circle key={i} cx={6 * Math.sin(t * 3 + i * 2)} cy={-44 - u * 60} r={4 + u * 7} fill={i % 2 ? "rgba(170,240,110,.85)" : "rgba(255,226,140,.85)"} opacity={1 - u} />; })}
              <use href="#v64flask" x={-34} y={-44} width={68} height={80} />
            </g>
          )}
          {/* bottles hop from Qazvin to the Tehran market */}
          {t > T_MARKET - 0.1 && t < S(4) + 0.1 && Array.from({ length: 4 }, (_, i) => {
            const u = ramp(t, T_MARKET + i * 0.22, T_MARKET + i * 0.22 + 0.75, IO);
            if (u <= 0) return null;
            const p = arcPt(qz, th, u, 90);
            const hop = Math.abs(Math.sin(u * Math.PI * 3)) * 16;
            const a = Math.min(1, u * 6) * win(t, T_MARKET - 0.1, S(4) + 0.1, 0.05, 0.3);
            return <use key={i} href="#v64bottleS" x={p.x - 15 + i * 8 * u} y={p.y - 88 - hop} width={30} height={87} opacity={a} transform={`rotate(${12 * Math.sin(t * 9 + i)} ${p.x} ${p.y - 44})`} />;
          })}
          {/* L9: cafés and taverns pop up around Lalehzar, the rumour runs between them */}
          {t > T_LAT - 0.2 && t < S(10) + 0.1 && CAFES.map(([dx, dy], i) => {
            const a0 = (i % 2 ? T_CAFE : T_LAT) + (i >> 1) * 0.06;
            const k = pop(t, a0, 0.35) * win(t, a0 - 0.1, S(10) - 0.05, 0.1, 0.3);
            if (k <= 0.01) return null;
            const p = { x: th.x + dx, y: th.y + dy };
            const lk = ramp(t, T_SPREAD - 0.2 + i * 0.07, T_SPREAD + 0.2 + i * 0.07, IO);
            const bk = pop(t, T_SPREAD + 0.15 + i * 0.09, 0.3) * win(t, T_SPREAD, S(10) - 0.05, 0.1, 0.3);
            return (
              <g key={i} opacity={Math.min(1, k)}>
                {lk > 0.01 && <line x1={th.x} y1={th.y} x2={th.x + dx * lk} y2={th.y + dy * lk} stroke="#FFE2A6" strokeWidth={2.4} strokeDasharray="8 7" opacity={0.85} style={{ filter: "drop-shadow(0 0 4px rgba(242,184,96,.9))" }} />}
                <use href={i % 3 === 1 ? "#v64tavern" : "#v64cafe"} x={p.x - 30 * k} y={p.y - 30 * k} width={60 * k} height={54 * k} />
                {bk > 0.01 && <SBubble x={p.x + 8} y={p.y - 40} text={i % 3 === 2 ? "سگی داری؟" : "عرق سگی!"} k={bk} fs={22} />}
              </g>
            );
          })}
          {/* L12: «سگی!» all over Iran — the oral history */}
          {t > T_ORAL - 0.3 && CITIES.map((c, i) => {
            const p = at(c), d = Math.hypot(p.x - th.x, p.y - th.y);
            const k = pop(t, T_ORAL - 0.15 + d / 900, 0.3) * win(t, T_ORAL - 0.2, T_END + 0.4, 0.1, 0.4);
            if (k <= 0.01) return null;
            return (
              <g key={c}>
                <circle cx={p.x} cy={p.y} r={6} fill="#fff4d6" opacity={Math.min(1, k)} style={{ filter: "drop-shadow(0 0 6px rgba(255,214,140,.95))" }} />
                <SBubble x={p.x + 6} y={p.y - 14} text={i % 4 === 1 ? "عرق سگی!" : "سگی!"} k={k} fs={24} />
              </g>
            );
          })}
          {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {dots.map((d, i) => <Dot key={i} {...d} />)}
        </g>
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      {/* L2: old Lalehzar (archive) and the «اهل دل» on the hunt */}
      <Print src="lalehzar40s.jpg" pos="50% 50%" x={232} y={1010} w={354} h={240} rot={-4} k={pop(t, T_HOODS, 0.4) * win(t, T_HOODS - 0.1, S(3) - 0.1, 0.1, 0.3) * dim} caption="لاله‌زار" t={t} />
      {(() => {
        const a = win(t, T_AHL - 0.3, S(3) - 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        const flip = ramp(t, T_KALLE - 0.05, T_KALLE + 0.45, BACK);
        return <Medal x={805} y={1000} size={300} k={pop(t, T_AHL - 0.25, 0.4) * a} t={t} label={flip > 0.5 ? "کله‌پا!" : "اهلِ دل"} warn={flip > 0.5}><AhlDel t={t} flip={flip} /></Medal>;
      })()}
      {/* L1: rewind to the late 1330s */}
      {(() => {
        const a = win(t, S(1) - 0.15, S(2) + 0.1, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={540} y={990} size={340} k={pop(t, S(1) - 0.1, 0.45) * a} t={t} label={t > T_LATE - 0.1 ? `اواخر دهه‌ی ${FA(30)} خورشیدی` : "عقب‌برگرد…"}><YearDial t={t} /></Medal>;
      })()}
      {/* L9: the lat in his velvet hat */}
      {(() => {
        const a = win(t, T_DASH - 0.3, S(10) - 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={800} y={1000} size={300} k={pop(t, T_DASH - 0.25, 0.4) * a} t={t} label="«داش، سگی داری؟»"><Lat t={t} /></Medal>;
      })()}
      {/* L12: the name slips into a corner of the brain and gets locked in */}
      {(() => {
        const a = win(t, S(12) - 0.2, T_ORAL + 0.15, 0.3, 0.35);
        if (a <= 0.01) return null;
        const lock = ramp(t, T_FOREVER - 0.05, T_FOREVER + 0.3, BACK);
        return <Medal x={540} y={985} size={350} k={pop(t, S(12) - 0.15, 0.45) * a} t={t} label={lock > 0.5 ? "قفل شد: برای همیشه!" : t > T_WENT - 0.1 ? "رفت تو گوشه‌ی مغز!" : "اسمِ سمی و لاتی"} warn={t > T_TOXIC12 - 0.1 && lock < 0.5}><BrainTag t={t} /></Medal>;
      })()}
      <Plaque t={t} />
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <Hero t={t} />
      <DistillPanel t={t} />
      <EquationPanel t={t} />
      <OfficePanel t={t} />
      <Stamp x={540} y={762} text="عرقِ سگی!" tone="gold" fs={84} rot={-4} k={pop(t, T_SAGIYE - 0.05, 0.3) * win(t, T_SAGIYE - 0.1, S(9) - 0.1, 0.1, 0.25)} />
      <Stamp x={540} y={870} text="دیر شد!" fs={88} rot={-6} k={pop(t, S(11) + 0.05, 0.3) * win(t, S(11), S(12) - 0.1, 0.1, 0.25)} />
      <Rewind t={t} />
      <HookTitle t={t} />
      {CARDS.map((d) => <Card key={d.from} d={d} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v64/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};

/* ---------- map layer + marks ---------- */
const MapLayer: React.FC<{ cam: MCam; h: number; top: number; blur: number; sep: number; children?: React.ReactNode }> = ({ cam, h, top, blur, sep, children }) => {
  const fl = [blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : "", sep > 0.01 ? `sepia(${sep.toFixed(2)}) contrast(${(1 + 0.08 * sep).toFixed(2)})` : ""].filter(Boolean).join(" ");
  return (
    <div style={{ position: "absolute", left: 0, top, width: SW, height: h, overflow: "hidden", background: BG }}>
      <div style={{
        position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: "0 0",
        transform: `translate(${SW / 2 - cam.x * cam.s}px, ${h / 2 - cam.y * cam.s}px) scale(${cam.s})`,
        filter: fl || undefined,
      }}>
        <Img src={staticFile("v64/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
        {children}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(14,8,5,.5) 100%)" }} />
    </div>
  );
};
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
const arcPt = (a: Pt, b: Pt, v: number, maxLift = 160): Pt => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  let nx = dy / len, ny = -dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const lift = Math.min(maxLift, len * 0.3);
  const c = { x: (a.x + b.x) / 2 + nx * lift, y: (a.y + b.y) / 2 + ny * lift };
  return { x: (1 - v) ** 2 * a.x + 2 * (1 - v) * v * c.x + v * v * b.x, y: (1 - v) ** 2 * a.y + 2 * (1 - v) * v * c.y + v * v * b.y };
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
/** a comic speech bubble (SVG), tail pointing down-left to (x, y) */
const SBubble: React.FC<{ x: number; y: number; text: string; k: number; fs?: number; tone?: "brick" }> = ({ x, y, text, k, fs = 26, tone }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.52 + fs * 0.9, hh = fs * 1.55;
  const s = Math.min(1.1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, k * 1.5)}>
      <path d={`M-2,0 L10,${-hh * 0.42} L22,${-hh * 0.42} Z`} fill={tone ? "#FFE6D8" : "#FFF6E2"} stroke="#5a3a14" strokeWidth={1.6} strokeLinejoin="round" />
      <rect x={-w * 0.25} y={-hh * 0.42 - hh} width={w} height={hh} rx={hh * 0.45} fill={tone ? "#FFE6D8" : "#FFF6E2"} stroke="#5a3a14" strokeWidth={1.6} />
      <path d={`M2,${-hh * 0.42 - 0.8} L20,${-hh * 0.42 - 0.8}`} stroke={tone ? "#FFE6D8" : "#FFF6E2"} strokeWidth={3} />
      <text x={w * 0.25} y={-hh * 0.42 - hh * 0.3} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={fs} fill={tone ? "#9E2E14" : "#3a1a08"}>{text}</text>
    </g>
  );
};

/** a framed archive picture pinned over the map */
const Print: React.FC<{ src: string; pos?: string; x: number; y: number; w: number; h: number; rot: number; k: number; caption: string; t: number; zoom?: number; children?: React.ReactNode }> = ({ src, pos = "50% 50%", x, y, w, h, rot, k, caption, t, zoom = 1, children }) => {
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h + 46, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - Math.min(1, k)) * 60}px) rotate(${rot + 1.2 * Math.sin(t * 1.3)}deg) scale(${0.75 + 0.25 * k})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h + 46, borderRadius: 10, background: "linear-gradient(180deg,#2a1a0c,#160d06)", boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 40px rgba(0,0,0,.65)" }} />
      <div style={{ position: "absolute", left: 10, top: 10, width: w - 20, height: h - 14, overflow: "hidden", borderRadius: 4 }}>
        <Img src={staticFile(`v64/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1.04 + 0.05 * Math.min(1, k))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        {children && <svg width={w - 20} height={h - 14} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{DEFS}{children}</svg>}
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: h + 2, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 28, color: INK }}>{caption}</div>
    </div>
  );
};

/* ---------- symbols ---------- */
const BOT = "M-18,-258 L-18,-168 C-18,-126 -70,-120 -70,-74 L-70,252 Q-70,268 -54,268 L54,268 Q70,268 70,252 L70,-74 C70,-120 18,-126 18,-168 L18,-258 Z";
const DEFS = (
  <defs>
    <linearGradient id="v64g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <linearGradient id="v64copper" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6E3214" /><stop offset=".42" stopColor="#E09A5A" /><stop offset=".6" stopColor="#C8743A" /><stop offset="1" stopColor="#6A2E12" />
    </linearGradient>
    <linearGradient id="v64glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="rgba(150,200,180,.42)" /><stop offset=".22" stopColor="rgba(225,245,235,.16)" /><stop offset=".7" stopColor="rgba(205,232,220,.12)" /><stop offset="1" stopColor="rgba(140,190,170,.45)" />
    </linearGradient>
    <linearGradient id="v64label" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F7E9BE" /><stop offset="1" stopColor="#E6CB86" />
    </linearGradient>
    <linearGradient id="v64flame" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#E8492A" /><stop offset=".5" stopColor="#FFB13D" /><stop offset="1" stopColor="#FFF3A0" />
    </linearGradient>
    <linearGradient id="v64wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7A4A24" /><stop offset="1" stopColor="#4A2A12" />
    </linearGradient>
    <radialGradient id="v64toxic">
      <stop offset="0" stopColor="rgba(160,240,90,.6)" /><stop offset=".6" stopColor="rgba(120,210,70,.25)" /><stop offset="1" stopColor="rgba(120,210,70,0)" />
    </radialGradient>
    <radialGradient id="v64spot">
      <stop offset="0" stopColor="rgba(255,214,150,.30)" /><stop offset=".6" stopColor="rgba(255,190,110,.10)" /><stop offset="1" stopColor="rgba(255,190,110,0)" />
    </radialGradient>
    <clipPath id="v64bclip"><path d={BOT} /></clipPath>
    <symbol id="v64factory" viewBox="-44 -46 88 80">
      <rect x={18} y={-44} width={12} height={40} fill="#7A3C22" stroke={OL} strokeWidth={1.6} />
      <rect x={16} y={-46} width={16} height={5} fill="#5A2A16" stroke={OL} strokeWidth={1.2} />
      <path d="M-40,32 L-40,-8 L-26,-20 L-26,-8 L-12,-20 L-12,-8 L2,-20 L2,-8 L40,-8 L40,32 Z" fill="#B8865A" stroke={OL} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M-40,-8 L-26,-20 L-26,-8 L-12,-20 L-12,-8 L2,-20 L2,-8" fill="none" stroke="#6A4424" strokeWidth={1.4} />
      {[-30, -14, 2, 18].map((x) => <rect key={x} x={x} y={2} width={10} height={9} fill="#FFD98A" stroke={OL} strokeWidth={1} />)}
      <rect x={-34} y={16} width={70} height={14} rx={3} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={1.2} />
      <text x={1} y={27.5} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={11} fill="#2a1a08">میکده</text>
    </symbol>
    <symbol id="v64flask" viewBox="-34 -44 68 80">
      <path d="M-8,-40 L8,-40 L8,-14 Q30,0 28,18 Q26,34 0,34 Q-26,34 -28,18 Q-30,0 -8,-14 Z" fill="rgba(220,240,230,.25)" stroke="#E8F4EE" strokeWidth={2.2} />
      <path d="M-24,8 Q0,2 24,8 Q26,30 0,31 Q-26,30 -24,8 Z" fill="#9BD65A" opacity={0.9} />
      <path d="M-24,8 Q0,2 24,8" fill="none" stroke="#D6F5A0" strokeWidth={2} />
      <rect x={-11} y={-44} width={22} height={6} rx={2} fill="url(#v64copper)" stroke={OL} strokeWidth={1} />
      <circle cx={-8} cy={20} r={3} fill="#E8FFC8" /><circle cx={9} cy={16} r={2.2} fill="#E8FFC8" />
    </symbol>
    <symbol id="v64bottleS" viewBox="-11 -32 22 64">
      <path d="M-3,-30 L3,-30 L3,-18 Q11,-14 11,-6 L11,28 Q11,31 8,31 L-8,31 Q-11,31 -11,28 L-11,-6 Q-11,-14 -3,-18 Z" fill="rgba(210,236,224,.55)" stroke="#E8F4EE" strokeWidth={1.4} />
      <rect x={-9} y={0} width={18} height={20} rx={1.5} fill="url(#v64label)" stroke="#7a5420" strokeWidth={0.8} />
      <ellipse cx={0} cy={8} rx={5} ry={3} fill="#8E4A1E" />
      <rect x={-4} y={-33} width={8} height={4} rx={1} fill="url(#v64g)" />
    </symbol>
    <symbol id="v64cafe" viewBox="-30 -30 60 54">
      <rect x={-24} y={-8} width={48} height={30} fill="#5A3A22" stroke={OL} strokeWidth={1.6} />
      <rect x={-6} y={4} width={12} height={18} fill="#2a1a10" />
      <rect x={-20} y={2} width={10} height={9} fill="#FFD98A" /><rect x={10} y={2} width={10} height={9} fill="#FFD98A" />
      <path d="M-28,-8 L-24,-22 L24,-22 L28,-8 Z" fill="#F3E6C8" stroke={OL} strokeWidth={1.4} />
      {[-20, -8, 4, 16].map((x) => <path key={x} d={`M${x},-22 L${x - 2},-8 L${x + 4},-8 L${x + 6},-22 Z`} fill="#C8452E" />)}
      <rect x={-14} y={-30} width={28} height={9} rx={2} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={1} />
      <text x={0} y={-23} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={7.5} fill="#2a1a08">کافه</text>
    </symbol>
    <symbol id="v64tavern" viewBox="-30 -30 60 54">
      <rect x={-24} y={-12} width={48} height={34} fill="#4A3020" stroke={OL} strokeWidth={1.6} />
      <path d="M-28,-12 L0,-28 L28,-12 Z" fill="#7A3C22" stroke={OL} strokeWidth={1.4} />
      <rect x={-6} y={4} width={12} height={18} fill="#2a1a10" />
      <rect x={-20} y={-2} width={10} height={9} fill="#FFB86A" /><rect x={10} y={-2} width={10} height={9} fill="#FFB86A" />
      <use href="#v64bottleS" x={-3} y={-24} width={6} height={17} />
    </symbol>
    <symbol id="v64raisin" viewBox="-7 -6 14 12">
      <ellipse cx={0} cy={0} rx={6} ry={4.6} fill="#5A2A2E" stroke="#2a1014" strokeWidth={0.9} />
      <path d="M-3,-2 Q0,0 -2,3 M2,-3 Q4,0 2,2" stroke="#8A4A50" strokeWidth={0.9} fill="none" />
    </symbol>
  </defs>
);

/* ---------- drawings ---------- */
/** the hunting dog of the label (setter-like: white with liver patches), facing right; ~140×90 around (0,0) */
const Dog: React.FC<{ t: number; bark?: number; wag?: number; run?: number }> = ({ t, bark = 0, wag = 1, run = 0 }) => {
  const W = "#F6EFDF", B = "#8E4A1E", D = "#5E2E12";
  const tail = -18 + 14 * wag * Math.sin(t * 14);
  const sw = run * 26 * Math.sin(t * 22);
  const leg = (x: number, a: number, far = false) => (
    <g transform={`rotate(${a} ${x} 4)`}>
      <path d={`M${x},2 L${x + 1},30`} stroke={OL} strokeWidth={8.5} strokeLinecap="round" />
      <path d={`M${x},2 L${x + 1},30`} stroke={far ? "#E2D8C2" : W} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <g transform={`rotate(${tail} -44 -8)`}>
        <path d="M-44,-8 Q-58,-14 -66,-32" stroke={OL} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d="M-44,-8 Q-58,-14 -66,-32" stroke={W} strokeWidth={5.5} fill="none" strokeLinecap="round" />
        <path d="M-56,-15 l-6,5 M-61,-23 l-7,3" stroke={W} strokeWidth={2.6} strokeLinecap="round" />
      </g>
      {leg(-30, -sw, true)}{leg(26, sw, true)}
      <ellipse cx={-6} cy={-4} rx={42} ry={16} fill={W} stroke={OL} strokeWidth={1.8} />
      <path d="M-34,-15 Q-20,-23 -8,-15 Q-12,-3 -26,-3 Q-36,-7 -34,-15 Z" fill={B} />
      <path d="M2,-19 Q14,-21 18,-12 Q12,-6 3,-10 Z" fill={B} />
      {[[-40, 2], [-14, 4], [6, 2], [-2, -2], [12, 6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.2} fill={B} />)}
      {leg(-38, sw)}{leg(18, -sw)}
      <path d="M22,-12 Q32,-26 38,-34 L50,-26 Q42,-10 32,2 Z" fill={W} stroke={OL} strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M26,-14 Q34,-20 38,-26" stroke="#B3342A" strokeWidth={3.2} strokeLinecap="round" fill="none" />
      <g transform={`rotate(${-4 * bark} 44 -30)`}>
        <ellipse cx={45} cy={-36} rx={13} ry={11} fill={B} stroke={OL} strokeWidth={1.6} />
        <path d="M49,-40 Q63,-41 68,-34 Q66,-29 53,-29 Z" fill={W} stroke={OL} strokeWidth={1.5} strokeLinejoin="round" />
        <g transform={`rotate(${16 * bark} 52 -30)`}><path d="M51,-30 Q61,-30 64,-27 Q58,-23 50,-25 Z" fill={W} stroke={OL} strokeWidth={1.4} strokeLinejoin="round" /></g>
        {bark > 0.2 && <path d="M54,-29 Q59,-27 62,-28" stroke="#B3342A" strokeWidth={2.2} strokeLinecap="round" />}
        <circle cx={68} cy={-36} r={2.8} fill="#1a0f06" />
        <circle cx={48} cy={-40} r={2} fill="#1a0f06" /><circle cx={48.6} cy={-40.6} r={0.6} fill="#fff" />
        <path d="M40,-42 Q32,-32 35,-17 Q41,-15 44,-24 Q46,-35 43,-42 Z" fill={D} stroke={OL} strokeWidth={1.3} />
      </g>
    </g>
  );
};

/** the Meykadeh bottle (after the Commons photo): clear glass, crown cap, aged label with the dog; ~140×546 around (0,0) */
const Bottle: React.FC<{ t: number; dog?: number; cover?: number; secret?: number; jig?: number; peel?: number; hat?: number; angry?: number; level?: number; newL?: number; bark?: number; wag?: number; flash?: number }> =
  ({ t, dog = 1, cover = 0, secret = 0, jig = 0, peel = 0, hat = 0, angry = 0, level = 0.86, newL = 0, bark = 0, wag = 1, flash = 0 }) => {
  const top = 262 - level * 320;
  const jx = jig * 3 * Math.sin(t * 60), jr = jig * 4 * Math.sin(t * 47);
  const TX = (y: number, s: number, txt: string, w = 700, f = FA_UI) => <text x={0} y={y} textAnchor="middle" direction="rtl" fontFamily={f} fontWeight={w} fontSize={s} fill="#3a1a08">{txt}</text>;
  return (
    <g>
      <path d={BOT} fill="rgba(14,8,5,.38)" />
      <g clipPath="url(#v64bclip)">
        <rect x={-72} y={top} width={144} height={280 - top} fill="rgba(255,240,205,.26)" />
        <ellipse cx={0} cy={top} rx={70} ry={6} fill="rgba(255,250,232,.5)" />
      </g>
      <path d={BOT} fill="url(#v64glass)" stroke="#173530" strokeOpacity={0.9} strokeWidth={2.6} />
      <path d="M-50,-60 L-50,236" stroke="rgba(255,255,255,.55)" strokeWidth={7} strokeLinecap="round" />
      <path d="M-38,-56 L-38,120" stroke="rgba(255,255,255,.22)" strokeWidth={3} strokeLinecap="round" />
      <path d="M-10,-250 L-10,-172" stroke="rgba(255,255,255,.5)" strokeWidth={4} strokeLinecap="round" />
      <path d="M52,-40 L52,230" stroke="rgba(255,255,255,.14)" strokeWidth={4} strokeLinecap="round" />
      <rect x={-22} y={-275} width={44} height={18} rx={4} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={1.6} />
      {[-15, -8, -1, 6, 13].map((x) => <path key={x} d={`M${x},-275 L${x},-258`} stroke="#8a5a20" strokeWidth={1.2} />)}
      {/* the label */}
      <g>
        <rect x={-64} y={-30} width={128} height={220} rx={3} fill="url(#v64label)" stroke="#7a5420" strokeWidth={1.2} />
        <ellipse cx={30} cy={150} rx={26} ry={14} fill="rgba(140,90,30,.12)" /><ellipse cx={-36} cy={6} rx={16} ry={22} fill="rgba(140,90,30,.08)" />
        <rect x={-58} y={-24} width={116} height={208} fill="none" stroke="#6a3a12" strokeWidth={1.8} />
        <rect x={-54} y={-20} width={108} height={200} fill="none" stroke="#6a3a12" strokeWidth={1} strokeDasharray="2.5 3" />
        {flash > 0.01 && <rect x={-64} y={-30} width={128} height={220} fill={`rgba(255,250,220,${0.7 * flash})`} />}
        {TX(78, 12, "شرکت سهامی")}
        {TX(115, 34, "میکده", 900, FA_T)}
        {TX(138, 13, "قزوین")}
        {TX(158, 13, "عرق کشمش اعلا")}
        {TX(177, 12, "شماره ۵۵")}
        {/* the dog sticker (peels off), then the grapes that replace it */}
        {newL > 0.01 && (
          <g opacity={newL} transform={`translate(0 22) scale(${0.6 + 0.4 * newL})`}>
            {[[0, -18], [-9, -9], [9, -9], [-14, 1], [0, 1], [14, 1], [-7, 11], [7, 11], [0, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#6A2E5A" stroke="#3a1030" strokeWidth={1} />)}
            <path d="M0,-26 Q6,-36 14,-34 Q10,-26 0,-26 Z" fill="#4E7A2A" stroke="#2a4010" strokeWidth={1} />
          </g>
        )}
        {dog > 0.01 && peel < 0.99 && (
          <g transform={`translate(${peel * 30} ${-peel * 70}) rotate(${-28 * peel} 50 -18)`} opacity={dog * (1 - peel)}>
            <rect x={-50} y={-16} width={100} height={72} rx={3} fill="#F9EFCF" opacity={0.6 * peel} />
            <g transform="translate(0 24) scale(0.62)"><Dog t={t} bark={bark} wag={wag} /></g>
          </g>
        )}
        {cover > 0.01 && (
          <g transform={`translate(${jx} ${-(1 - cover) * 90}) rotate(${jr})`} opacity={Math.min(1, cover * 1.6)}>
            <rect x={-53} y={-19} width={106} height={80} rx={2} fill="#E9D5A0" stroke="#7a5420" strokeWidth={1.4} />
            <path d="M-53,-19 L53,61 M53,-19 L-53,61" stroke="rgba(122,84,32,.25)" strokeWidth={1} />
            <text x={0} y={42} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={62} fill="#7a4a1a">؟</text>
            {secret > 0.01 && (
              <g opacity={secret} transform={`rotate(-14) scale(${1.4 - 0.4 * secret})`}>
                <rect x={-60} y={6} width={120} height={22} fill="#B3342A" stroke="#6a1a10" strokeWidth={1} />
                <text x={0} y={22} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={15} fill="#FFF4EA">محرمانه</text>
              </g>
            )}
          </g>
        )}
      </g>
      {/* a face on the glass («وحشی») */}
      {angry > 0.01 && (
        <g opacity={angry}>
          {[-1, 1].map((s) => (
            <g key={s}>
              <ellipse cx={s * 24} cy={-74} rx={14} ry={12} fill="#FFF8EE" stroke={OL} strokeWidth={1.8} />
              <circle cx={s * 24 - s * 3} cy={-71} r={5.5} fill="#1a0f06" />
              <path d={`M${s * 10},-86 L${s * 40},-96`} stroke={OL} strokeWidth={5} strokeLinecap="round" transform={`rotate(${s * -14} ${s * 24} -90)`} />
            </g>
          ))}
          <path d="M-26,-50 Q0,-60 26,-50 L22,-40 Q0,-46 -22,-40 Z" fill="#3a1010" stroke={OL} strokeWidth={1.6} />
          <path d="M-22,-50 L-18,-44 L-13,-51 L-8,-45 L-3,-52 L2,-45 L7,-52 L12,-45 L17,-51 L21,-45" fill="none" stroke="#FFF8EE" strokeWidth={2.4} strokeLinejoin="round" />
        </g>
      )}
      {/* chic: a top hat and a bow tie */}
      {hat > 0.01 && (
        <g opacity={Math.min(1, hat * 2)}>
          <g transform={`translate(0 ${-276 - 40 * (1 - Math.min(1, hat))}) rotate(${-8 * Math.min(1, hat)})`}>
            <ellipse cx={0} cy={0} rx={38} ry={7} fill="#1a1410" stroke="#000" strokeWidth={1} />
            <rect x={-24} y={-50} width={48} height={50} rx={3} fill="#211a16" stroke="#000" strokeWidth={1} />
            <rect x={-24} y={-14} width={48} height={8} fill="#B3342A" />
            <path d="M-16,-46 L-16,-18" stroke="rgba(255,255,255,.18)" strokeWidth={4} />
          </g>
          <g transform={`translate(0 -176) scale(${Math.min(1, hat)})`}>
            <path d="M0,0 L-24,-12 L-24,12 Z M0,0 L24,-12 L24,12 Z" fill="#B3342A" stroke="#5a1410" strokeWidth={1.5} strokeLinejoin="round" />
            <circle cx={0} cy={0} r={5} fill="#8a2418" />
          </g>
        </g>
      )}
    </g>
  );
};

/** a 5-point sparkle (screen or panel space) */
const Sparkle: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) =>
  a <= 0.01 ? null : <path d={`M${x},${y - r} Q${x + r * 0.16},${y - r * 0.16} ${x + r},${y} Q${x + r * 0.16},${y + r * 0.16} ${x},${y + r} Q${x - r * 0.16},${y + r * 0.16} ${x - r},${y} Q${x - r * 0.16},${y - r * 0.16} ${x},${y - r} Z`} fill="#FFF8E0" opacity={a} style={{ filter: "drop-shadow(0 0 5px rgba(255,230,160,.95))" }} />;
/** a flickering flame, base at (x, y) */
const Flame: React.FC<{ x: number; y: number; s: number; t: number; seed?: number; a?: number }> = ({ x, y, s, t, seed = 0, a = 1 }) => {
  if (a <= 0.01) return null;
  const k = 1 + 0.18 * Math.sin(t * 23 + seed * 3) + 0.1 * Math.sin(t * 37 + seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * k})`} opacity={a}>
      <path d="M0,0 Q-14,-4 -12,-20 Q-10,-30 -2,-42 Q0,-30 6,-26 Q14,-18 12,-8 Q10,0 0,0 Z" fill="url(#v64flame)" />
      <path d="M0,-2 Q-6,-4 -5,-12 Q-3,-18 0,-24 Q2,-16 5,-12 Q6,-4 0,-2 Z" fill="#FFF6C0" />
    </g>
  );
};

type Eyes = "dot" | "shock" | "dizzy" | "happy" | "side" | "tear" | "squint";
/** a cartoon man (200×200 space, head centre (100,112)): hat, eyes, mouth, mustache */
const Guy: React.FC<{ t: number; hat?: "fedora" | "velvet" | "none"; eyes?: Eyes; mouth?: "line" | "o" | "open" | "smile" | "talk" | "sad"; look?: number; red?: number; sweat?: number; hair?: number; tie?: boolean; collar?: "lat" | "suit" | "shirt" }> =
  ({ t, hat = "none", eyes = "dot", mouth = "line", look = 0, red = 0, sweat = 0, hair = 0, tie, collar }) => {
  const skin = mix([232, 185, 138], [236, 96, 70], red);
  const ex = 6 * look;
  const eye = (cx: number) => {
    if (eyes === "shock") return <g key={cx}><circle cx={cx} cy={104} r={11} fill="#FFF8EE" stroke={OL} strokeWidth={1.6} /><circle cx={cx + ex * 0.6} cy={104} r={3.4} fill="#1a0f06" /></g>;
    if (eyes === "dizzy") return <path key={cx} d={`M${cx},104 m-1,0 a1,1 0 1,1 2,0 a3,3 0 1,1 -6,0 a5,5 0 1,1 10,0 a7,7 0 1,1 -14,0`} fill="none" stroke={OL} strokeWidth={2} transform={`rotate(${t * 400} ${cx} 104)`} />;
    if (eyes === "happy") return <path key={cx} d={`M${cx - 7},106 Q${cx},97 ${cx + 7},106`} fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />;
    if (eyes === "squint") return <path key={cx} d={`M${cx - 7},104 L${cx + 7},104`} stroke={OL} strokeWidth={3.4} strokeLinecap="round" />;
    if (eyes === "tear") return <g key={cx}><path d={`M${cx - 7},102 L${cx + 7},106 M${cx - 7},106 L${cx + 7},102`} stroke={OL} strokeWidth={3} strokeLinecap="round" /><path d={`M${cx},110 q-4,8 0,12 q4,-4 0,-12`} fill="#9FD8FF" /></g>;
    return <g key={cx}><ellipse cx={cx + ex} cy={105} rx={4.6} ry={5.6} fill="#1a0f06" /><circle cx={cx + ex + 1.4} cy={103} r={1.3} fill="#fff" /></g>;
  };
  const mo = mouth === "o" ? <ellipse cx={100} cy={146} rx={8} ry={10} fill="#4a1010" stroke={OL} strokeWidth={1.6} />
    : mouth === "open" ? <path d="M84,140 Q100,138 116,140 Q112,160 100,160 Q88,160 84,140 Z" fill="#4a1010" stroke={OL} strokeWidth={1.6} />
    : mouth === "smile" ? <path d="M86,142 Q100,154 114,142" fill="none" stroke={OL} strokeWidth={2.6} strokeLinecap="round" />
    : mouth === "sad" ? <path d="M88,150 Q100,140 112,150" fill="none" stroke={OL} strokeWidth={2.6} strokeLinecap="round" />
    : mouth === "talk" ? <ellipse cx={100} cy={146} rx={8} ry={2 + 6 * Math.abs(Math.sin(t * 13))} fill="#4a1010" stroke={OL} strokeWidth={1.4} />
    : <path d="M90,146 L110,146" stroke={OL} strokeWidth={2.4} strokeLinecap="round" />;
  return (
    <g>
      {collar === "lat" && (
        <g>
          <path d="M24,206 Q30,168 70,160 L100,176 L130,160 Q170,168 176,206 Z" fill="#1a1614" stroke="#000" strokeWidth={1.4} />
          <path d="M78,160 L100,198 L122,160 Z" fill="#F2EEE4" stroke="#8a8478" strokeWidth={1.2} />
          <path d="M92,176 q4,4 8,0 q4,4 8,0" stroke="#5a3a22" strokeWidth={1.4} fill="none" />
          <path d="M74,160 L88,176 L80,182 Z M126,160 L112,176 L120,182 Z" fill="#FFFDF6" stroke="#8a8478" strokeWidth={1} />
        </g>
      )}
      {collar === "suit" && (
        <g>
          <path d="M24,206 Q30,168 70,160 L100,190 L130,160 Q170,168 176,206 Z" fill="#2E3A4E" stroke="#10141c" strokeWidth={1.4} />
          <path d="M80,160 L100,190 L120,160 Z" fill="#F4F1EA" stroke="#8a8478" strokeWidth={1} />
          {tie && <path d="M96,166 L104,166 L102,172 L108,200 L100,206 L92,200 L98,172 Z" fill="#B3342A" stroke="#5a1410" strokeWidth={1} />}
        </g>
      )}
      {collar === "shirt" && <path d="M24,206 Q30,168 70,160 L100,172 L130,160 Q170,168 176,206 Z" fill="#E9E1CF" stroke="#7a7060" strokeWidth={1.4} />}
      <rect x={86} y={150} width={28} height={20} fill={skin} />
      <ellipse cx={57} cy={116} rx={7} ry={11} fill={skin} stroke="#6a4424" strokeWidth={1.4} />
      <ellipse cx={143} cy={116} rx={7} ry={11} fill={skin} stroke="#6a4424" strokeWidth={1.4} />
      <ellipse cx={100} cy={114} rx={44} ry={52} fill={skin} stroke="#6a4424" strokeWidth={1.6} />
      <path d={`M58,96 Q56,${66 - 14 * hair} 100,${62 - 16 * hair} Q144,${66 - 14 * hair} 142,96 Q136,78 100,76 Q64,78 58,96 Z`} fill="#2E1E14" />
      {hair > 0.3 && [64, 80, 100, 120, 136].map((x, i) => <path key={i} d={`M${x},${70 - 10 * hair} l${(i - 2) * 3},${-18 * hair}`} stroke="#2E1E14" strokeWidth={4} strokeLinecap="round" />)}
      {eye(83)}{eye(117)}
      {eyes !== "dizzy" && <path d="M72,90 L92,92 M108,92 L128,90" stroke="#2E1E14" strokeWidth={3.6} strokeLinecap="round" transform={eyes === "shock" ? "translate(0 -6)" : undefined} />}
      <path d="M100,108 Q108,124 97,127" fill="none" stroke="#8a5a2a" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={78} cy={128} r={6} fill="rgba(230,110,80,.3)" /><circle cx={122} cy={128} r={6} fill="rgba(230,110,80,.3)" />
      {mo}
      <path d="M72,136 Q86,124 100,132 Q114,124 128,136 Q116,144 100,137 Q84,144 72,136 Z" fill="#2E1E14" />
      {sweat > 0.01 && [0, 1].map((i) => { const u = (t * 1.6 + i * 0.5) % 1; return <path key={i} d={`M${i ? 146 : 58},${86 + u * 30} q-5,9 0,12 q5,-3 0,-12`} fill="#9FD8FF" stroke="#4a7a9a" strokeWidth={0.8} opacity={sweat * (1 - u)} />; })}
      {hat === "velvet" && (
        <g transform="rotate(-7 100 62)">
          <ellipse cx={100} cy={70} rx={64} ry={10} fill="#141010" />
          <path d="M60,70 Q58,34 100,28 Q142,34 140,70 Z" fill="#1c1614" />
          <path d="M78,38 Q100,48 122,38" stroke="#3a302c" strokeWidth={3} fill="none" />
          <rect x={60} y={58} width={80} height={9} fill="#2e2622" />
          <path d="M70,60 Q72,40 90,34" stroke="rgba(255,255,255,.16)" strokeWidth={4} fill="none" />
        </g>
      )}
      {hat === "fedora" && (
        <g transform="rotate(5 100 62)">
          <ellipse cx={100} cy={70} rx={62} ry={10} fill="#4E3E30" />
          <path d="M62,70 Q60,36 100,30 Q140,36 138,70 Z" fill="#5E4A38" />
          <path d="M80,40 Q100,50 120,40" stroke="#3E2E22" strokeWidth={3} fill="none" />
          <rect x={62} y={58} width={76} height={9} fill="#2a1e16" />
        </g>
      )}
    </g>
  );
};

/** L1 medal: rewind reels + the year rolling back 1405 → 1338 */
const YearDial: React.FC<{ t: number }> = ({ t }) => {
  const u = ramp(t, T_BACK - 0.15, T_30 + 0.1, IO);
  const y = Math.round(1405 - (1405 - 1338) * u);
  const spin = -t * 900 * (1 - ramp(t, T_30, T_30 + 0.4));
  return (
    <g>
      {[64, 136].map((cx) => (
        <g key={cx} transform={`rotate(${spin} ${cx} 160)`}>
          <circle cx={cx} cy={160} r={20} fill="#2a1a0e" stroke={GOLD} strokeWidth={2} />
          {[0, 120, 240].map((a) => <circle key={a} cx={cx + 10 * Math.cos((a * Math.PI) / 180)} cy={160 + 10 * Math.sin((a * Math.PI) / 180)} r={4} fill={BG} />)}
          <circle cx={cx} cy={160} r={3} fill={GOLD} />
        </g>
      ))}
      <path d="M64,180 L136,180" stroke="#6a4a2a" strokeWidth={3} />
      <text x={100} y={64} textAnchor="middle" fontFamily={TAG} fontWeight={600} fontSize={26} fill={GOLD} opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 6))}>◀◀</text>
      <text x={100} y={128} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={60} fill="url(#v64g)">{FA(y)}</text>
    </g>
  );
};
/** L2 medal: the «اهل دل» with a magnifier, looking for a drink; flips upside down on «کله‌پا» */
const AhlDel: React.FC<{ t: number; flip: number }> = ({ t, flip }) => {
  const look = Math.sin(t * 3.2);
  const tk = ramp(t, T_DRINK - 0.1, T_DRINK + 0.25, BACK) * (1 - ramp(t, T_KALLE - 0.1, T_KALLE + 0.1));
  return (
    <g>
      <g transform={`rotate(${180 * flip} 100 112)`}>
        <Guy t={t} hat="fedora" eyes={flip > 0.5 ? "dizzy" : "dot"} look={look} mouth={flip > 0.5 ? "o" : "line"} collar="shirt" />
        {flip < 0.5 && (
          <g transform={`translate(${130 + 6 * look} 98)`}>
            <line x1={14} y1={14} x2={34} y2={38} stroke="#5a3a1a" strokeWidth={7} strokeLinecap="round" />
            <circle cx={0} cy={0} r={18} fill="rgba(200,230,255,.3)" stroke={GOLD} strokeWidth={4} />
          </g>
        )}
      </g>
      {tk > 0.01 && (
        <g transform={`translate(52 46) scale(${tk})`}>
          <circle cx={22} cy={30} r={4} fill="#FFF6E2" /><circle cx={14} cy={40} r={2.6} fill="#FFF6E2" />
          <ellipse cx={0} cy={0} rx={34} ry={24} fill="#FFF6E2" stroke="#5a3a14" strokeWidth={1.4} />
          <path d="M-12,-12 L-8,12 L8,12 L12,-12 Z" fill="rgba(255,240,200,.6)" stroke="#5a3a14" strokeWidth={1.4} />
          <text x={22} y={2} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={18} fill="#9E2E14">؟</text>
        </g>
      )}
      {flip > 0.3 && [0, 1, 2].map((i) => { const a = t * 4 + (i * Math.PI * 2) / 3; return <Sparkle key={i} x={100 + 58 * Math.cos(a)} y={178 + 14 * Math.sin(a)} r={9} a={flip} />; })}
    </g>
  );
};
/** L9 medal: a lat in a velvet hat, talking */
const Lat: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`rotate(${2 * Math.sin(t * 2)} 100 120)`}>
    <Guy t={t} hat="velvet" eyes="squint" mouth="talk" collar="lat" />
    <path d="M118,148 L140,140" stroke="#E9D5A0" strokeWidth={3} strokeLinecap="round" />
  </g>
);
/** L12 medal: the gold tag «عرق سگی» (toxic, then wearing a velvet hat) slips into a corner of the brain and gets padlocked */
const BrainTag: React.FC<{ t: number }> = ({ t }) => {
  const bk = ramp(t, T_WENT - 0.35, T_WENT + 0.15, IO);
  const mv = ramp(t, T_WENT, T_CORNER + 0.35, IO);
  const lock = ramp(t, T_FOREVER - 0.05, T_FOREVER + 0.3, BACK);
  const tox = ramp(t, T_TOXIC12 - 0.1, T_TOXIC12 + 0.3) * (1 - 0.6 * mv);
  const hatK = ramp(t, T_LATI - 0.05, T_LATI + 0.3, BACK);
  const tx = 100 + 34 * mv, ty = 96 + 50 * mv, ts = 1 - 0.45 * mv;
  return (
    <g>
      {bk > 0.01 && (
        <g opacity={bk} transform={`translate(100 118) scale(${0.7 + 0.3 * bk}) translate(-100 -118)`}>
          <path d="M100,62 C70,50 42,68 44,98 C30,110 36,140 58,148 C64,168 92,172 100,158 C108,172 136,168 142,148 C164,140 170,110 156,98 C158,68 130,50 100,62 Z" fill="#EBA2AA" stroke="#8a4a52" strokeWidth={2} />
          <path d="M100,64 L100,156 M60,92 Q74,84 86,96 M58,122 Q72,112 86,124 M140,92 Q126,84 114,96 M142,122 Q128,112 114,124 M70,146 Q80,136 92,146 M130,146 Q120,136 108,146" fill="none" stroke="#B86A74" strokeWidth={2.2} strokeLinecap="round" />
          <path d="M120,130 Q140,128 146,146 Q130,150 120,130 Z" fill="rgba(60,20,30,.35)" />
        </g>
      )}
      {tox > 0.01 && <circle cx={tx} cy={ty} r={70 * ts} fill="url(#v64toxic)" opacity={tox} />}
      {tox > 0.3 && [0, 1, 2, 3].map((i) => { const u = (t * 0.9 + i / 4) % 1; return <circle key={i} cx={tx - 40 + i * 26} cy={ty - 10 - u * 50} r={4 + u * 5} fill="rgba(170,240,110,.8)" opacity={(1 - u) * tox} />; })}
      <g transform={`translate(${tx} ${ty}) scale(${ts}) rotate(${-6 + 4 * Math.sin(t * 3) * (1 - mv)})`}>
        <rect x={-62} y={-20} width={124} height={40} rx={20} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={2} />
        <text x={0} y={10} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={27} fill="#2a1406">عرق سگی</text>
        {hatK > 0.01 && (
          <g transform={`translate(-40 -20) scale(${0.5 * hatK}) rotate(-14)`}>
            <ellipse cx={0} cy={0} rx={40} ry={7} fill="#141010" />
            <path d="M-26,0 Q-28,-30 0,-34 Q28,-30 26,0 Z" fill="#1c1614" />
            <rect x={-26} y={-10} width={52} height={7} fill="#2e2622" />
          </g>
        )}
        {lock > 0.01 && (
          <g transform={`translate(52 6) scale(${lock})`}>
            <path d="M-9,-6 L-9,-14 Q-9,-24 0,-24 Q9,-24 9,-14 L9,-6" fill="none" stroke="#C9D1D9" strokeWidth={4} />
            <rect x={-13} y={-7} width={26} height={22} rx={4} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={1.6} />
            <circle cx={0} cy={3} r={3} fill="#3a1a08" />
          </g>
        )}
      </g>
    </g>
  );
};

/* ---------- hook + hero bottle ---------- */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.3, S(1) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, -0.3, 0.14, BACK), k2 = ramp(t, T_SAGI - 0.25, T_SAGI + 0.15, BACK);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 150, lineHeight: 1.12, transform: `scale(${0.8 + 0.2 * k1}) rotate(${-2 * Math.min(1, k1)}deg)`, ...goldText }}>عرقِ سگی</div>
      <div style={{ display: "inline-block", marginTop: 4, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 54, padding: "0 32px 8px", borderRadius: 18, opacity: Math.min(1, k2 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k2)})` }}>از کی «سگی» شد؟!</div>
    </div>
  );
};
/** the big bottle: the hook (label hidden, barks, toxic) and L6–L7 (the label secret, the dog reveal, the real photo beside it) */
const Hero: React.FC<{ t: number }> = ({ t }) => {
  const hookA = win(t, -0.4, S(1) - 0.05, 0.3, 0.35);
  const midA = win(t, S(6) - 0.25, S(8) - 0.05, 0.35, 0.3);
  const a = Math.max(hookA, midA);
  if (a <= 0.01) return null;
  const hook = t < S(2);
  const kIn = hook ? ramp(t, -0.4, 0.2, BACK) : ramp(t, S(6) - 0.25, S(6) + 0.3, BACK);
  const slide = hook ? 0 : ramp(t, T_DOG7 + 0.1, T_DOG7 + 0.6, IO);
  const x = 540 + 150 * slide, y = 1000 + 8 * Math.sin(t * 1.4);
  const sc = (hook ? 1.04 : 0.96) * (0.75 + 0.25 * kIn);
  // hook: the cover jiggles and barks on «سگی», a toxic aura on «سمی»
  const barkK = hook ? win(t, T_SAGI - 0.05, T_SAGI + 0.75, 0.08, 0.3) : win(t, T_DOG7 + 0.2, T_DOG7 + 0.9, 0.08, 0.3);
  const tox = hook ? win(t, T_TOXIC - 0.1, S(1), 0.3, 0.3) : 0;
  const cover = hook ? 1 : 1 - ramp(t, T_DOG7 - 0.25, T_DOG7 + 0.1, IO);
  const secret = hook ? 0 : ramp(t, T_HIDDEN - 0.05, T_HIDDEN + 0.25, BACK);
  // magnifier: wanders over the label (L6), settles on the middle (L7), leaves after the reveal
  const magA = hook ? 0 : win(t, T_LABEL6 - 0.2, T_DOG7 + 0.5, 0.3, 0.35);
  const settle = ramp(t, T_MIDDLE - 0.15, T_MIDDLE + 0.3, IO);
  const mx = (1 - settle) * 40 * Math.sin(t * 2.6), my = 20 + (1 - settle) * 46 * Math.sin(t * 1.9 + 1);
  // «اصیل» rosette and the print stamp
  const ros = hook ? 0 : pop(t, T_PURE7, 0.4);
  const stD = hook ? 0 : ramp(t, T_PRINT - 0.3, T_PRINT, Easing.in(Easing.quad)) * (1 - ramp(t, T_PRINT + 0.12, T_PRINT + 0.5, IO));
  const flash = hook ? 0 : win(t, T_PRINT - 0.02, T_PRINT + 0.4, 0.04, 0.35);
  const spot = hook ? 0.6 : 1;
  return (
    <>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: a }}>
        {DEFS}
        <ellipse cx={x} cy={y + 20} rx={330} ry={420} fill="url(#v64spot)" opacity={spot} />
        <ellipse cx={x} cy={y + 268 * sc + 6} rx={92 * sc} ry={14 * sc} fill="rgba(0,0,0,.45)" />
        {tox > 0.01 && (
          <g opacity={tox}>
            <ellipse cx={x} cy={y} rx={240} ry={330} fill="url(#v64toxic)" />
            {[0, 1, 2, 3, 4, 5].map((i) => { const u = (t * 0.7 + i / 6) % 1; return <circle key={i} cx={x - 110 + i * 44 + 12 * Math.sin(t * 2 + i)} cy={y + 120 - u * 360} r={6 + u * 12} fill="rgba(170,240,110,.75)" opacity={1 - u} />; })}
          </g>
        )}
        <g transform={`translate(${x} ${y}) scale(${sc}) rotate(${(hook ? 2.5 : 1.2) * Math.sin(t * 2.1)})`}>
          <Bottle t={t} dog={1} cover={cover} secret={secret} jig={hook ? barkK : 0} bark={hook ? 0 : barkK * Math.abs(Math.sin(t * 14))} flash={flash} />
          {ros > 0.01 && (
            <g transform={`translate(44 -8) scale(${ros}) rotate(${10 * Math.sin(t * 3)})`}>
              <path d="M-6,8 L-12,34 L-2,28 L4,38 L8,10 Z" fill="#B3342A" stroke="#5a1410" strokeWidth={1} />
              <circle cx={0} cy={0} r={16} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={1.6} />
              <circle cx={0} cy={0} r={11} fill="none" stroke="#8a5a20" strokeWidth={1} strokeDasharray="2 2" />
              <text x={0} y={5} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={11} fill="#3a1a08">اصیل</text>
            </g>
          )}
          {magA > 0.01 && (
            <g opacity={magA} transform={`translate(${mx} ${my})`}>
              <line x1={30} y1={30} x2={74} y2={74} stroke="#5a3a1a" strokeWidth={13} strokeLinecap="round" />
              <circle cx={0} cy={0} r={44} fill="rgba(220,240,255,.18)" stroke={GOLD} strokeWidth={7} />
              <path d="M-26,-18 Q-18,-30 -4,-32" stroke="rgba(255,255,255,.6)" strokeWidth={4} fill="none" strokeLinecap="round" />
            </g>
          )}
          {stD > 0.01 && (
            <g transform={`translate(0 ${-150 + 150 * stD})`}>
              <rect x={-40} y={-30} width={80} height={22} rx={4} fill="#5a3a1a" stroke={OL} strokeWidth={1.5} />
              <rect x={-12} y={-96} width={24} height={68} rx={10} fill="#7A4A24" stroke={OL} strokeWidth={1.5} />
              <ellipse cx={0} cy={-100} rx={24} ry={12} fill="#8A5A2E" stroke={OL} strokeWidth={1.5} />
            </g>
          )}
        </g>
        {barkK > 0.01 && <SBubble x={x + 60} y={y - 10} text="هاپ!" k={barkK * 1.1} fs={40} tone="brick" />}
        {!hook && [[-70, -40], [80, 30], [-50, 160]].map(([dx, dy], i) => <Sparkle key={i} x={x + dx} y={y + dy} r={14 * (0.6 + 0.4 * Math.sin(t * 7 + i))} a={win(t, T_DOG7, T_DOG7 + 1.2, 0.1, 0.4)} />)}
      </svg>
      {!hook && <Print src="bottle.jpg" pos="50% 62%" x={215} y={975} w={230} h={480} rot={-4} k={pop(t, T_DOG7 + 0.25, 0.45) * midA} caption="شیشه‌ی واقعیِ میکده" t={t} />}
    </>
  );
};

/* ---------- panels ---------- */
const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number; bg?: string }> = ({ a, children, top = 690, height = 540, bg }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`,
    background: bg ?? "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))",
    border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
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
const PW = 960, PH = 540;

/** L4: the copper still, raisins, the drip into a bottle and the alcohol gauge; L5: the drinker (fire in the throat, 3-2-1, frozen brain) */
const DistillPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(4) - 0.15, S(6) - 0.1, 0.3, 0.3);
  if (a <= 0.01) return null;
  const sB = ramp(t, S(5) - 0.2, S(5) + 0.15, IO);
  const sA = 1 - sB;
  /* scene A */
  const val = 55 * ramp(t, T_DEG - 0.05, T_55 + 0.1, Easing.inOut(Easing.cubic)) + 3 * Math.sin(t * 22) * win(t, T_55 + 0.05, T_55 + 0.9, 0.1, 0.4);
  const gAng = -210 + 240 * (val / 100);
  const gShake = win(t, T_HEAVY - 0.05, T_HEAVY + 0.6, 0.05, 0.3) * 3 * Math.sin(t * 50);
  const red = win(t, T_55 - 0.05, S(5), 0.1, 0.3);
  const level = 0.82 * ramp(t, T_MADE, S(5) - 0.3, LIN);
  const pure = pop(t, T_PURE, 0.35);
  const polar = (cx: number, cy: number, r: number, deg: number): Pt => ({ x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy + r * Math.sin((deg * Math.PI) / 180) });
  /* scene B */
  const wild = pop(t, T_WILD, 0.35);
  const tilt = ramp(t, T_DOWN - 0.4, T_DOWN + 0.05, IO);
  const pour = win(t, T_DOWN - 0.05, T_BURN + 0.5, 0.1, 0.25);
  const burn = ramp(t, T_BURN - 0.05, T_BURN + 0.2) * (1 - 0.5 * ramp(t, T_NUMB, T_NUMB + 0.4));
  const numb = ramp(t, T_NUMB - 0.05, T_NUMB + 0.3, BACK);
  const cdA = win(t, T_3 - 0.15, S(6) - 0.2, 0.15, 0.3);
  const cdN = t < T_3 + 0.3 ? 3 : t < T_3 + 0.6 ? 2 : t < T_NUMB ? 1 : 0;
  const bx = 720 - 40 * tilt, by = 230 - 70 * tilt, brot = -118 * tilt;
  const mouth = { x: 430, y: 236 };
  const lip = { x: bx + -(-262 * 0.42) * Math.sin((brot * Math.PI) / 180), y: by + -262 * 0.42 * Math.cos((brot * Math.PI) / 180) };
  const blobU = ramp(t, T_DOWN + 0.1, T_BURN - 0.05, LIN);
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <rect x={0} y={0} width={PW} height={PH} fill="#22150c" />
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => <rect key={`${r}${c}`} x={c * 120 - (r % 2) * 60} y={r * 52} width={116} height={48} rx={3} fill="rgba(120,60,30,.10)" />))}
        <rect x={0} y={470} width={PW} height={70} fill="#170e07" />
        <path d="M0,470 L960,470" stroke="rgba(242,184,96,.25)" strokeWidth={2} />
        {/* ===== scene A: the still ===== */}
        {sA > 0.01 && (
          <g opacity={sA} transform="translate(440 470) scale(1.1) translate(-440 -470)">
            {[600, 630, 660, 690, 720].map((fx, i) => <Flame key={i} x={fx} y={470} s={1.5} t={t} seed={i} />)}
            <path d="M600,300 Q600,220 660,215 Q720,220 720,300" fill="url(#v64copper)" stroke={OL} strokeWidth={2} />
            <ellipse cx={660} cy={360} rx={125} ry={100} fill="url(#v64copper)" stroke={OL} strokeWidth={2.4} />
            {[-90, -45, 0, 45, 90].map((dx, i) => <circle key={i} cx={660 + dx} cy={300 + Math.abs(dx) * 0.25} r={3} fill="#5a2a10" />)}
            <rect x={580} y={440} width={160} height={30} rx={6} fill="#3a2a1e" stroke={OL} strokeWidth={1.6} />
            <path d="M668,218 Q640,130 540,170 L470,230" fill="none" stroke={OL} strokeWidth={18} strokeLinecap="round" />
            <path d="M668,218 Q640,130 540,170 L470,230" fill="none" stroke="url(#v64copper)" strokeWidth={13} strokeLinecap="round" />
            {/* condenser tub + spout */}
            <rect x={390} y={230} width={100} height={150} rx={10} fill="url(#v64wood)" stroke={OL} strokeWidth={2} />
            {[260, 300, 340].map((y) => <path key={y} d={`M390,${y} L490,${y}`} stroke="#3a2010" strokeWidth={3} />)}
            <path d="M392,262 L338,262 L338,276" fill="none" stroke="url(#v64copper)" strokeWidth={8} strokeLinecap="round" />
            {/* the bottle under the spout */}
            <g transform="translate(338 389.6) scale(0.3)"><Bottle t={t} dog={1} level={level} /></g>
            {level > 0.01 && [0, 1].map((i) => { const u = (t * 2.2 + i * 0.5) % 1; return <ellipse key={i} cx={338} cy={280 + u * 30} rx={3} ry={4.5} fill="rgba(235,248,255,.85)" opacity={win(t, T_MADE, S(5) - 0.2, 0.1, 0.2)} />; })}
            {/* raisins pour into the pot's hopper */}
            <path d="M560,282 L600,282 L590,300 L570,300 Z" fill="url(#v64copper)" stroke={OL} strokeWidth={1.6} />
            {t > T_RAISIN - 0.2 && Array.from({ length: 14 }, (_, i) => {
              const u = ramp(t, T_RAISIN - 0.1 + i * 0.07, T_RAISIN + 0.35 + i * 0.07, Easing.in(Easing.quad));
              if (u <= 0 || u >= 1) return null;
              return <use key={i} href="#v64raisin" x={572 + 18 * rnd(i) - 7} y={-20 + u * 300} width={14} height={12} transform={`rotate(${u * 360 + i * 40} ${579 + 18 * rnd(i) - 7} ${-14 + u * 300})`} />;
            })}
            {pure > 0.01 && (
              <g transform={`translate(660 372) scale(${pure}) rotate(-6)`}>
                <rect x={-78} y={-24} width={156} height={48} rx={10} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={2} />
                <text x={0} y={10} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={26} fill="#2a1406">کشمشِ خالص</text>
                <Sparkle x={72} y={-26} r={12 * (0.6 + 0.4 * Math.sin(t * 8))} a={1} />
              </g>
            )}
            {/* the gauge */}
            <g transform={`translate(${170 + gShake} 250)`}>
              <circle cx={0} cy={0} r={122} fill="#140c06" stroke={GOLD} strokeWidth={4} />
              {red > 0.01 && <circle cx={0} cy={0} r={128} fill="none" stroke="#FF6A3A" strokeWidth={8} opacity={red * (0.5 + 0.5 * Math.sin(t * 14))} style={{ filter: "drop-shadow(0 0 10px rgba(255,100,60,.9))" }} />}
              <path d={(() => { const p0 = polar(0, 0, 100, -90), p1 = polar(0, 0, 100, 30); return `M${p0.x},${p0.y} A100,100 0 0,1 ${p1.x},${p1.y}`; })()} fill="none" stroke="#C8452E" strokeWidth={14} />
              {Array.from({ length: 11 }, (_, i) => { const d = -210 + 24 * i; const p0 = polar(0, 0, 92, d), p1 = polar(0, 0, i % 5 ? 104 : 110, d); return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={INK} strokeWidth={i % 5 ? 2 : 3.5} />; })}
              {[0, 50, 100].map((v) => { const p = polar(0, 0, 70, -210 + 2.4 * v); return <text key={v} x={p.x} y={p.y + 8} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={22} fill={INK}>{FA(v)}</text>; })}
              <g transform={`rotate(${gAng})`}>
                <path d="M0,-6 L96,0 L0,6 Z" fill="#FF8A5A" stroke={OL} strokeWidth={1} />
              </g>
              <circle cx={0} cy={0} r={10} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={1.5} />
              <text x={0} y={66} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={42} fill={red > 0.3 ? "#FF9C78" : GOLD}>{FA(Math.round(cl(val, 0, 99)))}٪</text>
            </g>
            <text x={170} y={410} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK}>درجه‌ی الکل</text>
          </g>
        )}
        {/* ===== scene B: the drinker ===== */}
        {sB > 0.01 && (
          <g opacity={sB}>
            {/* torso (shirt) with the gullet drawn x-ray style over the neck and chest */}
            <path d="M300,330 Q306,300 360,292 L500,292 Q554,300 560,330 L586,560 L274,560 Z" fill="#E9E1CF" stroke="#7a7060" strokeWidth={2} />
            <path d="M430,300 L430,400" stroke="#C9BFA8" strokeWidth={2} strokeDasharray="3 8" />
            <g transform="translate(430 236) scale(1.75) translate(-100 -150)">
              <Guy t={t} hat="none" eyes={numb > 0.5 ? "dizzy" : burn > 0.3 ? "tear" : t > T_DOWN - 0.2 ? "squint" : "dot"} mouth={pour > 0.2 ? "open" : burn > 0.3 ? "o" : "smile"} red={burn} sweat={burn} collar="shirt" />
            </g>
            <path d="M430,272 L430,440" stroke={burn > 0.05 ? mix([255, 240, 220], [255, 110, 50], burn) : "rgba(255,240,220,.5)"} strokeWidth={22} strokeLinecap="round" opacity={0.35 + 0.55 * burn} style={burn > 0.05 ? { filter: `drop-shadow(0 0 ${14 * burn}px rgba(255,110,50,.95))` } : undefined} />
            <ellipse cx={430} cy={462} rx={44} ry={30} fill={burn > 0.05 ? `rgba(255,120,60,${0.3 + 0.4 * burn})` : "rgba(255,240,220,.3)"} stroke="rgba(120,80,40,.5)" strokeWidth={2} />
            {blobU > 0.01 && blobU < 1 && <ellipse cx={430} cy={274 + 180 * blobU} rx={11} ry={16} fill="rgba(255,230,170,.95)" style={{ filter: "drop-shadow(0 0 8px rgba(255,200,120,.9))" }} />}
            {/* fire out of the mouth corners and smoke from the ears */}
            {burn > 0.05 && [-1, 1].map((s) => (
              <g key={s} transform={`translate(${430 + s * 22} 232) rotate(${s * 70})`}>
                <Flame x={0} y={0} s={1.5} t={t} seed={s + 3} a={burn * (1 - numb * 0.8)} />
              </g>
            ))}
            {burn > 0.05 && [330, 530].map((ex, j) => [0, 1, 2].map((i) => { const u = (t * 1.2 + i / 3 + j * 0.2) % 1; return <circle key={`${j}${i}`} cx={ex + (j ? 1 : -1) * u * 40} cy={196 - u * 80} r={8 + u * 16} fill="rgba(200,200,200,.5)" opacity={(1 - u) * burn} />; }))}
            {/* frozen brain */}
            {numb > 0.01 && (
              <g transform={`translate(430 70) scale(${numb})`}>
                <path d="M0,-40 C-26,-48 -52,-34 -50,-10 C-62,0 -56,26 -36,32 C-30,48 -8,50 0,40 C8,50 30,48 36,32 C56,26 62,0 50,-10 C52,-34 26,-48 0,-40 Z" fill="#B8E2FF" stroke="#4a7aa0" strokeWidth={2.4} />
                <path d="M0,-38 L0,38 M-34,-14 Q-22,-22 -10,-12 M-34,14 Q-22,6 -10,16 M34,-14 Q22,-22 10,-12 M34,14 Q22,6 10,16" fill="none" stroke="#6AA8D0" strokeWidth={2.4} strokeLinecap="round" />
                {[[-60, -30], [62, -24], [-54, 30], [58, 34]].map(([x, y], i) => <path key={i} d={`M${x - 8},${y} L${x + 8},${y} M${x},${y - 8} L${x},${y + 8} M${x - 6},${y - 6} L${x + 6},${y + 6} M${x + 6},${y - 6} L${x - 6},${y + 6}`} stroke="#E8F6FF" strokeWidth={2.4} strokeLinecap="round" transform={`rotate(${t * 60} ${x} ${y})`} />)}
              </g>
            )}
            {numb > 0.3 && [0, 1, 2].map((i) => { const an = t * 4 + (i * Math.PI * 2) / 3; return <Sparkle key={i} x={430 + 110 * Math.cos(an)} y={150 + 20 * Math.sin(an)} r={12} a={numb} />; })}
            {/* the wild bottle pours into the mouth */}
            {pour > 0.01 && <path d={`M${lip.x},${lip.y} Q${(lip.x + mouth.x) / 2},${Math.min(lip.y, mouth.y) - 40} ${mouth.x + 6},${mouth.y + 6}`} fill="none" stroke="rgba(245,240,225,.85)" strokeWidth={9 * pour} strokeLinecap="round" />}
            <g transform={`translate(${bx + 3 * wild * Math.sin(t * 40) * (1 - tilt)} ${by}) rotate(${brot}) scale(0.42)`}>
              <Bottle t={t} dog={1} angry={wild} level={0.86 - 0.5 * ramp(t, T_DOWN, T_BURN + 0.5, LIN)} />
            </g>
            {/* stopwatch 3-2-1 */}
            {cdA > 0.01 && (
              <g transform={`translate(150 170) scale(${0.6 + 0.4 * cdA})`} opacity={cdA}>
                <rect x={-14} y={-104} width={28} height={18} rx={4} fill="url(#v64g)" stroke="#6b3d10" strokeWidth={1.5} />
                <circle cx={0} cy={0} r={86} fill="#140c06" stroke={GOLD} strokeWidth={6} />
                <path d={`M0,0 L0,-74 A74,74 0 ${cdN >= 2 ? 1 : 0},1 ${74 * Math.sin((cdN / 3) * 2 * Math.PI)},${-74 * Math.cos((cdN / 3) * 2 * Math.PI)} Z`} fill="rgba(255,138,90,.35)" />
                <text x={0} y={30} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={96} fill={cdN === 0 ? "#9FD8FF" : GOLD}>{FA(cdN)}</text>
              </g>
            )}
          </g>
        )}
      </svg>
      <HudChip x={34} y={26} k={pop(t, T_RAISIN, 0.35) * (1 - ramp(t, T_DEG - 0.2, T_DEG))}>عرقِ کشمش</HudChip>
      <HudChip x={34} y={26} k={pop(t, T_55, 0.35) * (1 - ramp(t, S(5) - 0.2, S(5)))} warn>الکل: {FA(55)}٪!</HudChip>
      <HudChip x={34} y={26} k={pop(t, T_BURN, 0.35) * (1 - ramp(t, T_NUMB - 0.15, T_NUMB))} warn>گلو: آتیش!</HudChip>
      <HudChip x={34} y={26} k={pop(t, T_NUMB, 0.35)} warn>مخ: سِر شد!</HudChip>
    </Panel>
  );
};

/** L8: wild alcohol (from one side) + the dog picture (from the other) = «سگیه!» */
const EquationPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(8) - 0.15, S(9) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const kA = ramp(t, S(8) - 0.05, S(8) + 0.45, BACK), kB = ramp(t, T_DOG8 - 0.1, T_DOG8 + 0.4, BACK);
  const m = ramp(t, T_CAUSE - 0.05, T_CAUSE + 0.35, Easing.in(Easing.cubic));
  const res = pop(t, T_CAUSE + 0.32, 0.4);
  const ax = 1100 - 330 * kA + (480 - 770) * m, bx = -140 + 350 * kB + (480 - 210) * m;
  const sm = 1.45 * (1 - 0.8 * m);
  const plus = pop(t, T_DOG8 + 0.2, 0.3) * (1 - m);
  const heads = [90, 220, 350, 480, 610, 740, 870];
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <rect x={0} y={0} width={PW} height={PH} fill="#1f130a" />
        <ellipse cx={480} cy={230} rx={420} ry={200} fill="url(#v64spot)" />
        {/* item A: the burning glass */}
        {kA > 0.01 && m < 1 && (
          <g transform={`translate(${ax} 200) scale(${sm})`} opacity={1 - m * 0.6}>
            {[0, 1, 2].map((i) => <Flame key={i} x={-14 + i * 14} y={-50} s={1.6} t={t} seed={i} />)}
            <path d="M-46,-50 L46,-50 L36,60 L-36,60 Z" fill="rgba(220,240,232,.3)" stroke="#E8F4EE" strokeWidth={3} />
            <path d="M-42,-20 L42,-20 L36,58 L-36,58 Z" fill="rgba(255,236,190,.5)" />
            <text x={0} y={32} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={34} fill="#9E2E14">{FA(55)}٪</text>
            <text x={0} y={110} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK}>الکلِ وحشی</text>
          </g>
        )}
        {/* item B: the dog picture */}
        {kB > 0.01 && m < 1 && (
          <g transform={`translate(${bx} 200) scale(${sm})`} opacity={1 - m * 0.6}>
            <rect x={-80} y={-70} width={160} height={130} rx={8} fill="url(#v64label)" stroke="#6a3a12" strokeWidth={3} />
            <g transform="translate(0 2) scale(0.95)"><Dog t={t} bark={win(t, T_DOG8 + 0.2, T_DOG8 + 0.8, 0.05, 0.2) * Math.abs(Math.sin(t * 14))} /></g>
            <text x={0} y={110} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK}>عکسِ سگ</text>
          </g>
        )}
        {plus > 0.01 && <text x={480} y={236} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={130 * plus} fill={GOLD}>+</text>}
        {/* the merge flash and the result bottle */}
        {m > 0.6 && res < 1 && <circle cx={480} cy={220} r={40 + 160 * ramp(t, T_CAUSE + 0.2, T_CAUSE + 0.6)} fill="none" stroke="#FFE2A6" strokeWidth={6} opacity={1 - ramp(t, T_CAUSE + 0.2, T_CAUSE + 0.6)} />}
        {res > 0.01 && (
          <g transform={`translate(480 222) scale(${0.44 * res}) rotate(${3 * Math.sin(t * 3)})`}>
            <Bottle t={t} dog={1} bark={win(t, T_SAGIYE - 0.1, T_SAGIYE + 0.6, 0.05, 0.2) * Math.abs(Math.sin(t * 14))} />
          </g>
        )}
        {/* the people */}
        {heads.map((hx, i) => {
          const k = ramp(t, T_PEOPLE - 0.1 + i * 0.05, T_PEOPLE + 0.25 + i * 0.05, BACK);
          if (k <= 0.01) return null;
          const hat = (["velvet", "fedora", "none", "velvet", "none", "fedora", "velvet"] as const)[i];
          const bob = 4 * Math.sin(t * 7 + i);
          return (
            <g key={i} transform={`translate(${hx} ${600 - 140 * Math.min(1, k) + bob}) scale(0.8) translate(-100 -112)`}>
              <Guy t={t + i} hat={hat} eyes={t > T_SAGIYE ? "happy" : "dot"} mouth={t > T_SAY - 0.05 ? "talk" : "smile"} collar={hat === "velvet" ? "lat" : "shirt"} />
            </g>
          );
        })}
        {heads.map((hx, i) => {
          const k = pop(t, (i % 2 ? T_SAGIYE : T_SAY) + (i >> 1) * 0.08, 0.3);
          if (k <= 0.01) return null;
          return <SBubble key={`b${i}`} x={hx + 6} y={402 - (i % 2) * 24} text={t > T_SAGIYE - 0.05 ? (i % 3 === 0 ? "سگیه!" : "سگی!") : "این…"} k={k} fs={26} />;
        })}
      </svg>
    </Panel>
  );
};

/** L10–L11: the managers see the nickname, panic, peel the dog off and fix the label; too late — the street keeps shouting «سگی!» */
const OfficePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(10) - 0.15, S(12) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const paper = ramp(t, T_SAW - 0.3, T_SAW + 0.15, BACK);
  const censor = ramp(t, T_CURSE - 0.05, T_CURSE + 0.25, BACK);
  const chic = pop(t, T_CHIC, 0.4) * (1 - ramp(t, T_CURSE, T_CURSE + 0.4));
  const panic = ramp(t, T_PANIC - 0.05, T_PANIC + 0.2);
  const peel = ramp(t, T_REMOVE - 0.05, T_REMOVE + 0.4, IO);
  const fixed = ramp(t, T_FIX - 0.05, T_FIX + 0.4, BACK);
  const late = ramp(t, S(11) - 0.1, S(11) + 0.3);
  const jump = panic * (1 - fixed) * Math.abs(Math.sin(t * 9)) * 16;
  const shock = t > T_SAW + 0.05 && t < T_FIX;
  const eyes: Eyes = late > 0.5 ? "tear" : fixed > 0.5 ? "happy" : shock ? "shock" : "dot";
  const mouth = late > 0.5 ? "sad" : fixed > 0.5 ? "smile" : panic > 0.5 ? "open" : shock ? "o" : "line";
  // the dog that jumps off the label and runs away
  const runU = ramp(t, T_REMOVE + 0.3, T_REMOVE + 1.5, LIN);
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <rect x={0} y={0} width={PW} height={PH} fill="#2a2216" />
        <rect x={0} y={300} width={PW} height={100} fill="#231a10" />
        <path d="M0,300 L960,300" stroke="rgba(242,184,96,.2)" strokeWidth={3} />
        {/* the window: the street at night */}
        <rect x={700} y={40} width={220} height={200} rx={6} fill="#0f1a2a" stroke="#6a4a2a" strokeWidth={8} />
        <path d="M810,40 L810,240 M700,140 L920,140" stroke="#6a4a2a" strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={724 + i * 44} cy={232} r={18} fill="#0a0f18" />)}
        {late > 0.01 && [0, 1, 2, 3].map((i) => {
          const k = pop(t, S(11) - 0.05 + i * 0.22, 0.3) * late;
          return <SBubble key={i} x={716 + (i % 2) * 96} y={196 - (i >> 1) * 70} text={i % 2 ? "عرق سگی!" : "سگی!"} k={k} fs={22} tone="brick" />;
        })}
        {/* the newspaper on the wall */}
        {paper > 0.01 && (
          <g transform={`translate(${170 - 260 * (1 - Math.min(1, paper))} 150) rotate(${-5 + 2 * Math.sin(t * 2)})`}>
            <rect x={-110} y={-110} width={220} height={210} fill="#EFE6D0" stroke="#7a6a50" strokeWidth={2} />
            <text x={0} y={-80} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={18} fill="#3a2a1a">روزنامه‌ی محل</text>
            <path d="M-96,-68 L96,-68" stroke="#3a2a1a" strokeWidth={2} />
            <text x={0} y={-26} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={40} fill="#9E2E14">عرقِ سگی!</text>
            {[-2, 18, 38, 58, 78].map((y) => <path key={y} d={`M-96,${y} L96,${y}`} stroke="#a89878" strokeWidth={5} strokeLinecap="round" />)}
            {censor > 0.01 && (
              <g transform={`scale(${censor}) rotate(-4)`}>
                <rect x={-104} y={-62} width={208} height={50} fill="#111" />
                <text x={0} y={-26} textAnchor="middle" fontFamily={TAG} fontWeight={600} fontSize={34} fill="#FF7A5A">#@!$%</text>
              </g>
            )}
          </g>
        )}
        {/* the managers */}
        {[372, 592].map((mx, i) => (
          <g key={i} transform={`translate(${mx} ${252 - jump * (i ? 0.8 : 1)}) scale(1.35) translate(-100 -112)`}>
            <Guy t={t + i * 0.7} eyes={eyes} mouth={mouth} sweat={panic * (1 - fixed) + late * 0.6} hair={panic * (1 - fixed)} collar="suit" tie />
          </g>
        ))}
        {/* the desk */}
        <rect x={110} y={400} width={760} height={150} rx={8} fill="url(#v64wood)" stroke={OL} strokeWidth={2} />
        <path d="M110,412 L870,412" stroke="rgba(255,220,170,.25)" strokeWidth={3} />
        <rect x={200} y={384} width={90} height={18} rx={3} fill="#E8DCC0" stroke="#7a6a50" strokeWidth={1} transform="rotate(-4 245 393)" />
        {/* the bottle on the desk */}
        <g transform={`translate(800 ${404 - 268 * 0.42}) scale(0.42) rotate(${panic * (1 - fixed) * 3 * Math.sin(t * 30)})`}>
          <Bottle t={t} dog={1} peel={peel} hat={chic} newL={fixed} />
        </g>
        {chic > 0.3 && [[735, 220], [865, 260], [750, 330]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} r={13 * (0.6 + 0.4 * Math.sin(t * 8 + i))} a={chic} />)}
        {fixed > 0.3 && late < 0.5 && [[745, 300], [858, 340]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} r={12 * (0.6 + 0.4 * Math.sin(t * 8 + i))} a={fixed} />)}
        {runU > 0.01 && runU < 1 && (
          <g transform={`translate(${790 - 980 * runU} ${380 - 30 * Math.abs(Math.sin(runU * 18))}) scale(-1.1 1.1)`}>
            <Dog t={t} run={1} wag={0.3} bark={Math.abs(Math.sin(t * 10)) * 0.6} />
          </g>
        )}
        {runU > 0.05 && runU < 0.6 && <SBubble x={760 - 980 * runU} y={322} text="هاپ!" k={win(t, T_REMOVE + 0.35, T_REMOVE + 1.0, 0.1, 0.2)} fs={26} />}
      </svg>
      <HudChip x={34} y={26} k={pop(t, T_CHIC, 0.35) * (1 - ramp(t, T_CURSE - 0.15, T_CURSE))}>محصولِ شیک و باکلاس</HudChip>
      <HudChip x={34} y={26} k={pop(t, T_CURSE, 0.35) * (1 - ramp(t, T_REMOVE - 0.15, T_REMOVE))} warn>اسمش شده فحش!</HudChip>
      <HudChip x={34} y={26} k={pop(t, T_REMOVE, 0.35) * (1 - ramp(t, S(11) - 0.15, S(11)))}>عکسِ سگ: حذف!</HudChip>
    </Panel>
  );
};

/** L12 end: an engraved stone «عرقِ سگی» rises on the map */
const Plaque: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, T_STAY - 0.3, T_STAY + 0.15, BACK) * win(t, T_STAY - 0.35, T_END + 0.15, 0.1, 0.3);
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 540 - 190, top: 1090 - 150 + (1 - Math.min(1, k)) * 90, width: 380, height: 260, opacity: Math.min(1, k * 1.5) }}>
      <svg width={380} height={260} viewBox="0 0 380 260">
        {DEFS}
        <path d="M20,250 L20,70 Q20,14 80,14 L300,14 Q360,14 360,70 L360,250 Z" fill="#8E8A80" stroke="#3a3630" strokeWidth={3} />
        <path d="M34,240 L34,74 Q34,28 84,28 L296,28 Q346,28 346,74 L346,240" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={2} />
        <ellipse cx={190} cy={252} rx={190} ry={10} fill="rgba(0,0,0,.4)" />
        <g transform="translate(190 92) scale(0.95)" opacity={0.85}><Dog t={0} wag={0} /></g>
        <text x={190} y={180} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={56} fill="#2a2420" stroke="rgba(255,255,255,.4)" strokeWidth={1.2}>عرقِ سگی</text>
        <text x={190} y={224} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={26} fill="#2a2420">ماندگار در تاریخ شفاهی</text>
      </svg>
    </div>
  );
};

/* ---------- VHS rewind (L1) ---------- */
const Rewind: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(1) - 0.15, S(1) + 0.85, 0.08, 0.3);
  if (a <= 0.01) return null;
  const fr = Math.floor(t * 30);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a, pointerEvents: "none" }}>
      {Array.from({ length: 7 }, (_, i) => {
        const y = rnd(fr * 7 + i) * SH, hh = 6 + rnd(fr * 3 + i) * 26;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: hh, background: `rgba(255,255,255,${0.06 + 0.1 * rnd(fr + i * 5)})`, transform: `translateX(${(rnd(fr * 11 + i) - 0.5) * 60}px)` }} />;
      })}
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0px, rgba(0,0,0,.18) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)" }} />
      <div style={{ position: "absolute", right: 60, top: 110, fontFamily: TAG, fontWeight: 600, fontSize: 52, color: "#fff", textShadow: "0 0 10px rgba(255,255,255,.7), 3px 0 0 rgba(255,60,60,.6), -3px 0 0 rgba(60,200,255,.6)" }}>◀◀ REW</div>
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
        <div style={{ height: d.fs * 1.36, position: "relative", marginTop: 4 }}>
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
          <Img src={staticFile(`v64/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1 + 0.04 * ramp(t, at, at + 4, LIN))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 190, color: "rgba(242,184,96,.55)", paddingBottom: 30 }}>؟</div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.45) 100%)" }} />
      </div>
    </div>
  );
};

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

/* ---------- end card ---------- */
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
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 88, lineHeight: 1.2, ...goldText }}>فکت‌های تاریخی<br />دوست داری؟</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 48, color: INK, marginTop: 10, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>اگرلوژی رو دنبال کن</div>
      </div>
      <div dir="rtl" style={{
        position: "absolute", left: 140, right: 140, top: 1120, height: 150, borderRadius: 75, display: "flex", alignItems: "center", gap: 24, padding: "0 26px",
        background: "rgba(20,12,6,.94)", border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 0 40px rgba(255,186,84,.35)",
        opacity: Math.min(1, k), transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.05 * tap * (1 - done))})`,
      }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, border: `3px solid ${GOLD}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <Img src={staticFile("v64/logo-mark.png")} style={{ width: 66, height: 55 }} />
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
    <Img src={staticFile("v64/logo-mark.png")} style={{ width: 90, height: 75, filter: "drop-shadow(0 0 3px rgba(0,0,0,.6))" }} />
    <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 22, letterSpacing: 1.2, color: "#fff", marginTop: 2, textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>Agarlogy</div>
  </div>
);
const KW = ["عرق", "سگی", "سمی", "۳۰", "خورشیدی", "لاله‌زار", "کله‌پاشون", "میکده", "قزوین", "معجونِ", "عجیبی", "قزوینی", "کشمش", "خالص", "۵۵", "درصد",
  "وحشی", "گلو", "می‌سوزوند", "۳", "ثانیه", "سِر", "راز", "برچسبِ", "برچسب", "قایم", "سگ", "شکاریِ", "اصیل", "چاپ", "وحشیانه", "سگیه", "لات‌خونه‌ها", "کافه‌های", "سگی‌ها",
  "داش", "شیک", "باکلاسشون", "فحشِ", "ناموسی", "هَراسان", "برداشتن", "گذشته", "لاتی", "مغز", "همیشه", "شفاهی", "ماندگار", "اگرلوژی"];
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
export const V64_LOOK: number[] = [
  0.05, 1.2, T_TOXIC + 0.4, T_BACK + 0.1, T_30 + 0.3, T_LALE + 0.3, T_DRINK + 0.25, T_KALLE + 0.4, T_MEY + 0.4, T_POTION + 0.3, T_MARKET + 0.5,
  T_RAISIN + 0.3, T_MADE + 0.6, T_55 + 0.3, T_WILD + 0.3, T_DOWN + 0.5, T_BURN + 0.3, T_3 + 0.4, T_NUMB + 0.4, T_SECRET + 0.3, T_HIDDEN + 0.3, T_MIDDLE + 0.3,
  T_DOG7 + 0.4, T_PRINT + 0.05, S(8) + 0.6, T_DOG8 + 0.6, T_CAUSE + 0.6, T_SAGIYE + 0.3, T_CAFE + 0.3, T_SPREAD + 0.6, T_DASH + 0.6, T_SAW + 0.4, T_CHIC + 0.4,
  T_CURSE + 0.3, T_PANIC + 0.3, T_REMOVE + 0.5, T_FIX + 0.4, T_PAST + 0.2, T_LATI + 0.3, T_CORNER + 0.4, T_FOREVER + 0.4, T_ORAL + 0.6, T_STAY + 0.3, T_END + 0.8, T_TAP + 0.4, TOTAL - 0.1,
];
