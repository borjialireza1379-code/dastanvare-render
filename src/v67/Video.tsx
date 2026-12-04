import React from "react";
import { AbsoluteFill, Html5Audio, Img, staticFile, useCurrentFrame } from "remotion";
import BD from "./borders.json";
import VO from "./vo.json";
import {
  FPS, SW, SH, FA_T, FA_UI, TAG, GOLD, INK, BG, goldText, PILL, BPILL, cl, OUT, IO, WHIP, LIN, BACK, ramp, win, pop, FA, norm, wob, rnd,
  MAP_W, MAP_H, LL, Pt, MCam, pl, MapLayer, An, Dot, Leader, quad, Chip, Stamp, Print, HudTag, Sparkle, DEFS, Panel, PW, PH, Medal, CardD, Card, G, R,
  Rewind, Glitch, Logo, Bubble, Face, Person, Pose,
} from "./base";
import { Stiletto, Boot, Sword, HorseRider, StirrupLock, Arrow } from "./draw";

// v67 · Agarlogy short · «پاشنه‌بلند، کفشِ جنگیِ سوارکارای شاه عباس» (the user's text + Gemini take, tempo 1.25).
// The v66 look (satellite map + brown/gold card with archive pictures + literal comic motion) on a new map from Isfahan to
// Western Europe: the hook (today's red stiletto on a velvet pedestal flips into a Safavid riding boot, «جنگی/لاتی» stamps, a
// Qizilbash horseman gallops across), boot vs stiletto, 1600 Isfahan and the army, the heel locking in the stirrup so the rider
// stands and shoots, the envoys' route to Europe and the gawping nobles, Louis XIV's red heels spreading over Europe, the hand-over
// to women, the balance of power, the proud noble who kicks his heels off, the boot that becomes the stiletto on the map, the
// prettier ending, today's guy wobbling in red heels, the share-with-a-friend phone and the follow card.
export const V67_FPS = FPS;
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
const TOTAL = VO.total + 1.0;
export const V67_FRAMES = Math.ceil(TOTAL * FPS);

const S = (n: number) => LINES[n].s;
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) { const v = norm(x.w); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } }
  }
  throw new Error(`v67 Wd: "${w}" not in line ${n}`);
};

/* ---------- places ---------- */
const C: Record<string, LL> = {
  isfahan: [51.67, 32.65], qazvin: [50.0, 36.27], rasht: [49.58, 37.28], astrakhan: [48.03, 46.35], moscow: [37.62, 55.75],
  prague: [14.42, 50.08], rome: [12.5, 41.9], madrid: [-3.7, 40.42], paris: [2.35, 48.86], vienna: [16.37, 48.21], london: [-0.13, 51.5],
  tabriz: [46.29, 38.08], iran_c: [53.5, 33.0],
};
const mp = (c: string) => pl(C[c]);
const ROUTE = ["isfahan", "qazvin", "rasht", "astrakhan", "moscow", "prague", "rome", "madrid"];
const EU_PTS = (BD.pts as unknown as Record<string, LL[]>).europe;

/* ---------- word times ---------- */
const T_ZAN0 = Wd(0, "زن‌ها"), T_400 = Wd(0, "۴۰۰"), T_JANGI0 = Wd(0, "جنگی"), T_LATI = Wd(0, "لاتیِ"), T_RIDER0 = Wd(0, "سوارکارای"), T_SHAH0 = Wd(0, "شاه");
const T_ABZAR1 = Wd(1, "ابزارِ"), T_KHASHEN = Wd(1, "خشنِ"), T_KAFSH1 = Wd(1, "کفشِ"), T_MAJLESI1 = Wd(1, "مجلسیِ"), T_ZANANE1 = Wd(1, "زنونه");
const T_SHAH2 = Wd(2, "شاه"), T_ARTESH = Wd(2, "ارتش"), T_IRAN = Wd(2, "ایران"), T_MANTAGHE = Wd(2, "منطقه"), T_AVAL = Wd(2, "اول"), T_SAVAR2 = Wd(2, "سوارکاراش"), T_CHAKME = Wd(2, "چکمه‌هایی"), T_KOLOFT = Wd(2, "کلفت"), T_BOLAND2 = Wd(2, "بلند");
const T_GHASHANGI = Wd(3, "قشنگی"), T_SOSOL = Wd(3, "سوسول‌بازی"), T_NABOOD = Wd(3, "نبود");
const T_RECAB = Wd(4, "رکابِ"), T_LOCK = Wd(4, "قفل"), T_NOFALL = Wd(4, "بیفته"), T_TAMAM = Wd(4, "تمام‌قد"), T_STAND = Wd(4, "وایسته"), T_DAST = Wd(4, "دستش"), T_RAGBAR = Wd(4, "رگباری"), T_SHAMSHIR = Wd(4, "شمشیر");
const T_SAFIR = Wd(5, "سفیرای"), T_EUROPE5 = Wd(5, "اروپا"), T_AYAN5 = Wd(5, "مردهای"), T_TA5 = Wd(5, "تا"), T_SEE5 = Wd(5, "دیدن"), T_JOGIR = Wd(5, "جوگیر"), T_BEHBEH = Wd(5, "به‌به"), T_POZ5 = Wd(5, "پُز"), T_MAYE = Wd(5, "مایه‌داری"), T_GHODRAT5 = Wd(5, "قدرتِ");
const T_LOUIS = Wd(6, "لویی"), T_FRANCE = Wd(6, "فرانسه"), T_TAMAM6 = Wd(6, "تمام"), T_AYAN6 = Wd(6, "اعیانیِ"), T_HEELPOOSH = Wd(6, "پاشنه‌بلندپوش"), T_POZ6 = Wd(6, "پُز"), T_MARD6 = Wd(6, "مردِ");
const T_BIKHIAL7 = Wd(7, "بی‌خیال"), T_DODASTI = Wd(7, "دستی"), T_ZANHA7 = Wd(7, "زن‌ها");
const T_ZANHA8 = Wd(8, "زن‌های"), T_GHODRAT8 = Wd(8, "قدرت"), T_BARABAR = Wd(8, "برابرن"), T_HEEL8 = Wd(8, "پاشنه‌بلند");
const T_DIDAN9 = Wd(9, "دیدن"), T_ZANHA9 = Wd(9, "زن‌ها"), T_GHOROOR = Wd(9, "غرورِ"), T_BARKHORD = Wd(9, "برخورد");
const T_AIBABA = Wd(10, "ای"), T_ZANANE10 = Wd(10, "زنونه"), T_BIKHIAL10 = Wd(10, "بی‌خیالش");
const T_ABZAR11 = Wd(11, "ابزارِ"), T_TABDIL = Wd(11, "تبدیل"), T_KAFSH11 = Wd(11, "کفشِ");
const T_SAHM = Wd(12, "سهمِ"), T_GHASHANGTAR = Wd(12, "قشنگ‌تر");
const T_EMROOZ13 = Wd(13, "امروز"), T_GHERMEZ = Wd(13, "قرمز"), T_KHIABOON = Wd(13, "خیابون"), T_SAMI = Wd(13, "سمی");
const T_BEFERST = Wd(14, "بفرست"), T_RAFIGH = Wd(14, "رفیقت"), T_ASHEGH = Wd(14, "عاشقِ");
const LAST = LINES.length - 1;
const T_END = LINES[LAST].e + 0.15; // the follow card, after the share line
const T_TAP = T_END + 1.05;

/* ---------- cards ---------- */
const CARDS: CardD[] = [
  {
    from: S(2), to: S(3), pill: "شروع ماجرا", name: "شاه عباس صفوی", fs: 84, sub: "پادشاهِ ایران، ۱۵۸۸ تا ۱۶۲۹", img: "shahabbas.jpg", pos: "50% 38%", zoom: 1.15, nameAt: T_SHAH2,
    more: [{ img: "abbas-court.jpg", pos: "50% 20%", zoom: 1.5, at: T_ARTESH }, { img: "horseman-battle.jpg", pos: "45% 35%", zoom: 1.2, at: T_SAVAR2 }],
    rows: [
      { label: "ارتش:", at: T_AVAL, val: () => <G>حرفِ اولِ منطقه</G> },
      { label: "سوارکارها:", at: T_CHAKME, val: () => <G>چکمه‌ی پاشنه‌دار</G> },
      { label: "پاشنه:", at: T_KOLOFT, val: () => <R>کلفت و بلند</R> },
    ],
  },
  {
    from: S(3), to: S(5), pill: "دلیلِ پاشنه", name: "قفل تو رکاب", fs: 92, sub: "ابزارِ جنگ، نه مُد", img: "tiger-rider.jpg", pos: "50% 45%", zoom: 1.0, nameAt: T_LOCK,
    more: [{ img: "two-persians.jpg", pos: "30% 45%", zoom: 1.4, at: T_TAMAM }],
    rows: [
      { label: "برای قشنگی؟", at: T_NABOOD, val: () => <R>اصلاً!</R> },
      { label: "کارش:", at: T_LOCK, val: () => <G>قفل تو رکابِ فلزی</G> },
      { label: "نتیجه:", at: T_DAST, val: () => <G>دو دستِ آزاد برای جنگ</G> },
    ],
  },
  {
    from: S(5), to: S(6), pill: "سفر به اروپا", name: "سفیرانِ شاه عباس", fs: 78, sub: "از اصفهان تا دربارهای اروپا", img: "envoy.jpg", pos: "50% 30%", zoom: 1.1, nameAt: T_SAFIR,
    more: [{ img: "shirley.jpg", pos: "50% 22%", zoom: 1.2, at: T_EUROPE5 }],
    rows: [
      { label: "از:", at: T_SAFIR + 0.3, val: () => <G>{FA(1599)} به بعد</G> },
      { label: "تماشاچی:", at: T_AYAN5, val: () => <G>اعیان و شاهزاده‌ها</G> },
      { label: "واکنش:", at: T_JOGIR, val: () => <R>بدجور جوگیر شدن!</R> },
    ],
  },
  {
    from: S(6), to: S(7), pill: "مُدِ اروپا", name: "لویی چهاردهم", fs: 88, sub: "پادشاهِ فرانسه", img: "louis14.jpg", pos: "50% 18%", zoom: 1.6, nameAt: T_LOUIS,
    more: [{ img: "louis13.jpg", pos: "50% 30%", zoom: 1.2, at: T_AYAN6 }, { img: "louis14-heels.jpg", pos: "50% 50%", zoom: 1, at: T_HEELPOOSH }],
    rows: [
      { label: "همه‌ی اعیان:", at: T_TAMAM6, val: () => <G>پاشنه‌بلندپوش</G> },
      { label: "کفشِ لویی:", at: T_HEELPOOSH, val: () => <R>پاشنه‌ی قرمز</R> },
      { label: "پیام:", at: T_MARD6, val: () => <G>مردِ جنگی و باکلاس!</G> },
    ],
  },
  {
    from: S(8), to: S(9), pill: "چند سال بعد", name: "زن‌های اروپایی", fs: 86, sub: "پاشنه‌بلند برای برابری", img: "yellowshoe.jpg", pos: "50% 50%", fit: "contain", nameAt: T_ZANHA8,
    more: [{ img: "lacmashoe.jpg", pos: "50% 50%", fit: "contain", at: T_HEEL8 }],
    rows: [
      { label: "هدف:", at: T_GHODRAT8, val: () => <G>نشونِ قدرت</G> },
      { label: "پیام:", at: T_BARABAR, val: () => <G>با مردا برابریم!</G> },
      { label: "کفش:", at: T_HEEL8, val: () => <R>پاشنه‌بلند</R> },
    ],
  },
  {
    from: S(9), to: S(11), pill: "واکنشِ مردا", name: "غرورِ لاتی", fs: 96, sub: "«ای بابا، زنونه شد!»", img: "louis13.jpg", pos: "50% 30%", zoom: 1.05, nameAt: T_GHOROOR,
    rows: [
      { label: "دیدن:", at: T_ZANHA9, val: () => <G>زن‌ها با پاشنه‌بلند</G> },
      { label: "غرور:", at: T_BARKHORD, val: () => <R>بهش برخورد!</R> },
      { label: "نتیجه:", at: T_BIKHIAL10, val: () => <R>کلاً بی‌خیال!</R> },
    ],
  },
  {
    from: S(11), to: S(12), pill: "سرانجام", name: "از رکاب تا مجلس", fs: 86, sub: "سوارکارِ ایرانی ← کفشِ زنونه", img: "horseman-battle.jpg", pos: "45% 35%", zoom: 1.2, nameAt: S(11) + 0.3,
    more: [{ img: "yellowshoe.jpg", pos: "50% 50%", fit: "contain", at: T_TABDIL }],
    rows: [
      { label: "اول:", at: T_ABZAR11, val: () => <R>ابزارِ نبرد</R> },
      { label: "آخر:", at: T_KAFSH11, val: () => <G>کفشِ مجلسی</G> },
    ],
  },
];

