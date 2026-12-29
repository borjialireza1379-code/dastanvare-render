import React from "react";
import BD from "./borders.json";
import VO from "./vo.json";
import {
  SW, SH, FA_T, FA_UI, TAG, GOLD, INK, BG, OL, goldText, PILL, BPILL, cl, OUT, IO, WHIP, LIN, BACK, ramp, win, pop, FA, norm, wob,
  MAP_W, MAP_H, LL, Pt, MCam, pl, Pic, MapLayer, An, Dot, Leader, quad, Chip, Stamp, Print, Sparkle, DEFS, Panel, PW, PH, Medal, CardD, Card, G, R,
  Rewind, Bubble, Face, Person,
} from "./base";
import { Bang, Germ, Glove, Lab, Mood, NHat, NMood, Nation, Route } from "./toon";

// v93 «کوفت» · Agarlogy short (the user's text + Gemini take, tempo 1.25). The v67 look (satellite map, brown/gold cards, archive
// pictures, comic panels) with two running gags: the germ is a character nobody wants, and the countries on the map have faces and
// throw it at each other; every new name is a sticker on the germ. Whole picture = pure function of the time.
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
const T_KOOFT0 = Wd(0, "کوفت"), T_BARASH = Wd(0, "براش"), T_MARIZ0 = Wd(0, "مریضی"), T_JENSI = Wd(0, "جنسی"), T_AREZU = Wd(0, "آرزو");
const T_DEH = Wd(1, "دهخدا"), T_KOOFT1 = Wd(1, "کوفت"), T_SYPH = Wd(1, "سیفلیسه");
const T_500 = Wd(2, "پونصد"), T_MELLAT = Wd(2, "ملت‌ها"), T_JOON = Wd(2, "جون"), T_SAR = Wd(2, "سر"), T_KIYE = Wd(2, "کیه");
const T_1495 = Wd(3, "۱۴۹۵"), T_LASH = Wd(3, "لشکر"), T_ITA = Wd(3, "ایتالیا"), T_NAPOL = Wd(3, "ناپل"), T_GIRE = Wd(3, "می‌گیره");
const T_POR = Wd(4, "پر"), T_ZAKHM = Wd(4, "زخم");
const T_KHUNE = Wd(5, "خونه"), T_SOGH = Wd(5, "سوغاتی");
const T_GARDAN = Wd(6, "گردن");
const T_NAPLI = Wd(7, "ناپلیه"), T_MARAZ7 = Wd(7, "مرض");
const T_SHOMA = Wd(8, "شما"), T_FRMAR = Wd(8, "مرض"), T_FR = Wd(8, "فرانسویه");
const T_OSM = Wd(9, "عثمانی"), T_MASIH = Wd(9, "مرض");
const T_FARSI = Wd(10, "فارسی"), T_ABELE = Wd(10, "آبله‌فرنگ"), T_YANI = Wd(10, "یعنی"), T_FARANGI = Wd(10, "فرنگیاست"), T_RABT = Wd(10, "ربطی");
const T_DASHT = Wd(11, "داشتن"), T_GHASAM = Wd(11, "قسم"), T_YEKI11 = Wd(11, "یکی");
const T_HICH = Wd(12, "هیچ"), T_KOOFT12 = Wd(12, "کوفت");
const T_ZARBE = Wd(13, "ضربه"), T_NFR = Wd(13, "فرانسویه"), T_NOS = Wd(13, "عثمانی"), T_NFA = Wd(13, "فرنگی"), T_VASE = Wd(13, "واسه"), T_HAME13 = Wd(13, "همه"), T_MIKHORE = Wd(13, "می‌خوره");
const T_KOOFT14 = Wd(14, "کوفت"), T_ZARBE14 = Wd(14, "ضربه"), T_KHORAN = Wd(14, "می‌خورن"), T_ONI = Wd(14, "اونی"), T_GIRAN = Wd(14, "می‌گیرن"), T_MARIZIYE = Wd(14, "مریضیه");
const T_KOOFT15 = Wd(15, "کوفت"), T_BEF = Wd(16, "بفرست");
const T_AGAR = Wd(17, "پیجم"), T_DON = Wd(17, "دنبال");
const T_END = S(17) + 0.25, T_TAP = T_DON + 0.1;

/* ---------- places ---------- */
const C: Record<string, LL> = {
  france: [2.4, 46.9], italy: [12.3, 43.1], ottoman: [32.5, 39.3], iran: [54.0, 32.6], paris: [2.35, 48.86], lyon: [4.83, 45.76], milan: [9.19, 45.46],
  florence: [11.25, 43.77], rome: [12.5, 41.9], naples: [14.27, 40.85], istanbul: [28.98, 41.01], mid: [24, 35.4],
};
const mp = (c: string) => pl(C[c]);
const MARCH = ["paris", "lyon", "milan", "florence", "rome", "naples"];
const BC = BD.countries as Record<string, string>;
const PTS = BD.pts.all as unknown as LL[];

/* ---------- card (L3–L5) ---------- */
const CARD: CardD = {
  from: S(3), to: S(6), pill: "شروعِ ماجرا", name: "شارل هشتم", fs: 96, sub: "پادشاهِ فرانسه", img: "charles8.jpg", pos: "42% 20%", nameAt: T_LASH - 0.05,
  more: [{ img: "durer-crop.jpg", pos: "50% 0%", at: T_ZAKHM - 0.1 }],
  rows: [
    { label: "فتح:", at: T_NAPOL, val: () => <G>شهرِ ناپل</G> },
    { label: "تلفات:", at: T_POR, val: () => <R>زخم، از همه‌جا!</R> },
    { label: "سوغاتی:", at: T_SOGH, val: () => <R>یه مرضِ تازه</R> },
  ],
};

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
  go(W, 0, S(3) - 0.2, LIN, 1, 1.03);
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
  return { cam: { s, x, y: MAP_H / 2 }, h: full, top: cl(SH / 2 - k.y * s, 1260 - full, 700) };
};

/* ---------- the germ's journey over the map ---------- */
type Leg = { a: number; b: number; from: string; to: string };
const hop2 = (T_KIYE + 0.35 - T_MELLAT) / 5;
const LEGS: Leg[] = [
  // L2: hot potato
  ...["france", "italy", "ottoman", "iran", "ottoman", "france"].slice(0, 5).map((c, i) => ({ a: T_MELLAT + i * hop2 + 0.08, b: T_MELLAT + (i + 1) * hop2 - 0.1, from: c, to: ["italy", "ottoman", "iran", "ottoman", "france"][i] })),
  // L7–L10: everyone throws it on with a new name
  { a: T_NAPLI + 0.45, b: S(8) + 0.15, from: "france", to: "italy" },
  { a: T_FR + 0.45, b: S(9) - 0.05, from: "italy", to: "france" },
  { a: S(9) + 0.02, b: T_OSM + 0.25, from: "france", to: "ottoman" },
  { a: S(10) + 0.05, b: T_FARSI + 0.1, from: "ottoman", to: "iran" },
];
// L13: «به همه می‌خوره», one bounce per country
const HIT0 = T_VASE + 0.05, HITD = Math.max(0.24, (T_MIKHORE + 0.2 - HIT0) / 4);
const HITS = ["iran", "ottoman", "italy", "france"].map((c, i) => ({ c, t: HIT0 + (i + 1) * HITD - 0.02 }));

const NAMES = [
  { who: "فرانسوی‌ها", name: "مرضِ ناپلی", at: T_MARAZ7 }, { who: "ایتالیایی‌ها", name: "مرضِ فرانسوی", at: T_FRMAR },
  { who: "عثمانی‌ها", name: "مرضِ مسیحی‌ها", at: T_MASIH }, { who: "ایرانی‌ها", name: "آبله‌فرنگ", at: T_ABELE },
];
const PANELS = [
  { a: -1, b: S(2) - 0.05 }, { a: S(4) - 0.15, b: S(6) - 0.05 }, { a: S(12) - 0.15, b: T_VASE - 0.1 }, { a: S(14) - 0.15, b: S(17) + 0.2 },
];
const panelA = (t: number) => Math.max(...PANELS.map((p) => win(t, p.a, p.b, 0.3, 0.3)));

