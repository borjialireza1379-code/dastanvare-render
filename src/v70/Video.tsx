import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import {
  FPS, SW, SH, FA_T, FA_UI, GOLD, INK, BG, RED, cl, OUT, IO, SOFT, LIN, ramp, win, lerp, rnd, norm, FA, SHADOW, goldText, redText,
  LINES, S, E, Wn, T_END, TOTAL, FRAMES, C, IRAN, RIVERS, CALIPH, tgt, fit, scr, degPx, camFrom, MapLayer, path, arcPts, along, ptsD,
  coverBox, lerpCrop, Pic, Print, Chip, Dust,
} from "./base";
import type { LL, Cam, Key, P, Crop } from "./base";
import { ToonHook, HOOK_END } from "./Hook";
import { BloodSmear, Scroll, CoinStack, Bars, Flame, Altar, Smoke, Blade, FollowBtn, DirhamPhoto, Counter, SofrehDefs } from "./parts";

// v70 «بابک خرمدین» (Agarlogy): the user's narration, unchanged; a story told on the map.
// Red = Babak's Khurramites (and blood), black ink = the Abbasid caliphate (black banners). Archive art (PD) + real photos of the fort
// (CC BY-SA) + realistic coded objects; no cartoon, no gore: the violence is told with a red smear, a blade and a cut to black.
export const V70_FPS = FPS, V70_FRAMES = FRAMES;

/* ---------- word times ---------- */
const T_MALID = Wn(0, "مالید");
const T_20 = Wn(1, "۲۰"), T_BAGHDAD = Wn(1, "بغداد"), T_BIKHAB = Wn(1, "بی");
const T_AKHAR2 = Wn(2, "آخر");
const T_AZ = Wn(4, "آذربایجان"), T_BABAK4 = Wn(4, "بابک"), T_MARDOM = Wn(4, "مردم"), T_JAM = Wn(4, "جمع"), T_SORKH = Wn(4, "سرخ");
const T_SJ = Wn(5, "سرخ‌جامگان");
const T_GHALE = Wn(6, "قلعه"), T_SAKHRE = Wn(6, "صخره"), T_BAZ = Wn(6, "بذ"), T_RAH = Wn(6, "راه"), T_BARIK = Wn(6, "باریک");
const T_MAMUN7 = Wn(7, "مأمون"), T_LASH7 = Wn(7, "لشکر"), T_SHEK7 = Wn(7, "شکست");
const T_FER8 = Wn(8, "فرستاد"), T_SHEK8 = Wn(8, "شکست");
const T_GOM = Wn(9, "گم");
const T_MORD10 = Wn(10, "مرد"), T_VASIAT = Wn(10, "وصیتش"), T_MOTASEM10 = Wn(10, "معتصم"), T_KAR = Wn(10, "کار");
const T_ARAB = Wn(11, "عرب"), T_IRANI1 = Wn(11, "ایرانی"), T_FERESTAD11 = Wn(11, "فرستاد"), T_IRANI2 = Wn(11, "ایرانی", 1);
const T_OSRU = Wn(12, "اسروشنه"), T_ASIA = Wn(12, "آسیای");
const T_GH13 = Wn(13, "قلعه"), T_JADDE = Wn(13, "جاده"), T_DOOR = Wn(13, "دور"), T_TANG = Wn(13, "تنگ");
const T_837 = Wn(14, "۸۳۷"), T_SOGHUT = Wn(14, "سقوط");
const T_MAKHFI = Wn(15, "مخفی"), T_ARAS = Wn(15, "ارس"), T_RAFT = Wn(15, "رفت"), T_SAHL15 = Wn(15, "سهل");
const T_BOLAND = Wn(16, "بلند");
const T_SHAB17 = Wn(17, "شب"), T_PEYK = Wn(17, "پیک"), T_AFSHIN17 = Wn(17, "افشین");
const T_ZENDE = Wn(18, "زنده"), T_DO = Wn(18, "دو"), T_DERHAM = Wn(18, "درهم");
const T_SHEKAR = Wn(19, "شکار"), T_SARBAZ = Wn(19, "سربازای"), T_DARRE = Wn(19, "دره"), T_MONT = Wn(19, "منتظرش");
const T_MANO = Wn(20, "منو"), T_ARZOON = Wn(20, "ارزون"), T_POOL = Wn(20, "پول"), T_BISH = Wn(20, "بیشتر");
const T_SAMARRA21 = Wn(21, "سامرا"), T_PAYTAKHT = Wn(21, "پایتخت");
const T_FIL = Wn(22, "فیل"), T_HAME = Wn(22, "همه");
const T_CHESHM = Wn(23, "چشم"), T_JALLAD = Wn(23, "جلاد"), T_BORID = Wn(23, "برید");
const T_MALID24 = Wn(24, "مالید");
const T_KHOON25 = Wn(25, "خون"), T_ZARD = Wn(25, "زرد"), T_NEMI = Wn(25, "نمی‌خوام"), T_TARS = Wn(25, "ترس"), T_PARIDE = Wn(25, "پریده");
const T_SARESH = Wn(26, "سرشو"), T_KHORASAN = Wn(26, "خراسان"), T_TANESH = Wn(26, "تنشو"), T_DAR = Wn(26, "دار");
const T_DOSAL = Wn(28, "دو"), T_ZENDAN = Wn(28, "زندان");
const T_PENHOONI = Wn(29, "پنهونی"), T_AYIN = Wn(29, "آیین");
const T_GHAZA = Wn(30, "غذا"), T_GOSHNEGI = Wn(30, "گشنگی"), T_MORD30 = Wn(30, "مرد");
const T_KALEYBAR = Wn(31, "کلیبر");
const T_DONBAL = Wn(32, "دنبال");

/* ---------- archive pictures ---------- */
const IMG = {
  safavid: { src: "v70/footage/s22a.jpg", iw: 2482, ih: 3200 },     // Afshin and Babak arriving at Samarra (Tarikhnama of Bal'ami, Safavid, 16th c.)
  tarikh: { src: "v70/footage/s13a.jpg", iw: 600, ih: 896 },        // Babak parleys with the Afshin (Tarikhnama of Bal'ami, 14th c.)
  mamun: { src: "v70/footage/s07a.jpg", iw: 1300, ih: 564 },        // Skylitzes Matritensis: Ma'mun
  caliph: { src: "v70/footage/s11a.jpg", iw: 1083, ih: 1600 },      // Nigaristan: in the palace of the Abbasid caliph
  mural: { src: "v70/footage/s12a.jpg", iw: 1188, ih: 826 },        // Bunjikat (Ushrusana) wall painting
  rock: { src: "v70/footage/s06a.jpg", iw: 3840, ih: 5760 },        // Babak Fort on its rock (CC BY-SA 4.0)
  path: { src: "v70/footage/s06b.jpg", iw: 3840, ih: 2560 },        // the narrow path (CC BY-SA 4.0)
  today: { src: "v70/footage/s31a.jpg", iw: 3840, ih: 2390 },       // the fort today (CC BY-SA 4.0)
  banquet: { src: "v70/footage/s16a.jpg", iw: 1452, ih: 1860 },     // Banquet at King Ghiyath al-Din's palace (Nigaristan)
};
type Im = (typeof IMG)[keyof typeof IMG];

/* ---------- the map camera ---------- */
const FORT_ZOOM = 9000;
const KEYS: Key[] = (() => {
  const L1CAM = fit([C.baghdad, C.badh, C.samarra], 1060, 230, 560);
  const k: Key[] = [{ ...L1CAM, t: 0, e: LIN }];
  const move = (t0: number, t1: number, c: Cam, e: (x: number) => number = IO, drift = 0.012) => {
    const p = k[k.length - 1];
    k.push({ ...p, Z: p.Z * (1 + drift * Math.max(0, t0 - p.t)), t: t0, e: LIN });
    k.push({ ...c, t: t1, e });
  };
  const IRANBOX = fit([...IRAN, C.baghdad], 1010, 60, 820);
  move(S(3) - 0.15, S(3) + 0.85, IRANBOX);
  move(S(4) - 0.05, T_AZ + 0.35, tgt(C.badh, 230, 1010));
  move(S(6) - 0.05, T_SAKHRE - 0.08, tgt(C.badh, FORT_ZOOM, 960), Easing.bezier(0.55, 0, 0.12, 1), 0.05);
  move(E(6) - 0.05, S(7) + 0.75, fit([C.baghdad, C.badh], 1080, 230, 620), Easing.bezier(0.3, 0, 0.2, 1), 0);
  move(S(9) - 0.15, S(9) + 0.85, tgt(C.badh, 250, 1000));
  move(S(11) - 0.15, S(11) + 0.9, fit([C.samarra, C.badh, C.ush], 1050, 170, 560));
  move(S(12) - 0.05, S(12) + 0.9, tgt(C.ush, 80, 1020, 800));
  move(T_ASIA - 0.15, T_ASIA + 0.75, fit([C.ush, C.badh], 1020, 130, 480));
  move(S(13) - 0.1, S(13) + 0.95, tgt(C.badh, 270, 1000));
  move(S(14) + 0.4, S(14) + 1.6, tgt(C.badh, 1100, 1000), IO, 0.004);
  move(S(15) + 0.05, S(15) + 1.05, fit([C.badh, C.sahl, C.camp, [46.55, 39.3]], 1040, 230, 620));
  move(S(16) - 0.05, S(16) + 0.8, tgt(C.sahl, 520, 1020));
  move(S(17) - 0.15, S(17) + 0.9, fit([C.sahl, C.camp], 1000, 300, 560));
  move(S(19) - 0.1, S(19) + 0.9, tgt([46.89, 39.6], 900, 1010));
  move(S(21) - 0.15, S(21) + 0.95, fit([C.badh, C.samarra, C.baghdad], 1050, 220, 640));
  move(E(25) - 0.6, E(25) - 0.55, fit([C.samarra, C.nishapur], 1000, 130, 520), LIN, 0);
  move(S(27) - 0.1, E(27) + 0.4, fit([C.samarra, C.nishapur, C.badh], 1010, 110, 560));
  move(S(28) + 0.1, S(28) + 1.0, tgt(C.samarra, 120, 1080));
  k.push({ ...k[k.length - 1], Z: k[k.length - 1].Z * 1.06, t: TOTAL, e: LIN });
  return k;
})();
const camAt = camFrom(KEYS);

