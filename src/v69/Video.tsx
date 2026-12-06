import React from "react";
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame } from "remotion";
import VO from "./vo.json";
import MG from "./mapgeo.json";
import {
  HookScene, Title, FPS, SW, SH, GOLD, INK, BG, FA_T, FA_UI, cl, OUT, IO, LIN, ramp, lerp, rnd, norm, goldText, LINES, U, V, PP, WIDE, SHADOW,
} from "./Hook";
import type { LL, Em } from "./Hook";
import { FA, Print, Flames, MetalDefs, Beaker, TorchStick, Musket, Balance, INDIA, Poppy, Seal, Watch, EagleCup, Bottle, Decree, CommentBox, FollowBtn, Dust } from "./parts";
import type { Crop } from "./parts";

// v69 «مست‌ترین پادشاه‌های تاریخ» (Agarlogy): the hook (Hook.tsx) + five kings on the Agarlogy map.
// Look: the series map (Blue Marble + teal sea), a brown/gold rank card with an archive portrait, panels with archive prints and
// realistic coded objects (user: «نمیخوام زیاد کارتونی باشه»), word captions, no logo. Every time comes from the narration words.
export const V69_FPS = FPS;

/* ---------- narration timing ---------- */
const S = (n: number) => LINES[n].s, E = (n: number) => LINES[n].e;
const Wn = (n: number, w: string, nth = 0) => {
  const xs = LINES[n].words.filter((q) => norm(q.w) === norm(w));
  if (!xs[nth]) throw new Error(`word ${w}#${nth} not in line ${n}`);
  return xs[nth].s;
};
const T_GEREFT = Wn(3, "گرفت"), T_BAZM = Wn(3, "بزم"), T_THAIS = Wn(3, "تائیس");
const T_MASHAL = Wn(4, "مشعل"), T_PORT = Wn(4, "پرت"), T_200 = Wn(4, "۲۰۰"), T_SHAB4 = Wn(4, "شب"), T_KHAK = Wn(4, "خاکستر");
const T_SAMAR = Wn(5, "سمرقند"), T_KLIT = Wn(5, "کلیتوس"), T_NEJAT = Wn(5, "نجات");
const T_NEYZE = Wn(6, "نیزه");
const T_JAM7 = Wn(7, "جام"), T_TAB = Wn(7, "تب"), T_32 = Wn(7, "۳۲"), T_BABEL = Wn(7, "بابل"), T_MORD7 = Wn(7, "مرد");
const T_CHENGIZ = Wn(8, "چنگیز");
const T_MAMOOR = Wn(9, "مأمور"), T_BESHMORE = Wn(9, "بشمره"), T_BISHTAR = Wn(9, "بیشتر");
const T_AVAZ = Wn(10, "عوض"), T_GONDE = Wn(10, "گنده‌تر");
const T_SOBH = Wn(11, "صبح"), T_BIDAR = Wn(11, "بیدار");
const T_BARGASHT = Wn(12, "برگشت");
const T_EUROPE13 = Wn(13, "اروپا");
const T_20 = Wn(15, "۲۰"), T_TARYAK = Wn(15, "تریاک");
const T_MORDAN = Wn(16, "مردن"), T_NOKAR = Wn(16, "نوکرهاش"), T_TOFANG = Wn(16, "تفنگ");
const T_MAMLEKAT = Wn(17, "مملکت"), T_NURJAHAN = Wn(17, "نورجهان"), T_IRANI = Wn(17, "ایرانی"), T_TEHRAN = Wn(17, "تهران");
const T_MAMLEKATAM = Wn(18, "مملکتم"), T_JAM18 = Wn(18, "جام"), T_KASE = Wn(18, "کاسه"), T_FOROKHTAM = Wn(18, "فروختم");
const T_SHAHZADE = Wn(20, "شاهزاده‌های"), T_KOOR = Wn(20, "کور");
const T_SHARAB21 = Wn(21, "شراب");
const T_31 = Wn(22, "۳۱"), T_KASHAN = Wn(22, "کاشان"), T_MORD22 = Wn(22, "مرد");
const T_ABBAS = Wn(23, "عباس"), T_JAVOON = Wn(23, "جوون");
const T_SHORA = Wn(25, "شورای", 1);
const T_DIR = Wn(26, "دیر"), T_EAGLE = Wn(26, "عقاب"), T_SAR = Wn(26, "سر"), T_LITR = Wn(26, "لیتری");
const T_KAMENT = Wn(27, "کامنتا"), T_DONBAL = Wn(27, "دنبال");
const T_END = E(27) + 0.25;
const TOTAL = Math.max(VO.total, T_END + 2.8);
export const V69_FRAMES = Math.ceil(TOTAL * FPS);

/* ---------- places ---------- */
const C: Record<string, LL> = {
  pella: [22.52, 40.76], granicus: [27.3, 40.2], issus: [36.2, 36.84], gaugamela: [43.3, 36.4], babylon: [44.42, 32.54], susa: [48.25, 32.19],
  persepolis: [52.89, 29.93], bactra: [66.9, 36.75], samarkand: [66.97, 39.65], karakorum: [102.83, 47.2], volga: [47.0, 50.5],
  mohi: [20.9, 47.95], legnica: [16.16, 51.2], vienna: [16.37, 48.2], agra: [78.0, 27.18], lahore: [74.35, 31.55], tehran: [51.39, 35.69],
  isfahan: [51.67, 32.65], kashan: [51.44, 33.98], petersburg: [30.31, 59.94], moscow: [37.62, 55.75],
};
const MONGOL: LL[] = [[44, 42], [40, 46], [38, 48], [40, 52], [45, 56], [52, 57], [60, 56], [70, 55], [80, 54], [90, 52], [100, 52], [110, 50], [111.5, 45], [110, 40], [105, 38], [100, 36], [90, 38], [80, 38], [75, 37], [70, 34], [62, 32], [55, 35], [50, 37], [46, 39]];
const EUROPE: LL[] = [[12.2, 36.5], [12.2, 58], [20, 60], [30, 60.5], [37, 57], [36, 50], [30, 46.5], [28.5, 41.5], [23.5, 36], [15, 37.5]];

/* ---------- camera: a target point at screen (540, sy) with a zoom; holds drift in slowly ---------- */
const YC = 905;
type Cam = { u: number; v: number; Z: number };
const tgt = (ll: LL, ppd: number, sy = YC): Cam => { const Z = ppd * 360; return { u: U(ll[0]), v: V(ll[1]) - (sy - YC) / Z, Z }; };
const fit = (pts: LL[], sy = YC, padX = 110, hMax = 560): Cam => {
  const us = pts.map((p) => U(p[0])), vs = pts.map((p) => V(p[1]));
  const Z = Math.min((SW - 2 * padX) / (Math.max(...us) - Math.min(...us)), hMax / Math.max(1e-6, Math.max(...vs) - Math.min(...vs)));
  return { u: (Math.min(...us) + Math.max(...us)) / 2, v: (Math.min(...vs) + Math.max(...vs)) / 2 - (sy - YC) / Z, Z };
};
const CAM0: Cam = { u: PP.u - (WIDE.x - 540) / WIDE.Z, v: PP.v - (WIDE.y - YC) / WIDE.Z, Z: WIDE.Z };
type Key = Cam & { t: number; e: (x: number) => number };
const KEYS: Key[] = (() => {
  const k: Key[] = [{ ...CAM0, t: 0, e: LIN }];
  const move = (t0: number, t1: number, c: Cam) => {
    const p = k[k.length - 1];
    k.push({ ...p, Z: p.Z * (1 + 0.012 * Math.max(0, t0 - p.t)), t: t0, e: LIN });
    k.push({ ...c, t: t1, e: IO });
  };
  move(S(2) + 0.2, S(2) + 1.3, fit([C.pella, C.persepolis, C.babylon], 960, 90));
  move(S(3) - 0.05, S(3) + 0.9, tgt(C.persepolis, 70, 960));
  move(S(5) - 0.05, S(5) + 1.1, tgt(C.samarkand, 46, 960));
  move(S(7) - 0.05, S(7) + 1.1, tgt(C.babylon, 52, 820));
  move(S(8) + 0.05, S(8) + 1.4, tgt(C.karakorum, 36, 960));
  move(S(12) - 0.1, S(12) + 1.0, { ...tgt([62, 49], 10.8, 900) });
  move(S(14) + 0.05, S(14) + 1.2, tgt([76.2, 29.4], 40, 960));
  move(T_IRANI - 0.3, T_IRANI + 0.6, fit([C.tehran, C.agra, C.lahore], 940, 120));
  move(S(19) + 0.05, S(19) + 1.1, tgt(C.isfahan, 62, 960));
  move(S(22) - 0.05, S(22) + 0.8, fit([C.isfahan, C.kashan], 820, 330, 300));
  move(S(24) + 0.05, S(24) + 1.3, tgt(C.petersburg, 40, 960));
  move(S(27) - 0.15, S(27) + 1.0, CAM0);
  k.push({ ...CAM0, Z: CAM0.Z * 1.04, t: TOTAL, e: LIN });
  return k;
})();
const camAt = (t: number): Cam => {
  let i = 0;
  while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  if (t <= a.t || a === b) return a;
  const u = b.e(cl((t - a.t) / (b.t - a.t)));
  return { u: lerp(a.u, b.u, u), v: lerp(a.v, b.v, u), Z: Math.exp(lerp(Math.log(a.Z), Math.log(b.Z), u)) };
};
type P = { x: number; y: number };
const scrUV = (c: Cam, u: number, v: number): P => ({ x: 540 + (u - c.u) * c.Z, y: YC + (v - c.v) * c.Z });
const scr = (c: Cam, ll: LL) => scrUV(c, U(ll[0]), V(ll[1]));

