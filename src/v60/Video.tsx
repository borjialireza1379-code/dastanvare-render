import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import BD from "./borders.json";
import MG from "./mapgeo.json";
import VO from "./vo.json";

// v60 · Agarlogy short · «تریاکِ انگلیسی» (the user's text + Gemini take, tempo 1.25).
// Same look and parts as v59 (satellite map + brown/gold card with archive pictures + literal comic motion):
// grandpa's opium pipe, Britain's tea love and the silver drain, poppies in Bengal and the smuggling boats,
// smoke over China and the opium den (vizier, MP, beggar), Lin Zexu's 20,000 chests on fire, the gunboats and the
// ultimatum (pay or into the feed bag), Hong Kong gift-wrapped to London, then Qajar Iran: wheat → poppies, famine,
// braziers everywhere, the national-sport trophy and the whole country flat-lining into a coma. Self-contained for the GitHub render.
export const V60_FPS = 30;
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const TOTAL = VO.total + 0.4;
export const V60_FRAMES = Math.ceil(TOTAL * V60_FPS);
const SW = 1080, SH = 1920;

const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
if (typeof window !== "undefined") {
  const h = delayRender("v60 fonts");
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
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) { const v = norm(x.w); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } }
  }
  throw new Error(`v60 Wd: "${w}" not in line ${n}`);
};
const wob = (t: number, seed: number) => 0.6 * Math.sin(t * 0.9 + seed) + 0.4 * Math.sin(t * 0.53 + seed * 2.1);
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const count = (t: number, at: number, from: number, to: number, dur = 1.0, step = 1) =>
  FAN(Math.round((from + (to - from) * ramp(t, at, at + dur, Easing.out(Easing.cubic))) / step) * step);

/* ---------- map ---------- */
const MAP_W = MG.W, MAP_H = MG.H;
type LL = [number, number];
type Pt = { x: number; y: number };
const proj = (lon: number, lat: number): Pt => ({ x: (lon - MG.LON0) * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) });
const pl = (ll: LL) => proj(ll[0], ll[1]);
const C: Record<string, LL> = {
  london: [-0.13, 51.51], canton: [113.26, 23.13], humen: [113.67, 22.82], hk: [114.17, 22.3], beijing: [116.4, 39.9],
  patna: [85.14, 25.6], calcutta: [88.36, 22.57], singapore: [103.8, 1.3], tehran: [51.39, 35.69], isfahan: [51.67, 32.65],
  bushehr: [50.84, 28.97], china_c: [105, 33.5], iran_c: [54.6, 32.6], india_c: [79, 22.5], sea: [114.6, 20.9],
};
const mp = (c: string) => pl(C[c]);
const PTS = BD.pts as Record<"china" | "bengal" | "iran", LL[]>;
const ROUTE: LL[] = [[88.36, 22.57], [89.6, 20.6], [91.5, 15], [95.5, 9], [98.3, 6.2], [100.3, 3.4], [103.6, 1.25], [105.5, 3], [108.5, 8], [111.5, 14], [113.6, 20.2], [113.5, 22.5]];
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
const T_PIPE = Wd(0, "تریاک"), T_GRANDPA = Wd(0, "بابابزرگت");
const T_ENG1 = Wd(1, "انگلیس"), T_WITH = Wd(1, "باهاش"), T_EMP = Wd(1, "امپراتوری"), T_300 = Wd(1, "۳۰۰"), T_ADDICT = Wd(1, "معتاد"), T_FANA = Wd(1, "فنا");
const T_LOVE = Wd(2, "کشته‌مرده‌ی"), T_TEA = Wd(2, "چای"), T_CHINA2 = Wd(2, "چین");
const T_SAY = Wd(3, "می‌گفتن"), T_SILVER = Wd(3, "نقره");
const T_TREAS = Wd(4, "خزانه"), T_EMPTY = Wd(4, "ته"), T_SAID = Wd(4, "گفت");
const T_INDIA = Wd(5, "هند"), T_HEAPS = Wd(5, "خروار"), T_FREE = Wd(5, "مفت"), T_SMUG = Wd(5, "قاچاقی"), T_MARKET = Wd(5, "بازار");
const T_BLINK = Wd(6, "چشم"), T_VIZIER = Wd(6, "وزیر"), T_MP = Wd(6, "نماینده"), T_BEGGAR = Wd(6, "گدای"), T_FELL = Wd(6, "افتادن"), T_MANQAL = Wd(6, "منقل"), T_HIGH = Wd(6, "خماری");
const T_SHAH = Wd(7, "شاه"), T_RUIN = Wd(7, "گا"), T_JUNK = Wd(7, "سوزنی");
const T_LIN = Wd(8, "لین"), T_SENT = Wd(8, "فرستاد"), T_20 = Wd(8, "۲۰"), T_FIRE = Wd(8, "آتیش");
const T_SHAME = Wd(9, "شرمنده"), T_SHIPS = Wd(9, "ناوهای"), T_ATTACK = Wd(9, "حمله");
const T_HOW = Wd(10, "غلط"), T_PAY = Wd(10, "غرامتشو"), T_SACK = Wd(10, "توبره");
const T_WAR = Wd(11, "جنگ‌های"), T_LOST = Wd(11, "شکست"), T_MONEY = Wd(11, "پول"), T_HK = Wd(11, "هنگ‌کنگ"), T_GIFT = Wd(11, "دستی"), T_TOENG = Wd(11, "انگلیس");
const T_IRAN = Wd(12, "کشور");
const T_BRIT = Wd(13, "اینگلیسیا"), T_QAJAR = Wd(13, "قاجار"), T_BRAIN = Wd(13, "مخ"), T_WHEAT = Wd(13, "گندم"), T_FORGET = Wd(13, "بی‌خیال"), T_PLANT = Wd(13, "تریاک"), T_CASH = Wd(13, "پول");
const T_RESULT = S(14);
const T_CHEAP = Wd(15, "ارزون"), T_FAMINE = Wd(15, "قحطی"), T_BREAD = Wd(15, "نون"), T_MQ2 = Wd(15, "منقل"), T_EVERY = Wd(15, "همه‌جا");
const T_SPORT = Wd(16, "ورزش");
const T_NASER = Wd(17, "ناصرالدین"), T_PALACE = Wd(17, "کاخ"), T_QALYAN = Wd(17, "قلیون"), T_ALL = Wd(17, "کل"), T_COMA = Wd(17, "کما");
const LAST = LINES.length - 1;
const T_FOLLOW = Wd(LAST, "دنبال");