/* ---------- camera ---------- */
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
  const w0 = frame(P("isfahan", "paris", "moscow", "madrid"), 0, LIN, 1);
  add(w0, hold(w0, S(2) - 0.15, 1.08));
  const ir = at_(C.iran_c, S(2) + 0.5, 0.9, WHIP);
  add(ir, hold(ir, S(5) - 0.15, 1.1));
  const rt = frame(P(...ROUTE), S(5) + 0.35, IO, 1);
  add(rt, hold(rt, S(6) - 0.15, 1.04));
  const pa = at_(C.paris, S(6) + 0.35, 1.3, WHIP);
  add(pa, hold(pa, T_TAMAM6 - 0.25, 1.06));
  const eu = frame(P("london", "madrid", "rome", "prague", "paris", "vienna"), T_TAMAM6 + 0.25, IO, 1);
  add(eu, hold(eu, S(11) - 0.15, 1.08));
  const all = frame(P("isfahan", "paris", "madrid", "moscow"), S(11) + 0.3, IO, 1);
  add(all, hold(all, TOTAL, 1.04));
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

/* dark covers over the map: hook B, the stirrup, the court, the proud noble, today's street, the phone */
const PANELS = [
  { a: S(1) - 0.15, b: S(2) - 0.05 },
  { a: S(4) - 0.15, b: S(5) - 0.05 },
  { a: T_TA5 - 0.15, b: S(6) - 0.05 },
  { a: S(9) - 0.15, b: S(11) - 0.05 },
  { a: S(13) - 0.15, b: S(14) - 0.05 },
  { a: S(14) - 0.15, b: T_END + 0.3 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- component ---------- */
export const V67: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent = false, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / FPS;
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / FPS).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(22, Math.max(0, vel - 7) * 0.22);
  const dr = { x: 6 * wob(t * 0.15, 1), y: 6 * wob(t * 0.15, 4) };
  const atP = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: top + h / 2 + (p.y - cam.y) * cam.s + dr.y });
  const at = (c: string): Pt => atP(mp(c));
  const atLL = (ll: LL): Pt => atP(pl(ll));
  const pa = panelA(t);
  const dim = 1 - 0.9 * pa;
  const night = 1 - ramp(t, S(2) - 0.3, S(2) + 0.6);
  const sep = 0.38 * win(t, S(2) - 0.1, S(8) + 0.3, 0.5, 0.8);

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
  const iranA = win(t, T_IRAN - 0.2, S(3) + 0.1, 0.3, 0.4);
  const franceA = win(t, T_FRANCE - 0.2, S(7), 0.3, 0.4);
  const euA = 0.75 * win(t, T_TAMAM6 + 0.1, S(9), 0.4, 0.4);

  /* chips + dots */
  dot("isfahan", S(2) + 0.4, S(3));
  chip("isf", at("isfahan"), "اصفهان، پایتختِ صفوی", "d", S(2) + 0.6, T_IRAN - 0.1, 1);
  chip("army", at("isfahan"), "ارتشِ صفوی: حرفِ اول!", "d", T_AVAL - 0.1, T_CHAKME - 0.15, 1);
  dot("isfahan", S(5) + 0.3, S(6));
  chip("isf5", at("isfahan"), "اصفهان", "d", S(5) + 0.4, T_AYAN5, 0);
  chip("mos", at("moscow"), "مسکو", "u", T_SAFIR + 0.55, T_AYAN5 + 0.3, 0);
  chip("pra", at("prague"), "پراگ", "u", T_SAFIR + 0.9, T_TA5, 0);
  chip("rom", at("rome"), "رم", "d", T_SAFIR + 1.1, T_TA5, 0);
  chip("eur", at("prague"), "دربارهای اروپا", "u", T_EUROPE5 + 0.1, T_TA5 - 0.1, 1);
  dot("paris", S(6) + 0.4, S(7) - 0.2);
  chip("par", at("paris"), "پاریس، دربارِ لویی", "d", T_LOUIS, T_TAMAM6 - 0.2, 1);
  chip("par8", at("paris"), "حالا زن‌ها: پاشنه‌بلند!", "d", T_HEEL8 - 0.05, S(9) - 0.1, 1, "brick");
  chip("isf11", at("isfahan"), "ابزارِ نبرد", "d", T_ABZAR11, S(12) - 0.1, 1, "brick");
  chip("par11", at("paris"), "کفشِ مجلسی", "u", T_KAFSH11, S(12) - 0.1, 1);

  const mapTop = top + h / 2 - cam.y * cam.s;
  const edge = (p: Pt) => cl((p.x - 25) / 110) * cl((SW - 25 - p.x) / 110) * cl((p.y - Math.max(560, top, mapTop)) / 120) * cl((Math.min(1460, top + h) - p.y) / 120);
  const body = (c: { p: Pt; an: An | "c" }): Pt => ({ x: c.p.x + (c.an === "r" ? 130 : c.an === "l" ? -130 : 0), y: c.p.y });
  const shown = chips.map((c) => ({ ...c, k: c.k * edge(body(c)) * dim })).filter((c) => c.k > 0.01);

  /* L5: the envoys' road (gold thread) Isfahan → Caspian → Volga → Moscow → Prague → Rome → Madrid */
  const routeU = ramp(t, T_SAFIR - 0.1, T_EUROPE5 + 0.35, IO) * win(t, T_SAFIR - 0.2, S(6) + 0.1, 0.1, 0.4);
  const routePts = ROUTE.map(at);
  const seg = routePts.slice(1).map((p, i) => Math.hypot(p.x - routePts[i].x, p.y - routePts[i].y));
  const segTot = seg.reduce((a, b) => a + b, 0);
  const routeHead = (() => {
    let d = segTot * ramp(t, T_SAFIR - 0.1, T_EUROPE5 + 0.35, IO);
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const u = d / Math.max(1, seg[i]); return { x: routePts[i].x + (routePts[i + 1].x - routePts[i].x) * u, y: routePts[i].y + (routePts[i + 1].y - routePts[i].y) * u }; } d -= seg[i]; }
    return routePts[routePts.length - 1];
  })();
  /* L11: Isfahan → Paris arc, the boot rides it and turns into the stiletto */
  const isf = at("isfahan"), par = at("paris");
  const arcC = { x: (isf.x + par.x) / 2, y: Math.min(isf.y, par.y) - 60 };
  const travel = ramp(t, T_ABZAR11 - 0.1, T_TABDIL - 0.05, IO);
  const arcK = win(t, S(11) - 0.1, S(12) - 0.1, 0.3, 0.35);
  const rider = quad(isf, arcC, par, travel);
  const flip11 = ramp(t, T_TABDIL - 0.15, T_TABDIL + 0.25, IO);

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur} sep={sep} night={night}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {iranA > 0.01 && <path d={(BD.countries as Record<string, string>).iran} fill={`rgba(255,196,84,${0.15 * iranA})`} stroke="#FFE2A6" strokeOpacity={iranA} strokeWidth={sw * 1.2} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${sw * 4}px rgba(255,196,84,${0.6 * iranA}))` }} />}
          {euA > 0.01 && <path d={(BD.countries as Record<string, string>).europe} fill={`rgba(255,196,84,${0.08 * euA})`} stroke="#FFE2A6" strokeOpacity={euA * 0.7} strokeWidth={sw * 0.9} strokeLinejoin="round" />}
          {franceA > 0.01 && <path d={(BD.countries as Record<string, string>).france} fill={`rgba(255,196,84,${0.16 * franceA})`} stroke="#FFE2A6" strokeOpacity={franceA} strokeWidth={sw * 1.3} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 ${sw * 4}px rgba(255,196,84,${0.6 * franceA}))` }} />}
        </svg>
      </MapLayer>
      {night > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(8,14,40,${0.42 * night})` }} />}
      {mapTop > 1 && <div style={{ position: "absolute", left: 0, right: 0, top: mapTop - 2, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      {top + h < SH - 1 && <div style={{ position: "absolute", left: 0, right: 0, top: top + h, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.66) 0%, rgba(14,8,5,.32) 55%, rgba(14,8,5,0) 100%)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          {/* L2: a ring around Iran on «منطقه» */}
          {t > T_MANTAGHE - 0.1 && t < T_MANTAGHE + 1.4 && [0, 1].map((i) => {
            const u = ramp(t, T_MANTAGHE + i * 0.2, T_MANTAGHE + i * 0.2 + 1.1, OUT);
            if (u <= 0 || u >= 1) return null;
            const c = at("iran_c");
            return <circle key={i} cx={c.x} cy={c.y} r={60 + 700 * u} fill="none" stroke="#FFE2A6" strokeWidth={9 * (1 - u)} opacity={(1 - u) * 0.8} />;
          })}
          {/* L5: the road */}
          {routeU > 0.01 && (() => {
            const d = routePts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
            const len = segTot * ramp(t, T_SAFIR - 0.1, T_EUROPE5 + 0.35, IO);
            return (
              <g opacity={Math.min(1, routeU * 3) * win(t, T_SAFIR - 0.2, S(6) + 0.1, 0.1, 0.4)}>
                <path d={d} fill="none" stroke="rgba(20,10,4,.6)" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${len} ${segTot + 10}`} />
                <path d={d} fill="none" stroke="#FFD58A" strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${len} ${segTot + 10}`} style={{ filter: "drop-shadow(0 0 6px rgba(255,200,110,.9))" }} />
                {ROUTE.map((c, i) => { const p = routePts[i]; const dd = seg.slice(0, i).reduce((a, b) => a + b, 0); const k = len >= dd - 1 ? 1 : 0; return k ? <circle key={c} cx={p.x} cy={p.y} r={6} fill="#FFF4D6" stroke="#8a5a10" strokeWidth={1.5} /> : null; })}
                <g transform={`translate(${routeHead.x} ${routeHead.y - 26}) scale(0.16)`}><Boot t={t} /></g>
              </g>
            );
          })()}
          {/* L6–L8: the fashion spreads from Paris over Europe; it turns rose when the women take it */}
          {t > T_TAMAM6 - 0.2 && t < S(9) + 0.2 && (() => {
            const p0 = at("paris");
            const rose = ramp(t, T_HEEL8 - 0.1, T_HEEL8 + 0.6);
            return EU_PTS.map((ll, i) => {
              const p = atLL(ll), d = Math.hypot(p.x - p0.x, p.y - p0.y);
              const k = pop(t, T_TAMAM6 - 0.05 + d / 900, 0.3) * win(t, T_TAMAM6 - 0.1, S(9) + 0.1, 0.05, 0.35);
              if (k <= 0.01) return null;
              const rr = ramp(t, T_HEEL8 - 0.1 + d / 1400, T_HEEL8 + 0.3 + d / 1400) * rose;
              return <circle key={i} cx={p.x} cy={p.y} r={(5 + 1.5 * Math.sin(t * 3 + i)) * Math.min(1.2, k)} fill={rr > 0.5 ? "#FFB6C8" : "#FFE9B8"} opacity={Math.min(1, k)} style={{ filter: `drop-shadow(0 0 6px ${rr > 0.5 ? "rgba(255,120,160,.95)" : "rgba(255,200,110,.95)"})` }} />;
            });
          })()}
          {/* L11: the arc and the shoe that rides it */}
          {arcK > 0.01 && (
            <g opacity={arcK}>
              <path d={`M${isf.x},${isf.y} Q${arcC.x},${arcC.y} ${par.x},${par.y}`} fill="none" stroke="#FFD58A" strokeWidth={4} strokeDasharray="14 10" style={{ filter: "drop-shadow(0 0 6px rgba(255,200,110,.8))" }} />
              <circle cx={isf.x} cy={isf.y} r={8} fill="#FFF4D6" /><circle cx={par.x} cy={par.y} r={8} fill="#FFF4D6" />
              <ellipse cx={rider.x} cy={rider.y - 70} rx={120} ry={110} fill={flip11 > 0.5 ? "url(#v67pink)" : "url(#v67spot)"} />
              <g transform={`translate(${rider.x} ${rider.y - 50}) scale(${0.5 * Math.max(0.03, Math.abs(Math.cos(flip11 * Math.PI)))} 0.5)`}>
                {flip11 < 0.5 ? <Boot t={t} /> : <Stiletto t={t} />}
              </g>
            </g>
          )}
          {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {dots.map((d, i) => <Dot key={i} {...d} />)}
        </g>
      </svg>
      {shown.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}

      {/* L2: back to 1600; the boot with the thick tall heel; Persian riders (archive) */}
      {(() => {
        const a = win(t, S(2) - 0.1, T_ARTESH - 0.05, 0.3, 0.3);
        if (a <= 0.01) return null;
        return <Medal x={840} y={860} size={270} k={pop(t, S(2) - 0.05, 0.45) * a} t={t} label={t > T_SHAH2 ? "دورانِ شاه عباس" : "عقب‌برگرد…"}><YearDial t={t} /></Medal>;
      })()}
      <Print src="two-persians.jpg" pos="40% 50%" x={260} y={1030} w={360} h={270} rot={-4} k={pop(t, T_SAVAR2, 0.4) * win(t, T_SAVAR2 - 0.1, S(3) - 0.1, 0.1, 0.3) * dim} caption="سوارکارانِ ایرانی، قرنِ ۱۷" zoom={1.2} t={t} />
      {(() => {
        const a = win(t, T_CHAKME - 0.3, S(3) - 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={790} y={1000} size={320} k={pop(t, T_CHAKME - 0.25, 0.4) * a} t={t} label={t > T_KOLOFT - 0.1 ? "پاشنه: کلفت و بلند!" : "چکمه‌ی سوارکار"} warn={t > T_KOLOFT - 0.1}><BootMeasure t={t} /></Medal>;
      })()}
      {/* L3: for looks? no */}
      {(() => {
        const a = win(t, S(3) - 0.1, S(4) + 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={540} y={990} size={360} k={pop(t, S(3) - 0.05, 0.45) * a} t={t} label={t > T_NABOOD - 0.1 ? "اصلاً! کارِ جنگ بود" : "برای قشنگی؟"} warn={t > T_NABOOD - 0.1}><FancyBoot t={t} /></Medal>;
      })()}
      <Stamp x={800} y={800} text="سوسول‌بازی؟" tone="gold" fs={58} rot={-5} k={pop(t, T_SOSOL - 0.05, 0.3) * win(t, T_SOSOL - 0.1, S(4) - 0.05, 0.1, 0.25)} />

      {/* L6: Louis XIV's red heels (detail of Rigaud's 1701 portrait), the posing noble, the stamp */}
      <Print src="louis14-heels-wide.jpg" pos="50% 40%" zoom={1} x={285} y={1020} w={330} h={260} rot={-4} k={pop(t, T_HEELPOOSH, 0.4) * win(t, T_HEELPOOSH - 0.1, S(7) - 0.1, 0.1, 0.3) * dim} caption={`پاشنه‌ی قرمزِ لویی، ${FA(1701)}`} t={t} />
      {(() => {
        const a = win(t, T_POZ6 - 0.3, S(7) - 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={790} y={990} size={330} k={pop(t, T_POZ6 - 0.25, 0.4) * a} t={t} label="پُز با پاشنه‌ی قرمز!"><PosingNoble t={t} /></Medal>;
      })()}
      <Stamp x={540} y={1250} text="مردِ جنگی و باکلاس!" tone="gold" fs={54} rot={-3} k={pop(t, T_MARD6 - 0.05, 0.3) * win(t, T_MARD6 - 0.1, S(7) - 0.1, 0.1, 0.25)} />

      {/* L7: why did the men give it up? both hands hand it to the women */}
      <Glitch t={t} a={0.6 * win(t, S(7) - 0.1, S(7) + 0.6, 0.06, 0.3)} />
      <QTitle t={t} a0={S(7) - 0.1} a1={S(8) - 0.4} text="مردا چرا بی‌خیال شدن؟" pill="دو دستی دادنش به زن‌ها!" pillAt={T_DODASTI} />
      {(() => {
        const a = win(t, S(7) - 0.1, S(8) + 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={540} y={990} size={380} k={pop(t, S(7) - 0.05, 0.45) * a} t={t} label={t > T_ZANHA7 - 0.1 ? "تقدیم به زن‌ها!" : t > T_BIKHIAL7 - 0.1 ? "بی‌خیال شدن…" : "؟"}><HandOver t={t} /></Medal>;
      })()}
      {/* L8: the women take it as a sign of power; the scale levels */}
      {(() => {
        const a = win(t, S(8) - 0.1, S(9) + 0.05, 0.3, 0.3) * dim;
        if (a <= 0.01) return null;
        return <Medal x={540} y={995} size={370} k={pop(t, S(8) - 0.05, 0.45) * a} t={t} label={t > T_BARABAR - 0.1 ? "برابر!" : t > T_GHODRAT8 - 0.1 ? "قدرت" : "زن‌های اروپایی"}><Balance t={t} /></Medal>;
      })()}

      {/* L12: the prettier ending: the stiletto on its pedestal again */}
      <QTitle t={t} a0={S(12) - 0.1} a1={S(13) - 0.1} text="در نهایت سهمِ زن‌ها شد" pill="خیلی قشنگ‌تر و جذاب‌تر!" pillAt={T_GHASHANGTAR} />
      <Showcase t={t} a={win(t, S(12) - 0.1, S(13) - 0.05, 0.35, 0.3) * dim} k0={S(12) - 0.1} sahm={T_SAHM} />

      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <HookShoe t={t} />
      <VsPanel t={t} />
      <StirrupPanel t={t} />
      <CourtPanel t={t} />
      <PridePanel t={t} />
      <StreetPanel t={t} />
      <SharePanel t={t} />
      <Rewind t={t} a={Math.max(win(t, S(2) - 0.15, S(2) + 0.85, 0.08, 0.3), 0.8 * win(t, T_400 - 0.08, T_400 + 0.45, 0.05, 0.25))} />
      <HookTitle t={t} />
      <QTitle t={t} a0={S(13) - 0.1} a1={S(14) - 0.1} text="مردای امروز با پاشنه‌ی قرمز؟!" pill="چه سمی می‌شد!" pillAt={T_SAMI} />
      <QTitle t={t} a0={S(14) - 0.1} a1={T_END + 0.1} text="بفرستش برای رفیقت!" pill="همون که عاشقِ پاشنه‌بلنده" pillAt={T_ASHEGH} gold />
      {CARDS.map((d) => <Card key={d.from} d={d} t={t} />)}
      <EndFollow t={t} />
      <Logo />
      <Captions t={t} />
      {!silent && !times && <Html5Audio src={staticFile("v67/mix-norm.wav")} />}
    </AbsoluteFill>
  );
};

/* ---------- small medal drawings (200×200) ---------- */
/** reels + the year rolling back 2026 → 1600 */
const YearDial: React.FC<{ t: number }> = ({ t }) => {
  const u = ramp(t, S(2) - 0.05, T_SHAH2 + 0.3, IO);
  const y = Math.round(2026 - 426 * u);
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
/** the riding boot with a ruler on its heel («کلفت و بلند») */
const BootMeasure: React.FC<{ t: number }> = ({ t }) => {
  const m = ramp(t, T_KOLOFT - 0.15, T_BOLAND2 + 0.3, OUT);
  const hh = 50 * 0.5;
  return (
    <g>
      <g transform={`translate(112 ${150 - 50 + 2 * Math.sin(t * 2)}) scale(0.5) rotate(${2 * Math.sin(t * 1.4)})`}><Boot t={t} /></g>
      {m > 0.01 && (
        <g opacity={Math.min(1, m * 2)}>
          {/* width (thick) */}
          <path d={`M${112 + 7} 162 L${112 + 7 + 38 * m} 162`} stroke="#FF9C78" strokeWidth={3} />
          <path d={`M${119} 156 L119 168 M${119 + 38 * m} 156 L${119 + 38 * m} 168`} stroke="#FF9C78" strokeWidth={3} />
          {/* height (tall) */}
          <path d={`M${163} 150 L163 ${150 - hh * 2 * m}`} stroke="#FF9C78" strokeWidth={3} />
          <path d={`M157 150 L169 150 M157 ${150 - hh * 2 * m} L169 ${150 - hh * 2 * m}`} stroke="#FF9C78" strokeWidth={3} />
          <circle cx={140} cy={128} r={30 + 3 * Math.sin(t * 8)} fill="none" stroke="#FFE2A6" strokeWidth={2.5} strokeDasharray="6 5" />
        </g>
      )}
    </g>
  );
};
/** L3: the boot with a pink bow and a hand mirror («قشنگی؟ سوسول‌بازی؟»), crossed out on «نبود» */
const FancyBoot: React.FC<{ t: number }> = ({ t }) => {
  const bow = pop(t, T_GHASHANGI - 0.05, 0.35);
  const mir = pop(t, T_SOSOL - 0.05, 0.35);
  const x = ramp(t, T_NABOOD - 0.08, T_NABOOD + 0.2, OUT);
  return (
    <g>
      <g transform={`translate(116 ${148 + 2 * Math.sin(t * 2)}) scale(0.44)`}><Boot t={t} /></g>
      {bow > 0.01 && (
        <g transform={`translate(98 ${66}) scale(${Math.min(1.1, bow)}) rotate(${8 * Math.sin(t * 3)})`}>
          <path d="M0,0 C-22,-16 -30,8 -4,4 Z M0,0 C22,-16 30,8 4,4 Z" fill="#FF8FB0" stroke="#9a2a4a" strokeWidth={1.6} />
          <circle r={5} fill="#E0507A" />
          <path d="M-2,4 L-10,22 M2,4 L10,22" stroke="#FF8FB0" strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {mir > 0.01 && (
        <g transform={`translate(46 70) rotate(${-20 + 6 * Math.sin(t * 4)}) scale(${Math.min(1.1, mir)})`}>
          <ellipse rx={18} ry={22} fill="#CFE6F0" stroke={GOLD} strokeWidth={4} />
          <path d="M-8,-10 L4,-14" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          <rect x={-3} y={22} width={6} height={22} rx={2} fill={GOLD} />
          <Sparkle x={20} y={-22} r={8 * (0.7 + 0.3 * Math.sin(t * 9))} a={1} />
        </g>
      )}
      {x > 0.01 && <path d={`M40,40 L${40 + 120 * x},${40 + 120 * x} M160,40 L${160 - 120 * x},${40 + 120 * x}`} stroke="#E2553A" strokeWidth={14} strokeLinecap="round" opacity={0.92} />}
    </g>
  );
};
/** L6: a noble in a curly wig and feather hat, hand on hip, showing off his red heels */
const PosingNoble: React.FC<{ t: number }> = ({ t }) => {
  const pose: Pose = { lean: 4 * Math.sin(t * 2), aL: [40, 150], aR: [-60, -150 + 10 * Math.sin(t * 3)], lL: [-6, -2], lR: [22, 6] };
  return (
    <g>
      {[[40, 50], [160, 60], [150, 150], [46, 150]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} r={9 * (0.6 + 0.4 * Math.sin(t * 7 + i))} a={1} />)}
      <g transform="translate(100 122) scale(0.52)">
        <Person t={t} pose={pose} outfit="noble" shoe="heel" dir={1} face={<Face t={t} eyes="happy" mouth="smug" hat="wig" />} />
      </g>
      <circle cx={114} cy={186} r={13 + 2 * Math.sin(t * 8)} fill="none" stroke="#FF9C78" strokeWidth={2.5} />
    </g>
  );
};
/** L7: two lace-cuffed hands hand the red-heeled court shoe over to a woman's hand */
const HandOver: React.FC<{ t: number }> = ({ t }) => {
  // the man offers the red-heeled shoe on both palms (from the lower left); on «زن‌ها» a woman's hand (lower right) takes it
  const offer = ramp(t, T_DODASTI - 0.45, T_DODASTI + 0.1, IO);
  const take = ramp(t, T_ZANHA7 - 0.2, T_ZANHA7 + 0.3, IO);
  const px = 64 + 30 * offer, py = 128 - 8 * offer;
  const sx = px + 70 * take, sy = py - 6 - 10 * take;
  const palm = (x: number, y: number, k: string, sleeve: string, cuff: string, mirror = false) => (
    <g key={k} transform={`translate(${x} ${y}) ${mirror ? "scale(-1 1)" : ""}`}>
      <path d="M-70,60 L-14,10" stroke={sleeve} strokeWidth={18} strokeLinecap="round" />
      <path d="M-22,4 Q-10,14 -16,24" stroke={cuff} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M-14,8 Q0,-2 26,0 Q34,2 30,8 Q20,14 -6,16 Z" fill="#E8B98A" stroke="#8a5a2a" strokeWidth={1.4} />
      <path d="M26,0 q6,-4 10,0 M22,-2 q6,-5 10,-1" stroke="#8a5a2a" strokeWidth={1.2} fill="none" />
    </g>
  );
  return (
    <g>
      {t < T_DODASTI && <text x={100} y={70} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={64} fill={GOLD} opacity={0.85 * ramp(t, T_BIKHIAL7 - 0.2, T_BIKHIAL7 + 0.2)}>؟</text>}
      {take < 0.6 && <>{palm(px - 14, py + 6, "a", "#2F4A78", "#F7F2E8")}{palm(px + 8, py + 12, "b", "#2F4A78", "#F7F2E8")}</>}
      {/* the 17th-c. court shoe with its red heel */}
      <g transform={`translate(${sx} ${sy - 10}) scale(0.34) rotate(${-4 + 3 * Math.sin(t * 3)})`}><CourtShoe /></g>
      {take > 0.01 && <g opacity={Math.min(1, take * 2)}>{palm(sx + 18 + 40 * (1 - take), sy + 26, "w", "#C25A72", "#F4E2C8", true)}</g>}
      {take > 0.6 && [[150, 60], [60, 70], [170, 150]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} r={9 * (0.6 + 0.4 * Math.sin(t * 7 + i))} a={take} fill="#FFD6E0" />)}
    </g>
  );
};
/** a 17th-century court shoe: square toe, high tongue with a gold rosette, red block heel (heel at -x), sole at y = 90 */
const CourtShoe: React.FC = () => (
  <g>
    <path d="M-150,86 L-94,86 L-100,172 L-144,172 Z" fill="#D0202A" stroke="#3a0408" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-140,92 L-104,92 L-108,160" stroke="rgba(255,190,190,.5)" strokeWidth={6} fill="none" />
    <path d="M-154,88 C-160,30 -128,2 -92,4 L-36,16 L24,-40 L52,-30 L42,22 C96,30 150,44 176,64 L178,92 L-154,92 Z" fill="#2A1E18" stroke="#000" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-140,70 C-138,36 -116,18 -92,18 L-40,28" stroke="rgba(255,255,255,.18)" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M-154,92 L178,92" stroke="#D0202A" strokeWidth={8} />
    <g transform="translate(38 -6)">
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={18 * Math.cos((a * Math.PI) / 180)} cy={18 * Math.sin((a * Math.PI) / 180)} rx={13} ry={8} transform={`rotate(${a} ${18 * Math.cos((a * Math.PI) / 180)} ${18 * Math.sin((a * Math.PI) / 180)})`} fill="#D0202A" stroke="#3a0408" strokeWidth={3} />)}
      <circle r={11} fill="url(#v67g)" stroke="#6b3d10" strokeWidth={3} />
    </g>
  </g>
);
/** L8: the balance — a man's head on one pan, a woman's on the other; it levels on «برابرن» */
const Balance: React.FC<{ t: number }> = ({ t }) => {
  const lift = ramp(t, T_GHODRAT8 - 0.1, T_BARABAR + 0.2, IO);
  const ang = -16 * (1 - lift) + 1.5 * Math.sin(t * 2) * lift;
  const r = (ang * Math.PI) / 180;
  const L = 66;
  const pL = { x: 100 - L * Math.cos(r), y: 78 - L * Math.sin(r) }, pR = { x: 100 + L * Math.cos(r), y: 78 + L * Math.sin(r) };
  const pan = (p: { x: number; y: number }, kind: "man" | "woman", k: string) => (
    <g key={k}>
      <path d={`M${p.x},${p.y} L${p.x - 24},${p.y + 40} M${p.x},${p.y} L${p.x + 24},${p.y + 40}`} stroke="#C9A060" strokeWidth={2} />
      <path d={`M${p.x - 30},${p.y + 40} Q${p.x},${p.y + 58} ${p.x + 30},${p.y + 40} Z`} fill="url(#v67g)" stroke="#6b3d10" strokeWidth={1.4} />
      <g transform={`translate(${p.x - 22} ${p.y - 8}) scale(0.22)`}><Face t={t} kind={kind} hat={kind === "man" ? "wig" : "none"} eyes={kind === "woman" && lift > 0.5 ? "happy" : "dot"} mouth={kind === "woman" ? (lift > 0.5 ? "grin" : "line") : lift > 0.5 ? "o" : "smug"} /></g>
    </g>
  );
  return (
    <g>
      <path d="M100,78 L100,170 M70,172 L130,172" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${pL.x},${pL.y} L${pR.x},${pR.y}`} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
      <circle cx={100} cy={78} r={7} fill="#FFE2A6" />
      {pan(pL, "man", "m")}
      {pan(pR, "woman", "w")}
      {t > T_HEEL8 - 0.1 && <g transform={`translate(${pR.x + 30} ${pR.y + 20}) scale(${0.09 * pop(t, T_HEEL8 - 0.05, 0.35)})`}><Stiletto t={t} /></g>}
    </g>
  );
};

