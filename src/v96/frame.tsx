import React from "react";
import BD from "./borders.json";
import VO from "./vo.json";
import {
  An, Arc, BG, BRICK, Chip, Dot, Easing, FA, FAN, FA_T, FA_UI, GOLD, INK, IO, LIN, LL, Leader, MAP_H, MAP_W, Medal, OUT, PILL, Pic, Pt, SH, SW, TAG, WarArrow, WHIP,
  cl, norm, pl, proj, ramp, rnd, win, wob,
} from "./base";
import { Arch, Defs, Floor, Gold, Piece, PieceP, Throne, Warning } from "./pieces";

// v96 · «حرمسرای مردونه» · Agarlogy short in the look of v56/v59 (satellite map, brown/gold card, real portraits, literal comic motion).
// New here: the harem men are gold chess pawns with a moustache, sharp close-up tiles, territories, fly-over camera. Whole picture = function of t.
type Wt = { w: string; s: number; e: number };
export const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
export const TOTAL = VO.total + 0.6, FPS = 30;
const S = (n: number) => LINES[n].s;
const Wd = (n: number, w: string, nth = 0) => {
  const q = norm(w);
  for (const exact of [true, false]) { let c = 0; for (const x of LINES[n].words) { const v = norm(x.w); if (exact ? v === q : v.includes(q)) { if (c === nth) return x.s; c++; } } }
  throw new Error(`v96 Wd: "${w}" not in line ${n}`);
};
const SOFT = Easing.out(Easing.back(1.25)), DROP = Easing.in(Easing.quad), CUB = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** an object let go at time a: falls h, bounces twice, stays */
const fallTo = (t: number, a: number, h: number, g = 2600) => { let u = t - a; if (u <= 0) return 0; const t0 = Math.sqrt((2 * h) / g); if (u < t0) return 0.5 * g * u * u; u -= t0; let v = g * t0 * 0.34; for (let i = 0; i < 2; i++) { const d = (2 * v) / g; if (u < d) return h - (v * u - 0.5 * g * u * u); u -= d; v *= 0.34; } return h; };

/* ---------- word times ---------- */
const T = {
  yezan: Wd(0, "فقط"), fekr: S(1), mal: Wd(1, "مال"), bude: Wd(1, "بوده"), negah: Wd(2, "نگاه"), pashm: Wd(2, "پشمات"), berize: Wd(2, "بریزه"), banu: Wd(2, "بانوان"),
  q1: S(3), gele: S(4), hame: Wd(5, "همه"), shohar: Wd(5, "فقط"), ensaf: Wd(5, "انصافه"), rast: Wd(6, "راست"), si: Wd(6, "سی"), khosh: Wd(6, "خوش‌قیافه"), send: Wd(6, "فرستاد"), khune: Wd(6, "خونه‌ش"),
  vali: S(7), tul: Wd(7, "طول"), dad: S(8), tote: Wd(8, "توطئه"), kosh: Wd(8, "کشتن"), amu: Wd(8, "عموش"), takht: Wd(8, "تخت"), hokm: Wd(9, "حکم"), marg: Wd(9, "مرگ"),
  q2: S(10), malake: Wd(10, "ملکه"), padesh: Wd(10, "پادشاهم"), lebas: S(11), mard: Wd(11, "مردونه"), port: Wd(11, "پرتغالیا"), jang: Wd(11, "می‌جنگید"),
  migan: S(12), zanune: Wd(12, "لباس"), tan: Wd(12, "تنشون"), naghsh: Wd(12, "نقش"), bazi: Wd(12, "بازی"), akhar: S(13), solh: Wd(13, "صلح"), hasht: Wd(14, "هشتاد"), mund: Wd(14, "موند"),
  q3: S(15), jangju: Wd(15, "جنگجوی"), shahr: Wd(16, "هر"), yemard: Wd(16, "مرد"), sobh: Wd(17, "صبح"), sar: Wd(17, "سرشو"),
  q4: S(18) + 0.3, khanum: S(19), emp: Wd(19, "امپراتور"), keshid: Wd(19, "کشید"), neshast: Wd(19, "نشست"), badesh: S(20), davaz: Wd(20, "دوازده"), vali2: S(21), kenar: Wd(21, "کنار"), pul: Wd(21, "پول"), zamin: Wd(21, "زمین"), raiat: Wd(21, "رعیت"),
  sichar: S(22), sekte: Wd(22, "سکته"), pas: S(23), zan: Wd(23, "زنونه"), mar: Wd(23, "مردونه"), nadasht: Wd(23, "نداشت"), harki: S(24), taj: Wd(24, "تاج"), ghanun: Wd(24, "قانونشو"), minev: Wd(24, "می‌نوشت"),
  tarikh: S(25), ghesse: Wd(25, "قصه‌ی"), agar: S(26), donbal: Wd(26, "دنبال"),
};
const T_MAP0 = T.banu - 0.1; // the four question frames on the world map

/* ---------- places ---------- */
const C: Record<string, LL> = {
  china: [118.8, 32.06], angola: [16.3, -9.5], nigeria: [7.7, 11.07], russia: [30.32, 59.94], luanda: [13.23, -8.83],
  daura: [8.32, 13.03], katsina: [7.6, 12.99], kano: [8.52, 12.0], bauchi: [9.84, 10.31], wukari: [9.78, 7.87], bida: [6.01, 9.08],
};
const mp = (c: string) => pl(C[c]);
const CITIES: [string, string, An][] = [["katsina", "کاتسینا", "u"], ["kano", "کانو", "r"], ["bauchi", "باوچی", "r"], ["wukari", "ووکاری", "r"], ["bida", "بیدا", "l"]];
const cityAt = (i: number) => T.shahr + 0.12 + i * 0.36, headAt = (i: number) => T.sar - 0.06 + i * 0.05;

/* ---------- camera ---------- */
type MCam = { x: number; y: number; s: number };
type Key = MCam & { t: number; e: (u: number) => number; fly?: number };
const YS = 955, SFLOOR = SW / MAP_W, TOP_SLACK = 330;
const key = (ll: LL, t: number, s: number, e: (u: number) => number = IO, fly = 0, ys = YS): Key => { const p = pl(ll); return { t, x: p.x, y: p.y - (ys - SH / 2) / s, s, e, fly }; };
const hold = (k: Key, t: number, z = 1.05): Key => ({ ...k, t, s: k.s * z, e: LIN, fly: 0 });
const KEYS: Key[] = (() => {
  const k: Key[] = [], add = (...q: Key[]) => k.push(...q);
  const seg = (ll: LL, a: number, b: number, s: number, z = 1.06, fly = 0.62) => { const h = key(ll, a + 0.62, s, CUB, fly); add(h, hold(h, b, z)); };
  const w0 = key([57, 25], 0, SFLOOR, LIN); add(w0, hold(w0, T.q1 - 0.32, 1.05));
  seg([118.2, 31.6], T.q1, T.q2 - 0.36, 1.15, 1.08, 0);
  seg([13.4, -9.4], T.q2, T.q3 - 0.36, 1.5, 1.07);
  seg([8.1, 10.2], T.q3, T.q4 - 0.36, 1.72, 1.05, 0.3);
  seg([37, 58.6], T.q4, T.pas - 0.3, 0.86, 1.1);
  const e0 = key([57, 25], T.pas + 0.6, SFLOOR, CUB); add(e0, hold(e0, TOTAL, 1.05));
  return k;
})();
const keyCam = (t: number): MCam => {
  let i = 0; while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  if (t <= a.t || a === b) return a;
  const r = cl((t - a.t) / (b.t - a.t)), u = b.e(r);
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), s: Math.exp(lerp(Math.log(a.s), Math.log(b.s), u)) * (1 - (b.fly ?? 0) * Math.sin(Math.PI * u)) };
};
const view = (t: number) => {
  const k = keyCam(t), s = Math.max(k.s, SFLOOR), h = Math.min(SH, MAP_H * s), top = (SH - h) / 2, hw = SW / 2 / s, hh = h / 2 / s, slack = h >= SH ? TOP_SLACK / s : 0;
  return { cam: { s, x: cl(k.x, hw, MAP_W - hw), y: cl(k.y, Math.min(hh - slack, MAP_H - hh), MAP_H - hh) }, h, top };
};
const TILES = [
  { n: "china", LON0: 103, SPAN: 32, LATMAX: 45, LATMIN: 18, a: T.q1 - 0.4, b: T.q2 + 0.5 }, { n: "angola", LON0: 0, SPAN: 32, LATMAX: 6, LATMIN: -24, a: T.q2 - 0.4, b: T.q3 + 0.5 },
  { n: "nigeria", LON0: -5, SPAN: 27, LATMAX: 22, LATMIN: 0, a: T.q3 - 0.4, b: T.q4 + 0.5 }, { n: "russia", LON0: 12, SPAN: 48, LATMAX: 75, LATMIN: 44, a: T.q4 - 0.4, b: T.pas + 0.6 },
].map((q) => { const p = proj(q.LON0, q.LATMAX), r = proj(q.LON0 + q.SPAN, q.LATMIN); return { ...q, x: p.x, y: p.y, w: r.x - p.x, h: r.y - p.y }; });
const FEATHER = "linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent), linear-gradient(180deg,transparent,#000 7%,#000 93%,transparent)";

