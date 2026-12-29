import React from "react";
import BD from "./borders.json";
import VO from "./vo.json";
import {
  SW, SH, FA_T, FA_UI, TAG, GOLD, INK, BG, goldText, PILL, BPILL, cl, OUT, IO, WHIP, LIN, BACK, ramp, win, pop, FA, norm,
  MAP_W, MAP_H, LL, Pt, MCam, pl, Pic, MapLayer, An, Dot, Leader, quad, Chip, DEFS, Panel, PW, PH, Medal, CardD, Card, G, R, Rewind, mix, rnd,
} from "./base";
import { Route } from "./toon";

// v93 «کوفت» · Agarlogy short, version 2 in the look of v56/v59 (the user's favourite): satellite map, territories that light up gold
// (accuser) or brick (accused), glowing accusation arrows, period portraits in cards, grids, counters and thin gold line icons.
// No cartoon figures. Whole picture = pure function of the time. Version 1: videos/93/frame-v1-cartoon.tsx.txt
type Wt = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
export const TOTAL = VO.total + 1.3;
const S = (n: number) => LINES[n].s;
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) {
    let c = 0;
    for (const x of LINES[n].words) { const v = norm(x.w).replace(/"/g, ""); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } }
  }
  throw new Error(`v93 Wd: "${w}" not in line ${n}`);
};

/* ---------- word times ---------- */
const T_MARIZ0 = Wd(0, "مریضی"), T_JENSI = Wd(0, "جنسی"), T_AREZU = Wd(0, "آرزو");
const T_DEH = Wd(1, "دهخدا"), T_KOOFT1 = Wd(1, "کوفت"), T_SYPH = Wd(1, "سیفلیسه");
const T_500 = Wd(2, "پونصد"), T_MELLAT = Wd(2, "ملت‌ها"), T_JOON = Wd(2, "جون"), T_KIYE = Wd(2, "کیه");
const T_1495 = Wd(3, "۱۴۹۵"), T_LASH = Wd(3, "لشکر"), T_ITA = Wd(3, "ایتالیا"), T_NAPOL = Wd(3, "ناپل"), T_GIRE = Wd(3, "می‌گیره");
const T_POR = Wd(4, "پر"), T_ZAKHM = Wd(4, "زخم");
const T_KHUNE = Wd(5, "خونه"), T_SOGH = Wd(5, "سوغاتی");
const T_GARDAN = Wd(6, "گردن");
const T_NAPLI = Wd(7, "ناپلیه"), T_MARAZ7 = Wd(7, "مرض");
const T_SHOMA = Wd(8, "شما"), T_FRMAR = Wd(8, "مرض"), T_FR = Wd(8, "فرانسویه");
const T_OSM = Wd(9, "عثمانی"), T_MASIH = Wd(9, "مرض");
const T_FARSI = Wd(10, "فارسی"), T_ABELE = Wd(10, "آبله‌فرنگ"), T_YANI = Wd(10, "یعنی"), T_FARANGI = Wd(10, "فرنگیاست"), T_RABT = Wd(10, "ربطی");
const T_DASHT = Wd(11, "داشتن"), T_GHASAM = Wd(11, "قسم");
const T_HICH = Wd(12, "هیچ"), T_KOOFT12 = Wd(12, "کوفت");
const T_ZARBE = Wd(13, "ضربه"), T_NFR = Wd(13, "فرانسویه"), T_NOS = Wd(13, "عثمانی"), T_NFA = Wd(13, "فرنگی"), T_VASE = Wd(13, "واسه"), T_HAME13 = Wd(13, "همه"), T_MIKHORE = Wd(13, "می‌خوره");
const T_ZARBE14 = Wd(14, "ضربه"), T_KHORAN = Wd(14, "می‌خورن"), T_ONI = Wd(14, "اونی"), T_GIRAN = Wd(14, "می‌گیرن"), T_MARIZIYE = Wd(14, "مریضیه");
const T_KOOFT15 = Wd(15, "کوفت"), T_BEF = Wd(16, "بفرست");
const T_AGAR = Wd(17, "پیجم"), T_DON = Wd(17, "دنبال");
const T_END = S(17) + 0.25, T_TAP = T_DON + 0.1;

/* ---------- places ---------- */
const C: Record<string, LL> = {
  france: [2.4, 46.9], italy: [12.3, 43.1], ottoman: [32.5, 39.3], iran: [54.0, 32.6], paris: [2.35, 48.86], lyon: [4.83, 45.76], milan: [9.19, 45.46],
  florence: [11.25, 43.77], rome: [12.5, 41.9], naples: [14.27, 40.85], istanbul: [28.98, 41.01], tehran: [51.4, 35.7], tabriz: [47.5, 36.8], vienna: [16.4, 48.2],
};
const mp = (c: string) => pl(C[c]);
const MARCH = ["paris", "lyon", "milan", "florence", "rome", "naples"];
const BC = BD.countries as Record<string, string>;
const PTS = BD.pts.all as unknown as LL[];

/* ---------- camera ---------- */
type Key = MCam & { t: number; e: (u: number) => number };
const FOCUS = { y0: 700, y1: 1250 }, YS = (FOCUS.y0 + FOCUS.y1) / 2, SFLOOR = SW / MAP_W, TOP_SLACK = 560;
const frame = (cs: string[], t: number, e: (u: number) => number, sMax: number, padX = 150, ys0 = YS): Key => {
  const pts = cs.map(mp), xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const sc = Math.max(SFLOOR, Math.min(sMax, (SW - 2 * padX) / Math.max(w, 1), (FOCUS.y1 - FOCUS.y0 - 120) / Math.max(h, 1)));
  return { t, x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 - (ys0 - SH / 2) / sc, s: sc, e };
};
const hold = (k: Key, t: number, z = 1.04): Key => ({ ...k, t, s: k.s * z, e: LIN });
const T_WIDE10 = T_YANI - 0.15;
const KEYS: Key[] = (() => {
  const k: Key[] = [];
  const W = ["france", "italy", "ottoman", "iran"];
  const go = (cs: string[], a: number, b: number, e: (u: number) => number, sMax: number, z = 1.04, pad = 150, ys = YS) => { const f = frame(cs, a, e, sMax, pad, ys); k.push(f, hold(f, b, z)); };
  go(["iran"], 0, S(2) - 0.15, LIN, 0.5, 1.07);
  go(W, S(2) + 0.35, S(3) - 0.2, WHIP, 1, 1.02);
  go(["paris", "naples"], S(3) + 0.35, S(6) - 0.15, WHIP, 1, 1.06, 200);
  go(W, S(6) + 0.3, S(7) - 0.3, IO, 1, 1.02);
  go(["france", "naples"], S(7) + 0.2, S(9) - 0.2, IO, 0.85, 1.04, 230, 1065);
  go(["naples", "ottoman"], S(9) + 0.35, S(10) - 0.1, IO, 0.62, 1.03, 250, 1030);
  go(["ottoman", "iran"], S(10) + 0.45, T_WIDE10 - 0.1, IO, 0.55, 1.03, 250, 1000);
  go(W, T_WIDE10 + 0.45, TOTAL, IO, 1, 1.02, 150, 1012);
  return k;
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
  const k = keyCam(t), s = Math.max(k.s, SFLOOR), hw = SW / 2 / s;
  const x = MAP_W * s <= SW ? MAP_W / 2 : cl(k.x, hw, MAP_W - hw), full = MAP_H * s;
  if (full >= SH) { const hh = SH / 2 / s, sl = TOP_SLACK / s; return { cam: { s, x, y: cl(k.y, Math.min(hh - sl, MAP_H - hh), MAP_H - hh) }, h: SH, top: 0 }; }
  return { cam: { s, x, y: MAP_H / 2 }, h: full, top: cl(SH / 2 - k.y * s, 1316 - full, 440) };
};

/* ---------- colour of every territory ---------- */
type Tone = { g: number; b: number };
const ALL4 = ["france", "italy", "ottoman", "iran"];
const HOPS = (() => { const h = (T_KIYE + 0.35 - T_MELLAT) / 5, seq = ["france", "italy", "ottoman", "iran", "italy", "france"]; return seq.slice(0, 5).map((c, i) => ({ from: c, to: seq[i + 1], a: T_MELLAT + i * h, b: T_MELLAT + (i + 0.72) * h })); })();
const HIT0 = T_VASE + 0.05, HITD = Math.max(0.24, (T_MIKHORE + 0.2 - HIT0) / 4);
const HITS = ["iran", "ottoman", "italy", "france"].map((c, i) => ({ c, t: HIT0 + (i + 0.6) * HITD }));
const LAND7 = T_NAPLI + 0.12, LAND8 = T_FR + 0.12, LAND9 = T_MASIH + 0.4, LAND10 = T_FARANGI + 0.1;
const tone = (c: string, t: number): Tone => {
  let g = 0, b = 0;
  const G_ = (x: number) => { g = Math.max(g, x); }, B_ = (x: number) => { b = Math.max(b, x); };
  if (c === "iran") { const j = ramp(t, T_JENSI, T_AREZU + 0.2, IO), w = 1 - ramp(t, S(2) - 0.2, S(2) + 0.1); G_(w * (1 - j)); B_(w * j); }
  if (c !== "farang") {
    const w2 = win(t, S(2) + 0.3, S(3) + 0.1, 0.4, 0.3); G_(0.7 * w2);
    for (const h of HOPS) if (h.to === c) B_(win(t, h.b - 0.04, h.b + 0.75, 0.08, 0.45));
    if (c === "france") { G_(win(t, S(3) + 0.1, T_SOGH, 0.4, 0.4)); B_(win(t, T_SOGH - 0.1, S(6), 0.4, 0.3)); }
    if (c === "italy") { B_(win(t, S(5) - 0.1, S(6), 0.3, 0.3)); G_(0.55 * win(t, T_ITA - 0.1, S(5), 0.3, 0.3)); }
    if (t > S(6) - 0.1 && t < S(7) + 0.1) { const i = ALL4.indexOf(c), off = S(6) + 0.3 + i * 0.27; G_(win(t, S(6) - 0.1, off, 0.25, 0.08)); }
    B_(win(t, S(11) + 0.05 + ALL4.indexOf(c) * 0.12, S(12) - 0.05, 0.4, 0.3));
    const hit = HITS.find((q) => q.c === c)!.t; G_(0.6 * win(t, T_VASE - 0.1, S(14) - 0.05, 0.25, 0.25)); B_(ramp(t, hit, hit + 0.1) * (1 - ramp(t, S(14) - 0.3, S(14) - 0.05)));
    G_(0.75 * ramp(t, T_END - 0.1, T_END + 0.4));
  }
  if (c === "france") { G_(win(t, S(7) + 0.1, S(8), 0.35, 0.3)); B_(win(t, LAND8, S(9) + 0.2, 0.35, 0.3)); }
  if (c === "italy") { B_(win(t, LAND7, S(8) + 0.1, 0.35, 0.3)); G_(win(t, S(8) + 0.05, S(9) + 0.1, 0.35, 0.3)); }
  if (c === "ottoman") G_(win(t, T_OSM - 0.15, S(10) + 0.1, 0.35, 0.3));
  if (c === "iran") G_(win(t, T_FARSI - 0.2, S(11) + 0.1, 0.35, 0.3));
  if (c === "farang" || c === "france" || c === "italy") { B_(win(t, LAND9, S(10) + 0.1, 0.4, 0.3)); B_(win(t, LAND10, S(11) + 0.1, 0.4, 0.3)); }
  if (c === "farang") B_(0.8 * win(t, S(11), S(12) - 0.05, 0.4, 0.3));
  return { g: cl(g) * (1 - cl(b)), b: cl(b) };
};

/* ---------- the witnesses ---------- */
const who = (i: number, pill: string, name: string, sub: string, img: string, pos: string, label: string, at: number, accused: string, aAt: number, fs = 92): CardD => ({
  from: S(i) + 0.28, to: S(i + 1) + 0.3, pill, name, fs, sub, img, pos, nameAt: S(i) + 0.12,
  rows: [{ label: "اسمِ مرض:", at, val: () => <G>{label}</G> }, { label: "متهم:", at: aAt, val: () => <R>{accused}</R> }],
});
const WHO: CardD[] = [
  who(7, "شاکیِ ۱", "فرانسوی‌ها", "لشکرِ شارل هشتم", "charles8.jpg", "42% 20%", "مرض ناپلی", T_MARAZ7, "ناپل", LAND7),
  who(8, "شاکیِ ۲", "ایتالیایی‌ها", "میزبانِ اجباری", "naples-people.jpg", "50% 30%", "مرض فرانسوی", T_FRMAR, "فرانسه", LAND8, 84),
  who(9, "شاکیِ ۳", "عثمانی‌ها", "دورانِ بایزید دوم", "bayezid.jpg", "40% 30%", "مرض مسیحی‌ها", T_MASIH, "کلِ اروپا", LAND9),
  who(10, "شاکیِ ۴", "ایرانی‌ها", "دورانِ صفویه", "ismail-crop.jpg", "50% 0%", "آبله‌فرنگ", T_ABELE, "فرنگ", LAND10),
];
const PANELS = [{ a: S(1) - 0.1, b: S(2) - 0.05 }, { a: S(4) - 0.15, b: S(5) - 0.02 }, { a: S(12) - 0.15, b: T_VASE - 0.1 }, { a: S(14) - 0.15, b: T_END + 0.1 }];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- marks ---------- */
const sample = (A: Pt, B: Pt, bend: number, n = 44): Pt[] => { const m = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 - bend }; return Array.from({ length: n + 1 }, (_, i) => quad(A, m, B, i / n)); };
/** an accusation: a glowing brick arrow that bends over the map */
const Accuse: React.FC<{ A: Pt; B: Pt; u: number; o: number; bend?: number; w?: number }> = ({ A, B, u, o, bend = 150, w = 1 }) => {
  if (u <= 0.02 || o <= 0.01) return null;
  const pts = sample(A, B, bend), n = Math.max(3, Math.ceil(pts.length * u)), q = pts.slice(0, n), e = q[n - 1], p = q[n - 3], an = Math.atan2(e.y - p.y, e.x - p.x), L = 34 * w;
  const d = q.map((v, i) => `${i ? "L" : "M"}${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(" ");
  const hd = (r: number) => `${e.x - L * Math.cos(an + r)},${e.y - L * Math.sin(an + r)}`;
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="rgba(226,92,50,.2)" strokeWidth={34 * w} /><path d={d} stroke="rgba(226,92,50,.34)" strokeWidth={20 * w} /><path d={d} stroke="#E2683F" strokeWidth={9 * w} /><path d={d} stroke="#FFE1CF" strokeWidth={2.6 * w} />
      <path d={`M${hd(0.5)} L${e.x + 10 * Math.cos(an)},${e.y + 10 * Math.sin(an)} L${hd(-0.5)} Z`} fill="#F07A4C" stroke="#FFE1CF" strokeWidth={2.4 * w} />
    </g>
  );
};
const Ring: React.FC<{ p: Pt; u: number; r: number; c?: string; w?: number }> = ({ p, u, r, c = "255,150,110", w = 5 }) => (u <= 0 || u >= 1 ? null : <circle cx={p.x} cy={p.y} r={r * OUT(u)} fill="none" stroke={`rgba(${c},${(1 - u) * 0.95})`} strokeWidth={w * (1 - 0.6 * u)} />);
const LN = { fill: "none", stroke: "url(#v67g)", strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

/* ---------- the whole picture ---------- */
export const V93Frame: React.FC<{ t: number }> = ({ t }) => {
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / 30).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(16, Math.max(0, vel - 9) * 0.18);
  const at = (c: string): Pt => { const p = mp(c); return { x: SW / 2 + (p.x - cam.x) * cam.s, y: top + h / 2 + (p.y - cam.y) * cam.s }; };
  const atLL = (ll: LL): Pt => { const p = pl(ll); return { x: SW / 2 + (p.x - cam.x) * cam.s, y: top + h / 2 + (p.y - cam.y) * cam.s }; };
  const pa = panelA(t), dim = 1 - 0.95 * pa, sw = 2.8 / cam.s;
  const sep = 0.3 * win(t, S(2) - 0.1, S(12), 0.5, 0.6);

  /* L3: the march */
  const seg = (list: string[]) => { const p = list.map(at), out: Pt[] = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 12; j++) out.push({ x: p[i].x + ((p[i + 1].x - p[i].x) * j) / 12, y: p[i].y + ((p[i + 1].y - p[i].y) * j) / 12 }); out.push(p[p.length - 1]); return out; };
  const marchPts = seg(MARCH), marchU = ramp(t, T_LASH - 0.05, T_NAPOL + 0.1, IO), marchA = win(t, T_LASH - 0.1, S(5) - 0.1, 0.1, 0.3) * (1 - 0.9 * pa);
  const backPts = [...marchPts].reverse(), backU = ramp(t, S(5) - 0.05, T_KHUNE + 0.45, IO), backA = win(t, S(5) - 0.1, S(6) - 0.05, 0.1, 0.25);

  /* the disease as a cloud of lights: distance from Naples (L5), then everywhere (L11) */
  const cloud = PTS.map((ll, i) => {
    const q: LL = [ll[0] + 1.1 * Math.sin(i * 12.9), ll[1] + 0.8 * Math.sin(i * 7.7)];
    const d = Math.min(Math.hypot((q[0] - 14.3) * 0.75, q[1] - 40.8), Math.hypot((q[0] - 2.3) * 0.75, q[1] - 48.8) + 2);
    const k5 = d < 13 ? pop(t, T_SOGH - 0.15 + d * 0.07, 0.3) * (1 - ramp(t, S(6) - 0.25, S(6))) : 0;
    const k11 = pop(t, S(11) + 0.02 + (((i * 37) % 100) / 100) * (T_DASHT + 0.3 - S(11)), 0.3) * (1 - ramp(t, S(12) - 0.25, S(12)));
    return { p: atLL(q), k: Math.max(k5, k11), i };
  }).filter((c) => c.k > 0.02 && c.p.x > -20 && c.p.x < SW + 20);

  const chips: { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" }[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tn?: "brick") => { const k = ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)) * dim; if (t > a0 - 0.15 && t < a1 + 0.05 && k > 0.01) chips.push({ key, p, text, an, k, big, tone: tn }); };
  chip("par", at("paris"), "پاریس", "u", S(3) + 0.35, S(4) - 0.1, 0);
  chip("nap", at("naples"), t > T_GIRE - 0.05 ? "ناپل: فتح شد" : "ناپل", "d", T_NAPOL - 0.3, S(4) - 0.05, 1);
  ALL4.forEach((c, i) => chip("no" + c, at(c), "ما نبودیم", c === "italy" ? "d" : "u", S(6) + 0.3 + i * 0.27, S(7) + 0.02, 0));
  chip("n7", at("naples"), "مرض ناپلی", "d", LAND7, S(8) + 0.05, 1, "brick");
  chip("n8", at("lyon"), "مرض فرانسوی", "l", LAND8, S(9) + 0.05, 1, "brick");
  chip("ist", at("istanbul"), "استانبول", "d", T_OSM, S(10), 0);
  chip("n9", at("milan"), "مرض مسیحی‌ها", "u", LAND9, S(10) + 0.05, 1, "brick");
  chip("n10", at("milan"), "کارِ فرنگیاست", "d", LAND10 + 0.05, S(11), 1, "brick");
  chip("rabt", at("iran"), "به ما ربطی نداره!", "d", T_RABT - 0.1, S(11) + 0.02, 1);
  chip("ira", at("iran"), "ایران", "c", T_FARSI, T_RABT - 0.15, 0);
  HITS.forEach((q) => chip("hit" + q.c, at(q.c), "کوفت!", q.c === "iran" ? "d" : "u", q.t + 0.03, S(14) - 0.05, 0, "brick"));

  const fence = win(t, T_RABT - 0.25, S(11), 0.5, 0.3);
  const wideA = win(t, S(11) + 0.1, S(12) - 0.05, 0.3, 0.3);
  const web: [string, string, number][] = [["france", "italy", 90], ["italy", "ottoman", 120], ["ottoman", "france", 230], ["iran", "italy", 250], ["ottoman", "iran", 110], ["italy", "france", -90]];
  const year = win(t, S(3) - 0.05, T_ITA - 0.05, 0.3, 0.3);

  return (
    <div style={{ position: "absolute", inset: 0, background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} h={h} top={top} blur={blur} sep={sep} night={0.25 * (1 - ramp(t, S(2) - 0.3, S(2) + 0.6))}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {["farang", ...ALL4].map((c) => {
            const { g, b } = tone(c, t), a = Math.max(g, b);
            return a > 0.01 ? <path key={c} d={BC[c]} fill={b > 0.01 ? `rgba(206,74,40,${0.52 * b})` : `rgba(250,186,84,${0.46 * g})`} stroke={b > g ? "#FFB08C" : "#FFE9BC"} strokeOpacity={a} strokeWidth={sw} strokeLinejoin="round" /> : null;
          })}
          {fence > 0.01 && <path d={BC.iran} fill="none" stroke="#FFE9BC" strokeWidth={sw * 3.4} strokeDasharray={`${22 / cam.s} ${16 / cam.s}`} strokeDashoffset={(-t * 40) / cam.s} opacity={fence} strokeLinejoin="round" />}
        </svg>
      </MapLayer>
      {top > 1 && <div style={{ position: "absolute", left: 0, right: 0, top: top - 2, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      {top + h < SH - 1 && <div style={{ position: "absolute", left: 0, right: 0, top: top + h, height: 2, background: "rgba(242,196,110,.85)", boxShadow: "0 0 14px rgba(242,184,96,.5)" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.72) 0%, rgba(14,8,5,.36) 55%, rgba(14,8,5,0) 100%)" }} />

      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          {/* the disease: brick lights */}
          {cloud.map(({ p, k, i }) => <g key={i} opacity={0.7 + 0.3 * Math.sin(t * 4 + i)}><circle cx={p.x} cy={p.y} r={11 * k} fill="rgba(255,104,60,.28)" /><circle cx={p.x} cy={p.y} r={4.6 * k} fill="#FFC2A4" /></g>)}
          {/* L2: they go for each other's throats */}
          {HOPS.map((q, i) => <Accuse key={i} A={at(q.from)} B={at(q.to)} u={ramp(t, q.a, q.b, IO)} o={win(t, q.a, q.b + 0.75, 0.05, 0.5)} bend={130 + 26 * i} w={0.85} />)}
          {HOPS.map((q, i) => <Ring key={i} p={at(q.to)} u={(t - q.b) / 0.7} r={120} />)}
          {/* L3: Paris → Naples, a column of lights */}
          <Route pts={marchPts} u={marchU} o={marchA} w={0.9} />
          {marchA > 0.01 && Array.from({ length: 26 }, (_, i) => { const j = Math.ceil(marchPts.length * marchU) - 1 - (Math.floor(i / 2) + 1) * 2.1; if (j < 0) return null; const p = marchPts[Math.floor(j)]; return <circle key={i} cx={p.x + (i % 2 ? 13 : -13)} cy={p.y + 2 * Math.sin(t * 12 + i)} r={4.2} fill="#FFF1CF" opacity={marchA} />; })}
          {[0, 0.28].map((d) => <Ring key={d} p={at("naples")} u={t < S(4) ? (t - T_GIRE - d) / 0.9 : 0} r={210} c="255,220,150" />)}
          {/* L5: the way home carries it */}
          {backA > 0.01 && (() => { const n = Math.max(2, Math.ceil(backPts.length * backU)), q = backPts.slice(0, n), e = q[n - 1], d = q.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "); return <g opacity={backA} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke="rgba(226,92,50,.3)" strokeWidth={30} /><path d={d} stroke="#E2683F" strokeWidth={9} /><path d={d} stroke="#FFE1CF" strokeWidth={3} /><circle cx={e.x} cy={e.y} r={24} fill="rgba(255,130,80,.4)" /><circle cx={e.x} cy={e.y} r={10} fill="#FFE9DD" /></g>; })()}
          {/* L7–L10: accusations */}
          <Accuse A={at("paris")} B={at("naples")} u={ramp(t, T_NAPLI - 0.35, LAND7, IO)} o={win(t, T_NAPLI - 0.35, S(8) + 0.05, 0.05, 0.3)} bend={-60} />
          <Ring p={at("naples")} u={(t - LAND7) / 0.8} r={170} />
          <Accuse A={at("naples")} B={at("lyon")} u={ramp(t, T_SHOMA - 0.05, T_SHOMA + 0.6, IO)} o={win(t, T_SHOMA - 0.05, S(9) + 0.05, 0.05, 0.3)} bend={100} />
          <Ring p={at("lyon")} u={(t - LAND8) / 0.8} r={190} />
          {[["milan", 140], ["naples", 60]].map(([c, bd], i) => <Accuse key={i} A={at("istanbul")} B={at(c as string)} u={ramp(t, T_MASIH - 0.2 + i * 0.1, LAND9 + i * 0.1, IO)} o={win(t, T_MASIH - 0.2, S(10) + 0.1, 0.05, 0.3)} bend={bd as number} />)}
          {[["vienna", 170], ["paris", 260], ["naples", 90]].map(([c, bd], i) => <Accuse key={i} A={at("tabriz")} B={at(c as string)} u={ramp(t, T_YANI + 0.05 + i * 0.08, LAND10 + i * 0.08, IO)} o={win(t, T_YANI, T_RABT + 0.1, 0.05, 0.3)} bend={bd as number} w={0.8} />)}
          {/* L11: everybody points at somebody else */}
          {wideA > 0.01 && web.map(([a, b, bd], i) => { const u = ((t - T_GHASAM + 0.5 + i * 0.23) % 1.3) / 0.8; return t > T_GHASAM - 0.25 + i * 0.1 ? <Accuse key={i} A={at(a)} B={at(b)} u={IO(cl(u))} o={wideA * (u > 1 ? 1 - cl((u - 1) / 0.6) : 1)} bend={bd} w={0.62} /> : null; })}
          {/* L13: the blow lands on everybody */}
          {t > T_VASE && t < S(14) && HITS.map((q, i) => <g key={i}><Ring p={at(q.c)} u={(t - q.t) / 0.7} r={200} w={9} /><Ring p={at(q.c)} u={(t - q.t - 0.12) / 0.7} r={140} w={6} c="255,226,170" /></g>)}
          {chips.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {t > S(3) + 0.3 && t < S(4) && <><Dot p={at("paris")} k={win(t, S(3) + 0.3, S(4)) * dim} pulse={(t % 1.5) / 0.9} /><Dot p={at("naples")} k={win(t, T_NAPOL - 0.3, S(4)) * dim} pulse={(t % 1.5) / 0.9} /></>}
        </g>
      </svg>
      {chips.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}

      {year > 0.01 && <Medal x={860} y={830} size={250} k={pop(t, S(3), 0.4) * year} t={t}><YearDial t={t} /></Medal>}
      <Gift t={t} />
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <Hook t={t} at={at} />
      <DictPanel t={t} />
      <SoldierPanel t={t} />
      <NamesPanel t={t} />
      <HammerPanel t={t} />
      <LogicPanel t={t} />
      <PhonePanel t={t} />
      <Rewind t={t} a={0.8 * win(t, S(2) - 0.12, T_500 + 0.5, 0.08, 0.3)} />
      <Title t={t} a0={T_500 - 0.05} a1={S(3) - 0.2} text="این مالِ کیه؟" pill="دعوای پونصدساله" pillAt={T_JOON} />
      <Title t={t} a0={S(6) - 0.05} a1={S(7) - 0.1} text="صاحبش کیه؟" pill="هیچ‌کی گردن نمی‌گیره" pillAt={T_GARDAN} />
      <Title t={t} a0={S(11) - 0.05} a1={S(12) - 0.15} text="همه داشتنش" pill="همه: مالِ یکی دیگه‌ست!" pillAt={T_GHASAM} />
      <Title t={t} a0={S(12) - 0.1} a1={S(13) - 0.1} text="فقط یه اسمِ بی‌طرف" pill="پای هیچ کشوری وسط نیست" pillAt={T_HICH} gold />
      <Title t={t} a0={S(13) - 0.05} a1={S(14) - 0.1} text="کوفت = ضربه" pill="به همه می‌خوره!" pillAt={T_HAME13} />
      <Title t={t} a0={S(14) - 0.05} a1={S(15) - 0.1} text="«کوفت بگیری!»" pill="یعنی چی رو بگیری؟" pillAt={T_ZARBE14} gold />
      <Title t={t} a0={S(15) - 0.05} a1={T_END} text="آخرین بار کی بهت گفت «کوفت»؟" pill="اینو بفرست براش" pillAt={T_BEF} gold fs={64} />
      <Card d={DEH} t={t} />
      <Card d={CARD} t={t} />
      {WHO.map((d) => <Card key={d.pill} d={d} t={t} />)}
      <EndFollow t={t} />
      <Captions t={t} />
    </div>
  );
};

/* ---------- small pieces ---------- */
const YearDial: React.FC<{ t: number }> = ({ t }) => {
  const u = ramp(t, S(3) + 0.05, T_1495 + 0.5, IO), y = Math.round(2026 - 531 * u);
  return (
    <g>
      <circle cx={100} cy={100} r={84} fill="none" stroke="rgba(242,184,96,.35)" strokeWidth={2} />
      {Array.from({ length: 60 }, (_, i) => { const a = (i * 6 - 90) * (Math.PI / 180), on = i / 60 < u; return <line key={i} x1={100 + 76 * Math.cos(a)} y1={100 + 76 * Math.sin(a)} x2={100 + (i % 5 ? 84 : 90) * Math.cos(a)} y2={100 + (i % 5 ? 84 : 90) * Math.sin(a)} stroke={on ? "#FFE2A6" : "rgba(242,184,96,.3)"} strokeWidth={i % 5 ? 2 : 3.5} />; })}
      <text x={100} y={84} textAnchor="middle" fontFamily={FA_UI} fontWeight={700} fontSize={22} fill="rgba(251,235,203,.75)">سالِ</text>
      <text x={100} y={132} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={54} fill={u > 0.98 ? "#FFE2A6" : INK}>{FA(y)}</text>
    </g>
  );
};
const Title: React.FC<{ t: number; a0: number; a1: number; text: string; pill: string; pillAt: number; gold?: boolean; fs?: number; pfs?: number }> = ({ t, a0, a1, text, pill, pillAt, gold, fs, pfs = 48 }) => {
  const a = win(t, a0, a1, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, a0, a0 + 0.5, OUT), k2 = ramp(t, pillAt - 0.1, pillAt + 0.25, OUT);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 20, right: 20, top: 208, textAlign: "center", opacity: a }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: fs ?? 104, lineHeight: 1.2, whiteSpace: "nowrap", transform: `translateY(${(1 - k1) * 24}px)`, ...goldText }}>{text}</div>
      <div style={{ display: "inline-block", marginTop: 18, ...(gold ? PILL : BPILL), fontFamily: FA_T, fontWeight: 900, fontSize: pfs, padding: "0 32px 8px", borderRadius: 999, opacity: k2, transform: `translateY(${(1 - k2) * 18}px)` }}>{pill}</div>
    </div>
  );
};
const Head: React.FC<{ text: string; right?: string }> = ({ text, right }) => (
  <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 32px", background: "rgba(242,184,96,.14)", borderBottom: "1.5px solid rgba(242,184,96,.45)", fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: GOLD }}><span>{text}</span><span style={{ color: "rgba(251,235,203,.65)", fontWeight: 700, fontSize: 28 }}>{right}</span></div>
);

/* ---------- L0: the word pours out of the map; then it turns into what it means ---------- */
const Hook: React.FC<{ t: number; at: (c: string) => Pt }> = ({ t, at }) => {
  const a = 1 - ramp(t, S(1) - 0.3, S(1) - 0.02, IO);
  if (a <= 0.01) return null;
  const o = at("tehran"), j = ramp(t, T_JENSI - 0.1, T_JENSI + 0.35, IO), k1 = ramp(t, -0.5, 0.1, OUT), k2 = ramp(t, T_MARIZ0 - 0.05, T_JENSI + 0.45, LIN);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        {Array.from({ length: 30 }, (_, i) => {
          const ti = -1.5 + i * 0.09, u = ramp(t, ti, ti + 0.75, LIN); if (u <= 0) return null;
          const cell = (i * 13) % 30, X = cl(125 + (cell % 5) * 207 + (rnd(i * 3 + 1) - 0.5) * 90 + (Math.floor(cell / 5) % 2 ? 30 : -30), 100, SW - 100), Y = 640 + Math.floor(cell / 5) * 122 + (rnd(i * 7 + 2) - 0.5) * 44;
          const x = o.x + (X - o.x) * OUT(u), y = o.y + (Y - o.y) * OUT(u) - Math.sin(Math.PI * u) * (60 + 60 * rnd(i)), fs = 34 + 26 * rnd(i * 7), f = cl(j * 1.6 - rnd(i * 5) * 0.6);
          return (
            <g key={i} opacity={Math.min(1, u * 3) * (0.72 + 0.28 * Math.sin(t * 2 + i))}>
              {f > 0 && <circle cx={x} cy={y - fs * 0.3} r={(fs * 1.25) * f} fill="rgba(226,80,40,.2)" stroke={`rgba(255,150,110,${0.5 * f})`} strokeWidth={2} />}
              <text x={x} y={y} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={fs} fill={mix([255, 226, 166], [255, 150, 112], f)} stroke="rgba(20,10,4,.85)" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">کوفت!</text>
            </g>
          );
        })}
        <Dot p={o} k={1} pulse={(t % 1) / 0.9} tone={j > 0.5 ? "brick" : undefined} />
      </svg>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 200, lineHeight: 1.1, transform: `translateY(${(1 - k1) * 30}px)`, ...goldText }}>«کوفت!»</div>
        {k2 > 0.01 && <div style={{ display: "inline-block", marginTop: 14, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 60, padding: "0 40px 12px", borderRadius: 999, clipPath: `inset(-10% 0 -10% ${(1 - k2) * 100}%)` }}>یعنی: یه مریضیِ جنسی بگیری</div>}
      </div>
    </div>
  );
};

/* ---------- L1: the dictionary ---------- */
const DEH: CardD = { from: S(1) + 0.28, to: S(2), pill: "شاهدِ اول", name: "دهخدا", fs: 112, sub: "نویسنده‌ی لغت‌نامه", img: "dehkhoda.jpg", pos: "46% 14%", nameAt: T_DEH - 0.05, rows: [{ label: "کوفت:", at: T_SYPH - 0.05, val: () => <R>همون سیفلیس</R> }] };
const DictPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[0].a, PANELS[0].b, 0.3, 0.3);
  if (a <= 0.01) return null;
  const type = Math.round(4 * ramp(t, S(1) + 0.1, S(1) + 0.85, LIN)), res = ramp(t, T_KOOFT1 - 0.1, T_KOOFT1 + 0.3), sy = ramp(t, T_SYPH - 0.08, T_SYPH + 0.3, LIN);
  return (
    <Panel a={a} height={520}>
      <Head text="لغت‌نامه‌ی دهخدا" right="حرفِ ک" />
      <div style={{ position: "absolute", left: 50, right: 50, top: 100, height: 92, borderRadius: 46, border: "2px solid rgba(242,184,96,.7)", background: "rgba(20,12,6,.8)", display: "flex", alignItems: "center", padding: "0 34px", gap: 20 }}>
        <svg width={44} height={44} viewBox="0 0 44 44"><circle cx={18} cy={18} r={13} fill="none" stroke={GOLD} strokeWidth={4.5} /><path d="M28,28 L40,40" stroke={GOLD} strokeWidth={5.5} strokeLinecap="round" /></svg>
        <span style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 46, color: INK }}>{"کوفت".slice(0, type)}<span style={{ color: GOLD, opacity: Math.floor(t * 3) % 2 ? 0 : 1 }}>|</span></span>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 232, bottom: 40, opacity: res, transform: `translateY(${(1 - res) * 24}px)`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px" }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 130, lineHeight: 1.2, ...goldText }}>کوفت</div>
        <svg width={150} height={30}>{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={138 - i * 21} cy={15} r={4.5} fill={GOLD} opacity={ramp(t, T_KOOFT1 + 0.2 + i * 0.05, T_KOOFT1 + 0.3 + i * 0.05)} />)}</svg>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 104, lineHeight: 1.3, color: "#FF9C78", textShadow: "0 0 34px rgba(226,80,40,.7)", clipPath: `inset(-20% -5% -20% ${(1 - sy) * 105}%)`, whiteSpace: "nowrap" }}>سیفلیس</div>
      </div>
    </Panel>
  );
};

/* ---------- L3–L5: the king's card ---------- */
const CARD: CardD = {
  from: S(3), to: S(6), pill: "شروعِ ماجرا", name: "شارل هشتم", fs: 96, sub: "پادشاهِ فرانسه", img: "charles8.jpg", pos: "42% 20%", nameAt: T_LASH - 0.05,
  rows: [
    { label: "فتح:", at: T_NAPOL, val: () => <G>شهرِ ناپل</G> },
    { label: "لشکر:", at: T_POR, val: () => <R>پر از زخم</R> },
    { label: "سوغاتی:", at: T_SOGH, val: () => <R>یه مرضِ تازه</R> },
  ],
};
/** the army as a grid of small figures; the sores run through it */
const SoldierPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, PANELS[1].a, PANELS[1].b, 0.28, 0.25);
  if (a <= 0.01) return null;
  const N = 15, M = 7, w0 = T_POR - 0.55, w1 = T_ZAKHM + 0.45;
  return (
    <Panel a={a} height={550}>
      <Head text="لشکرِ شارل هشتم" right="یه کم بعد…" />
      <svg width={PW} height={550} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: N * M }, (_, i) => {
          const c = i % N, r = Math.floor(i / N), x = PW - 56 - c * 40, y = 118 + r * 61, k = ramp(t, S(4) - 0.1 + (c + r) * 0.012, S(4) + 0.15 + (c + r) * 0.012);
          const d = Math.hypot(c - 5, (r - 3) * 1.5) / 12 + 0.08 * rnd(i), f = ramp(t, w0 + d * (w1 - w0), w0 + d * (w1 - w0) + 0.2);
          const col = mix([226, 200, 150], [255, 112, 70], f);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${k * (1 + 0.18 * Math.sin(Math.PI * f))})`} opacity={0.55 + 0.45 * f}>
              {f > 0.02 && <circle cx={0} cy={2} r={22 * f} fill="rgba(226,80,40,.22)" />}
              <circle cx={0} cy={-14} r={6.2} fill={col} /><path d="M-8,20 L-8,-1 Q-8,-6 -3,-6 L3,-6 Q8,-6 8,-1 L8,20 Z" fill={col} /><path d="M13,20 L13,-24 M10,-20 L13,-28 L16,-20" stroke={col} strokeWidth={2.4} fill="none" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", left: 36, top: 92, width: 280, height: 384, borderRadius: 12, overflow: "hidden", boxShadow: "0 0 0 3px rgba(242,184,96,.9), 0 0 0 8px rgba(20,12,6,.9), 0 14px 30px rgba(0,0,0,.6)" }}><Pic src="v93/footage/durer-crop.jpg" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 0%", filter: "sepia(.25) contrast(1.05) saturate(.85)", transform: `scale(${1.02 + 0.05 * ramp(t, S(4), S(5), LIN)})` }} /></div>
      <div style={{ position: "absolute", left: 16, width: 320, top: 488, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 28, color: INK }}>بیمار، چاپِ {FA(1496)}</div>
    </Panel>
  );
};
const Gift: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, T_KHUNE + 0.25, S(6) - 0.02, 0.3, 0.25);
  if (a <= 0.01) return null;
  const op = ramp(t, T_SOGH - 0.05, T_SOGH + 0.35, OUT);
  return (
    <Medal x={830} y={820} size={290} k={a} t={t} label="سوغاتِ ناپل" warn>
      {op > 0.01 && <g opacity={op}><path d="M62,96 L24,20 L176,20 L138,96 Z" fill="rgba(255,110,64,.34)" />{Array.from({ length: 12 }, (_, i) => { const u = (t * 0.8 + rnd(i)) % 1; return <circle key={i} cx={100 + (rnd(i * 3) - 0.5) * 120 * u} cy={96 - 78 * u} r={3.6} fill="#FFB08C" opacity={1 - u} />; })}</g>}
      <g {...LN}><rect x={56} y={98} width={88} height={62} rx={5} fill="rgba(242,184,96,.12)" /><path d="M100,98 V160" /><g transform={`translate(0 ${-16 * op}) rotate(${-13 * op} 50 90)`}><rect x={48} y={80} width={104} height={18} rx={4} fill="#1c1209" /><path d="M100,80 C74,52 62,76 100,80 C138,76 126,52 100,80" /></g></g>
    </Medal>
  );
};