/* ---------- titles ---------- */
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.3, S(1) + 0.1, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, -0.3, 0.14, BACK), k2 = ramp(t, -0.2, 0.3, BACK);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * -30}px)` }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 140, lineHeight: 1.12, transform: `scale(${0.8 + 0.2 * k1}) rotate(${-2 * Math.min(1, k1)}deg)`, ...goldText }}>پاشنه‌بلند</div>
      <div style={{ display: "inline-block", marginTop: 4, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 52, padding: "0 32px 8px", borderRadius: 18, opacity: Math.min(1, k2 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k2)})` }}>کفشِ جنگیِ سوارکارا!</div>
    </div>
  );
};
const QTitle: React.FC<{ t: number; a0: number; a1: number; text: string; pill: string; pillAt: number; gold?: boolean }> = ({ t, a0, a1, text, pill, pillAt, gold }) => {
  const a = win(t, a0, a1, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, a0, a0 + 0.45, BACK), k2 = pop(t, pillAt - 0.1, 0.4);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: a }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: text.length > 18 ? 76 : 90, lineHeight: 1.2, transform: `scale(${0.8 + 0.2 * k1})`, ...goldText }}>{text}</div>
      <div style={{ display: "inline-block", marginTop: 14, ...(gold ? PILL : BPILL), fontFamily: FA_T, fontWeight: 900, fontSize: 52, padding: "0 32px 8px", borderRadius: 18, opacity: Math.min(1, k2 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k2)})` }}>{pill}</div>
    </div>
  );
};

/* ---------- hook ---------- */
/** velvet cushion on a marble column, top of the cushion at (x, y) */
const Pedestal: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* a fluted marble column with a capital */}
    <rect x={-92} y={44} width={184} height={250} fill="url(#v67marble)" />
    {[-62, -31, 0, 31, 62].map((fx) => <rect key={fx} x={fx - 6} y={58} width={12} height={232} rx={6} fill="rgba(80,70,56,.16)" />)}
    <rect x={-104} y={44} width={208} height={14} fill="url(#v67marble)" stroke="rgba(80,70,56,.35)" strokeWidth={1.5} />
    <rect x={-132} y={20} width={264} height={26} rx={5} fill="url(#v67marble)" stroke="rgba(80,70,56,.35)" strokeWidth={1.5} />
    <path d="M-132,32 Q-150,32 -150,46 Q-136,50 -128,40 M132,32 Q150,32 150,46 Q136,50 128,40" stroke="rgba(80,70,56,.45)" strokeWidth={3} fill="none" />
    <path d="M-220,8 Q-230,-26 -180,-30 L180,-30 Q230,-26 220,8 Q200,20 0,22 Q-200,20 -220,8 Z" fill="url(#v67velvet)" stroke="#2a0408" strokeWidth={2} />
    <path d="M-180,-24 Q0,-36 180,-24" stroke="rgba(255,200,200,.25)" strokeWidth={4} fill="none" />
    {[-210, 210].map((cx) => <g key={cx}><path d={`M${cx},4 l${cx < 0 ? -8 : 8},34`} stroke={GOLD} strokeWidth={4} /><circle cx={cx + (cx < 0 ? -9 : 9)} cy={42} r={7} fill={GOLD} /></g>)}
  </g>
);
/** hook scene A: the red stiletto on its pedestal at night; on «۴۰۰ سال پیش» it flips into the Safavid boot, «جنگی/لاتی», then the horseman passes */
const HookShoe: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, -0.4, S(1) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const kIn = ramp(t, -0.4, 0.2, BACK);
  const flip = ramp(t, T_400 - 0.18, T_400 + 0.22, IO);
  const sx = Math.max(0.03, Math.abs(Math.cos(flip * Math.PI)));
  const mv = ramp(t, T_RIDER0 - 0.25, T_RIDER0 + 0.3, IO);
  const S0 = (flip < 0.5 ? 1.32 : 1.08) * (0.8 + 0.2 * kIn);
  const sc = S0 * (1 - 0.48 * mv);
  const bx = 560 + (830 - 560) * mv, by = 1150 + (880 - 1150) * mv;
  const swords = pop(t, T_JANGI0 - 0.1, 0.35) * (1 - mv);
  const hx = 1380 - 1800 * ramp(t, T_RIDER0 - 0.15, T_RIDER0 + 1.55, LIN);
  const pedA = 1 - mv;
  return (
    <>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: a }}>
        {DEFS}
        <ellipse cx={bx} cy={by - 170 * sc} rx={380 * (1 - 0.4 * mv)} ry={420 * (1 - 0.4 * mv)} fill={flip < 0.5 ? "url(#v67pink)" : "url(#v67spot)"} />
        {pedA > 0.01 && <g opacity={pedA}><Pedestal x={540} y={1150} /></g>}
        {swords > 0.01 && [-1, 1].map((s) => (
          <g key={s} transform={`translate(${bx + s * 40} ${by - 150}) rotate(${s * (38 + 8 * Math.sin(t * 6))}) scale(${1.6 * Math.min(1.1, swords)})`} opacity={Math.min(1, swords)}><Sword /></g>
        ))}
        <g transform={`translate(${bx} ${by - 100 * sc}) scale(${sc * sx} ${sc}) rotate(${(flip < 0.5 ? 2 : 1) * Math.sin(t * 1.6)})`}>
          {flip < 0.5 ? <Stiletto t={t} /> : <Boot t={t} mud={ramp(t, T_400 + 0.2, T_400 + 0.8)} />}
        </g>
        {flip < 0.5 && t > T_ZAN0 - 0.2 && [[-260, -260], [240, -200], [-220, -40], [250, -10]].map(([dx, dy], i) => <Sparkle key={i} x={540 + dx} y={1150 + dy} r={16 * (0.6 + 0.4 * Math.sin(t * 8 + i))} a={ramp(t, T_ZAN0 - 0.2, T_ZAN0 + 0.2)} />)}
        {/* dust puff when it flips */}
        {flip > 0.3 && flip < 1 && t < T_400 + 0.9 && Array.from({ length: 10 }, (_, i) => { const u = ramp(t, T_400, T_400 + 0.8, OUT); const an = (i / 10) * Math.PI * 2; return <circle key={i} cx={560 + Math.cos(an) * 220 * u} cy={1050 + Math.sin(an) * 90 * u} r={18 + 30 * u} fill="rgba(210,180,140,.5)" opacity={1 - u} />; })}
        {/* the Qizilbash horseman gallops right → left */}
        {hx < 1380 && hx > -420 && (
          <g transform={`translate(${hx} 1040) scale(0.86)`}>
            <HorseRider t={t} speed={1.2} />
          </g>
        )}
      </svg>
      <HudTag x={790} y={700} k={pop(t, T_ZAN0 - 0.05, 0.35) * (1 - ramp(t, T_400 - 0.2, T_400)) * a} text="امروز: کفشِ زنونه" />
      <HudTag x={270} y={700} k={pop(t, T_400 - 0.05, 0.35) * a} text={`${FA(400)} سال پیش`} big />
      <Stamp x={300} y={880} text="جنگی!" fs={74} rot={-7} k={pop(t, T_JANGI0 - 0.05, 0.3) * win(t, T_JANGI0 - 0.1, T_RIDER0 + 0.1, 0.1, 0.25) * a} />
      <Stamp x={300} y={1010} text="لاتی!" tone="gold" fs={74} rot={5} k={pop(t, T_LATI - 0.05, 0.3) * win(t, T_LATI - 0.1, T_RIDER0 + 0.1, 0.1, 0.25) * a} />
      <HudTag x={540} y={1240} k={pop(t, T_SHAH0 - 0.05, 0.35) * a} text="سوارکارای شاه عباس صفوی" big />
    </>
  );
};
/** hook scene B (L1): the boot of battle vs today's party shoe, «؟» between them */
const VsPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(1) - 0.15, S(2) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const kb = pop(t, T_ABZAR1 - 0.25, 0.4), ks = pop(t, T_KAFSH1 - 0.1, 0.4);
  const clash = win(t, T_KHASHEN - 0.1, T_KAFSH1, 0.1, 0.3);
  const arr = ramp(t, T_ZANANE1 - 0.15, T_ZANANE1 + 0.35, OUT);
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <rect x={480} y={0} width={480} height={PH} fill="rgba(120,30,16,.22)" />
        <rect x={0} y={0} width={480} height={PH} fill="rgba(255,120,150,.08)" />
        <line x1={480} y1={30} x2={480} y2={PH - 30} stroke="rgba(242,184,96,.35)" strokeWidth={2} strokeDasharray="8 8" />
        {/* right: the boot of battle */}
        <ellipse cx={720} cy={300} rx={200} ry={210} fill="url(#v67spot)" opacity={kb} />
        {clash > 0.01 && [-1, 1].map((s) => (
          <g key={s} transform={`translate(${720 + s * 26} 250) rotate(${s * (40 - 14 * Math.sin(t * 14) * clash)}) scale(1.25)`} opacity={clash}><Sword /></g>
        ))}
        {kb > 0.01 && <g transform={`translate(${760 + (clash > 0.3 ? 3 * Math.sin(t * 50) : 0)} ${460 - 100 * 0.95}) scale(${0.95 * Math.min(1.05, kb)})`}><Boot t={t} mud={0.6} /></g>}
        {/* left: the party shoe */}
        <ellipse cx={240} cy={330} rx={200} ry={200} fill="url(#v67pink)" opacity={ks} />
        {ks > 0.01 && <g transform={`translate(250 ${450 - 100 * 0.92}) scale(${0.92 * Math.min(1.05, ks)})`}><Stiletto t={t} /></g>}
        {ks > 0.01 && t > T_MAJLESI1 - 0.1 && [[90, 200], [400, 230], [120, 400], [380, 420]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} r={13 * (0.6 + 0.4 * Math.sin(t * 8 + i))} a={ramp(t, T_MAJLESI1 - 0.1, T_MAJLESI1 + 0.2)} />)}
        {/* the arrow + «؟» */}
        {arr > 0.01 && (
          <g opacity={Math.min(1, arr * 2)}>
            <path d={`M600,120 Q480,${60} ${600 - 240 * arr},120`} fill="none" stroke="#FFE2A6" strokeWidth={7} strokeLinecap="round" />
            {arr > 0.9 && <path d="M372,104 L350,122 L376,136" fill="none" stroke="#FFE2A6" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
            <text x={480} y={98} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={86 * Math.min(1, arr * 1.4)} fill={GOLD} transform={`rotate(${8 * Math.sin(t * 4)} 480 70)`} style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,.7))" }}>؟</text>
          </g>
        )}
      </svg>
      {kb > 0.01 && <div style={{ position: "absolute", right: 70, top: 26, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 40, padding: "0 22px 6px", borderRadius: 16, opacity: Math.min(1, kb), transform: `rotate(3deg) scale(${0.7 + 0.3 * Math.min(1, kb)})` }}>ابزارِ نبرد</div>}
      {ks > 0.01 && <div style={{ position: "absolute", left: 70, top: 26, ...PILL, fontFamily: FA_T, fontWeight: 900, fontSize: 40, padding: "0 22px 6px", borderRadius: 16, opacity: Math.min(1, ks), transform: `rotate(-3deg) scale(${0.7 + 0.3 * Math.min(1, ks)})` }}>کفشِ مجلسی</div>}
    </Panel>
  );
};

/* ---------- L4: the stirrup ---------- */
const StirrupPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(4) - 0.15, S(5) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const slide = ramp(t, T_RECAB - 0.3, T_LOCK - 0.02, IO);
  const lock = ramp(t, T_LOCK - 0.05, T_LOCK + 0.3, BACK);
  const stand = ramp(t, T_TAMAM - 0.1, T_STAND + 0.2, IO);
  const shoot = win(t, T_RAGBAR - 0.15, T_SHAMSHIR - 0.05, 0.1, 0.1);
  const slash = ramp(t, T_SHAMSHIR - 0.1, T_SHAMSHIR + 0.1);
  const inset = win(t, S(4) + 0.1, T_TAMAM - 0.1, 0.3, 0.35);
  const scroll = (t * 520) % 160;
  const label = t > T_DAST - 0.1 ? "دو دستِ آزاد: تیر و شمشیر!" : t > T_TAMAM - 0.1 ? "تمام‌قد رو اسب!" : t > T_NOFALL - 0.1 ? "نمی‌افته!" : t > T_LOCK - 0.05 ? "پاشنه تو رکاب قفل شد" : "پاشنه + رکابِ فلزی";
  const HX = 520, HY = 300;
  return (
    <Panel a={a} bg="linear-gradient(180deg, #6A4A3A 0%, #C9925A 58%, #8A5A34 100%)">
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {/* far hills + ground racing by */}
        <path d={`M0,330 Q120,270 240,310 Q380,250 520,300 Q680,240 820,300 Q900,280 960,300 L960,560 L0,560 Z`} fill="#8A5A3A" opacity={0.7} />
        <rect x={0} y={448} width={PW} height={112} fill="#6A4226" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i * 160 - scroll} y={470} width={70} height={6} rx={3} fill="rgba(255,220,170,.25)" />)}
        {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={((i * 197 + 40) - t * 300) % 1000 + (((i * 197 + 40) - t * 300) % 1000 < 0 ? 1000 : 0) - 20} cy={500 + 20 * rnd(i)} r={4 + 4 * rnd(i + 3)} fill="#4a2c16" />)}
        {/* the horseman (galloping in place, the world scrolls) */}
        <g transform={`translate(${HX} ${HY}) scale(0.98)`}>
          <HorseRider t={t} speed={1} stand={stand} shoot={shoot} slash={slash} lockGlow={win(t, T_LOCK - 0.05, T_TAMAM, 0.1, 0.4)} />
        </g>
        {/* the arrows */}
        {shoot > 0.01 && Array.from({ length: 8 }, (_, i) => {
          const t0 = T_RAGBAR - 0.05 + i * 0.09;
          const u = (t - t0) / 0.7;
          if (u <= 0 || u >= 1) return null;
          return <Arrow key={i} x={HX - 130 - 620 * u} y={HY - 150 - 30 * u + 8 * rnd(i)} rot={180 + 4 * (rnd(i + 5) - 0.5)} s={1.1} o={1 - u * u} />;
        })}
        {/* «تمام‌قد» arrow */}
        {stand > 0.05 && stand < 1 && <path d={`M${HX + 120},${HY - 40} L${HX + 120},${HY - 40 - 110 * stand}`} stroke="#FFE2A6" strokeWidth={6} strokeLinecap="round" />}
        {stand > 0.05 && <path d={`M${HX + 104},${HY - 130 * stand} L${HX + 120},${HY - 150 * stand} L${HX + 136},${HY - 130 * stand}`} stroke="#FFE2A6" strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.min(1, stand * 2) * (1 - ramp(t, T_DAST, T_DAST + 0.4))} />}
        {/* the close-up of the lock */}
        {inset > 0.01 && (
          <g transform={`translate(${770} ${120}) scale(${0.8 + 0.2 * inset})`} opacity={inset}>
            <circle r={112} fill="#1c1209" stroke={GOLD} strokeWidth={4} />
            <clipPath id="v67inset"><circle r={106} /></clipPath>
            <g clipPath="url(#v67inset)"><g transform="translate(-100 -100)"><StirrupLock t={t} slide={slide} lock={lock} /></g></g>
          </g>
        )}
        {inset > 0.01 && <path d={`M${770 - 70},${120 + 80} L${HX - 10 + 20},${HY + 48}`} stroke="rgba(255,226,160,.7)" strokeWidth={2.5} strokeDasharray="6 6" opacity={inset} />}
      </svg>
      <div dir="rtl" style={{ position: "absolute", right: 28, bottom: 22, padding: "2px 20px 8px", borderRadius: 16, background: "rgba(20,12,6,.9)", border: "1.5px solid rgba(242,184,96,.8)", fontFamily: FA_UI, fontWeight: 900, fontSize: 36, color: t > T_LOCK - 0.05 && t < T_NOFALL ? GOLD : INK, whiteSpace: "nowrap" }}>{label}</div>
    </Panel>
  );
};

/* ---------- L5: the court gawps at the boot ---------- */
const CourtPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, T_TA5 - 0.15, S(6) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const seen = t > T_SEE5 - 0.1;
  const hype = win(t, T_JOGIR - 0.1, T_BEHBEH + 1.4, 0.1, 0.3);
  const NOB = [
    { x: 150, c: "#2F4A78", plume: "#F4EEE2", sc: 0.98 },
    { x: 300, c: "#6A2E4A", plume: "#FFB6C8", sc: 1.06 },
    { x: 450, c: "#2E5A4A", plume: "#FFE2A6", sc: 0.96 },
  ];
  const badges: [number, string, "gold" | "brick"][] = [[T_POZ5, "نشانه‌ی پُز", "gold"], [T_MAYE, "مایه‌داری", "gold"], [T_GHODRAT5, "قدرتِ جنگی", "brick"]];
  return (
    <Panel a={a} bg="linear-gradient(180deg, #4A1820, #24080C)">
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {[80, 320, 560, 800].map((x) => <g key={x}><rect x={x} y={0} width={34} height={430} fill="rgba(232,192,112,.18)" /><rect x={x - 6} y={0} width={46} height={18} fill="rgba(232,192,112,.3)" /></g>)}
        <path d="M0,0 L960,0 L960,40 Q720,90 480,40 Q240,90 0,40 Z" fill="#7A1E2A" stroke="rgba(232,192,112,.5)" strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 80 + ((i % 2) * 0)} y={430} width={80} height={130} fill={i % 2 ? "#2a1810" : "#C9B08A"} opacity={0.9} />)}
        <rect x={0} y={426} width={PW} height={6} fill="#B8862E" />
        {/* the boot on its cushion */}
        <ellipse cx={720} cy={290} rx={200} ry={220} fill="url(#v67spot)" />
        <g transform="translate(720 430) scale(0.5)"><Pedestal x={0} y={-10} s={0.9} /></g>
        <g transform={`translate(${734} ${416 - 50 * 0.62}) scale(0.62) rotate(${2 * Math.sin(t * 1.5)})`}><Boot t={t} /></g>
        {/* the nobles */}
        {NOB.map((n, i) => {
          const jump = hype > 0.01 ? Math.abs(Math.sin(t * 9 + i * 1.3)) * 34 * hype : 0;
          const pose: Pose = hype > 0.3 ? { lean: 6 * Math.sin(t * 9 + i), aL: [150, 170], aR: [-150, -170], lL: [-10, 0], lR: [10, 0] } : { lean: seen ? 8 : 0, aL: [20, 10], aR: seen ? [-70, -100] : [-20, -10], lL: [-8, 0], lR: [8, 0] };
          return (
            <g key={i} transform={`translate(${n.x} ${312 - jump}) scale(${n.sc})`}>
              <Person t={t} pose={pose} outfit="noble" shoe="flat" color={n.c} dir={1}
                face={<Face t={t} eyes={hype > 0.3 ? "stars" : seen ? "wide" : "dot"} look={1} mouth={hype > 0.3 ? "grin" : seen ? "o" : "line"} hat="feather" plume={n.plume} />} />
            </g>
          );
        })}
        {/* badges over the boot */}
        {badges.map(([at, , tone], i) => {
          const k = pop(t, at - 0.05, 0.35);
          if (k <= 0.01) return null;
          const y = 70 + i * 64;
          return (
            <g key={i} transform={`translate(${660 + (i - 1) * 8} ${y}) scale(${Math.min(1.1, k)})`} opacity={Math.min(1, k)}>
              {tone === "brick" ? <g transform="translate(-118 0) rotate(-40) scale(0.36)"><Sword /></g> : i === 0 ? <Sparkle x={-118} y={0} r={18} a={1} /> : <g>{[0, 1, 2].map((j) => <ellipse key={j} cx={-118} cy={10 - j * 8} rx={18} ry={6} fill="url(#v67g)" stroke="#6b3d10" strokeWidth={1.2} />)}</g>}
            </g>
          );
        })}
      </svg>
      {badges.map(([at, text, tone], i) => {
        const k = pop(t, at - 0.05, 0.35);
        if (k <= 0.01) return null;
        return <div key={i} dir="rtl" style={{ position: "absolute", left: 590 + (i - 1) * 8, top: 70 + i * 64, transform: `translate(0,-50%) scale(${0.6 + 0.4 * Math.min(1.1, k)})`, transformOrigin: "0% 50%", opacity: Math.min(1, k), ...(tone === "brick" ? BPILL : PILL), fontFamily: FA_T, fontWeight: 900, fontSize: 38, padding: "0 20px 6px", borderRadius: 14, whiteSpace: "nowrap", border: "2px solid rgba(255,244,234,.8)" }}>{text}</div>;
      })}
      <Bubble x={330} y={118} k={pop(t, T_BEHBEH - 0.05, 0.35) * (1 - ramp(t, T_POZ5 - 0.3, T_POZ5))} text="به‌به! عجب چیز خفنیه!" tail="l" fs={38} />
    </Panel>
  );
};

/* ---------- L9–L10: the proud noble ---------- */
const PridePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(9) - 0.15, S(11) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const walk = ramp(t, T_DIDAN9 - 0.3, T_ZANHA9 + 0.9, OUT);
  const swell = ramp(t, T_GHOROOR - 0.1, T_GHOROOR + 0.4, BACK) * (1 - ramp(t, T_BARKHORD, T_BARKHORD + 0.3));
  const crack = ramp(t, T_BARKHORD - 0.05, T_BARKHORD + 0.2);
  const quit = ramp(t, T_BIKHIAL10 - 0.1, T_BIKHIAL10 + 0.2);
  const fly = ramp(t, T_BIKHIAL10 - 0.05, T_BIKHIAL10 + 0.8, LIN);
  const angry = t > T_BARKHORD - 0.05;
  const shocked = t > T_DIDAN9 - 0.05;
  const manPose: Pose = quit > 0.5
    ? { lean: -4, aL: [30, 60], aR: [-30, -60], lL: [-6, 0], lR: [6, 0] }
    : { lean: 0, aL: [40, 150], aR: [-40, -150], lL: [-8, 0], lR: [8, 0] };
  const WOMEN = [{ x0: 1120, x1: 640, c: "#C25A72" }, { x0: 1260, x1: 820, c: "#8E5AB0" }];
  return (
    <Panel a={a} bg="linear-gradient(180deg, #3E2A1C, #1E120A)">
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {[120, 360, 600, 840].map((x) => <g key={x}><rect x={x - 70} y={40} width={140} height={250} rx={70} fill="rgba(140,180,220,.12)" stroke="rgba(232,192,112,.35)" strokeWidth={3} /></g>)}
        <rect x={0} y={440} width={PW} height={120} fill="#2a1a10" />
        <rect x={0} y={436} width={PW} height={6} fill="#B8862E" />
        {/* the women walk in on their heels */}
        {WOMEN.map((w, i) => {
          const x = w.x0 + (w.x1 - w.x0) * ramp(t, T_DIDAN9 - 0.3 + i * 0.15, T_ZANHA9 + 0.9 + i * 0.15, OUT);
          const step = walk < 1 ? Math.sin(t * 10 + i) : 0;
          return (
            <g key={i} transform={`translate(${x} ${318 - 4 * Math.abs(step)}) scale(1.0)`}>
              <Person t={t} pose={{ lean: 0, aL: [30, 40], aR: [-30, -40], lL: [-6 + 12 * step, -6 + 12 * step], lR: [6 - 12 * step, 6 - 12 * step], legLen: [50, 54] }} outfit="gown" shoe="heel" color={w.c} heelC="#D0202A" dir={-1}
                face={<Face t={t} kind="woman" eyes="happy" mouth="smile" />} />
            </g>
          );
        })}
        {/* the noble */}
        <g transform={`translate(${280} ${312})`}>
          {crack > 0.01 && [0, 1, 2].map((i) => { const u = ((t - T_BARKHORD) * 1.2 + i / 3) % 1; return <circle key={i} cx={-30 + 30 * i} cy={-290 - 60 * u} r={10 + 16 * u} fill="rgba(240,240,240,.6)" opacity={(1 - u) * crack * (1 - quit)} />; })}
          <Person t={t} pose={manPose} outfit="noble" shoe={quit > 0.5 ? "flat" : "heel"} dir={1} chest={swell}
            face={<Face t={t} eyes={angry ? "angry" : shocked ? "shock" : "happy"} mouth={angry ? (quit > 0.5 ? "line" : "open") : shocked ? "o" : "smug"} hat="wig" red={angry ? 0.7 : 0} />} />
          {/* the pride badge cracks */}
          {swell + crack > 0.01 && (
            <g transform={`translate(0 -66) scale(${0.8 + 0.3 * swell})`} opacity={Math.min(1, swell + crack) * (1 - quit)}>
              <rect x={-46} y={-20} width={92} height={40} rx={12} fill="url(#v67g)" stroke="#6b3d10" strokeWidth={2} />
              <text x={0} y={10} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={26} fill="#2a1606">غرور</text>
              {crack > 0.01 && <path d={`M-8,-20 L2,-6 L-6,4 L6,20`} stroke="#1a0a04" strokeWidth={3 * crack} fill="none" />}
            </g>
          )}
        </g>
        {/* he kicks the heels off */}
        {fly > 0.01 && fly < 1 && [0, 1].map((i) => {
          const u = fly;
          const x = 280 + (i ? 20 : -10) - (i ? 160 : 260) * u, y = 430 - 260 * Math.sin(u * Math.PI) + 100 * u;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${u * 540 * (i ? 1 : -1)}) scale(0.2)`}><CourtShoe /></g>
          );
        })}
      </svg>
      <Bubble x={300} y={86} k={pop(t, T_AIBABA - 0.05, 0.35) * (1 - ramp(t, T_BIKHIAL10 - 0.3, T_BIKHIAL10))} text="ای بابا، این که دیگه زنونه شد!" tail="l" fs={34} warn />
      {(() => { const k = pop(t, T_BIKHIAL10 - 0.05, 0.3); return k > 0.01 && <div dir="rtl" style={{ position: "absolute", left: 300, top: 462, transform: `rotate(-6deg) scale(${1.6 - 0.6 * Math.min(1, k)})`, opacity: Math.min(1, k * 1.5), ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 56, padding: "0 24px 8px", borderRadius: 18, border: "3px solid rgba(255,244,234,.85)", whiteSpace: "nowrap" }}>بی‌خیالِ پاشنه!</div>; })()}
      {t > T_ZANANE10 - 0.1 && t < T_BIKHIAL10 && [[640, 90], [820, 70], [730, 40]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y + 6 * Math.sin(t * 6 + i), fontFamily: FA_T, fontWeight: 900, fontSize: 40, color: "#FFB6C8", opacity: 0.9 }}>♥</div>)}
    </Panel>
  );
};