/* ---------- panels (the map dims behind them) ---------- */
type Win = { a: number; b: number };
const PANEL_FULL: Win[] = [
  { a: T_BAZM - 0.25, b: E(4) + 0.1 }, { a: T_KLIT - 0.25, b: E(6) + 0.1 }, { a: S(9) - 0.1, b: E(10) + 0.1 },
  { a: S(15) - 0.1, b: E(16) + 0.1 }, { a: S(17) - 0.1, b: T_IRANI - 0.1 }, { a: S(18) - 0.05, b: E(18) - 0.15 },
  { a: S(20) - 0.05, b: E(21) + 0.1 }, { a: S(25) - 0.05, b: E(26) + 0.05 },
];
const win = (t: number, w: Win, fi = 0.3, fo = 0.3) => Math.min(ramp(t, w.a, w.a + fi, OUT), 1 - ramp(t, w.b - fo, w.b, IO));
const panelA = (t: number) => Math.max(0, ...PANEL_FULL.map((w) => win(t, w)));
const PX = 40, PY = 600, PW = 1000, PH = 650;

/* ---------- rank cards ---------- */
type King = { n: number; rank: string; name: string; sub: string; img: string; iw: number; ih: number; crop: Crop; a: number; b: number };
const KINGS: King[] = [
  { n: 1, rank: "رتبه اول", name: "اسکندر مقدونی", sub: "پادشاه مقدونیه", img: "v69/footage/s01a.jpg", iw: 3840, ih: 2720, crop: { cx: 0.45, cy: 0.4, z: 0.34 }, a: S(2), b: S(8) - 0.05 },
  { n: 2, rank: "رتبه دوم", name: "اوگتای قاآن", sub: "خان مغول، پسر چنگیز", img: "v69/footage/s05a.jpg", iw: 3176, ih: 4040, crop: { cx: 0.5, cy: 0.42, z: 0.62 }, a: S(8), b: S(14) - 0.05 },
  { n: 3, rank: "رتبه سوم", name: "جهانگیر", sub: "امپراتور گورکانی هند", img: "v69/footage/s08a.jpg", iw: 1125, ih: 1126, crop: { cx: 0.5, cy: 0.45, z: 0.62 }, a: S(14), b: S(19) - 0.05 },
  { n: 4, rank: "رتبه چهارم", name: "شاه صفی", sub: "پادشاه صفوی", img: "v69/footage/s13a.jpg", iw: 973, ih: 1810, crop: { cx: 0.56, cy: 0.34, z: 0.62 }, a: S(19), b: S(24) - 0.05 },
  { n: 5, rank: "رتبه پنجم", name: "پتر کبیر", sub: "تزار روسیه", img: "v69/footage/s15a.jpg", iw: 3840, ih: 4288, crop: { cx: 0.42, cy: 0.3, z: 0.55 }, a: S(24), b: S(27) - 0.1 },
];
const ABBAS2 = { img: "v69/footage/s14a.jpg", iw: 1893, ih: 2316, crop: { cx: 0.45, cy: 0.2, z: 0.45 } as Crop };
const GENGHIS = { img: "v69/footage/s06a.jpg", iw: 2258, ih: 3014 };

const RankCard: React.FC<{ t: number }> = ({ t }) => {
  const K = KINGS.find((k) => t >= k.a - 0.05 && t < k.b + 0.3);
  if (!K) return null;
  const k = ramp(t, K.a - 0.05, K.a + 0.4, OUT) * (1 - ramp(t, K.b - 0.15, K.b + 0.25, IO));
  if (k <= 0.001) return null;
  const nameK = ramp(t, K.a + 0.25, K.a + 0.7, OUT);
  const ab = K.n === 4 ? ramp(t, T_ABBAS - 0.1, T_ABBAS + 0.4, OUT) : 0;
  const gk = K.n === 2 ? ramp(t, T_CHENGIZ - 0.1, T_CHENGIZ + 0.35, OUT) : 0;
  const u = cl((t - K.a) / (K.b - K.a));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 600, opacity: k, transform: `translateY(${(1 - k) * -30}px)` }}>
      <div style={{ position: "absolute", left: 30, top: 150, width: 1020, height: 410, borderRadius: 22, background: "linear-gradient(180deg, rgba(26,15,8,.94), rgba(14,8,5,.9))", border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 24px 60px rgba(0,0,0,.6)" }} />
      <Print src={K.img} iw={K.iw} ih={K.ih} x={66} y={178} w={300} h={354} from={{ ...K.crop, z: K.crop.z * 1.08 }} to={K.crop} u={u} k={1 - ab} rot={-1.5} />
      {ab > 0.001 && <Print src={ABBAS2.img} iw={ABBAS2.iw} ih={ABBAS2.ih} x={66} y={178} w={300} h={354} from={ABBAS2.crop} to={{ ...ABBAS2.crop, z: 0.4 }} u={cl((t - T_ABBAS) / 2)} k={ab} rot={1.5} caption="پسرش: عباس دوم" />}
      {gk > 0.001 && (
        <div style={{ position: "absolute", left: 300, top: 430, width: 120, height: 120, borderRadius: 60, overflow: "hidden", border: `4px solid ${GOLD}`, opacity: gk, transform: `scale(${0.85 + 0.15 * gk})`, boxShadow: "0 10px 24px rgba(0,0,0,.6)" }}>
          <Img src={staticFile(GENGHIS.img)} style={{ position: "absolute", width: 240, left: -60, top: -40 }} />
        </div>
      )}
      {gk > 0.001 && <div dir="rtl" style={{ position: "absolute", left: 300, width: 120, top: 556, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 26, color: GOLD, opacity: gk, textShadow: SHADOW }}>بابا: چنگیز</div>}
      <div dir="rtl" style={{ position: "absolute", left: 420, right: 70, top: 196, textAlign: "right" }}>
        <span style={{ display: "inline-block", background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", color: "#1A0F06", fontFamily: FA_T, fontWeight: 900, fontSize: 40, padding: "6px 24px", borderRadius: 12 }}>{K.rank}</span>
        <div style={{ marginTop: 34, fontFamily: FA_T, fontWeight: 900, fontSize: K.name.length > 10 ? 76 : 92, lineHeight: 1.15, opacity: nameK, transform: `translateY(${(1 - nameK) * 14}px)` }}><span style={goldText}>{K.name}</span></div>
        <div style={{ marginTop: 22, fontFamily: FA_UI, fontWeight: 700, fontSize: 38, color: INK, opacity: nameK * 0.9 }}>{K.sub}</div>
      </div>
    </div>
  );
};

/* ---------- map ---------- */
const BM = { u0: U(MG.LON0), u1: U(MG.LON0 + MG.SPAN), v0: V(MG.LATMAX), v1: V(MG.LATMIN) };
const MapLayer: React.FC<{ cam: Cam; t: number; dim: number }> = ({ cam, t, dim }) => {
  const a = scrUV(cam, BM.u0, BM.v0), b = scrUV(cam, BM.u1, BM.v1);
  const nx = camAt(t + 1 / FPS);
  const vel = Math.hypot((nx.u - cam.u) * cam.Z, (nx.v - cam.v) * cam.Z) + Math.abs(Math.log(nx.Z / cam.Z)) * 900;
  const blur = Math.min(10, Math.max(0, vel - 8) * 0.2) + 3 * dim;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Img src={staticFile("v69/map.jpg")} style={{ position: "absolute", left: a.x, top: a.y, width: b.x - a.x, height: b.y - a.y, maxWidth: "none", filter: `brightness(${(1 - 0.55 * dim).toFixed(3)})${blur > 0.4 ? ` blur(${blur.toFixed(1)}px)` : ""}` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(14,8,5,.55) 100%)" }} />
    </AbsoluteFill>
  );
};

const path = (cam: Cam, pts: LL[], close = false) => pts.map((p, i) => { const s = scr(cam, p); return `${i ? "L" : "M"} ${s.x.toFixed(1)},${s.y.toFixed(1)}`; }).join(" ") + (close ? " Z" : "");
// a gently arched route through the points, drawn to fraction u
const arc = (cam: Cam, pts: LL[], u: number) => {
  const P = pts.map((p) => scr(cam, p));
  const seg: { a: P; c: P; b: P; L: number }[] = [];
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], d = Math.hypot(b.x - a.x, b.y - a.y);
    seg.push({ a, b, c: { x: (a.x + b.x) / 2 + ((a.y - b.y) / d) * d * 0.12, y: (a.y + b.y) / 2 + ((b.x - a.x) / d) * d * 0.12 }, L: d });
  }
  const tot = seg.reduce((s, q) => s + q.L, 0);
  let rem = cl(u) * tot, out = "";
  for (const q of seg) {
    if (rem <= 0) break;
    const f = Math.min(1, rem / q.L), n = Math.max(2, Math.ceil(q.L / 8 * f));
    for (let i = 0; i <= n; i++) {
      const s = (i / n) * f, x = (1 - s) ** 2 * q.a.x + 2 * (1 - s) * s * q.c.x + s * s * q.b.x, y = (1 - s) ** 2 * q.a.y + 2 * (1 - s) * s * q.c.y + s * s * q.b.y;
      out += `${out ? "L" : "M"} ${x.toFixed(1)},${y.toFixed(1)} `;
    }
    rem -= q.L;
  }
  return out;
};