/* ---------- L12: every name has somebody's country in it, except one ---------- */
const NamesPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(12) - 0.15, S(13) - 0.02, 0.28, 0.22);
  if (a <= 0.01) return null;
  const rows: [string, string][] = [["مرض ناپلی", "ناپل"], ["مرض فرانسوی", "فرانسه"], ["مرض مسیحی‌ها", "اروپا"], ["آبله‌فرنگ", "فرنگ"]];
  const kk = ramp(t, T_KOOFT12 - 0.15, T_KOOFT12 + 0.25, OUT);
  return (
    <Panel a={a} height={560}>
      <Head text="اسم" right="پای کی وسطه؟" />
      {rows.map(([n, c], i) => { const k = ramp(t, S(12) - 0.05 + i * 0.16, S(12) + 0.3 + i * 0.16), x = ramp(t, T_HICH - 0.35 + i * 0.14, T_HICH - 0.05 + i * 0.14); return (
        <div key={i} style={{ position: "absolute", left: 36, right: 36, top: 76 + i * 78, height: 78, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(242,184,96,.16)", opacity: k * (1 - 0.55 * kk), fontFamily: FA_UI, fontWeight: 900 }}>
          <span style={{ fontSize: 44, color: INK }}>{n}</span><span style={{ fontSize: 36, color: "#FFB79A", border: "1.5px solid rgba(255,150,110,.8)", background: "rgba(60,18,8,.8)", borderRadius: 999, padding: "0 26px 6px", opacity: x }}>{c}</span>
        </div>); })}
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 18, height: 140, borderRadius: 22, border: `2.5px solid ${GOLD}`, background: "linear-gradient(180deg, rgba(242,184,96,.26), rgba(242,184,96,.1))", boxShadow: "0 0 50px rgba(255,186,84,.35)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px", opacity: kk, transform: `translateY(${(1 - kk) * 30}px)` }}>
        <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 92, lineHeight: 1.2, ...goldText }}>کوفت</span><span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 50, color: INK }}>هیچ‌کس</span>
      </div>
    </Panel>
  );
};