/* ---------- L12: the stiletto on the pedestal, in daylight ---------- */
const Showcase: React.FC<{ t: number; a: number; k0: number; sahm: number }> = ({ t, a, k0, sahm }) => {
  if (a <= 0.01) return null;
  const k = ramp(t, k0, k0 + 0.5, BACK);
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: a }}>
      {DEFS}
      <ellipse cx={540} cy={930} rx={420} ry={430} fill="url(#v67pink)" />
      <Pedestal x={540} y={1160} s={0.95} />
      <g transform={`translate(560 ${1160 - 100 * 1.15 - 10 * Math.sin(t * 1.6)}) scale(${1.15 * Math.min(1.05, k)}) rotate(${2 * Math.sin(t * 1.2)})`}><Stiletto t={t} /></g>
      {[[-300, -330], [300, -300], [-330, -90], [330, -60], [0, -420]].map(([dx, dy], i) => <Sparkle key={i} x={540 + dx} y={1160 + dy} r={18 * (0.6 + 0.4 * Math.sin(t * 7 + i))} a={ramp(t, sahm - 0.1, sahm + 0.3)} />)}
      {t > sahm && Array.from({ length: 6 }, (_, i) => { const u = ((t - sahm) * 0.6 + i / 6) % 1; const x = 540 + (rnd(i) - 0.5) * 640; return <path key={i} d="M0,6 C-10,-4 -20,6 0,20 C20,6 10,-4 0,6 Z" transform={`translate(${x} ${1100 - 420 * u}) scale(${1.4 + rnd(i + 3)})`} fill="#FF7A9A" opacity={(1 - u) * 0.9} />; })}
    </svg>
  );
};