/* ---------- what fills the screen ---------- */
// full-screen pictures (the map is skipped while one of them is fully opaque)
const HOOK_A: Crop = { cx: 0.61, cy: 0.56, z: 0.443 }, HOOK_B: Crop = { cx: 0.603, cy: 0.545, z: 0.36 };
const CARD_BABAK: Crop = { cx: 0.602, cy: 0.535, z: 0.14 };
const SHRINK0 = S(1) - 0.04, SHRINK1 = S(1) + 0.8;
const hookCrop = (t: number) => lerpCrop(HOOK_A, HOOK_B, ramp(t, 0, SHRINK0, SOFT));
const L24A: Crop = { cx: 0.6, cy: 0.55, z: 0.4 }, L24B: Crop = { cx: 0.602, cy: 0.54, z: 0.32 };
const l24Crop = (t: number) => lerpCrop(L24A, L24B, ramp(t, S(24), E(25), SOFT));
type FS = { a: number; b: number; fi: number; fo: number; im: Im; c0: Crop; c1: Crop; e?: (x: number) => number };
const FULL: FS[] = [
  { a: T_SAKHRE - 0.32, b: T_RAH + 0.25, fi: 0.32, fo: 0.25, im: IMG.rock, c0: { cx: 0.6, cy: 0.7, z: 0.5 }, c1: { cx: 0.6, cy: 0.33, z: 0.46 } },
  { a: T_RAH - 0.05, b: E(6) + 0.35, fi: 0.3, fo: 0.4, im: IMG.path, c0: { cx: 0.52, cy: 0.62, z: 0.36 }, c1: { cx: 0.5, cy: 0.55, z: 0.3 } },
  { a: S(22) - 0.25, b: S(23) + 0.2, fi: 0.3, fo: 0.25, im: IMG.safavid, c0: { cx: 0.5, cy: 0.3, z: 0.62 }, c1: { cx: 0.58, cy: 0.56, z: 0.5 } },
  { a: S(23) - 0.05, b: T_BORID + 0.1, fi: 0.25, fo: 0, im: IMG.caliph, c0: { cx: 0.415, cy: 0.45, z: 0.42 }, c1: { cx: 0.395, cy: 0.4, z: 0.24 } },
  { a: S(31) - 0.2, b: TOTAL + 1, fi: 0.4, fo: 0, im: IMG.today, c0: { cx: 0.2, cy: 0.5, z: 0.34 }, c1: { cx: 0.3, cy: 0.48, z: 0.3 } },
];
const fsK = (t: number, f: FS) => (t < f.a || t > f.b ? 0 : Math.min(f.fi > 0 ? ramp(t, f.a, f.a + f.fi, LIN) : 1, f.fo > 0 ? 1 - ramp(t, f.b - f.fo, f.b, LIN) : 1));
const BLACK = { a: T_BORID + 0.1, b: S(24) + 0.15 };
const hookK = (t: number) => (t < SHRINK1 ? 1 : 0);
const l24K = (t: number) => (t < BLACK.b - 0.15 || t > E(25) + 0.35 ? 0 : Math.min(ramp(t, BLACK.b - 0.15, BLACK.b + 0.35, LIN), 1 - ramp(t, E(25) + 0.05, E(25) + 0.35, LIN)));
const fullCover = (t: number) =>
  (t < SHRINK0 + 0.25) || FULL.some((f) => fsK(t, f) >= 0.999) || (t >= BLACK.a && t <= BLACK.b) || l24K(t) >= 0.999;

/* ---------- panels over the dimmed map ---------- */
const PX = 40, PY = 600, PW = 1000, PH = 650;
const PANELS = {
  scroll: { a: T_VASIAT - 0.2, b: E(10) + 0.2 },
  tarikh: { a: S(14) - 0.15, b: T_SOGHUT - 0.02 },
  sofreh: { a: S(16) - 0.1, b: T_PEYK - 0.15 },
  coins: { a: S(18) - 0.12, b: E(18) + 0.22 },
  quote: { a: T_MANO - 0.35, b: E(20) + 0.22 },
  altar: { a: S(29) - 0.12, b: E(29) + 0.15 },
  prison: { a: S(30) - 0.05, b: E(30) + 0.2 },
};
const pk = (t: number, w: { a: number; b: number }) => win(t, w.a, w.b, 0.3, 0.3);
const dimAt = (t: number) => Math.max(0, ...Object.values(PANELS).map((w) => pk(t, w)));

/* ---------- year counter ---------- */
const YEARS: [number, number][] = [
  [0, 816], [T_20, 816], [T_20 + 1.1, 836], [S(3), 651], [S(3) + 0.05, 651], [E(3) - 0.1, 816], [S(7), 816], [S(7) + 0.5, 819], [S(8), 819], [S(8) + 0.5, 824],
  [S(9), 824], [S(9) + 0.6, 829], [T_MORD10 - 0.3, 829], [T_MORD10 + 0.3, 833], [S(11), 833], [S(11) + 0.5, 835], [S(13), 835], [S(13) + 0.5, 836],
  [T_837 - 0.2, 836], [T_837 + 0.25, 837], [S(21), 837], [S(21) + 0.5, 838], [T_DOSAL - 0.1, 838], [T_DOSAL + 0.5, 840], [T_MORD30 - 0.2, 840], [T_MORD30 + 0.3, 841],
];
const yearAt = (t: number) => {
  let i = 0;
  while (i < YEARS.length - 1 && YEARS[i + 1][0] <= t) i++;
  const a = YEARS[i], b = YEARS[Math.min(i + 1, YEARS.length - 1)];
  if (a === b || t <= a[0]) return a[1];
  return lerp(a[1], b[1], IO(cl((t - a[0]) / (b[0] - a[0]))));
};
const yearVis = (t: number) => Math.max(win(t, SHRINK1 - 0.2, T_SAKHRE - 0.2, 0.4, 0.3), win(t, E(6) + 0.2, S(22) - 0.1, 0.4, 0.3), win(t, E(25) + 0.1, S(31) - 0.1, 0.4, 0.3));
const YearBadge: React.FC<{ t: number }> = ({ t }) => {
  const k = yearVis(t);
  if (k <= 0.001) return null;
  const y = yearAt(t), yi = Math.round(y), frac = Math.abs(y - yi);
  const moving = frac > 0.02 || Math.abs(yearAt(t + 0.05) - y) > 0.02;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: k }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14, background: "rgba(14,8,5,.82)", border: `1.5px solid rgba(242,184,96,.6)`, borderRadius: 16, padding: "4px 28px", boxShadow: "0 10px 26px rgba(0,0,0,.5)" }}>
        <span style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: INK, opacity: 0.8 }}>سال</span>
        <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 58, color: GOLD, filter: moving ? "blur(1.2px)" : undefined, minWidth: 120, textAlign: "center" }}>{FA(yi)}</span>
        <span style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: INK, opacity: 0.8 }}>میلادی</span>
      </div>
    </div>
  );
};
// chip next to the counter («۲۰ سال», «۲۰۰ سال»)
const YearNote: React.FC<{ t: number }> = ({ t }) => {
  const a = win(t, T_20 - 0.05, S(2) - 0.1, 0.3, 0.3), b = win(t, S(3) + 0.25, S(4) + 0.2, 0.3, 0.3);
  const k = Math.max(a, b);
  if (k <= 0.01) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 240, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
      <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 44, ...(a > b ? redText : goldText) }}>{a > b ? "۲۰ سال" : "نزدیک ۲۰۰ سال"}</span>
    </div>
  );
};

/* ---------- top character card ---------- */
type CardDef = { key: string; a: number; b: number; name: string; sub: string; im?: Im; crop?: Crop; grey?: [number, number]; bars?: number; mono?: string; nameTone?: "red" };
const CARDS: CardDef[] = [
  { key: "babak2", a: T_BABAK4 - 0.1, b: S(6) + 0.25, name: "بابک خرمدین", sub: "کوه‌های آذربایجان", nameTone: "red" },
  { key: "mamun", a: S(7) - 0.05, b: T_MOTASEM10 + 0.15, name: "مأمون", sub: "خلیفه‌ی عباسی، بغداد", im: IMG.mamun, crop: { cx: 0.69, cy: 0.5, z: 0.24 }, grey: [T_MORD10, T_MORD10 + 0.6] },
  { key: "motasem", a: T_MOTASEM10, b: S(12) - 0.05, name: "معتصم", sub: "برادر مأمون، خلیفه‌ی بعدی", im: IMG.caliph, crop: { cx: 0.395, cy: 0.395, z: 0.2 } },
  { key: "afshin1", a: S(12) - 0.05, b: S(14) - 0.2, name: "افشین", sub: "شاهزاده‌ی اُسروشنه، سردار خلیفه", im: IMG.tarikh, crop: { cx: 0.47, cy: 0.43, z: 0.42 } },
  { key: "babak3", a: S(15) - 0.05, b: T_SAHL15 - 0.1, name: "بابک", sub: "فرار از راه مخفی", nameTone: "red" },
  { key: "sahl", a: T_SAHL15 - 0.1, b: E(17) + 0.15, name: "سهل بن سنباط", sub: "شاهزاده‌ی ارمنی", mono: "س" },
  { key: "sahl2", a: S(19) - 0.05, b: T_MANO - 0.3, name: "سهل بن سنباط", sub: "شکار، صبح فردا", mono: "س" },
  { key: "motasem2", a: S(21) - 0.05, b: S(22) - 0.1, name: "معتصم", sub: "خلیفه، سامرا", im: IMG.caliph, crop: { cx: 0.395, cy: 0.395, z: 0.2 } },
  { key: "afshin2", a: T_DOSAL - 0.1, b: E(30) + 0.15, name: "افشین", sub: "همان سرداری که بابک را گرفت", im: IMG.tarikh, crop: { cx: 0.47, cy: 0.43, z: 0.42 }, bars: T_ZENDAN - 0.1, grey: [T_MORD30, T_MORD30 + 0.6] },
];
const CX = 30, CY = 300, CW = 1020, CH = 290, PRX = 56, PRY = 318, PRW = 232, PRH = 254;
// a card's own presence (content); the dark box behind is the max over all cards, so hand-overs cross-fade inside a steady box
const cardK = (t: number, d: CardDef) => {
  if (d.key === "babak1") return t < SHRINK1 ? 0 : 1 - ramp(t, d.b - 0.1, d.b + 0.3, IO);
  return Math.min(ramp(t, d.a - 0.05, d.a + 0.35, OUT), 1 - ramp(t, d.b - 0.05, d.b + 0.3, IO));
};
const Card: React.FC<{ t: number }> = ({ t }) => {
  const box = Math.max(0, ...CARDS.map((d) => (d.key === "babak1" ? (t < SHRINK1 ? ramp(t, SHRINK0 + 0.3, SHRINK1, LIN) : cardK(t, d)) : cardK(t, d))));
  if (box <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: 620, transform: `translateY(${(1 - box) * -24}px)` }}>
      <div style={{ position: "absolute", left: CX, top: CY, width: CW, height: CH, borderRadius: 22, background: "linear-gradient(180deg, rgba(26,15,8,.94), rgba(14,8,5,.9))", border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 24px 60px rgba(0,0,0,.6)", opacity: box }} />
      {CARDS.map((d) => { const k = cardK(t, d); return k > 0.001 ? <CardBody key={d.key} t={t} d={d} k={k} /> : null; })}
    </div>
  );
};
const CardBody: React.FC<{ t: number; d: CardDef; k: number }> = ({ t, d, k }) => {
  const grey = d.grey ? ramp(t, d.grey[0], d.grey[1], LIN) : 0;
  const bars = d.bars ? ramp(t, d.bars, d.bars + 0.55, Easing.bezier(0.5, 0, 0.3, 1)) : 0;
  const u = cl((t - d.a) / Math.max(1, d.b - d.a));
  const wide = false;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ opacity: k }}>
        {d.key.startsWith("babak") ? (
          <BabakPrint t={t} smear={d.key === "babak1"} />
        ) : d.im && d.crop ? (
          <div style={{ position: "absolute", left: PRX, top: PRY }}>
            <Print src={d.im.src} iw={d.im.iw} ih={d.im.ih} x={0} y={0} w={PRW} h={PRH} c={{ ...d.crop, z: d.crop.z * (1.06 - 0.06 * u) }} k={1} rot={-1.2} grey={grey} />
            {bars > 0 && <div style={{ position: "absolute", left: 10, top: 10, width: PRW - 20, height: PRH - 20, overflow: "hidden", transform: "rotate(-1.2deg)" }}><Bars w={PRW - 20} h={PRH - 20} k={bars} /></div>}
          </div>
        ) : (
          <div style={{ position: "absolute", left: PRX + 26, top: PRY + 26, width: 200, height: 200, borderRadius: 100, border: `4px solid ${GOLD}`, background: "radial-gradient(circle at 40% 35%, #3a2412, #140b06)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 110, color: GOLD, boxSizing: "border-box", boxShadow: "0 10px 26px rgba(0,0,0,.6)" }}>{d.mono}</div>
        )}
        <div dir="rtl" style={{ position: "absolute", left: wide ? 70 : 320, right: 64, top: CY + 46, textAlign: "right" }}>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: d.name.length > 10 ? 74 : 90, lineHeight: 1.2 }}><span style={d.nameTone === "red" ? redText : goldText}>{d.name}</span></div>
          <div style={{ marginTop: 18, fontFamily: FA_UI, fontWeight: 700, fontSize: 36, color: INK, opacity: 0.92 }}>{d.sub}</div>
          {grey > 0.01 && <div style={{ marginTop: 10, fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: "#cfc6b8", opacity: grey }}>{d.key === "mamun" ? "مرگ: ۸۳۳" : "مرگ در زندان: ۸۴۱"}</div>}
        </div>
      </div>
    </div>
  );
};