/* ---------- the whole picture ---------- */
export const V93Frame: React.FC<{ t: number }> = ({ t }) => {
  const { cam, h, top } = view(t);
  const nx = view(t + 1 / 30).cam;
  const vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s + Math.abs(Math.log(nx.s / cam.s)) * 900;
  const blur = Math.min(16, Math.max(0, vel - 9) * 0.18);
  const at = (c: string): Pt => { const p = mp(c); return { x: SW / 2 + (p.x - cam.x) * cam.s, y: top + h / 2 + (p.y - cam.y) * cam.s }; };
  const atLL = (ll: LL): Pt => { const p = pl(ll); return { x: SW / 2 + (p.x - cam.x) * cam.s, y: top + h / 2 + (p.y - cam.y) * cam.s }; };
  const pa = panelA(t), dim = 1 - 0.96 * pa;
  const night = 1 - ramp(t, S(2) - 0.3, S(2) + 0.6);
  const sep = 0.34 * win(t, S(2) - 0.1, S(12), 0.5, 0.6);
  const sw = 2.6 / cam.s;

  /* countries */
  const nS = cl(cam.s * 1.75, 0.7, 1.02);
  const facesA = Math.max(win(t, S(2) + 0.1, S(3) + 0.05, 0.35, 0.25), win(t, S(6) - 0.05, S(12) - 0.05, 0.35, 0.3), win(t, T_VASE - 0.15, S(14) - 0.05, 0.25, 0.25));
  const leg = LEGS.find((l) => t >= l.a && t < l.b);
  const last = [...LEGS].reverse().find((l) => t >= l.b);
  const germLL = (): Pt => {
    if (leg) { const A = at(leg.from), B = at(leg.to), u = IO(cl((t - leg.a) / (leg.b - leg.a))); const q = quad({ x: A.x, y: A.y - 40 }, { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 210 }, { x: B.x, y: B.y - 40 }, u); return q; }
    const p = at(last ? last.to : "france"); return { x: p.x, y: p.y - 40 };
  };
  const holder = leg ? null : t < T_MELLAT ? "france" : t < S(7) - 0.05 ? (t > S(6) - 0.1 ? null : last?.to ?? "france") : last && last.a > S(7) ? last.to : "france";
  const inRow = t > S(6) && t < S(12);
  const g6 = win(t, S(6) - 0.05, S(7) - 0.05, 0.35, 0.25);
  const gp = g6 > 0.01 && t < S(7) ? at("mid") : germLL();
  const lookAt = (c: string): Pt => { const p = at(c), d = Math.hypot(gp.x - p.x, gp.y - p.y) || 1; return { x: (gp.x - p.x) / d, y: (gp.y - p.y) / d }; };
  type NS = { c: string; hat: NHat; mood: NMood; look: Pt; talk: number; point: number; pointK: number; spots: number };
  const talkW = (a: number, b: number) => win(t, a, b, 0.1, 0.12);
  const away: Record<string, Pt> = { france: { x: -0.9, y: -0.7 }, italy: { x: 0.2, y: -1 }, ottoman: { x: 0.8, y: -0.8 }, iran: { x: 0.9, y: -0.6 } };
  const ang = (a: string, b: string) => { const p = at(a), q = at(b); return (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI; };
  const nation = (c: string, hat: NHat): NS => {
    let mood: NMood = "calm", look = lookAt(c), talk = 0, point = 0, pointK = 0;
    const spots = ramp(t, S(11) - 0.05 + { france: 0, italy: 0.15, ottoman: 0.35, iran: 0.5 }[c]!, T_DASHT + 0.6, LIN);
    if (t < S(3) + 0.3) { mood = holder === c ? "shock" : t > T_MELLAT ? "angry" : "calm"; if (t > T_SAR) talk = holder === c ? 0 : 0.8; }
    else if (t < S(7) - 0.05) { mood = "innocent"; look = away[c]; }
    else if (t < S(9)) {
      if (c === "france") { mood = t < T_NAPLI + 0.5 ? "smug" : t > S(9) - 0.25 ? "shock" : "calm"; talk = talkW(S(7), T_NAPLI + 0.4); point = ang("france", "italy"); pointK = win(t, T_MARAZ7 - 0.1, S(8) - 0.05, 0.25, 0.2); if (pointK > 0.2) look = { x: 0.8, y: 0.5 }; }
      if (c === "italy") { mood = t < S(8) + 0.12 ? (t > T_NAPLI ? "shock" : "calm") : "angry"; talk = talkW(S(8), T_FR + 0.4); point = ang("italy", "france"); pointK = win(t, T_SHOMA - 0.1, S(9), 0.25, 0.2); if (pointK > 0.2) look = { x: -0.8, y: -0.5 }; }
    } else if (t < S(10) + 0.1) {
      if (c === "ottoman") { mood = t < T_OSM + 0.5 ? "shock" : "smug"; talk = talkW(T_MASIH - 0.1, S(10) - 0.15); point = ang("ottoman", "italy"); pointK = win(t, T_MASIH - 0.1, S(10), 0.25, 0.2); if (pointK > 0.2) look = { x: -0.9, y: -0.1 }; }
    } else if (t < S(11)) {
      if (c === "iran") {
        const p = win(t, T_YANI, T_RABT - 0.25, 0.25, 0.2);
        mood = t < T_FARSI + 0.5 ? "shock" : t > T_RABT - 0.15 ? "innocent" : "smug"; talk = talkW(T_ABELE - 0.1, T_ABELE + 0.7) || talkW(T_YANI, S(11) - 0.2);
        point = ang("iran", "france"); pointK = p; if (p > 0.2) look = { x: -1, y: -0.3 }; if (t > T_RABT - 0.15) look = { x: 0.9, y: -0.8 };
      } else if (t > T_FARANGI) mood = "shock";
    } else if (t < S(12)) { mood = t < T_GHASAM - 0.1 ? "sick" : "innocent"; talk = t > T_GHASAM - 0.1 ? 0.7 : 0; }
    else { const hit = HITS.find((q) => q.c === c)!.t; mood = t > hit - 0.05 ? "shock" : "calm"; }
    return { c, hat, mood, look, talk, point, pointK, spots: t > S(12) ? 0 : spots };
  };
  const NATIONS = [nation("iran", "iran"), nation("ottoman", "ottoman"), nation("italy", "italian"), nation("france", "french")];
  const glow = (c: string) => facesA * (holder === c ? 1 : 0.55);

  /* germ state */
  const nm = inRow && t > S(7) ? [...NAMES].reverse().find((n) => t >= n.at - 0.05) : undefined;
  const g2 = win(t, S(2) + 0.2, S(3) - 0.05, 0.3, 0.25), g7 = win(t, S(7) - 0.05, S(12) - 0.1, 0.3, 0.25);
  const germK = Math.max(g2, g6, g7);
  const spin = leg ? 360 * IO(cl((t - leg.a) / (leg.b - leg.a))) * (at(leg.to).x > at(leg.from).x ? 1 : -1) : 0;
  const gS = g6 > 0.01 && t < S(7) ? 0.95 : cl(cam.s * 1.35, 0.66, 0.85);
  const gOff = leg || (g6 > 0.01 && t < S(7)) ? { x: 0, y: 0 } : holder === "ottoman" || holder === "iran" ? { x: (cam.s > 0.4 ? 40 : 16) * nS, y: 165 * nS } : { x: 96 * nS, y: 78 * nS };
  const gMood: Mood = g6 > 0.01 && t < S(7) ? "sad" : leg ? "shock" : t > S(11) ? "evil" : "grin";

  /* L3: the march */
  const marchPts = (() => { const p = MARCH.map(at), out: Pt[] = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 12; j++) out.push({ x: p[i].x + ((p[i + 1].x - p[i].x) * j) / 12, y: p[i].y + ((p[i + 1].y - p[i].y) * j) / 12 }); out.push(p[p.length - 1]); return out; })();
  const marchU = ramp(t, T_LASH - 0.05, T_NAPOL + 0.1, IO), marchA = win(t, T_LASH - 0.1, S(4), 0.1, 0.3);
  const head = marchPts[Math.min(marchPts.length - 1, Math.max(0, Math.ceil(marchPts.length * marchU) - 1))];

  const chips: { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" }[] = [];
  const chip = (key: string, p: Pt, text: string, an: An | "c", a0: number, a1: number, big = 1, tone?: "brick") => { const k = ramp(t, a0 - 0.1, a0 + 0.25, BACK) * (1 - ramp(t, a1 - 0.25, a1, IO)) * dim; if (t > a0 - 0.15 && t < a1 + 0.05 && k > 0.01) chips.push({ key, p, text, an, k, big, tone }); };
  chip("par", at("paris"), "پاریس", "u", S(3) + 0.35, S(4) - 0.1, 0);
  chip("nap", at("naples"), t > T_GIRE - 0.05 ? "ناپل: فتح شد!" : "ناپل", "d", T_NAPOL - 0.3, S(4) - 0.05, 1, t > T_GIRE - 0.05 ? "brick" : undefined);

  return (
    <div style={{ position: "absolute", inset: 0, background: BG, overflow: "hidden" }}>
      <Pic src="v93/backdrop.jpg" style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, opacity: 0.55 }} />
      <MapLayer cam={cam} h={h} top={top} blur={blur} sep={sep} night={night}>
        <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {(["france", "italy", "ottoman", "iran"] as const).map((c) => {
            const a = Math.max(glow(c), c === "france" ? win(t, S(3), S(4), 0.3, 0.3) : c === "italy" ? win(t, T_ITA - 0.1, S(4), 0.3, 0.3) : 0);
            return a > 0.01 ? <path key={c} d={BC[c]} fill={`rgba(255,196,84,${0.3 * a})`} stroke="#FFE2A6" strokeOpacity={a} strokeWidth={sw} strokeLinejoin="round" /> : null;
          })}
        </svg>
      </MapLayer>
      {night > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(20,10,6,${0.5 * night})` }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.66) 0%, rgba(14,8,5,.32) 55%, rgba(14,8,5,0) 100%)" }} />

      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {DEFS}
        <g opacity={dim}>
          {/* L3: Paris → Naples, soldiers walk behind the comet, the flag goes up */}
          <Route pts={marchPts} u={marchU} o={marchA} />
          {marchA > 0.01 && Array.from({ length: 9 }, (_, i) => {
            const j = Math.ceil(marchPts.length * marchU) - 1 - (i + 1) * 3.4; if (j < 0) return null;
            const p = marchPts[Math.floor(j)], st = Math.sin(t * 14 + i * 1.7);
            return <g key={i} opacity={marchA} transform={`translate(${p.x + (i % 2 ? 11 : -11)} ${p.y - 6 - 3 * Math.abs(st)})`}><circle cy={-17} r={8} fill="#C9CED6" stroke={OL} strokeWidth={2.5} /><rect x={-7} y={-10} width={14} height={16} rx={4} fill="#2D4E8E" stroke={OL} strokeWidth={2.5} /><path d={`M-3,6 L${-3 + 4 * st},16 M3,6 L${3 - 4 * st},16 M11,8 L13,-34`} stroke={OL} strokeWidth={3} /></g>;
          })}
          {marchA > 0.01 && marchU < 0.98 && <circle cx={head.x} cy={head.y} r={7} fill="#fff" />}
          {(() => { const k = pop(t, T_GIRE - 0.05, 0.4) * marchA; const p = at("naples"); return k > 0.01 ? <g transform={`translate(${p.x} ${p.y}) scale(${k})`}><path d="M0,0 L0,-130" stroke={OL} strokeWidth={9} strokeLinecap="round" /><path d="M0,0 L0,-130" stroke="#E8D2A0" strokeWidth={4} /><path d={`M3,-128 Q40,${-140 + 6 * Math.sin(t * 6)} 74,-124 Q100,${-112 - 6 * Math.sin(t * 6)} 118,-122 L118,-66 Q90,${-56 + 6 * Math.sin(t * 6)} 64,-68 Q30,-82 3,-70 Z`} fill="#2D4E8E" stroke={OL} strokeWidth={4} />{[34, 62, 90].map((x) => <path key={x} d={`M${x},-112 q7,9 0,24 q-7,-15 0,-24 M${x - 8},-96 q8,-6 16,0`} fill="none" stroke="#FFD97A" strokeWidth={4} />)}</g> : null; })()}
          {/* L11: it was everywhere */}
          {t > S(11) - 0.1 && t < S(12) + 0.1 && PTS.map((ll, i) => { const p = atLL([ll[0] + 1.1 * Math.sin(i * 12.9), ll[1] + 0.8 * Math.sin(i * 7.7)]), k = pop(t, S(11) + 0.02 + ((i * 37) % 100) / 100 * (T_DASHT + 0.3 - S(11)), 0.3) * (1 - ramp(t, S(12) - 0.2, S(12))); return k > 0.01 ? <g key={i} transform={`translate(${p.x} ${p.y}) scale(${k})`}><circle r={8} fill="#A8D84A" stroke="#24380F" strokeWidth={2.5} /><circle cx={-2.5} cy={-1} r={1.6} fill="#1a1206" /><circle cx={2.5} cy={-1} r={1.6} fill="#1a1206" /></g> : null; })}
          {/* the countries */}
          {facesA > 0.01 && NATIONS.map(({ c, ...n }, i) => {
            const p = at(c); if (p.x < -160 || p.x > SW + 160) return null;
            const hit = HITS.find((q) => q.c === c)!.t, hk = t > T_VASE ? win(t, hit - 0.04, hit + 0.3, 0.05, 0.25) : 0;
            return <g key={c} opacity={Math.min(1, facesA * 1.3)} transform={`translate(${p.x} ${p.y}) rotate(${-10 * hk}) scale(${nS * (0.7 + 0.3 * facesA) * (1 + 0.1 * hk)} ${nS * (0.7 + 0.3 * facesA) * (1 - 0.16 * hk)})`}><Nation t={t} seed={i * 1.7} {...n} /></g>;
          })}
          {/* the germ on the map */}
          {germK > 0.01 && t < S(12) && (
            <g transform={`translate(${gp.x + gOff.x} ${gp.y + gOff.y}) scale(${gS * germK})`}>
              <g transform={`rotate(${spin} 0 -20)`}>
                <Germ t={t} mood={gMood} speed={leg ? 1.8 : 1} look={g6 > 0.01 && t < S(7) ? { x: Math.sin(t * 2.4), y: -0.6 } : { x: -0.5, y: -0.3 }} tag={leg ? undefined : t < S(7) && g6 > 0.01 ? "صاحب؟" : nm?.name.replace(/ِ/g, "")} tagFs={g6 > 0.01 && t < S(7) ? 50 : 44} tagK={g6 > 0.01 && t < S(7) ? pop(t, T_GARDAN - 0.3) : nm ? pop(t, nm.at, 0.3) : 0} />
              </g>
            </g>
          )}
          {/* L13: it hits everybody */}
          {t > T_VASE - 0.05 && t < S(14) && (() => {
            const i = HITS.findIndex((q) => t < q.t), A = i === 0 ? { x: SW + 120, y: 900 } : at(HITS[(i < 0 ? 4 : i) - 1].c), k = 1 - ramp(t, S(14) - 0.3, S(14) - 0.05);
            const B = i < 0 ? { x: -200, y: 700 } : at(HITS[i].c), t0 = i === 0 ? HIT0 - 0.1 : HITS[(i < 0 ? 4 : i) - 1].t, t1 = i < 0 ? t0 + 0.6 : HITS[i].t, u = cl((t - t0) / (t1 - t0));
            const q = quad(A, { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - 190 }, B, u);
            return <g opacity={k}>{HITS.map((q2, j) => { const p = at(q2.c); return <Bang key={j} x={p.x} y={p.y - 30} u={(t - q2.t) / 0.65} r={105} text="تَق!" />; })}<g transform={`translate(${q.x} ${q.y - 30}) rotate(${-u * 360}) scale(0.72)`}><Germ t={t} mood="evil" speed={2} /></g></g>;
          })()}
          {chips.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
          {t > S(3) + 0.3 && t < S(4) && <><Dot p={at("paris")} k={win(t, S(3) + 0.3, S(4)) * dim} pulse={(t % 1.5) / 0.9} /><Dot p={at("naples")} k={win(t, T_NAPOL - 0.3, S(4)) * dim} pulse={(t % 1.5) / 0.9} tone="brick" /></>}
        </g>
      </svg>
      {chips.map(({ key, p, ...c }) => <Chip key={key} x={p.x} y={p.y} {...c} t={t} />)}
      {/* bubbles over the countries */}
      <Bubble x={at("france").x + 330} y={at("france").y - 60 * nS} text="مالِ ناپله!" k={pop(t, T_NAPLI - 0.1) * win(t, T_NAPLI - 0.15, S(8) + 0.05, 0.05, 0.2)} fs={44} />
      <Bubble x={at("italy").x - 10} y={at("italy").y - 160 * nS} text="شما آوردینش!" k={pop(t, T_SHOMA) * win(t, T_SHOMA - 0.1, S(9) - 0.1, 0.05, 0.2)} tail="r" fs={44} warn />
      <Bubble x={at("ottoman").x + 10} y={at("ottoman").y - 210 * nS} text="کارِ مسیحیاست!" k={pop(t, T_MASIH + 0.2) * win(t, T_MASIH, S(10), 0.05, 0.2)} tail="r" fs={44} />
      <Bubble x={at("iran").x - 60} y={at("iran").y - 210 * nS} text={t > T_RABT - 0.15 ? "به ما ربطی نداره!" : "کارِ فرنگیاست!"} k={pop(t, t > T_RABT - 0.15 ? T_RABT - 0.1 : T_FARANGI - 0.2) * win(t, T_FARANGI - 0.35, S(11), 0.05, 0.2)} tail="r" fs={42} />
      {([["france", 0, "l"], ["italy", 0.22, "l"], ["ottoman", 0.44, "l"], ["iran", 0.66, "r"]] as [string, number, "l" | "r"][]).map(([c, d, tail]) => (
        <Bubble key={c} x={cl(at(c).x + (c === "italy" ? 125 : c === "iran" ? -50 : c === "ottoman" ? 110 : 45), 135, SW - 135)} y={at(c).y - (c === "italy" ? 92 : c === "france" ? 98 : 150)} text="مالِ من نیست!" k={pop(t, T_GHASAM - 0.05 + d) * win(t, T_GHASAM - 0.1, S(12) - 0.1, 0.05, 0.25)} tail={tail} fs={30} warn={c === "italy"} />
      ))}

      {/* L3: the year dial */}
      {(() => { const a = win(t, S(3) - 0.05, T_ITA - 0.05, 0.3, 0.3); return a > 0.01 ? <Medal x={860} y={830} size={250} k={pop(t, S(3), 0.4) * a} t={t}><YearDial t={t} /></Medal> : null; })()}

      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.62 * pa})` }} />}
      <Hook t={t} />
      <BookPanel t={t} />
      <SorePanel t={t} />
      <GiftPanel t={t} />
      <IdPanel t={t} />
      <PunchPanel t={t} />
      <CatchPanel t={t} />
      <PhonePanel t={t} />
      <Rewind t={t} a={win(t, S(2) - 0.12, T_500 + 0.55, 0.08, 0.3)} />
      <Title t={t} a0={S(1) + 0.12} a1={S(2) - 0.1} text="کوفت یعنی چی؟" pill="= سیفلیس!" pillAt={T_SYPH} />
      <Title t={t} a0={T_500 + 0.3} a1={S(3) - 0.1} text="این مالِ کیه؟" pill="دعوای پونصدساله!" pillAt={T_JOON} />
      <Title t={t} a0={S(6) - 0.05} a1={S(7) - 0.15} text="این مالِ کیه؟" pill="هیچ‌کی گردن نمی‌گیره!" pillAt={T_GARDAN} />
      <Title t={t} a0={S(12) - 0.1} a1={S(13) - 0.1} text="فقط یه اسمِ بی‌طرف" pill="به هیچ کشوری نمی‌چسبه!" pillAt={T_HICH} />
      <Title t={t} a0={S(13) - 0.05} a1={S(14) - 0.1} text="کوفت = ضربه" pill="به همه می‌خوره!" pillAt={T_HAME13} />
      <Title t={t} a0={S(14) - 0.05} a1={S(15) - 0.1} text="«کوفت بگیری!»" pill={"ضربه رو می‌خورن، مرض رو می‌گیرن"} pillAt={T_KHORAN} pfs={44} />
      <Title t={t} a0={S(15) - 0.05} a1={T_END} text="آخرین بار کی بهت گفت «کوفت»؟" pill="اینو بفرست براش!" pillAt={T_BEF} gold fs={64} />
      <Card d={CARD} t={t} />
      <Board t={t} />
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
      {[60, 140].map((cx, i) => (
        <g key={i} transform={`rotate(${-900 * u} ${cx} 62)`}>
          <circle cx={cx} cy={62} r={26} fill="#2a1a0c" stroke={GOLD} strokeWidth={3} />
          {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={cx + 15 * Math.cos((a * Math.PI) / 180)} cy={62 + 15 * Math.sin((a * Math.PI) / 180)} r={4} fill="#120a04" />)}
        </g>
      ))}
      <rect x={36} y={98} width={128} height={64} rx={10} fill="#120a04" stroke="rgba(242,184,96,.6)" strokeWidth={2} />
      <text x={100} y={147} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={46} fill={u > 0.98 ? "#FFE2A6" : INK}>{FA(y)}</text>
    </g>
  );
};
const Title: React.FC<{ t: number; a0: number; a1: number; text: string; pill: string; pillAt: number; gold?: boolean; fs?: number; pfs?: number }> = ({ t, a0, a1, text, pill, pillAt, gold, fs, pfs = 52 }) => {
  const a = win(t, a0, a1, 0.3, 0.3);
  if (a <= 0.01) return null;
  const k1 = ramp(t, a0, a0 + 0.45, BACK), k2 = pop(t, pillAt - 0.1, 0.4);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 20, right: 20, top: 262, textAlign: "center", opacity: a }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: fs ?? 104, lineHeight: 1.2, whiteSpace: "nowrap", transform: `scale(${0.85 + 0.15 * k1})`, ...goldText }}>{text}</div>
      <div style={{ display: "inline-block", marginTop: 20, ...(gold ? PILL : BPILL), fontFamily: FA_T, fontWeight: 900, fontSize: pfs, padding: "0 32px 8px", borderRadius: 18, opacity: Math.min(1, k2 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k2)})` }}>{pill}</div>
    </div>
  );
};
/** L7–L11: who called it what */
const Board: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(7) - 0.1, S(12) - 0.1, 0.35, 0.3);
  if (a <= 0.01) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top: 226, height: 420, borderRadius: 30, opacity: a, transform: `translateY(${(1 - a) * -40}px)`, background: "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.95))", border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 20px 50px rgba(0,0,0,.55)", padding: "14px 40px" }}>
      <div style={{ display: "inline-block", ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 32, padding: "2px 24px 6px", borderRadius: 999 }}>هر کی یه اسم گذاشت روش</div>
      {NAMES.map((n, i) => {
        const k = ramp(t, n.at - 0.05, n.at + 0.3, OUT), w = ramp(t, S(i + 7) - 0.05, S(i + 7) + 0.3, OUT);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 78, borderTop: i ? "1px solid rgba(242,184,96,.18)" : undefined, opacity: 0.25 + 0.75 * w }}>
            <span style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 42, color: INK }}>{n.who}</span>
            <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 50, lineHeight: 1.3, color: k > 0 ? GOLD : "rgba(242,184,96,.35)", clipPath: k > 0 ? `inset(-20% 0 -20% ${(1 - k) * 100}%)` : undefined }}>{k > 0 ? n.name.replace(/ِ/g, "") : "؟"}</span>
          </div>
        );
      })}
    </div>
  );
};
const Spots: React.FC<{ list: [number, number, number][]; k: number }> = ({ list, k }) => (
  <g>{list.map(([x, y, r], i) => { const q = cl(k * list.length - i); return q > 0 ? <g key={i}><circle cx={x} cy={y} r={r * q} fill="#D9482E" stroke="#7A1A0E" strokeWidth={2} /><circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.35 * q} fill="#FFD9A8" /></g> : null; })}</g>
);
const FSP: [number, number, number][] = [[74, 122, 6], [128, 128, 6], [100, 84, 5], [66, 104, 4], [136, 104, 5], [112, 156, 5], [84, 152, 4]];
const BSP: [number, number, number][] = [[-18, -78, 7], [14, -58, 8], [-10, -34, 7], [20, -90, 6], [-16, 30, 6], [15, 42, 6]];

/* ---------- L0: the hook ---------- */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const a = 1 - ramp(t, S(1) - 0.2, S(1) + 0.08, IO);
  if (a <= 0.01) return null;
  const fly = ramp(t, T_KOOFT0 + 0.12, T_BARASH + 0.12, IO), hit = T_BARASH + 0.12;
  const wx = 505 + 265 * fly, wy = 800 - 130 * Math.sin(Math.PI * fly) - 10 * Math.sin(t * 3) * (1 - fly);
  const born = pop(t, T_MARIZ0 - 0.05, 0.45), sp = ramp(t, T_JENSI, T_AREZU + 0.2, LIN), wish = win(t, T_AREZU - 0.15, S(1), 0.25, 0.2);
  const k1 = ramp(t, -0.4, 0.1, BACK), k2 = pop(t, T_JENSI - 0.1, 0.4), star = ramp(t, T_AREZU - 0.1, T_AREZU + 0.8, LIN);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <defs><linearGradient id="v93wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2A16" stopOpacity="0" /><stop offset=".16" stopColor="#8A5230" /><stop offset="1" stopColor="#C98A54" /></linearGradient><radialGradient id="v93lamp" cx=".5" cy=".42" r=".6"><stop offset="0" stopColor="rgba(255,232,170,.55)" /><stop offset="1" stopColor="rgba(20,8,2,.62)" /></radialGradient></defs>
        <rect x={0} y={600} width={SW} height={640} fill="url(#v93wall)" />
        {Array.from({ length: 14 }, (_, r) => Array.from({ length: 8 }, (_, c) => <rect key={`${r}-${c}`} x={c * 150 - (r % 2) * 75} y={690 + r * 40} width={142} height={33} rx={3} fill={(r * 5 + c * 3) % 4 ? "rgba(80,36,14,.16)" : "rgba(255,220,170,.1)"} />))}
        <rect x={440} y={840} width={200} height={400} fill="#3E6A74" stroke={OL} strokeWidth={8} /><path d="M540,840 L540,1240 M460,870 h60 v130 h-60 Z M560,870 h60 v130 h-60 Z M460,1040 h60 v160 h-60 Z M560,1040 h60 v160 h-60 Z" fill="none" stroke="#264850" strokeWidth={6} /><circle cx={526} cy={1024} r={7} fill="#F2B860" /><circle cx={554} cy={1024} r={7} fill="#F2B860" />
        <rect x={0} y={1236} width={SW} height={78} fill="#5A4636" /><rect x={0} y={1236} width={SW} height={8} fill="#8A7058" />
        <rect x={0} y={600} width={SW} height={714} fill="url(#v93lamp)" />
        <ellipse cx={250} cy={1244} rx={120} ry={16} fill="rgba(0,0,0,.4)" /><ellipse cx={820} cy={1244} rx={120} ry={16} fill="rgba(0,0,0,.4)" />
        {wish > 0 && star > 0 && star < 1 && <g opacity={wish}><path d={`M${980 - 800 * star},${640 + 60 * star} l150,-24`} stroke="#FFE9A8" strokeWidth={8} strokeLinecap="round" opacity={0.6} /><Sparkle x={980 - 800 * star} y={640 + 60 * star} r={36} a={1} /></g>}
        {/* the one who says it */}
        <g transform="translate(250 1058) scale(1.5)">
          <Person t={t} outfit="modern" color="#C8553A" pose={{ lean: 6 * (1 - fly) - 3 * wish, aL: [-30, -60], aR: wish > 0.3 ? [28, -130] : [70 - 20 * fly, 110 - 40 * fly], lL: [-8, 0], lR: [9, 2] }}
            face={<Face t={t} kind="modern" eyes={wish > 0.3 ? "happy" : "angry"} mouth={wish > 0.3 ? "smile" : t < T_KOOFT0 + 0.6 ? "open" : "smug"} look={1} />} />
        </g>
        {/* the one who gets it */}
        <g transform={`translate(820 1058) scale(1.5) rotate(${7 * win(t, hit, hit + 0.7, 0.08, 0.4)})`}>
          <Person t={t} outfit="modern" color="#3E7A6A" pose={{ lean: 0, aL: t > hit ? [-80, -150] : [-14, -8], aR: t > hit ? [60, 140] : [14, 8], lL: [-8, 0], lR: [8, 0] }}
            face={<g><Face t={t} kind="modern" eyes={t > hit ? "shock" : "dot"} mouth={t > hit ? "o" : "smile"} hat="cap" look={-1} red={0.25 * sp} /><Spots list={FSP} k={sp} /></g>} />
        </g>
        {/* the word itself flies over, breaks open, and the germ is inside */}
        {t < hit + 0.02 && <g transform={`translate(${wx} ${wy}) rotate(${-7 + 14 * fly}) scale(${0.9 + 0.25 * fly})`}><text x={0} y={34} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={150} fill="#F2B860" stroke={OL} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">کوفت!</text></g>}
        <Bang x={770} y={790} u={(t - hit) / 0.75} r={170} />
        {born > 0.01 && <g transform={`translate(${680 + 6 * wob(t, 2)} ${800 + 6 * wob(t, 5)}) rotate(-10) scale(${1.25 * born})`}><Germ t={t} mood={t > T_AREZU ? "grin" : "evil"} look={{ x: 0.9, y: 0 }} /></g>}
      </svg>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 210, lineHeight: 1.1, transform: `scale(${0.85 + 0.15 * k1}) rotate(-2deg)`, ...goldText }}>«کوفت!»</div>
        <div style={{ display: "inline-block", marginTop: 16, ...BPILL, fontFamily: FA_T, fontWeight: 900, fontSize: 66, padding: "0 36px 10px", borderRadius: 20, opacity: Math.min(1, k2 * 1.4), transform: `rotate(-3deg) scale(${0.5 + 0.5 * Math.min(1.1, k2)})` }}>= مریضیِ جنسی!</div>
      </div>
    </div>
  );
};

/* ---------- L1: the dictionary ---------- */
const BookPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(1) - 0.12, S(2) - 0.05, 0.28, 0.28);
  if (a <= 0.01) return null;
  const open = ramp(t, S(1) - 0.05, S(1) + 0.5, IO), hl = ramp(t, T_KOOFT1, T_KOOFT1 + 0.35, IO), sy = pop(t, T_SYPH - 0.1, 0.35), lens = ramp(t, T_DEH, T_KOOFT1, IO);
  const X = 520 - 70 * hl + (1 - lens) * 230, Y = 190 + (1 - lens) * 150;
  const bars = (x: number, y0: number, n: number, seed: number) => Array.from({ length: n }, (_, i) => { const w = 170 + 50 * Math.abs(Math.sin(i * 2.1 + seed)); return <rect key={`${x}${i}`} x={x - w} y={y0 + i * 26} width={w} height={8} rx={4} fill="rgba(70,48,26,.28)" />; });
  return (
    <>
      <Panel a={a} height={570}>
        <svg width={PW} height={570} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(640 300) scale(${0.55 + 0.45 * open} 1)`}>
            <path d="M-290,-230 Q-145,-262 0,-226 Q145,-262 290,-230 L290,222 Q145,190 0,228 Q-145,190 -290,222 Z" fill="#6A3A1C" stroke={OL} strokeWidth={6} />
            <path d="M-276,-226 Q-140,-252 0,-216 L0,214 Q-140,178 -276,208 Z" fill="#F6E8C8" /><path d="M276,-226 Q140,-252 0,-216 L0,214 Q140,178 276,208 Z" fill="#FBF0D6" />
            <path d="M0,-216 L0,214" stroke="rgba(70,40,16,.45)" strokeWidth={5} />
            {bars(250, 28, 6, 1)}{bars(-26, -190, 14, 4)}
            <text x={138} y={-184} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={26} fill="#8a5a2a">لغت‌نامه‌ی دهخدا</text>
            <rect x={254 - 222 * hl} y={-152} width={222 * hl} height={78} rx={10} fill="rgba(255,200,60,.6)" />
            <text x={248} y={-92} textAnchor="start" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={70} fill="#A8281A">کوفت</text>
            {sy > 0.01 && <g opacity={Math.min(1, sy)}><text x={248} y={-14} textAnchor="start" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={56} fill="#2a1606">= سیفلیس</text></g>}
          </g>
          {sy > 0.01 && <g transform={`translate(466 ${560 - 170 * Math.min(1.05, sy)}) scale(.95)`}><Germ t={t} mood="shock" look={{ x: 0.8, y: -0.8 }} /></g>}
          <g transform={`translate(${X + 220} ${Y - 5})`} opacity={1 - ramp(t, T_KOOFT1 + 0.35, T_SYPH)}><circle r={74} fill="rgba(200,230,255,.16)" stroke="#C98A3F" strokeWidth={13} /><path d="M52,54 L118,122" stroke="#6A3A1C" strokeWidth={24} strokeLinecap="round" /></g>
        </svg>
      </Panel>
      <Print src="dehkhoda.jpg" pos="46% 14%" x={250} y={950} w={310} h={400} rot={-4} k={pop(t, T_DEH - 0.15, 0.4) * a} caption="علی‌اکبر دهخدا" t={t} />
    </>
  );
};