/* ---------- the four women ---------- */
type RowD = { label: string; at: number; val: (t: number) => React.ReactNode };
type Q = { a: number; b: number; pill: string; name: string; fs: number; sub: string; img: string; pos: string; c: string; nameAt: number; rows: RowD[]; dead?: number };
const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
const num = (t: number, at: number, to: number, dur = 0.7) => FAN(to * ramp(t, at, at + dur, Easing.out(Easing.cubic)));
const QS: Q[] = [
  { a: T.q1, b: T.q2, pill: "اول", name: "شان‌یین", fs: 118, sub: "شاهدخت چین · قرن پنجم", img: "shanyin", pos: "50% 20%", c: "china", nameAt: Wd(3, "شان‌یین"), dead: T.marg + 0.15, rows: [
    { label: "شوهر:", at: T.shohar + 0.2, val: () => <><G>{FA(1)}</G> نفر</> }, { label: "حرمسرا:", at: T.si, val: (t) => <><G>{num(t, T.si, 30, 1)}</G> مرد</> } ] },
  { a: T.q2, b: T.q3, pill: "دوم", name: "نزینگا", fs: 122, sub: "", img: "nzinga", pos: "50% 20%", c: "angola", nameAt: Wd(10, "نزینگا"), rows: [
    { label: "لباس:", at: T.mard, val: () => <G>مردونه</G> }, { label: "روی تخت تا:", at: T.hasht, val: (t) => <><G>{num(t, T.hasht, 80, 0.8)}</G> سالگی</> } ] },
  { a: T.q3, b: T.q4, pill: "سوم", name: "امینا", fs: 128, sub: "ملکه‌ی جنگجوی نیجریه", img: "amina", pos: "50% 20%", c: "nigeria", nameAt: Wd(15, "امینا"), rows: [
    { label: "از هر شهر:", at: T.yemard, val: () => <><G>{FA(1)}</G> مرد</> }, { label: "اعتبار:", at: T.sobh, val: () => <G>تا صبح!</G> } ] },
  { a: T.q4, b: T.pas + 0.3, pill: "چهارم", name: "کاترین کبیر", fs: 98, sub: "ملکه‌ی روسیه", img: "catherine", pos: "50% 20%", c: "russia", nameAt: Wd(18, "کاترین"), rows: [
    { label: "معشوق معروف:", at: T.davaz, val: (t) => <>حدود <G>{num(t, T.davaz, 12, 0.6)}</G></> }, { label: "حکومت:", at: T.sichar, val: (t) => <><G>{num(t, T.sichar, 34, 0.8)}</G> سال</> } ] },
];

/* ---------- panels ---------- */
const PX = 40, PY = 660, PW = 1000, PH = 600;
const P = {
  scale: [T.gele - 0.12, T.rast - 0.3], send: [T.rast - 0.3, T.dad - 0.12], throne: [T.dad - 0.12, T.q2 - 0.32], dress: [T.migan - 0.15, T.akhar - 0.15],
  peter: [T.khanum - 0.15, T.badesh + 0.42], men: [T.badesh + 0.4, T.sichar - 0.1],
} as Record<string, [number, number]>;
const pk = (t: number, n: string) => win(t, P[n][0], P[n][1], 0.32, 0.26);
const panelA = (t: number) => Math.max(...Object.keys(P).map((n) => pk(t, n)));
const Panel: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => a <= 0.01 ? null : (
  <div dir="rtl" style={{
    position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: 30, overflow: "hidden", opacity: a, transform: `translateY(${(1 - a) * 34}px) scale(${0.97 + 0.03 * a})`,
    background: "radial-gradient(ellipse at 50% 8%, #4a2f16 0%, #2a190b 42%, #120a05 100%)", border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 24px 60px rgba(0,0,0,.65), 0 0 44px rgba(255,186,84,.12)",
  }}>{children}</div>
);
const Art: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={PW} height={PH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;
const Tag: React.FC<{ x: number; y: number; k: number; children: React.ReactNode; fs?: number; tone?: "gold" | "dark" | "brick"; rot?: number }> = ({ x, y, k, children, fs = 40, tone = "dark", rot = 0 }) => k <= 0.01 ? null : (
  <div dir="rtl" style={{
    position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.75 + 0.25 * k})`, opacity: cl(k * 1.4), whiteSpace: "nowrap", fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.25,
    padding: `${fs * 0.04}px ${fs * 0.5}px ${fs * 0.2}px`, borderRadius: fs * 0.36, boxShadow: "0 10px 22px rgba(0,0,0,.5)",
    ...(tone === "gold" ? PILL : tone === "brick" ? { background: "linear-gradient(180deg,#D8704A,#8f3a20)", color: "#FFF1E4" } : { background: "rgba(16,9,4,.9)", color: INK, border: "1.5px solid rgba(242,184,96,.6)" }),
  }}>{children}</div>
);
/** a seal pressed on: comes from big, lands, stays */
const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; fs?: number; rot?: number; col?: string }> = ({ x, y, t, at, text, fs = 62, rot = -8, col = "#C8472B" }) => {
  const k = ramp(t, at - 0.14, at, DROP); if (k <= 0) return null;
  return <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.1 - 1.1 * k})`, opacity: k, whiteSpace: "nowrap", fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.2, color: col, border: `${fs * 0.09}px solid ${col}`, borderRadius: fs * 0.28, padding: `0 ${fs * 0.42}px ${fs * 0.18}px`, background: "rgba(255,236,206,.94)", boxShadow: "0 10px 26px rgba(0,0,0,.5)" }}>{text}</div>;
};

/* ---------- hook stage ---------- */
const RING: { x: number; y: number; s: number; ox: number; oy: number; i: number }[] = (() => {
  const o: { x: number; y: number; s: number; ox: number; oy: number; i: number }[] = [];
  ([[11, 262, 92, 0.12], [19, 452, 176, 0]] as const).forEach(([n, a, b, ph]) => { for (let j = 0; j < n; j++) { const an = Math.PI * 2 * ((j + 0.5) / n + ph) + Math.PI / 2, x = 540 + Math.cos(an) * a, y = 972 + Math.sin(an) * b; o.push({ x, y, s: 0.72 + (y - 796) / 760, ox: Math.cos(an) * 560, oy: Math.sin(an) * 210, i: 0 }); } });
  const ord = o.map((_, i) => i).sort((a, b) => rnd(a * 3 + 1) - rnd(b * 3 + 1)); ord.forEach((q, i) => { o[q].i = i; });
  return o.sort((a, b) => a.y - b.y);
})();
const arrive = (i: number) => -1.15 + i * 0.062;
const HookStage: React.FC<{ t: number }> = ({ t }) => {
  const a = 1 - ramp(t, T_MAP0 - 0.15, T_MAP0 + 0.35, IO); if (a <= 0.01) return null;
  const zoom = 1 + 0.045 * ramp(t, 0, T_MAP0, LIN), lit = ramp(t, T.yezan - 0.1, T.yezan + 0.5);
  const qd = false;
  const queen = <Piece key="q" x={540} y={990} s={1.72} tall mat="ivory" crown={1} glint={lit * (0.6 + 0.4 * Math.sin(t * 3))} />;
  const pc = RING.map((r, n) => {
    const k = ramp(t, arrive(r.i), arrive(r.i) + 0.6, OUT), f0 = T.pashm + 0.1 + rnd(n + 7) * 0.4, h = 92 - 8 * rnd(n), y = fallTo(t, f0, h, 1500), u = y / h, side = rnd(n * 5) - 0.5;
    return <Piece key={n} x={r.x + (1 - k) * r.ox} y={r.y + (1 - k) * r.oy - Math.abs(Math.sin(k * Math.PI * 3)) * 7 * (1 - k)} s={r.s} op={cl(k * 2.2)} mus={1} fall={{ x: side * 46 * u, y, r: side * 190 * u }} />;
  });
  const cut = RING.findIndex((r) => r.y > 985);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(14,8,5,.92) 0%, rgba(14,8,5,.76) 34%, rgba(14,8,5,.93) 60%, #0E0805 100%)" }} />
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
        <Floor id="fh" cx={540} y0={735} y1={1920} w0={62} w1={330} rows={12} cols={16} />
        <defs><radialGradient id="spotH"><stop offset="0" stopColor="#FFE2A6" stopOpacity=".62" /><stop offset="1" stopColor="#FFE2A6" stopOpacity="0" /></radialGradient>
          <linearGradient id="beamH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9BC" stopOpacity="0" /><stop offset="1" stopColor="#FFE9BC" stopOpacity=".3" /></linearGradient></defs>
        <g opacity={0.35 + 0.65 * lit}><ellipse cx={540} cy={990} rx={250} ry={78} fill="url(#spotH)" /><path d="M500,560 L580,560 L700,990 L380,990Z" fill="url(#beamH)" opacity={0.8 * lit} /></g>
        {pc.slice(0, cut)}{queen}{pc.slice(cut)}{qd}
      </svg>
    </div>
  );
};
const DoorSign: React.FC<{ k: number; children: React.ReactNode; top?: number; w?: number; h?: number; sway?: number; left?: number }> = ({ k, children, top = 236, w = 660, h = 250, sway = 0, left = 540 - 330 }) => k <= 0.005 ? null : (
  <div style={{ position: "absolute", left, top: top - (1 - k) * 420, width: w, height: h, transform: `rotate(${sway}deg)`, transformOrigin: `50% ${-top}px` }}>
    {[0.16, 0.84].map((x) => <div key={x} style={{ position: "absolute", left: w * x - 4, top: -560, width: 8, height: 575, background: "repeating-linear-gradient(180deg,#F2B860 0 12px,#6b3d10 12px 17px)", borderRadius: 4, opacity: 0.85 }} />)}
    <div dir="rtl" style={{ position: "absolute", inset: 0, borderRadius: 24, border: "4px solid #D9A050", background: "linear-gradient(180deg,#3b2411,#1c1007)", boxShadow: "inset 0 0 0 7px #1c1007, inset 0 0 0 9px rgba(242,184,96,.45), 0 22px 40px rgba(0,0,0,.6)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </div>
);
const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  const a = 1 - ramp(t, T.fekr - 0.12, T.fekr + 0.12, IO), n = Math.min(30, RING.filter((r) => t > arrive(r.i) + 0.12).length), k2 = ramp(t, T.yezan - 0.05, T.yezan + 0.3);
  const s = ramp(t, T.fekr + 0.1, T.fekr + 0.6, SOFT) * (1 - ramp(t, S(2) - 0.05, S(2) + 0.25, DROP)), st = ramp(t, T.bude - 0.12, T.bude + 0.16, IO);
  const w = ramp(t, S(2) + 0.2, S(2) + 0.6, SOFT) * (1 - ramp(t, T_MAP0 - 0.1, T_MAP0 + 0.2, IO)), v = win(t, T_MAP0 + 0.05, T.q1 - 0.2, 0.35, 0.25);
  return (
    <>
      {a > 0.01 && <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center", opacity: a }}>
        <div style={{ display: "inline-block" }}><Gold fs={172}>{FA(n)} تا مرد</Gold></div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 84, lineHeight: 1.3, marginTop: 4, color: "#fff", opacity: k2, transform: `translateY(${(1 - k2) * 18}px)`, textShadow: "0 4px 16px rgba(0,0,0,.8)" }}>فقط برای <span style={{ color: GOLD }}>یه زن!</span></div>
      </div>}
      <DoorSign k={s} sway={1.6 * Math.sin((t - T.fekr) * 4.2) * Math.exp(-(t - T.fekr) * 1.1)}>
        <Gold fs={112}>حرمسرا</Gold>
        <div style={{ position: "relative", fontFamily: FA_UI, fontWeight: 900, fontSize: 54, lineHeight: 1.3, color: INK, opacity: 1 - 0.4 * st }}>مخصوص شاه‌ها
          <div style={{ position: "absolute", right: -14, top: "56%", height: 11, borderRadius: 6, width: `calc(${100 * st}% + ${28 * st}px)`, background: BRICK, transform: "rotate(-3deg)" }} /></div>
      </DoorSign>
      <Stamp x={820} y={505} t={s > 0.9 ? t : 0} at={T.bude + 0.2} text="کی گفته؟" fs={52} rot={-7} />
      {w > 0.01 && <Warning k={w} t={t} />}
      {v > 0.01 && <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: v }}><div style={{ display: "inline-block" }}><Gold fs={118}>بانوان بزرگوار</Gold></div></div>}
    </>
  );
};
const PINS: { c: string; name: string; x: number; y: number }[] = [{ c: "russia", name: "روسیه", x: 500, y: 690 }, { c: "china", name: "چین", x: 880, y: 740 }, { c: "nigeria", name: "نیجریه", x: 130, y: 860 }, { c: "angola", name: "آنگولا", x: 470, y: 1120 }];

