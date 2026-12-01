import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import BD from "./borders.json";
import MG from "./mapgeo.json";
import VO from "./vo.json";

// v66 · Agarlogy short · «کوکاکولای ۱۳۰ سال پیش» (the user's text + Gemini take, tempo 1.25).
// The v62/v64 look (satellite map + brown/gold card with archive pictures + literal comic motion) on a new Atlantic map:
// the hook (night map, a glowing 1890s soda glass, a 5¢ coin, the thirst gauge that flips to «سرخوشی», a room where the clock
// spins to dawn while a man bounces off the walls, then a freeze and a push into the glass with a leaf in it), 1886 Atlanta and
// Pemberton, the two wild extracts (kola from West Africa, the unnamed leaf from the Andes) flying into the glass, sales spreading
// over the US, the bench of addicts, the toxic secret (coca = cocaine, the 1885 coca-wine ad), the name split «کوکا|ئین»,
// the tweezers pulling the leaf out, the name that stays, the yes/no poll and the follow card. Self-contained for the GitHub render.
export const V66_FPS = 30;
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const TOTAL = VO.total + 0.4;
export const V66_FRAMES = Math.ceil(TOTAL * V66_FPS);
const SW = 1080, SH = 1920;

const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
if (typeof window !== "undefined") {
  const h = delayRender("v66 fonts");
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
const GOLD = "#F2B860", INK = "#FBEBCB", BG = "#0E0805", BRICK = "#FF9C78";
const OL = "#2a1a0e";
// background-clip:text only paints inside the element's box: the padding gives room for what sticks out of the line box
// (the top stroke of «گ», the dots of «ق», «ی» tails); the negative margin keeps the layout where it was (v64 lesson).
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
  throw new Error(`v66 Wd: "${w}" not in line ${n}`);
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
  atlanta: [-84.39, 33.75], newyork: [-74.0, 40.71], chicago: [-87.63, 41.88], miami: [-80.19, 25.76], neworleans: [-90.07, 29.95],
  washington: [-77.04, 38.9], stlouis: [-90.2, 38.63], boston: [-71.06, 42.36], charlotte: [-80.84, 35.23], nashville: [-86.78, 36.16],
  cusco: [-71.97, -13.53], lapaz: [-68.15, -16.5], bogota: [-74.07, 4.71], lima: [-77.04, -12.05], quito: [-78.47, -0.18],
  freetown: [-13.23, 8.48], conakry: [-13.68, 9.64], accra: [-0.19, 5.6], kumasi: [-1.62, 6.69], lagos: [3.38, 6.45], abidjan: [-4.0, 5.36],
  monrovia: [-10.8, 6.3], kola_c: [-5, 7.5], andes_c: [-73, -9], us_c: [-82, 35],
};
const mp = (c: string) => pl(C[c]);
const USA_PTS = (BD.pts as unknown as Record<string, LL[]>).usa;

/* ---------- word times ---------- */
const T_130 = Wd(0, "۱۳۰"), T_BUY = Wd(0, "می‌خریدی"), T_THIRST = Wd(0, "عطشت"), T_QUENCH = Wd(0, "برطرف"), T_HIGH = Wd(0, "سرخوش"), T_MORNING = Wd(0, "صبح"), T_KICK = Wd(0, "جفتک");
const T_WHY = Wd(1, "چرا"), T_SODA = Wd(1, "نوشابه"), T_COOL = Wd(1, "خنک"), T_FRESH = Wd(1, "سرحال");
const T_1886 = Wd(2, "۱۸۸۶"), T_PHARM = Wd(2, "داروسازِ"), T_AMER = Wd(2, "آمریکایی"), T_JOHN = Wd(2, "جان"), T_POTION = Wd(2, "معجونِ"), T_TIRED = Wd(2, "خستگی"), T_HEAD = Wd(2, "سردرد"), T_WASH = Wd(2, "بشوره");
const T_WILD = Wd(3, "وحشی"), T_MIX = Wd(3, "قاطی");
const T_KOLA = Wd(4, "کولا"), T_CAF = Wd(4, "کافئین"), T_LEAF = Wd(4, "برگ‌های"), T_DRUG = Wd(4, "داروی"), T_MIRACLE = Wd(4, "معجزه‌آسای"), T_JOY = Wd(4, "نشاط‌آور");
const T_BOTTLE = Wd(5, "شیشه"), T_UP = Wd(5, "رفتن"), T_ENER5 = Wd(5, "انرژی‌شون"), T_SALE = Wd(5, "فروش"), T_BOMB = Wd(5, "بمب");
const T_KID = Wd(6, "کودک"), T_PREG = Wd(6, "باردار"), T_SHOP = Wd(6, "کاسب‌های"), T_ADDICT = Wd(6, "معتادِ"), T_WITHOUT = Wd(6, "بدون"), T_STAND = Wd(6, "بلند");
const T_TOXIC = Wd(7, "سمی");
const T_PLANT = Wd(8, "گیاه"), T_EXACT = Wd(8, "دقیقاً"), T_COCA = Wd(8, "کوکا"), T_COCAINE = Wd(8, "کوکائین");
const T_COCAQ = Wd(9, "کوکا"), T_BRAND = Wd(9, "برند"), T_COCAINE9 = Wd(9, "کوکائین");
const T_BAN = Wd(10, "ممنوع"), T_FACT = Wd(10, "کارخونه"), T_PULL = Wd(10, "بکشه"), T_OUT = Wd(10, "بیرون"),T_NAME10 = Wd(10, "اسم"), T_ADDICT10 = Wd(10, "اعتیادِ"), T_FOREVER = Wd(10, "همیشه"), T_STAY = Wd(10, "موندگار");
const T_READY = Wd(11, "حاضر"), T_TRY = Wd(11, "امتحان"), T_NO = Wd(11, "نه");
const T_FOLLOW = Wd(12, "فالو");
const LAST = LINES.length - 1;
const T_END = S(LAST) - 0.05; // the follow card
const T_TAP = T_FOLLOW + 0.12;
// hook scenes: A = the glass on the counter, B = the room (from «سرخوش» to the end of L1)
const T_ROOM = T_HIGH + 0.3;