const Chip: React.FC<{ p: P; text: string; k: number; up?: boolean; tone?: "wine" }> = ({ p, text, k, up, tone }) => {
  if (k <= 0.001) return null;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: p.x, top: p.y + (up ? -26 : 26), transform: `translate(-50%, ${up ? "-100%" : "0"}) scale(${0.9 + 0.1 * k})`, opacity: k,
      background: tone === "wine" ? "#5a0f1c" : "#1a0f08", border: `2px solid ${tone === "wine" ? "#d0596b" : GOLD}`, color: INK, whiteSpace: "nowrap",
      fontFamily: FA_UI, fontWeight: 900, fontSize: 34, padding: "6px 18px", borderRadius: 10, boxShadow: "0 8px 20px rgba(0,0,0,.55)",
    }}>{text}</div>
  );
};

/* medallions: «؟» until the king dies, then his portrait */
const MEDALS: { key: string; ll: LL; img: string; iw: number; ih: number; fx: number; fy: number; zoom: number; at: number; name: string }[] = [
  { key: "babylon", ll: C.babylon, img: "v69/footage/s01a.jpg", iw: 3840, ih: 2720, fx: 0.44, fy: 0.34, zoom: 5, at: T_MORD7, name: "اسکندر" },
  { key: "karakorum", ll: C.karakorum, img: "v69/footage/s05a.jpg", iw: 3176, ih: 4040, fx: 0.47, fy: 0.49, zoom: 2.4, at: T_BIDAR, name: "اوگتای" },
  { key: "lahore", ll: C.lahore, img: "v69/footage/s08a.jpg", iw: 1125, ih: 1126, fx: 0.47, fy: 0.36, zoom: 4, at: E(18) - 0.2, name: "جهانگیر" },
  { key: "kashan", ll: C.kashan, img: "v69/footage/s13a.jpg", iw: 973, ih: 1810, fx: 0.6, fy: 0.27, zoom: 6, at: T_MORD22, name: "شاه صفی" },
  { key: "petersburg", ll: C.petersburg, img: "v69/footage/s15a.jpg", iw: 3840, ih: 4288, fx: 0.46, fy: 0.23, zoom: 4.5, at: E(26) - 0.1, name: "پتر" },
];
const Medal: React.FC<{ p: P; m: (typeof MEDALS)[number]; t: number; label: number; s?: number }> = ({ p, m, t, label, s = 1 }) => {
  const r = ramp(t, m.at - 0.05, m.at + 0.45, OUT);
  const R = 36 + 20 * r;
  const D = 2 * R, Wd = D * m.zoom, Hd = (Wd * m.ih) / m.iw;
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, transform: `scale(${s})`, transformOrigin: "0 0" }}>
      <div style={{ position: "absolute", left: -1.5, top: -62 + R, width: 3, height: Math.max(0, 62 - R), background: GOLD }} />
      <div style={{ position: "absolute", left: -6, top: -6, width: 12, height: 12, borderRadius: 6, background: GOLD, border: "2px solid #1a0f08" }} />
      <div style={{ position: "absolute", left: -R, top: -62 - R, width: D, height: D, borderRadius: R, overflow: "hidden", background: "#140b06", border: `4px solid ${GOLD}`, boxSizing: "border-box", boxShadow: "0 6px 16px rgba(0,0,0,.7)" }}>
        {r < 1 && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 46, color: GOLD, opacity: 1 - r }}>؟</div>}
        {r > 0.001 && <Img src={staticFile(m.img)} style={{ position: "absolute", width: Wd, height: Hd, maxWidth: "none", left: R - m.fx * Wd - 4, top: R - m.fy * Hd - 4, opacity: r }} />}
      </div>
      {label > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, top: 10, transform: "translateX(-50%)", opacity: label, whiteSpace: "nowrap", background: "#1a0f08", border: `1.5px solid ${GOLD}`, color: INK, fontFamily: FA_UI, fontWeight: 900, fontSize: 28, padding: "3px 14px", borderRadius: 8 }}>{m.name}</div>
      )}
    </div>
  );
};

const MapMarks: React.FC<{ t: number; cam: Cam; dim: number }> = ({ t, cam, dim }) => {
  const vis = 1 - 0.85 * dim;
  const route1 = ramp(t, S(2) + 0.6, S(2) + 1.8, IO), route2 = ramp(t, S(5) + 0.2, S(5) + 1.2, IO), route3 = ramp(t, S(7) + 0.2, S(7) + 1.2, IO);
  const routeA = 1 - ramp(t, S(8), S(8) + 0.5, IO);
  const mong = Math.min(ramp(t, S(12) + 0.2, S(12) + 0.9), 1 - ramp(t, E(13) - 0.1, E(13) + 0.3, IO));
  const arrows = ramp(t, S(12) + 0.6, T_BARGASHT - 0.1, IO) * (1 - ramp(t, T_BARGASHT, T_BARGASHT + 0.4, IO));
  const back = Math.min(ramp(t, T_BARGASHT, T_BARGASHT + 1.0, IO), 1 - ramp(t, E(13) - 0.1, E(13) + 0.3, IO));
  const eu = Math.min(ramp(t, T_EUROPE13 - 0.25, T_EUROPE13 + 0.3), 1 - ramp(t, E(13), E(13) + 0.35, IO));
  const india = Math.min(ramp(t, S(14) + 0.7, S(14) + 1.3), 1 - ramp(t, E(14) + 0.1, S(15) + 0.2, IO));
  const tehr = Math.min(ramp(t, T_IRANI - 0.05, T_TEHRAN + 0.2, IO), 1 - ramp(t, S(18) - 0.2, S(18) + 0.1, IO));
  const kash = Math.min(ramp(t, S(22) + 0.4, S(22) + 1.0, IO), 1 - ramp(t, E(23), S(24) + 0.3, IO));
  // night over Karakorum, then the morning terminator sweeps west across the map
  const nightA = ramp(t, S(11) - 0.2, S(11) + 0.25) * (1 - ramp(t, E(11) + 0.1, E(11) + 0.5));
  const edge = lerp(SW + 300, -300, ramp(t, T_SOBH - 0.4, T_SOBH + 0.9, IO));
  const ember = scr(cam, C.persepolis);
  const fl = 0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 9.1 + 1);
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, opacity: vis }}>
      <defs>
        <radialGradient id="emb2"><stop offset="0" stopColor="#FFD27A" stopOpacity={0.95} /><stop offset="0.35" stopColor="#FF8A2A" stopOpacity={0.6} /><stop offset="1" stopColor="#FF5A10" stopOpacity={0} /></radialGradient>
        <marker id="ah" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#d0596b" /></marker>
        <marker id="ahg" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={GOLD} /></marker>
      </defs>
      {india > 0.01 && <path d={path(cam, INDIA, true)} fill={`rgba(242,184,96,${0.18 * india})`} stroke={GOLD} strokeWidth={3} opacity={india} />}
      {mong > 0.01 && <path d={path(cam, MONGOL, true)} fill={`rgba(158,34,53,${0.38 * mong})`} stroke="#d0596b" strokeWidth={2.5} opacity={mong} />}
      {eu > 0.01 && <path d={path(cam, EUROPE, true)} fill={`rgba(242,184,96,${0.3 * eu})`} stroke={GOLD} strokeWidth={3} opacity={eu} style={{ filter: "drop-shadow(0 0 12px rgba(242,184,96,.8))" }} />}
      {routeA > 0.01 && (
        <g opacity={routeA} fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(242,184,96,.8))" }}>
          <path d={arc(cam, [C.pella, C.granicus, C.issus, C.gaugamela, C.babylon, C.susa, C.persepolis], route1)} />
          {route2 > 0 && <path d={arc(cam, [C.persepolis, C.bactra, C.samarkand], route2)} />}
          {route3 > 0 && <path d={arc(cam, [C.samarkand, C.babylon], route3)} strokeDasharray="10 10" />}
        </g>
      )}
      {arrows > 0.01 && (
        <g opacity={arrows} fill="none" stroke="#d0596b" strokeWidth={7} strokeLinecap="round" markerEnd="url(#ah)">
          <path d={arc(cam, [C.volga, C.mohi], ramp(t, S(12) + 0.6, S(12) + 1.6, IO))} />
          <path d={arc(cam, [C.volga, C.legnica], ramp(t, S(12) + 0.8, S(12) + 1.8, IO))} />
        </g>
      )}
      {back > 0.01 && <path d={arc(cam, [C.mohi, C.volga, C.karakorum], back)} fill="none" stroke="#d0596b" strokeWidth={5} strokeDasharray="12 9" markerEnd="url(#ah)" opacity={0.9} />}
      {eu > 0.01 && <path d={arc(cam, [C.karakorum, C.vienna], ramp(t, T_EUROPE13 - 0.2, T_EUROPE13 + 0.8, IO))} fill="none" stroke={GOLD} strokeWidth={4} opacity={eu} markerEnd="url(#ahg)" />}
      {tehr > 0.01 && <path d={arc(cam, [C.tehran, C.agra], tehr)} fill="none" stroke={GOLD} strokeWidth={4} style={{ filter: "drop-shadow(0 0 6px rgba(242,184,96,.8))" }} />}
      {kash > 0.01 && <path d={arc(cam, [C.isfahan, C.kashan], kash)} fill="none" stroke={GOLD} strokeWidth={4} />}
      {nightA > 0.01 && <rect x={-600} y={-100} width={Math.max(0, edge + 600)} height={SH + 200} fill="rgba(4,7,22,.62)" opacity={nightA} style={{ filter: "blur(40px)" }} />}
      <circle cx={ember.x} cy={ember.y} r={40 * fl * cl(cam.Z / 6000, 0.6, 1.6)} fill="url(#emb2)" />
      <circle cx={ember.x} cy={ember.y} r={6} fill="#FFE3A0" />
    </svg>
  );
};