/* ---------- Q1 · Shan-yin ---------- */
const PILE: { x: number; y: number; s: number }[] = [6, 5, 4, 3, 2].flatMap((n, r) => Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * 36, y: -r * 31, s: 0.47 }))); // 20 queens on the emperor's pan
const ScalePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = pk(t, "scale"); if (a <= 0.01) return null;
  const load = ramp(t, T.hame - 0.1, T.hame + 0.75, LIN), man = ramp(t, T.shohar + 0.42, T.shohar + 0.62, DROP), q = ramp(t, T.ensaf - 0.05, T.ensaf + 0.3, SOFT);
  const tilt = -15 * ramp(t, T.hame, T.hame + 0.85, CUB) + 1.3 * Math.sin((t - T.shohar - 0.6) * 9) * man * Math.exp(-Math.max(0, t - T.shohar - 0.6) * 4);
  const cx = 500, cy = 168, L = 232, r = (tilt * Math.PI) / 180, pan = (d: number) => ({ x: cx + d * L * Math.cos(r), y: cy + d * L * Math.sin(r) }), A = pan(-1), B = pan(1), drop = 218;
  const Pan: React.FC<{ p: Pt; children: React.ReactNode }> = ({ p, children }) => <g><path d={`M${p.x},${p.y} L${p.x - 116},${p.y + drop} M${p.x},${p.y} L${p.x + 116},${p.y + drop}`} stroke="#E8B768" strokeWidth={2.6} />{children}<path d={`M${p.x - 128},${p.y + drop} L${p.x + 128},${p.y + drop} Q${p.x + 96},${p.y + drop + 38} ${p.x},${p.y + drop + 38} Q${p.x - 96},${p.y + drop + 38} ${p.x - 128},${p.y + drop}Z`} fill="url(#c-gold)" stroke="#4a2809" strokeWidth={1.4} /></g>;
  return (
    <Panel a={a}>
      <Art>
        <Floor id="fs" cx={500} y0={430} y1={620} w0={70} w1={150} rows={4} cols={16} a={0.8} />
        <ellipse cx={500} cy={566} rx={170} ry={22} fill="url(#sh96)" />
        <path d="M488,170 L484,520 L516,520 L512,170Z" fill="url(#c-gold)" stroke="#4a2809" /><path d="M400,560 Q402,520 470,516 L530,516 Q598,520 600,560Z" fill="url(#c-gold)" stroke="#4a2809" />
        <Pan p={A}>{PILE.map((w, i) => { const k = ramp(t, T.hame - 0.12 + (i / PILE.length) * 0.72, T.hame + 0.08 + (i / PILE.length) * 0.72, DROP); return <Piece key={i} x={A.x + w.x} y={A.y + drop + 2 + w.y - (1 - k) * 300} s={w.s} tall mat="ivory" op={cl(k * 3)} />; })}</Pan>
        <Pan p={B}><Piece x={B.x} y={B.y + drop + 2 - (1 - man) * 260} s={1.02} mus={1} op={cl(man * 3)} /></Pan>
        <g transform={`rotate(${tilt} ${cx} ${cy})`}><path d={`M${cx - L - 14},${cy - 6} Q${cx},${cy - 30} ${cx + L + 14},${cy - 6} L${cx + L + 14},${cy + 6} Q${cx},${cy + 4} ${cx - L - 14},${cy + 6}Z`} fill="url(#c-gold)" stroke="#4a2809" strokeWidth={1.4} /></g>
        <circle cx={cx} cy={cy - 8} r={19} fill="url(#h-gold)" stroke="#4a2809" />
      </Art>
      <Arch src="v96/footage/ziye.jpg" x={96} y={112} w={118} k={ramp(t, P.scale[0] + 0.05, P.scale[0] + 0.5, SOFT)} crown={1} />
      <Arch src="v96/footage/shanyin.jpg" x={904} y={112} w={118} k={ramp(t, P.scale[0] + 0.12, P.scale[0] + 0.55, SOFT)} />
      <Tag x={96} y={222} k={ramp(t, P.scale[0] + 0.3, P.scale[0] + 0.6)} fs={31}>داداش</Tag><Tag x={904} y={222} k={ramp(t, P.scale[0] + 0.35, P.scale[0] + 0.65)} fs={31}>شان‌یین</Tag>
      <Tag x={A.x} y={A.y + drop + 74} k={ramp(t, T.hame + 0.1, T.hame + 0.4)} tone="gold" fs={42}>{FAN(Math.round((10000 * load) / 100) * 100)} زن</Tag>
      <Tag x={B.x} y={B.y + drop + 74} k={man} tone="gold" fs={42}>{FA(1)} شوهر</Tag>
      <Tag x={500} y={556} k={q} tone="brick" fs={46}>انصاف؟</Tag>
    </Panel>
  );
};
const SLOT = Array.from({ length: 30 }, (_, i) => { const r = Math.floor(i / 10), c = i % 10; return { x: 268 + c * 52 - r * 14, y: 392 + r * 58, s: 0.66 + r * 0.09, i }; });
const SendPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = pk(t, "send"); if (a <= 0.01) return null;
  const go = (i: number) => T.si - 0.15 + i * 0.028, n = SLOT.filter((s) => t > go(s.i) + 0.3).length, off = ramp(t, T.vali + 0.1, T.tul + 0.5, IO), dim = ramp(t, T.vali, T.vali + 0.7);
  const Step: React.FC<{ x: number; at: number; text: string }> = ({ x, at, text }) => { const k = ramp(t, at, at + 0.25, SOFT); return (
    <div dir="rtl" style={{ position: "absolute", left: x - 130, top: 104, width: 260, textAlign: "center" }}>
      <div style={{ width: 46, height: 46, margin: "0 auto", borderRadius: 23, border: "3px solid #F2B860", background: k > 0.1 ? GOLD : "#1c1007", color: "#1A0F06", fontFamily: FA_UI, fontWeight: 900, fontSize: 32, lineHeight: "40px", transform: `scale(${0.8 + 0.2 * k})` }}>{k > 0.1 ? "✓" : ""}</div>
      <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 33, color: k > 0.1 ? INK : "rgba(251,235,203,.45)" }}>{text}</div></div>); };
  const bar = ramp(t, T.rast, T.khune + 0.15, LIN);
  return (
    <Panel a={a}>
      <div style={{ position: "absolute", right: 34, top: 14 }}><Gold fs={52}>سفارش شاهدخت</Gold></div>
      <div style={{ position: "absolute", left: 34, top: 22, fontFamily: FA_UI, fontWeight: 900, fontSize: 36, color: INK }}><G>{FA(n)}</G> از {FA(30)} مرد</div>
      <div style={{ position: "absolute", left: 160, width: 680, top: 124, height: 6, borderRadius: 3, background: "rgba(242,184,96,.22)" }}><div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${bar * 100}%`, background: GOLD, borderRadius: 3 }} /></div>
      <Step x={840} at={T.rast} text="تأیید شد" /><Step x={500} at={T.send - 0.1} text="ارسال شد" /><Step x={160} at={T.khune + 0.1} text="تحویل شد" />
      <Art>
        <Floor id="fd" cx={500} y0={270} y1={620} w0={64} w1={150} rows={6} cols={17} />
        {/* palace gate on the right, her house on the left */}
        <g><path d="M850,410 L850,300 L990,300 L990,410Z" fill="url(#vel)" stroke="#4a2809" /><path d="M826,302 Q860,292 872,262 L968,262 Q980,292 1014,302Z M852,262 Q874,254 882,232 L958,232 Q966,254 988,262Z" fill="url(#c-gold)" stroke="#4a2809" strokeWidth={1.4} /><path d="M888,410 L888,344 Q920,318 952,344 L952,410Z" fill="#120a05" stroke="#F2B860" strokeWidth={3} /></g>
        <g><path d="M22,424 L22,326 L176,326 L176,424Z" fill="#3b2411" stroke="#C98A3F" strokeWidth={2} /><path d="M-6,330 Q34,318 52,282 L146,282 Q164,318 204,330Z" fill="url(#c-gold)" stroke="#4a2809" strokeWidth={1.4} /><path d="M74,424 L74,352 L124,352 L124,424Z" fill={dim > 0.5 ? "#1a0f07" : "#FFD98A"} stroke="#F2B860" strokeWidth={3} />{[36, 140].map((x) => <rect key={x} x={x} y={352} width={24} height={28} fill={dim > 0.5 ? "#1a0f07" : "#FFE2A6"} stroke="#F2B860" strokeWidth={2} />)}</g>
        {SLOT.map((s) => { const k = ramp(t, go(s.i), go(s.i) + 0.75, CUB), walk = Math.abs(Math.sin(k * Math.PI * 5)) * 9 * (k < 1 ? 1 : 0); return <Piece key={s.i} x={lerp(920, s.x, k)} y={lerp(420, s.y, k) - walk} s={s.s} mus={1} op={cl(k * 8)} glint={win(t, T.khosh + (s.i % 7) * 0.09, T.khosh + 0.5 + (s.i % 7) * 0.09, 0.15, 0.2)} />; })}
      </Art>
      <Tag x={500} y={300} k={win(t, T.khosh - 0.05, T.vali + 0.1, 0.25, 0.25)} fs={44} tone="gold">خوش‌قیافه ★★★★★</Tag>
      <div style={{ position: "absolute", inset: 0, background: `rgba(8,5,12,${0.62 * dim})` }} />
      {dim > 0.02 && <div dir="rtl" style={{ position: "absolute", left: 130, right: 130, top: 300, opacity: dim }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FA_T, fontWeight: 900, fontSize: 48, color: INK, marginBottom: 10 }}><span>خوشی</span><span style={{ color: off > 0.7 ? "#F08A66" : GOLD }}>{FA(Math.round(100 - 97 * off))}٪</span></div>
        <div style={{ height: 70, borderRadius: 18, border: "4px solid #F2B860", padding: 7, background: "#120a05", boxShadow: "0 12px 30px rgba(0,0,0,.6)" }}><div style={{ height: "100%", width: `${100 - 97 * off}%`, borderRadius: 8, background: off > 0.7 ? "linear-gradient(180deg,#F08A66,#A8432A)" : "linear-gradient(180deg,#FFE2A6,#C98A3F)" }} /></div>
      </div>}
    </Panel>
  );
};
const ThronePanel: React.FC<{ t: number }> = ({ t }) => {
  const a = pk(t, "throne"); if (a <= 0.01) return null;
  const near = ramp(t, T.tote - 0.25, T.kosh, IO), fall = ramp(t, T.kosh + 0.05, T.kosh + 0.55, DROP), am = ramp(t, T.amu - 0.1, T.takht, CUB), away = ramp(t, T.kosh + 0.5, T.amu + 0.5, IO), fly = ramp(t, T.kosh + 0.1, T.takht + 0.12, CUB);
  const dark = near * (1 - away), sc = ramp(t, T.hokm - 0.25, T.hokm + 0.2, OUT), ty = 402;
  const kx = 500 + 190 * fall, ky = ty + 120 * fall, kr = 96 * fall, crx = lerp(500, 500, fly), cry = lerp(ty - 252, ty - 252, fly) - 88 * Math.sin(Math.PI * cl(fly));
  return (
    <Panel a={a}>
      <Art>
        <Floor id="ft" cx={500} y0={380} y1={620} w0={70} w1={160} rows={5} cols={16} />
        <path d="M0,0 L190,0 Q150,170 60,250 Q30,330 34,470 L0,470Z M1000,0 L810,0 Q850,170 940,250 Q970,330 966,470 L1000,470Z" fill="url(#drape)" opacity={0.85} />
        <Throne x={500} y={520} s={0.98} />
        {fall < 1 && <g opacity={1 - ramp(t, T.kosh + 0.5, T.kosh + 0.8)}><Piece x={kx} y={ky} s={1.28} tall mus={1} rot={kr} /></g>}
        {am > 0 && <Piece x={lerp(-60, 500, am)} y={lerp(560, ty, am)} s={1.32} tall mat="dark" mus={1} />}
        <use href="#crn" transform={`translate(${crx} ${cry}) scale(1.16) rotate(${22 * Math.sin(Math.PI * fly)})`} />
        {[[-1, 0], [1, 0.1], [1, 0.2]].map(([d, dl], i) => { const n2 = ramp(t, T.tote - 0.3 + dl, T.kosh + dl * 0.4, IO); return <Piece key={i} x={500 + d * lerp(620, i === 2 ? 268 : 176, n2) + d * 560 * away} y={[540, 548, 508][i]} s={[1.12, 1.16, 0.98][i]} mat="brick" op={cl(n2 * 4) * (1 - away)} />; })}
      </Art>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 26%, rgba(6,3,2,${0.75 * dark}) 78%)` }} />
      <Arch src="v96/footage/ziye.jpg" x={892} y={122} w={122} k={ramp(t, P.throne[0] + 0.05, P.throne[0] + 0.45, SOFT)} gray={ramp(t, T.kosh, T.kosh + 0.4)} dim={ramp(t, T.kosh, T.kosh + 0.4)} />
      <Tag x={892} y={236} k={ramp(t, P.throne[0] + 0.2, P.throne[0] + 0.5)} fs={32}>داداش</Tag>
      <Tag x={500} y={556} k={ramp(t, T.takht - 0.1, T.takht + 0.2, SOFT) * (1 - sc)} tone="gold" fs={46}>عموجان</Tag>
      {sc > 0.01 && <div dir="rtl" style={{ position: "absolute", left: 250, top: 262, width: 500, height: 300 * sc + 24, overflow: "hidden", borderRadius: 14, background: "linear-gradient(180deg,#8a5a26 0,#F3DDB0 18px,#F7E8C8 50%,#E9CF9C calc(100% - 18px),#8a5a26 100%)", boxShadow: "0 20px 44px rgba(0,0,0,.65)", textAlign: "center" }}>
        <div style={{ marginTop: 34, fontFamily: FA_UI, fontWeight: 900, fontSize: 38, color: "#5a3a18" }}>به فرمان عموجان</div><div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 84, lineHeight: 1.35, color: "#2a1507" }}>شان‌یین</div></div>}
      <Stamp x={500} y={518} t={t} at={T.marg + 0.1} text="حکم مرگ" fs={64} rot={-6} />
    </Panel>
  );
};