/* ---------- cards ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type CardD = { from: number; to: number; pill: string; name: string; fs: number; sub: string; img: string; pos: string; zoom?: number; nameAt: number; rows: RowD[] };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF9C78" }}>{children}</span>;
const CARDS: CardD[] = [
  {
    from: S(2), to: S(5), pill: "اول ماجرا", name: "چای و نقره", fs: 100, sub: "بندر کانتون · چین", img: "canton.jpg", pos: "66% 58%", zoom: 1.25, nameAt: S(2) + 0.15,
    rows: [
      { label: "انگلیس می‌خواست:", at: T_TEA, val: () => <G>چای!</G> },
      { label: "چین می‌خواست:", at: T_SILVER, val: () => <G>فقط نقره</G> },
      { label: "خزانه‌ی انگلیس:", at: T_EMPTY, val: () => <R>ته کشید!</R> },
    ],
  },
  {
    from: S(5), to: S(6), pill: "نقشه‌ی انگلیس", name: "تریاکِ هندی", fs: 96, sub: "کمپانی هند شرقی · بنگال", img: "patna.jpg", pos: "42% 45%", zoom: 1.15, nameAt: S(5) + 0.15,
    rows: [
      { label: "تولید:", at: T_HEAPS, val: () => <G>خروار خروار</G> },
      { label: "قیمت:", at: T_FREE, val: () => <G>مفت!</G> },
      { label: "مقصد:", at: T_SMUG, val: () => <>چین، <R>قاچاقی</R></> },
    ],
  },
  {
    from: S(6), to: S(7), pill: "نتیجه", name: "چینِ خمار", fs: 100, sub: "دهه‌ی ۱۸۳۰ · از وزیر تا گدا", img: "smokers.jpg", pos: "44% 58%", zoom: 1.2, nameAt: S(6) + 0.15,
    rows: [
      { label: "سرعت:", at: T_BLINK, val: () => <G>یه چشم به هم زدن</G> },
      { label: "وضعیت:", at: T_HIGH, val: () => <G>خمار!</G> },
    ],
  },
  {
    from: S(7), to: S(8), pill: "شاه چین", name: "داوگوانگ", fs: 100, sub: "امپراتور چینگ · ۱۸۲۰ تا ۱۸۵۰", img: "daoguang.jpg", pos: "50% 6%", zoom: 1.9, nameAt: T_SHAH,
    rows: [
      { label: "مملکت:", at: T_RUIN, val: () => <R>نابود!</R> },
      { label: "مردم:", at: T_JUNK, val: () => <G>سوزنی و تریاکی</G> },
    ],
  },
  {
    from: S(8), to: S(9), pill: "مأمور ویژه", name: "لین زکسو", fs: 100, sub: "کمیسر امپراتور · کانتون ۱۸۳۹", img: "lin.jpg", pos: "50% 28%", nameAt: T_LIN,
    rows: [
      { label: "مأموریت:", at: T_SENT, val: () => <G>نابودی تریاک</G> },
      { label: "صندوق:", at: T_20, val: (t) => <>بیش از <G>{count(t, T_20, 0, 20000, 0.9, 100)}</G></> },
    ],
  },
  {
    from: S(9), to: S(12), pill: "جنگ تریاک", name: "جنگ تریاک", fs: 100, sub: "۱۸۳۹ تا ۱۸۴۲ · کشتی نمسیس", img: "nemesis.jpg", pos: "60% 50%", nameAt: S(9) + 0.15,
    rows: [
      { label: "شرمندگی انگلیس:", at: T_SHAME, val: () => <R>{FA(0)}٪</R> },
      { label: "غرامت:", at: T_MONEY, val: () => <><G>{FA(21)} میلیون</G> دلار نقره</> },
      { label: "هنگ‌کنگ:", at: T_HK, val: () => <R>مال انگلیس!</R> },
    ],
  },
  {
    from: S(12), to: S(16), pill: "کشور خودمون", name: "ایرانِ قاجار", fs: 96, sub: "دهه‌ی ۱۸۶۰ و ۱۸۷۰", img: "pod.jpg", pos: "50% 34%", nameAt: S(12) + 0.15,
    rows: [
      { label: "به جای گندم:", at: T_PLANT, val: () => <G>تریاک</G> },
      { label: "قحطی بزرگ:", at: T_FAMINE, val: () => <R>{FA(1870)} تا {FA(1872)}</R> },
      { label: "منقل و بافور:", at: T_EVERY, val: () => <G>همه‌جا!</G> },
    ],
  },
  {
    from: S(16), to: S(18), pill: "شاه قاجار", name: "ناصرالدین شاه", fs: 82, sub: "۱۸۴۸ تا ۱۸۹۶", img: "naser.jpg", pos: "50% 24%", nameAt: T_NASER,
    rows: [
      { label: "ورزش ملی:", at: T_SPORT, val: () => <G>تریاک‌کشی</G> },
      { label: "مملکت:", at: T_COMA, val: () => <R>رفت تو کما!</R> },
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
const IRAN_BOX: LL[] = [[44.5, 39.5], [63, 39.5], [44.5, 25.3], [63, 25.3]];
const CHINA_BOX: LL[] = [[98, 41], [122, 41], [100, 22], [118, 21]];
const INDIA_BOX: LL[] = [[77, 28.5], [90, 28.5], [79, 20.5], [90, 20.5]];
const KEYS: Key[] = (() => {
  const P = (...cs: string[]) => cs.map(mp);
  const B = (b: LL[]) => b.map(pl);
  const k: Key[] = [];
  const add = (...ks: Key[]) => k.push(...ks);
  const wide = (t: number, e = WHIP) => frame(P("london", "canton", "beijing", "singapore"), t, e, 0.3, 40);
  const h0 = frame(B(IRAN_BOX), 0, LIN, 0.75);
  add(h0, hold(h0, S(1) - 0.25, 1.06));
  const w1 = wide(S(1) + 0.4);
  add(w1, hold(w1, S(2) - 0.2, 1.05));
  const l0 = frame(P("london"), S(2) + 0.4, WHIP, 0.9);
  add(l0, hold(l0, T_CHINA2 - 0.25, 1.05));
  const w2 = wide(T_CHINA2 + 0.45, IO);
  add(w2, hold(w2, S(4) - 0.2, 1.04));
  const l1 = frame(P("london"), S(4) + 0.4, WHIP, 0.95);
  add(l1, hold(l1, S(5) - 0.25, 1.05));
  const i0 = frame(B(INDIA_BOX), S(5) + 0.45, WHIP, 0.75);
  add(i0, hold(i0, T_SMUG - 0.25, 1.04));
  const r1 = frame(P("calcutta", "singapore", "canton"), T_SMUG + 0.5, IO, 0.6, 120);
  add(r1, hold(r1, S(6) - 0.25, 1.03));
  const c0 = frame(B(CHINA_BOX), S(6) + 0.4, IO, 0.6, 90);
  add(c0, hold(c0, S(8) - 0.25, 1.06));
  const b0 = frame(P("beijing", "humen"), S(8) + 0.4, IO, 0.8);
  add(b0, hold(b0, T_20 - 0.35, 1.03));
  const hm = frame(P("humen"), T_20 + 0.15, IO, 1.5);
  add(hm, hold(hm, S(9) - 0.25, 1.05));
  const sh = frame([pl([112.2, 23.3]), pl([116.6, 20.4])], S(9) + 0.4, IO, 1.8, 80);
  add(sh, hold(sh, T_MONEY - 0.3, 1.06));
  const w3 = wide(T_MONEY + 0.45, IO);
  add(w3, hold(w3, S(12) - 0.2, 1.04));
  const ir = frame(B(IRAN_BOX), S(12) + 0.45, WHIP, 0.75);
  add(ir, hold(ir, T_PALACE - 0.3, 1.08));
  const tp = frame([pl([47.5, 38.5]), pl([56, 32.5])], T_PALACE + 0.2, IO, 1.0);
  add(tp, hold(tp, T_QALYAN - 0.3, 1.03));
  const ir2 = frame(B(IRAN_BOX), T_QALYAN + 0.25, IO, 0.75);
  add(ir2, hold(ir2, S(LAST) - 0.1, 1.04));
  const e0 = wide(S(LAST) + 0.7, IO);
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
  const hw = SW / 2 / s;
  const x = cl(k.x, hw, MAP_W - hw);
  const full = MAP_H * s;
  if (full >= SH) {
    const hh = SH / 2 / s, slack = TOP_SLACK / s;
    return { cam: { s, x, y: cl(k.y, Math.min(hh - slack, MAP_H - hh), MAP_H - hh) }, h: SH, top: 0 };
  }
  // the map is shorter than the screen: slide the band so the key's centre lands mid-screen (map top never under the card)
  const top = cl(SH / 2 - k.y * s, 1240 - full, 640);
  return { cam: { s, x, y: MAP_H / 2 }, h: full, top };
};

const PANELS = [
  { a: T_VIZIER - 0.4, b: S(7) - 0.1 },
  { a: S(10) - 0.15, b: S(11) - 0.05 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- component ---------- */