/* ---------- L13: a blow ---------- */
const HammerPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(13) - 0.12, T_VASE - 0.08, 0.22, 0.22);
  if (a <= 0.01) return null;
  const hit = T_ZARBE + 0.12, dn = ramp(t, hit - 0.24, hit, (x) => x * x * x), up = ramp(t, hit + 0.04, hit + 0.5, OUT), rot = 27 - 27 * dn + 13 * up, u = (t - hit) / 0.8;
  const no: [string, number][] = [["فرانسوی", T_NFR], ["عثمانی", T_NOS], ["فرنگی", T_NFA]];
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <ellipse cx={480} cy={260} rx={430} ry={240} fill="url(#v67spot)" />
        {/* anvil */}
        <g {...LN} strokeWidth={7}><path d="M330,290 H640 Q636,330 566,336 L556,372 H600 V400 H360 V372 H404 L394,336 Q318,332 280,298 Z" fill="rgba(242,184,96,.13)" /></g>
        {/* hammer, turning around the hand end of its handle */}
        <g transform={`rotate(${rot} 850 262)`}><g {...LN} strokeWidth={7}><path d="M520,246 H850 V270 H520" fill="rgba(242,184,96,.13)" /><path d="M432,200 H520 V316 H432 Z" transform="translate(0 -28)" fill="#2a1a0c" /><path d="M432,188 H520 M432,272 H520" /></g></g>
        <Ring p={{ x: 476, y: 290 }} u={u} r={330} c="255,220,150" w={8} /><Ring p={{ x: 476, y: 290 }} u={u - 0.15} r={240} w={6} />
        {u > 0 && u < 1 && Array.from({ length: 26 }, (_, i) => { const an = -Math.PI * (0.06 + 0.88 * rnd(i)), v = 150 + 260 * rnd(i * 3), x = 476 + Math.cos(an) * v * u, y = 288 + Math.sin(an) * v * u + 210 * u * u; return <path key={i} d={`M${x},${y} l${-Math.cos(an) * 20 * (1 - u)},${-Math.sin(an) * 20 * (1 - u)}`} stroke={i % 3 ? "#FFE2A6" : "#FF9C78"} strokeWidth={4.5} strokeLinecap="round" opacity={1 - u * u} />; })}
      </svg>
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 30, display: "flex", justifyContent: "space-between" }}>
        {no.map(([w, at]) => { const k = ramp(t, at - 0.25, at + 0.05), x = ramp(t, at, at + 0.25, IO); return <div key={w} style={{ position: "relative", width: 270, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 48, lineHeight: 1.3, padding: "2px 0 12px", borderRadius: 18, border: "1.5px solid rgba(242,184,96,.5)", background: "rgba(20,12,6,.85)", color: x > 0.5 ? "rgba(251,235,203,.45)" : INK, opacity: k }}>{w}<span style={{ position: "absolute", right: 30, top: "52%", height: 6, borderRadius: 3, background: "#E2683F", width: 210 * x }} /></div>; })}
      </div>
    </Panel>
  );
};