const MapLabels: React.FC<{ t: number; cam: Cam; dim: number }> = ({ t, cam, dim }) => {
  const v = 1 - dim;
  const ch = (ll: LL, text: string, a: number, b: number, up = false, tone?: "wine") => {
    const k = Math.min(ramp(t, a - 0.1, a + 0.3, OUT), 1 - ramp(t, b - 0.25, b, IO)) * v;
    return k > 0.01 ? <Chip key={text + a} p={scr(cam, ll)} text={text} k={k} up={up} tone={tone} /> : null;
  };
  return (
    <AbsoluteFill>
      {ch(C.pella, "مقدونیه", S(2) + 0.8, S(3) + 0.2, true)}
      {ch(C.persepolis, "تخت جمشید، ۳۳۰ پ.م", S(3) + 0.5, T_BAZM - 0.2)}
      {ch(C.samarkand, "سمرقند، ۳۲۸ پ.م", S(5) + 0.8, T_KLIT - 0.2)}
      {ch(C.babylon, "بابل", S(7) + 0.9, E(7) + 0.3)}
      {ch(C.karakorum, "قراقوروم، پایتخت مغول", S(8) + 1.1, S(9) - 0.1)}
      {ch(C.karakorum, "۱۲۴۱", T_BIDAR + 0.1, E(11) + 0.3, true)}
      {ch(C.mohi, "مجارستان", S(12) + 1.4, T_BARGASHT + 0.4, false, "wine")}
      {ch(C.legnica, "لهستان", S(12) + 1.6, T_BARGASHT + 0.4, true, "wine")}
      {ch([22, 50], "اروپا", T_EUROPE13, E(13) + 0.3)}
      {ch(C.agra, "آگره", S(14) + 1.1, S(15) - 0.1)}
      {ch(C.tehran, "باباش: تهران", T_TEHRAN - 0.1, S(18) - 0.1, true)}
      {ch(C.agra, "آگره", T_IRANI + 0.4, S(18) - 0.1)}
      {ch(C.isfahan, "اصفهان، پایتخت صفوی", S(19) + 1.0, S(20) - 0.1)}
      {ch(C.kashan, "کاشان", S(22) + 0.7, E(22) + 0.2, true)}
      {ch(C.petersburg, "سن‌پترزبورگ", S(24) + 1.2, S(25) - 0.1)}
    </AbsoluteFill>
  );
};