export const V60: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / V60_FPS;
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / V60_FPS).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 6 * wob(t * 0.15, 1), y: 6 * wob(t * 0.15, 4) };
  const atP = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: top + h / 2 + (p.y - cam.y) * cam.s + dr.y });
  const at = (c: string): Pt => atP(mp(c));
  const atL = (ll: LL): Pt => atP(pl(ll));
  const pa = panelA(t);
  const dim = 1 - 0.9 * pa;
  const endA = ramp(t, S(LAST) + 0.2, S(LAST) + 0.7);

  type Ch = { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" };
  const chips: Ch[] = [];
  const dots: { p: Pt; k: number; pulse: number; tone?: "brick" }[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tone?: "brick") => {
    if (t < a0 - 0.15 || t > a1 + 0.05) return;
    chips.push({ key, p, text, an, k: ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)), big, tone });
  };

  /* country looks */
  const ukA = Math.max(win(t, T_ENG1 - 0.1, S(2) - 0.1), win(t, S(2) + 0.2, S(5) - 0.2), win(t, T_MONEY + 0.2, S(12) - 0.1), endA);
  const chA = Math.max(win(t, T_EMP - 0.1, S(2) - 0.1), win(t, T_SAY - 0.2, S(4) - 0.2), win(t, S(5) + 0.1, S(12) - 0.1), endA);
  const chRed = Math.max(win(t, T_RUIN - 0.1, S(8) - 0.2, 0.2, 0.4) * (0.65 + 0.35 * Math.sin(t * 9)), win(t, T_LOST - 0.1, T_MONEY + 0.4, 0.2, 0.4), win(t, T_FANA - 0.1, S(2) - 0.1, 0.2, 0.3));
  const inA = Math.max(win(t, T_INDIA - 0.2, S(6) - 0.1), 0.7 * endA);
  const irA = Math.max(win(t, -0.3, S(1) + 0.3), win(t, S(12) - 0.1, S(LAST) + 0.4), endA);
  const coma = ramp(t, T_COMA - 0.1, T_COMA + 0.6, IO) * (1 - ramp(t, S(LAST) + 0.2, S(LAST) + 0.8));
  const famine = win(t, T_FAMINE - 0.1, T_SPORT - 0.3, 0.4, 0.5);
  const hkA = Math.max(win(t, T_HK - 0.1, S(12) - 0.1), endA * 0.8);
  const sw = 2.6 / cam.s;
  const country = (id: string, a: number, rgb: string, stroke: string, fillA: number) =>
    a > 0.01 ? (
      <path key={id} d={(BD.countries as Record<string, string>)[id]} fill={`rgba(${rgb},${fillA * a})`} stroke={stroke} strokeOpacity={a} strokeWidth={sw * 1.15} strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 ${sw * 3}px rgba(${rgb},${0.55 * a}))` }} />
    ) : null;
  const mixRGB = (a: number[], b: number[], u: number) => a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(",");
  const chRGB = mixRGB([255, 196, 84], [224, 92, 58], cl(chRed));
  const irRGB = mixRGB(mixRGB([255, 196, 84], [150, 60, 40], famine * 0.7).split(",").map(Number), [150, 150, 150], coma);

  /* dots + chips per scene */
  if (t < S(2) + 0.1) {
    chip("eng1", at("london"), "انگلیس", "r", T_ENG1, S(2) - 0.05, 1, "brick");
    chip("emp", at("china_c"), "امپراتوری چین", "c", T_EMP, T_300 - 0.05, 1);
    if (t > T_300 - 0.15) chips.push({ key: "300", p: at("china_c"), text: `${count(t, T_300, 0, 300, 0.7)} میلیون نفر`, an: "c", k: ramp(t, T_300 - 0.1, T_300 + 0.25, BACK) * (1 - ramp(t, T_ADDICT - 0.2, T_ADDICT + 0.1)), big: 1 });
    chip("addict", at("china_c"), "معتاد!", "c", T_ADDICT, T_FANA - 0.05, 1);
  }
  if (t > S(2) - 0.2 && t < S(5)) {
    dots.push({ p: at("london"), k: win(t, S(2) + 0.2, S(5) - 0.15), pulse: ((t - S(2)) % 1.6) / 0.9, tone: "brick" });
    chip("eng2", at("london"), "انگلیس", "d", S(2) + 0.35, T_CHINA2 - 0.1, 1, "brick");
    chip("canton", at("canton"), "کانتون", "l", T_CHINA2 + 0.4, S(3) + 0.1, 0);
    chip("say", at("canton"), "چای می‌خوای؟ فقط نقره!", "l", T_SAY, S(4) - 0.15, 1);
    dots.push({ p: at("canton"), k: win(t, T_CHINA2 + 0.3, S(4) - 0.15), pulse: ((t - S(2)) % 1.6) / 0.9 });
    chip("treas", at("london"), "خزانه‌ی نقره", "d", S(4) + 0.5, T_SAID - 0.1, 0);
    chip("wait", at("london"), "وایسا تا بهت بدم!", "d", T_SAID, S(5) - 0.15, 1, "brick");
  }
  if (t > S(5) - 0.2 && t < S(6) + 0.2) {
    chip("india", at("india_c"), "هند انگلیس", "c", T_INDIA, T_FREE - 0.05, 1, "brick");
    chip("free", at("patna"), "مفت!", "u", T_FREE, T_SMUG + 0.1, 1);
    chip("smug", atP(routeAt(0.42)), "قاچاق!", "c", T_SMUG + 0.35, S(6) - 0.1, 1, "brick");
    chip("cn5", at("canton"), "بازار چین", "u", T_MARKET, S(6) - 0.1, 1);
    dots.push({ p: at("calcutta"), k: win(t, T_INDIA, S(6) - 0.1), pulse: ((t - T_INDIA) % 1.4) / 0.9, tone: "brick" });
    dots.push({ p: at("canton"), k: win(t, T_SMUG + 0.3, S(6) - 0.1), pulse: ((t - T_SMUG) % 1.4) / 0.9 });
  }
  if (t > S(8) - 0.2 && t < S(9) + 0.2) {
    chip("pk", at("beijing"), "پکن", "u", S(8) + 0.3, T_20 - 0.2, 0);
    const bj = at("beijing"), hm = at("humen"), u = ramp(t, T_SENT, T_SENT + 0.8, IO);
    chip("lin", { x: bj.x + (hm.x - bj.x) * u, y: bj.y + (hm.y - bj.y) * u }, "لین زکسو", "l", T_SENT, T_20 - 0.1, 1);
    dots.push({ p: at("beijing"), k: win(t, S(8) + 0.2, T_20 - 0.3), pulse: ((t - S(8)) % 1.4) / 0.9 });
    dots.push({ p: at("humen"), k: win(t, T_SENT + 0.6, T_20 - 0.3), pulse: ((t - T_SENT) % 1.4) / 0.9 });
  }
  if (t > S(9) - 0.2 && t < S(12)) {
    chip("navy", atL([114.6, 20.5]), "ناوهای انگلیس", "d", T_SHIPS + 0.3, T_ATTACK + 0.8, 1, "brick");
    chip("war", at("canton"), "جنگ تریاک", "u", T_WAR, T_LOST - 0.05, 1, "brick");
    chip("hk", at("hk"), "هنگ‌کنگ", "l", T_HK, S(12) - 0.1, 1);
    if (t > T_HK - 0.2) dots.push({ p: at("hk"), k: win(t, T_HK - 0.1, S(12) - 0.1), pulse: ((t - T_HK) % 1.0) / 0.8 });
    dots.push({ p: at("london"), k: win(t, T_MONEY + 0.3, S(12) - 0.1), pulse: ((t - T_MONEY) % 1.4) / 0.9, tone: "brick" });
  }
  if (t > S(12) - 0.2 && t < S(LAST)) {
    chip("iran", at("iran_c"), "ایران", "c", T_IRAN - 0.1, S(13) + 0.2, 1);
    chip("brit", at("bushehr"), "انگلیس", "d", T_BRIT, T_BRAIN + 0.3, 1, "brick");
    chip("qajar", at("tehran"), "تهرانِ قاجار", "u", T_QAJAR, T_WHEAT - 0.1, 0);
    chip("cheap", at("isfahan"), "قیمت تریاک: ارزون!", "c", T_CHEAP - 0.1, T_FAMINE - 0.05, 1);
    chip("famine", at("iran_c"), "قحطی بزرگ", "c", T_FAMINE, T_MQ2 - 0.1, 1, "brick");
    chip("palace", at("tehran"), "کاخ گلستان", "u", T_PALACE, T_QALYAN - 0.05, 1);
    dots.push({ p: at("tehran"), k: win(t, T_PALACE - 0.1, T_QALYAN), pulse: ((t - T_PALACE) % 1.2) / 0.9 });
  }
  if (endA > 0) for (const c of ["london", "patna", "canton", "tehran"]) dots.push({ p: at(c), k: endA * 0.95, pulse: ((t - S(LAST)) % 1.8) / 1.0, tone: c === "london" ? "brick" : undefined });

  const mapTop = top + h / 2 - cam.y * cam.s;
  const edge = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - Math.max(560, top, mapTop)) / 120) * cl((Math.min(1460, top + h) - p.y) / 120);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * edge(body(c)) * dim })).filter((c) => c.k > 0.01);
  const band = cl((SH - h) / 160);
  const k01 = cl((cam.s - 0.25) / 0.6); // icon size follows the zoom a little

  /* layers drawn in screen space */
  const lon = at("london"), cn = at("canton");
  const smoke = Math.max(win(t, T_ADDICT - 0.1, S(2) - 0.05, 0.3, 0.4) * 0.8, win(t, T_BLINK - 0.15, T_20 + 0.1, 0.3, 0.5) * (0.5 + 0.3 * ramp(t, T_JUNK - 0.1, T_JUNK + 0.5)));
  const smokeT0 = t < S(3) ? T_ADDICT - 0.1 : T_BLINK - 0.15;
  const cnMap = mp("canton");

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {country("uk", ukA, "224,92,58", "#FFC2A8", 0.22)}
          {country("india", inA, "224,92,58", "#FFC2A8", 0.2)}
          {country("china", chA, chRGB, "#fff", 0.14 + 0.14 * cl(chRed))}
          {country("iran", irA, irRGB, "#fff", 0.16 + 0.2 * famine)}
          {country("hk", hkA, "255,214,140", "#fff", 0.8)}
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
          {/* opium smoke over China («معتاد کرد», «تو یه چشم به هم زدن») */}
          {smoke > 0.01 && PTS.china.map((ll, i) => {
            const m = pl(ll);
            const d = Math.hypot(m.x - cnMap.x, m.y - cnMap.y);
            const k = ramp(t, smokeT0 + d / 2600, smokeT0 + d / 2600 + 0.35);
            if (k <= 0) return null;
            const p = atP({ x: m.x + 18 * Math.sin(t * 0.5 + i), y: m.y + 10 * Math.cos(t * 0.4 + i * 1.3) });
            const r = (70 + 30 * rnd(i)) * cam.s * (0.6 + 0.4 * k);
            return <circle key={i} cx={p.x} cy={p.y} r={r} fill="url(#v60smoke)" opacity={smoke * k} />;
          })}
          {/* 300 million people, then addicted */}
          {t > T_300 - 0.1 && t < S(2) + 0.2 && PTS.china.flatMap((ll, i) => [0, 1, 2].map((j) => {
            const n = i * 3 + j;
            const ti = T_300 - 0.05 + (n / 246) * 0.7;
            const k = ramp(t, ti, ti + 0.15) * (1 - ramp(t, S(2) - 0.2, S(2) + 0.1));
            if (k <= 0) return null;
            const ad = ramp(t, T_ADDICT - 0.1 + rnd(n) * 0.4, T_ADDICT + 0.3 + rnd(n) * 0.4);
            const m = pl(ll);
            const p = atP({ x: m.x + (rnd(n * 7) - 0.5) * 70 + ad * 8 * Math.sin(t * 2.5 + n), y: m.y + (rnd(n * 11) - 0.5) * 70 + ad * 5 * Math.cos(t * 2 + n) });
            return <circle key={n} cx={p.x} cy={p.y} r={2.8} fill={ad > 0.5 ? "#CDBBDD" : "#FFDCA0"} opacity={(0.6 + 0.4 * Math.sin(t * 3 + n)) * k} />;
          }))}
          {/* the hook line: a long brick line from London to China («باهاش») */}
          {t > T_WITH - 0.1 && t < S(2) && <Arc a={lon} b={at("china_c")} p={ramp(t, T_WITH - 0.05, T_WITH + 0.6, IO)} alpha={win(t, T_WITH - 0.1, S(2) - 0.05)} tone="brick" />}
          {/* tea to London, silver to Canton */}
          {t > T_TEA - 0.2 && t < S(4) && (
            <>
              <Arc a={cn} b={lon} p={ramp(t, T_CHINA2 + 0.3, T_CHINA2 + 0.9, IO)} alpha={0.7 * win(t, T_CHINA2 + 0.3, S(4) - 0.1)} />
              <Flow a={cn} b={lon} t={t} t0={T_CHINA2 + 0.6} t1={S(4) - 0.1} n={7} dur={2.2} sym="v60tea" size={42} />
              <Flow a={lon} b={cn} t={t} t0={T_SILVER - 0.5} t1={S(4) - 0.1} n={9} dur={1.6} sym="v60coin" size={30} />
            </>
          )}
          {/* Bengal poppies + the opium chests */}
          {t > T_INDIA && t < S(6) + 0.3 && PTS.bengal.map((ll, i) => {
            const ti = T_INDIA + 0.15 + (i / PTS.bengal.length) * 0.9;
            const k = ramp(t, ti, ti + 0.3, BACK) * (1 - ramp(t, S(6) - 0.2, S(6) + 0.2));
            if (k <= 0.01) return null;
            const p = atL([ll[0] + (rnd(i) - 0.5) * 0.6, ll[1] + (rnd(i + 9) - 0.5) * 0.5]);
            const sz = (26 + 10 * k01) * k;
            return <use key={i} href="#v60poppy" x={p.x - sz / 2} y={p.y - sz / 2} width={sz} height={sz} transform={`rotate(${20 * Math.sin(t * 1.4 + i)} ${p.x} ${p.y})`} />;
          })}
          {t > T_FREE - 0.3 && t < S(6) + 0.3 && Array.from({ length: 10 }, (_, i) => {
            const row = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3, col = i < 4 ? i : i < 7 ? i - 4 : i < 9 ? i - 7 : 0;
            const ti = T_HEAPS + 0.2 + i * 0.07;
            const u = ramp(t, ti, ti + 0.35, Easing.bounce) * (1 - ramp(t, S(6) - 0.2, S(6) + 0.2));
            if (u <= 0) return null;
            const p = at("calcutta");
            const x = p.x - 60 + col * 34 + row * 17, y = p.y + 40 - row * 24 - (1 - u) * 120;
            return <use key={i} href="#v60chest" x={x - 18} y={y - 14} width={36} height={28} opacity={Math.min(1, u * 2)} />;
          })}
          {/* the smuggling boats Calcutta → Canton */}
          {t > T_SMUG - 0.1 && t < S(6) + 0.2 && (
            <g opacity={win(t, T_SMUG - 0.1, S(6) + 0.1, 0.2, 0.3)}>
              <polyline points={Array.from({ length: 61 }, (_, i) => { const q = atP(routeAt((i / 60) * ramp(t, T_SMUG, T_MARKET + 0.2, IO))); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(" ")}
                fill="none" stroke="#FFB79A" strokeWidth={3} strokeDasharray="10 9" style={{ filter: "drop-shadow(0 0 5px rgba(208,100,63,.9))" }} />
              {[0, 1, 2].map((i) => {
                const u = ramp(t, T_SMUG + 0.1 + i * 0.25, T_MARKET + 0.3 + i * 0.25, IO);
                const q = atP(routeAt(u)), q2 = atP(routeAt(Math.min(1, u + 0.01)));
                return <use key={i} href="#v60boat" x={q.x - 30} y={q.y - 34 + 3 * Math.sin(t * 4 + i)} width={60} height={46} transform={q2.x < q.x ? `scale(-1 1) translate(${-2 * q.x} 0)` : undefined} />;
              })}
            </g>
          )}
          {/* Lin travels Beijing → Canton */}
          {t > T_SENT - 0.1 && t < T_20 && (() => {
            const a = at("beijing"), b = at("humen");
            const u = ramp(t, T_SENT, T_SENT + 0.8, IO);
            return (
              <g opacity={win(t, T_SENT - 0.1, T_20, 0.2, 0.3)}>
                <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * u} y2={a.y + (b.y - a.y) * u} stroke="#FFE2A6" strokeWidth={4} strokeDasharray="12 10" style={{ filter: "drop-shadow(0 0 6px rgba(255,190,80,.9))" }} />
                <circle cx={a.x + (b.x - a.x) * u} cy={a.y + (b.y - a.y) * u} r={10} fill="#fff4d6" stroke="#8a5520" strokeWidth={2} />
              </g>
            );
          })()}
          {/* 20,000 chests at Humen, then the fire */}
          {t > T_20 - 0.1 && t < S(9) + 0.2 && (() => {
            const p = at("humen");
            const a = win(t, T_20 - 0.1, S(9) + 0.1, 0.1, 0.35);
            return (
              <g opacity={a}>
                {Array.from({ length: 40 }, (_, i) => {
                  const r = Math.floor(i / 8), c = i % 8;
                  const ti = T_20 + 0.05 + i * 0.018;
                  const u = ramp(t, ti, ti + 0.3, Easing.bounce);
                  if (u <= 0) return null;
                  const x = p.x - 150 + c * 40 + (r % 2) * 20, y = p.y + 90 - r * 30 - (1 - u) * 140;
                  const fk = ramp(t, T_FIRE - 0.1 + rnd(i) * 0.5, T_FIRE + 0.2 + rnd(i) * 0.5);
                  return (
                    <g key={i}>
                      <use href="#v60chest" x={x - 18} y={y - 14} width={36} height={28} opacity={1 - 0.45 * fk} />
                      {fk > 0 && <use href="#v60flame" x={x - 13} y={y - 34 - 4 * Math.sin(t * 9 + i)} width={26 * fk} height={(30 + 6 * Math.sin(t * 11 + i * 2)) * fk} />}
                    </g>
                  );
                })}
                {t > T_FIRE && Array.from({ length: 12 }, (_, i) => {
                  const u = ((t - T_FIRE) * 0.6 + i / 12) % 1;
                  return <circle key={i} cx={p.x - 130 + (i % 6) * 55 + 20 * Math.sin(t + i)} cy={p.y - 20 - u * 220} r={20 + u * 45} fill="url(#v60smoke)" opacity={(1 - u) * ramp(t, T_FIRE, T_FIRE + 0.5)} />;
                })}
              </g>
            );
          })()}
          {/* the gunboats line up and attack */}
          {t > T_SHIPS - 0.2 && t < T_MONEY + 0.2 && (() => {
            const base = atL([114.6, 20.95]);
            const a = win(t, T_SHIPS - 0.2, T_MONEY + 0.1, 0.2, 0.3) * (1 - 0.92 * win(t, S(10) - 0.15, S(11) - 0.05, 0.3, 0.3));
            return (
              <g opacity={a}>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const u = ramp(t, T_SHIPS + i * 0.13, T_SHIPS + 0.55 + i * 0.13, OUT);
                  const x = base.x - 190 + (i % 3) * 150 + Math.floor(i / 3) * 70 + (1 - u) * 900, y = base.y + Math.floor(i / 3) * 85 - 50;
                  return <use key={i} href="#v60ship" x={x - 58} y={y - 64 + 3 * Math.sin(t * 3 + i)} width={116} height={96} />;
                })}
                {[[[113.9, 21.4], [113.66, 22.7]], [[114.6, 21.3], [113.4, 22.95]], [[115.3, 21.5], [114.15, 22.4]]].map((ab, i) => {
                  const t0 = (t < T_WAR - 0.3 ? T_ATTACK : T_WAR) - 0.05 + i * 0.15;
                  return <WarArrow key={i} a={atL(ab[0] as LL)} b={atL(ab[1] as LL)} p={ramp(t, t0, t0 + 0.6, IO)} alpha={win(t, t0, t0 + 1.8, 0.1, 0.5)} />;
                })}
                {[0, 1, 2, 3].map((i) => {
                  const t0 = (t < T_WAR - 0.3 ? T_ATTACK : T_WAR) + i * 0.17;
                  const u = ramp(t, t0, t0 + 0.9, LIN);
                  if (u <= 0 || u >= 1) return null;
                  return <circle key={i} cx={base.x - 170 + i * 110} cy={base.y - 40 - u * 30} r={14 + u * 36} fill="url(#v60smoke)" opacity={1 - u} />;
                })}
              </g>
            );
          })()}
          {/* paying back: silver China → London, Hong Kong gift-wrapped */}
          {t > T_MONEY && t < S(12) && (
            <>
              <Arc a={cn} b={lon} p={ramp(t, T_MONEY + 0.2, T_MONEY + 0.8, IO)} alpha={0.7 * win(t, T_MONEY + 0.2, S(12) - 0.1)} tone="brick" />
              <Flow a={cn} b={lon} t={t} t0={T_MONEY + 0.4} t1={S(12) - 0.1} n={10} dur={1.5} sym="v60coin" size={30} />
              {(() => {
                const hk = at("hk");
                const u = ramp(t, T_GIFT - 0.15, T_TOENG + 0.25, IO);
                const q = arcPt(hk, lon, u);
                const k = ramp(t, T_HK + 0.05, T_HK + 0.35, BACK);
                const land = ramp(t, T_TOENG + 0.2, T_TOENG + 0.5, BACK);
                return (
                  <g opacity={win(t, T_HK, S(12) - 0.05, 0.2, 0.3)}>
                    <circle cx={hk.x} cy={hk.y} r={16 + 10 * Math.sin(t * 5)} fill="none" stroke="rgba(255,226,160,.9)" strokeWidth={3} />
                    <use href="#v60gift" x={q.x - 28 * k * (1 + 0.3 * land)} y={q.y - 30 * k * (1 + 0.3 * land) - 6 * Math.sin(u * Math.PI)} width={56 * k * (1 + 0.3 * land)} height={58 * k * (1 + 0.3 * land)}
                      transform={`rotate(${Math.sin(u * Math.PI * 3) * 14} ${q.x} ${q.y})`} />
                  </g>
                );
              })()}
            </>
          )}
          {/* Iran: wheat → poppies (+ money) → braziers → qalyans */}
          {t > T_BRIT && t < S(LAST) + 0.2 && PTS.iran.map((ll, i) => {
            const p0 = atL(ll);
            const p = { x: p0.x + (rnd(i * 3) - 0.5) * 18, y: p0.y + (rnd(i * 5) - 0.5) * 16 };
            const sz = 30 + 8 * k01;
            const out: React.ReactNode[] = [];
            const wIn = ramp(t, T_BRIT + 0.3 + i * 0.012, T_BRIT + 0.6 + i * 0.012, BACK);
            const wOut = ramp(t, T_FORGET - 0.2 + rnd(i) * 0.5, T_FORGET + 0.4 + rnd(i) * 0.5, Easing.in(Easing.quad));
            if (wIn > 0 && wOut < 1) out.push(<use key="w" href="#v60wheat" x={p.x - sz * 0.33} y={p.y - sz * 0.6 - wOut * 120} width={sz * 0.66 * wIn} height={sz * wIn} opacity={1 - wOut} transform={`rotate(${8 * Math.sin(t * 1.6 + i) + wOut * 60 * (rnd(i) - 0.5)} ${p.x} ${p.y})`} />);
            const pIn = ramp(t, T_PLANT - 0.1 + rnd(i + 3) * 0.6, T_PLANT + 0.2 + rnd(i + 3) * 0.6, BACK);
            const pOut = ramp(t, T_MQ2 - 0.1 + rnd(i + 5) * 0.4, T_MQ2 + 0.2 + rnd(i + 5) * 0.4);
            if (pIn > 0 && pOut < 1) out.push(<use key="p" href="#v60poppy" x={p.x - (sz * 0.45) * pIn} y={p.y - (sz * 0.45) * pIn} width={sz * 0.9 * pIn} height={sz * 0.9 * pIn} opacity={1 - pOut} transform={`rotate(${15 * Math.sin(t * 1.3 + i)} ${p.x} ${p.y})`} />);
            if (i % 3 === 0 && t > T_CASH - 0.1 && t < T_CASH + 1.4) {
              const u = ramp(t, T_CASH - 0.05 + rnd(i) * 0.3, T_CASH + 0.9 + rnd(i) * 0.3, LIN);
              if (u > 0 && u < 1) out.push(<use key="c" href="#v60coin" x={p.x - 12} y={p.y - 30 - u * 70} width={24} height={24} opacity={Math.sin(Math.PI * u)} />);
            }
            const mIn = i % 2 === 0 ? ramp(t, T_MQ2 + rnd(i + 7) * 0.8, T_MQ2 + 0.3 + rnd(i + 7) * 0.8, BACK) : 0;
            const mOut = ramp(t, T_QALYAN - 0.1 + rnd(i + 8) * 0.5, T_QALYAN + 0.2 + rnd(i + 8) * 0.5);
            if (mIn > 0 && mOut < 1) out.push(<use key="m" href="#v60manqal" x={p.x - sz * 0.6 * mIn} y={p.y - sz * 0.5 * mIn} width={sz * 1.2 * mIn} height={sz * 1.02 * mIn} opacity={(1 - mOut) * (1 - 0.6 * coma)} />);
            const qIn = i % 2 === 0 ? ramp(t, T_QALYAN - 0.05 + rnd(i + 8) * 0.5, T_QALYAN + 0.25 + rnd(i + 8) * 0.5, BACK) : 0;
            if (qIn > 0) out.push(<use key="q" href="#v60qalyan" x={p.x - sz * 0.45 * qIn} y={p.y - sz * 1.0 * qIn} width={sz * 0.9 * qIn} height={sz * 1.25 * qIn} opacity={(1 - 0.55 * coma) * (1 - ramp(t, S(LAST) - 0.2, S(LAST) + 0.3))}
              transform={`rotate(${coma * 70 * (rnd(i) - 0.3)} ${p.x} ${p.y})`} />);
            return out.length ? <g key={i}>{out}</g> : null;
          })}
          {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {dots.map((d, i) => <Dot key={i} {...d} />)}
        </g>
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      {/* stamps */}
      <Stamp x={at("china_c").x} y={at("china_c").y} text="به فنا رفت!" k={ramp(t, T_FANA - 0.05, T_FANA + 0.3, BACK) * win(t, T_FANA - 0.1, S(2) + 0.05, 0.1, 0.3) * edge(at("china_c"))} />
      <Stamp x={cn.x} y={cn.y - 120} text="شکست!" k={ramp(t, T_LOST - 0.05, T_LOST + 0.3, BACK) * win(t, T_LOST - 0.1, T_MONEY + 0.3, 0.1, 0.3)} />
      <Stamp x={540} y={960} text="نتیجه چی شد؟" tone="gold" fs={70} rot={-4} k={ramp(t, T_RESULT - 0.1, T_RESULT + 0.2, BACK) * win(t, T_RESULT - 0.15, S(15) + 0.25, 0.1, 0.25)} />
      {/* medals */}
      {(() => {
        const a = win(t, -0.4, S(1) + 0.15, 0.3, 0.35);
        if (a <= 0.01) return null;
        return <Medal x={540} y={990} size={440} k={ramp(t, -0.3, 0.15, BACK) * a} t={t} label={t > T_GRANDPA - 0.1 ? "بافورِ بابابزرگ!" : "تریاک"}><Grandpa t={t} k={ramp(t, T_GRANDPA - 0.15, T_GRANDPA + 0.25, BACK)} pipe={ramp(t, -0.2, T_PIPE + 0.2)} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_LOVE - 0.2, T_CHINA2 + 0.1, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={cl(lon.x + 330, 260, 820)} y={cl(lon.y + 70, 820, 1120)} size={300} k={ramp(t, T_LOVE - 0.2, T_LOVE + 0.2, BACK) * a} t={t} label="کشته‌مرده‌ی چای!"><TeaLove t={t} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_TREAS - 0.3, S(5) - 0.15, 0.3, 0.3);
        if (a <= 0.01) return null;
        const lv = 1 - 0.96 * ramp(t, T_TREAS, T_EMPTY + 0.45, IO);
        return <Medal x={cl(lon.x + 330, 260, 820)} y={cl(lon.y + 70, 820, 1120)} size={300} k={ramp(t, T_TREAS - 0.3, T_TREAS + 0.1, BACK) * a} t={t} label={`نقره: ${FA(Math.round(lv * 100))}٪`} warn={lv < 0.3}><Treasury t={t} lv={lv} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_BRAIN - 0.25, T_FORGET + 0.1, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={845} y={840} size={260} k={ramp(t, T_BRAIN - 0.25, T_BRAIN + 0.15, BACK) * a} t={t} label="مخ‌زنی انگلیسی!"><BrainHook t={t} at={T_BRAIN} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_BREAD - 0.25, T_MQ2 + 0.2, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={845} y={840} size={260} k={ramp(t, T_BREAD - 0.25, T_BREAD + 0.15, BACK) * a} t={t} label="نون: ته کشید" warn><Bread t={t} at={T_BREAD + 0.35} /></Medal>;
      })()}
      {(() => {
        const a = win(t, T_SPORT - 0.6, T_PALACE - 0.2, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={845} y={850} size={280} k={ramp(t, T_SPORT - 0.6, T_SPORT - 0.1, BACK) * a} t={t} label="ورزش ملی: تریاک‌کشی"><Trophy t={t} /></Medal>;
      })()}
      <Ecg t={t} />
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <DenPanel t={t} />
      <UltimatumPanel t={t} />
      <HookTitle t={t} />
      {CARDS.map((d) => <Card key={d.from} d={d} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v60/mix-norm.wav")} />}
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
      <Img src={staticFile("v60/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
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
const arcCtrl = (a: Pt, b: Pt): Pt => {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  let nx = dy / len, ny = -dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const lift = Math.min(160, len * 0.22);
  return { x: (a.x + b.x) / 2 + nx * lift, y: (a.y + b.y) / 2 + ny * lift };
};
const arcPt = (a: Pt, b: Pt, v: number): Pt => {
  const c = arcCtrl(a, b);
  return { x: (1 - v) ** 2 * a.x + 2 * (1 - v) * v * c.x + v * v * b.x, y: (1 - v) ** 2 * a.y + 2 * (1 - v) * v * c.y + v * v * b.y };
};
const Arc: React.FC<{ a: Pt; b: Pt; p: number; alpha: number; tone?: "brick" }> = ({ a, b, p, alpha, tone }) => {
  if (alpha <= 0.01 || p <= 0) return null;
  const pts: Pt[] = [];
  for (let i = 0; i <= 40; i++) pts.push(arcPt(a, b, (i / 40) * Math.min(1, p)));
  const d = pts.map((v, i) => `${i ? "L" : "M"}${v.x.toFixed(1)},${v.y.toFixed(1)}`).join("");
  const [wide, core, glow] = tone === "brick" ? ["rgba(208,100,63,.25)", "#FFB79A", "rgba(208,100,63,.95)"] : ["rgba(255,186,84,.22)", "#ffd98f", "rgba(255,190,80,.95)"];
  return (
    <g opacity={alpha}>
      <path d={d} fill="none" stroke={wide} strokeWidth={9} strokeLinecap="round" />
      <path d={d} fill="none" stroke={core} strokeWidth={3} strokeLinecap="round" strokeDasharray={tone === "brick" ? "14 10" : undefined} style={{ filter: `drop-shadow(0 0 6px ${glow})` }} />
    </g>
  );
};
/** n symbols travelling along the arc a → b, looping every `dur` seconds */
const Flow: React.FC<{ a: Pt; b: Pt; t: number; t0: number; t1: number; n: number; dur: number; sym: string; size: number }> = ({ a, b, t, t0, t1, n, dur, sym, size }) => {
  if (t < t0 || t > t1 + dur) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const start = t0 + (i / n) * dur;
        if (t < start) return null;
        const u = ((t - start) / dur) % 1;
        const cyc = Math.floor((t - start) / dur);
        if (start + cyc * dur > t1) return null;
        const q = arcPt(a, b, u);
        const al = Math.min(1, u * 6, (1 - u) * 6);
        return <use key={i} href={`#${sym}`} x={q.x - size / 2} y={q.y - size / 2} width={size} height={size} opacity={al} transform={`rotate(${10 * Math.sin(t * 3 + i)} ${q.x} ${q.y})`} />;
      })}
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
  // keep centred chips inside the frame (the leader line still points at the place)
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