/* ---------- L14: the verb gives it away ---------- */
const LogicPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(14) - 0.12, S(15) - 0.02, 0.28, 0.22);
  if (a <= 0.01) return null;
  const r1 = ramp(t, T_ZARBE14 - 0.15, T_ZARBE14 + 0.2), wrong = ramp(t, T_ZARBE14 + 0.35, T_ZARBE14 + 0.65, IO), ok1 = ramp(t, T_KHORAN - 0.08, T_KHORAN + 0.25, OUT), r2 = ramp(t, T_ONI - 0.1, T_ONI + 0.25), ok2 = ramp(t, T_GIRAN - 0.05, T_GIRAN + 0.3), rev = ramp(t, T_MARIZIYE - 0.08, T_MARIZIYE + 0.25, IO);
  const row = (top: number, o: number, l: React.ReactNode, r: React.ReactNode, ok: number, tn: string) => (
    <div style={{ position: "absolute", left: 40, right: 40, top, height: 200, opacity: o, transform: `translateY(${(1 - o) * 26}px)`, borderRadius: 24, border: `2px solid ${tn}`, background: "rgba(20,12,6,.72)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px" }}>
      <div style={{ width: 330, textAlign: "center" }}>{l}</div>
      <svg width={70} height={40} viewBox="0 0 70 40"><path d="M66,20 H8 M22,6 L6,20 L22,34" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ width: 330, textAlign: "center", position: "relative" }}>{r}</div>
      <svg width={64} height={64} viewBox="0 0 64 64" style={{ opacity: ok }}><circle cx={32} cy={32} r={29} fill="none" stroke={GOLD} strokeWidth={4} /><path d="M19,33 L29,43 L46,22" fill="none" stroke="#FFE2A6" strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
  const big = (s: string, c: string): React.ReactNode => <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 78, lineHeight: 1.35, color: c, whiteSpace: "nowrap" }}>{s}</span>;
  return (
    <Panel a={a} height={520}>
      {row(36, r1, big("ضربه", INK), <><div style={{ opacity: 1 - ok1, transform: `translateY(${-30 * ok1}px)`, position: "relative" }}>{big("می‌گیرن", "rgba(251,235,203,.7)")}<span style={{ position: "absolute", right: 20, top: "54%", height: 7, width: 290 * wrong, background: "#E2683F", borderRadius: 4 }} /></div><div style={{ position: "absolute", left: 0, right: 0, top: 0, opacity: ok1, transform: `translateY(${(1 - ok1) * 30}px)` }}>{big("می‌خورن", GOLD)}</div></>, ok1, "rgba(242,184,96,.45)")}
      {row(272, r2, <span style={{ position: "relative", display: "inline-block", width: 330, height: 106 }}><span style={{ position: "absolute", left: 0, right: 0, opacity: 1 - rev }}>{big("؟", GOLD)}</span><span style={{ position: "absolute", left: 0, right: 0, opacity: rev, textShadow: "0 0 34px rgba(226,80,40,.8)" }}>{big("مریضی", "#FF9C78")}</span></span>, big("می‌گیرن", GOLD), ok2, rev > 0.5 ? "rgba(255,130,86,.95)" : "rgba(242,184,96,.45)")}
    </Panel>
  );
};