/* ---------- Q2 · Nzinga ---------- */
const DressPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = pk(t, "dress"); if (a <= 0.01) return null;
  const show = ramp(t, T.naghsh - 0.15, T.naghsh + 0.45, CUB), N = 7, sign = ramp(t, T.naghsh + 0.1, T.naghsh + 0.45, SOFT);
  return (
    <Panel a={a}>
      <Art>
        <Floor id="fg" cx={500} y0={330} y1={620} w0={70} w1={160} rows={6} cols={16} />
        <defs><linearGradient id="lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9BC" stopOpacity=".42" /><stop offset="1" stopColor="#FFE9BC" stopOpacity="0" /></linearGradient></defs>
        <g opacity={show}>{[250, 500, 750].map((x) => <path key={x} d={`M${x - 14},0 L${x + 14},0 L${x + 150},520 L${x - 150},520Z`} fill="url(#lb)" />)}</g>
        <g opacity={1 - show}><rect x={70} y={150} width={860} height={9} rx={4} fill="url(#g96)" />{[70, 930].map((x) => <circle key={x} cx={x} cy={154} r={11} fill="url(#h-gold)" />)}</g>
        {Array.from({ length: N }, (_, i) => {
          const g = ramp(t, T.zanune + 0.02 + i * 0.09, T.zanune + 0.6 + i * 0.09, CUB), x = 122 + i * 126, s = 1.42, bow = show * Math.sin((t - T.naghsh) * 5 - i * 0.75), y = 520 + (i % 2) * 26;
          return <g key={i}>{g < 0.02 && <g><path d={`M${x},158 q0,14 12,18 m-12,-4 l-34,20 l68,0Z`} fill="none" stroke="#F2B860" strokeWidth={3} /></g>}<Piece x={x} y={y + 5 * bow * show} s={s} rot={3.6 * bow} mus={1} gown={g} gownN={i % 4} glint={show * win((t * 1.2 + i * 0.37) % 1.6, 0, 0.6, 0.2, 0.2)} />
            {g < 0.03 && <use href={`#gown-${i % 4}`} transform={`translate(${x} 292) scale(1.42)`} />}</g>;
        })}
        {[0, 1].map((d) => <path key={d} transform={d ? "translate(1000 0) scale(-1 1)" : undefined} d={`M0,0 L${lerp(-10, 210, show)},0 Q${lerp(-20, 150, show)},210 ${lerp(-20, 70, show)},300 Q${lerp(-20, 44, show)},420 ${lerp(-20, 62, show)},620 L0,620Z`} fill="url(#drape)" stroke="#2a0a05" />)}
        <path d={`M0,0 L1000,0 L1000,${64 * show} ${Array.from({ length: 10 }, (_, i) => `Q${950 - i * 100},${118 * show} ${900 - i * 100},${64 * show}`).join(" ")}Z`} fill="url(#drape)" stroke="#F2B860" strokeWidth={3 * show} />
      </Art>
      <Tag x={500} y={150} k={sign} tone="gold" fs={62}>در نقش: زن‌های شاه</Tag>
      <Tag x={500} y={62} k={win(t, P.dress[0] + 0.2, T.naghsh - 0.05, 0.3, 0.25)} fs={44}>رختکن حرمسرا</Tag>
    </Panel>
  );
};
const CrossDress: React.FC<{ t: number }> = ({ t }) => { const k = ramp(t, T.mard + 0.02, T.mard + 0.3, DROP); return <g transform="translate(100 186) scale(.92)"><Piece x={0} y={0} s={0.94} tall mat="ivory" crown={1} mus={1} fall={{ x: 0, y: -(1 - k) * 130, r: (1 - k) * 60 }} /></g>; };
const Cake: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <ellipse cx={100} cy={160} rx={70} ry={10} fill="url(#c-gold)" /><path d="M46,116 L46,150 Q100,170 154,150 L154,116Z" fill="#8c2f3f" stroke="#5e1a28" /><ellipse cx={100} cy={116} rx={54} ry={12} fill="#FFF1D8" stroke="#D9B98A" />
    <path d="M46,118 q9,20 18,4 q9,22 18,5 q9,20 18,3 q9,22 18,3 q9,18 18,-1 q9,14 18,-14 L154,116 Q100,136 46,116Z" fill="#FFF1D8" />
    <text x={100} y={112} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={62} fill="url(#g96)" stroke="#6b3d10" strokeWidth={1.4}>۸۰</text>
    {[78, 122].map((x, i) => <path key={x} d={`M${x},${52} q-7,-10 0,-22 q8,11 0,22Z`} fill="#FFD98A" stroke="#D0643F" transform={`rotate(${5 * Math.sin(t * 7 + i)} ${x} 52)`} />)}
  </g>
);