/* ---------- symbols ---------- */
const DEFS = (
  <defs>
    <linearGradient id="v60g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <linearGradient id="v60silver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#C9D1D9" /><stop offset="1" stopColor="#8E99A4" />
    </linearGradient>
    <linearGradient id="v60fire" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE08A" /><stop offset=".5" stopColor="#FF9A3C" /><stop offset="1" stopColor="#D23A26" />
    </linearGradient>
    <radialGradient id="v60smoke">
      <stop offset="0" stopColor="rgba(222,212,232,.55)" /><stop offset=".55" stopColor="rgba(205,194,218,.28)" /><stop offset="1" stopColor="rgba(205,194,218,0)" />
    </radialGradient>
    <symbol id="v60chest" viewBox="-18 -14 36 28">
      <rect x={-16} y={-8} width={32} height={20} rx={2} fill="#7A4A22" stroke="#2a1608" strokeWidth={1.6} />
      <path d="M-16,-8 L-13,-13 L13,-13 L16,-8 Z" fill="#94602F" stroke="#2a1608" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M-9,-13 L-9,12 M9,-13 L9,12" stroke="#E0A85A" strokeWidth={2.2} />
      <rect x={-4} y={-2} width={8} height={6} rx={1} fill="#F2B860" stroke="#2a1608" strokeWidth={1} />
    </symbol>
    <symbol id="v60poppy" viewBox="-14 -14 28 28">
      <circle cx={-5} cy={-4} r={6.5} fill="#E0482E" /><circle cx={5} cy={-4} r={6.5} fill="#D23A26" /><circle cx={-4} cy={5} r={6.5} fill="#C9351F" /><circle cx={5} cy={5} r={6.5} fill="#E25A3A" />
      <circle cx={0} cy={0} r={3.6} fill="#2A1A10" /><circle cx={0} cy={0} r={1.6} fill="#9BA24A" />
    </symbol>
    <symbol id="v60coin" viewBox="-13 -13 26 26">
      <circle r={11.5} fill="url(#v60silver)" stroke="#5f6a75" strokeWidth={1.6} />
      <circle r={7.5} fill="none" stroke="#7d8894" strokeWidth={1.2} />
      <path d="M-2.5,-3.5 L2.5,-3.5 M0,-3.5 L0,4" stroke="#5f6a75" strokeWidth={1.6} strokeLinecap="round" />
    </symbol>
    <symbol id="v60tea" viewBox="-30 -30 60 60">
      <path d="M-4,-14 Q-9,-20 -4,-26 M6,-14 Q1,-20 6,-26" fill="none" stroke="rgba(255,255,255,.8)" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M20,-1 Q30,0 28,8 Q26,14 17,11" fill="none" stroke="#6b3d10" strokeWidth={3.4} />
      <path d="M-20,-6 L20,-6 Q19,16 0,18 Q-19,16 -20,-6 Z" fill="url(#v60g)" stroke="#6b3d10" strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={0} cy={-6} rx={20} ry={3.5} fill="#7a3b12" />
      <ellipse cx={0} cy={21} rx={26} ry={4.5} fill="url(#v60g)" stroke="#6b3d10" strokeWidth={1.6} />
    </symbol>
    <symbol id="v60heart" viewBox="-12 -11 24 22">
      <path d="M0,9 C-14,0 -11,-11 -4,-9 C-1,-8 0,-5 0,-4 C0,-5 1,-8 4,-9 C11,-11 14,0 0,9 Z" fill="#E0482E" stroke="#7a1d10" strokeWidth={1.4} />
    </symbol>
    <symbol id="v60ship" viewBox="-30 -34 60 50">
      <path d="M-8,6 L-8,-30 M10,6 L10,-26" stroke="#2a1a10" strokeWidth={2.4} />
      <path d="M-20,-24 Q-8,-21 3,-24 L3,-6 Q-8,-3 -20,-6 Z" fill="#F3E6C8" stroke="#8a6a3a" strokeWidth={1.2} />
      <path d="M-1,-20 Q10,-17 21,-20 L21,-3 Q10,0 -1,-3 Z" fill="#EADBB8" stroke="#8a6a3a" strokeWidth={1.2} />
      <path d="M-8,-30 L5,-27 L-8,-24 Z" fill="#D0643F" />
      <path d="M-27,6 L27,6 L21,15 L-22,15 Z" fill="#3a2414" stroke="#1a0f06" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M-21,9.5 L21,9.5" stroke="#E0A85A" strokeWidth={2} strokeDasharray="3 3" />
    </symbol>
    <symbol id="v60boat" viewBox="-26 -26 52 40">
      <path d="M2,4 L2,-24" stroke="#2a1a10" strokeWidth={2} />
      <path d="M2,-22 L18,-2 L2,-2 Z" fill="#F3E6C8" stroke="#8a6a3a" strokeWidth={1.2} />
      <path d="M-23,4 L23,4 L17,12 L-18,12 Z" fill="#5a3518" stroke="#1a0f06" strokeWidth={1.5} strokeLinejoin="round" />
      <use href="#v60chest" x={-21} y={-10} width={19} height={15} />
    </symbol>
    <symbol id="v60flame" viewBox="-12 -20 24 30">
      <path d="M0,-18 C6,-10 11,-4 9,3 C8,8 4,9 0,9 C-4,9 -8,8 -9,3 C-11,-4 -5,-8 -3,-13 C-2,-9 -1,-8 0,-7 C1,-10 1,-14 0,-18 Z" fill="url(#v60fire)" />
      <path d="M0,-4 C3,0 4,3 3,6 C2,8 -2,8 -3,6 C-4,3 -2,0 0,-4 Z" fill="#FFF3C0" />
    </symbol>
    <symbol id="v60wheat" viewBox="-12 -21 24 36">
      <path d="M0,15 L0,-16" stroke="#C99A4A" strokeWidth={1.8} />
      {[-12, -6, 0, 6].map((y) => (
        <React.Fragment key={y}>
          <ellipse cx={-3.6} cy={y} rx={2.6} ry={4.4} transform={`rotate(-30 -3.6 ${y})`} fill="#F2C46A" stroke="#A8692A" strokeWidth={0.6} />
          <ellipse cx={3.6} cy={y} rx={2.6} ry={4.4} transform={`rotate(30 3.6 ${y})`} fill="#F2C46A" stroke="#A8692A" strokeWidth={0.6} />
        </React.Fragment>
      ))}
      <ellipse cx={0} cy={-17} rx={2.4} ry={4} fill="#F2C46A" stroke="#A8692A" strokeWidth={0.6} />
    </symbol>
    <symbol id="v60manqal" viewBox="-20 -19 40 35">
      <path d="M-3,-11 Q-6,-15 -2,-18 M4,-11 Q1,-15 5,-18" fill="none" stroke="rgba(240,230,220,.75)" strokeWidth={1.6} strokeLinecap="round" />
      {[-10, -4, 2, 8].map((x, i) => <circle key={i} cx={x} cy={-6} r={3.8} fill={i % 2 ? "#FF7A3A" : "#FFB25A"} />)}
      <path d="M-17,-4 L17,-4 L12,8 L-12,8 Z" fill="#3a2414" stroke="#E0A85A" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M-9,8 L-12,15 M9,8 L12,15" stroke="#E0A85A" strokeWidth={1.8} strokeLinecap="round" />
    </symbol>
    <symbol id="v60qalyan" viewBox="-16 -30 32 44">
      <path d="M5,-8 Q17,-6 14,9" fill="none" stroke="#B9772E" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M0,-3 L0,-20" stroke="#E0A85A" strokeWidth={3} />
      <path d="M-6,-20 L6,-20 L4,-26 L-4,-26 Z" fill="url(#v60g)" stroke="#6b3d10" strokeWidth={1.2} />
      <circle cx={0} cy={-27} r={2.2} fill="#FF7A3A" />
      <path d="M-10,12 Q-13,2 -6,-3 L6,-3 Q13,2 10,12 Z" fill="rgba(140,200,210,.6)" stroke="#E0A85A" strokeWidth={1.6} />
    </symbol>
    <symbol id="v60bafoor" viewBox="-50 -14 100 24">
      <rect x={-46} y={-3} width={86} height={6} rx={3} fill="#6b3d10" stroke="#2a1a10" strokeWidth={1} />
      <rect x={-48} y={-3.5} width={8} height={7} rx={2} fill="url(#v60g)" />
      <rect x={36} y={-3.5} width={8} height={7} rx={2} fill="url(#v60g)" />
      <path d="M14,-3 L12,-7 L24,-7 L22,-3 Z" fill="url(#v60g)" stroke="#6b3d10" strokeWidth={1} />
      <ellipse cx={18} cy={-8} rx={9} ry={3.5} fill="url(#v60g)" stroke="#6b3d10" strokeWidth={1} />
    </symbol>
    <symbol id="v60gift" viewBox="-20 -24 40 42">
      <rect x={-16} y={-6} width={32} height={22} rx={2} fill="url(#v60g)" stroke="#6b3d10" strokeWidth={1.6} />
      <rect x={-18} y={-12} width={36} height={8} rx={2} fill="url(#v60g)" stroke="#6b3d10" strokeWidth={1.6} />
      <rect x={-3} y={-12} width={6} height={28} fill="#D0643F" />
      <path d="M0,-12 C-6,-22 -16,-18 -10,-13 Z M0,-12 C6,-22 16,-18 10,-13 Z" fill="#D0643F" stroke="#7a1d10" strokeWidth={1.2} />
    </symbol>
    <symbol id="v60sack" viewBox="-16 -18 32 36">
      <path d="M-11,15 Q-16,0 -7,-8 L-5,-12 L5,-12 L7,-8 Q16,0 11,15 Z" fill="#C9A46A" stroke="#5a3a14" strokeWidth={1.8} strokeLinejoin="round" />
      <path d="M-6,-9 Q0,-6 6,-9" stroke="#5a3a14" strokeWidth={2} fill="none" />
    </symbol>
  </defs>
);
const LINE = { fill: "none", stroke: "url(#v60g)", strokeWidth: 4.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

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
/** grandpa with his opium pipe and smoke rings */
const Grandpa: React.FC<{ t: number; k: number; pipe: number }> = ({ t, k, pipe }) => (
  <g>
    {Array.from({ length: 4 }, (_, i) => {
      const u = (t * 0.45 + i / 4) % 1;
      return <ellipse key={i} cx={150 + 8 * Math.sin(t * 1.5 + i) + u * 12} cy={112 - u * 92} rx={7 + u * 16} ry={4 + u * 8} fill="none" stroke={`rgba(235,225,240,${0.75 * (1 - u) * pipe})`} strokeWidth={3} />;
    })}
    <g opacity={Math.min(1, k)} transform={`translate(0 ${(1 - Math.min(1, k)) * 40})`}>
      <path d="M36,204 Q42,150 100,146 Q158,150 164,204 Z" fill="#5a3a1c" stroke="#2a1a10" strokeWidth={2} />
      <path d="M86,146 L100,168 L114,146" fill="none" stroke="#E0A85A" strokeWidth={3} />
      <circle cx={58} cy={104} r={9} fill="#EFC394" stroke="#8a5a2a" strokeWidth={2} />
      <circle cx={142} cy={104} r={9} fill="#EFC394" stroke="#8a5a2a" strokeWidth={2} />
      <circle cx={100} cy={100} r={42} fill="#F0C79A" stroke="#8a5a2a" strokeWidth={2} />
      <path d="M61,94 Q58,72 72,64 M139,94 Q142,72 128,64" stroke="#F5F0E6" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M80,95 Q88,91 96,95 M104,95 Q112,91 120,95" stroke="#3a2210" strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={88} cy={96} r={11} fill="rgba(255,255,255,.08)" stroke="#3a2210" strokeWidth={2.2} />
      <circle cx={112} cy={96} r={11} fill="rgba(255,255,255,.08)" stroke="#3a2210" strokeWidth={2.2} />
      <path d="M99,96 L101,96" stroke="#3a2210" strokeWidth={2.2} />
      <circle cx={76} cy={112} r={5} fill="rgba(230,120,80,.35)" /><circle cx={124} cy={112} r={5} fill="rgba(230,120,80,.35)" />
      <path d="M76,118 Q89,107 100,115 Q111,107 124,118 Q113,127 100,120 Q87,127 76,118 Z" fill="#F5F0E6" stroke="#B8AFA0" strokeWidth={1.5} />
    </g>
    <g opacity={pipe} transform={`rotate(${-12 + 2 * Math.sin(t * 1.2)} 100 122)`}>
      <use href="#v60bafoor" x={94} y={112} width={84} height={20} />
    </g>
  </g>
);
/** a teacup with hearts popping out */
const TeaLove: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 5 }, (_, i) => {
      const u = (t * 0.7 + i / 5) % 1;
      const x = 100 + 46 * Math.sin(i * 2.4 + u * 3);
      return <use key={i} href="#v60heart" x={x - 13} y={96 - u * 80} width={26 * (0.6 + 0.6 * u)} height={24 * (0.6 + 0.6 * u)} opacity={Math.sin(Math.PI * u)} />;
    })}
    <g transform={`rotate(${4 * Math.sin(t * 2)} 100 140)`}>
      <use href="#v60tea" x={40} y={84} width={120} height={120} />
    </g>
  </g>
);
/** a glass jar of silver coins draining */
const Treasury: React.FC<{ t: number; lv: number }> = ({ t, lv }) => {
  const rows = Math.round(8 * lv + 0.4);
  return (
    <g>
      <rect x={58} y={48} width={84} height={120} rx={14} fill="rgba(160,200,215,.12)" stroke="url(#v60g)" strokeWidth={4} />
      <rect x={70} y={38} width={60} height={12} rx={4} {...LINE} fill="rgba(242,184,96,.2)" />
      {Array.from({ length: rows }, (_, r) => [0, 1, 2].map((c) => (
        <use key={`${r}-${c}`} href="#v60coin" x={66 + c * 23 + (r % 2) * 5} y={146 - r * 13 + Math.sin(t * 3 + r + c) * 0.6} width={24} height={24} />
      )))}
      {lv < 0.3 && <text x={100} y={115} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={30} fill="#FF9C78" opacity={0.6 + 0.4 * Math.sin(t * 10)}>!</text>}
    </g>
  );
};
/** a fishing hook lifting a brain («مخ زدن») */
const BrainHook: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const lift = 30 * ramp(t, at, at + 0.5, BACK) + 4 * Math.sin(t * 3);
  return (
    <g>
      <line x1={100} y1={0} x2={100} y2={92 - lift} stroke="#E8DCC0" strokeWidth={2} />
      <g transform={`translate(0 ${-lift})`}>
        <path d="M100,92 L100,104 Q100,116 90,114" fill="none" stroke="url(#v60g)" strokeWidth={4} strokeLinecap="round" />
        <g transform={`rotate(${6 * Math.sin(t * 2.4)} 100 140)`}>
          <path d="M62,140 C56,118 74,104 90,110 C96,98 116,100 120,110 C136,106 148,122 140,138 C150,152 136,170 120,164 C114,176 92,176 86,166 C70,172 56,158 62,140 Z" fill="#F2C1B0" stroke="#B4503A" strokeWidth={3} />
          <path d="M100,112 L100,168 M76,128 Q86,134 80,146 M122,124 Q114,134 124,146 M90,152 Q100,146 110,154" fill="none" stroke="#B4503A" strokeWidth={2.4} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};