/* ---------- L13: today's street ---------- */
const StreetPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(13) - 0.15, S(14) - 0.05, 0.3, 0.3);
  if (a <= 0.01) return null;
  const walkX = 150 + 330 * ramp(t, T_EMROOZ13 - 0.3, S(14), LIN);
  const ph = t * 8;
  const wob = 12 * Math.sin(ph * 1.3);
  const shoeCall = win(t, T_GHERMEZ - 0.1, S(14), 0.2, 0.2);
  const shock = t > T_KHIABOON - 0.1;
  return (
    <Panel a={a} bg="linear-gradient(180deg, #7EB6E0 0%, #CFE4F2 70%, #EDE6D8 100%)">
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {/* buildings */}
        {[[0, 120, 180, "#B8A08A"], [170, 60, 150, "#8E9AAE"], [310, 150, 200, "#C9B49A"], [500, 80, 160, "#9AA4B2"], [650, 130, 170, "#B49A80"], [810, 50, 170, "#8A96A8"]].map(([x, y, w, c], i) => (
          <g key={i}>
            <rect x={x as number} y={y as number} width={w as number} height={420 - (y as number)} fill={c as string} />
            {Array.from({ length: 12 }, (_, j) => <rect key={j} x={(x as number) + 18 + (j % 3) * ((w as number) - 36) / 3} y={(y as number) + 20 + Math.floor(j / 3) * 56} width={((w as number) - 36) / 3 - 14} height={36} fill="rgba(40,60,90,.45)" />)}
          </g>
        ))}
        <rect x={0} y={400} width={PW} height={60} fill="#C8C2B6" />
        <rect x={0} y={398} width={PW} height={4} fill="#8A8478" />
        <rect x={0} y={460} width={PW} height={100} fill="#4A4C52" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={i * 180 + 30} y={505} width={90} height={8} fill="#F0E6C8" />)}
        <g transform="translate(880 400)"><rect x={-5} y={-260} width={10} height={260} fill="#3a3a40" /><path d="M0,-260 Q30,-280 50,-250" stroke="#3a3a40" strokeWidth={8} fill="none" /><ellipse cx={50} cy={-246} rx={16} ry={7} fill="#FFE9A8" /></g>
        {/* the passer-by films it */}
        <g transform="translate(740 296) scale(0.9)">
          <Person t={t} pose={{ lean: shock ? -8 : 0, aL: [40, 20], aR: [-100, -150], lL: [-8, 0], lR: [8, 0] }} outfit="dress" color="#3E7A6A" dir={-1}
            face={<Face t={t} kind="woman" eyes={shock ? "shock" : "dot"} mouth={shock ? "o" : "line"} look={-1} />}
            hold={<rect x={-14} y={-30} width={26} height={44} rx={5} fill="#1a1a1e" stroke="#555" strokeWidth={2} />} />
        </g>
        {/* the modern guy wobbling in red stilettos */}
        <g transform={`translate(${walkX} ${300 + 4 * Math.abs(Math.sin(ph))}) rotate(${wob * 0.4})`}>
          {[0, 1, 2].map((i) => <path key={i} d={`M${60 + i * 10},${-200 + i * 30} q12,-6 22,0`} stroke="#2a1a0e" strokeWidth={3} fill="none" opacity={0.5 + 0.5 * Math.sin(t * 10 + i)} />)}
          <Person t={t} pose={{ lean: wob * 0.3, aL: [60 + wob, 90], aR: [-60 + wob, -90], lL: [-10 + 10 * Math.sin(ph), -4 + 14 * Math.sin(ph)], lR: [10 - 10 * Math.sin(ph), 4 - 14 * Math.sin(ph)] }}
            outfit="modern" shoe="stiletto" heelC="#B0101C" dir={1} wobble={wob}
            face={<Face t={t} kind="modern" eyes="wide" mouth="open" hat="cap" />} />
        </g>
        {shoeCall > 0.01 && (
          <g opacity={shoeCall}>
            <circle cx={walkX + 4} cy={418} r={44 + 4 * Math.sin(t * 8)} fill="none" stroke="#D0202A" strokeWidth={5} />
            <path d={`M${walkX + 50},${380} L${walkX + 120},${300}`} stroke="#D0202A" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
      </svg>
      {shoeCall > 0.01 && <div dir="rtl" style={{ position: "absolute", left: walkX + 96, top: 250, transform: "translate(0,-50%)", opacity: shoeCall, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 36, padding: "0 18px 6px", borderRadius: 14, whiteSpace: "nowrap", border: "2px solid rgba(255,244,234,.85)" }}>پاشنه‌ی قرمز!</div>}
    </Panel>
  );
};