/* ---------- L4: the winners' new medals ---------- */
const Helmet = <g><path d="M50,92 Q46,34 100,30 Q154,34 150,92 Q100,70 50,92 Z" fill="url(#v67steel)" stroke={OL} strokeWidth={4} /><path d="M40,94 Q100,66 160,94 L156,80 Q100,56 44,80 Z" fill="#8E96A0" stroke={OL} strokeWidth={4} /><path d="M100,32 C120,0 160,-6 174,20 C150,14 128,24 108,38 Z" fill="#C42A20" stroke={OL} strokeWidth={3} /></g>;
const SorePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(4) - 0.15, S(5) - 0.02, 0.28, 0.22);
  if (a <= 0.01) return null;
  const k = ramp(t, T_POR - 0.35, T_ZAKHM + 0.35, LIN), bad = t > T_POR - 0.1, sc = bad ? Math.sin(t * 13) : 0;
  return (
    <>
      <Panel a={a} bg="linear-gradient(180deg,#8FB4CC 0%,#E9D8B0 62%,#B98F58 100%)">
        <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
          {DEFS}
          {[[420, 250], [560, 190], [800, 230], [900, 270]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={96} height={330} fill={i % 2 ? "#C9A070" : "#B88C5C"} stroke="rgba(60,36,16,.5)" strokeWidth={3} />{[0, 34, 68].map((q) => <rect key={q} x={x + q} y={y - 20} width={24} height={24} fill={i % 2 ? "#C9A070" : "#B88C5C"} stroke="rgba(60,36,16,.5)" strokeWidth={3} />)}<rect x={x + 34} y={y + 50} width={28} height={46} rx={14} fill="#4A3018" /></g>)}
          <rect x={0} y={478} width={PW} height={90} fill="#8A6438" />
          <g transform="translate(690 338) scale(1.28)">
            <Person t={t} outfit="vest" color="#2D4E8E" pose={bad ? { lean: 4 * Math.sin(t * 2), aL: [-50, 60 + 14 * sc], aR: [40, -70 - 14 * sc], lL: [-10, 2], lR: [10, -2] } : { lean: 0, aL: [-150, -170], aR: [150, 170], lL: [-14, -4], lR: [14, 4] }}
              face={<g><Face t={t} kind="man" eyes={bad ? "shock" : "happy"} mouth={bad ? "sad" : "grin"} red={0.35 * k} />{Helmet}<Spots list={FSP} k={k} /></g>} />
            <Spots list={BSP} k={k} />
          </g>
          {bad && [0, 1, 2].map((i) => <path key={i} d={`M${590 - i * 12},${150 + i * 44} q-16,-8 -30,2`} stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />)}
        </svg>
      </Panel>
      <Print src="durer-crop.jpg" pos="50% 30%" x={258} y={950} w={320} h={440} rot={-4} k={pop(t, S(4) + 0.05, 0.4) * a} caption={`بیمارِ سیفلیسی، ${FA(1496)}`} t={t} />
      <Stamp x={690} y={1215} text="فاتح، ولی زخمی!" fs={48} rot={-3} k={pop(t, T_ZAKHM + 0.05, 0.3) * a} />
    </>
  );
};