const Medals: React.FC<{ t: number; cam: Cam; dim: number }> = ({ t, cam, dim }) => {
  const v = 1 - 0.9 * dim;
  const cta = ramp(t, S(27) + 0.4, S(27) + 1.0) * (1 - ramp(t, T_END, T_END + 0.3));
  return (
    <AbsoluteFill style={{ opacity: v }}>
      {MEDALS.map((m) => {
        const lab = Math.max(Math.min(ramp(t, m.at + 0.2, m.at + 0.5), 1 - ramp(t, m.at + 2.2, m.at + 2.6)), cta);
        const p = scr(cam, m.ll);
        return <Medal key={m.key} p={p} m={m} t={t} label={lab} />;
      })}
      {(() => { // Abbas II next to his father
        const k = ramp(t, T_JAVOON - 0.1, T_JAVOON + 0.35, OUT) * (1 - ramp(t, S(24) + 0.2, S(24) + 0.6));
        if (k <= 0.01) return null;
        const p = scr(cam, C.kashan);
        return (
          <div style={{ position: "absolute", left: p.x + 70, top: p.y - 130, width: 76, height: 76, borderRadius: 38, overflow: "hidden", border: `3px solid ${GOLD}`, opacity: k, boxShadow: "0 6px 16px rgba(0,0,0,.7)" }}>
            <Img src={staticFile(ABBAS2.img)} style={{ position: "absolute", width: 76 * 3.6, left: 38 - 0.43 * 76 * 3.6, top: 38 - 0.17 * 76 * 3.6 * (ABBAS2.ih / ABBAS2.iw), maxWidth: "none" }} />
          </div>
        );
      })()}
      {cta > 0.01 && (() => { // the sixth, empty slot for part 2
        const p = { x: 540, y: 380 }, pulse = 0.6 + 0.4 * Math.sin(t * 5);
        return (
          <>
            <div style={{ position: "absolute", left: p.x - 75, top: p.y - 75, width: 150, height: 150, borderRadius: 75, border: `4px dashed ${GOLD}`, opacity: cta, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${34 * pulse}px rgba(242,184,96,.7)`, background: "rgba(20,11,6,.85)", fontFamily: FA_T, fontWeight: 900, fontSize: 80, color: GOLD, boxSizing: "border-box" }}>؟</div>
            <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: p.y + 92, textAlign: "center", opacity: cta, fontFamily: FA_T, fontWeight: 900, fontSize: 52, color: INK, textShadow: SHADOW }}>پادشاه ششم؟</div>
          </>
        );
      })()}
    </AbsoluteFill>
  );
};

/* ---------- panel contents (local box PW x PH) ---------- */
const box = (t: number, w: Win): React.CSSProperties => {
  const k = win(t, w);
  return { position: "absolute", left: PX, top: PY, width: PW, height: PH, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.985 + 0.015 * k})`, overflow: "hidden", borderRadius: 20 };
};
const PanelBg: React.FC<{ t: number }> = ({ t }) => (
  <>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, #2a1709 0%, #140b06 70%, #0d0704 100%)", border: "1.5px solid rgba(242,184,96,.45)", borderRadius: 20, boxSizing: "border-box" }} />
    <Dust t={t} w={PW} h={PH} />
  </>
);

// night at Persepolis: the Tachara photo by torchlight, cups on the stone, Thaïs; then the torch and the fire
const TORCH_EMS = (t0: number): Em[] => Array.from({ length: 4 }, (_, i) => ({ x: 0, y: 0, ign: t0 + i * 0.01, h: 120, w: 34, seed: 900 + i }));
const ROOF_EMS: Em[] = (() => {
  const e: Em[] = [];
  let s = 400;
  for (let x = 40; x <= 960; x += 22) e.push({ x, y: 250 + 20 * Math.sin(x * 0.02), ign: T_PORT + 0.35 + Math.abs(x - 420) / 1400, h: 190 + 90 * rnd(s), w: 40, seed: s++, smoke: x % 66 < 22 });
  for (let x = 330; x <= 520; x += 20) e.push({ x, y: 540, ign: T_PORT + 0.55, h: 260, w: 44, seed: s++ });
  return e;
})();
const NIGHT_TORCHES: Em[] = [[150, 330], [700, 320], [880, 360]].flatMap(([x, y], j) => Array.from({ length: 3 }, (_, i) => ({ x: x + (i - 1) * 8, y, ign: -10, h: 70, w: 22, seed: 700 + j * 5 + i })));
const FeastPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: T_BAZM - 0.25, b: T_200 - 0.05 };
  if (win(t, W0) <= 0.001) return null;
  const th = ramp(t, T_THAIS - 0.15, T_THAIS + 0.35) * (1 - ramp(t, T_MASHAL - 0.3, T_MASHAL, IO));
  const fly = ramp(t, T_PORT - 0.45, T_PORT + 0.4, Easing.bezier(0.3, 0.1, 0.6, 1));
  const torchK = ramp(t, T_MASHAL - 0.2, T_MASHAL + 0.15) * (1 - ramp(t, T_PORT + 0.4, T_PORT + 0.6));
  const tx = lerp(900, 420, fly), ty = lerp(620, 300, fly) - Math.sin(fly * Math.PI) * 180, rot = lerp(-30, 200, fly);
  const fire = ramp(t, T_PORT + 0.35, T_PORT + 1.2, LIN);
  const clink = Math.sin(cl((t - T_BAZM - 0.3) / 0.5) * Math.PI);
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      <Img src={staticFile("v69/footage/s00a.jpg")} style={{ position: "absolute", left: -300 - 30 * cl((t - T_BAZM) / 4), top: -250, width: 1600, height: 1060, maxWidth: "none", filter: `brightness(${lerp(0.62, 0.75, fire)}) sepia(0.55) hue-rotate(-12deg) saturate(1.3)` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,6,16,.6) 0%, rgba(8,6,16,.1) 45%, rgba(14,8,5,.45) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 0.55 + 0.5 * fire, background: "radial-gradient(circle 220px at 150px 330px, rgba(255,140,50,.45), rgba(255,140,50,0)), radial-gradient(circle 220px at 700px 320px, rgba(255,140,50,.45), rgba(255,140,50,0)), radial-gradient(circle 240px at 880px 360px, rgba(255,140,50,.4), rgba(255,140,50,0))" }} />
      <Flames t={t} ems={NIGHT_TORCHES} F={0} w={PW} h={PH} />
      {fire > 0 && <Flames t={t} ems={ROOF_EMS} F={fire} w={PW} h={PH} />}
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        <MetalDefs />
        <rect x={0} y={560} width={PW} height={90} fill="rgba(20,12,8,.85)" />
        <g transform={`translate(240 ${600}) rotate(${4 * clink})`}><Beaker s={0.5} /></g>
        <g transform={`translate(330 ${606}) rotate(${-5 * clink})`}><Beaker s={0.56} metal="silver" /></g>
        <g transform={`translate(130 ${612})`}><Beaker s={0.46} wine={0.6} /></g>
      </svg>
      {torchK > 0.01 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: PW, height: PH, opacity: torchK }}>
          <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}><MetalDefs /><g transform={`translate(${tx} ${ty}) rotate(${rot})`}><TorchStick /></g></svg>
          <Flames t={t} ems={TORCH_EMS(-5).map((e, i) => ({ ...e, x: tx + Math.sin((rot * Math.PI) / 180) * 4 + (i - 1.5) * 6, y: ty - 4 }))} F={0.4} w={PW} h={PH} />
        </div>
      )}
      <Print src="v69/footage/s02a.jpg" iw={394} ih={652} x={640} y={40} w={310} h={470} from={{ cx: 0.5, cy: 0.45, z: 1 }} to={{ cx: 0.5, cy: 0.4, z: 0.9 }} u={cl((t - T_THAIS) / 3)} k={th} rot={2} caption="تائیس، زن یونانی" />
    </div>
  );
};

// 200 years of building vs one night
const TimelinePanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: T_200 - 0.15, b: E(4) + 0.1 };
  if (win(t, W0) <= 0.001) return null;
  const build = ramp(t, T_200 - 0.05, T_SHAB4 - 0.15, LIN);
  const burn = ramp(t, T_SHAB4 - 0.05, T_SHAB4 + 0.55, Easing.bezier(0.4, 0, 0.6, 1));
  const ruin = ramp(t, T_KHAK + 0.1, T_KHAK + 0.6);
  const x0 = 900, x1 = 100, y = 450; // RTL: earlier on the right
  const bx = lerp(x0, x1, build), fx = lerp(x1, x0, burn);
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="stone" x1="0" x2="1"><stop offset="0" stopColor="#6d5a44" /><stop offset="0.4" stopColor="#cdb48c" /><stop offset="0.7" stopColor="#a68c66" /><stop offset="1" stopColor="#5b4a37" /></linearGradient>
          <linearGradient id="burnG" x1="0" x2="1"><stop offset="0" stopColor="#2a211c" /><stop offset="0.85" stopColor="#3a2a20" /><stop offset="1" stopColor="#ff8a2a" /></linearGradient>
        </defs>
        {Array.from({ length: 9 }, (_, i) => {
          const cx = lerp(860, 140, i / 8), grow = cl((build * 9 - i) * 1.2), h = 250 * grow;
          const burnt = fx > cx - 20 ? 1 : 0;
          return (
            <g key={i} opacity={1 - 0.6 * burnt}>
              <rect x={cx - 16} y={y - 30 - h} width={32} height={h} fill={burnt ? "#2e2620" : "url(#stone)"} />
              {grow > 0.98 && <path d={`M ${cx - 30},${y - 30 - h} h 60 l -8,-22 h -44 z`} fill={burnt ? "#2e2620" : "url(#stone)"} />}
              {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={cx - 16} x2={cx + 16} y1={y - 30 - h * f} y2={y - 30 - h * f} stroke="rgba(0,0,0,.18)" />)}
            </g>
          );
        })}
        <rect x={x1} y={y} width={x0 - x1} height={26} rx={13} fill="rgba(242,184,96,.15)" stroke="rgba(242,184,96,.5)" />
        <rect x={bx} y={y} width={x0 - bx} height={26} rx={13} fill={GOLD} />
        {burn > 0 && <rect x={x1} y={y - 4} width={Math.max(0, fx - x1)} height={34} rx={15} fill="url(#burnG)" />}
        <text x={x0} y={y + 74} textAnchor="start" fontFamily={FA_UI} fontWeight={900} fontSize={34} fill={INK} direction="rtl">۵۱۸ پ.م</text>
        <text x={x1} y={y + 74} textAnchor="end" fontFamily={FA_UI} fontWeight={900} fontSize={34} fill={INK} direction="rtl">۳۳۰ پ.م</text>
        <text x={500} y={110} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={84} fill={GOLD} opacity={1 - burn} direction="rtl">{`${FA(Math.round(200 * build))} سال`}</text>
        <text x={500} y={110} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={96} fill="#ff9a4a" opacity={burn} direction="rtl">یه شب!</text>
      </svg>
      {burn > 0 && burn < 1 && <Flames t={t} ems={Array.from({ length: 6 }, (_, i) => ({ x: fx - 10 + i * 6, y: y + 6, ign: T_SHAB4 - 0.1, h: 120, w: 34, seed: 500 + i }))} F={0.6} w={PW} h={PH} />}
      {ruin > 0.01 && <Print src="v69/footage/s00a.jpg" iw={3840} ih={2544} x={150} y={60} w={700} h={470} from={{ cx: 0.5, cy: 0.45, z: 0.55 }} to={{ cx: 0.5, cy: 0.45, z: 0.5 }} u={cl((t - T_KHAK) / 2)} k={ruin} rot={-1} caption="امروز" />}
    </div>
  );
};

const CleitusPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: T_KLIT - 0.25, b: E(6) + 0.1 };
  if (win(t, W0) <= 0.001) return null;
  const u = ramp(t, T_KLIT, E(6), IO);
  const inset = ramp(t, T_NEJAT - 0.2, T_NEJAT + 0.3) * (1 - ramp(t, S(6) - 0.1, S(6) + 0.2, IO));
  const red = ramp(t, T_NEYZE, T_NEYZE + 0.4);
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      <Print src="v69/footage/s03a.jpg" iw={1582} ih={2502} x={300} y={20} w={420} h={600} from={{ cx: 0.5, cy: 0.32, z: 0.95 }} to={{ cx: 0.45, cy: 0.62, z: 0.6 }} u={u} k={1} rot={1} caption="کلیتوس، رفیق اسکندر" />
      <Print src="v69/footage/s04a.jpg" iw={3840} ih={2796} x={20} y={330} w={340} h={230} from={{ cx: 0.5, cy: 0.42, z: 0.6 }} to={{ cx: 0.45, cy: 0.42, z: 0.5 }} u={cl((t - T_NEJAT) / 2)} k={inset} rot={-3} caption="نبرد گرانیکوس" />
      <div style={{ position: "absolute", inset: 0, opacity: red, boxShadow: "inset 0 0 120px rgba(158,34,53,.75)", borderRadius: 20 }} />
    </div>
  );
};