/* ---------- L15–L16: send it to them ---------- */
const PhonePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(15) - 0.12, T_END + 0.25, 0.28, 0.25);
  if (a <= 0.01) return null;
  const m1 = ramp(t, T_KOOFT15 - 0.05, T_KOOFT15 + 0.25), sent = ramp(t, T_BEF - 0.05, T_BEF + 0.35, OUT), tap = win(t, T_BEF - 0.28, T_BEF + 0.12, 0.1, 0.1), seen = ramp(t, T_BEF + 0.5, T_BEF + 0.6);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 230, top: 560, width: 620, height: 730, borderRadius: 56, background: "linear-gradient(180deg,#1c120a,#100a06)", border: "2.5px solid rgba(242,184,96,.75)", boxShadow: "0 0 0 10px rgba(20,12,6,.95), 0 0 0 12px rgba(242,184,96,.35), 0 26px 60px rgba(0,0,0,.7)", overflow: "hidden", opacity: a, transform: `translateY(${(1 - a) * 50}px)` }}>
      <div style={{ height: 106, background: "rgba(242,184,96,.12)", borderBottom: "1.5px solid rgba(242,184,96,.4)", display: "flex", alignItems: "center", gap: 20, padding: "0 30px" }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, border: `2.5px solid ${GOLD}`, fontFamily: FA_T, fontWeight: 900, fontSize: 44, lineHeight: "56px", textAlign: "center", color: GOLD }}>؟</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 36, color: INK }}>همون که بهت گفت</div>
      </div>
      <div style={{ position: "absolute", left: 30, top: 140, fontFamily: FA_T, fontWeight: 900, fontSize: 66, lineHeight: 1.3, padding: "2px 38px 16px", borderRadius: "30px 30px 30px 8px", background: "rgba(242,184,96,.13)", border: "1.5px solid rgba(242,184,96,.35)", color: INK, opacity: m1, transform: `translateY(${(1 - m1) * 24}px)` }}>کوفت!</div>
      <div style={{ position: "absolute", right: 30, top: 288 + 260 * (1 - sent), width: 380, height: 300, borderRadius: "30px 30px 8px 30px", overflow: "hidden", border: `2.5px solid ${GOLD}`, opacity: sent, boxShadow: "0 0 34px rgba(255,186,84,.25)" }}>
        <Pic src="v93/map.jpg" style={{ position: "absolute", left: -190, top: -190, width: 760, filter: "brightness(.62)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 76, lineHeight: 1.2, ...goldText, margin: 0 }}>«کوفت!»</div>
        <svg width={92} height={92} viewBox="0 0 92 92" style={{ position: "absolute", left: 142, top: 160 }}><circle cx={46} cy={46} r={42} fill="rgba(14,8,5,.75)" stroke={GOLD} strokeWidth={4} /><path d="M37,27 L68,46 L37,65 Z" fill="#FFE2A6" /></svg>
        <div style={{ position: "absolute", left: 18, bottom: 8, fontFamily: TAG, fontWeight: 600, fontSize: 28, color: seen > 0.5 ? "#FFD98F" : "rgba(255,255,255,.6)" }}>✓✓</div>
      </div>
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 26, height: 82, borderRadius: 41, border: "1.5px solid rgba(242,184,96,.45)" }}>
        <div style={{ position: "absolute", left: 8, top: 8, width: 64, height: 64, borderRadius: 32, ...PILL, transform: `scale(${1 - 0.15 * tap})`, boxShadow: `0 0 ${30 * tap}px rgba(255,200,120,.9)`, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={34} height={34} viewBox="0 0 24 24"><path d="M2,12 L22,3 L15,21 L12,13 Z" fill="#1A0F06" /></svg></div>
      </div>
    </div>
  );
};