/* ---------- L5: the souvenir ---------- */
const GiftPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(5) - 0.12, S(6) - 0.02, 0.22, 0.28);
  if (a <= 0.01) return null;
  const walk = ramp(t, S(5) - 0.1, T_KHUNE + 0.45, OUT), op = ramp(t, T_SOGH - 0.1, T_SOGH + 0.3, BACK), st = Math.sin(t * 12) * (1 - walk), shock = t > T_SOGH + 0.05;
  const x = 860 - 330 * walk;
  return (
    <Panel a={a} bg="linear-gradient(180deg,#F0D9A8 0%,#D9B27A 70%,#8A6438 100%)">
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <rect x={0} y={474} width={PW} height={90} fill="#7A5630" />
        <path d="M-20,150 L190,40 L400,150 Z" fill="#9A3A24" stroke={OL} strokeWidth={6} /><rect x={10} y={150} width={360} height={326} fill="#EBDDBC" stroke={OL} strokeWidth={6} />
        <path d="M10,150 L370,300 M370,150 L10,300" stroke="#7A4A24" strokeWidth={14} /><rect x={90} y={230} width={170} height={246} fill="#3A2210" stroke={OL} strokeWidth={6} />
        <g transform="translate(210 338) scale(1.18)"><Person t={t} outfit="dress" pose={{ lean: shock ? -7 : 4, aL: shock ? [-120, -160] : [-60, -40], aR: shock ? [110, 165] : [80, 60], lL: [-6, 0], lR: [6, 0] }} face={<Face t={t} kind="woman" eyes={shock ? "shock" : "happy"} mouth={shock ? "open" : "grin"} look={1} />} /></g>
        <g transform={`translate(${x + 130} ${338 - 5 * Math.abs(st)}) scale(1.2)`}>
          <Person t={t} outfit="vest" color="#2D4E8E" dir={-1} pose={{ lean: -3, aL: [-62, -88], aR: [-52, -84], lL: [-8 + 26 * st, -4 + 14 * st], lR: [8 - 26 * st, 4 - 14 * st] }} face={<g><Face t={t} kind="man" eyes="happy" mouth="grin" look={-1} />{Helmet}<Spots list={FSP} k={1} /></g>} />
          <Spots list={BSP} k={1} />
        </g>
        <g transform={`translate(${x - 20} ${318 - 5 * Math.abs(st)})`}>
          {op > 0.05 && <g transform={`translate(0 ${-10 - 96 * Math.min(1.08, op)}) scale(1.02)`}><Germ t={t} mood="grin" look={{ x: -0.9, y: 0.1 }} /></g>}
          <rect x={-70} y={-20} width={140} height={104} rx={8} fill="#C42A20" stroke={OL} strokeWidth={6} /><rect x={-14} y={-20} width={28} height={104} fill="#F2B860" stroke={OL} strokeWidth={4} />
          <g transform={`translate(${66 * op} ${-26 - 24 * op}) rotate(${70 * op})`}><rect x={-80} y={-24} width={160} height={34} rx={8} fill="#E04A38" stroke={OL} strokeWidth={6} /><path d="M0,-24 C-44,-70 -60,-22 0,-24 C60,-22 44,-70 0,-24 Z" fill="#F2B860" stroke={OL} strokeWidth={5} /></g>
          <g transform="translate(0 112) rotate(-3)"><Lab text="سوغاتِ ناپل" fs={32} bg="#FFF1CF" fg="#2a1606" /></g>
        </g>
      </svg>
    </Panel>
  );
};