/* ---------- cards ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type Slide = { img: string; pos: string; zoom?: number; at: number };
type CardD = { from: number; to: number; pill: string; name: string; fs: number; sub: string; img: string; pos: string; zoom?: number; nameAt: number; rows: RowD[]; more?: Slide[] };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: BRICK }}>{children}</span>;
const CARDS: CardD[] = [
  {
    from: S(2), to: S(3), pill: "شروع ماجرا", name: "جان پمبرتون", fs: 92, sub: "داروسازِ آتلانتا", img: "pemberton.jpg", pos: "50% 30%", zoom: 1.05, nameAt: T_JOHN,
    more: [{ img: "drugstore.jpg", pos: "62% 50%", zoom: 1.25, at: T_POTION }],
    rows: [
      { label: "سال:", at: T_1886, val: () => <G>{FA(1886)}</G> },
      { label: "شغل:", at: T_PHARM, val: () => <G>داروساز</G> },
      { label: "هدف:", at: T_POTION, val: () => <R>معجونِ انرژی‌زا</R> },
    ],
  },
  {
    from: S(3), to: S(5), pill: "دستورِ مخفی", name: "معجونِ پمبرتون", fs: 84, sub: "دو عصاره‌ی وحشی", img: "syrup.jpg", pos: "50% 55%", zoom: 1.1, nameAt: S(3) + 0.35,
    more: [{ img: "cola-koehler.jpg", pos: "50% 40%", zoom: 1.1, at: T_KOLA }, { img: "kolanuts.jpg", pos: "50% 50%", zoom: 1.15, at: T_CAF }, { img: "coca-koehler.jpg", pos: "50% 40%", zoom: 1.1, at: T_LEAF }],
    rows: [
      { label: "اولی:", at: T_KOLA, val: () => <G>عصاره‌ی کولا</G> },
      { label: "دومی:", at: T_LEAF, val: () => <R>برگِ ؟؟؟</R> },
      { label: "لقب:", at: T_DRUG, val: () => <G>داروی معجزه!</G> },
    ],
  },
  {
    from: S(5), to: S(6), pill: "تبِ نوشابه", name: "فروشِ انفجاری", fs: 88, sub: "از آتلانتا تا کلِ آمریکا", img: "ad1900.jpg", pos: "50% 24%", zoom: 1.1, nameAt: S(5) + 0.35,
    more: [{ img: "parlor.jpg", pos: "50% 45%", zoom: 1.1, at: T_SALE }],
    rows: [
      { label: "قیمت:", at: T_BOTTLE, val: () => <G>{FA(5)} سنت</G> },
      { label: "اثر:", at: T_ENER5, val: () => <G>انرژیِ آنی</G> },
      { label: "فروش:", at: T_BOMB, val: () => <R>مثل بمب!</R> },
    ],
  },
  {
    from: S(6), to: S(7), pill: "مشتری‌ها", name: "همه معتاد!", fs: 96, sub: "بدونش بلند نمی‌شدن", img: "parlor.jpg", pos: "38% 50%", zoom: 1.3, nameAt: T_ADDICT,
    rows: [
      { label: "از:", at: T_KID, val: () => <G>کودک و زنِ باردار</G> },
      { label: "تا:", at: T_SHOP, val: () => <G>کاسب‌های خیابون</G> },
      { label: "بدونش:", at: T_WITHOUT, val: () => <R>از پا افتاده!</R> },
    ],
  },
  {
    from: S(7), to: S(9), pill: "رازِ سمی", name: "برگِ کوکا", fs: 96, sub: "همون منبعِ کوکائین", img: "coca-koehler.jpg", pos: "50% 40%", zoom: 1.1, nameAt: T_COCA,
    more: [{ img: "coca-leaves.jpg", pos: "50% 50%", zoom: 1.1, at: T_COCAINE }],
    rows: [
      { label: "منبع:", at: T_PLANT, val: () => <G>رشته‌کوهِ آند</G> },
      { label: "گیاه:", at: T_COCA, val: () => <G>برگِ کوکا</G> },
      { label: "ماده:", at: T_COCAINE, val: () => <R>کوکائین!</R> },
    ],
  },
  {
    from: S(9), to: S(10), pill: "اسمِ برند", name: "کوکا + کولا", fs: 92, sub: "اسمی که لو می‌داد", img: "syrup.jpg", pos: "50% 50%", zoom: 1.25, nameAt: T_COCAQ,
    rows: [
      { label: "کوکا:", at: T_COCAQ, val: () => <R>برگِ کوکا</R> },
      { label: "کولا:", at: T_BRAND, val: () => <G>دانه‌ی کولا</G> },
      { label: "ریشه:", at: T_COCAINE9, val: () => <R>کوکائین!</R> },
    ],
  },
  {
    from: S(10), to: S(11), pill: "بعدها", name: "حذفِ کوکائین", fs: 92, sub: "ولی اسم موند!", img: "toothache.jpg", pos: "28% 50%", zoom: 1.2, nameAt: T_BAN,
    more: [{ img: "ad1900.jpg", pos: "50% 30%", zoom: 1.1, at: T_NAME10 }],
    rows: [
      { label: "قانون:", at: T_BAN, val: () => <R>کوکائین ممنوع!</R> },
      { label: "کارخونه:", at: T_OUT, val: () => <G>کشیدش بیرون</G> },
      { label: "اسم:", at: T_FOREVER, val: () => <G>موندگار</G> },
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
const at_ = (ll: LL, t: number, s: number, e: (u: number) => number, dx = 0): Key => { const p = pl(ll); return { t, x: p.x - dx / s, y: p.y - (YS - SH / 2) / s, s, e }; };
const hold = (k: Key, t: number, z = 1.04): Key => ({ ...k, t, s: k.s * z, e: LIN });
const KEYS: Key[] = (() => {
  const P = (...cs: string[]) => cs.map(mp);
  const k: Key[] = [];
  const add = (...ks: Key[]) => k.push(...ks);
  const us0 = at_(C.us_c, 0, 0.7, LIN);
  add(us0, hold(us0, S(2) - 0.15, 1.1));
  const atl = at_(C.atlanta, S(2) + 0.5, 1.9, WHIP);
  add(atl, hold(atl, S(3) - 0.15, 1.08));
  const tri = frame(P("atlanta", "kola_c", "andes_c"), S(3) + 0.35, IO, 1);
  add(tri, hold(tri, T_KOLA - 0.45, 1.02));
  const af = frame(P("freetown", "lagos"), T_KOLA - 0.1, WHIP, 1.0);
  add(af, hold(af, T_LEAF - 0.4, 1.06));
  const an = frame(P("cusco", "lapaz", "bogota"), T_LEAF - 0.05, WHIP, 0.9);
  add(an, hold(an, T_DRUG - 0.3, 1.06));
  const tri2 = { ...tri, t: T_DRUG + 0.15, e: IO };
  add(tri2, hold(tri2, S(5) - 0.15, 1.02));
  const us = at_(C.us_c, S(5) + 0.35, 0.62, IO);
  add(us, hold(us, S(7) - 0.1, 1.08));
  const an7 = frame(P("cusco", "lapaz"), S(7) + 0.35, WHIP, 1.2);
  add(an7, hold(an7, S(9) - 0.15, 1.1));
  const at9 = at_(C.atlanta, S(9) + 0.3, 1.5, IO, -230);
  add(at9, hold(at9, T_FOREVER - 0.3, 1.08));
  const wide: Key = { t: T_FOREVER + 0.45, x: MAP_W / 2, y: MAP_H * 0.42, s: SFLOOR, e: IO };
  add(wide, hold(wide, TOTAL, 1.02));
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
  const x = MAP_W * s <= SW ? MAP_W / 2 : cl(k.x, hw, MAP_W - hw);
  const full = MAP_H * s;
  if (full >= SH) {
    const hh = SH / 2 / s, slack = TOP_SLACK / s;
    return { cam: { s, x, y: cl(k.y, Math.min(hh - slack, MAP_H - hh), MAP_H - hh) }, h: SH, top: 0 };
  }
  const top = cl(SH / 2 - k.y * s, 1240 - full, 640);
  return { cam: { s, x, y: MAP_H / 2 }, h: full, top };
};

/* dark covers over the map: the hook room, the bench, the name split, the poll */
const PANELS = [
  { a: T_ROOM, b: S(2) - 0.05 },
  { a: S(6) - 0.15, b: S(7) - 0.05 },
  { a: S(9) - 0.15, b: S(10) - 0.05 },
  { a: S(11) - 0.15, b: T_END + 0.3 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- component ---------- */
export const V66: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V66_FPS;
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / V66_FPS).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 6 * wob(t * 0.15, 1), y: 6 * wob(t * 0.15, 4) };
  const atP = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: top + h / 2 + (p.y - cam.y) * cam.s + dr.y });
  const at = (c: string): Pt => atP(mp(c));
  const atLL = (ll: LL): Pt => atP(pl(ll));
  const pa = panelA(t);
  const dim = 1 - 0.9 * pa;
  const night = 1 - ramp(t, S(2) - 0.3, S(2) + 0.6);
  const sep = 0.55 * win(t, S(2) - 0.1, S(3) + 0.3, 0.5, 0.6);

  type Ch = { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" };
  const chips: Ch[] = [];
  const dots: { p: Pt; k: number; pulse: number; tone?: "brick" }[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tone?: "brick") => {
    if (t < a0 - 0.15 || t > a1 + 0.05) return;
    chips.push({ key, p, text, an, k: ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)), big, tone });
  };
  const dot = (c: string, a0: number, a1: number, tone?: "brick") => { const k = win(t, a0, a1, 0.3, 0.3); if (k > 0.01) dots.push({ p: at(c), k, pulse: ((t - a0) % 1.5) / 0.9, tone }); };

  /* country glows */
  const sw = 2.6 / cam.s;
  const kolaA = Math.max(0.45 * win(t, S(3) - 0.1, T_KOLA, 0.3, 0.2), win(t, T_KOLA - 0.2, S(5) - 0.1, 0.3, 0.4));
  const andesA = Math.max(0.45 * win(t, S(3) - 0.1, T_LEAF, 0.3, 0.2), win(t, T_LEAF - 0.2, S(5) - 0.1, 0.3, 0.4));
  const andesR = win(t, S(7) + 0.2, S(9) + 0.1, 0.35, 0.4);
  const usA = Math.max(win(t, T_SALE - 0.2, S(6) - 0.1, 0.4, 0.4), ramp(t, T_ADDICT10 - 0.2, T_ADDICT10 + 0.4));

  /* chips + dots */
  dot("atlanta", S(2) + 0.4, S(3) + 0.1);
  chip("atl", at("atlanta"), "آتلانتا", "u", T_PHARM - 0.2, T_AMER - 0.05, 0);
  chip("atl2", at("atlanta"), "آتلانتا، آمریکا", "u", T_AMER, T_POTION - 0.1, 1);
  chip("lab", at("atlanta"), "آزمایشگاهِ پمبرتون", "d", T_POTION + 0.1, S(3) - 0.1, 0);
  chip("q1", at("kola_c"), "؟", "u", S(3) + 0.3, T_KOLA - 0.3, 1);
  chip("q2", at("andes_c"), "؟", "u", S(3) + 0.4, T_KOLA - 0.3, 1);
  chip("kola", at("kumasi"), "درختِ کولا", "u", T_KOLA - 0.05, T_LEAF - 0.35, 1);
  chip("waf", at("freetown"), "غربِ آفریقا", "d", T_KOLA + 0.1, T_LEAF - 0.35, 0);
  chip("caf", at("accra"), "پر از کافئین", "d", T_CAF, T_LEAF - 0.35, 0, "brick");
  chip("leaf", at("cusco"), "برگ‌های ؟؟؟", "u", T_LEAF, T_DRUG - 0.2, 1, "brick");
  chip("sam", at("lima"), "رشته‌کوهِ آند", "l", T_LEAF + 0.2, T_DRUG - 0.2, 0);
  dot("atlanta", S(5) + 0.4, S(6));
  chip("all", at("atlanta"), `${FA(1895)}: تو همه‌ی ایالت‌ها`, "u", T_BOMB + 0.15, S(6) - 0.1, 1);
  dot("cusco", S(7) + 0.5, S(9), "brick");
  chip("coca", at("cusco"), "برگِ کوکا", "r", T_COCA, S(9) - 0.1, 1, "brick");
  chip("andes8", at("lapaz"), "آند", "d", S(7) + 0.6, T_COCA - 0.1, 0);
  chip("atl10", at("atlanta"), "کارخونه · آتلانتا", "d", T_FACT, T_FOREVER - 0.3, 0);

  const mapTop = top + h / 2 - cam.y * cam.s;
  const edge = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - Math.max(560, top, mapTop)) / 120) * cl((Math.min(1460, top + h) - p.y) / 120);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * edge(body(c)) * dim })).filter((c) => c.k > 0.01);

  const atl = at("atlanta");
  /* L4: kola nuts on West Africa, leaves on the Andes; both fly into the glass in Atlanta */
  const KOLA_AT: [string, number, number][] = [["freetown", 0, 0], ["conakry", 10, -20], ["monrovia", 0, 0], ["abidjan", 0, 0], ["kumasi", 0, 0], ["accra", 0, 0], ["lagos", 0, 0], ["kumasi", -60, 26], ["abidjan", -40, -30], ["lagos", -50, -24]];
  const LEAF_AT: [string, number, number][] = [["bogota", 0, 0], ["quito", 0, 0], ["lima", 0, 0], ["cusco", 0, 0], ["lapaz", 0, 0], ["cusco", -40, -46], ["quito", 30, -40], ["lapaz", -50, 30], ["lima", 30, 40], ["bogota", -30, 46]];
  const glassK = pop(t, T_DRUG, 0.45) * win(t, T_DRUG - 0.1, S(5) + 0.1, 0.1, 0.35);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur} sep={sep} night={night}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {usA > 0.01 && <path d={(BD.countries as Record<string, string>).usa} fill={`rgba(255,196,84,${0.13 * usA})`} stroke="#FFE2A6" strokeOpacity={usA} strokeWidth={sw * 1.1} strokeLinejoin="round" />}
          {kolaA > 0.01 && <path d={(BD.countries as Record<string, string>).kola} fill={`rgba(255,196,84,${0.15 * kolaA})`} stroke="#FFE2A6" strokeOpacity={kolaA} strokeWidth={sw * 1.2} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${sw * 4}px rgba(255,196,84,${0.6 * kolaA}))` }} />}
          {andesA > 0.01 && andesR < 0.99 && <path d={(BD.countries as Record<string, string>).andes} fill={`rgba(255,196,84,${0.15 * andesA})`} stroke="#FFE2A6" strokeOpacity={andesA * (1 - andesR)} strokeWidth={sw * 1.2} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${sw * 4}px rgba(255,196,84,${0.6 * andesA}))` }} />}
          {andesR > 0.01 && <path d={(BD.countries as Record<string, string>).andes} fill={`rgba(220,60,40,${0.2 * andesR})`} stroke="#FF9C78" strokeOpacity={andesR} strokeWidth={sw * 1.3} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${sw * 5}px rgba(255,90,60,${0.7 * andesR}))` }} />}
        </svg>
      </MapLayer>
      {night > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(8,14,40,${0.42 * night})` }} />}
      {mapTop > 1 && <div style={{ position: "absolute", left: 0, right: 0, top: mapTop - 2, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      {top + h < SH - 1 && <div style={{ position: "absolute", left: 0, right: 0, top: top + h, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.66) 0%, rgba(14,8,5,.32) 55%, rgba(14,8,5,0) 100%)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          {/* L2: Pemberton's flask bubbling in Atlanta */}
          {(() => {
            const k = pop(t, T_POTION, 0.4) * win(t, T_POTION - 0.1, S(3) + 0.1, 0.1, 0.35);
            if (k <= 0.01) return null;
            return (
              <g transform={`translate(${atl.x} ${atl.y - 64}) rotate(${5 * Math.sin(t * 5)}) scale(${2.3 * k})`}>
                {[0, 1, 2, 3].map((i) => { const u = (t * 1.3 + i / 4) % 1; return <circle key={i} cx={6 * Math.sin(t * 3 + i * 2)} cy={-44 - u * 60} r={4 + u * 7} fill={i % 2 ? "rgba(200,140,80,.85)" : "rgba(255,226,170,.85)"} opacity={1 - u} />; })}
                <use href="#v66flask" x={-34} y={-44} width={68} height={80} />
              </g>
            );
          })()}
          {/* L4: kola nuts pop over the kola belt */}
          {t > T_KOLA - 0.2 && t < S(5) && KOLA_AT.map(([c, dx, dy], i) => {
            const k = pop(t, T_KOLA - 0.05 + i * 0.06, 0.35) * win(t, T_KOLA - 0.2, T_DRUG + 0.4 + i * 0.12, 0.1, 0.25);
            if (k <= 0.01) return null;
            const p = at(c);
            return <use key={i} href="#v66kola" x={p.x + dx - 34 * k} y={p.y + dy - 28 * k + 4 * Math.sin(t * 3 + i)} width={68 * k} height={55 * k} />;
          })}
          {/* L4/L8: leaves on the Andes (gold «؟؟؟» in L4, toxic red in L8) */}
          {t > T_LEAF - 0.2 && t < S(9) && LEAF_AT.map(([c, dx, dy], i) => {
            const k4 = pop(t, T_LEAF - 0.05 + i * 0.06, 0.35) * win(t, T_LEAF - 0.2, T_DRUG + 0.4 + i * 0.12, 0.1, 0.25);
            const k8 = pop(t, T_PLANT + i * 0.05, 0.35) * win(t, T_PLANT - 0.1, S(9) - 0.05, 0.1, 0.3);
            const k = Math.max(k4, k8);
            if (k <= 0.01) return null;
            const p = at(c), big = k8 > k4 ? 2.0 : 1.6;
            return (
              <g key={i}>
                {k8 > 0.01 && <circle cx={p.x + dx} cy={p.y + dy} r={60 * k8} fill="url(#v66toxic)" />}
                <g transform={`translate(${p.x + dx} ${p.y + dy}) rotate(${-25 + 50 * rnd(i) + 8 * Math.sin(t * 2 + i)}) scale(${k * big})`}>
                  <use href="#v66leafS" x={-16} y={-24} width={32} height={48} />
                </g>
              </g>
            );
          })}
          {/* L4: the glass in Atlanta that both extracts fly into */}
          {glassK > 0.01 && (
            <g transform={`translate(${atl.x + 50} ${atl.y + 60}) scale(${0.5 * glassK})`}>
              <ColaGlass t={t} id="atl" level={0.2 + 0.6 * ramp(t, T_DRUG + 0.4, T_JOY + 0.3)} glow={0.6 + 0.4 * win(t, T_JOY - 0.1, S(5), 0.2, 0.3)} />
            </g>
          )}
          {t > T_DRUG + 0.2 && t < S(5) + 0.1 && [0, 1, 2, 3, 4].map((i) => {
            const a0 = T_DRUG + 0.35 + i * 0.16;
            const uK = ramp(t, a0, a0 + 1.05, IO), uL = ramp(t, a0 + 0.08, a0 + 1.13, IO);
            // both arcs bow down/east so they stay under the top card
            const dst = { x: atl.x + 50, y: atl.y + 20 };
            const ak = at("accra"), al = at("cusco");
            const out: React.ReactNode[] = [];
            if (uK > 0 && uK < 1) { const p = quad(ak, { x: (ak.x + dst.x) / 2, y: Math.max(ak.y, dst.y) + 160 }, dst, uK); out.push(<use key={`k${i}`} href="#v66kola" x={p.x - 24} y={p.y - 20} width={48} height={39} opacity={Math.min(1, (1 - uK) * 6)} />); }
            if (uL > 0 && uL < 1) { const p = quad(al, { x: Math.max(al.x, dst.x) + 200, y: (al.y + dst.y) / 2 }, dst, uL); out.push(<g key={`l${i}`} transform={`translate(${p.x} ${p.y}) rotate(${uL * 360}) scale(1.4)`} opacity={Math.min(1, (1 - uL) * 6)}><use href="#v66leafS" x={-12} y={-18} width={24} height={36} /></g>); }
            return out;
          })}
          {/* L5: sales spread from Atlanta over the US, then the shock ring on «بمب» */}
          {t > T_SALE - 0.2 && t < S(6) + 0.1 && USA_PTS.map((ll, i) => {
            const p = atLL(ll), d = Math.hypot(p.x - atl.x, p.y - atl.y);
            const a0 = T_SALE - 0.1 + d / 1100;
            const k = pop(t, a0, 0.3) * win(t, a0 - 0.05, S(6) + 0.05, 0.05, 0.3);
            if (k <= 0.01) return null;
            const boom = win(t, T_BOMB + d / 1600, T_BOMB + d / 1600 + 0.5, 0.08, 0.35);
            return <circle key={i} cx={p.x} cy={p.y} r={(5 + 4 * boom) * Math.min(1.2, k)} fill="#FFE9B8" opacity={Math.min(1, k)} style={{ filter: `drop-shadow(0 0 ${5 + 8 * boom}px rgba(255,200,110,.95))` }} />;
          })}
          {t > T_BOMB - 0.1 && t < T_BOMB + 1.2 && [0, 1].map((i) => {
            const u = ramp(t, T_BOMB + i * 0.18, T_BOMB + i * 0.18 + 0.95, OUT);
            if (u <= 0 || u >= 1) return null;
            return <circle key={i} cx={atl.x} cy={atl.y} r={30 + 900 * u} fill="none" stroke="#FFE2A6" strokeWidth={10 * (1 - u)} opacity={(1 - u) * 0.8} />;
          })}
          {/* L10: the factory in Atlanta; then the people hooked on the name light up again */}
          {(() => {
            const k = pop(t, T_FACT - 0.1, 0.4) * win(t, T_FACT - 0.2, T_FOREVER, 0.1, 0.4);
            if (k <= 0.01) return null;
            return (
              <g>
                {[0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1; return <circle key={i} cx={atl.x + 34 + 10 * Math.sin(t + i)} cy={atl.y - 190 - u * 70} r={10 + u * 20} fill="rgba(230,220,205,.5)" opacity={(1 - u) * Math.min(1, k)} />; })}
                <use href="#v66factory" x={atl.x - 80 * k} y={atl.y - 170 * k - 12} width={160 * k} height={145 * k} />
              </g>
            );
          })()}
          {t > T_ADDICT10 - 0.2 && USA_PTS.map((ll, i) => {
            const p = atLL(ll), d = Math.hypot(p.x - atl.x, p.y - atl.y);
            const k = pop(t, T_ADDICT10 - 0.1 + d / 1300, 0.3);
            if (k <= 0.01) return null;
            return <circle key={i} cx={p.x} cy={p.y} r={Math.max(2.4, Math.min(6, 6 * cam.s / 0.6)) * Math.min(1.2, k)} fill="#FFE9B8" opacity={Math.min(1, k) * (1 - ramp(t, T_END - 0.2, T_END + 0.3))} style={{ filter: "drop-shadow(0 0 6px rgba(255,200,110,.95))" }} />;
          })}
          {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {dots.map((d, i) => <Dot key={i} {...d} />)}
        </g>
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      {/* L2: the year rolls back to 1886, Atlanta 1882 (archive), the tired man whose headache is washed away */}
      {(() => {
        const a = win(t, S(2) - 0.1, T_PHARM - 0.05, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={540} y={990} size={340} k={pop(t, S(2) - 0.05, 0.45) * a} t={t} label={t > T_1886 + 0.3 ? `سالِ ${FA(1886)}` : "عقب‌برگرد…"}><YearDial t={t} /></Medal>;
      })()}
      <Print src="peachtree.jpg" pos="50% 50%" x={250} y={1040} w={360} h={250} rot={-4} k={pop(t, T_AMER, 0.4) * win(t, T_AMER - 0.1, T_TIRED - 0.2, 0.1, 0.3) * dim} caption={`آتلانتا، ${FA(1882)}`} t={t} />
      {(() => {
        const a = win(t, T_TIRED - 0.35, S(3) - 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        const wash = ramp(t, T_WASH - 0.1, T_WASH + 0.4, IO);
        return <Medal x={290} y={1010} size={300} k={pop(t, T_TIRED - 0.3, 0.4) * a} t={t} label={wash > 0.5 ? "شسته شد!" : t > T_HEAD - 0.05 ? "سردرد" : "خستگی"} warn={wash < 0.5}><TiredGuy t={t} wash={wash} /></Medal>;
      })()}
      {/* L3: two wild extracts go into Pemberton's pot */}
      {(() => {
        const a = win(t, S(3) - 0.1, S(4) + 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={540} y={995} size={350} k={pop(t, S(3) - 0.05, 0.45) * a} t={t} label={t > T_MIX - 0.1 ? "قاطی شد!" : "دو تا عصاره‌ی وحشی"} warn={t > T_WILD - 0.1 && t < T_MIX - 0.1}><MixPot t={t} /></Medal>;
      })()}
      <Stamp x={660} y={1225} text="داروی معجزه‌آسا!" tone="gold" fs={62} rot={-4} k={pop(t, T_MIRACLE - 0.05, 0.3) * win(t, T_MIRACLE - 0.1, S(5) - 0.1, 0.1, 0.25)} />
      {/* L5: the first glass, the energy, the sales chart */}
      {(() => {
        const a = win(t, S(5) - 0.1, T_SALE + 0.1, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={790} y={1000} size={330} k={pop(t, S(5) - 0.05, 0.45) * a} t={t} label={t > T_ENER5 - 0.1 ? "انرژی: ۲۰۰٪!" : "اولین شیشه"} warn={t > T_ENER5 - 0.1}><Drinker t={t} /></Medal>;
      })()}
      <SalesChart t={t} k={win(t, T_SALE - 0.15, S(6) - 0.1, 0.3, 0.3) * dim} />
      {/* L7–L8: the secret, the leaf, the 1885 coca wine */}
      <Glitch t={t} a={win(t, S(7) - 0.1, S(7) + 0.9, 0.06, 0.35)} />
      <Stamp x={540} y={960} text="رازِ سمی!" fs={96} rot={-6} k={pop(t, T_TOXIC - 0.05, 0.3) * win(t, T_TOXIC - 0.1, T_PLANT + 0.2, 0.1, 0.25)} />
      <Print src="frenchwine.jpg" pos="50% 18%" x={205} y={1040} w={270} h={350} rot={-4} k={pop(t, T_EXACT, 0.45) * win(t, T_EXACT - 0.1, S(9) - 0.1, 0.1, 0.3) * dim} caption={`شرابِ کوکای پمبرتون، ${FA(1885)}`} t={t} />
      <Stamp x={700} y={1215} text="یعنی کوکائین!" fs={70} rot={-5} k={pop(t, T_COCAINE - 0.05, 0.3) * win(t, T_COCAINE - 0.1, S(9) - 0.1, 0.1, 0.25)} />
      {/* L10: «ممنوع!» and the tweezers pulling the leaf out of the glass */}
      {(() => {
        const a = win(t, S(10) - 0.1, T_ADDICT10 + 0.1, 0.3, 0.35);
        if (a <= 0.01) return null;
        return <Medal x={790} y={1000} size={340} k={pop(t, S(10) - 0.05, 0.45) * a} t={t} label={t > T_OUT - 0.05 ? `حدودِ ${FA(1903)}: کوکائین بیرون!` : t > T_BAN - 0.1 ? "کوکائین: ممنوع!" : "کوکاکولای اصل"} warn={t > T_BAN - 0.1 && t < T_OUT - 0.05}><Tweezers t={t} /></Medal>;
      })()}
      <Stamp x={790} y={830} text="ممنوع!" fs={80} rot={-8} k={pop(t, T_BAN - 0.05, 0.3) * win(t, T_BAN - 0.1, T_PULL - 0.1, 0.1, 0.25)} />
      <Plaque t={t} />
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <HookGlass t={t} />
      <RoomPanel t={t} />
      <BenchPanel t={t} />
      <NamePanel t={t} />
      <PollPanel t={t} />
      <Rewind t={t} />
      <HookTitle t={t} />
      <PollTitle t={t} />
      {CARDS.map((d) => <Card key={d.from} d={d} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v66/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};

/* ---------- map layer + marks ---------- */
const MapLayer: React.FC<{ cam: MCam; h: number; top: number; blur: number; sep: number; night: number; children?: React.ReactNode }> = ({ cam, h, top, blur, sep, night, children }) => {
  const fl = [
    blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : "",
    sep > 0.01 ? `sepia(${sep.toFixed(2)}) contrast(${(1 + 0.08 * sep).toFixed(2)})` : "",
    night > 0.01 ? `brightness(${(1 - 0.45 * night).toFixed(2)}) saturate(${(1 - 0.35 * night).toFixed(2)})` : "",
  ].filter(Boolean).join(" ");
  return (
    <div style={{ position: "absolute", left: 0, top, width: SW, height: h, overflow: "hidden", background: BG }}>
      <div style={{
        position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: "0 0",
        transform: `translate(${SW / 2 - cam.x * cam.s}px, ${h / 2 - cam.y * cam.s}px) scale(${cam.s})`,
        filter: fl || undefined,
      }}>
        <Img src={staticFile("v66/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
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
const quad = (a: Pt, c: Pt, b: Pt, v: number): Pt => ({ x: (1 - v) ** 2 * a.x + 2 * (1 - v) * v * c.x + v * v * b.x, y: (1 - v) ** 2 * a.y + 2 * (1 - v) * v * c.y + v * v * b.y });
const Chip: React.FC<{ x: number; y: number; text: string; an: An | "c"; k: number; big: number; t: number; tone?: "brick" }> =({ x, y, text, an, k, big, t, tone }) => {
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
/** a framed archive picture pinned over the map */
const Print: React.FC<{ src: string; pos?: string; x: number; y: number; w: number; h: number; rot: number; k: number; caption: string; t: number; zoom?: number }> = ({ src, pos = "50% 50%", x, y, w, h, rot, k, caption, t, zoom = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h + 46, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - Math.min(1, k)) * 60}px) rotate(${rot + 1.2 * Math.sin(t * 1.3)}deg) scale(${0.75 + 0.25 * k})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h + 46, borderRadius: 10, background: "linear-gradient(180deg,#2a1a0c,#160d06)", boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 40px rgba(0,0,0,.65)" }} />
      <div style={{ position: "absolute", left: 10, top: 10, width: w - 20, height: h - 14, overflow: "hidden", borderRadius: 4 }}>
        <Img src={staticFile(`v66/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1.04 + 0.05 * Math.min(1, k))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: -20, right: -20, top: h + 2, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 26, color: INK, whiteSpace: "nowrap" }}>{caption}</div>
    </div>
  );
};

/* ---------- symbols ---------- */
const LEAF_D = "M0,-28 C12,-21 15,6 0,28 C-15,6 -12,-21 0,-28 Z";
const DEFS = (
  <defs>
    <linearGradient id="v66g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <linearGradient id="v66copper" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6E3214" /><stop offset=".42" stopColor="#E09A5A" /><stop offset=".6" stopColor="#C8743A" /><stop offset="1" stopColor="#6A2E12" />
    </linearGradient>
    <linearGradient id="v66cola" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#2A0E05" /><stop offset=".35" stopColor="#6A2C0E" /><stop offset=".55" stopColor="#8E4216" /><stop offset="1" stopColor="#2A0E05" />
    </linearGradient>
    <linearGradient id="v66coin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFF0C0" /><stop offset=".45" stopColor="#E8B45C" /><stop offset="1" stopColor="#9A6224" />
    </linearGradient>
    <radialGradient id="v66toxic">
      <stop offset="0" stopColor="rgba(255,90,60,.55)" /><stop offset=".6" stopColor="rgba(220,60,40,.2)" /><stop offset="1" stopColor="rgba(220,60,40,0)" />
    </radialGradient>
    <radialGradient id="v66spot">
      <stop offset="0" stopColor="rgba(255,214,150,.34)" /><stop offset=".6" stopColor="rgba(255,190,110,.11)" /><stop offset="1" stopColor="rgba(255,190,110,0)" />
    </radialGradient>
    <symbol id="v66leafS" viewBox="-20 -30 40 60">
      <path d={LEAF_D} fill="#4F8F3A" stroke="#1E3A14" strokeWidth={1.6} />
      <path d="M0,-26 L0,26" stroke="#BEE39A" strokeWidth={1.4} />
      <path d="M-5,-14 C-7,0 -6,12 -3,20 M5,-14 C7,0 6,12 3,20" stroke="rgba(190,227,154,.55)" strokeWidth={1} fill="none" />
    </symbol>
    <symbol id="v66kola" viewBox="-20 -16 40 32">
      <path d="M0,-13 C-10,-15 -18,-6 -17,3 C-16,12 -6,15 0,11 C6,15 16,12 17,3 C18,-6 10,-15 0,-13 Z" fill="#C0704A" stroke="#4a1e0e" strokeWidth={1.6} />
      <path d="M0,-12 Q-3,0 0,11" stroke="#4a1e0e" strokeWidth={1.5} fill="none" />
      <path d="M-11,-6 Q-13,0 -10,5" stroke="rgba(255,220,190,.55)" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </symbol>
    <symbol id="v66flask" viewBox="-34 -44 68 80">
      <path d="M-8,-40 L8,-40 L8,-14 Q30,0 28,18 Q26,34 0,34 Q-26,34 -28,18 Q-30,0 -8,-14 Z" fill="rgba(220,240,230,.25)" stroke="#E8F4EE" strokeWidth={2.2} />
      <path d="M-24,8 Q0,2 24,8 Q26,30 0,31 Q-26,30 -24,8 Z" fill="#7A3A14" opacity={0.95} />
      <path d="M-24,8 Q0,2 24,8" fill="none" stroke="#E0A060" strokeWidth={2} />
      <rect x={-11} y={-44} width={22} height={6} rx={2} fill="url(#v66copper)" stroke={OL} strokeWidth={1} />
      <circle cx={-8} cy={20} r={3} fill="#F4C890" /><circle cx={9} cy={16} r={2.2} fill="#F4C890" />
    </symbol>
    <symbol id="v66factory" viewBox="-44 -46 88 80">
      <rect x={18} y={-44} width={12} height={40} fill="#7A3C22" stroke={OL} strokeWidth={1.6} />
      <rect x={16} y={-46} width={16} height={5} fill="#5A2A16" stroke={OL} strokeWidth={1.2} />
      <path d="M-40,32 L-40,-8 L-26,-20 L-26,-8 L-12,-20 L-12,-8 L2,-20 L2,-8 L40,-8 L40,32 Z" fill="#B8865A" stroke={OL} strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M-40,-8 L-26,-20 L-26,-8 L-12,-20 L-12,-8 L2,-20 L2,-8" fill="none" stroke="#6A4424" strokeWidth={1.4} />
      {[-30, -14, 2, 18].map((x) => <rect key={x} x={x} y={2} width={10} height={9} fill="#FFD98A" stroke={OL} strokeWidth={1} />)}
      <rect x={-34} y={16} width={70} height={14} rx={3} fill="url(#v66g)" stroke="#6b3d10" strokeWidth={1.2} />
      <text x={1} y={27.5} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={11} fill="#2a1a08">کارخونه</text>
    </symbol>
  </defs>
);

/* ---------- drawings ---------- */
/** the 1890s soda-fountain glass (bell bowl on a short stem), ~160×270 around (0,0); cola level 0..1, a leaf inside */
const BOWL = "M-78,-140 C-74,-60 -42,38 -24,70 L24,70 C42,38 74,-60 78,-140 Z";
const bowlHalf = (y: number) => 24 + 54 * Math.pow(cl((70 - y) / 210), 0.75);
const ColaGlass: React.FC<{ t: number; id: string; level?: number; leaf?: number; fizz?: number; glow?: number }> = ({ t, id, level = 0.82, leaf = 0, fizz = 1, glow = 0 }) => {
  const top = 70 - 206 * cl(level);
  const hw = bowlHalf(top);
  return (
    <g>
      <defs><clipPath id={`v66gc-${id}`}><path d={BOWL} /></clipPath></defs>
      {glow > 0.01 && <ellipse cx={0} cy={-20} rx={170} ry={190} fill="url(#v66spot)" opacity={glow} />}
      <path d={BOWL} fill="rgba(230,240,235,.10)" />
      {level > 0.01 && (
        <g clipPath={`url(#v66gc-${id})`}>
          <rect x={-90} y={top} width={180} height={80 + 70 - top} fill="url(#v66cola)" />
          {leaf > 0.01 && (
            <g opacity={leaf} transform={`translate(${8 * Math.sin(t * 1.3)} ${top + (70 - top) * 0.52}) rotate(${-18 + 22 * Math.sin(t * 0.9)}) scale(1.7)`}>
              <path d={LEAF_D} fill="#5FA444" stroke="#1E3A14" strokeWidth={1.4} />
              <path d="M0,-26 L0,26" stroke="#CFF0A8" strokeWidth={1.3} />
            </g>
          )}
          {Array.from({ length: 12 }, (_, i) => {
            const u = (t * (0.45 + 0.35 * fizz) + i * 0.137) % 1;
            const y = 66 - u * (66 - top);
            const x = (rnd(i) - 0.5) * 1.6 * bowlHalf(y);
            return <circle key={i} cx={x} cy={y} r={1.6 + 2.6 * rnd(i + 9)} fill="rgba(255,226,180,.6)" opacity={Math.min(1, fizz + 0.3) * (u < 0.94 ? 1 : 0)} />;
          })}
          <ellipse cx={0} cy={top} rx={hw} ry={7} fill="#C98A52" />
          <ellipse cx={0} cy={top - 1} rx={hw * 0.88} ry={4.5} fill="#EEC08A" opacity={0.85} />
        </g>
      )}
      <path d={BOWL} fill="none" stroke="rgba(245,250,248,.92)" strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M-62,-124 C-58,-60 -36,20 -22,52" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={0} cy={-140} rx={78} ry={9} fill="none" stroke="rgba(245,250,248,.92)" strokeWidth={3} />
      <path d="M-14,70 L-8,116 L8,116 L14,70 Z" fill="rgba(230,240,235,.35)" stroke="rgba(245,250,248,.85)" strokeWidth={2.5} />
      <ellipse cx={0} cy={122} rx={58} ry={11} fill="rgba(230,240,235,.3)" stroke="rgba(245,250,248,.85)" strokeWidth={2.5} />
    </g>
  );
};
/** the user's bottle (public/v66/bottle.png, 430×1524, transparent): centre x, bottom y, height h; a coca leaf can float in
 *  the lower body (below the label), small bubbles rise inside, a warm glow behind */
const BOT_AR = 430 / 1524;
const BottleImg: React.FC<{ x: number; y: number; h: number; t: number; rot?: number; leaf?: number; fizz?: number; glow?: number }> = ({ x, y, h, t, rot = 0, leaf = 0, fizz = 0, glow = 0 }) => {
  const w = h * BOT_AR;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, transform: `rotate(${rot}deg)`, transformOrigin: "50% 100%" }}>
      {glow > 0.01 && <div style={{ position: "absolute", left: -w * 1.3, right: -w * 1.3, top: -h * 0.12, bottom: -h * 0.04, background: "radial-gradient(ellipse at 50% 55%, rgba(255,196,120,.38) 0%, rgba(255,150,80,.13) 38%, rgba(0,0,0,0) 68%)", opacity: glow }} />}
      <Img src={staticFile("v66/bottle.png")} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, filter: "drop-shadow(0 10px 18px rgba(0,0,0,.55))" }} />
      {(leaf > 0.01 || fizz > 0.01) && (
        <svg width={w} height={h} viewBox="0 0 430 1524" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {leaf > 0.01 && (
            <g opacity={leaf} transform={`translate(${215 + 18 * Math.sin(t * 1.2)} ${1170 + 30 * Math.sin(t * 0.8)}) rotate(${-16 + 20 * Math.sin(t * 0.9)}) scale(7)`}>
              <path d={LEAF_D} fill="#5FA444" stroke="#1E3A14" strokeWidth={1.2} opacity={0.92} />
              <path d="M0,-26 L0,26" stroke="#CFF0A8" strokeWidth={1.2} opacity={0.9} />
              <path d={LEAF_D} fill="rgba(60,20,6,.28)" />
            </g>
          )}
          {fizz > 0.01 && Array.from({ length: 16 }, (_, i) => {
            const u = (t * (0.35 + 0.3 * fizz) + i * 0.113) % 1;
            const yy = 1460 - u * 1120, xx = 215 + (rnd(i + 3) - 0.5) * (yy < 600 ? 150 : 300);
            return <circle key={i} cx={xx} cy={yy} r={5 + 7 * rnd(i + 7)} fill="rgba(255,228,190,.7)" opacity={Math.min(1, fizz) * (u < 0.92 ? 0.85 : 0)} />;
          })}
        </svg>
      )}
    </div>
  );
};
const Sparkle: React.FC<{ x: number; y: number; r: number; a: number }> =({ x, y, r, a }) =>
  a <= 0.01 ? null : <path d={`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`} fill="#FFF3C8" opacity={a} />;

type Eyes = "dot" | "shock" | "dizzy" | "happy" | "squint" | "tired" | "wide";
type Mouth = "line" | "o" | "smile" | "grin" | "sad" | "open";
/** a cartoon head (200×200 space, centre (100,112)): man (handlebar mustache), woman (bun), kid (freckles) */
const Face: React.FC<{ t: number; kind?: "man" | "woman" | "kid"; eyes?: Eyes; mouth?: Mouth; hat?: "bowler" | "cap" | "none"; hair?: number; red?: number; look?: number }> =
  ({ t, kind = "man", eyes = "dot", mouth = "line", hat = "none", hair = 0, red = 0, look = 0 }) => {
  const skin = mix(kind === "woman" ? [240, 196, 158] : [232, 185, 138], [236, 96, 70], red);
  const hc = kind === "woman" ? "#5A2E18" : kind === "kid" ? "#8A5226" : "#2E1E14";
  const ex = 6 * look;
  const eye = (cx: number) => {
    if (eyes === "shock") return <g key={cx}><circle cx={cx} cy={104} r={11} fill="#FFF8EE" stroke={OL} strokeWidth={1.6} /><circle cx={cx + ex * 0.6} cy={104} r={3.4} fill="#1a0f06" /></g>;
    if (eyes === "wide") return <g key={cx}><circle cx={cx} cy={104} r={12} fill="#FFF8EE" stroke={OL} strokeWidth={1.6} /><circle cx={cx + ex * 0.6} cy={104} r={7.2} fill="#1a0f06" /><circle cx={cx + 2.5} cy={101} r={2} fill="#fff" /></g>;
    if (eyes === "dizzy") return <path key={cx} d={`M${cx},104 m-1,0 a1,1 0 1,1 2,0 a3,3 0 1,1 -6,0 a5,5 0 1,1 10,0 a7,7 0 1,1 -14,0`} fill="none" stroke={OL} strokeWidth={2} transform={`rotate(${t * 400} ${cx} 104)`} />;
    if (eyes === "happy") return <path key={cx} d={`M${cx - 7},106 Q${cx},97 ${cx + 7},106`} fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />;
    if (eyes === "squint") return <path key={cx} d={`M${cx - 7},104 L${cx + 7},104`} stroke={OL} strokeWidth={3.4} strokeLinecap="round" />;
    if (eyes === "tired") return <g key={cx}><ellipse cx={cx} cy={106} rx={5} ry={4} fill="#1a0f06" /><path d={`M${cx - 9},103 Q${cx},99 ${cx + 9},103 L${cx + 9},105 L${cx - 9},105 Z`} fill={skin} stroke={OL} strokeWidth={2} /><path d={`M${cx - 7},112 Q${cx},115 ${cx + 7},112`} stroke="rgba(90,50,60,.5)" strokeWidth={1.6} fill="none" /></g>;
    return <g key={cx}><ellipse cx={cx + ex} cy={105} rx={4.6} ry={5.6} fill="#1a0f06" /><circle cx={cx + ex + 1.4} cy={103} r={1.3} fill="#fff" /></g>;
  };
  const my = kind === "man" ? 0 : -4;
  const mo = mouth === "o" ? <ellipse cx={100} cy={146 + my} rx={8} ry={10} fill="#4a1010" stroke={OL} strokeWidth={1.6} />
    : mouth === "open" ? <path d={`M84,${140 + my} Q100,${138 + my} 116,${140 + my} Q112,${160 + my} 100,${160 + my} Q88,${160 + my} 84,${140 + my} Z`} fill="#4a1010" stroke={OL} strokeWidth={1.6} />
    : mouth === "grin" ? <g><path d={`M80,${138 + my} Q100,${164 + my} 120,${138 + my} Z`} fill="#4a1010" stroke={OL} strokeWidth={1.6} /><path d={`M84,${140 + my} L116,${140 + my} L114,${146 + my} L86,${146 + my} Z`} fill="#FFF8EE" /></g>
    : mouth === "smile" ? <path d={`M86,${142 + my} Q100,${154 + my} 114,${142 + my}`} fill="none" stroke={OL} strokeWidth={2.6} strokeLinecap="round" />
    : mouth === "sad" ? <path d={`M88,${150 + my} Q100,${140 + my} 112,${150 + my}`} fill="none" stroke={OL} strokeWidth={2.6} strokeLinecap="round" />
    : <path d={`M90,${146 + my} L110,${146 + my}`} stroke={OL} strokeWidth={2.4} strokeLinecap="round" />;
  return (
    <g>
      <rect x={86} y={150} width={28} height={20} fill={skin} />
      {kind === "woman" && <ellipse cx={100} cy={54} rx={24} ry={18} fill={hc} stroke="#2a140a" strokeWidth={1.2} />}
      <ellipse cx={57} cy={116} rx={7} ry={11} fill={skin} stroke="#6a4424" strokeWidth={1.4} />
      <ellipse cx={143} cy={116} rx={7} ry={11} fill={skin} stroke="#6a4424" strokeWidth={1.4} />
      <ellipse cx={100} cy={114} rx={44} ry={52} fill={skin} stroke="#6a4424" strokeWidth={1.6} />
      {kind === "woman"
        ? <path d="M56,112 Q52,70 100,62 Q148,70 144,112 Q138,84 100,80 Q62,84 56,112 Z" fill={hc} />
        : <path d={`M58,96 Q56,${66 - 14 * hair} 100,${62 - 16 * hair} Q144,${66 - 14 * hair} 142,96 Q136,78 100,76 Q64,78 58,96 Z`} fill={hc} />}
      {hair > 0.3 && kind !== "woman" && [64, 80, 100, 120, 136].map((x, i) => <path key={i} d={`M${x},${70 - 10 * hair} l${(i - 2) * 3},${-18 * hair}`} stroke={hc} strokeWidth={4} strokeLinecap="round" />)}
      {eye(83)}{eye(117)}
      {eyes !== "dizzy" && <path d={kind === "woman" ? "M74,92 Q83,88 92,92 M108,92 Q117,88 126,92" : "M72,90 L92,92 M108,92 L128,90"} stroke={hc} strokeWidth={kind === "woman" ? 2.6 : 3.6} strokeLinecap="round" fill="none" transform={eyes === "shock" || eyes === "wide" ? "translate(0 -6)" : undefined} />}
      <path d="M100,108 Q108,124 97,127" fill="none" stroke="#8a5a2a" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={78} cy={128} r={6} fill={`rgba(230,110,80,${0.3 + 0.4 * red})`} /><circle cx={122} cy={128} r={6} fill={`rgba(230,110,80,${0.3 + 0.4 * red})`} />
      {kind === "kid" && [[74, 122], [80, 126], [120, 122], [126, 126]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.4} fill="#9a5a30" />)}
      {mo}
      {kind === "man" && <path d="M70,134 Q84,124 100,132 Q116,124 130,134 Q138,126 140,118 Q142,132 128,140 Q114,144 100,137 Q86,144 72,140 Q58,132 60,118 Q62,126 70,134 Z" fill={hc} />}
      {hat === "bowler" && (
        <g transform="rotate(-4 100 62)">
          <ellipse cx={100} cy={70} rx={60} ry={10} fill="#16110e" />
          <path d="M62,70 Q60,30 100,26 Q140,30 138,70 Z" fill="#221a16" />
          <rect x={62} y={60} width={76} height={8} fill="#3a2a22" />
          <path d="M74,58 Q76,38 92,32" stroke="rgba(255,255,255,.15)" strokeWidth={4} fill="none" />
        </g>
      )}
      {hat === "cap" && (
        <g transform="rotate(-6 100 64)">
          <path d="M56,74 Q58,40 100,38 Q142,40 146,72 Q100,62 56,74 Z" fill="#6E5A44" stroke="#3a2c1e" strokeWidth={1.4} />
          <path d="M120,70 Q150,66 160,78 Q140,80 120,76 Z" fill="#5A4836" stroke="#3a2c1e" strokeWidth={1.2} />
          <circle cx={100} cy={40} r={4} fill="#5A4836" />
        </g>
      )}
    </g>
  );
};

/** a full-body cartoon person: hips at (0,0); limb angles in degrees (0 = straight down, + = toward +x) */
type Pose = { lean?: number; aL: [number, number]; aR: [number, number]; lL: [number, number]; lR: [number, number]; legLen?: [number, number] };
const limb = (x: number, y: number, a1: number, a2: number, l1: number, l2: number) => {
  const r = Math.PI / 180;
  const x1 = x + Math.sin(a1 * r) * l1, y1 = y + Math.cos(a1 * r) * l1;
  const x2 = x1 + Math.sin(a2 * r) * l2, y2 = y1 + Math.cos(a2 * r) * l2;
  return { d: `M${x.toFixed(1)},${y.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`, x: x2, y: y2 };
};
const Person: React.FC<{ t: number; pose: Pose; face: React.ReactNode; outfit?: "vest" | "dress" | "kid" | "vendor"; belly?: number; hold?: React.ReactNode }> = ({ pose, face, outfit = "vest", belly = 0, hold }) => {
  const [l1, l2] = pose.legLen ?? [58, 56];
  const armL = limb(-34, -100, pose.aL[0], pose.aL[1], 50, 46), armR = limb(34, -100, pose.aR[0], pose.aR[1], 50, 46);
  const legL = limb(-14, -4, pose.lL[0], pose.lL[1], l1, l2), legR = limb(14, -4, pose.lR[0], pose.lR[1], l1, l2);
  const sleeve = outfit === "dress" ? "#7A3A4A" : outfit === "kid" ? "#4E6A8A" : outfit === "vendor" ? "#B8A888" : "#EFE6D4";
  const pants = outfit === "kid" ? "#5A4A3A" : "#2C2A34";
  const torso = outfit === "dress" ? "#8E4456" : outfit === "kid" ? "#5A7A9E" : outfit === "vendor" ? "#7A6A52" : "#5A2E22";
  const shoe = (p: { x: number; y: number }, k: string) => <ellipse key={k} cx={p.x} cy={p.y + 4} rx={13} ry={7} fill="#1a1210" />;
  return (
    <g transform={`rotate(${pose.lean ?? 0})`}>
      <path d={armL.d} stroke={sleeve} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={armL.x} cy={armL.y} r={9} fill="#E8B98A" />
      {outfit !== "dress" && <><path d={legL.d} stroke={pants} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d={legR.d} stroke={pants} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" fill="none" />{shoe(legL, "sl")}{shoe(legR, "sr")}</>}
      {outfit === "dress" && <><path d={legL.d} stroke="#3a2a2a" strokeWidth={12} strokeLinecap="round" fill="none" /><path d={legR.d} stroke="#3a2a2a" strokeWidth={12} strokeLinecap="round" fill="none" />{shoe(legL, "sl")}{shoe(legR, "sr")}<path d="M-40,-50 Q-58,30 -62,60 L62,60 Q58,30 40,-50 Z" fill="#8E4456" stroke="#4a1e28" strokeWidth={1.6} /></>}
      <path d="M-36,-108 Q-41,-50 -30,0 L30,0 Q41,-50 36,-108 Q0,-118 -36,-108 Z" fill={torso} stroke="rgba(0,0,0,.35)" strokeWidth={1.6} />
      {outfit === "vest" && <><path d="M-12,-110 L0,-70 L12,-110 Z" fill="#EFE6D4" /><path d="M-9,-104 L0,-100 L9,-104 L9,-96 L0,-100 L-9,-96 Z" fill="#B3342A" />{[-84, -62, -40].map((y) => <circle key={y} cx={0} cy={y} r={2.6} fill="#E8C070" />)}</>}
      {outfit === "vendor" && <path d="M-26,-70 L26,-70 L30,0 L-30,0 Z" fill="#E8DCC0" stroke="rgba(0,0,0,.3)" strokeWidth={1.2} />}
      {belly > 0.01 && <ellipse cx={0} cy={-34} rx={36 * belly} ry={30 * belly} fill="#9A4C60" stroke="#4a1e28" strokeWidth={1.6} />}
      <path d={armR.d} stroke={sleeve} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={armR.x} cy={armR.y} r={9} fill="#E8B98A" />
      {hold && <g transform={`translate(${armR.x} ${armR.y})`}>{hold}</g>}
      <g transform="translate(-70 -238) scale(0.7)">{face}</g>
    </g>
  );
};

/** L1/L2 medal: reels + the year rolling back 2026 → 1886 */
const YearDial: React.FC<{ t: number }> = ({ t }) => {
  const u = ramp(t, S(2) - 0.05, T_1886 + 0.45, IO);
  const y = Math.round(2026 - 140 * u);
  return (
    <g>
      {[60, 140].map((cx, i) => (
        <g key={i} transform={`rotate(${-t * 720 * (1 - u * 0.95)} ${cx} 62)`}>
          <circle cx={cx} cy={62} r={26} fill="#2a1a0c" stroke={GOLD} strokeWidth={3} />
          {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={cx + 15 * Math.cos((a * Math.PI) / 180)} cy={62 + 15 * Math.sin((a * Math.PI) / 180)} r={4} fill="#120a04" />)}
          <circle cx={cx} cy={62} r={5} fill={GOLD} />
        </g>
      ))}
      <rect x={40} y={98} width={120} height={64} rx={10} fill="#120a04" stroke="rgba(242,184,96,.6)" strokeWidth={2} />
      <text x={100} y={147} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={46} fill={u > 0.98 ? "#FFE2A6" : INK}>{FA(y)}</text>
    </g>
  );
};
/** L2 medal: the tired man with a headache; a wave of cola washes both away */
const TiredGuy: React.FC<{ t: number; wash: number }> = ({ t, wash }) => {
  const head = t > T_HEAD - 0.05 && wash < 0.5;
  const happy = wash > 0.5;
  return (
    <g>
      <g transform={`translate(0 ${16 + (happy ? -4 * Math.abs(Math.sin(t * 6)) : 2 * Math.sin(t * 1.5))}) rotate(${happy ? 0 : head ? 4 * Math.sin(t * 18) : -6} 100 112)`}>
        <Face t={t} eyes={happy ? "happy" : "tired"} mouth={happy ? "grin" : head ? "open" : "sad"} red={head ? 0.4 : 0} />
      </g>
      {!happy && [0, 1, 2].map((i) => { const u = (t * 0.7 + i / 3) % 1; return <text key={i} x={140 + u * 30} y={70 - u * 40} fontFamily={TAG} fontWeight={600} fontSize={16 + 10 * u} fill="#CFE0FF" opacity={(1 - u) * (head ? 0.3 : 1)}>Z</text>; })}
      {head && [[46, 52, -20], [154, 50, 20], [100, 28, 0]].map(([x, y, r], i) => (
        <path key={i} d="M0,-16 L-6,0 L2,0 L-4,16 L10,-4 L2,-4 L8,-16 Z" fill="#FFD84A" stroke="#8a5a10" strokeWidth={1.4} transform={`translate(${x} ${y}) rotate(${r}) scale(${1 + 0.15 * Math.sin(t * 20 + i)})`} />
      ))}
      {wash > 0.01 && wash < 1 && (
        <path d={`M${-220 + 420 * wash},0 Q${-150 + 420 * wash},60 ${-200 + 420 * wash},120 Q${-140 + 420 * wash},170 ${-190 + 420 * wash},200 L${-420 + 420 * wash},200 L${-420 + 420 * wash},0 Z`} fill="#6A2C0E" opacity={0.92} />
      )}
      {happy && [[44, 60], [160, 74], [150, 150]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} r={10 * (0.6 + 0.4 * Math.sin(t * 7 + i))} a={ramp(t, T_WASH + 0.3, T_WASH + 0.6)} />)}
    </g>
  );
};
/** L3 medal: two wild flasks («؟») pour into Pemberton's copper pot */
const MixPot: React.FC<{ t: number }> = ({ t }) => {
  const wild = win(t, T_WILD - 0.1, T_MIX, 0.1, 0.2);
  const tip = ramp(t, T_MIX - 0.25, T_MIX + 0.15, IO);
  const pour = win(t, T_MIX - 0.05, S(4) + 0.2, 0.1, 0.2);
  const flask = (x: number, side: number, col: string, key: string) => (
    <g key={key} transform={`translate(${x + side * -18 * tip} ${66 - 6 * tip}) rotate(${side * -58 * tip + wild * 8 * Math.sin(t * 30 + side)})`}>
      <path d="M-8,-34 L8,-34 L8,-12 Q26,0 24,16 Q22,30 0,30 Q-22,30 -24,16 Q-26,0 -8,-12 Z" fill="rgba(220,240,230,.22)" stroke="#E8F4EE" strokeWidth={2} />
      <path d="M-20,6 Q0,0 20,6 Q22,27 0,28 Q-22,27 -20,6 Z" fill={col} />
      <text x={0} y={24} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={20} fill="#FFF3D6">؟</text>
      {wild > 0.01 && [0, 1, 2].map((i) => <path key={i} d={`M${-30 + i * 30},-46 l${(i - 1) * 4},-10`} stroke="#FFB79A" strokeWidth={3} strokeLinecap="round" opacity={wild} />)}
    </g>
  );
  return (
    <g>
      {pour > 0.01 && <path d="M76,80 Q84,108 94,128 M124,80 Q116,108 106,128" stroke="#8E4216" strokeWidth={5 * pour} fill="none" strokeLinecap="round" />}
      {flask(52, 1, "#A0522D", "a")}
      {flask(148, -1, "#4F8F3A", "b")}
      <path d="M48,128 L152,128 L144,176 Q100,190 56,176 Z" fill="url(#v66copper)" stroke={OL} strokeWidth={2} />
      <ellipse cx={100} cy={128} rx={52} ry={10} fill={mix([90, 120, 60], [110, 46, 16], ramp(t, T_MIX, T_MIX + 0.6))} stroke={OL} strokeWidth={1.6} />
      {tip > 0.5 && <path d={`M100,128 m-22,0 a22,6 0 1,0 44,0 a22,6 0 1,0 -44,0`} fill="none" stroke="rgba(255,226,170,.7)" strokeWidth={2} strokeDasharray="10 8" transform={`rotate(${t * 200} 100 128)`} />}
      {[0, 1, 2].map((i) => { const u = (t * 1.2 + i / 3) % 1; return <circle key={i} cx={80 + i * 20} cy={122 - u * 40} r={3 + u * 5} fill="rgba(255,226,170,.7)" opacity={(1 - u) * ramp(t, T_MIX, T_MIX + 0.4)} />; })}
    </g>
  );
};
/** L5 medal: the first glass goes down, the battery shoots past 100 % */
const Drinker: React.FC<{ t: number }> = ({ t }) => {
  const drink = ramp(t, T_UP - 0.2, T_UP + 0.4, IO);
  const en = ramp(t, T_ENER5 - 0.1, T_ENER5 + 0.5, OUT);
  const jit = en * 2.5 * Math.sin(t * 40);
  return (
    <g>
      <g transform={`translate(${-14 + jit} ${18})`}>
        <Face t={t} eyes={en > 0.5 ? "wide" : drink > 0.3 ? "happy" : "dot"} mouth={en > 0.5 ? "grin" : drink > 0.1 && drink < 0.95 ? "o" : "smile"} hair={en} red={0.3 * en} />
      </g>
      {drink < 0.99 && (
        <g transform={`translate(${108 - 6 * drink} ${150 - 14 * drink}) rotate(${-70 * drink}) scale(0.26)`}>
          <ColaGlass t={t} id="drk" level={0.8 * (1 - drink)} />
        </g>
      )}
      <g transform="translate(160 62)">
        <rect x={-14} y={-4} width={28} height={84} rx={6} fill="#120a04" stroke={GOLD} strokeWidth={2.5} />
        <rect x={-6} y={-10} width={12} height={7} rx={2} fill={GOLD} />
        <rect x={-10} y={76 - 72 * (0.15 + 0.85 * en)} width={20} height={72 * (0.15 + 0.85 * en)} rx={3} fill={en > 0.9 ? "#FF9C78" : "#9BD65A"} />
        {en > 0.9 && [0, 1, 2].map((i) => <path key={i} d={`M${-12 + i * 12},-14 l${(i - 1) * 5},-12`} stroke="#FFD84A" strokeWidth={3} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 20 + i)} />)}
      </g>
    </g>
  );
};
/** L10 medal: the glass, the leaf inside; tweezers pull it out */
const Tweezers: React.FC<{ t: number }> = ({ t }) => {
  const down = ramp(t, T_PULL - 0.45, T_PULL - 0.05, IO);
  const lift = ramp(t, T_PULL, T_OUT + 0.35, IO);
  const grip = ramp(t, T_PULL - 0.1, T_PULL + 0.05);
  const tipY = -60 + 160 * down - 190 * lift;
  return (
    <g>
      <g transform="translate(100 120) scale(0.42)">
        <ColaGlass t={t} id="twz" level={0.82} leaf={lift > 0.02 ? 0 : 1} />
      </g>
      {lift > 0.02 && (
        <g transform={`translate(100 ${tipY + 16}) rotate(${10 * Math.sin(t * 6)}) scale(0.9)`}>
          <path d={LEAF_D} fill="#5FA444" stroke="#1E3A14" strokeWidth={1.4} />
          {[0, 1, 2].map((i) => <circle key={i} cx={-8 + i * 8} cy={30 + 10 * ((t * 2 + i / 3) % 1)} r={2.4} fill="#8E4216" opacity={1 - ((t * 2 + i / 3) % 1)} />)}
        </g>
      )}
      {down > 0.01 && (
        <g transform={`translate(100 ${tipY})`}>
          <path d={`M${-4 - 6 * (1 - grip)},0 L-10,-150 L-4,-150 L${-1 - 4 * (1 - grip)},0 Z`} fill="#C8CCD2" stroke="#5a5e64" strokeWidth={1.4} />
          <path d={`M${4 + 6 * (1 - grip)},0 L10,-150 L4,-150 L${1 + 4 * (1 - grip)},0 Z`} fill="#AEB2B8" stroke="#5a5e64" strokeWidth={1.4} />
        </g>
      )}
    </g>
  );
};

/* ---------- hook ---------- */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.3, S(1) + 0.1, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, -0.3, 0.14, BACK), k2 = ramp(t, -0.2, 0.3, BACK);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 146, lineHeight: 1.12, transform: `scale(${0.8 + 0.2 * k1}) rotate(${-2 * Math.min(1, k1)}deg)`, ...goldText }}>کوکاکولا</div>
      <div style={{ display: "inline-block", marginTop: 4, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 54, padding: "0 32px 8px", borderRadius: 18, opacity: Math.min(1, k2 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k2)})` }}>نسخه‌ی ممنوعه!</div>
    </div>
  );
};
/** hook scene A: the glass on a marble counter at night, the 5¢ coin, «۱۳۰ سال پیش», the thirst gauge that flips to «سرخوشی» */
const HookGlass: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.4, T_ROOM + 0.25, 0.3, 0.3);
  if (a <= 0.01) return null;
  const kIn = ramp(t, -0.4, 0.2, BACK);
  const high = ramp(t, T_HIGH - 0.1, T_HIGH + 0.25, BACK);
  const x = 560, y = 985 + 6 * Math.sin(t * 1.4);
  const bh = 600 * (0.8 + 0.2 * kIn), capY = 1152 - bh; // the bottle stands on the counter (top at y 1152)
  const shake = high * 5 * Math.sin(t * 38);
  const spray = win(t, T_HIGH - 0.02, T_ROOM + 0.3, 0.1, 0.3);
  // the coin falls on «می‌خریدی», bounces, spins flat
  const fall = ramp(t, T_BUY - 0.3, T_BUY + 0.05, Easing.in(Easing.quad));
  const bounce = Math.abs(Math.sin(ramp(t, T_BUY + 0.05, T_BUY + 0.5, LIN) * Math.PI)) * 40 * (1 - ramp(t, T_BUY + 0.05, T_BUY + 0.5));
  const cy = 700 + (1132 - 700) * fall - bounce;
  const spin = t * 14 * (1 - ramp(t, T_BUY + 0.3, T_BUY + 1.0));
  const coinA = ramp(t, T_BUY - 0.32, T_BUY - 0.25);
  // gauge: «عطش» goes down on «برطرف», flips to «سرخوشی» and slams into the red
  const gA = pop(t, T_THIRST - 0.1, 0.35);
  const quench = ramp(t, T_QUENCH - 0.1, T_QUENCH + 0.4, IO);
  const gv = high > 0.01 ? 0.1 + 1.1 * high + 0.03 * Math.sin(t * 40) : 0.85 - 0.7 * quench;
  const hr = ramp(t, T_HIGH - 0.1, T_HIGH + 0.3);
  return (
    <>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: a }}>
        {DEFS}
        <ellipse cx={x} cy={y - 20} rx={360} ry={430} fill="url(#v66spot)" />
        {/* marble counter */}
        <path d="M110,1152 L1010,1152 L1040,1196 L80,1196 Z" fill="#E8E2D6" />
        <path d="M80,1196 L1040,1196 L1040,1236 L80,1236 Z" fill="#6A4A30" />
        <path d="M200,1160 Q340,1172 420,1162 M600,1170 Q760,1160 900,1176" stroke="rgba(120,110,100,.35)" strokeWidth={2} fill="none" />
        <ellipse cx={x} cy={1150} rx={92} ry={12} fill="rgba(0,0,0,.35)" />
        {high > 0.01 && [[-170, -120], [170, -60], [-150, 80], [160, 120]].map(([dx, dy], i) => <Sparkle key={i} x={x + dx} y={y + dy} r={16 * (0.6 + 0.4 * Math.sin(t * 9 + i))} a={high} />)}
        {coinA > 0.01 && (
          <g transform={`translate(830 ${cy})`} opacity={coinA}>
            <g transform={`scale(${Math.max(0.12, Math.abs(Math.cos(spin)))} 1)`}>
              <circle r={34} fill="url(#v66coin)" stroke="#6b3d10" strokeWidth={2} />
              <circle r={26} fill="none" stroke="#8a5a20" strokeWidth={1.4} strokeDasharray="2 3" />
              <text y={10} textAnchor="middle" fontFamily={TAG} fontWeight={600} fontSize={30} fill="#3a1a08">5¢</text>
            </g>
          </g>
        )}
        {/* the gauge */}
        {gA > 0.01 && (
          <g transform={`translate(215 ${1000 + (high > 0 ? 3 * Math.sin(t * 50) * high : 0)}) scale(${0.7 + 0.3 * Math.min(1.1, gA)})`} opacity={Math.min(1, gA)}>
            <circle r={112} fill="rgba(20,12,6,.9)" stroke={high > 0.5 ? "#FF9C78" : GOLD} strokeWidth={3} />
            <path d="M-84,0 A84,84 0 0 1 84,0" fill="none" stroke="rgba(242,184,96,.35)" strokeWidth={14} />
            <path d={`M${84 * Math.cos(Math.PI * 0.2)},${-84 * Math.sin(Math.PI * 0.2)} A84,84 0 0 1 84,0`} fill="none" stroke="#D0643F" strokeWidth={14} />
            {Array.from({ length: 11 }, (_, i) => { const an = Math.PI - (i / 10) * Math.PI; return <line key={i} x1={70 * Math.cos(an)} y1={-70 * Math.sin(an)} x2={60 * Math.cos(an)} y2={-60 * Math.sin(an)} stroke={INK} strokeWidth={2} />; })}
            {(() => { const an = Math.PI - cl(gv, 0, 1.12) * Math.PI; return <line x1={0} y1={0} x2={74 * Math.cos(an)} y2={-74 * Math.sin(an)} stroke="#FFF3D6" strokeWidth={5} strokeLinecap="round" />; })()}
            <circle r={9} fill={GOLD} />
            <text y={48} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={32} fill={high > 0.5 ? "#FFB79A" : INK}>{high > 0.5 ? "سرخوشی" : "عطش"}</text>
          </g>
        )}
        {/* the heart line goes wild on «سرخوش» */}
        {hr > 0.01 && (
          <path d={Array.from({ length: 61 }, (_, i) => { const xx = 80 + i * 15.33; const ph = (i * 0.5 - t * 16) % 6; const beat = ph > 0 && ph < 1 ? Math.sin(ph * Math.PI * 2) * (60 + 30 * rnd(i)) : 4 * Math.sin(i + t * 9); return `${i ? "L" : "M"}${xx.toFixed(1)},${(1268 - beat * hr).toFixed(1)}`; }).join(" ")}
            fill="none" stroke="#FF8A6A" strokeWidth={4} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px rgba(255,120,90,.9))" }} opacity={hr} />
        )}
      </svg>
      {/* the bottle: shakes harder on «سرخوش», foam sprays from the cap */}
      <div style={{ position: "absolute", inset: 0, opacity: a }}>
        <BottleImg x={x + shake} y={1152} h={bh} t={t} rot={(0.8 + 3 * high) * Math.sin(t * 2.1) + high * 2.5 * Math.sin(t * 31)} fizz={0.4 + 1.6 * high} glow={0.75 + 0.25 * high} />
        {spray > 0.01 && (
          <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {/* a short fountain around the cap (the title pill sits above y ~470 and would hide a tall one) */}
            {Array.from({ length: 30 }, (_, i) => {
              const u = ((t - T_HIGH) * 1.8 + i / 30) % 1;
              if (t < T_HIGH + (i / 30) * 0.35) return null;
              const ang = -Math.PI / 2 + (rnd(i) - 0.5) * 2.0;
              const d = 20 + 150 * u;
              return <circle key={i} cx={x + shake + Math.cos(ang) * d} cy={capY + 6 + Math.sin(ang) * d + 190 * u * u} r={(5 + 9 * rnd(i + 5)) * (1 - 0.4 * u)} fill={i % 4 ? "rgba(255,240,215,.95)" : "rgba(200,130,80,.9)"} opacity={spray * (1 - u * u)} />;
            })}
          </svg>
        )}
      </div>
      {coinA > 0.01 && <HudTag x={830} y={1062} k={pop(t, T_BUY + 0.15, 0.3) * a} text={`${FA(5)} سنت`} />}
      <HudTag x={250} y={700} k={pop(t, T_130 - 0.05, 0.35) * a} text={`${FA(130)} سال پیش`} big />
    </>
  );
};
const HudTag: React.FC<{ x: number; y: number; k: number; text: string; big?: boolean; warn?: boolean }> = ({ x, y, k, text, big, warn }) =>
  k <= 0.01 ? null : (
    <div dir="rtl" style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * Math.min(1.1, k)})`, opacity: Math.min(1, k),
      ...(big ? PILL : {}), background: big ? PILL.background : warn ? "rgba(40,12,6,.92)" : "rgba(20,12,6,.9)", color: big ? "#1A0F06" : warn ? "#FFB79A" : INK,
      border: big ? "2.5px solid rgba(255,244,234,.8)" : `1.5px solid ${warn ? "rgba(255,150,110,.85)" : "rgba(242,184,96,.75)"}`,
      fontFamily: big ? FA_T : FA_UI, fontWeight: 900, fontSize: big ? 46 : 32, padding: big ? "0 26px 6px" : "2px 18px 6px", borderRadius: 18, whiteSpace: "nowrap", boxShadow: "0 10px 26px rgba(0,0,0,.55)",
    }}>{text}</div>
  );