/* ---------- L17: follow ---------- */
const EndFollow: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_END) return null;
  const k = ramp(t, T_END, T_END + 0.4, OUT), tap = ramp(t, T_TAP - 0.05, T_TAP + 0.1), done = ramp(t, T_TAP + 0.05, T_TAP + 0.35, OUT), cur = ramp(t, T_AGAR - 0.1, T_TAP - 0.05, IO);
  return (
    <>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", opacity: k, fontFamily: FA_T, fontWeight: 900, fontSize: 88, lineHeight: 1.25, ...goldText }}>از این فکت‌ها<br />خوشت میاد؟</div>
      <div dir="rtl" style={{ position: "absolute", left: 130, right: 130, top: 1080, height: 156, borderRadius: 78, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px 0 30px", background: "rgba(22,13,6,.97)", border: "2.5px solid rgba(242,184,96,.85)", boxShadow: "0 0 40px rgba(255,186,84,.35)", opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 62, color: INK, paddingBottom: 8 }}>اگرلوژی</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 46, padding: "8px 38px 16px", borderRadius: 50, whiteSpace: "nowrap", transform: `scale(${1 - 0.06 * tap * (1 - done)})`, ...(done > 0.5 ? { background: "transparent", color: GOLD, border: `3px solid ${GOLD}` } : { ...PILL, border: "3px solid transparent" }) }}>{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</div>
      </div>
      <svg width={90} height={111} viewBox="0 0 60 74" style={{ position: "absolute", left: 280 + 240 * (1 - cur), top: 1175 + 130 * (1 - cur) + 10 * tap * (1 - done), opacity: cur > 0 ? Math.min(1, cur * 4) * (1 - ramp(t, T_TAP + 0.6, T_TAP + 0.9)) : 0 }}>
        <path d="M22,4 Q28,4 28,10 L28,30 L44,32 Q54,34 52,46 L48,62 Q46,70 38,70 L24,70 Q18,70 14,64 L4,46 Q2,40 8,38 Q12,38 16,44 L16,10 Q16,4 22,4 Z" fill="#FFF3D0" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" />
      </svg>
    </>
  );
};

/* ---------- captions: split at punctuation, then into one-line phrases ---------- */
const KW = ["کوفت", "مریضی", "جنسی", "دهخدا", "سیفلیسه", "پونصد", "۱۴۹۵", "فرانسه", "ناپل", "زخم", "سوغاتی", "گردن", "ناپلیه", "فرانسویه", "مسیحی‌ها", "عثمانی", "آبله‌فرنگ", "فرنگیاست", "ضربه", "فرنگی", "همه", "می‌خورن", "می‌گیرن", "مریضیه", "بفرست", "اگرلوژی", "دنبال"];
const clean = (w: string) => w.replace(/[ً-ْ«»"“”:…!؛،.]/g, "");
const isKW = (w: string) => KW.some((k) => norm(k) === norm(clean(w)));
const LEAD = ["هر", "به", "یه", "تو", "که", "سر", "تن", "از", "و", "این", "رو", "نه", "پای", "شهر", "کارِ", "کار", "اگه", "مرض", "واسه", "داری", "هم", "پس", "سال"];
type Chunk = { words: Wt[]; s: number; e: number };
const CHUNKS: Chunk[] = LINES.flatMap((ln) => {
  const phrases: Wt[][] = [[]];
  ln.words.forEach((w) => { phrases[phrases.length - 1].push(w); if (/[.،؛؟:!»]["”]?$/.test(w.w) && !/^«[^»]*$/.test(w.w)) phrases.push([]); });
  return phrases.filter((p) => p.length).flatMap((p) => {
    const len = (a: number, b: number) => p.slice(a, b).reduce((q, w) => q + clean(w.w).length + 1, -1), n = p.length;
    const best: { c: number; i: number }[] = [{ c: 0, i: 0 }];
    for (let j = 1; j <= n; j++) { best[j] = { c: Infinity, i: 0 }; for (let i = 0; i < j; i++) { const L = len(i, j); if (L > 25 && j - i > 1) continue; const c = best[i].c + 60 + (20 - L) ** 2 * 0.6 + (j < n && LEAD.includes(clean(p[j - 1].w)) ? 260 : 0) + (i > 0 && ["رو", "هم", "که", "بود", "شد"].includes(clean(p[i].w)) ? 400 : 0); if (c < best[j].c) best[j] = { c, i }; } }
    const out: Chunk[] = [];
    for (let j = n; j > 0; j = best[j].i) { const w = p.slice(best[j].i, j); out.unshift({ words: w, s: w[0].s, e: w[w.length - 1].e }); }
    return out;
  });
});
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = CHUNKS.findIndex((c, k) => t >= c.s - 0.08 && t < (CHUNKS[k + 1] ? Math.min(CHUNKS[k + 1].s - 0.08, c.e + 0.5) : c.e + 0.4));
  if (i < 0) return null;
  const c = CHUNKS[i], k = cl((t - c.s + 0.08) / 0.14);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 30, right: 30, top: 1342, textAlign: "center", whiteSpace: "nowrap", fontFamily: FA_UI, fontWeight: 900, fontSize: 70, lineHeight: 1.35, transform: `translateY(${(1 - k) * 14}px)`, opacity: 0.3 + 0.7 * k }}>
      {c.words.map((w, j) => { const on = t >= w.s - 0.03, kw = isKW(w.w); return <React.Fragment key={j}>{j ? " " : ""}<span style={{ color: kw ? (on ? GOLD : "rgba(242,184,96,.55)") : on ? "#fff" : "rgba(255,255,255,.55)", textShadow: "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)" }}>{clean(w.w)}</span></React.Fragment>; })}
    </div>
  );
};
/** key moments for the check sheet */
export const LOOK = [0, 1.1, T_JENSI + 0.45, T_SYPH + 0.4, T_MELLAT + 0.75, T_KIYE + 0.1, T_1495 + 0.5, T_NAPOL + 0.05, T_GIRE + 0.4, T_POR + 0.2, T_KHUNE + 0.2, T_SOGH + 0.55, S(6) + 0.85,
  T_NAPLI + 0.35, T_FR + 0.4, T_MASIH + 0.62, T_ABELE + 0.4, T_FARANGI + 0.4, T_RABT + 0.45, T_GHASAM + 0.4, T_HICH + 0.4, T_KOOFT12 + 0.3, T_ZARBE + 0.22, T_NFA + 0.35, T_MIKHORE + 0.25, T_KHORAN + 0.4, T_MARIZIYE + 0.35, T_BEF + 0.45, T_AGAR + 0.1, T_TAP + 0.6].map((x) => +x.toFixed(2));