/* ---------- L12: the germ's ID card ---------- */
const IdPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(12) - 0.15, S(13) - 0.02, 0.28, 0.22);
  if (a <= 0.01) return null;
  const st = pop(t, T_KOOFT12 - 0.1, 0.3), nat = pop(t, T_HICH, 0.35);
  const old = ["مرض ناپلی", "مرض فرانسوی", "مرض مسیحی‌ها", "آبله‌فرنگ"];
  return (
    <Panel a={a}>
      <div dir="rtl" style={{ position: "absolute", left: 40, right: 40, top: 34, bottom: 34, borderRadius: 26, background: "linear-gradient(135deg,#FBF0D6,#E8CF9C)", border: `5px solid ${OL}`, transform: "rotate(-1.2deg)", overflow: "hidden" }}>
        <div style={{ height: 70, background: "#6A3A1C", color: "#FFE2A6", fontFamily: FA_T, fontWeight: 900, fontSize: 38, lineHeight: "62px", padding: "0 34px" }}>کارتِ شناساییِ مرض</div>
        <svg width={280} height={350} viewBox="0 0 280 350" style={{ position: "absolute", left: 26, top: 96 }}><rect x={4} y={4} width={252} height={330} rx={16} fill="#D9B27A" stroke={OL} strokeWidth={6} /><g transform="translate(130 190) scale(1.25)"><Germ t={t} mood={st > 0.5 ? "grin" : "calm"} look={{ x: 0.6, y: -0.1 }} /></g></svg>
        <div style={{ position: "absolute", right: 34, top: 92, width: 520, fontFamily: FA_UI, fontWeight: 900, color: "#2a1606" }}>
          <div style={{ fontSize: 30, color: "#8a5a2a" }}>اسم:</div>
          <div style={{ position: "relative", height: 170 }}>
            {old.map((o, i) => { const k = ramp(t, S(12) + 0.1 + i * 0.22, S(12) + 0.35 + i * 0.22, OUT); return <span key={o} style={{ position: "absolute", right: (i % 2) * 262, top: 6 + Math.floor(i / 2) * 74, fontSize: 38, whiteSpace: "nowrap", opacity: 1 - 0.45 * k - 0.4 * Math.min(1, st) }}>{o}<span style={{ position: "absolute", right: -4, top: "54%", height: 6, width: `${k * 104}%`, background: "#C42A20", borderRadius: 3 }} /></span>; })}
          </div>
          <div style={{ fontSize: 30, color: "#8a5a2a" }}>ملیت:</div>
          <div style={{ fontFamily: FA_T, fontSize: 54, lineHeight: 1.25, color: "#2a1606", opacity: Math.min(1, nat), whiteSpace: "nowrap" }}>نداره!</div>
        </div>
        {st > 0.01 && <div style={{ position: "absolute", right: 110, top: 128, transform: `rotate(-7deg) scale(${1.6 - 0.6 * Math.min(1, st)})`, opacity: Math.min(1, st * 1.5), fontFamily: FA_T, fontWeight: 900, fontSize: 130, lineHeight: 1.2, color: "#B4231A", border: "9px solid #B4231A", borderRadius: 22, padding: "0 38px 16px", background: "rgba(251,240,214,.93)" }}>کوفت</div>}
      </div>
    </Panel>
  );
};