/* ---------- Q4 · Catherine ---------- */
const PeterPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = pk(t, "peter"); if (a <= 0.01) return null;
  const pull = ramp(t, T.keshid - 0.05, T.keshid + 0.28, CUB), dn = ramp(t, T.keshid + 0.22, T.neshast + 0.1, DROP), sit = ramp(t, T.neshast - 0.3, T.neshast + 0.25, CUB), cr = ramp(t, T.keshid + 0.1, T.neshast + 0.35, CUB);
  const px = 500 - 190 * pull - 150 * dn, py = 262 + 40 * pull + 520 * dn, cx = lerp(1150, 500, sit), cy = lerp(300, 262, sit);
  return (
    <Panel a={a}>
      <Art><Floor id="fp" cx={500} y0={360} y1={620} w0={70} w1={160} rows={5} cols={16} /><path d="M0,0 L170,0 Q140,150 56,240 Q30,320 34,470 L0,470Z M1000,0 L830,0 Q860,150 944,240 Q970,320 966,470 L1000,470Z" fill="url(#drape)" opacity={0.85} /><Throne x={500} y={530} s={1.08} /></Art>
      <Arch src="v96/footage/peter.jpg" x={px} y={py} w={178} rot={-16 * pull - 58 * dn} gray={0.5 * pull} />
      {sit > 0 && <Arch src="v96/footage/catherine.jpg" x={cx} y={cy} w={186} pos="40% 20%" rot={5 * (1 - sit)} />}
      <Art><use href="#crn" transform={`translate(${500 - 60 * Math.sin(Math.PI * cr)} ${lerp(116, 110, cr) - 76 * Math.sin(Math.PI * cr)}) scale(1.75) rotate(${-26 * Math.sin(Math.PI * cr)})`} /></Art>
      <Tag x={214} y={300} k={win(t, T.khanum + 0.5, T.keshid, 0.3, 0.15)} fs={46}>شوهر</Tag>
      <Tag x={790} y={300} k={win(t, T.emp, T.keshid + 0.1, 0.3, 0.15)} fs={46} tone="gold">امپراتور</Tag>
      <Tag x={500} y={552} k={ramp(t, T.neshast + 0.25, T.neshast + 0.55, SOFT)} tone="gold" fs={48}>جابه‌جایی انجام شد</Tag>
    </Panel>
  );
};
const LOV = Array.from({ length: 12 }, (_, i) => ({ src: `v96/footage/l${String(i + 1).padStart(2, "0")}.jpg`, x: 1000 - 104 - (i % 6) * 158, y: 206 + Math.floor(i / 6) * 246 }));
const MenPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = pk(t, "men"); if (a <= 0.01) return null;
  const gift = ramp(t, T.vali2 - 0.1, T.vali2 + 0.3), out = (i: number) => ramp(t, T.kenar + i * 0.05, T.kenar + 0.35 + i * 0.05);
  const icon = (i: number, at: number) => ramp(t, at - 0.05 + i * 0.022, at + 0.2 + i * 0.022, SOFT);
  return (
    <Panel a={a}>
      <div style={{ position: "absolute", right: 34, top: 10, opacity: 1 - gift }}><Gold fs={54}>معشوق‌های معروف</Gold></div>
      <div style={{ position: "absolute", right: 34, top: 10, opacity: gift }}><Gold fs={54}>بسته‌ی خداحافظی</Gold></div>
      <div style={{ position: "absolute", left: 34, top: 20, display: "flex", gap: 16, fontFamily: FA_UI, fontWeight: 900, fontSize: 36, color: INK }}>
        {gift < 0.5 ? <span>حدود <G>{num(t, T.davaz, 12, 0.6)}</G> تا</span> : ([["پول", T.pul], ["زمین", T.zamin], ["رعیت", T.raiat]] as [string, number][]).map(([n, at]) => <span key={n} style={{ opacity: 0.3 + 0.7 * ramp(t, at, at + 0.15), color: t > at ? GOLD : INK }}>{t > at ? "✓ " : ""}{n}</span>)}</div>
      {LOV.map((m, i) => { const at = T.davaz - 0.25 + i * 0.06, k = ramp(t, at, at + 0.4, CUB); return <Arch key={i} src={k > 0.5 ? m.src : undefined} x={m.x} y={m.y + 8 * out(i)} w={124} sx={Math.max(0.03, Math.abs(Math.cos(k * Math.PI)))} op={ramp(t, P.men[0] + 0.1, P.men[0] + 0.4)} gray={0.8 * out(i)} dim={0.7 * out(i)} pos="50% 25%" />; })}
      <Art>
        {LOV.map((m, i) => { const y = m.y + 96, c = icon(i, T.pul), z = icon(i, T.zamin), r = icon(i, T.raiat); return (
          <g key={i}>
            {c > 0.01 && <g transform={`translate(${m.x + 44} ${y - (1 - cl(c)) * 160}) scale(${1.25 * cl(c * 2)})`}>{[[0, 6], [-6, -2], [7, -4]].map(([x, q], j) => <use key={j} href="#coin" transform={`translate(${x} ${q})`} />)}</g>}
            {z > 0.01 && <g transform={`translate(${m.x} ${y}) scale(${1.15 * z})`}><path d="M-22,4 L0,-10 L22,4 L0,18Z" fill="#8DA85A" stroke="#3f5524" strokeWidth={1.6} /><path d="M-15,4 L4,-7 M-8,9 L11,-3 M0,13 L18,2" stroke="#5d7836" strokeWidth={2} /></g>}
            {r > 0.01 && <g>{[-56, -42, -28].map((x, j) => <Piece key={j} x={m.x + x} y={y + 20 + (j % 2) * 4} s={0.34 * r} />)}</g>}
          </g>); })}
        {Array.from({ length: 46 }, (_, i) => { const at = T.pul - 0.2 + rnd(i) * 0.7, u = ramp(t, at, at + 0.75, DROP); return u > 0 && u < 1 ? <use key={i} href="#coin" transform={`translate(${40 + rnd(i * 3) * 920} ${-20 + 640 * u}) scale(${0.8 + 0.6 * rnd(i * 7)} ${(0.8 + 0.6 * rnd(i * 7)) * Math.cos(t * 9 + i)})`} /> : null; })}
      </Art>
    </Panel>
  );
};
const Candle: React.FC<{ t: number }> = ({ t }) => {
  const b = ramp(t, T.sichar, T.sekte, LIN), h = 84 - 52 * b, off = ramp(t, T.sekte + 0.05, T.sekte + 0.2), y = 158 - h;
  return <g><path d="M62,158 L138,158 Q132,176 100,176 Q68,176 62,158Z" fill="url(#c-gold)" stroke="#4a2809" /><rect x={82} y={y} width={36} height={h} rx={5} fill="#FFF1D8" stroke="#C9A876" /><path d={`M82,${y + 4} q5,16 9,4 q5,24 10,2 q6,12 17,-4 L118,${y + 2} L82,${y + 2}Z`} fill="#FFFaf0" /><path d={`M100,${y} L100,${y - 12}`} stroke="#3a2412" strokeWidth={3} />
    <g opacity={1 - off} transform={`rotate(${4 * Math.sin(t * 8)} 100 ${y - 10})`}><path d={`M100,${y - 8} q-15,-17 0,-44 q15,27 0,44Z`} fill="#FFC860" /><path d={`M100,${y - 9} q-7,-9 0,-22 q7,13 0,22Z`} fill="#FFF6DD" /></g>
    {off > 0 && [0, 1, 2].map((i) => { const u = cl((t - T.sekte - 0.1 - i * 0.14) / 0.9); return <circle key={i} cx={100 + 9 * Math.sin(u * 6 + i)} cy={y - 18 - 62 * u} r={4 + 9 * u} fill={`rgba(230,215,190,${0.42 * (1 - u) * cl(u * 6)})`} />; })}</g>;
};

/* ---------- card ---------- */
const Row: React.FC<{ t: number; at: number; label: string; children: React.ReactNode }> = ({ t, at, label, children }) => { const k = ramp(t, at - 0.05, at + 0.3); return (
  <div style={{ display: "flex", alignItems: "baseline", gap: 14, fontFamily: FA_UI, lineHeight: 1.36, opacity: k, transform: `translateX(${(1 - k) * 24}px)` }}><span style={{ fontWeight: 700, fontSize: 33, color: GOLD, whiteSpace: "nowrap" }}>{label}</span><span style={{ fontWeight: 900, fontSize: 43, color: INK, whiteSpace: "nowrap" }}>{children}</span></div>); };