// small lower panel: the cup, the fever, the age
const FeverPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: T_JAM7 - 0.15, b: T_MORD7 + 0.6 };
  const k = win(t, W0);
  if (k <= 0.001) return null;
  const fev = ramp(t, T_TAB - 0.05, T_32, IO);
  const age = Math.round(32 * ramp(t, T_32 - 0.5, T_32 + 0.2, OUT));
  const pts = Array.from({ length: 30 }, (_, i) => { const x = 330 + i * 12, f = i / 29; return `${i ? "L" : "M"} ${x},${200 - (f < fev ? 140 * Math.pow(f / Math.max(fev, 0.01), 1.6) * fev + 8 * Math.sin(i * 1.7) * f : 0)}`; }).join(" ");
  return (
    <div style={{ position: "absolute", left: PX, top: 1000, width: PW, height: 280, opacity: k, transform: `translateY(${(1 - k) * 24}px)`, borderRadius: 18, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(26,15,8,.94), rgba(14,8,5,.94))", border: "1.5px solid rgba(242,184,96,.45)", borderRadius: 18 }} />
      <svg width={PW} height={280} style={{ position: "absolute", inset: 0 }}>
        <MetalDefs />
        <g transform="translate(150 250)"><Beaker s={0.85} wine={1 - 0.6 * fev} /></g>
        <line x1={330} y1={200} x2={690} y2={200} stroke="rgba(251,235,203,.35)" strokeWidth={2} />
        <path d={pts} fill="none" stroke="#e05a5a" strokeWidth={5} strokeLinejoin="round" opacity={fev > 0 ? 1 : 0} />
        <text x={510} y={250} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={34} fill="#e98a8a" direction="rtl" opacity={fev}>تب</text>
        <text x={850} y={170} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={120} fill={GOLD} opacity={ramp(t, T_32 - 0.5, T_32 - 0.3)}>{FA(age)}</text>
        <text x={850} y={235} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={36} fill={INK} direction="rtl" opacity={ramp(t, T_32 - 0.3, T_32)}>سالگی</text>
      </svg>
    </div>
  );
};

// Ögedei: the miniature, the counted cups, the swapped cup
const OgedeiPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: S(9) - 0.1, b: E(10) + 0.1 };
  if (win(t, W0) <= 0.001) return null;
  const mini = 1 - ramp(t, S(10) - 0.1, S(10) + 0.3, IO);
  const ticks = Math.min(4, Math.max(0, Math.floor((t - (T_BESHMORE - 0.7)) / 0.22) + 1));
  const cap = ramp(t, T_BISHTAR - 0.1, T_BISHTAR + 0.3);
  const cups = ramp(t, S(10) + 0.05, S(10) + 0.45);
  const swap = ramp(t, T_AVAZ - 0.15, T_AVAZ + 0.45, IO);
  const big = ramp(t, T_AVAZ + 0.1, T_GONDE + 0.3, OUT);
  const shown = t < S(10) ? ticks : 1;
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      <Print src="v69/footage/s07a.jpg" iw={2472} ih={1724} x={24} y={40} w={620} h={440} from={{ cx: 0.5, cy: 0.5, z: 1 }} to={{ cx: 0.62, cy: 0.5, z: 0.7 }} u={cl((t - S(9)) / 5)} k={mini} rot={-1} caption="جامع‌التواریخ: اوگتای بر تخت" />
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        <MetalDefs />
        {/* the guard's count */}
        <g transform="translate(690 40)" opacity={ramp(t, T_MAMOOR - 0.2, T_MAMOOR + 0.2)}>
          <rect x={0} y={0} width={280} height={430} rx={14} fill="rgba(20,12,7,.9)" stroke="rgba(242,184,96,.5)" />
          <text x={140} y={58} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={36} fill={INK} direction="rtl">شمارش جام‌ها</text>
          {Array.from({ length: shown }, (_, i) => <rect key={i} x={50 + i * 46} y={110} width={12} height={150} rx={4} fill={GOLD} />)}
          <text x={140} y={330} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={96} fill={GOLD}>{FA(shown)}</text>
          <g opacity={cap}><line x1={20} x2={260} y1={95} y2={95} stroke="#e05a5a" strokeWidth={5} strokeDasharray="14 8" /><text x={140} y={400} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={34} fill="#e98a8a" direction="rtl">سقف مجاز</text></g>
        </g>
        {cups > 0.01 && (
          <g opacity={cups}>
            <g transform={`translate(${lerp(330, -200, swap)} 560)`}><Beaker s={0.75} metal="silver" /></g>
            <g transform={`translate(${lerp(900, 330, swap)} 600)`} opacity={swap}><Beaker s={lerp(0.75, 2.1, big)} /></g>
            <g opacity={big}>
              <line x1={600} y1={600} x2={600} y2={600 - 230 * 2.1} stroke={INK} strokeWidth={3} />
              {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={590} x2={612} y1={600 - 230 * 2.1 * f} y2={600 - 230 * 2.1 * f} stroke={INK} strokeWidth={3} />)}
              <line x1={580} x2={620} y1={600 - 230 * 0.75} y2={600 - 230 * 0.75} stroke="#9aa0a6" strokeWidth={3} strokeDasharray="6 5" />
              <text x={600} y={60} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={50} fill={GOLD} direction="rtl">چند برابر!</text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};