/* ---------- L13: «کوفت» = a blow ---------- */
const PunchPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(13) - 0.12, T_VASE - 0.08, 0.22, 0.22);
  if (a <= 0.01) return null;
  const hit = T_ZARBE + 0.12, go = ramp(t, hit - 0.28, hit, (x) => x * x), back = ramp(t, hit + 0.2, hit + 0.65, IO), after = t > hit;
  const gx = -140 + 520 * go - 420 * back, slide = ramp(t, hit, hit + 0.4, OUT);
  const no: [string, number][] = [["فرانسوی", T_NFR], ["عثمانی", T_NOS], ["فرنگی", T_NFA]];
  return (
    <Panel a={a}>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {DEFS}
        <ellipse cx={500} cy={260} rx={420} ry={260} fill="url(#v67spot)" />
        <g transform={`translate(${500 + 130 * slide} ${250 - 50 * Math.sin(Math.PI * slide)}) rotate(${22 * slide}) scale(1.6)`}><Germ t={t} mood={after ? "dizzy" : "calm"} look={{ x: -1, y: 0 }} speed={after ? 0.4 : 1} /></g>
        <g transform={`translate(${gx} 200) scale(1.25)`}><Glove arm={420} /></g>
        <Bang x={440} y={190} u={(t - hit) / 0.9} r={170} text="ضربه!" />
        {after && slide > 0.9 && [0, 1, 2].map((i) => { const q = t * 2.6 + i * 2.1; return <Sparkle key={i} x={665 + 88 * Math.cos(q)} y={85 + 22 * Math.sin(q)} r={18} a={0.95} fill="#FFD84A" />; })}
        {no.map(([w, at], i) => { const k = pop(t, at - 0.25, 0.3), x = ramp(t, at, at + 0.25, IO); return k > 0.01 ? <g key={w} transform={`translate(${770 - i * 290} 486) scale(${k})`}><Lab text={w} fs={46} bg="#FFF1CF" fg="#2a1606" /><path d={`M96,-26 L${96 - 192 * x},${-26 + 52 * x}`} stroke="#C42A20" strokeWidth={13} strokeLinecap="round" opacity={x > 0.02 ? 1 : 0} /></g> : null; })}
      </svg>
    </Panel>
  );
};