/** bread disappears from the plate («نون نداشتن») */
const Bread: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const gone = ramp(t, at, at + 0.5, Easing.in(Easing.back(1.6)));
  return (
    <g>
      <ellipse cx={100} cy={140} rx={66} ry={18} fill="rgba(242,184,96,.15)" stroke="url(#v60g)" strokeWidth={4} />
      <g transform={`translate(${gone * 120} ${-gone * 60}) rotate(${gone * 40} 100 118)`} opacity={1 - gone}>
        <path d="M54,128 Q50,96 100,92 Q150,96 146,128 Z" fill="#D9A15A" stroke="#7a4a1a" strokeWidth={3} />
        <path d="M76,104 L82,118 M98,100 L102,116 M120,104 L116,118" stroke="#7a4a1a" strokeWidth={3} strokeLinecap="round" />
      </g>
      {gone > 0.5 && [[80, 136], [112, 140], [96, 132], [124, 134]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.5} fill="#D9A15A" />)}
      {gone > 0.6 && <path d="M60,60 L140,150 M140,60 L60,150" stroke="#D0643F" strokeWidth={7} strokeLinecap="round" opacity={ramp(t, at + 0.3, at + 0.6)} />}
    </g>
  );
};
/** the national sport trophy */
const Trophy: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`rotate(${3 * Math.sin(t * 2)} 100 170)`}>
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + t * 0.8;
      return <circle key={i} cx={100 + 78 * Math.cos(a)} cy={96 + 64 * Math.sin(a)} r={3 + 1.5 * Math.sin(t * 5 + i)} fill="#FFE2A6" opacity={0.8} />;
    })}
    <path d="M62,50 L138,50 Q138,108 100,116 Q62,108 62,50 Z" fill="url(#v60g)" stroke="#6b3d10" strokeWidth={2.4} />
    <path d="M62,60 Q36,60 40,82 Q44,98 66,98 M138,60 Q164,60 160,82 Q156,98 134,98" fill="none" stroke="url(#v60g)" strokeWidth={6} />
    <path d="M92,116 L108,116 L106,140 L94,140 Z" fill="url(#v60g)" stroke="#6b3d10" strokeWidth={2} />
    <rect x={72} y={140} width={56} height={16} rx={3} fill="url(#v60g)" stroke="#6b3d10" strokeWidth={2} />
    <rect x={64} y={156} width={72} height={14} rx={3} fill="#5a3518" stroke="#E0A85A" strokeWidth={1.5} />
    <g transform="rotate(-18 100 80)"><use href="#v60bafoor" x={60} y={70} width={80} height={19} /></g>
  </g>
);
/** heart monitor over the map: beats get slower, then flat («رفت تو کما») */
const BEATS = (() => { const b: number[] = []; let x = T_ALL - 1.4, d = 0.5; while (x < T_COMA - 0.25) { b.push(x); x += d; d *= 1.28; } return b; })();
const Ecg: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, T_ALL - 0.9, S(LAST) + 0.4, 0.3, 0.3);
  if (a <= 0.01) return null;
  const W = 820, H = 150, X0 = 130, Y0 = 1050;
  const val = (tau: number) => {
    let v = 0;
    BEATS.forEach((bt, i) => {
      const d = tau - bt, amp = 1 - i * 0.12;
      if (d > 0 && d < 0.04) v -= 0.2 * (d / 0.04) * amp;
      else if (d >= 0.04 && d < 0.08) v += (-0.2 + 1.4 * ((d - 0.04) / 0.04)) * amp;
      else if (d >= 0.08 && d < 0.12) v += (1.2 - 1.6 * ((d - 0.08) / 0.04)) * amp;
      else if (d >= 0.12 && d < 0.16) v += (-0.4 + 0.4 * ((d - 0.12) / 0.04)) * amp;
    });
    return v;
  };
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 4) {
    const tau = t - (W - x) / 340;
    pts.push(`${X0 + x},${(Y0 + H * 0.62 - val(tau) * H * 0.42).toFixed(1)}`);
  }
  const flat = ramp(t, T_COMA - 0.05, T_COMA + 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      <div style={{ position: "absolute", left: X0 - 20, top: Y0 - 10, width: W + 40, height: H + 20, borderRadius: 22, background: "rgba(14,8,5,.86)", border: `1.5px solid ${flat > 0.5 ? "rgba(255,150,110,.9)" : "rgba(242,184,96,.6)"}`, boxShadow: "0 12px 30px rgba(0,0,0,.55)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <polyline points={pts.join(" ")} fill="none" stroke={flat > 0.5 ? "#FF9C78" : "#FFD98F"} strokeWidth={4} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${flat > 0.5 ? "rgba(208,100,63,.9)" : "rgba(255,190,80,.9)"})` }} />
      </svg>
      <div dir="rtl" style={{ position: "absolute", left: X0, top: Y0 + 2, fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: INK, opacity: 0.85 }}>ضربان مملکت</div>
      <Stamp x={X0 + W - 110} y={Y0 + 30} text="کما" fs={56} k={ramp(t, T_COMA - 0.05, T_COMA + 0.3, BACK)} />
    </div>
  );
};

/* ---------- hook ---------- */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.3, S(2) - 0.15, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k0 = ramp(t, -0.3, 0.1, BACK), k1 = ramp(t, -0.2, 0.2, BACK), k2 = ramp(t, -0.1, 0.3, BACK);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 224, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
      <div style={{ display: "inline-block", ...PILL, fontFamily: FA_T, fontWeight: 900, fontSize: 46, padding: "0 30px 6px", borderRadius: 18, transform: `rotate(-3deg) scale(${0.6 + 0.4 * Math.min(1.1, k0)})` }}>فکت سمی تاریخ</div>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 132, lineHeight: 1.12, transform: `scale(${0.8 + 0.2 * k1})`, ...goldText }}>تریاکِ انگلیسی</div>
      <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 52, color: "#fff", opacity: Math.min(1, k2), textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>چطور یه امپراتوری معتاد شد</div>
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
          <Img src={staticFile(`v60/footage/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1 + 0.04 * ramp(t, at, at + 4, LIN))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 190, color: "rgba(242,184,96,.55)", paddingBottom: 30 }}>؟</div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.45) 100%)" }} />
      </div>
    </div>
  );
};

/* ---------- panels ---------- */
const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number; tone?: "brick" }> = ({ a, children, top = 690, height = 540, tone }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`,
    background: tone === "brick" ? "linear-gradient(180deg, rgba(48,16,8,.96), rgba(18,8,5,.96))" : "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))",
    border: `1.5px solid ${tone === "brick" ? "rgba(255,150,110,.7)" : "rgba(242,184,96,.55)"}`,
    boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
  }}>{children}</div>
);
/** the opium den: a vizier, an MP and a beggar slump by their braziers */
const DEN = [
  { x: 790, label: "وزیر", at: () => T_VIZIER, robe: "#8E3320", kind: 0 },
  { x: 480, label: "نماینده مجلس", at: () => T_MP, robe: "#4A3020", kind: 1 },
  { x: 170, label: "گدای خیابون", at: () => T_BEGGAR, robe: "#A88B62", kind: 2 },
];
const DEN_S = 1.2; // figures scaled around the floor centre
const DenPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[0].a, PANELS[0].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const sleepy = ramp(t, T_HIGH - 0.1, T_HIGH + 0.2);
  return (
    <Panel a={a}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 20, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 48, ...goldText }}>چینِ دهه‌ی {FA(1830)}</div>
      <svg width={960} height={540} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <line x1={40} y1={452} x2={920} y2={452} stroke="rgba(242,184,96,.35)" strokeWidth={2} />
        <g transform={`translate(480 452) scale(${DEN_S}) translate(-480 -452)`}>
        {DEN.map((d, i) => {
          const k = ramp(t, d.at() - 0.1, d.at() + 0.3, BACK);
          if (k <= 0.01) return null;
          const fall = ramp(t, T_FELL - 0.1 + i * 0.12, T_FELL + 0.35 + i * 0.12, Easing.bounce);
          const mq = ramp(t, T_MANQAL - 0.15 + i * 0.08, T_MANQAL + 0.2 + i * 0.08, BACK);
          const x = d.x, base = 452;
          const tilt = -24 * fall + 2 * Math.sin(t * 1.5 + i) * fall;
          const eyeY = base - 168;
          return (
            <g key={i} opacity={Math.min(1, k)}>
              {/* brazier + smoke */}
              {mq > 0.01 && (
                <g>
                  <use href="#v60manqal" x={x + 30 - 34 * mq} y={base - 58 * mq} width={68 * mq} height={60 * mq} />
                  {Array.from({ length: 3 }, (_, j) => { const u = (t * 0.5 + j / 3) % 1; return <circle key={j} cx={x + 30 + 10 * Math.sin(t * 2 + j)} cy={base - 60 - u * 120} r={12 + u * 26} fill="url(#v60smoke)" opacity={(1 - u) * mq} />; })}
                </g>
              )}
              <g transform={`translate(0 ${(1 - Math.min(1, k)) * 40 + fall * 26}) rotate(${tilt} ${x - 20} ${base})`}>
                <rect x={x - 46} y={base - 132} width={92} height={132} rx={40} fill={d.robe} stroke="#1a0f06" strokeWidth={2.5} />
                {d.kind === 0 && <rect x={x - 20} y={base - 100} width={40} height={36} rx={4} fill="url(#v60g)" stroke="#6b3d10" strokeWidth={1.5} />}
                {d.kind === 1 && <path d={`M${x},${base - 128} L${x - 9},${base - 112} L${x},${base - 70} L${x + 9},${base - 112} Z`} fill="#F2B860" stroke="#6b3d10" strokeWidth={1.5} />}
                {d.kind === 2 && <><rect x={x - 30} y={base - 96} width={22} height={18} rx={3} fill="#7A5C3A" /><rect x={x + 8} y={base - 60} width={20} height={16} rx={3} fill="#6A4C2E" /></>}
                <circle cx={x} cy={base - 168} r={40} fill="#EFC394" stroke="#8a5a2a" strokeWidth={2.5} />
                {d.kind === 0 && (
                  <g>
                    <path d={`M${x - 48},${base - 192} Q${x},${base - 206} ${x + 48},${base - 192} L${x + 38},${base - 200} Q${x},${base - 246} ${x - 38},${base - 200} Z`} fill="#3a2414" stroke="#E0A85A" strokeWidth={2} />
                    <circle cx={x} cy={base - 232} r={7} fill="#D0643F" stroke="#6b1d10" strokeWidth={1.5} />
                    <path d={`M${x + 4},${base - 226} Q${x + 40},${base - 236} ${x + 62},${base - 208}`} fill="none" stroke="#5E8A5A" strokeWidth={6} strokeLinecap="round" />
                  </g>
                )}
                {d.kind === 1 && <path d={`M${x - 38},${base - 182} Q${x - 30},${base - 214} ${x + 6},${base - 210} Q${x + 34},${base - 206} ${x + 38},${base - 182} Q${x + 10},${base - 200} ${x - 38},${base - 182} Z`} fill="#2a1a10" />}
                {d.kind === 2 && <path d={`M${x - 40},${base - 176} Q${x - 46},${base - 214} ${x - 6},${base - 212} Q${x + 30},${base - 216} ${x + 42},${base - 184} L${x + 30},${base - 192} L${x + 18},${base - 186} L${x + 4},${base - 196} L${x - 12},${base - 186} L${x - 26},${base - 194} Z`} fill="#6A5A4A" />}
                {sleepy < 0.5 ? (
                  <g fill="#2a1a10"><circle cx={x - 14} cy={eyeY - 2} r={4.5} /><circle cx={x + 14} cy={eyeY - 2} r={4.5} /></g>
                ) : (
                  <path d={`M${x - 22},${eyeY} Q${x - 14},${eyeY + 5} ${x - 6},${eyeY} M${x + 6},${eyeY} Q${x + 14},${eyeY + 5} ${x + 22},${eyeY}`} stroke="#2a1a10" strokeWidth={3.5} fill="none" strokeLinecap="round" />
                )}
                <path d={`M${x - 10},${eyeY + 22} Q${x},${eyeY + 26 + 4 * sleepy} ${x + 10},${eyeY + 22}`} stroke="#8a4a2a" strokeWidth={3} fill="none" strokeLinecap="round" />
                <g transform={`rotate(${-20} ${x + 10} ${eyeY + 24})`} opacity={mq}><use href="#v60bafoor" x={x + 6} y={eyeY + 16} width={74} height={18} /></g>
              </g>
              {sleepy > 0.01 && [0, 1, 2].map((j) => {
                const u = (t * 0.6 + j / 3 + i * 0.2) % 1;
                return <text key={j} x={x - 40 - u * 30} y={base - 210 - u * 70} fontFamily={TAG} fontWeight={600} fontSize={22 + u * 16} fill="#FFE2A6" opacity={sleepy * Math.sin(Math.PI * u)}>Z</text>;
              })}
            </g>
          );
        })}
        </g>
      </svg>
      {DEN.map((d, i) => {
        const k = ramp(t, d.at() - 0.05, d.at() + 0.3, BACK);
        return <div key={i} style={{ position: "absolute", left: 480 + (d.x - 480) * DEN_S - 110, width: 220, top: 470, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: INK, opacity: Math.min(1, k) }}>{d.label}</div>;
      })}
      {sleepy > 0.01 && <div style={{ position: "absolute", left: 40, top: 96, ...PILL, fontFamily: FA_T, fontWeight: 900, fontSize: 52, padding: "0 24px 8px", borderRadius: 16, transform: `rotate(-5deg) scale(${1.6 - 0.6 * ramp(t, T_HIGH - 0.05, T_HIGH + 0.3, BACK)})`, opacity: Math.min(1, sleepy * 1.5) }}>همه خمار!</div>}
    </Panel>
  );
};
/** the ultimatum: pay up, or the whole country goes in the feed bag */
const CN = BD.bbox.china;
const UltimatumPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[1].a, PANELS[1].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const how = ramp(t, T_HOW - 0.05, T_HOW + 0.3, BACK) * (1 - ramp(t, T_PAY - 0.3, T_PAY - 0.05));
  const o1 = ramp(t, T_PAY - 0.1, T_PAY + 0.3, BACK), o2 = ramp(t, T_SACK - 0.45, T_SACK - 0.05, BACK);
  const into = ramp(t, T_SACK - 0.1, T_SACK + 0.6, Easing.in(Easing.quad));
  const sc = 150 / (CN[2] - CN[0]);
  return (
    <Panel a={a} tone="brick">
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 48, color: "#FFB79A", textShadow: "0 3px 12px rgba(0,0,0,.6)" }}>اولتیماتوم انگلیس</div>
      {how > 0.01 && <div style={{ position: "absolute", left: "50%", top: 250, transform: `translate(-50%,-50%) rotate(-5deg) scale(${1.7 - 0.7 * how})`, opacity: Math.min(1, how * 1.5), ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 84, padding: "0 36px 12px", borderRadius: 22, whiteSpace: "nowrap", border: "3px solid rgba(255,244,234,.85)" }}>غلط کردی!</div>}
      {[0, 1].map((i) => {
        const k = i === 0 ? o1 : o2;
        if (k <= 0.01) return null;
        return (
          <div key={i} style={{
            position: "absolute", top: 100, width: 400, height: 410, left: i === 0 ? 500 : 60, borderRadius: 24,
            background: "rgba(20,12,6,.9)", border: `2px solid ${i === 0 ? "rgba(242,184,96,.8)" : "rgba(255,150,110,.85)"}`,
            opacity: Math.min(1, k), transform: `translateY(${(1 - Math.min(1, k)) * 40}px) scale(${0.85 + 0.15 * k})`,
          }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 14, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: GOLD }}>گزینه‌ی {FA(i + 1)}</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 54, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 48, color: i === 0 ? INK : "#FFB79A", whiteSpace: "nowrap" }}>{i === 0 ? "غرامت بده" : "کشورت تو توبره!"}</div>
            <svg width={400} height={410} style={{ position: "absolute", inset: 0 }}>
              {DEFS}
              {i === 0 && Array.from({ length: 14 }, (_, j) => {
                const r = j < 5 ? 0 : j < 9 ? 1 : j < 12 ? 2 : 3, c = j < 5 ? j : j < 9 ? j - 5 : j < 12 ? j - 9 : j - 12;
                const u = ramp(t, T_PAY + 0.05 + j * 0.05, T_PAY + 0.35 + j * 0.05, Easing.bounce);
                return <use key={j} href="#v60coin" x={200 - (5 - r) * 26 + c * 52 + r * 0} y={330 - r * 40 - (1 - u) * 160} width={50} height={50} opacity={Math.min(1, u * 3)} />;
              })}
              {i === 1 && (
                <g>
                  <g transform={`translate(${200 - 75 * (1 - 0.65 * into)} ${150 + into * 150}) scale(${sc * (1 - 0.65 * into)}) translate(${-CN[0]} ${-CN[1]})`} opacity={1 - ramp(t, T_SACK + 0.45, T_SACK + 0.65)}>
                    <path d={BD.countries.china} fill="rgba(255,196,84,.5)" stroke="#fff" strokeWidth={14} />
                  </g>
                  <g transform={`rotate(${into >= 1 ? 5 * Math.sin(t * 9) : 0} 200 360)`}>
                    <use href="#v60sack" x={115} y={230} width={170} height={190} />
                  </g>
                </g>
              )}
            </svg>
          </div>
        );
      })}
    </Panel>
  );
};