// Jahangir: his memoir, twenty cups a day, opium on top; his brothers; the gun barrel
const POS20 = Array.from({ length: 20 }, (_, i) => ({ x: 500 + (i % 5) * 96, y: 150 + Math.floor(i / 5) * 106 }));
const JahangirPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: S(15) - 0.1, b: E(16) + 0.1 };
  if (win(t, W0) <= 0.001) return null;
  const p1 = 1 - ramp(t, S(16) - 0.15, S(16) + 0.2, IO);
  const n20 = 20 * ramp(t, T_20 - 0.2, T_20 + 1.0, LIN);
  const op = ramp(t, T_TARYAK - 0.1, T_TARYAK + 0.35);
  const bro = ramp(t, S(16) - 0.05, S(16) + 0.35) * (1 - ramp(t, T_NOKAR - 0.2, T_NOKAR + 0.2, IO));
  const grey = ramp(t, T_MORDAN - 0.05, T_MORDAN + 0.5);
  const gun = ramp(t, T_NOKAR - 0.05, T_NOKAR + 0.4);
  const cut = ramp(t, T_TOFANG - 0.1, T_TOFANG + 0.4);
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      {p1 > 0.001 && (
        <div style={{ position: "absolute", inset: 0, opacity: p1 }}>
          <Print src="v69/footage/s10a.jpg" iw={1427} ih={2084} x={26} y={30} w={380} h={540} from={{ cx: 0.5, cy: 0.5, z: 1 }} to={{ cx: 0.5, cy: 0.4, z: 0.8 }} u={cl((t - S(15)) / 4)} k={1} rot={-1.5} caption="جهانگیرنامه، خاطرات خودش" />
          <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
            <MetalDefs />
            {POS20.map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y + 70}) `} opacity={cl(n20 - i)}><Beaker s={0.3} wine={1} /></g>)}
            <text x={690} y={620} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={52} fill={GOLD} direction="rtl" opacity={ramp(t, T_20, T_20 + 0.4)}>{`${FA(Math.round(n20))} پیاله در روز`}</text>
            <g transform="translate(910 430) scale(0.62)" opacity={op}><Poppy /></g>
            <text x={900} y={360} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={38} fill="#e9c8ff" direction="rtl" opacity={op}>+ تریاک</text>
          </svg>
        </div>
      )}
      <Print src="v69/footage/s16a.jpg" iw={802} ih={1260} x={130} y={40} w={330} h={470} from={{ cx: 0.55, cy: 0.5, z: 0.8 }} to={{ cx: 0.55, cy: 0.48, z: 0.72 }} u={cl((t - S(16)) / 3)} k={bro} rot={-2} grey={grey} caption="مراد" />
      <Print src="v69/footage/s12a.jpg" iw={536} ih={900} x={540} y={40} w={330} h={470} from={{ cx: 0.5, cy: 0.35, z: 0.9 }} to={{ cx: 0.5, cy: 0.32, z: 0.8 }} u={cl((t - S(16)) / 3)} k={bro} rot={2} grey={grey} caption="دانیال" />
      {grey > 0.01 && bro > 0.01 && <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 570, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 48, color: "#e98a8a", opacity: grey * bro }}>هر دو: الکل</div>}
      {gun > 0.01 && (
        <svg width={PW} height={PH} style={{ position: "absolute", inset: 0, opacity: gun }}>
          <MetalDefs />
          <g transform={`translate(${lerp(140, 80, gun)} 250) scale(1.02)`}><Musket t={t} cut={cut} /></g>
          <text x={650} y={200} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={40} fill={GOLD} direction="rtl" opacity={cut}>عرقِ قاچاق، توی لوله</text>
        </svg>
      )}
    </div>
  );
};

// the kingdom passes to Nur Jahan: the royal seal moves from his picture to hers
const NurPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: S(17) - 0.1, b: T_IRANI - 0.1 };
  if (win(t, W0) <= 0.001) return null;
  const nur = ramp(t, T_NURJAHAN - 0.6, T_NURJAHAN);
  const m = ramp(t, T_MAMLEKAT - 0.1, T_NURJAHAN - 0.1, IO);
  const dim = ramp(t, S(17), T_MAMLEKAT, LIN);
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      <Print src="v69/footage/s09a.jpg" iw={1171} ih={1800} x={30} y={40} w={400} h={540} from={{ cx: 0.5, cy: 0.5, z: 0.75 }} to={{ cx: 0.5, cy: 0.5, z: 0.65 }} u={cl((t - S(17)) / 4)} k={1} rot={-1.5} dark={0.5 * dim} caption="جهانگیر" />
      <Print src="v69/footage/s11a.jpg" iw={1875} ih={2500} x={570} y={40} w={400} h={540} from={{ cx: 0.5, cy: 0.52, z: 0.55 }} to={{ cx: 0.5, cy: 0.52, z: 0.48 }} u={cl((t - T_NURJAHAN) / 3)} k={nur} rot={1.5} caption="نورجهان" />
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        <MetalDefs />
        <g transform={`translate(${lerp(230, 770, m)} ${520 - Math.sin(m * Math.PI) * 140}) rotate(${m * 30})`} opacity={ramp(t, T_MAMLEKAT - 0.2, T_MAMLEKAT + 0.1)}><Seal r={64} /></g>
      </svg>
    </div>
  );
};

const ScalePanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: S(18) - 0.05, b: E(18) - 0.15 };
  if (win(t, W0) <= 0.001) return null;
  const L = ramp(t, T_MAMLEKATAM - 0.1, T_MAMLEKATAM + 0.3), R = ramp(t, T_JAM18 - 0.1, T_JAM18 + 0.3);
  const tilt = lerp(-7 * L, 9, ramp(t, T_FOROKHTAM - 0.2, T_FOROKHTAM + 0.5, OUT));
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        <MetalDefs />
        <g transform="translate(500 130) scale(1.05)"><Balance tilt={tilt} left={L} right={R} /></g>
        <text x={500} y={70} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={46} fill={GOLD} direction="rtl" opacity={ramp(t, T_KASE, T_KASE + 0.3)}>یه جام شراب + یه کاسه آش</text>
      </svg>
    </div>
  );
};

// Safi: the family tree loses its princes; then he sits down to drink
const TREE = (() => {
  const nodes: { x: number; y: number; p: number; safi?: boolean }[] = [{ x: 500, y: 90, p: -1 }];
  [260, 740].forEach((x) => nodes.push({ x, y: 230, p: 0 }));
  [[150, 1], [300, 1], [430, 1], [600, 2], [760, 2], [880, 2]].forEach(([x, p], i) => nodes.push({ x, y: 380, p, safi: i === 2 }));
  [[110, 3], [210, 3], [330, 4], [560, 6], [680, 7], [820, 8], [930, 8]].forEach(([x, p]) => nodes.push({ x, y: 520, p }));
  return nodes;
})();
const SafiPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: S(20) - 0.05, b: E(21) + 0.1 };
  if (win(t, W0) <= 0.001) return null;
  const tree = 1 - ramp(t, S(21) - 0.15, S(21) + 0.2, IO);
  const grow = ramp(t, S(20) + 0.1, T_SHAHZADE + 0.4, IO);
  const victims = TREE.map((n, i) => ({ n, i })).filter(({ n, i }) => i > 0 && !n.safi);
  const sat = ramp(t, S(21) - 0.1, S(21) + 0.3);
  const cups = 6 * ramp(t, T_SHARAB21 - 0.2, E(21) + 0.1, LIN);
  const yrs = Math.round(13 * ramp(t, T_SHARAB21 - 0.1, E(21) + 0.1, LIN));
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      {tree > 0.001 && (
        <svg width={PW} height={PH} style={{ position: "absolute", inset: 0, opacity: tree }}>
          {TREE.map((n, i) => (n.p >= 0 ? <path key={i} d={`M ${TREE[n.p].x},${TREE[n.p].y + 34} C ${TREE[n.p].x},${(TREE[n.p].y + n.y) / 2} ${n.x},${(TREE[n.p].y + n.y) / 2} ${n.x},${n.y - 34}`} stroke="rgba(242,184,96,.6)" strokeWidth={3} fill="none" opacity={cl(grow * 3 - n.y / 260)} /> : null))}
          {TREE.map((n, i) => {
            const vi = victims.findIndex((v) => v.i === i);
            const hit = vi >= 0 ? ramp(t, T_KOOR - 0.5 + vi * 0.14, T_KOOR - 0.3 + vi * 0.14) : 0;
            const a = cl(grow * 3 - n.y / 260);
            return (
              <g key={i} opacity={a} transform={`translate(${n.x} ${n.y})`}>
                <circle r={n.safi ? 44 : 32} fill={n.safi ? "#3a2408" : "#22150b"} stroke={n.safi ? GOLD : `rgba(242,184,96,${0.8 - 0.55 * hit})`} strokeWidth={n.safi ? 4 : 2.5} />
                <text y={n.safi ? 12 : 10} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={n.safi ? 30 : i === 0 ? 22 : 20} fill={n.safi ? GOLD : `rgba(251,235,203,${1 - 0.6 * hit})`} direction="rtl">{n.safi ? "صفی" : i === 0 ? "عباس اول" : "شاهزاده"}</text>
                {hit > 0 && <line x1={-38} y1={-38 + 0 * hit} x2={-38 + 76 * hit} y2={38 * (2 * hit - 1)} stroke="#e05a5a" strokeWidth={5} strokeLinecap="round" />}
                {n.safi && <path d="M -26,-50 L -18,-70 L -8,-56 L 0,-76 L 8,-56 L 18,-70 L 26,-50 Z" fill={GOLD} />}
              </g>
            );
          })}
        </svg>
      )}
      {sat > 0.001 && (
        <div style={{ position: "absolute", inset: 0, opacity: sat }}>
          <Print src="v69/footage/s13a.jpg" iw={973} ih={1810} x={330} y={20} w={340} h={480} from={{ cx: 0.5, cy: 0.3, z: 0.95 }} to={{ cx: 0.5, cy: 0.25, z: 0.8 }} u={cl((t - S(21)) / 2)} k={1} dark={ramp(t, S(21), E(21) + 0.2, LIN) * 0.8} caption="شاه صفی" />
          <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
            <MetalDefs />
            {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${190 + i * 125} 640)`} opacity={cl(cups - i)}><Beaker s={0.42} wine={1 - (i % 3) * 0.3} /></g>)}
            <text x={880} y={120} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={80} fill={GOLD} opacity={ramp(t, T_SHARAB21, T_SHARAB21 + 0.3)}>{FA(yrs)}</text>
            <text x={880} y={170} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK} direction="rtl" opacity={ramp(t, T_SHARAB21, T_SHARAB21 + 0.3)}>سال پای شراب</text>
          </svg>
        </div>
      )}
    </div>
  );
};

const AgePanel: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(ramp(t, T_31 - 0.4, T_31), 1 - ramp(t, T_MORD22 + 0.6, T_MORD22 + 0.9, IO));
  if (k <= 0.001) return null;
  const age = Math.round(31 * ramp(t, T_31 - 0.5, T_31 + 0.2, OUT));
  return (
    <div dir="rtl" style={{ position: "absolute", left: 340, width: 400, top: 1040, height: 220, opacity: k, borderRadius: 18, background: "rgba(20,12,7,.92)", border: "1.5px solid rgba(242,184,96,.5)", textAlign: "center" }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 120, color: GOLD, lineHeight: 1.25 }}>{FA(age)}</div>
      <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: INK, marginTop: -10 }}>سالگی، کاشان</div>
    </div>
  );
};