/* ---------- the Babak picture (hook → card, and L24/L25): a crop of the Safavid painting + the smear stuck to it ---------- */
// map the reference screen (full frame showing `ref`) into a box (x, y, w, h) showing crop c
const refMap = (ref: Crop, box: { x: number; y: number; w: number; h: number }, c: Crop) => {
  const b0 = coverBox(IMG.safavid.iw, IMG.safavid.ih, SW, SH, ref), b1 = coverBox(IMG.safavid.iw, IMG.safavid.ih, box.w, box.h, c);
  const k = b1.Wd / b0.Wd;
  return { k, tx: box.x + b1.left - b0.left * k, ty: box.y + b1.top - b0.top * k };
};
const BabakFrame: React.FC<{ t: number; box: { x: number; y: number; w: number; h: number }; c: Crop; smears: { t0: number; ref: Crop; dx?: number; dy?: number; k?: number }[]; filter?: string }> = ({ t, box, c, smears, filter }) => (
  <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden" }}>
    <Pic src={IMG.safavid.src} iw={IMG.safavid.iw} ih={IMG.safavid.ih} w={box.w} h={box.h} c={c} filter={filter} />
    {smears.map((s, i) => {
      const m = refMap(s.ref, { x: 0, y: 0, w: box.w, h: box.h }, c);
      return (
        <div key={i} style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transformOrigin: "0 0", transform: `translate(${m.tx}px, ${m.ty}px) scale(${m.k})` }}>
          <BloodSmear t={t} t0={s.t0} id={`s${i}${box.w}`} dx={s.dx} dy={s.dy} k={s.k ?? 1} />
        </div>
      );
    })}
  </div>
);
const HOOK_SMEAR = () => ({ t0: T_MALID, ref: hookCrop(T_MALID) });
const BabakPrint: React.FC<{ t: number; smear: boolean }> = ({ t, smear }) => (
  <div style={{ position: "absolute", left: PRX, top: PRY, width: PRW, height: PRH, background: "linear-gradient(160deg,#f1e6cb,#d8c59b)", boxShadow: "0 22px 50px rgba(0,0,0,.65), 0 0 0 2px #2a1a0e", transform: "rotate(-1.2deg)" }}>
    <BabakFrame t={t} box={{ x: 10, y: 10, w: PRW - 20, h: PRH - 20 }} c={CARD_BABAK} smears={smear ? [HOOK_SMEAR()] : []} filter="sepia(0.1) contrast(1.04)" />
  </div>
);
// the hook picture, full frame, then shrinking into the card
const HookPicture: React.FC<{ t: number }> = ({ t }) => {
  if (t >= SHRINK1) return null;
  const u = ramp(t, SHRINK0, SHRINK1, Easing.bezier(0.6, 0, 0.25, 1));
  const box = { x: lerp(0, PRX + 10, u), y: lerp(0, PRY + 10, u), w: lerp(SW, PRW - 20, u), h: lerp(SH, PRH - 20, u) };
  const c = u > 0 ? lerpCrop(hookCrop(SHRINK0), CARD_BABAK, u) : hookCrop(t);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: box.x - 10 * u, top: box.y - 10 * u, width: box.w + 20 * u, height: box.h + 20 * u, background: "linear-gradient(160deg,#f1e6cb,#d8c59b)", opacity: u, transform: `rotate(${-1.2 * u}deg)` }} />
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${-1.2 * u}deg)`, transformOrigin: `${box.x + box.w / 2}px ${box.y + box.h / 2}px` }}>
        <BabakFrame t={t} box={box} c={c} smears={[HOOK_SMEAR()]} filter={`sepia(${0.1 * u}) contrast(1.04) brightness(${1 - 0.06 * (1 - u)})`} />
      </div>
      {u < 0.6 && <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,8,5,0) 58%, rgba(14,8,5,.78) 100%)", opacity: 1 - u / 0.6 }} />}
    </AbsoluteFill>
  );
};
// L24/L25: back to Babak; the colour drains to yellow while the red stays, then a fresh smear brings it back
const L24Picture: React.FC<{ t: number }> = ({ t }) => {
  const k = l24K(t);
  if (k <= 0.001) return null;
  const c = l24Crop(t);
  const pale = ramp(t, T_KHOON25 + 0.1, T_ZARD + 0.45, SOFT) * (1 - ramp(t, T_NEMI + 0.1, T_PARIDE + 0.2, SOFT));
  const f = `saturate(${(1 - 0.88 * pale).toFixed(3)}) sepia(${(0.55 * pale).toFixed(3)}) brightness(${(0.82 + 0.2 * pale).toFixed(3)}) hue-rotate(${(-6 * pale).toFixed(1)}deg)`;
  const ref = l24Crop(T_MALID24);
  return (
    <AbsoluteFill style={{ opacity: k, background: "#000" }}>
      <BabakFrame t={t} box={{ x: 0, y: 0, w: SW, h: SH }} c={c} filter={f}
        smears={[{ t0: T_MALID24, ref }, { t0: T_NEMI + 0.05, ref: l24Crop(T_NEMI), dx: -150, dy: 160, k: 0.95 }]} />
      {pale > 0.01 && <AbsoluteFill style={{ background: "rgba(214,196,110,.16)", mixBlendMode: "multiply", opacity: pale }} />}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,6,4,.78) 0%, rgba(10,6,4,0) 34%, rgba(10,6,4,0) 62%, rgba(10,6,4,.75) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ---------- full-screen photos / paintings ---------- */
const FullShots: React.FC<{ t: number }> = ({ t }) => (
  <>
    {FULL.map((f, i) => {
      const k = fsK(t, f);
      if (k <= 0.001) return null;
      const u = ramp(t, f.a, f.b, f.e ?? SOFT);
      const c = lerpCrop(f.c0, f.c1, f.im === IMG.caliph ? ramp(t, f.a, T_BORID, SOFT) : u);
      const dark = f.im === IMG.caliph ? ramp(t, T_JALLAD - 0.1, T_BORID - 0.1, LIN) * 0.5 : 0;
      const end = f.im === IMG.today ? ramp(t, E(32) - 0.6, T_END, LIN) * 0.35 : 0;
      return (
        <AbsoluteFill key={i} style={{ opacity: k }}>
          <Pic src={f.im.src} iw={f.im.iw} ih={f.im.ih} w={SW} h={SH} c={c} filter={`brightness(${(1 - dark - end).toFixed(3)}) contrast(1.05)${f.im === IMG.safavid || f.im === IMG.caliph ? " sepia(0.08)" : ""}`} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,8,5,.55) 0%, rgba(14,8,5,0) 22%, rgba(14,8,5,0) 58%, rgba(14,8,5,.8) 100%)" }} />
          {f.im === IMG.path && <PathTrace t={t} c={c} />}
        </AbsoluteFill>
      );
    })}
  </>
);
// the narrow path on the photo, traced in gold (image fractions)
const PATH_PTS: [number, number][] = [[0.62, 0.985], [0.53, 0.915], [0.46, 0.85], [0.42, 0.77], [0.41, 0.7], [0.425, 0.64], [0.445, 0.595], [0.47, 0.56], [0.53, 0.553], [0.6, 0.56], [0.64, 0.535], [0.67, 0.49]];
const PathTrace: React.FC<{ t: number; c: Crop }> = ({ t, c }) => {
  const b = coverBox(IMG.path.iw, IMG.path.ih, SW, SH, c);
  const pts = PATH_PTS.map(([fx, fy]) => ({ x: b.left + fx * b.Wd, y: b.top + fy * b.Hd }));
  const u = ramp(t, T_BARIK - 0.1, E(6) - 0.1, SOFT);
  const head = along(pts, u);
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
      <path d={ptsD(pts, u)} fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 16" style={{ filter: "drop-shadow(0 0 6px rgba(242,184,96,.9))" }} />
      {u > 0.01 && <circle cx={head.x} cy={head.y} r={9} fill="#FFE3A0" style={{ filter: "drop-shadow(0 0 10px rgba(255,210,120,1))" }} />}
    </svg>
  );
};

/* ---------- map overlays ---------- */
const holeDeg = (t: number) => {
  const grow = ramp(t, T_SORKH - 0.1, T_SJ + 0.4, SOFT) * 1.1;
  const shrink = lerp(1, 0.32, ramp(t, T_DOOR - 0.15, T_TANG + 0.6, SOFT));
  const gone = 1 - ramp(t, T_SOGHUT, T_SOGHUT + 0.7, SOFT);
  return grow * shrink * gone;
};
const ringDeg = (t: number) => lerp(1.4, 0.4, ramp(t, T_DOOR - 0.15, T_TANG + 0.6, SOFT));
const VILLAGES = Array.from({ length: 64 }, (_, i) => {
  const a = rnd(i + 1) * Math.PI * 2, r = Math.sqrt(rnd(i + 101)) * 1.0 + 0.15;
  const a2 = rnd(i + 301) * Math.PI * 2, r2 = Math.sqrt(rnd(i + 401)) * 0.42;
  return { from: [C.badh[0] + Math.cos(a) * r * 1.5, C.badh[1] + Math.sin(a) * r * 0.95] as LL, to: [C.badh[0] + Math.cos(a2) * r2 * 1.25, C.badh[1] + Math.sin(a2) * r2 * 0.95] as LL, d: rnd(i + 201) * 0.3, r: r };
});
const FORTS: LL[] = [[45.95, 38.95], [46.3, 38.42], [47.05, 38.3], [47.78, 38.4], [48.25, 38.85], [48.0, 39.3], [47.25, 39.42], [46.45, 39.4]];
const ESCAPE: LL[] = (() => {
  const ar = RIVERS.aras;
  let best = ar[0], bd = 1e9;
  for (const p of ar) { const d = Math.hypot(p[0] - 46.95, p[1] - 39.3); if (d < bd) { bd = d; best = p; } }
  return [C.badh, [46.86, 39.02], [best[0] - 0.02, best[1] - 0.04], [best[0] + 0.02, best[1] + 0.05], C.sahl];
})();
const ARAS_LABEL: LL = (() => { const ar = RIVERS.aras; return ar[Math.floor(ar.length * 0.62)]; })();
const ARMY1: LL[] = [C.baghdad, [45.5, 35.8], [46.4, 37.6]];
const ARMY2: LL[] = [C.baghdad, C.hamadan, C.zanjan, [47.6, 38.1]];
const ARMY9: { from: LL; to: LL; t0: number }[] = [
  { from: [45.0, 37.6], to: [46.6, 38.6], t0: S(9) - 0.05 }, { from: [48.9, 37.9], to: [47.4, 38.6], t0: S(9) + 0.35 },
  { from: [45.2, 39.6], to: [46.6, 39.0], t0: S(9) + 0.75 }, { from: [48.6, 39.9], to: [47.4, 39.1], t0: S(9) + 1.15 },
];
const VALLEY_L: LL[] = [[46.83, 39.66], [46.85, 39.6], [46.88, 39.55], [46.92, 39.5]];
const HUNT: LL[] = [C.sahl, [46.9, 39.66], [46.88, 39.6], [46.875, 39.56]];

const Units: React.FC<{ pts: P[]; u: number; hit: number; n?: number; seed: number; fade?: number }> = ({ pts, u, hit, n = 9, seed, fade = 0 }) => (
  <g opacity={1 - fade}>
    {Array.from({ length: n }, (_, i) => {
      const ui = u - i * 0.045;
      if (ui <= 0) return null;
      const p = along(pts, ui);
      const sx = (rnd(seed + i) - 0.5) * 2, sy = (rnd(seed + i + 50) - 0.5) * 2;
      const x = p.x + sx * 110 * hit + Math.cos(p.ang + Math.PI / 2) * ((i % 3) - 1) * 10, y = p.y + sy * 110 * hit + Math.sin(p.ang + Math.PI / 2) * ((i % 3) - 1) * 10;
      const a = (p.ang * 180) / Math.PI + hit * (rnd(seed + i + 9) - 0.5) * 140;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} opacity={1 - hit * (0.6 + 0.4 * rnd(seed + i + 3))}>
          <rect x={-13} y={-7} width={26} height={14} rx={2} fill="#0b0a09" stroke="rgba(251,235,203,.75)" strokeWidth={1.6} />
          <path d="M 3 -7 L 3 -20 L 13 -16 L 3 -12" fill="#050505" stroke="rgba(251,235,203,.6)" strokeWidth={1} />
        </g>
      );
    })}
  </g>
);

const MapOverlay: React.FC<{ t: number; cam: Cam; dim: number }> = ({ t, cam, dim }) => {
  const vis = 1 - 0.85 * dim;
  const P0 = (ll: LL) => scr(cam, ll);
  const badh = P0(C.badh);
  const hole = degPx(cam, holeDeg(t));
  // black ink: the caliphate spreads from Baghdad (L3) and stays, with a hole where the red holds out
  const inkR = ramp(t, S(3) + 0.05, E(3) + 0.35, SOFT) * 3200;
  const inkA = t < S(3) ? 0 : lerp(0.5, 0.3, ramp(t, S(15), S(15) + 1, LIN));
  const iranK = win(t, S(3) + 0.1, S(4) + 0.6, 0.4, 0.5);
  const redK = Math.max(win(t, SHRINK1, S(3) + 0.2, 0.5, 0.3) * 0.9, t > S(3) ? 1 : 0);
  const pulse = 0.85 + 0.15 * Math.sin(t * 4.2);
  // villages → red
  const gather = (i: number) => ramp(t, T_MARDOM - 0.1 + VILLAGES[i].d, T_JAM + 0.75 + VILLAGES[i].d, IO);
  const vilK = Math.min(ramp(t, S(4) + 0.4, S(4) + 1.0), 1 - ramp(t, T_SOGHUT + 0.1, T_SOGHUT + 0.8, LIN));
  const squeeze = lerp(1, 0.3, ramp(t, T_DOOR - 0.15, T_TANG + 0.6, SOFT));
  const armies = [
    { pts: arcPts(ARMY1.map(P0), 0.1), t0: T_LASH7 - 0.1, hit: T_SHEK7 + 0.05, seed: 10, label: "شکست ۱" },
    { pts: arcPts(ARMY2.map(P0), 0.06), t0: T_FER8 - 0.25, hit: T_SHEK8 + 0.08, seed: 40, label: "شکست ۲" },
  ];
  const ghost = win(t, S(11) + 0.2, T_IRANI1 + 0.2, 0.4, 0.4);
  // forts and the ring (L13)
  const ringK = win(t, T_DOOR - 0.25, S(14) + 0.3, 0.3, 0.3);
  const fortK = win(t, T_GH13 - 0.1, S(14) + 0.3, 0.2, 0.3);
  const fallSmoke = win(t, T_SOGHUT - 0.05, S(15) + 1.2, 0.3, 0.6);
  // the escape (L15) and the courier (L17)
  const escPts = arcPts(ESCAPE.map(P0), 0.05);
  const escU = ramp(t, T_MAKHFI - 0.15, T_RAFT + 0.75, SOFT);
  const escK = win(t, T_MAKHFI - 0.2, E(16) + 0.2, 0.3, 0.3);
  const arasK = win(t, T_ARAS - 0.35, S(17) + 0.2, 0.3, 0.4);
  const sahlK = win(t, T_RAFT, E(19) + 0.3, 0.3, 0.3);
  const welcome = ramp(t, T_BOLAND - 0.05, T_BOLAND + 1.2, LIN);
  const nightK = Math.max(win(t, SHRINK1 - 0.2, S(3) - 0.1, 0.6, 0.6), win(t, T_SHAB17 - 0.25, S(18) + 0.3, 0.5, 0.4));
  const courPts = arcPts([P0(C.sahl), P0([47.15, 39.3]), P0(C.camp)], 0.08);
  const courU = ramp(t, T_PEYK - 0.05, E(17) + 0.2, SOFT);
  const courK = win(t, T_PEYK - 0.1, S(18) + 0.2, 0.2, 0.3);
  // the hunt (L19)
  const huntPts = arcPts(HUNT.map(P0), 0.04);
  const huntU = ramp(t, T_SHEKAR - 0.2, T_MONT + 0.2, SOFT);
  const huntK = win(t, S(19) + 0.3, T_MANO - 0.3, 0.3, 0.3);
  const close = ramp(t, T_MONT + 0.1, E(19) + 0.25, SOFT);
  // to Samarra (L21), head to Khorasan (L26)
  const samPts = arcPts([P0(C.badh), P0([45.9, 36.7]), P0(C.samarra)], 0.08);
  const samU = ramp(t, S(21) + 0.3, T_PAYTAKHT + 0.2, SOFT);
  const samK = win(t, S(21) + 0.2, S(22) + 0.1, 0.3, 0.2);
  const tigK = Math.max(samK, win(t, E(25) + 0.1, E(30) + 0.3, 0.4, 0.3));
  const khoPts = arcPts([P0(C.samarra), P0(C.nishapur)], 0.1);
  const khoU = ramp(t, T_SARESH - 0.05, T_KHORASAN + 0.35, SOFT);
  const khoK = win(t, T_SARESH - 0.1, E(26) + 0.4, 0.2, 0.4);
  const samarraK = win(t, E(25) + 0.1, E(30) + 0.2, 0.4, 0.3);
  const gibbet = ramp(t, T_TANESH, T_DAR + 0.3, OUT);
  // L11: two Iranians
  const linkU = ramp(t, T_FERESTAD11 - 0.05, T_IRANI2 + 0.4, SOFT);
  const linkK = win(t, T_FERESTAD11 - 0.1, E(12) + 0.2, 0.2, 0.3);
  const distK = win(t, T_ASIA + 0.2, S(13) + 0.1, 0.3, 0.3);
  const baghLamp = win(t, SHRINK1 - 0.3, S(3) + 0.2, 0.4, 0.4);
  const fl = 0.85 + 0.15 * Math.sin(t * 21) * Math.sin(t * 7.7 + 1);
  const bagh = P0(C.baghdad);
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, opacity: vis }}>
      <defs>
        <filter id="inkTex" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={3} seed={5} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={60} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <radialGradient id="redGlow"><stop offset="0" stopColor="#E0383F" stopOpacity={0.55} /><stop offset="0.6" stopColor="#B3161E" stopOpacity={0.25} /><stop offset="1" stopColor="#7E0E14" stopOpacity={0} /></radialGradient>
        <radialGradient id="lampG"><stop offset="0" stopColor="#FFE09A" stopOpacity={0.95} /><stop offset="0.3" stopColor="#FFA040" stopOpacity={0.5} /><stop offset="1" stopColor="#FF7A20" stopOpacity={0} /></radialGradient>
        <radialGradient id="dotRed"><stop offset="0" stopColor="#FF8A80" /><stop offset="0.5" stopColor="#D3262E" /><stop offset="1" stopColor="#7E0E14" /></radialGradient>
        <mask id="inkMask" maskUnits="userSpaceOnUse" x={-500} y={-500} width={SW + 1000} height={SH + 1000}>
          <rect x={-500} y={-500} width={SW + 1000} height={SH + 1000} fill="black" />
          <circle cx={bagh.x} cy={bagh.y} r={inkR} fill="white" filter="url(#inkTex)" />
          {hole > 1 && <circle cx={badh.x} cy={badh.y} r={hole} fill="black" style={{ filter: `blur(${Math.max(6, hole * 0.25)}px)` }} />}
        </mask>
        <filter id="fogF" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves={4} seed={9} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.92  0 0 0 0 0.93  0 0 0 0 0.95  0 0 0 1.6 -0.55" />
        </filter>
      </defs>

      {/* night over the map: only Baghdad's lamp stays lit (L1–L2), and the courier's night (L17) */}
      {nightK > 0.01 && <rect x={0} y={0} width={SW} height={SH} fill="rgba(5,9,26,.4)" opacity={nightK} />}

      {/* the caliphate as black ink */}
      {inkA > 0 && <path d={path(cam, CALIPH, true)} fill="#060404" opacity={inkA} mask="url(#inkMask)" />}
      {iranK > 0.01 && <path d={path(cam, IRAN, true)} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 8" opacity={0.85 * iranK} />}

      {/* rivers that matter: Aras (L15), Tigris (L21+) */}
      {arasK > 0.01 && <path d={path(cam, RIVERS.aras)} fill="none" stroke="#9FE3FF" strokeWidth={6} strokeLinecap="round" opacity={arasK} style={{ filter: "drop-shadow(0 0 8px rgba(120,210,255,.9))" }} />}
      {tigK > 0.01 && <path d={path(cam, RIVERS.tigris)} fill="none" stroke="#9FE3FF" strokeWidth={4} strokeLinecap="round" opacity={0.75 * tigK} />}

      {/* the red: Babak's mountains */}
      {redK > 0.01 && t < T_SOGHUT + 0.9 && (
        <g opacity={redK * (1 - ramp(t, T_SOGHUT, T_SOGHUT + 0.8, LIN))}>
          <circle cx={badh.x} cy={badh.y} r={Math.min(420, Math.max(hole * 1.25, 34)) * pulse} fill="url(#redGlow)" opacity={1 - ramp(cam.Z / 360, 600, 1400, LIN)} />
          {t < S(4) && <circle cx={badh.x} cy={badh.y} r={9} fill="#FF5A5F" stroke="#3a0608" strokeWidth={2} />}
        </g>
      )}
      {vilK > 0.01 && VILLAGES.map((v, i) => {
        const g = gather(i);
        const red = ramp(t, T_SORKH - 0.15 + v.r * 0.35, T_SORKH + 0.2 + v.r * 0.35, LIN);
        const to: LL = [lerp(C.badh[0], v.to[0], squeeze), lerp(C.badh[1], v.to[1], squeeze)];
        const ll: LL = [lerp(v.from[0], to[0], g), lerp(v.from[1], to[1], g)];
        const p = P0(ll), jx = Math.sin(t * 1.3 + i) * 2, jy = Math.cos(t * 1.1 + i * 2) * 2;
        return <circle key={i} cx={p.x + jx} cy={p.y + jy} r={5.5} fill={red > 0.5 ? "url(#dotRed)" : "#FBEBCB"} opacity={vilK * (0.75 + 0.25 * red)} stroke={red > 0.5 ? "rgba(60,5,8,.7)" : "rgba(40,25,10,.7)"} strokeWidth={1.5} style={red > 0.5 ? { filter: "drop-shadow(0 0 5px rgba(255,60,60,.9))" } : undefined} />;
      })}

      {/* Baghdad's lamp that never sleeps */}
      {baghLamp > 0.01 && (
        <g opacity={baghLamp}>
          <circle cx={bagh.x} cy={bagh.y} r={70 * fl * (1 + 0.25 * ramp(t, T_BIKHAB - 0.1, T_BIKHAB + 0.4))} fill="url(#lampG)" />
          <circle cx={bagh.x} cy={bagh.y} r={7} fill="#FFF1C8" />
        </g>
      )}

      {/* armies of Ma'mun (L7, L8): units march, hit the red, scatter */}
      {armies.map((a, j) => {
        const u = ramp(t, a.t0, a.hit, SOFT), hit = ramp(t, a.hit, a.hit + 0.9, OUT);
        const k = win(t, a.t0 - 0.1, S(9) + 0.3, 0.2, 0.4);
        if (k <= 0.01 || u <= 0) return null;
        return (
          <g key={j} opacity={k}>
            <path d={ptsD(a.pts, u)} fill="none" stroke="rgba(10,8,6,.85)" strokeWidth={5} strokeDasharray="14 8" />
            <Units pts={a.pts} u={u} hit={hit} seed={a.seed} />
          </g>
        );
      })}
      {ghost > 0.01 && armies.map((a, j) => {
        const end = a.pts[a.pts.length - 1];
        return (
          <g key={`g${j}`} opacity={ghost * 0.7}>
            <path d={ptsD(a.pts, 1)} fill="none" stroke="rgba(10,8,6,.9)" strokeWidth={4} strokeDasharray="10 10" />
            <path d={`M ${end.x - 14} ${end.y - 14} L ${end.x + 14} ${end.y + 14} M ${end.x + 14} ${end.y - 14} L ${end.x - 14} ${end.y + 14}`} stroke="#E0565C" strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
      {/* L9: army after army into the mountains, lost in the fog */}
      {ARMY9.map((a, j) => {
        const pts = arcPts([P0(a.from), P0(a.to)], 0.05);
        const u = ramp(t, a.t0, a.t0 + 1.6, SOFT), lost = ramp(t, a.t0 + 0.9, a.t0 + 1.8, LIN);
        if (u <= 0 || lost >= 1) return null;
        return <g key={`a9${j}`} opacity={1 - lost}><Units pts={pts} u={u} hit={0} n={7} seed={70 + j * 10} /></g>;
      })}

      {/* L11: one Iranian sent against another */}
      {linkK > 0.01 && <path d={ptsD(arcPts([P0(C.ush), P0(C.badh)], -0.12), linkU)} fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" opacity={linkK} style={{ filter: "drop-shadow(0 0 6px rgba(242,184,96,.8))" }} />}
      {distK > 0.01 && <path d={`M ${P0(C.ush).x} ${P0(C.ush).y} L ${badh.x} ${badh.y}`} stroke={INK} strokeWidth={3} strokeDasharray="6 9" opacity={distK} />}

      {/* L13: fort by fort, road by road, the ring closes */}
      {fortK > 0.01 && FORTS.map((f, i) => {
        const k = ramp(t, T_GH13 - 0.05 + i * 0.12, T_GH13 + 0.3 + i * 0.12) * fortK;
        if (k <= 0.01) return null;
        const p = P0(f), nx = P0(FORTS[(i + 1) % FORTS.length]);
        const road = ramp(t, T_JADDE - 0.05 + i * 0.09, T_JADDE + 0.4 + i * 0.09, SOFT);
        return (
          <g key={`f${i}`}>
            {road > 0.01 && <path d={`M ${p.x} ${p.y} L ${lerp(p.x, nx.x, road)} ${lerp(p.y, nx.y, road)}`} stroke={GOLD} strokeWidth={4} strokeDasharray="10 7" opacity={0.9 * fortK} />}
            <g transform={`translate(${p.x} ${p.y}) scale(${0.85 + 0.15 * k})`} opacity={k} style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,.8))" }}>
              <path d="M -16 14 L -16 -10 L -12 -10 L -12 -16 L -6 -16 L -6 -10 L -2 -10 L -2 -16 L 4 -16 L 4 -10 L 8 -10 L 8 -16 L 14 -16 L 14 -10 L 16 -10 L 16 14 Z" fill="#2a221a" stroke={GOLD} strokeWidth={2.2} />
              <rect x={-4} y={2} width={8} height={12} fill="#0b0806" />
            </g>
          </g>
        );
      })}
      {ringK > 0.01 && (
        <g opacity={ringK}>
          <circle cx={badh.x} cy={badh.y} r={degPx(cam, ringDeg(t)) * 1.0} fill="none" stroke="#050404" strokeWidth={16} strokeDasharray="22 10" opacity={0.85} />
          <circle cx={badh.x} cy={badh.y} r={degPx(cam, ringDeg(t)) * 1.0} fill="none" stroke="rgba(251,235,203,.55)" strokeWidth={2} />
        </g>
      )}
      {fallSmoke > 0.01 && <Smoke x={badh.x} y={badh.y} t={t} t0={T_SOGHUT - 0.05} k={fallSmoke} n={18} scale={1.4} />}

      {/* L15: the escape across the Aras */}
      {escK > 0.01 && (
        <g opacity={escK}>
          <path d={ptsD(escPts, escU)} fill="none" stroke="#FF5A5F" strokeWidth={4.5} strokeDasharray="3 11" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 5px rgba(255,80,80,.9))" }} />
          {Array.from({ length: 5 }, (_, i) => {
            const p = along(escPts, Math.max(0, escU - i * 0.012));
            return <circle key={i} cx={p.x + ((i % 2) - 0.5) * 8} cy={p.y + (i - 2) * 3} r={i === 0 ? 8 : 5.5} fill="url(#dotRed)" stroke="#3a0608" strokeWidth={1.5} style={{ filter: "drop-shadow(0 0 5px rgba(255,60,60,.9))" }} />;
          })}
        </g>
      )}
      {sahlK > 0.01 && (
        <g opacity={sahlK}>
          {welcome > 0 && welcome < 1 && <circle cx={P0(C.sahl).x} cy={P0(C.sahl).y} r={20 + 120 * welcome} fill="none" stroke={GOLD} strokeWidth={3} opacity={1 - welcome} />}
          <circle cx={P0(C.sahl).x} cy={P0(C.sahl).y} r={11} fill={GOLD} stroke="#2a1a0e" strokeWidth={3} />
        </g>
      )}
      {courK > 0.01 && courU > 0 && (() => {
        const p = along(courPts, courU);
        return (
          <g opacity={courK}>
            <path d={ptsD(courPts, courU)} fill="none" stroke="rgba(255,214,140,.7)" strokeWidth={3} strokeDasharray="2 9" />
            <circle cx={p.x} cy={p.y} r={30} fill="url(#lampG)" />
            <circle cx={p.x} cy={p.y} r={6} fill="#FFF1C8" />
          </g>
        );
      })()}
      {courK > 0.01 && <circle cx={P0(C.camp).x} cy={P0(C.camp).y} r={10} fill="#0b0a09" stroke="rgba(251,235,203,.8)" strokeWidth={2.5} opacity={courK} />}

      {/* L19: the hunt and the ambush in the valley */}
      {huntK > 0.01 && (
        <g opacity={huntK}>
          <path d={ptsD(huntPts, huntU)} fill="none" stroke={GOLD} strokeWidth={4} strokeDasharray="3 10" strokeLinecap="round" />
          {VALLEY_L.flatMap((v, i) => [-1, 1].map((s) => {
            const k = ramp(t, T_SARBAZ - 0.1 + i * 0.12 + (s > 0 ? 0.06 : 0), T_DARRE + 0.2 + i * 0.12, OUT);
            if (k <= 0.01) return null;
            const p = P0(v), q = along(huntPts, huntU);
            const off = { x: s * 70 * (1 - 0.7 * close), y: s * -25 * (1 - 0.7 * close) };
            const x = lerp(p.x + off.x, q.x + s * 24 * Math.cos(i), close), y = lerp(p.y + off.y, q.y + s * 20 * Math.sin(i + 1), close);
            return <circle key={`${i}${s}`} cx={x} cy={y} r={7} fill="#0b0a09" stroke="rgba(251,235,203,.7)" strokeWidth={1.8} opacity={k} />;
          }))}
          {(() => {
            const q = along(huntPts, huntU);
            return (
              <>
                <circle cx={q.x - 12} cy={q.y - 6} r={8} fill={GOLD} stroke="#2a1a0e" strokeWidth={2} />
                <circle cx={q.x + 8} cy={q.y + 4} r={9} fill="url(#dotRed)" stroke="#3a0608" strokeWidth={2} style={{ filter: "drop-shadow(0 0 6px rgba(255,60,60,.9))" }} />
              </>
            );
          })()}
        </g>
      )}

      {/* L21: captive to Samarra; L26: to Khorasan */}
      {samK > 0.01 && (
        <g opacity={samK}>
          <path d={ptsD(samPts, samU)} fill="none" stroke="#FF5A5F" strokeWidth={4} strokeDasharray="3 10" strokeLinecap="round" />
          {(() => {
            const p = along(samPts, samU);
            return (
              <>
                {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={p.x + Math.cos(i * 1.05) * 20} cy={p.y + Math.sin(i * 1.05) * 20} r={5.5} fill="#0b0a09" stroke="rgba(251,235,203,.7)" strokeWidth={1.5} />)}
                <circle cx={p.x} cy={p.y} r={8} fill="url(#dotRed)" stroke="#3a0608" strokeWidth={2} />
              </>
            );
          })()}
        </g>
      )}
      {khoK > 0.01 && khoU > 0 && (
        <g opacity={khoK}>
          <path d={ptsD(khoPts, khoU)} fill="none" stroke="#9E1A20" strokeWidth={4.5} strokeDasharray="12 8" />
          <circle cx={along(khoPts, khoU).x} cy={along(khoPts, khoU).y} r={8} fill="#7E0E14" stroke="#200204" strokeWidth={2} />
        </g>
      )}
      {(samK > 0.01 || samarraK > 0.01) && (() => {
        const p = P0(C.samarra);
        return (
          <g opacity={Math.max(samK * ramp(t, T_SAMARRA21 - 0.2, T_SAMARRA21 + 0.2), samarraK)}>
            <circle cx={p.x} cy={p.y} r={13} fill={GOLD} stroke="#2a1a0e" strokeWidth={3} />
            {gibbet > 0.01 && <circle cx={p.x} cy={p.y} r={22 + 6 * Math.sin(t * 3)} fill="none" stroke="#C0262D" strokeWidth={4} opacity={gibbet} />}
          </g>
        );
      })()}
    </svg>
  );
};

/* medallions (L11-L12): Afshin at Ushrusana, Babak at Badh */
const Medal: React.FC<{ p: P; k: number; im: Im; c: Crop; label: string; tone?: "red" }> = ({ p, k, im, c, label, tone }) => {
  if (k <= 0.01) return null;
  const R = 54;
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, opacity: k }}>
      <div style={{ position: "absolute", left: -1.5, top: -64, width: 3, height: 58, background: tone === "red" ? "#E0565C" : GOLD }} />
      <div style={{ position: "absolute", left: -7, top: -7, width: 14, height: 14, borderRadius: 7, background: tone === "red" ? "#E0565C" : GOLD, border: "2px solid #1a0f08" }} />
      <div style={{ position: "absolute", left: -R, top: -64 - 2 * R, width: 2 * R, height: 2 * R, borderRadius: R, overflow: "hidden", border: `4px solid ${tone === "red" ? "#E0565C" : GOLD}`, boxSizing: "border-box", boxShadow: "0 8px 18px rgba(0,0,0,.7)", transform: `scale(${0.85 + 0.15 * k})`, transformOrigin: "50% 100%" }}>
        <Pic src={im.src} iw={im.iw} ih={im.ih} w={2 * R - 8} h={2 * R - 8} c={c} filter="sepia(.1)" />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 0, top: 14, transform: "translateX(-50%)", whiteSpace: "nowrap", background: "#1a0f08", border: `1.5px solid ${GOLD}`, color: INK, fontFamily: FA_UI, fontWeight: 900, fontSize: 30, padding: "3px 14px", borderRadius: 8 }}>{label}</div>
    </div>
  );
};

const Labels: React.FC<{ t: number; cam: Cam; dim: number }> = ({ t, cam, dim }) => {
  const v = 1 - dim;
  const ch = (ll: LL, text: string, a: number, b: number, up = false, tone?: "red" | "dark", size?: number, dx?: number) => {
    const k = win(t, a - 0.1, b, 0.3, 0.25) * v;
    return k > 0.01 ? <Chip key={text + a} p={scr(cam, ll)} text={text} k={k} up={up} tone={tone} size={size} dx={dx} /> : null;
  };
  const sj = win(t, T_SJ - 0.1, S(6) + 0.15, 0.35, 0.3) * v;
  const pb = scr(cam, C.badh);
  return (
    <AbsoluteFill>
      {ch(C.baghdad, "بغداد، پایتخت خلیفه", T_BAGHDAD - 0.1, S(3) + 0.2, false)}
      {ch(C.badh, "آذربایجان", SHRINK1 + 0.3, S(3) - 0.1, true, "red")}
      {ch(C.baghdad, "خلافت عباسی", S(3) + 0.4, S(4) + 0.3, false, "dark")}
      {ch([54.5, 32.6], "ایران", S(3) + 0.6, S(4) + 0.3, false, "dark", 40)}
      {ch(C.badh, "کوه‌های آذربایجان", T_AZ - 0.05, T_BABAK4 + 0.6, true)}
      {ch(C.badh, "قلعه‌ی بذ", T_GHALE - 0.3, T_SAKHRE - 0.1, true)}
      {ch(C.badh, "شکست ۱", T_SHEK7 + 0.1, T_SHEK8 + 0.4, false, "red", 32, -70)}
      {ch(C.badh, "شکست ۲", T_SHEK8 + 0.1, E(8) + 0.4, false, "red", 32, 80)}
      {ch(C.samarra, "سامرا", S(11) + 0.4, E(11) + 0.2, false)}
      {ch(C.ush, "اُسروشنه، تاجیکستانِ امروز", T_OSRU - 0.05, T_ASIA - 0.1, false)}
      {ch([58, 39.4], "≈ ۱۹۰۰ کیلومتر", T_ASIA + 0.3, S(13) + 0.1, false, undefined, 38)}
      {ch(C.ardabil, "اردبیل", T_GH13 + 0.4, T_DOOR, false, "dark", 28)}
      {ch(C.badh, "سقوط بذ", T_SOGHUT + 0.1, S(15) + 0.9, false, "red")}
      {ch(ARAS_LABEL, "رود ارس", T_ARAS - 0.1, S(16) - 0.1, false, undefined, 32)}
      {ch(C.sahl, "سهل بن سنباط", T_SAHL15 - 0.05, S(17) - 0.1, true)}
      {ch(C.camp, "اردوی افشین", T_AFSHIN17 - 0.1, S(18) + 0.1, false, "dark")}
      {ch(C.valley, "کمین سربازان افشین", T_MONT + 0.15, T_MANO - 0.3, false, "red")}
      {ch(C.samarra, "سامرا، پایتخت خلیفه", T_SAMARRA21 - 0.05, S(22) - 0.1, false)}
      {ch(C.nishapur, "خراسان", T_KHORASAN - 0.05, E(26) + 0.4, false, "dark")}
      {ch(C.samarra, "سامرا", E(25) + 0.3, T_TANESH, false)}
      {ch(C.samarra, "پیکرش بر دار، سامرا", T_TANESH, S(28) - 0.1, false, "red")}
      {ch(C.samarra, "زندان سامرا", T_ZENDAN - 0.05, S(31) - 0.1, false, "dark")}
      {sj > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: pb.y - 300, textAlign: "center", opacity: sj, transform: `scale(${0.96 + 0.04 * sj})` }}>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 104 }}><span style={redText}>سرخ‌جامگان</span></div>
        </div>
      )}
      <Medal p={scr(cam, C.ush)} k={win(t, T_IRANI1 - 0.1, S(13) - 0.1, 0.3, 0.3) * v} im={IMG.tarikh} c={{ cx: 0.46, cy: 0.38, z: 0.25 }} label={t < S(12) ? "ایرانی" : "افشین"} />
      <Medal p={scr(cam, C.badh)} k={win(t, T_IRANI2 - 0.1, S(13) - 0.1, 0.3, 0.3) * v} im={IMG.safavid} c={{ cx: 0.602, cy: 0.53, z: 0.09 }} label={t < S(12) ? "ایرانی" : "بابک"} tone="red" />
      {/* the Afshins' palace painting next to Ushrusana */}
      {(() => {
        const k = win(t, T_OSRU + 0.1, T_ASIA + 0.2, 0.35, 0.3) * v;
        return k > 0.01 ? <Print src={IMG.mural.src} iw={IMG.mural.iw} ih={IMG.mural.ih} x={50} y={630} w={440} h={306} c={{ cx: 0.5, cy: 0.5, z: 1 }} k={k} rot={1.5} caption="نقاشی کاخ افشین‌ها، بنجیکت" /> : null;
      })()}
    </AbsoluteFill>
  );
};

/* ---------- the story timeline (L2) ---------- */
const Timeline: React.FC<{ t: number }> = ({ t }) => {
  const k = win(t, S(2) - 0.1, S(3) - 0.05, 0.35, 0.3);
  if (k <= 0.01) return null;
  const x0 = 960, x1 = 120, y = 680;
  const run = ramp(t, T_AKHAR2 - 0.1, T_AKHAR2 + 0.45, IO), back = ramp(t, E(2) - 0.1, S(3) - 0.05, IO);
  const ph = lerp(lerp(x0, x1, run), x0, back);
  const pulse = 0.6 + 0.4 * Math.sin(t * 8);
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, opacity: k }}>
      <rect x={60} y={y - 70} width={960} height={150} rx={18} fill="rgba(14,8,5,.78)" stroke="rgba(242,184,96,.45)" strokeWidth={1.5} />
      <line x1={x0} x2={x1} y1={y} y2={y} stroke="rgba(251,235,203,.5)" strokeWidth={4} />
      <line x1={x0} x2={ph} y1={y} y2={y} stroke={GOLD} strokeWidth={5} />
      {[816, 820, 825, 830, 835].map((yr) => { const x = lerp(x0, x1 + 60, (yr - 816) / 22); return <line key={yr} x1={x} x2={x} y1={y - 10} y2={y + 10} stroke="rgba(251,235,203,.6)" strokeWidth={2} />; })}
      <text x={x0} y={y + 52} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={34} fill={INK}>{FA(816)}</text>
      <circle cx={x1} cy={y} r={20 + 6 * pulse} fill="rgba(192,38,45,.35)" />
      <circle cx={x1} cy={y} r={13} fill={RED} stroke="#3a0608" strokeWidth={2} />
      <text x={x1} y={y + 56} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={40} fill="#FF8A80">؟</text>
      <circle cx={ph} cy={y} r={10} fill="#FFE3A0" style={{ filter: "drop-shadow(0 0 8px rgba(255,220,140,1))" }} />
      <text x={(x0 + x1) / 2} y={y - 26} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={INK} opacity={0.85}>آخر داستان</text>
    </svg>
  );
};

/* ---------- panels ---------- */
const PanelBox: React.FC<{ t: number; w: { a: number; b: number }; children: React.ReactNode; x?: number; y?: number; wd?: number; ht?: number; bg?: boolean }> = ({ t, w, children, x = PX, y = PY, wd = PW, ht = PH, bg = true }) => {
  const k = pk(t, w);
  if (k <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: wd, height: ht, opacity: k, transform: `translateY(${(1 - k) * 28}px) scale(${0.985 + 0.015 * k})`, borderRadius: 20, overflow: "hidden" }}>
      {bg && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, #2a1709 0%, #140b06 70%, #0d0704 100%)", border: "1.5px solid rgba(242,184,96,.45)", borderRadius: 20, boxSizing: "border-box" }} />}
      {bg && <Dust t={t} w={wd} h={ht} />}
      {children}
    </div>
  );
};

const ScrollPanel: React.FC<{ t: number }> = ({ t }) => (
  <PanelBox t={t} w={PANELS.scroll}>
    <div style={{ position: "absolute", left: 50, top: 90 }}>
      <Scroll t={t} a={PANELS.scroll.a + 0.1} write0={T_KAR - 0.08} write1={E(10) - 0.1} seal={E(10) - 0.05} title="وصیت مأمون به معتصم" line="کار بابک رو تموم کن!" />
    </div>
    <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 580, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: INK, opacity: 0.6 * ramp(t, T_VASIAT + 0.5, T_VASIAT + 1) }}>به روایت طبری</div>
  </PanelBox>
);

const TarikhPanel: React.FC<{ t: number }> = ({ t }) => {
  const k = pk(t, PANELS.tarikh);
  if (k <= 0.001) return null;
  const u = ramp(t, PANELS.tarikh.a, PANELS.tarikh.b, SOFT);
  const fallK = ramp(t, T_SOGHUT - 0.6, T_SOGHUT, LIN);
  return (
    <>
      <Print src={IMG.tarikh.src} iw={IMG.tarikh.iw} ih={IMG.tarikh.ih} x={175} y={470} w={730} h={820} c={lerpCrop({ cx: 0.55, cy: 0.45, z: 0.98 }, { cx: 0.6, cy: 0.42, z: 0.8 }, u)} k={k} rot={-1}
        caption="تاریخ‌نامه‌ی بلعمی: افشین پای قلعه‌ی بابک" filter={`brightness(${1 - 0.3 * fallK})`} />
    </>
  );
};

// Sahl's welcome: a Persian banquet miniature (host on his throne → guests at the spread), then night falls on it
const SofrehPanel: React.FC<{ t: number }> = ({ t }) => {
  const k = pk(t, PANELS.sofreh);
  if (k <= 0.001) return null;
  const u = ramp(t, PANELS.sofreh.a, PANELS.sofreh.b, SOFT);
  const night = ramp(t, T_SHAB17 - 0.25, T_SHAB17 + 0.4, LIN);
  const fl = 0.85 + 0.15 * Math.sin(t * 19) * Math.sin(t * 7.3 + 1);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, opacity: k }}>
      <Print src={IMG.banquet.src} iw={IMG.banquet.iw} ih={IMG.banquet.ih} x={170} y={620} w={740} h={680}
        c={lerpCrop({ cx: 0.66, cy: 0.44, z: 0.62 }, { cx: 0.6, cy: 0.66, z: 0.72 }, u)} k={1} rot={-0.8}
        filter={`brightness(${(1 - 0.55 * night).toFixed(3)}) saturate(${(1 - 0.4 * night).toFixed(3)})`} caption="ضیافت در کاخ؛ نگارستان، قرن ۱۶" />
      {night > 0.01 && <div style={{ position: "absolute", left: 180, top: 630, width: 720, height: 660, background: `radial-gradient(circle at 78% 70%, rgba(255,190,100,${(0.35 * fl).toFixed(3)}) 0%, rgba(255,150,60,.08) 30%, rgba(6,10,28,.5) 75%)`, opacity: night, transform: "rotate(-0.8deg)" }} />}
    </div>
  );
};

const CoinsPanel: React.FC<{ t: number }> = ({ t }) => {
  const cnt = ramp(t, T_DO - 0.05, T_DERHAM + 0.45, Easing.bezier(0.3, 0, 0.2, 1));
  const zk = ramp(t, T_ZENDE - 0.1, T_ZENDE + 0.3);
  return (
    <PanelBox t={t} w={PANELS.coins}>
      <DirhamPhoto k={ramp(t, PANELS.coins.a + 0.1, PANELS.coins.a + 0.5)} x={60} y={60} w={440} />
      <div dir="rtl" style={{ position: "absolute", left: 60, width: 440, top: 280, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 26, color: INK, opacity: 0.75 }}>درهم نقره‌ی معتصم، ۲۲۱ قمری</div>
      <svg width={PW} height={PH} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 5 }, (_, i) => <CoinStack key={i} x={600 + (i % 3) * 120 + (i > 2 ? 60 : 0)} base={560 - (i > 2 ? 0 : 0)} n={cnt * (22 + 6 * ((i * 7) % 4))} r={50} />)}
      </svg>
      <Counter v={2000000 * cnt} k={ramp(t, T_DO - 0.15, T_DO + 0.1)} x={290} y={390} unit="درهم" size={84} />
      {zk > 0.01 && (
        <div dir="rtl" style={{ position: "absolute", left: 620, top: 60, opacity: zk, transform: `scale(${1.08 - 0.08 * zk})`, background: "#4a0c10", border: "2px solid #E0565C", borderRadius: 12, padding: "8px 26px", fontFamily: FA_T, fontWeight: 900, fontSize: 52, color: INK }}>بابکِ زنده</div>
      )}
    </PanelBox>
  );
};

const QUOTE20 = ["«منو", "ارزون", "فروختی؛", "اگه", "پول", "می‌خواستی،", "من", "بیشتر", "از", "خلیفه", "بهت", "می‌دادم!»"];
const QuoteWords: React.FC<{ t: number; ws: string[]; line: number; size: number; color?: string; hi?: string[] }> = ({ t, ws, line, size, hi = [] }) => {
  const times = LINES[line].words;
  const i0 = times.findIndex((w) => norm(w.w) === norm(ws[0]));
  return (
    <div dir="rtl" style={{ textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: size, lineHeight: 1.45 }}>
      {ws.map((w, j) => {
        const tw = times[i0 + j]?.s ?? 0;
        const k = ramp(t, tw - 0.08, tw + 0.15);
        const isHi = hi.includes(norm(w));
        return <span key={j} style={{ display: "inline-block", margin: "0 9px", opacity: 0.18 + 0.82 * k, ...(isHi ? goldText : { color: INK, textShadow: SHADOW }) }}>{w}</span>;
      })}
    </div>
  );
};
const QuotePanel: React.FC<{ t: number }> = ({ t }) => {
  const grow = ramp(t, T_BISH - 0.05, T_BISH + 0.8, IO);
  const cheap = ramp(t, T_ARZOON - 0.05, T_ARZOON + 0.3);
  return (
    <PanelBox t={t} w={PANELS.quote} y={560} ht={720}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 40 }}>
        <QuoteWords t={t} ws={QUOTE20} line={20} size={56} hi={["ارزون", "بیشتر"]} />
        <div dir="rtl" style={{ marginTop: 14, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: GOLD, opacity: 0.85 }}>بابک به سهل</div>
      </div>
      <svg width={PW} height={720} style={{ position: "absolute", inset: 0 }}>
        <CoinStack x={330} base={640} n={26} r={56} />
        <CoinStack x={670} base={640} n={26 + 30 * grow} r={56} gold />
        <line x1={150} x2={850} y1={648} y2={648} stroke="rgba(242,184,96,.35)" strokeWidth={2} />
      </svg>
      <div dir="rtl" style={{ position: "absolute", left: 210, width: 240, top: 652, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: INK }}>جایزه‌ی خلیفه</div>
      <div dir="rtl" style={{ position: "absolute", left: 550, width: 240, top: 652, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: GOLD, opacity: ramp(t, T_BISH, T_BISH + 0.3) }}>پیشنهاد بابک</div>
      {cheap > 0.01 && <div style={{ position: "absolute", left: 230, width: 200, top: 444 - 0, height: 5, background: "#E0565C", opacity: cheap, transform: `scaleX(${cheap})`, transformOrigin: "100% 50%", boxShadow: "0 0 10px rgba(224,86,92,.8)" }} />}
    </PanelBox>
  );
};

const AltarPanel: React.FC<{ t: number }> = ({ t }) => {
  const part = ramp(t, T_PENHOONI - 0.1, T_PENHOONI + 0.9, SOFT);
  const W = PW, H = PH;
  return (
    <PanelBox t={t} w={PANELS.altar} bg={false}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="velvet" x1="0" y1="0" x2="1" y2="0">
            {Array.from({ length: 11 }, (_, i) => <stop key={i} offset={i / 10} stopColor={i % 2 ? "#2a0507" : "#5c0d12"} />)}
          </linearGradient>
          <radialGradient id="room" cx="0.5" cy="0.55" r="0.7"><stop offset="0" stopColor="#3a2414" /><stop offset="1" stopColor="#0a0604" /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#room)" />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={0} y={i * 82} width={W} height={2} fill="rgba(0,0,0,.35)" />)}
        <Altar x={W / 2} y={560} />
        <Flame x={W / 2} y={276} t={t} s={1.05} id="alt" />
        <rect x={0} y={0} width={W} height={H} fill="rgba(255,150,60,.06)" />
        {/* the curtain parts a little */}
        <g>
          <rect x={-20 - part * 250} y={-10} width={W / 2 + 30} height={H + 20} fill="url(#velvet)" style={{ filter: "drop-shadow(10px 0 18px rgba(0,0,0,.8))" }} />
          <rect x={W / 2 - 10 + part * 250} y={-10} width={W / 2 + 30} height={H + 20} fill="url(#velvet)" style={{ filter: "drop-shadow(-10px 0 18px rgba(0,0,0,.8))" }} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", opacity: ramp(t, T_AYIN - 0.1, T_AYIN + 0.3) }}>
        <span dir="rtl" style={{ display: "inline-block", background: "rgba(14,8,5,.85)", border: `2px solid ${GOLD}`, borderRadius: 12, padding: "6px 26px", fontFamily: FA_T, fontWeight: 900, fontSize: 48, color: GOLD }}>آیین ایران باستان</span>
      </div>
    </PanelBox>
  );
};

const PrisonPanel: React.FC<{ t: number }> = ({ t }) => {
  const W = PW, H = PH;
  const days = ramp(t, T_GHAZA - 0.1, T_GOSHNEGI + 0.2, LIN);
  const out = ramp(t, T_MORD30 - 0.05, T_MORD30 + 0.25, LIN);
  const candle = lerp(150, 40, days);
  return (
    <PanelBox t={t} w={PANELS.prison} bg={false}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <SofrehDefs />
        <defs>
          <filter id="wallTex"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.05" numOctaves={4} seed={21} /><feColorMatrix type="matrix" values="0 0 0 0 0.16 0 0 0 0 0.12 0 0 0 0 0.09 0 0 0 0.9 0" /></filter>
          <linearGradient id="wax2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#bfae8e" /><stop offset="0.45" stopColor="#f3e7cc" /><stop offset="1" stopColor="#9a8a6c" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="#140d08" />
        <rect width={W} height={H} filter="url(#wallTex)" opacity={0.9} />
        {Array.from({ length: 6 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={c * 180 - (r % 2) * 90} y={r * 92} width={176} height={88} fill="none" stroke="rgba(0,0,0,.5)" strokeWidth={4} />))}
        <rect x={0} y={470} width={W} height={180} fill="#2a1a0e" />
        <rect x={0} y={470} width={W} height={8} fill="rgba(255,200,140,.12)" />
        {/* bread pieces disappear, one a day; the bowl empties */}
        {Array.from({ length: 5 }, (_, i) => {
          const gone = ramp(t, lerp(T_GHAZA, T_GOSHNEGI, i / 5) - 0.05, lerp(T_GHAZA, T_GOSHNEGI, i / 5) + 0.25, LIN);
          return <ellipse key={i} cx={250 + i * 46} cy={548 + (i % 2) * 12} rx={30} ry={18} fill="url(#breadG)" opacity={1 - gone} />;
        })}
        <g transform="translate(560 552)">
          <ellipse rx={92} ry={30} fill="#5e3a1c" />
          <ellipse rx={78} ry={22} fill="#2a1408" />
          <ellipse rx={74 * (1 - days)} ry={18 * (1 - days)} fill="#6b4a26" />
        </g>
        {/* the candle burns down and goes out */}
        <g transform={`translate(800 ${560 - candle})`}>
          <rect x={-22} y={0} width={44} height={candle} fill="url(#wax2)" />
          <ellipse cx={0} cy={0} rx={22} ry={6} fill="#f6ecd6" />
          <line x1={0} y1={0} x2={0} y2={-12} stroke="#222" strokeWidth={3} />
        </g>
        <ellipse cx={800} cy={562} rx={60} ry={12} fill="#3a2a1a" />
        <Flame x={800} y={560 - candle - 10} t={t} s={0.32} k={1 - out} id="cnd" />
        <Smoke x={800} y={560 - candle - 14} t={t} t0={T_MORD30 + 0.1} k={ramp(t, T_MORD30, T_MORD30 + 0.2)} n={8} scale={0.4} />
        <rect width={W} height={H} fill="rgba(0,0,0,1)" opacity={0.35 * out} />
      </svg>
      <div dir="rtl" style={{ position: "absolute", left: 40, top: 40, fontFamily: FA_T, fontWeight: 900, fontSize: 52, color: INK, opacity: 0.9 * ramp(t, T_GHAZA - 0.1, T_GHAZA + 0.2), textShadow: SHADOW }}>
        روز <span style={{ color: GOLD }}>{FA(1 + Math.floor(days * 14.99))}</span>
      </div>
    </PanelBox>
  );
};

/* ---------- captions ---------- */
const KW = ["بابک", "خلیفه‌ی", "خلیفه", "بغداد", "۲۰", "۲۰۰", "عرب‌ها", "ایران", "آذربایجان،", "قلعه", "بذ", "باریک", "مأمون", "شکست", "معتصم", "ایرانی", "افشین", "اسروشنه", "تنگ", "۸۳۷", "سقوط",
  "مخفی", "ارس", "سهل", "سفره", "پیک", "میلیون", "درهم", "شکار", "دره", "سامرا", "فیل", "جلاد", "خراسان", "زندان", "آیین", "باستان", "گشنگی", "کلیبر", "دنبال", "خواب", "بی", "جمع"];
const KR = ["خون", "سرخ", "سرخ‌جامگان", "صورتش", "مالید", "زرد", "ترس", "پریده", "دار"];
const isK = (w: string, L: string[]) => L.some((k) => norm(w) === norm(k));
type Chunk = { words: { w: string; s: number; e: number; kw: 0 | 1 | 2 }[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  LINES.forEach((ln) => {
    const timed = ln.words.map((w) => ({ ...w, kw: (isK(w.w, KR) ? 2 : isK(w.w, KW) ? 1 : 0) as 0 | 1 | 2 }));
    for (let i = 0; i < timed.length;) {
      let j = i + 1, chars = timed[i].w.length;
      while (j < timed.length && j - i < 4 && chars + timed[j].w.length < 22 && !/[.،؛؟:!…»]$/.test(timed[j - 1].w)) { chars += timed[j].w.length; j++; }
      // never leave one short word alone at the end of a line
      if (timed.length - j === 1 && timed[j].w.length <= 5) j++;
      const ws = timed.slice(i, j);
      out.push({ words: ws, s: ws[0].s, e: ws[ws.length - 1].e });
      i = j;
    }
  });
  return out;
})();
const QUOTE_OFF = [{ a: T_MANO - 0.1, b: E(20) + 0.1 }, { a: T_KHOON25 - 0.1, b: E(25) + 0.1 }];
const Captions: React.FC<{ t: number }> = ({ t }) => {
  if (t > T_END || QUOTE_OFF.some((q) => t >= q.a && t <= q.b)) return null;
  const i = CHUNKS.findIndex((c, k) => t >= c.s - 0.08 && t < (CHUNKS[k + 1] ? Math.min(CHUNKS[k + 1].s - 0.08, c.e + 0.5) : c.e + 0.3));
  if (i < 0) return null;
  const c = CHUNKS[i];
  const k = cl((t - c.s + 0.08) / 0.14);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top: 1330, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 64, lineHeight: 1.35, transform: `translateY(${(1 - k) * 14}px)`, opacity: k }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        const col = w.kw === 2 ? (on ? "#FF6A6A" : "rgba(255,106,106,.5)") : w.kw === 1 ? (on ? GOLD : "rgba(242,184,96,.55)") : on ? "#fff" : "rgba(255,255,255,.55)";
        return <span key={j} style={{ color: col, textShadow: SHADOW, margin: "0 8px", display: "inline-block" }}>{w.w.replace(/[ً-ْ]/g, "").replace(/[«»:…!؛]/g, "").replace(/[،.]$/, "")}</span>;
      })}
    </div>
  );
};
// L25's quote, big and gold, word by word (the captions step aside)
const QUOTE25a = ["«خون", "که", "از", "تنم", "بره", "رنگم", "زرد", "میشه؛"], QUOTE25b = ["نمی‌خوام", "خلیفه", "فکر", "کنه", "از", "ترس", "رنگم", "پریده!»"];
const Quote25: React.FC<{ t: number }> = ({ t }) => {
  const k = win(t, T_KHOON25 - 0.15, E(25) + 0.3, 0.25, 0.3);
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1210, opacity: k }}>
      <QuoteWords t={t} ws={QUOTE25a} line={25} size={58} hi={["زرد"]} />
      <QuoteWords t={t} ws={QUOTE25b} line={25} size={58} hi={["ترس"]} />
    </div>
  );
};

/* ---------- the end card ---------- */
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, T_END, T_END + 0.5, OUT);
  if (k <= 0.001) return null;
  return (
    <AbsoluteFill style={{ background: `rgba(14,8,5,${0.9 * k})` }}>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 40, color: INK, opacity: 0.85 }}>قصه‌های تاریخ ایران</div>
        <div style={{ marginTop: 34, fontFamily: FA_T, fontWeight: 900, fontSize: 120, lineHeight: 1.2 }}><span style={redText}>بابک خرمدین</span></div>
        <div style={{ marginTop: 26, fontFamily: FA_UI, fontWeight: 700, fontSize: 40, color: GOLD }}>{FA(816)} تا {FA(838)} میلادی</div>
      </div>
      <FollowBtn k={ramp(t, T_END + 0.3, T_END + 0.7)} press={ramp(t, T_END + 1.2, T_END + 1.45)} y={1060} />
    </AbsoluteFill>
  );
};

/* ---------- composition ---------- */
export const V70: React.FC<{ silent?: boolean; times?: number[] }> = ({ times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / FPS;
  // the hook is a hand-inked cartoon (Hook.tsx); it whips out onto the map at line 3
  if (t < S(3) - 0.12) return <ToonHook t={t} />;
  const cam = camAt(t), next = camAt(t + 1 / FPS);
  const dim = dimAt(t);
  const covered = fullCover(t);
  const night = Math.max(win(t, SHRINK1 - 0.2, S(3) - 0.1, 0.6, 0.6), win(t, T_SHAB17 - 0.25, S(18) + 0.3, 0.5, 0.4));
  const blade = ramp(t, T_BORID - 0.32, T_BORID + 0.06, Easing.bezier(0.4, 0, 0.9, 1));
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      {!covered && (
        <>
          <MapLayer cam={cam} next={next} dim={dim} night={night * 0.4} />
          <MapOverlay t={t} cam={cam} dim={dim} />
          <Labels t={t} cam={cam} dim={dim} />
        </>
      )}
      <FullShots t={t} />
      {!covered && (
        <>
          <ScrollPanel t={t} />
          <TarikhPanel t={t} />
          <SofrehPanel t={t} />
          <CoinsPanel t={t} />
          <QuotePanel t={t} />
          <AltarPanel t={t} />
          <PrisonPanel t={t} />
          <Timeline t={t} />
        </>
      )}
      {t >= BLACK.a && t <= BLACK.b && <AbsoluteFill style={{ background: "#000" }} />}
      {t > T_BORID - 0.4 && t < T_BORID + 0.12 && <Blade u={blade} glint={ramp(t, T_BORID - 0.2, T_BORID + 0.05, LIN)} />}
      <L24Picture t={t} />
      <HookPicture t={t} />
      <Card t={t} />
      <YearBadge t={t} />
      <YearNote t={t} />
      {(() => { const p = win(t, T_KALEYBAR - 0.2, S(32) + 0.6, 0.3, 0.3); return p > 0.01 ? <Chip p={{ x: 540, y: 300 }} text="قلعه‌ی بابک، کلیبر؛ امروز" k={p} size={40} /> : null; })()}
      <FollowBtn k={ramp(t, T_DONBAL - 0.4, T_DONBAL - 0.1) * (1 - ramp(t, T_END, T_END + 0.25))} press={ramp(t, T_DONBAL + 0.25, T_DONBAL + 0.5)} />
      <Quote25 t={t} />
      <Captions t={t} />
      <EndCard t={t} />
      {t < HOOK_END && <AbsoluteFill style={{ opacity: 1 - ramp(t, S(3) - 0.12, HOOK_END, LIN) }}><ToonHook t={t} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
// word times kept for the next pass (sound cues)
export const V70_CUES = { T_BAZ, T_MAMUN7, T_GOM, T_ARAB, T_POOL, T_FIL, T_HAME, T_CHESHM, T_TARS, hookK };