/* ---------- the end: follow ---------- */
const EndFollow: React.FC<{ t: number }> = ({ t }) => {
  const a0 = S(LAST) + 0.35; // after the heart monitor has flat-lined
  if (t < a0) return null;
  const k = ramp(t, a0, a0 + 0.4, BACK);
  const tap = ramp(t, T_FOLLOW - 0.05, T_FOLLOW + 0.1);
  const done = ramp(t, T_FOLLOW + 0.05, T_FOLLOW + 0.35, BACK);
  const cur = ramp(t, a0 + 0.6, T_FOLLOW - 0.05, IO);
  return (
    <>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: Math.min(1, k) }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 96, lineHeight: 1.2, ...goldText }}>فکت‌های سمی تاریخ</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 50, color: INK, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>بعدی‌ها سمی‌ترن!</div>
      </div>
      <div dir="rtl" style={{
        position: "absolute", left: 140, right: 140, top: 1120, height: 150, borderRadius: 75, display: "flex", alignItems: "center", gap: 24, padding: "0 26px",
        background: "rgba(20,12,6,.94)", border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 0 40px rgba(255,186,84,.35)",
        opacity: Math.min(1, k), transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.05 * tap * (1 - done))})`,
      }}>
        <div style={{ width: 100, height: 100, borderRadius: 50, border: `3px solid ${GOLD}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
          <Img src={staticFile("v60/logo-mark.png")} style={{ width: 66, height: 55 }} />
        </div>
        <div style={{ flex: 1, fontFamily: TAG, fontWeight: 600, fontSize: 44, color: INK, direction: "ltr", textAlign: "right" }}>Agarlogy</div>
        <div style={{
          fontFamily: FA_UI, fontWeight: 900, fontSize: 40, padding: "6px 30px 12px", borderRadius: 40, whiteSpace: "nowrap",
          ...(done > 0.5 ? { background: "transparent", color: GOLD, border: `2.5px solid ${GOLD}` } : { ...PILL, border: "2.5px solid transparent" }),
        }}>{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</div>
      </div>
      <svg width={90} height={110} viewBox="0 0 60 74" style={{ position: "absolute", left: 300 + 300 * (1 - cur), top: 1205 + 260 * (1 - cur) + 10 * tap * (1 - done), opacity: Math.min(1, k) * (1 - ramp(t, T_FOLLOW + 0.8, T_FOLLOW + 1.1)) }}>
        <path d="M22,4 Q28,4 28,10 L28,30 L44,32 Q54,34 52,46 L48,62 Q46,70 38,70 L24,70 Q18,70 14,64 L4,46 Q2,40 8,38 Q12,38 16,44 L16,10 Q16,4 22,4 Z" fill="#FFF3D0" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ---------- logo + captions ---------- */
const Logo: React.FC = () => (
  <div style={{ position: "absolute", left: 38, top: 96, width: 112, display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.55 }}>
    <Img src={staticFile("v60/logo-mark.png")} style={{ width: 90, height: 75, filter: "drop-shadow(0 0 3px rgba(0,0,0,.6))" }} />
    <div style={{ fontFamily: TAG, fontWeight: 600, fontSize: 22, letterSpacing: 1.2, color: "#fff", marginTop: 2, textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>Agarlogy</div>
  </div>
);
const KW = ["تریاک", "تریاکِ", "تریاک‌ها", "تریاک‌های", "تریاکی", "تریاک‌کشی", "انگلیس", "انگلیسی‌ها", "انگلیسی‌های", "اینگلیسیا", "چین", "چینی‌ها", "چای", "چایِ", "نقره", "نقره‌ش", "هند",
  "۳۰۰", "۲۰", "لین", "زکسو", "هنگ‌کنگ", "قاجار", "ناصرالدین", "منقل", "بافور", "بافورِ", "گندم", "قحطی", "کما", "سمی", "سمی‌تره", "معتاد", "فنا", "ایرانی", "ایران", "خماری", "غرامتشو", "توبره", "ورزش", "ملی"];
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
export const V60_LOOK: number[] = [
  0.05, T_GRANDPA + 0.5, T_300 + 0.6, T_FANA + 0.3, T_LOVE + 0.5, T_SAY + 0.8, T_EMPTY + 0.6, T_SAID + 0.6, T_HEAPS + 0.8, T_MARKET + 0.2,
  T_BLINK + 0.6, T_FELL + 0.6, T_HIGH + 0.5, T_RUIN + 0.3, T_SENT + 0.6, T_20 + 0.8, T_FIRE + 0.4, T_ATTACK + 0.6, T_HOW + 0.3, T_SACK + 0.7,
  T_LOST + 0.3, T_MONEY + 0.9, T_TOENG + 0.3, T_IRAN + 0.3, T_BRAIN + 0.4, T_PLANT + 0.6, T_RESULT + 0.2, T_BREAD + 0.8, T_EVERY + 0.4,
  T_SPORT + 0.4, T_PALACE + 0.4, T_QALYAN + 0.8, T_ALL + 0.5, T_COMA + 0.35, T_FOLLOW + 0.6, TOTAL - 0.1,
];