// Peter: the decree; the watch, the eagle cup emptied in one breath, 1.5 litres
const PeterPanel: React.FC<{ t: number }> = ({ t }) => {
  const W0: Win = { a: S(25) - 0.05, b: E(26) + 0.05 };
  if (win(t, W0) <= 0.001) return null;
  const dec = 1 - ramp(t, S(26) - 0.15, S(26) + 0.2, IO);
  const seal = ramp(t, T_SHORA - 0.05, T_SHORA + 0.3, Easing.bezier(0.6, 0, 0.9, 1));
  const watch = ramp(t, T_DIR - 0.4, T_DIR) * (1 - ramp(t, T_EAGLE - 0.3, T_EAGLE + 0.1, IO));
  const cup = ramp(t, T_EAGLE - 0.25, T_EAGLE + 0.25);
  const level = 1 - ramp(t, T_SAR - 0.05, T_SAR + 0.7, IO);
  const btl = ramp(t, T_LITR - 0.45, T_LITR);
  return (
    <div style={box(t, W0)}>
      <PanelBg t={t} />
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        <MetalDefs />
        {dec > 0.001 && <g opacity={dec} transform="translate(180 60)"><Decree seal={seal} t={t} /></g>}
        {watch > 0.001 && (
          <g opacity={watch} transform="translate(500 330)">
            <Watch u={ramp(t, T_DIR - 0.4, T_DIR + 0.6, LIN)} />
            <text x={0} y={200} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={60} fill="#e98a8a" direction="rtl">دیر!</text>
          </g>
        )}
        {cup > 0.001 && (
          <g opacity={cup}>
            <g transform={`translate(${lerp(500, 400, btl)} 600) scale(1.2)`}><EagleCup level={level} cut={ramp(t, T_EAGLE + 0.1, T_EAGLE + 0.4)} /></g>
            <text x={lerp(500, 400, btl)} y={70} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={48} fill={GOLD} direction="rtl">جام عقاب</text>
            <g opacity={btl} transform="translate(800 600) scale(1.1)"><Bottle fill={1} /></g>
            <text x={800} y={180} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={50} fill={GOLD} direction="rtl" opacity={btl}>{"۱٫۵ لیتر"}</text>
          </g>
        )}
      </svg>
    </div>
  );
};

/* ---------- captions (from rank 1 on; the hook has its own) ---------- */
const KW = ["اسکندر", "مقدونی", "تخت", "جمشید", "شراب‌خوری", "تائیس", "انتقام", "آتن", "مست", "مشعل", "۲۰۰", "شب", "خاکستر", "سمرقند", "کلیتوس", "نجات", "نیزه", "کشتش", "تب", "۳۲", "بابل",
  "اوگتای", "قاآن", "چنگیز", "مأمور", "بشمره", "گنده‌تر", "بیدار", "اروپا", "مستیِ", "جهانگیر", "هند", "۲۰", "پیاله", "تریاک", "الکل", "تفنگ", "نورجهان", "ایرانی", "تهران", "جام", "آش",
  "صفی", "صفوی", "کور", "بکشن", "شراب", "۳۱", "کاشان", "عباس", "پتر", "کبیر", "روسیه", "مست‌ها", "دیر", "عقاب", "یک", "نیم", "لیتری", "کامنتا", "دنبال", "اول", "دوم", "سوم", "چهارم", "پنجم"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
type Chunk = { words: { w: string; s: number; e: number; kw: boolean }[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  LINES.slice(2).forEach((ln) => {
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
const Captions: React.FC<{ t: number }> = ({ t }) => {
  if (t > T_END) return null;
  const i = CHUNKS.findIndex((c, k) => t >= c.s - 0.08 && t < (CHUNKS[k + 1] ? Math.min(CHUNKS[k + 1].s - 0.08, c.e + 0.5) : c.e + 0.3));
  if (i < 0) return null;
  const c = CHUNKS[i];
  const k = cl((t - c.s + 0.08) / 0.14);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top: 1330, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 64, lineHeight: 1.35, transform: `translateY(${(1 - k) * 16}px) scale(${0.96 + 0.04 * k})`, opacity: k }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        return <span key={j} style={{ color: w.kw ? (on ? GOLD : "rgba(242,184,96,.55)") : on ? "#fff" : "rgba(255,255,255,.55)", textShadow: SHADOW, margin: "0 8px", display: "inline-block" }}>{w.w.replace(/[ً-ْ]/g, "").replace(/[«»:…!؛]/g, "").replace(/[،.]$/, "")}</span>;
      })}
    </div>
  );
};

/* ---------- the end card ---------- */
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, T_END, T_END + 0.5, OUT);
  if (k <= 0.001) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(14,8,5,${0.97 * k})` }}>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 40, color: INK, opacity: 0.85 }}>فکت‌های سمی تاریخ</div>
        <div style={{ marginTop: 30, fontFamily: FA_T, fontWeight: 900, fontSize: 104, lineHeight: 1.2 }}><span style={goldText}>پارت بعد کیه؟</span></div>
        <div style={{ marginTop: 40, display: "flex", justifyContent: "center", gap: 22 }}>
          {MEDALS.map((m, i) => {
            const kk = ramp(t, T_END + 0.2 + i * 0.08, T_END + 0.55 + i * 0.08);
            const Wd = 120 * m.zoom, Hd = (Wd * m.ih) / m.iw;
            return (
              <div key={m.key} style={{ width: 120, height: 120, borderRadius: 60, overflow: "hidden", position: "relative", border: `4px solid ${GOLD}`, opacity: kk, boxSizing: "border-box" }}>
                <Img src={staticFile(m.img)} style={{ position: "absolute", width: Wd, height: Hd, maxWidth: "none", left: 60 - m.fx * Wd - 4, top: 60 - m.fy * Hd - 4 }} />
              </div>
            );
          })}
          <div style={{ width: 120, height: 120, borderRadius: 60, border: `4px dashed ${GOLD}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 60, color: GOLD, opacity: ramp(t, T_END + 0.7, T_END + 1.0) }}>؟</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- composition ---------- */
export const V69: React.FC<{ silent?: boolean; times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / FPS;
  if (t < S(2)) return <HookScene t={t} />;
  const cam = camAt(t);
  const dim = panelA(t);
  const cta = ramp(t, S(27) + 0.3, S(27) + 0.8);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <MapLayer cam={cam} t={t} dim={dim} />
      <MapMarks t={t} cam={cam} dim={dim} />
      <MapLabels t={t} cam={cam} dim={dim} />
      <Medals t={t} cam={cam} dim={dim} />
      <FeastPanel t={t} />
      <TimelinePanel t={t} />
      <CleitusPanel t={t} />
      <FeverPanel t={t} />
      <OgedeiPanel t={t} />
      <JahangirPanel t={t} />
      <NurPanel t={t} />
      <ScalePanel t={t} />
      <SafiPanel t={t} />
      <AgePanel t={t} />
      <PeterPanel t={t} />
      <RankCard t={t} />
      <Title t={t} />
      <CommentBox k={cta * (1 - ramp(t, T_END, T_END + 0.3))} t={t} />
      <FollowBtn k={ramp(t, T_DONBAL - 0.3, T_DONBAL) * (1 - ramp(t, T_END, T_END + 0.3))} press={ramp(t, T_DONBAL + 0.35, T_DONBAL + 0.6)} />
      <Captions t={t} />
      <EndCard t={t} />
    </AbsoluteFill>
  );
};

/* ---------- check frames (cut from the cloud render; kept for local stills if ever needed) ---------- */
export const V69_LOOK: number[] = [
  S(2) + 0.6, S(2) + 1.6, T_BAZM + 0.5, T_THAIS + 0.6, T_PORT + 0.2, T_PORT + 1.0, T_200 + 0.8, T_SHAB4 + 0.4, T_KHAK + 0.6, T_SAMAR + 0.4, T_KLIT + 0.6, T_NEJAT + 0.5, T_NEYZE + 0.5,
  T_TAB + 0.3, T_32 + 0.3, T_MORD7 + 0.5, T_CHENGIZ + 0.5, T_MAMOOR + 0.6, T_BISHTAR + 0.4, T_GONDE + 0.3, T_SOBH + 0.2, T_BIDAR + 0.5, S(12) + 1.6, T_BARGASHT + 0.6, T_EUROPE13 + 0.5,
  S(14) + 1.4, T_20 + 1.0, T_TARYAK + 0.4, T_MORDAN + 0.5, T_TOFANG + 0.6, T_MAMLEKAT + 0.5, T_TEHRAN + 0.3, T_FOROKHTAM + 0.4, S(19) + 1.3, T_KOOR + 0.6, T_SHARAB21 + 0.6, T_31 + 0.3,
  T_JAVOON + 0.4, S(24) + 1.4, T_SHORA + 0.4, T_DIR + 0.3, T_SAR + 0.5, T_LITR + 0.3, T_KAMENT + 0.3, T_DONBAL + 0.8, T_END + 1.2,
];