/* ---------- L14: you «eat» a blow, you «catch» a disease ---------- */
const CatchPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(14) - 0.12, S(15) - 0.02, 0.28, 0.22);
  if (a <= 0.01) return null;
  const hit = T_KHORAN + 0.12, go = ramp(t, T_ZARBE14 - 0.05, hit, (x) => x * x), back = ramp(t, hit + 0.25, hit + 0.6, IO);
  const face = win(t, hit, T_ONI + 0.05, 0.05, 0.25), cat = T_GIRAN + 0.12, thr = ramp(t, T_ONI + 0.02, cat, LIN), got = t > cat, sick = ramp(t, T_MARIZIYE - 0.1, T_MARIZIYE + 0.6, LIN);
  const q = quad({ x: 1080, y: 170 }, { x: 760, y: 10 }, { x: 505, y: 265 }, thr);
  const reach = t > T_ZARBE14 - 0.1 && !got;
  return (
    <>
      <Panel a={a} bg="linear-gradient(180deg,#3A5A48 0%,#6E8A5A 60%,#4A6236 100%)">
        <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
          {DEFS}
          <ellipse cx={400} cy={490} rx={300} ry={34} fill="rgba(0,0,0,.28)" />
          <g transform={`translate(${400 - 46 * face} 340) rotate(${-13 * face}) scale(1.3)`}>
            <Person t={t} outfit="modern" color="#C8553A" pose={{ lean: 0, aL: got ? [40, 118] : reach ? [48, 78] : [-14, -8], aR: got ? [44, 112] : reach ? [70, 92] : [14, 8], lL: [-10, -2], lR: [12, 4] }}
              face={<g><Face t={t} kind="modern" hat="cap" look={1} eyes={face > 0.3 ? "dizzy" : sick > 0.05 ? "shock" : got ? "stars" : reach ? "wide" : "dot"} mouth={face > 0.3 ? "sad" : sick > 0.05 ? "sad" : got ? "grin" : reach ? "smile" : "line"} red={0.3 * sick} /><Spots list={FSP} k={sick} /></g>} />
            <Spots list={BSP} k={sick} />
          </g>
          {t > T_ZARBE14 - 0.1 && t < T_ONI + 0.2 && <g transform={`translate(${1060 - 555 * go + 620 * back} 190) scale(-1.15 1.15)`}><Glove arm={560} /></g>}
          <Bang x={470} y={175} u={(t - hit) / 0.75} r={150} text="خورد!" />
          {thr > 0 && <g transform={`translate(${got ? 520 : q.x} ${got ? 268 : q.y}) rotate(${got ? 0 : -360 * thr}) scale(1.05)`}><Germ t={t} mood={got ? "grin" : "shock"} look={{ x: -0.8, y: -0.5 }} /></g>}
        </svg>
      </Panel>
      <Bubble x={760} y={860} text="کوفت بگیری!" fs={60} tail="r" warn k={pop(t, T_KOOFT14 - 0.05) * win(t, T_KOOFT14 - 0.1, T_ZARBE14, 0.05, 0.2)} />
      <Bubble x={690} y={850} text="گرفتمش!" fs={52} k={pop(t, cat + 0.02) * win(t, cat, T_MARIZIYE + 0.05, 0.05, 0.15)} />
      <Bubble x={690} y={850} text="ای وای…" fs={52} warn k={pop(t, T_MARIZIYE + 0.2) * win(t, T_MARIZIYE + 0.12, S(15) - 0.05, 0.05, 0.2)} />
    </>
  );
};