const Card: React.FC<{ d: Q; t: number }> = ({ d, t }) => {
  const a0 = d.a - 0.28, a1 = d.b - 0.34, kin = ramp(t, a0, a0 + 0.5), kout = ramp(t, a1 - 0.22, a1, IO), a = kin * (1 - kout); if (a <= 0.005) return null;
  const sweep = ramp(t, a0 + 0.1, a0 + 1.0, LIN), nk = ramp(t, d.nameAt - 0.08, d.nameAt + 0.35, LIN), fl = ramp(t, d.nameAt - 0.2, d.nameAt + 0.25, IO), dead = d.dead ? ramp(t, d.dead, d.dead + 0.5) : 0;
  const st = ramp(t, T.malake, T.malake + 0.22, IO), pd = ramp(t, T.padesh - 0.02, T.padesh + 0.24, SOFT);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 40, right: 40, top: 206, height: 418, borderRadius: 30, overflow: "hidden", opacity: a, transform: `translateY(${(1 - kin) * -44 - kout * 36}px)`,
      background: "linear-gradient(180deg, rgba(40,24,11,.96), rgba(14,8,5,.95))", border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 20px 50px rgba(0,0,0,.55), 0 0 40px rgba(255,186,84,.12)", display: "flex", alignItems: "center", padding: "0 44px 0 40px", gap: 26 }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sweep * 140 - 30}%, rgba(255,226,160,.13) ${sweep * 140 - 15}%, transparent ${sweep * 140}%)` }} />
      <div style={{ position: "absolute", left: 16, right: 16, top: 14, bottom: 14, borderRadius: 22, border: "1px solid rgba(242,184,96,.16)" }} />
      <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
        <div style={{ display: "inline-block", ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 32, padding: "1px 24px 6px", borderRadius: 999 }}>{d.pill}</div>
        <div style={{ height: d.fs * 1.24, position: "relative" }}>{nk > 0 ? <div style={{ clipPath: `inset(-20% -4% -30% ${(1 - nk) * 100}%)` }}><Gold fs={d.fs}>{d.name}</Gold></div> : <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.2, color: "rgba(242,184,96,.3)", letterSpacing: 6 }}>؟؟؟</div>}</div>
        <div style={{ height: 50, fontFamily: FA_UI, fontWeight: 700, fontSize: 34, lineHeight: "46px", color: "rgba(251,235,203,.88)", opacity: nk, whiteSpace: "nowrap" }}>{d.sub || (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
            <span style={{ position: "relative", opacity: 1 - 0.45 * st }}>ملکه<span style={{ position: "absolute", right: -6, top: "54%", height: 7, borderRadius: 4, width: `calc(${100 * st}% + ${12 * st}px)`, background: BRICK }} /></span>
            {pd > 0.01 && <span style={{ ...PILL, fontWeight: 900, fontSize: 38, padding: "0 18px 4px", borderRadius: 12, opacity: cl(pd * 2), transform: `scale(${0.7 + 0.3 * pd})` }}>پادشاه</span>}<span>آنگولا</span></span>)}</div>
        <div style={{ marginTop: 4 }}>{d.rows.map((r) => <Row key={r.label} t={t} at={r.at} label={r.label}>{r.val(t)}</Row>)}</div>
      </div>
      <div style={{ width: 244, height: 326, position: "relative", flex: "none" }}><Arch src={fl >= 0.5 ? `v96/footage/${d.img}.jpg` : undefined} x={122} y={163} w={244} sx={Math.max(0.02, Math.abs(Math.cos(fl * Math.PI)))} pos={d.pos} gray={dead} dim={dead} /></div>
    </div>
  );
};

/* ---------- outro ---------- */
const Outro: React.FC<{ t: number }> = ({ t }) => {
  if (t < T.pas - 0.2) return null;
  const k = ramp(t, T.pas - 0.1, T.pas + 0.4, SOFT), up = ramp(t, T.harki - 0.32, T.harki + 0.02, DROP);
  const plate = (at: number, off: number, x: number, txt: string, d: number) => { const q = ramp(t, at - 0.1, at + 0.25, SOFT), sw = ramp(t, off, off + 0.35, Easing.bounce), fl = fallTo(t, off + 0.3, 1500, 3200), y = 600; return (
    <div dir="rtl" style={{ position: "absolute", left: x - 175, top: y - (1 - q) * 60 + (fl < 1490 ? fl : 1500), width: 350, height: 170, opacity: cl(q * 2), transform: `rotate(${d * (22 * sw + fl * 0.03)}deg)`, transformOrigin: d > 0 ? "8% -10%" : "92% -10%", borderRadius: 20, border: "4px solid #D9A050", background: "linear-gradient(180deg,#4a2d15,#22140a)", boxShadow: "0 18px 34px rgba(0,0,0,.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {[0.12, 0.88].map((v) => <div key={v} style={{ position: "absolute", left: 350 * v - 4, top: -62, width: 7, height: 62, background: "#D9A050", opacity: fl > 2 ? 0 : 1 }} />)}<Gold fs={80}>{txt}</Gold></div>); };
  const row = win(t, T.harki - 0.05, T.tarikh - 0.1, 0.3, 0.3), w = ramp(t, T.ghanun, T.minev + 0.25, LIN), names = ["shanyin", "nzinga", "amina", "catherine"];
  const more = win(t, T.tarikh - 0.05, T.agar - 0.05, 0.3, 0.25);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - up, transform: `translateY(${-500 * up}px)` }}><DoorSign k={k} top={300} h={210}><Gold fs={128}>حرمسرا</Gold></DoorSign>{plate(T.zan, T.nadasht, 730, "زنونه", 1)}{plate(T.mar, T.nadasht + 0.1, 350, "مردونه", -1)}</div>
      {row > 0.01 && <div style={{ position: "absolute", inset: 0, opacity: row }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(14,8,5,.9), rgba(14,8,5,.62) 45%, rgba(14,8,5,.9))" }} />
        {names.map((n, i) => <Arch key={n} src={`v96/footage/${n}.jpg`} x={924 - i * 256} y={510} w={214} k={ramp(t, T.harki - 0.05 + i * 0.05, T.harki + 0.35 + i * 0.05)} crown={ramp(t, T.taj - 0.12 + i * 0.1, T.taj + 0.22 + i * 0.1, DROP)} pos="50% 20%" />)}
        <div dir="rtl" style={{ position: "absolute", left: 170, top: 780, width: 740, height: 330, borderRadius: 18, background: "linear-gradient(180deg,#8a5a26 0,#F3DDB0 22px,#F7E8C8 50%,#E9CF9C calc(100% - 22px),#8a5a26 100%)", boxShadow: "0 24px 50px rgba(0,0,0,.65)", transform: `translateY(${(1 - ramp(t, T.taj + 0.25, T.ghanun)) * 60}px)`, opacity: ramp(t, T.taj + 0.25, T.ghanun) }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 44, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 40, color: "#7a5526" }}>قانون جدید</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 100, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 96, lineHeight: 1.4, color: "#2a1507", clipPath: `inset(-10% ${lerp(8, 0, 1)}% -20% ${(1 - w) * 86 + 7 * (1 - w)}%)` }}>هرچی من بگم!</div>
          <svg width={120} height={170} viewBox="0 0 60 85" style={{ position: "absolute", left: 640 - 560 * w - 10, top: 66 + 7 * Math.sin(t * 24) * (w > 0 && w < 1 ? 1 : 0), opacity: ramp(t, T.ghanun - 0.1, T.ghanun) * (1 - ramp(t, T.minev + 0.35, T.minev + 0.6)) }}><path d="M4,82 L12,60 Q14,20 52,2 Q56,34 20,62 Z" fill="#FFF9EC" stroke="#8a6a3a" strokeWidth={1.6} /><path d="M4,82 Q18,44 46,12" stroke="#8a6a3a" strokeWidth={1.6} fill="none" /></svg>
        </div></div>}
      {more > 0.01 && <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 262, textAlign: "center", opacity: more }}><div style={{ display: "inline-block" }}><Gold fs={104}>قصه‌های نگفته</Gold></div></div>}
      <Follow t={t} />
    </>
  );
};
const Follow: React.FC<{ t: number }> = ({ t }) => {
  const a0 = T.agar - 0.08; if (t < a0) return null;
  const k = ramp(t, a0, a0 + 0.35), at = T.donbal + 0.12, tap = ramp(t, at - 0.05, at + 0.1), done = ramp(t, at + 0.05, at + 0.35), cur = ramp(t, a0 + 0.1, at - 0.05, IO);
  return (
    <>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", opacity: k }}><div style={{ display: "inline-block" }}><Gold fs={132}>اگرلوژی</Gold></div><div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 48, color: INK, marginTop: 10 }}>قصه‌ی بعدی رو از دست نده</div></div>
      <div dir="rtl" style={{ position: "absolute", left: 130, right: 130, top: 1090, height: 156, borderRadius: 78, display: "flex", alignItems: "center", gap: 24, padding: "0 28px", background: "rgba(20,12,6,.95)", border: "2px solid rgba(242,184,96,.8)", boxShadow: "0 0 40px rgba(255,186,84,.35)", opacity: k, transform: `scale(${(0.9 + 0.1 * k) * (1 - 0.04 * tap * (1 - done))})` }}>
        <div style={{ width: 104, height: 104, borderRadius: 52, border: `3px solid ${GOLD}`, background: BG, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Pic src="v96/logo-mark.png" style={{ width: 68, height: 57 }} /></div>
        <div style={{ flex: 1, fontFamily: TAG, fontWeight: 600, fontSize: 46, color: INK, direction: "ltr", textAlign: "right" }}>Agarlogy</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 42, padding: "6px 30px 12px", borderRadius: 40, whiteSpace: "nowrap", ...(done > 0.5 ? { color: GOLD, border: `2.5px solid ${GOLD}` } : { ...PILL, border: "2.5px solid transparent" }) }}>{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</div>
      </div>
      <svg width={92} height={112} viewBox="0 0 60 74" style={{ position: "absolute", left: 270 + 260 * (1 - cur), top: 1180 + 230 * (1 - cur) + 10 * tap * (1 - done), opacity: k * (1 - ramp(t, at + 0.7, at + 1.0)) }}><path d="M22,4 Q28,4 28,10 L28,30 L44,32 Q54,34 52,46 L48,62 Q46,70 38,70 L24,70 Q18,70 14,64 L4,46 Q2,40 8,38 Q12,38 16,44 L16,10 Q16,4 22,4 Z" fill="#FFF3D0" stroke="#6b3d10" strokeWidth={2.5} strokeLinejoin="round" /></svg>
    </>
  );
};

/* ---------- captions ---------- */
const KW = ["سی", "مرد", "حرمسرا", "شاه‌ها", "پشمات", "شان‌یین", "نزینگا", "پادشاهم", "امینا", "کاترین", "کبیر", "سرشو", "دوازده", "هشتاد", "تاج", "اگرلوژی", "زنونه", "مردونه", "انصافه", "صلح", "سکته"].map(norm);
type Chunk = { words: (Wt & { kw: boolean })[]; s: number; e: number };
/** caption lines, broken where the sentence breathes; checked word by word against the narration */
const CUT = `فکر کردی حرمسرا|فقط مال شاه‌ها بوده؟
پس خوب تا آخر نگاه کن|تا پشمات بریزه|از این بانوان بزرگوار!
اول؛|شان‌یین،|شاهدخت چینی.
میگن به داداشش|که امپراتور بود گله کرد:
تو این همه زن داری،|من فقط یه شوهر!|این انصافه؟
داداشه گفت راست میگی،|و سی تا مرد خوش‌قیافه|فرستاد خونه‌ش.
ولی خوشیش|زیاد طول نکشید.
داداشش رو|تو یه توطئه کشتن|و عموش نشست رو تخت؛
عموهه هم|حکم مرگ شان‌یین رو داد.
دوم؛|نزینگا از آنگولا،|که می‌گفت|به من نگین ملکه،|من پادشاهم!
لباس مردونه می‌پوشید|و با پرتغالیا می‌جنگید.
میگن مردای حرمسراش|باید لباس زنونه|تنشون می‌کردن|و نقش زنای شاه رو|بازی می‌کردن!
آخرش پرتغالیا مجبور شدن|باهاش صلح کنن،
و تا هشتاد سالگی|هم رو تخت موند.
سوم؛|امینا،|ملکه‌ی جنگجوی نیجریه.
افسانه‌ها میگن|هر شهری می‌گرفت،|یه مرد انتخاب می‌کرد،
و صبح که می‌شد|سرشو می‌زد!
چهارم؛|کاترین کبیر،|ملکه‌ی روسیه.
این خانوم شوهر خودشو|که امپراتور بود|از تخت کشید پایین|و نشست جاش.
بعدشم حدود دوازده تا|معشوق معروف داشت.
ولی دست‌ودلباز بود:|هر کدوم رو که کنار می‌ذاشت،|کلی پول و زمین و رعیت|بهش می‌بخشید!
سی و چهار سال حکومت کرد|و آخرشم با سکته مرد.
پس حرمسرا|زنونه و مردونه نداشت؛
هر کی تاج رو سرش بود،|قانونشو خودش می‌نوشت!
تاریخ هنوز|کلی قصه‌ی نگفته داره.
اگرلوژی رو دنبال کن.`.split(/\r?\n/);
const CHUNKS: Chunk[] = LINES.slice(1).flatMap((ln, li) => {
  const w = ln.words.map((x) => ({ ...x, kw: KW.includes(norm(x.w)) })), parts = CUT[li].split("|").map((p) => p.trim().split(/\s+/));
  if (parts.flat().join(" ") !== ln.words.map((x) => x.w).join(" ")) throw new Error(`v96 captions: line ${ln.n} differs from the narration`);
  let i = 0; return parts.map((p) => { const q = w.slice(i, i + p.length); i += p.length; return { words: q, s: q[0].s, e: q[q.length - 1].e }; });
});const Captions: React.FC<{ t: number }> = ({ t }) => {
  const i = CHUNKS.findIndex((c, n) => t >= c.s - 0.08 && t < (CHUNKS[n + 1] ? Math.min(CHUNKS[n + 1].s - 0.08, c.e + 0.5) : c.e + 0.6)); if (i < 0) return null;
  const c = CHUNKS[i], k = ramp(t, c.s - 0.08, c.s + 0.08);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 20, right: 20, top: 1318, textAlign: "center", whiteSpace: "nowrap", fontFamily: FA_UI, fontWeight: 900, fontSize: 68, lineHeight: 1.35, opacity: k, transform: `translateY(${(1 - k) * 12}px)`, textShadow: "0 3px 12px rgba(0,0,0,.9), 0 0 4px rgba(0,0,0,.95)" }}>
      {c.words.map((w, j) => { const on = t >= w.s - 0.03; return <React.Fragment key={j}>{j ? " " : ""}<span style={{ color: w.kw ? (on ? GOLD : "rgba(242,184,96,.5)") : on ? "#fff" : "rgba(255,255,255,.5)" }}>{w.w.replace(/[؛:]/g, "").replace(/[،.]$/, "")}</span></React.Fragment>; })}
    </div>
  );
};