/* ---------- L14: send it to your friend ---------- */
const SharePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(14) - 0.15, T_END + 0.3, 0.3, 0.3);
  if (a <= 0.01) return null;
  const sent = ramp(t, T_BEFERST - 0.05, T_BEFERST + 0.35, OUT);
  const read = t > T_RAFIGH;
  const heart = pop(t, T_ASHEGH, 0.4);
  const tap = win(t, T_BEFERST - 0.25, T_BEFERST + 0.15, 0.1, 0.1);
  return (
    <Panel a={a} bg="linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))">
      <div dir="rtl" style={{ position: "absolute", left: 300, top: 22, width: 360, height: 520, borderRadius: 44, background: "#121014", border: "6px solid #2a2630", boxShadow: "0 20px 40px rgba(0,0,0,.6)", overflow: "hidden" }}>
        {/* header */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 74, background: "#1E1A22", display: "flex", alignItems: "center", gap: 12, padding: "0 18px" }}>
          <div style={{ width: 46, height: 46, borderRadius: 23, background: "linear-gradient(180deg,#FF8FB0,#C0304A)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={36} height={24} viewBox="-200 -80 380 190"><Stiletto t={t} gloss={0} /></svg>
          </div>
          <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 22, color: "#fff", whiteSpace: "nowrap" }}>رفیقِ عاشقِ پاشنه‌بلند</div>
        </div>
        {/* the sent video */}
        <div style={{ position: "absolute", right: 16, top: 330 - 220 * sent, width: 220, height: 180, borderRadius: 18, background: "linear-gradient(180deg,#3A2410,#1A0E06)", border: "2px solid rgba(242,184,96,.7)", opacity: Math.min(1, 0.4 + sent), transform: `scale(${0.8 + 0.2 * sent})`, transformOrigin: "100% 100%" }}>
          <svg width={220} height={150} viewBox="0 0 220 150" style={{ position: "absolute", left: 0, top: 0 }}>
            {DEFS}
            <g transform="translate(110 78) scale(0.36)"><Stiletto t={t} gloss={0} /></g>
            <circle cx={110} cy={60} r={24} fill="rgba(0,0,0,.5)" /><path d="M102,48 L124,60 L102,72 Z" fill="#fff" />
          </svg>
          <div style={{ position: "absolute", left: 10, bottom: 6, fontFamily: TAG, fontWeight: 600, fontSize: 18, color: GOLD, direction: "ltr" }}>Agarlogy</div>
          <div style={{ position: "absolute", right: 10, bottom: 6, fontFamily: TAG, fontWeight: 600, fontSize: 16, color: read ? "#5AB0FF" : "#aaa" }}>{sent > 0.5 ? "✓✓" : ""}</div>
          {heart > 0.01 && <div style={{ position: "absolute", left: -18, bottom: -16, width: 40, height: 40, borderRadius: 20, background: "#2a2630", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1.2, heart)})` }}><svg width={24} height={22} viewBox="-12 -2 24 22"><path d="M0,6 C-6,-2 -12,4 0,16 C12,4 6,-2 0,6 Z" fill="#FF4A6A" /></svg></div>}
        </div>
        {/* input bar */}
        <div style={{ position: "absolute", left: 12, right: 12, bottom: 14, height: 54, borderRadius: 27, background: "#24202A", display: "flex", alignItems: "center", padding: "0 8px" }}>
          <div style={{ width: 42, height: 42, borderRadius: 21, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.15 * tap})`, boxShadow: `0 0 ${20 * tap}px rgba(255,200,120,.8)` }}>
            <svg width={22} height={22} viewBox="0 0 24 24"><path d="M2,12 L22,3 L15,21 L12,13 Z" fill="#1A0F06" /></svg>
          </div>
        </div>
      </div>
      {/* the finger */}
      <svg width={90} height={110} viewBox="0 0 60 74" style={{ position: "absolute", left: 300 + 30 + 40 * (1 - ramp(t, S(14), T_BEFERST - 0.2, IO)), top: 470 + 60 * (1 - ramp(t, S(14), T_BEFERST - 0.2, IO)) + 8 * tap, opacity: 1 - ramp(t, T_BEFERST + 0.5, T_BEFERST + 0.8) }}>
        <path d="M22,4 Q28,4 28,10 L28,30 L44,32 Q54,34 52,46 L48,62 Q46,70 38,70 L24,70 Q18,70 14,64 L4,46 Q2,40 8,38 Q12,38 16,44 L16,10 Q16,4 22,4 Z" fill="#FFF3D0" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
    </Panel>
  );
};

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
      <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.82 * Math.min(1, k)})` }} />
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
          <Img src={staticFile("v67/logo-mark.png")} style={{ width: 66, height: 55 }} />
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

/* ---------- captions ---------- */
const KW = ["پاشنه‌بلندی", "۴۰۰", "جنگی", "لاتیِ", "شاه", "عباس", "صفوی", "خشنِ", "نبرد", "مجلسیِ", "زنونه", "ارتش", "ایران", "چکمه‌هایی", "کلفت", "بلند", "قشنگی", "سوسول‌بازی",
  "رکابِ", "قفل", "تمام‌قد", "رگباری", "تیر", "شمشیر", "سفیرای", "اروپا", "جوگیر", "خفنیه", "پُز", "مایه‌داری", "قدرتِ", "لویی", "چهاردهم", "فرانسه", "پاشنه‌بلندپوش", "باکلاسیم",
  "دستی", "زن‌ها", "قدرت", "برابرن", "پاشنه‌بلند", "غرورِ", "برخورد", "بی‌خیالش", "ایرانی", "قشنگ‌تر", "جذاب‌تره", "قرمز", "سمی", "بفرست", "رفیقت"];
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
  if (t > T_END) return null;
  const i = CHUNKS.findIndex((c, k) => t >= c.s - 0.08 && t < (CHUNKS[k + 1] ? Math.min(CHUNKS[k + 1].s - 0.08, c.e + 0.5) : c.e + 0.3));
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
export const V67_LOOK: number[] = [
  0.0, 0.6, T_ZAN0 + 0.4, T_400 + 0.1, T_400 + 0.6, T_JANGI0 + 0.3, T_LATI + 0.3, T_RIDER0 + 0.6, T_SHAH0 + 0.4,
  T_ABZAR1 + 0.3, T_KHASHEN + 0.3, T_MAJLESI1 + 0.3, T_ZANANE1 + 0.4,
  S(2) + 0.3, T_SHAH2 + 0.4, T_IRAN + 0.4, T_MANTAGHE + 0.4, T_SAVAR2 + 0.3, T_KOLOFT + 0.4,
  T_GHASHANGI + 0.3, T_SOSOL + 0.3, T_NABOOD + 0.2,
  S(4) + 0.4, T_RECAB + 0.3, T_LOCK + 0.3, T_TAMAM + 0.5, T_STAND + 0.4, T_RAGBAR + 0.3, T_SHAMSHIR + 0.3,
  T_SAFIR + 0.4, T_EUROPE5 + 0.3, T_AYAN5 + 0.4, T_SEE5 + 0.3, T_JOGIR + 0.4, T_BEHBEH + 0.4, T_POZ5 + 0.3, T_GHODRAT5 + 0.4,
  T_LOUIS + 0.4, T_FRANCE + 0.3, T_TAMAM6 + 0.6, T_HEELPOOSH + 0.4, T_POZ6 + 0.4, T_MARD6 + 0.4,
  S(7) + 0.3, T_DODASTI + 0.3, T_ZANHA7 + 0.3, T_ZANHA8 + 0.3, T_GHODRAT8 + 0.3, T_BARABAR + 0.3, T_HEEL8 + 0.6,
  T_DIDAN9 + 0.3, T_ZANHA9 + 0.4, T_GHOROOR + 0.3, T_BARKHORD + 0.3, T_AIBABA + 0.4, T_BIKHIAL10 + 0.3, T_BIKHIAL10 + 0.6,
  T_ABZAR11 + 0.4, T_TABDIL + 0.1, T_KAFSH11 + 0.3, S(12) + 0.4, T_GHASHANGTAR + 0.3,
  S(13) + 0.4, T_GHERMEZ + 0.3, T_SAMI + 0.2, S(14) + 0.3, T_BEFERST + 0.3, T_ASHEGH + 0.4, T_END + 0.5, T_TAP + 0.4, TOTAL - 0.1,
];