/* ---------- L15–L16: send it to them ---------- */
const PhonePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, S(15) - 0.12, T_END + 0.25, 0.28, 0.25);
  if (a <= 0.01) return null;
  const m1 = pop(t, T_KOOFT15 - 0.05, 0.35), sent = ramp(t, T_BEF - 0.05, T_BEF + 0.35, OUT), rep = pop(t, T_BEF + 0.42, 0.3), tap = win(t, T_BEF - 0.28, T_BEF + 0.12, 0.1, 0.1), up = 96 * Math.min(1, rep);
  const msg: React.CSSProperties = { position: "absolute", borderRadius: 24, fontFamily: FA_T, fontWeight: 900, whiteSpace: "nowrap" };
  return (
    <div dir="rtl" style={{ position: "absolute", left: 250, top: 560, width: 580, height: 730, borderRadius: 60, background: "#15100C", border: "9px solid #3A2A1A", boxShadow: "0 26px 60px rgba(0,0,0,.7)", overflow: "hidden", opacity: a, transform: `translateY(${(1 - a) * 50}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 104, background: "#241A10", display: "flex", alignItems: "center", gap: 18, padding: "0 28px", zIndex: 2 }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: GOLD, fontFamily: FA_T, fontSize: 48, lineHeight: "60px", textAlign: "center", color: "#1A0F06" }}>؟</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: "#fff" }}>همون که بهت گفت</div>
      </div>
      {m1 > 0.01 && <div style={{ ...msg, left: 26, top: 136 - up, fontSize: 64, lineHeight: 1.3, padding: "4px 34px 16px", background: "#3A2C1E", color: "#FFF6E4", transform: `scale(${m1})`, transformOrigin: "0% 100%" }}>کوفت!</div>}
      {sent > 0.01 && (
        <div style={{ position: "absolute", right: 26, top: 262 + 300 * (1 - sent) - up, width: 300, height: 270, borderRadius: 26, background: "linear-gradient(180deg,#5A3A18,#24140A)", border: "3px solid rgba(242,184,96,.8)", opacity: sent }}>
          <svg width={294} height={264} viewBox="0 0 294 264"><g transform="translate(147 130) scale(1.02)"><Germ t={t} mood="grin" /></g><circle cx={147} cy={132} r={36} fill="rgba(0,0,0,.55)" /><path d="M136,114 L168,132 L136,150 Z" fill="#fff" /></svg>
          <div style={{ position: "absolute", left: 14, bottom: 6, fontFamily: TAG, fontWeight: 600, fontSize: 24, color: rep > 0.1 ? "#5AB0FF" : "#ccc" }}>✓✓</div>
        </div>
      )}
      {rep > 0.01 && <div style={{ ...msg, left: 26, top: 462, fontSize: 38, lineHeight: 1.4, padding: "4px 28px 12px", background: "#3A2C1E", color: "#FFF6E4", transform: `scale(${rep})`, transformOrigin: "0% 100%" }}>منظورم این نبود!</div>}
      <div style={{ position: "absolute", left: 20, right: 20, bottom: 24, height: 80, borderRadius: 40, background: "#2A1F14" }}>
        <div style={{ position: "absolute", left: 8, top: 8, width: 64, height: 64, borderRadius: 32, background: GOLD, transform: `scale(${1 - 0.15 * tap})`, boxShadow: `0 0 ${30 * tap}px rgba(255,200,120,.9)`, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={34} height={34} viewBox="0 0 24 24"><path d="M2,12 L22,3 L15,21 L12,13 Z" fill="#1A0F06" /></svg></div>
      </div>
    </div>
  );
};

/* ---------- L17: follow ---------- */
const EndFollow: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_END) return null;
  const k = ramp(t, T_END, T_END + 0.4, BACK), tap = ramp(t, T_TAP - 0.05, T_TAP + 0.1), done = ramp(t, T_TAP + 0.05, T_TAP + 0.35, BACK), cur = ramp(t, T_AGAR - 0.1, T_TAP - 0.05, IO);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.84 * Math.min(1, k)})` }} />
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", opacity: Math.min(1, k), fontFamily: FA_T, fontWeight: 900, fontSize: 92, lineHeight: 1.25, ...goldText }}>از این فکت‌ها<br />خوشت میاد؟</div>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}><g transform={`translate(540 ${880 + 60 * (1 - Math.min(1, k)) + 12 * Math.abs(Math.sin(t * 5)) * -done}) scale(${1.75 * Math.min(1, k)})`}><Germ t={t} mood="grin" look={{ x: 0, y: done > 0.5 ? -0.3 : 0.9 }} /></g></svg>
      <div dir="rtl" style={{ position: "absolute", left: 130, right: 130, top: 1080, height: 160, borderRadius: 80, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px 0 30px", background: "rgba(30,18,8,.98)", border: "3px solid rgba(242,184,96,.85)", boxShadow: "0 0 40px rgba(255,186,84,.35)", opacity: Math.min(1, k), transform: `scale(${(0.8 + 0.2 * k) * (1 - 0.05 * tap * (1 - done))})` }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 62, color: INK, paddingBottom: 8 }}>اگرلوژی</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 48, padding: "8px 38px 16px", borderRadius: 50, whiteSpace: "nowrap", ...(done > 0.5 ? { background: "transparent", color: GOLD, border: `3px solid ${GOLD}` } : { ...PILL, border: "3px solid transparent" }) }}>{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</div>
      </div>
      <svg width={100} height={124} viewBox="0 0 60 74" style={{ position: "absolute", left: 270 + 240 * (1 - cur), top: 1175 + 130 * (1 - cur) + 10 * tap * (1 - done), opacity: cur > 0 ? Math.min(1, cur * 4) * (1 - ramp(t, T_TAP + 0.6, T_TAP + 0.9)) : 0 }}>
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
export const LOOK = [0, T_KOOFT0 + 0.4, T_MARIZ0 + 0.3, T_AREZU + 0.3, T_DEH + 0.4, T_SYPH + 0.5, T_MELLAT + 0.7, T_KIYE + 0.1, T_1495 + 0.4, T_NAPOL - 0.1, T_GIRE + 0.4, T_POR + 0.3, T_ZAKHM + 0.4, T_KHUNE + 0.3, T_SOGH + 0.5, T_GARDAN + 0.3,
  T_NAPLI + 0.35, S(8) - 0.05, T_SHOMA + 0.4, T_FR + 0.4, T_OSM + 0.4, T_MASIH + 0.6, T_ABELE + 0.5, T_FARANGI + 0.3, T_RABT + 0.4, T_DASHT + 0.4, T_YEKI11 + 0.3, T_HICH + 0.4, T_KOOFT12 + 0.3, T_ZARBE + 0.25, T_NFA + 0.3, T_HAME13 + 0.1, T_MIKHORE + 0.3,
  T_KOOFT14 + 0.3, T_KHORAN + 0.25, T_GIRAN + 0.35, T_MARIZIYE + 0.5, T_KOOFT15 + 0.4, T_BEF + 0.35, T_BEF + 0.85, T_AGAR + 0.2, T_TAP + 0.6].map((x) => +x.toFixed(2));