/* ---------- panels ---------- */
const PW = 960, PH = 560;
const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number; bg?: string; filter?: string }> = ({ a, children, top = 680, height = PH, bg, filter }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`, filter,
    background: bg ?? "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))",
    border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
  }}>{children}</div>
);
/** hook scene B: the room — the clock spins to dawn while he bounces and kicks; «اما چرا» freezes it and pushes into the glass */
const RoomPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, T_ROOM, S(2) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const tt = Math.min(t, T_WHY - 0.03);
  const frz = ramp(t, T_WHY - 0.05, T_WHY + 0.12, LIN);
  const dawn = ramp(tt, T_MORNING - 0.35, T_MORNING + 0.45, IO);
  const spin = ramp(tt, T_MORNING - 0.45, T_MORNING + 0.4, IO);
  const hourA = (22 + 8 * spin) * 30, minA = spin * 8 * 360;
  const zu = ramp(t, T_SODA - 0.15, T_SODA + 0.5, IO);
  const z = 1 + 1.9 * zu;
  const gx = 815, gy = 330;
  const zt = `translate(${gx + (480 - gx) * zu} ${gy + (300 - gy) * zu}) scale(${z}) translate(${-gx} ${-gy})`;
  // the dancer: bouncing from the start, the big donkey kick on «جفتک»
  const ph = tt * 7.2;
  const jump = Math.abs(Math.sin(ph)) * 70;
  const kick = win(tt, T_KICK - 0.12, T_KICK + 0.7, 0.15, 0.3);
  const sw = Math.sin(ph * 2);
  // the donkey kick: lean forward, hands down to the floor, both legs fly back and up
  const pose: Pose = {
    lean: 58 * kick + 6 * sw * (1 - kick),
    aL: [(150 + 25 * sw) * (1 - kick) - 40 * kick, (170) * (1 - kick) - 30 * kick], aR: [(-150 + 25 * sw) * (1 - kick) - 20 * kick, (-170) * (1 - kick) - 20 * kick],
    lL: [-10 - 18 * Math.max(0, sw) * (1 - kick) - 120 * kick, -30 * (1 - kick) - 150 * kick], lR: [10 + 18 * Math.max(0, -sw) * (1 - kick) - 105 * kick, 30 * (1 - kick) - 140 * kick],
  };
  const night = 1 - dawn;
  const pulse = 1 + 0.08 * Math.abs(Math.sin(t * 9));
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <defs>
          <linearGradient id="v66sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix([10, 16, 44], [120, 150, 210], dawn)} /><stop offset="1" stopColor={mix([30, 30, 70], [250, 170, 100], dawn)} />
          </linearGradient>
          <clipPath id="v66win"><rect x={70} y={70} width={220} height={250} /></clipPath>
        </defs>
        <g transform={zt}>
          {/* wall, wainscot, floor */}
          <rect x={-200} y={-200} width={PW + 400} height={PH + 400} fill={mix([62, 38, 24], [112, 78, 50], dawn)} />
          {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-200 + i * 56} y={-200} width={22} height={590} fill="rgba(255,220,160,.05)" />)}
          <rect x={-200} y={390} width={PW + 400} height={110} fill="#3a2212" />
          <rect x={-200} y={386} width={PW + 400} height={8} fill="#5a3a20" />
          <rect x={-200} y={500} width={PW + 400} height={300} fill="#24140a" />
          {Array.from({ length: 12 }, (_, i) => <line key={i} x1={-200 + i * 110} y1={500} x2={-260 + i * 110} y2={600} stroke="rgba(0,0,0,.35)" strokeWidth={2} />)}
          {/* window: the moon sets, the sun comes up */}
          <rect x={58} y={58} width={244} height={274} rx={6} fill="#4a2a14" />
          <rect x={70} y={70} width={220} height={250} fill="url(#v66sky)" />
          <g clipPath="url(#v66win)">
            <circle cx={150} cy={130 + 210 * dawn} r={26} fill="#F4EBD0" opacity={night} />
            {night > 0.05 && [[100, 100], [240, 90], [200, 150], [120, 200], [260, 220]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2} fill="#fff" opacity={night * (0.5 + 0.5 * Math.sin(t * 3 + i))} />)}
            <circle cx={230} cy={330 - 150 * dawn} r={36} fill="#FFD37A" opacity={dawn} style={{ filter: "drop-shadow(0 0 16px rgba(255,200,100,.9))" }} />
            <path d="M70,300 L110,270 L150,290 L200,250 L250,280 L290,260 L290,320 L70,320 Z" fill={mix([12, 14, 30], [70, 50, 60], dawn)} />
          </g>
          <rect x={176} y={70} width={8} height={250} fill="#4a2a14" /><rect x={70} y={190} width={220} height={8} fill="#4a2a14" />
          <path d="M44,52 Q70,200 52,350 L86,350 Q100,200 86,52 Z" fill="#8E2E2A" /><path d="M316,52 Q290,200 308,350 L274,350 Q260,200 274,52 Z" fill="#8E2E2A" />
          {/* clock */}
          <g transform="translate(655 128)">
            <circle r={62} fill="#5A3416" stroke="#2a1608" strokeWidth={3} />
            <circle r={52} fill="#F3E8CC" />
            {Array.from({ length: 12 }, (_, i) => <line key={i} x1={44 * Math.sin((i * Math.PI) / 6)} y1={-44 * Math.cos((i * Math.PI) / 6)} x2={50 * Math.sin((i * Math.PI) / 6)} y2={-50 * Math.cos((i * Math.PI) / 6)} stroke="#2a1608" strokeWidth={i % 3 ? 2 : 4} />)}
            <line x1={0} y1={0} x2={26 * Math.sin((hourA * Math.PI) / 180)} y2={-26 * Math.cos((hourA * Math.PI) / 180)} stroke="#2a1608" strokeWidth={6} strokeLinecap="round" />
            <line x1={0} y1={0} x2={40 * Math.sin((minA * Math.PI) / 180)} y2={-40 * Math.cos((minA * Math.PI) / 180)} stroke="#2a1608" strokeWidth={3.5} strokeLinecap="round" />
            <circle r={5} fill="#B3342A" />
            {spin > 0.02 && spin < 0.98 && <circle r={70} fill="none" stroke="rgba(255,226,160,.6)" strokeWidth={3} strokeDasharray="14 10" transform={`rotate(${t * 900})`} />}
          </g>
          {/* table + glass */}
          <rect x={738} y={398} width={160} height={14} rx={3} fill="#6A3E1E" />
          <rect x={752} y={412} width={10} height={90} fill="#4a2a12" /><rect x={874} y={412} width={10} height={90} fill="#4a2a12" />
          {/* the dancer (floor at y 500) */}
          <ellipse cx={420} cy={506} rx={90 - jump * 0.4} ry={12} fill="rgba(0,0,0,.35)" />
          <g transform={`translate(420 ${340 - jump + 40 * kick}) scale(1.35)`}>
            {kick > 0.05 && [0, 1, 2].map((i) => <path key={i} d={`M${-110 - i * 16},${-40 + i * 26} q-34,-8 -60,4`} stroke="rgba(255,236,200,.8)" strokeWidth={4} fill="none" strokeLinecap="round" opacity={kick} />)}
            <Person t={tt} pose={pose} face={<Face t={tt} eyes={kick > 0.3 ? "wide" : "happy"} mouth="grin" hair={0.8} red={0.25} />} />
          </g>
        </g>
        {/* freeze: dim the room, keep the glass bright, then push into it */}
        {frz > 0.01 && <rect width={PW} height={PH} fill={`rgba(10,6,4,${0.55 * frz})`} />}
        {(() => { const q = pop(t, T_FRESH - 0.05, 0.35); return q > 0.01 && <text x={480 + 150} y={170} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={170 * Math.min(1.1, q)} fill={GOLD} opacity={Math.min(1, q)} style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,.7))" }}>؟</text>; })()}
      </svg>
      {/* the bottle on the table (bottom at (815, 398)), carried by the same push as the room; stays bright in the freeze */}
      <BottleImg x={gx + (480 - gx) * zu} y={gy + (300 - gy) * zu + z * (398 - gy)} h={150 * z} t={t} leaf={ramp(t, T_COOL, T_FRESH + 0.2)} fizz={0.6} glow={0.35 + 0.65 * frz} />
      {/* heart rate + pause */}
      <div style={{ position: "absolute", right: 22, top: 18, padding: "2px 16px 6px", borderRadius: 14, background: "rgba(40,12,6,.9)", border: "1.5px solid rgba(255,150,110,.85)", fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: "#FFB79A", opacity: 1 - frz * 0.6, transform: `scale(${frz > 0.5 ? 1 : pulse})`, transformOrigin: "100% 0%" }}>ضربان: {FA(Math.round(150 + 40 * Math.abs(Math.sin(tt * 3))))}</div>
      {frz > 0.01 && <div style={{ position: "absolute", left: 26, top: 18, fontFamily: TAG, fontWeight: 600, fontSize: 46, color: "#fff", opacity: frz * (0.7 + 0.3 * Math.sin(t * 6)), textShadow: "0 0 10px rgba(255,255,255,.6)" }}>❚❚</div>}
    </Panel>
  );
};
/** L6: the bench — a kid, a pregnant woman and a street seller with their glasses; hooked; empty; can't get up */
const BenchPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(6) - 0.15, S(7) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const add = ramp(t, T_ADDICT - 0.1, T_ADDICT + 0.2);
  const empty = ramp(t, T_WITHOUT - 0.1, T_WITHOUT + 0.5, IO);
  const PEOPLE: { x: number; at: number; kind: "kid" | "woman" | "man"; outfit: "kid" | "dress" | "vendor"; hat: "cap" | "none" | "bowler"; sc: number; tag: string }[] = [
    { x: 790, at: T_KID, kind: "kid", outfit: "kid", hat: "cap", sc: 1.05, tag: "کودک" },
    { x: 500, at: T_PREG, kind: "woman", outfit: "dress", hat: "none", sc: 1.28, tag: "زنِ باردار" },
    { x: 215, at: T_SHOP, kind: "man", outfit: "vendor", hat: "cap", sc: 1.28, tag: "کاسب" },
  ];
  return (
    <Panel a={a} bg="linear-gradient(180deg, #4A2A1C, #2A170E)">
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {Array.from({ length: 12 }, (_, r) => Array.from({ length: 13 }, (_, c) => <rect key={`${r}-${c}`} x={c * 78 - (r % 2) * 39} y={r * 32} width={74} height={28} fill="rgba(140,70,40,.18)" />))}
        <rect x={0} y={420} width={PW} height={140} fill="#1E120A" />
        {/* the bench */}
        <rect x={40} y={428} width={880} height={22} rx={4} fill="#7A4A24" stroke={OL} strokeWidth={2} />
        <rect x={40} y={352} width={880} height={16} rx={4} fill="#6A3E1E" stroke={OL} strokeWidth={2} />
        {[80, 470, 880].map((x) => <rect key={x} x={x} y={450} width={14} height={110} fill="#3a2212" />)}
        {PEOPLE.map((p, i) => {
          const k = pop(t, p.at - 0.1, 0.4);
          if (k <= 0.01) return null;
          const tryUp = ramp(t, T_STAND - 0.35 + i * 0.12, T_STAND + 0.25 + i * 0.12, LIN);
          const rise = Math.sin(tryUp * Math.PI) * 38;
          const slump = 12 * empty;
          const lean = (i - 1) * 4 * empty + 3 * Math.sin(t * 2 + i) * add * (1 - empty);
          const hold = <g transform="translate(-6 -32) scale(0.2)"><ColaGlass t={t} id={`b${i}`} level={0.8 * (1 - empty)} /></g>;
          const pose: Pose = { lean, aL: [20, 10], aR: [-20, -150], lL: [-8, 0], lR: [8, 0], legLen: [26, 66] };
          const batt = 1 - empty;
          return (
            <g key={i} transform={`translate(${p.x} ${434 + slump - rise}) scale(${p.sc * Math.min(1, k)})`} opacity={Math.min(1, k)}>
              <Person t={t} pose={pose} outfit={p.outfit} belly={p.outfit === "dress" ? 1 : 0} hold={hold}
                face={<Face t={t} kind={p.kind} hat={p.hat} eyes={empty > 0.5 ? "tired" : add > 0.5 ? "dizzy" : "happy"} mouth={empty > 0.5 ? "sad" : "grin"} />} />
              {/* battery over the head: full while there's cola, red and empty after */}
              <g transform="translate(0 -262)" opacity={ramp(t, T_ADDICT - 0.2, T_ADDICT + 0.2)}>
                <rect x={-34} y={-14} width={64} height={28} rx={6} fill="#120a04" stroke={GOLD} strokeWidth={2.5} />
                <rect x={30} y={-6} width={6} height={12} rx={2} fill={GOLD} />
                <rect x={-30} y={-10} width={56 * (0.08 + 0.92 * batt)} height={20} rx={3} fill={batt > 0.5 ? "#9BD65A" : "#E2553A"} />
              </g>
              {/* the tag over the head: who they are, then «معتاد!» */}
              <g transform="translate(0 -306)">
                <rect x={-62} y={-22} width={124} height={38} rx={16} fill={add > 0.5 ? "#9E4226" : "rgba(20,12,6,.9)"} stroke={add > 0.5 ? "#FFF4EA" : "rgba(242,184,96,.8)"} strokeWidth={2} />
                <text x={0} y={6} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={add > 0.5 ? 24 : 21} fill={add > 0.5 ? "#FFF4EA" : INK}>{add > 0.5 ? "معتاد!" : p.tag}</text>
              </g>
            </g>
          );
        })}
      </svg>
    </Panel>
  );
};
/** L9: «کوکاکولا» splits into «کوکا» (the leaf) and «کولا» (the nut); «کوکا» grows «ئین» */
const NamePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(9) - 0.15, S(10) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const split = ramp(t, T_COCAQ - 0.05, T_COCAQ + 0.4, BACK);
  const ice = pop(t, T_COCAINE9 - 0.05, 0.35);
  const iconK = (at: number) => pop(t, at, 0.4);
  // «کوکائین» is ~470 px at 132 px: slide the split point left as «ئین» grows
  const cx = 480 - 125 * ramp(t, T_COCAINE9 - 0.1, T_COCAINE9 + 0.3, IO);
  const sh = cx - 480;
  return (
    <Panel a={a}>
      {/* «کوکا» grows from x = 480 + gap/2 to the right (its «ئین» appears in the gap), «کولا» ends at 480 − gap/2 */}
      <div dir="rtl" style={{ position: "absolute", left: cx + 70 * split, top: 60, whiteSpace: "nowrap", fontFamily: FA_T, fontWeight: 900, fontSize: 132, lineHeight: 1.2 }}>
        <span style={{ display: "inline-block", ...(ice > 0.5 ? { color: "#FF9C78", textShadow: "0 0 30px rgba(255,120,80,.6)" } : goldText) }}>کوکا</span>
        {ice > 0.01 && <span style={{ display: "inline-block", color: "#FF9C78", transform: `scale(${Math.min(1.1, ice)})`, opacity: Math.min(1, ice), textShadow: "0 0 30px rgba(255,120,80,.6)" }}>ئین</span>}
      </div>
      <div dir="rtl" style={{ position: "absolute", right: 960 - (cx - 70 * split), top: 60, whiteSpace: "nowrap", fontFamily: FA_T, fontWeight: 900, fontSize: 132, lineHeight: 1.2 }}>
        <span style={{ display: "inline-block", ...goldText }}>کولا</span>
      </div>
      {split > 0.05 && <div style={{ position: "absolute", left: cx - 2, top: 96, width: 4, height: 120, background: "rgba(242,184,96,.6)", opacity: Math.min(1, split) * (1 - ice) }} />}
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {(() => { const k = iconK(T_COCAQ + 0.15); return k > 0.01 && (
          <g transform={`translate(${720 + sh * 0.4} 370) scale(${2.4 * Math.min(1.1, k)}) rotate(${10 * Math.sin(t * 2)})`} opacity={Math.min(1, k)}>
            {ice > 0.01 && <circle r={34} fill="url(#v66toxic)" opacity={ice} />}
            <use href="#v66leafS" x={-20} y={-30} width={40} height={60} />
          </g>
        ); })()}
        {(() => { const k = iconK(T_BRAND); return k > 0.01 && (
          <g transform={`translate(${290 + sh * 0.5} 370) scale(${2.4 * Math.min(1.1, k)}) rotate(${-8 * Math.sin(t * 2)})`} opacity={Math.min(1, k)}>
            <use href="#v66kola" x={-20} y={-16} width={40} height={32} />
          </g>
        ); })()}
      </svg>
      <div dir="rtl" style={{ position: "absolute", left: 500, right: -60, top: 460, textAlign: "center", transform: `translateX(${sh * 0.4}px)`, fontFamily: FA_UI, fontWeight: 900, fontSize: 36, color: ice > 0.5 ? "#FFB79A" : INK, opacity: Math.min(1, iconK(T_COCAQ + 0.15)) }}>{ice > 0.5 ? "برگِ کوکا ← کوکائین!" : "برگِ کوکا"}</div>
      <div dir="rtl" style={{ position: "absolute", left: 40, right: 540, top: 460, textAlign: "center", transform: `translateX(${sh * 0.3}px)`, fontFamily: FA_UI, fontWeight: 900, fontSize: 36, color: INK, opacity: Math.min(1, iconK(T_BRAND)) }}>دانه‌ی کولا ← کافئین</div>
    </Panel>
  );
};
/** L11: would you try it? the glass with the leaf, «آره» / «نه» */
const PollPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(11) - 0.15, T_END + 0.3, 0.3, 0.3);
  if (a <= 0.01) return null;
  const yes = pop(t, T_TRY - 0.1, 0.4), no = pop(t, T_NO - 0.1, 0.4);
  const cur = 0.5 + 0.5 * Math.sin(t * 3.2);
  const btn = (k: number, x: number, text: string, tone: "gold" | "brick", hot: number) => k > 0.01 && (
    <div dir="rtl" style={{
      position: "absolute", left: x, top: 430, transform: `translate(-50%,-50%) scale(${(0.6 + 0.4 * Math.min(1.1, k)) * (1 + 0.06 * hot)})`, opacity: Math.min(1, k),
      ...(tone === "gold" ? PILL : BPILL), fontFamily: FA_T, fontWeight: 900, fontSize: 48, padding: "4px 34px 12px", borderRadius: 30, whiteSpace: "nowrap",
      border: "3px solid rgba(255,244,234,.85)", boxShadow: `0 12px 30px rgba(0,0,0,.55), 0 0 ${30 * hot}px rgba(255,200,120,.6)`,
    }}>{text}</div>
  );
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <text x={480} y={56} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill="rgba(251,235,203,.85)">کوکاکولای اولیه، با برگِ کوکا</text>
      </svg>
      <BottleImg x={480} y={535 + 5 * Math.sin(t * 1.6)} h={445} t={t} rot={1.5 * Math.sin(t * 1.3)} leaf={1} fizz={0.7} glow={1} />
      {btn(yes, 735, "آره، می‌خورم!", "gold", yes > 0.5 && no > 0.5 ? 1 - cur : 0)}
      {btn(no, 225, "نه، مرسی!", "brick", yes > 0.5 && no > 0.5 ? cur : 0)}
      {no > 0.5 && <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: GOLD, opacity: Math.min(1, no) }}>جوابتو کامنت کن</div>}
    </Panel>
  );
};
const PollTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(11) - 0.1, T_END + 0.1, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, S(11) - 0.1, S(11) + 0.35, BACK), k2 = pop(t, T_READY - 0.1, 0.4);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: a }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 92, lineHeight: 1.15, transform: `scale(${0.8 + 0.2 * k1})`, ...goldText }}>{`برگردی به ${FA(1886)}…`}</div>
      <div style={{ display: "inline-block", marginTop: 14, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 56, padding: "0 32px 8px", borderRadius: 18, opacity: Math.min(1, k2 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k2)})` }}>امتحانش می‌کردی؟</div>
    </div>
  );
};
/** L5: a little sales chart that shoots up */
const SalesChart: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  if (k <= 0.01) return null;
  const u = ramp(t, T_SALE, T_BOMB + 0.3, IO);
  const pts = Array.from({ length: 13 }, (_, i) => { const x = i / 12; const y = x <= u ? Math.pow(x, 3.2) : Math.pow(u, 3.2); return [16 + x * 248, 150 - 120 * y] as const; });
  return (
    <div style={{ position: "absolute", left: 60, top: 1120, width: 290, height: 190, borderRadius: 18, background: "rgba(20,12,6,.9)", border: "1.5px solid rgba(242,184,96,.7)", opacity: Math.min(1, k), transform: `scale(${0.8 + 0.2 * Math.min(1, k)})`, transformOrigin: "0% 100%" }}>
      <svg width={290} height={190} style={{ position: "absolute", inset: 0 }}>
        {[50, 90, 130].map((y) => <line key={y} x1={16} y1={y} x2={270} y2={y} stroke="rgba(242,184,96,.15)" strokeWidth={1} />)}
        <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill="none" stroke="#9BD65A" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(155,214,90,.8))" }} />
        <text x={270} y={182} textAnchor="end" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={24} fill={INK}>فروش</text>
      </svg>
    </div>
  );
};
const Plaque: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, T_STAY - 0.3, T_STAY + 0.15, BACK) * win(t, T_STAY - 0.35, S(11) + 0.1, 0.1, 0.3);
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 540 - 200, top: 990 - 130 + (1 - Math.min(1, k)) * 90, width: 400, height: 250, opacity: Math.min(1, k * 1.5) }}>
      <svg width={400} height={250} viewBox="0 0 400 250">
        <path d="M20,240 L20,70 Q20,14 80,14 L320,14 Q380,14 380,70 L380,240 Z" fill="#8E8A80" stroke="#3a3630" strokeWidth={3} />
        <path d="M34,230 L34,74 Q34,28 84,28 L316,28 Q366,28 366,74 L366,230" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={2} />
        <ellipse cx={200} cy={242} rx={200} ry={10} fill="rgba(0,0,0,.4)" />
        <g transform="translate(200 70) scale(1.2)"><path d={LEAF_D} fill="#5a5650" stroke="#2a2420" strokeWidth={1.6} /><path d="M0,-26 L0,26" stroke="#7a766e" strokeWidth={1.4} /></g>
        <text x={200} y={168} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={58} fill="#2a2420" stroke="rgba(255,255,255,.4)" strokeWidth={1.2}>کوکاکولا</text>
        <text x={200} y={212} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={26} fill="#2a2420">اسمی که برای همیشه موند</text>
      </svg>
    </div>
  );
};