/* ---------- the whole picture ---------- */
export const V96Frame: React.FC<{ t: number }> = ({ t }) => {
  const { cam, h, top } = view(t), nx = view(t + 1 / FPS).cam, vel = Math.hypot(nx.x - cam.x, nx.y - cam.y) * cam.s, blur = Math.min(9, Math.max(0, vel - 26) * 0.07);
  const dr = { x: 0, y: 0 }; void wob;
  const atP = (p: Pt): Pt => ({ x: SW / 2 + (p.x - cam.x) * cam.s + dr.x, y: top + h / 2 + (p.y - cam.y) * cam.s + dr.y }), at = (c: string) => atP(mp(c)), atL = (ll: LL) => atP(pl(ll));
  const pa = panelA(t), px = 1 / cam.s, mapTop = top + h / 2 - cam.y * cam.s, band = cl((SH - h) / 160);
  const land = (id: keyof typeof BD, a: number, b: number, tone = "gold", clip?: boolean) => { const k = win(t, a, b, 0.7, 0.35); if (k <= 0.01) return null; const [r, g, bl] = tone === "gold" ? [255, 196, 84] : [208, 90, 56], dw = ramp(t, a, a + 0.9, IO); return (
    <g key={id} opacity={k} clipPath={clip ? "url(#songclip)" : undefined}><path d={BD[id]} fill={`rgba(${r},${g},${bl},.3)`} fillRule="evenodd" /><path d={BD[id]} fill="none" stroke={`rgba(${r},${g},${bl},.45)`} strokeWidth={9 * px} strokeLinejoin="round" /><path d={BD[id]} fill="none" stroke="#FFF3D6" strokeWidth={2.6 * px} strokeLinejoin="round" pathLength={1} strokeDasharray={id === "nigeria" || id === "angola" ? 1 : undefined} strokeDashoffset={id === "nigeria" || id === "angola" ? 1 - dw : undefined} /></g>); };
  const chips: { key: string; p: Pt; text: string; an: An | "c"; k: number; big: number; tone?: "brick" }[] = [], dots: { p: Pt; k: number; pulse: number; tone?: "brick" }[] = [];
  QS.forEach((q) => { const k = win(t, q.a + 0.3, q.b - 0.35, 0.25, 0.25); if (k > 0.01) dots.push({ p: at(q.c), k, pulse: ((t - q.a - 0.3) % 1.7) / 1.1 }); });
  chips.push({ key: "nj", p: at("china"), text: "پایتخت: نانجینگ امروز", an: "u", k: win(t, T.q1 + 0.6, P.scale[0] + 0.1, 0.35, 0.2), big: 0 });
  chips.push({ key: "zr", p: at("nigeria"), text: "زاریا، شهر امینا", an: "l", k: win(t, T.q3 + 0.5, T.shahr + 0.1, 0.35, 0.25), big: 0 });
  chips.push({ key: "pb", p: at("russia"), text: "سن‌پترزبورگ", an: "u", k: win(t, T.q4 + 0.6, P.peter[0] + 0.1, 0.35, 0.2), big: 0 });
  // Q2 war
  const war = win(t, T.lebas, T.solh + 0.9, 0.3, 0.4), back = ramp(t, T.akhar + 0.1, T.solh + 0.1, IO), adv = (d: number) => ramp(t, T.port - 0.15 + d, T.port + 0.6 + d, IO) * (1 - back);
  chips.push({ key: "pt", p: atL([9.3, -9.3]), text: "پرتغالیا", an: "u", k: win(t, T.port - 0.1, T.solh, 0.3, 0.3), big: 1, tone: "brick" });
  chips.push({ key: "nz", p: at("angola"), text: "نزینگا", an: "r", k: win(t, T.q2 + 0.7, T.migan, 0.3, 0.2) + win(t, T.akhar, T.hasht, 0.3, 0.2), big: 1 });
  chips.push({ key: "sl", p: atL([11.9, -10.6]), text: "صلح!", an: "c", k: win(t, T.solh - 0.02, T.q3 - 0.5, 0.25, 0.25), big: 1 });
  // Q3 road
  const road = win(t, T.shahr - 0.1, T.q4 - 0.35, 0.2, 0.3), night = win(t, T.yemard - 0.1, T.sobh + 0.55, 0.6, 0.55), dawn = win(t, T.sobh + 0.1, T.q4 - 0.3, 0.6, 0.4);
  const stops = ["nigeria", ...CITIES.map((c) => c[0])].map(at), prog = CITIES.reduce((v, _, i) => v + ramp(t, cityAt(i) - 0.3, cityAt(i) + 0.05, IO), 0);
  const edge = (p: Pt) => cl((p.x - 20) / 80) * cl((SW - 20 - p.x) / 80) * cl((p.y - Math.max(600, top, mapTop)) / 60) * cl((Math.min(1500, top + h) - p.y) / 80);
  const shown = chips.map((c) => ({ ...c, k: c.k * edge(c.p) * (1 - pa) })).filter((c) => c.k > 0.01);
  const wideEnd = ramp(t, T.tarikh - 0.1, T.tarikh + 0.4);
  const pins = win(t, T_MAP0, T.q1 - 0.15, 0.3, 0.25);
  const med = (a: number, b: number) => win(t, a, b, 0.3, 0.25);
  return (
    <div style={{ position: "absolute", inset: 0, background: BG, overflow: "hidden" }}>
      <Defs />
      <div style={{ position: "absolute", left: 0, top, width: SW, height: h, overflow: "hidden", background: BG }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: "0 0", transform: `translate(${SW / 2 - cam.x * cam.s}px, ${h / 2 - cam.y * cam.s}px) scale(${cam.s})`, filter: blur > 0.6 ? `blur(${(blur * px).toFixed(1)}px)` : undefined }}>
          <Pic src="v96/map.jpg" style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
          {TILES.map((q) => { const o = win(t, q.a, q.b, 0.35, 0.3); return o <= 0.01 ? null : <Pic key={q.n} src={`v96/tile-${q.n}.jpg`} style={{ position: "absolute", left: q.x, top: q.y, width: q.w, height: q.h, maxWidth: "none", opacity: o, maskImage: FEATHER, maskComposite: "intersect" }} />; })}
          <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <defs><clipPath id="songclip"><path d={BD.song} /></clipPath></defs>
            {land("china", T.q1 + 0.1, T.q2 - 0.2, "gold", true)}{land("angola", T.q2 + 0.15, T.q3 - 0.2)}{land("nigeria", T.q3 + 0.1, T.q4 - 0.2)}{land("russia", T.q4 + 0.1, T.pas - 0.1)}
            {t > T.pas && (["china", "angola", "nigeria", "russia"] as const).map((id) => <g key={id} clipPath={id === "china" ? "url(#songclip)" : undefined} opacity={ramp(t, T.pas + 0.3, T.pas + 0.9)}><path d={BD[id]} fill="rgba(255,196,84,.42)" stroke="#FFF3D6" strokeWidth={1.6 * px} /></g>)}
          </svg>
        </div>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(14,8,5,.5) 100%)" }} />
      </div>
      {mapTop > 1 && band < 0.01 && !(t > T.q4 - 0.4 && t < T.pas + 0.6) && <div style={{ position: "absolute", left: 0, right: 0, top: mapTop - 2, height: 2, background: "rgba(242,196,110,.85)" }} />}
      {band > 0.01 && [top - 2, top + h].map((y) => <div key={y} style={{ position: "absolute", left: 0, right: 0, top: y, height: 2, background: `rgba(242,196,110,${0.85 * band})`, boxShadow: `0 0 14px rgba(242,184,96,${0.5 * band})` }} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(180deg, rgba(14,8,5,.7) 0%, rgba(14,8,5,.34) 55%, rgba(14,8,5,0) 100%)" }} />
      {night > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(10,16,54,${0.58 * night})` }} />}
      {dawn > 0.01 && <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 96% 700px, rgba(255,214,130,${0.62 * dawn}) 0%, rgba(255,150,70,${0.26 * dawn}) 34%, rgba(255,140,60,0) 72%)` }} />}
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {night > 0.01 && <g opacity={night}><mask id="moon"><circle cx={930} cy={752} r={62} fill="#fff" /><circle cx={958} cy={736} r={54} fill="#000" /></mask><circle cx={930} cy={752} r={62} fill="#FFF3D0" mask="url(#moon)" />{[[830, 700], [1010, 840], [770, 790], [120, 720], [230, 690], [90, 900]].map(([x, y], i) => <use key={i} href="#spk" transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * Math.sin(t * 2.4 + i * 2)})`} />)}</g>}
        {dawn > 0.01 && <g opacity={dawn} transform={`translate(936 ${860 - 118 * ramp(t, T.sobh + 0.1, T.sobh + 0.9)})`}><circle r={52} fill="url(#h-gold)" />{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0,-66 L0,-88" stroke="#FFE2A6" strokeWidth={8} strokeLinecap="round" transform={`rotate(${i * 30 + t * 14})`} />)}</g>}
        {war > 0.01 && ([[[8.6, -8.2], [14.5, -8.3], 0], [[8.4, -10.6], [14.3, -10.9], 0.14]] as [LL, LL, number][]).map(([a, b, d], i) => <WarArrow key={i} a={atL(a)} b={atL(b)} p={adv(d)} alpha={war * (1 - pa)} />)}
        {war > 0.01 && <g opacity={win(t, T.jang - 0.1, T.migan + 0.2, 0.2, 0.3)}>{[[15.0, -8.35], [14.8, -10.85]].map((ll, i) => { const p = atL(ll as LL), u = ((t - T.jang + i * 0.2) % 0.5) / 0.5; return <g key={i} transform={`translate(${p.x} ${p.y})`}>{Array.from({ length: 8 }, (_, j) => <path key={j} d={`M0,${-10 - 16 * u} L0,${-18 - 26 * u}`} stroke="#FFE2A6" strokeWidth={5} strokeLinecap="round" opacity={1 - u} transform={`rotate(${j * 45})`} />)}</g>; })}</g>}
        {road > 0.01 && <g opacity={road}>{stops.slice(0, -1).map((p, i) => <Arc key={i} a={p} b={stops[i + 1]} p={cl(prog - i)} alpha={1} />)}</g>}
        {shown.map((c) => (c.an === "c" ? null : <Leader key={c.key} p={c.p} an={c.an} k={c.k} />))}
        {dots.map((d, i) => <Dot key={i} {...d} k={d.k * (1 - 0.8 * pa)} />)}
        {road > 0.01 && CITIES.map(([c], i) => { const p = at(c), k = ramp(t, cityAt(i), cityAt(i) + 0.3, SOFT); if (k <= 0) return null;
          const ha = headAt(i), u = Math.max(0, t - ha), hy = fallTo(t, ha + 0.1, 92, 1700) - 46 * Math.sin(Math.PI * cl(u / 0.2)) * (u < 0.2 ? 1 : 0), roll = cl(u / 0.9), dir = i % 2 ? 1 : -1;
          return <g key={c}><ellipse cx={p.x} cy={p.y} rx={52 * k} ry={17 * k} fill="none" stroke="#FFE2A6" strokeWidth={3} opacity={0.8} /><Piece x={p.x} y={p.y - (1 - k) * 60} s={1.08} op={cl(k * 2)} mus={1} glint={win(t, cityAt(i) + 0.2, T.sobh, 0.2, 0.2)} head={u > 0 ? { x: dir * 62 * OUT(roll), y: hy, r: dir * 330 * OUT(roll) } : null} /></g>; })}
        {(() => { const u = ramp(t, T.sar - 0.2, T.sar + 0.24, LIN); if (u <= 0 || u >= 1) return null; const x = lerp(-300, 1300, u); return <g opacity={Math.sin(Math.PI * u)}><path d={`M${x - 420},${1010 - (x - 540) * 0.12 + 50} L${x},${1010 - (x - 540) * 0.12}`} stroke="rgba(255,255,255,.35)" strokeWidth={26} strokeLinecap="round" /><path d={`M${x - 300},${1010 - (x - 540) * 0.12 + 36} L${x},${1010 - (x - 540) * 0.12}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>; })()}
        {wideEnd > 0.01 && t < T.agar + 0.3 && Array.from({ length: 34 }, (_, i) => { const p = atL([-8 + rnd(i * 3 + 2) * 132, -20 + rnd(i * 5 + 1) * 78]), at0 = T.tarikh + 0.05 + i * 0.035, k = win(t, at0, T.agar + 0.1, 0.3, 0.3); return <g key={i} opacity={k} transform={`translate(${p.x} ${p.y - 6 * Math.sin(t * 2 + i)}) scale(${0.6 + 0.4 * k})`}><circle r={25} fill="rgba(16,9,4,.88)" stroke="#F2B860" strokeWidth={2.5} /><text y={13} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={38} fill={GOLD}>؟</text></g>; })}
        {pins > 0.01 && PINS.map((q, i) => { const p = at(q.c), k = ramp(t, T_MAP0 + 0.1 + i * 0.1, T_MAP0 + 0.5 + i * 0.1) * pins; return <g key={q.c} opacity={k}><path d={`M${p.x},${p.y} L${q.x},${q.y}`} stroke="#FFE2A6" strokeWidth={3} strokeDasharray="4 7" /><circle cx={p.x} cy={p.y} r={9} fill="#FFF4D6" stroke="#8a5520" strokeWidth={2} /></g>; })}
      </svg>
      {pins > 0.01 && PINS.map((q, i) => { const k = ramp(t, T_MAP0 + 0.15 + i * 0.1, T_MAP0 + 0.6 + i * 0.1, SOFT); return <React.Fragment key={q.c}><Arch x={q.x} y={q.y} w={126} k={k} op={cl(k * 2) * pins} crown={ramp(t, T_MAP0 + 0.35 + i * 0.1, T_MAP0 + 0.7 + i * 0.1)} /><Tag x={q.x} y={q.y + 108} k={k * pins} fs={34}>{q.name}</Tag></React.Fragment>; })}
      {shown.map(({ key: id, p, ...c }) => <Chip key={id} x={p.x} y={p.y} {...c} t={0} />)}
      {med(T.lebas + 0.1, T.migan) > 0.01 && <Medal x={836} y={1000} size={310} k={med(T.lebas + 0.1, T.migan)} t={t} label="لباس مردونه ✓"><CrossDress t={t} /></Medal>}
      {med(T.hasht - 0.25, T.q3 - 0.3) > 0.01 && <Medal x={800} y={960} size={330} k={med(T.hasht - 0.25, T.q3 - 0.3)} t={t} label="هنوز رو تخته!"><Cake t={t} /></Medal>}
      {med(T.sichar, T.pas + 0.08) > 0.01 && <Medal x={540} y={950} size={400} k={med(T.sichar, T.pas + 0.08)} t={t}><Candle t={t} /></Medal>}
      {pa > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(14,8,5,${0.6 * pa})` }} />}
      <ScalePanel t={t} /><SendPanel t={t} /><ThronePanel t={t} /><DressPanel t={t} /><PeterPanel t={t} /><MenPanel t={t} />
      <HookStage t={t} /><HookTitle t={t} />
      {QS.map((q) => <Card key={q.pill} d={q} t={t} />)}
      <Outro t={t} />
      <Captions t={t} />
    </div>
  );
};

/** effect times for the mix (videos/96/mix.mjs) */
export const CUES = { ...T, T_MAP0, cityAt: CITIES.map((_, i) => cityAt(i)), headAt: CITIES.map((_, i) => headAt(i)) };
export const LOOK = [
  0.03, T.yezan + 0.7, T.bude + 0.5, T.berize + 0.25, T.q1 - 0.45, T.q1 + 1.6, T.hame + 0.5, T.ensaf + 0.35, T.si + 0.5, T.khune + 0.3, T.tul + 0.4, T.kosh + 0.25, T.takht + 0.2, T.marg + 0.4,
  T.padesh + 0.5, T.jang + 0.3, T.zanune + 0.45, T.bazi + 0.1, T.solh + 0.4, T.mund, T.jangju, T.yemard + 0.5, T.sar + 0.25, T.q4 + 1.7, T.emp + 0.2, T.keshid + 0.35, T.neshast + 0.5, T.davaz + 0.8, T.raiat + 0.3, T.sekte + 0.4, T.nadasht + 0.45, T.ghanun + 0.6, T.ghesse + 0.4, T.donbal + 0.6,
];