/* ---------- VHS rewind (L2) + glitch (L7) ---------- */
const Rewind: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(2) - 0.15, S(2) + 0.85, 0.08, 0.3);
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
const Glitch: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  if (a <= 0.01) return null;
  const fr = Math.floor(t * 30);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(150,20,10,.45) 100%)" }} />
      {Array.from({ length: 6 }, (_, i) => {
        const y = rnd(fr * 5 + i) * SH, hh = 4 + rnd(fr * 9 + i) * 34;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: hh, background: i % 2 ? `rgba(255,60,40,${0.12 + 0.12 * rnd(fr + i)})` : `rgba(60,220,255,${0.08 + 0.1 * rnd(fr + i)})`, transform: `translateX(${(rnd(fr * 13 + i) - 0.5) * 90}px)` }} />;
      })}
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
          <Img src={staticFile(`v66/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1 + 0.04 * ramp(t, at, at + 4, LIN))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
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
  const cur = ramp(t, a0 + 0.3, T_TAP - 0.05, IO);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.55 * Math.min(1, k)})` }} />
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: Math.min(1, k) }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 88, lineHeight: 1.2, ...goldText }}>فکت‌های تاریخی<br />دوست داری؟</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 48, color: INK, marginTop: 10, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>اگرلوژی رو فالو کن</div>
      </div>
      <div dir="rtl" style={{
        position: "absolute", left: 140, right: 140, top: 1120, height: 150, borderRadius: 75, display: "flex", alignItems: "center", gap: 24, padding: "0 26px",
        background: "rgba(20,12,6,.94)", border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 0 40px rgba(255,186,84,.35)",
        opacity: Math.min(1, k), transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.05 * tap * (1 - done))})`,
      }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, border: `3px solid ${GOLD}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <Img src={staticFile("v66/logo-mark.png")} style={{ width: 66, height: 55 }} />
        </div>
        <div style={{ flex: 1, fontFamily: TAG, fontWeight: 600, fontSize: 44, color: INK, direction: "ltr", textAlign: "right" }}>Agarlogy</div>
        <div style={{
          fontFamily: FA_UI, fontWeight: 900, fontSize: 40, padding: "6px 30px 12px", borderRadius: 40, whiteSpace: "nowrap",
          ...(done > 0.5 ? { background: "transparent", color: GOLD, border: `2.5px solid ${GOLD}` } : { ...PILL, border: "2.5px solid transparent" }),
        }}>{done > 0.5 ? "فالو شد ✓" : "فالو"}</div>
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
    <Img src={staticFile("v66/logo-mark.png")} style={{ width: 90, height: 75, filter: "drop-shadow(0 0 3px rgba(0,0,0,.6))" }} />
    <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 22, letterSpacing: 1.2, color: "#fff", marginTop: 2, textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>Agarlogy</div>
  </div>
);
const KW = ["کوکاکولا", "۱۳۰", "سرخوش", "صبح", "جفتک", "سرحال", "۱۸۸۶", "جان", "پمبرتون", "داروسازِ", "معجونِ", "انرژی‌زا", "خستگی", "سردرد", "وحشی", "کولا", "کافئین", "برگ‌های",
  "داروی", "معجزه‌آسای", "نشاط‌آور", "شیشه", "انرژی‌شون", "بمب", "منفجر", "کودک", "باردار", "معتادِ", "رازِ", "سمی", "کوکا", "کوکائین", "ممنوع", "بیرون", "همیشه", "موندگار", "امتحان", "اگرلوژی"];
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
export const V66_LOOK: number[] = [
  0.0, 0.5, T_BUY + 0.5, T_QUENCH + 0.4, T_HIGH + 0.2, T_ROOM + 0.5, T_MORNING + 0.3, T_KICK + 0.25, T_WHY + 0.3, T_SODA + 0.6, T_FRESH + 0.3,
  S(2) + 0.4, T_1886 + 0.6, T_AMER + 0.4, T_JOHN + 0.5, T_POTION + 0.4, T_HEAD + 0.3, T_WASH + 0.5, S(3) + 0.5, T_WILD + 0.2, T_MIX + 0.3,
  T_KOLA + 0.2, T_CAF + 0.3, T_LEAF + 0.4, T_DRUG + 0.8, T_JOY + 0.4, S(5) + 0.6, T_UP + 0.2, T_ENER5 + 0.5, T_SALE + 0.5, T_BOMB + 0.3,
  T_KID + 0.4, T_SHOP + 0.4, T_ADDICT + 0.4, T_WITHOUT + 0.7, T_STAND + 0.2, T_TOXIC + 0.2, T_PLANT + 0.4, T_COCA + 0.4, T_COCAINE + 0.4,
  T_COCAQ + 0.5, T_BRAND + 0.5, T_COCAINE9 + 0.4, S(10) + 0.4, T_BAN + 0.3, T_PULL + 0.2, T_OUT + 0.4, T_NAME10 + 0.3, T_ADDICT10 + 0.6, T_FOREVER + 0.6, T_STAY + 0.4,
  S(11) + 0.6, T_TRY + 0.4, T_NO + 0.3, T_END + 0.4, T_TAP + 0.4, TOTAL - 0.1,
];
