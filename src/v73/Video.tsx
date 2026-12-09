import React from "react";
import { AbsoluteFill, Easing, Html5Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { K, rnd, FinishDefs, FinishTop, Ink, Part, Fill } from "./ink70";
import type { Pt } from "./ink70";
import { Villager, Sahl, Soldier } from "./cast70";
import type { ExT } from "./cast70";
import { EX, Beggar, Dealer, Hand, GoldCoin, B_SEAT, B_FOOT, D_FOOT } from "./cast";
import type { Ex, ArmPose } from "./cast";
import { AmirKabir, AmirHead, Desk, Child, ChildHead, Mother, Farman, HatAlone, A_FOOT, C_FOOT, ROBE, FUR } from "./cast73";
import type { AmirEx } from "./cast73";
import { SetDefs, StreetA, Pigeon } from "./sets";
import { Office, Cellar, Sickroom, Bed, Hammam, PoolWater } from "./sets73";
import WORDS from "./words.json";

// v73 «امیرکبیر و واکسن آبله» (Agarlogy reel): the user's narration (their take, 1.25×, pauses ≤0.3 s), told in the
// v71 hand-inked cel engine. The user asked for calm, purposeful motion: no springs, no whips, no shake — slow eased
// poses, gentle camera drift, hard cuts. The hook (he weeps) is the end of the story; lines 2–5 are a sepia flashback.

export const FPS = 30;
export const FA_T = "Estedad", FA_UI = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v73 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- timing ---------- */
type Wd = { si: number; wi: number; w: string; s: number; e: number };
const WS = WORDS as Wd[];
const norm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌]/g, "");
const W = (si: number, w: string, nth = 0) => {
  const xs = WS.filter((q) => q.si === si && norm(q.w) === norm(w));
  if (!xs[nth]) throw new Error(`word ${w}#${nth} not in line ${si}`);
  return xs[nth].s;
};
const VO_END = WS[WS.length - 1].e;
export const TOTAL = VO_END + 1.3;
export const FRAMES = Math.ceil(TOTAL * FPS);
export const V73_FPS = FPS, V73_FRAMES = FRAMES;

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const OUT = Easing.bezier(0.2, 0.8, 0.2, 1), IO = Easing.bezier(0.65, 0, 0.35, 1);
const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));

/* calm pose changes: each key eases from the previous value over d seconds (no overshoot) */
const sm = (t: number, keys: [number, number][], d = 0.45) => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  if (i === 0 || t < keys[i][0]) return keys[0][1];
  return lerp(keys[i - 1][1], keys[i][1], IO(cl((t - keys[i][0]) / d)));
};
const smP = (t: number, keys: [number, ArmPose][], d = 0.45): ArmPose => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  const u = i === 0 ? 1 : cl((t - keys[i][0]) / d);
  return [sm(t, keys.map(([k, p]) => [k, p[0]]), d), sm(t, keys.map(([k, p]) => [k, p[1]]), d), (u > 0.5 || i === 0 ? keys[i][1][2] : keys[i - 1][1][2])];
};
const keyAt = <T,>(t: number, keys: [number, T][]): T => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; return keys[i][1]; };
/* a living face, kept quiet: a blink every ~3.5 s, a small glance every ~1.8 s */
const live = <E extends { open: number; look: [number, number]; shock?: boolean }>(ex: E, t: number, seed: number): E => {
  const p = 3.2 + rnd(seed) * 1.2, ph = (t + rnd(seed + 1) * p) % p;
  const b = ex.shock || ex.open < 0.15 ? 1 : ph < 0.1 ? 0.05 : 1;
  const st = Math.floor(t / 1.8 + rnd(seed + 2) * 3);
  return { ...ex, open: ex.open * b, look: [cl(ex.look[0] + (rnd(seed + st * 7) - 0.5) * 0.16, -1, 1), cl(ex.look[1] + (rnd(seed + st * 13) - 0.5) * 0.1, -1, 1)] };
};
/* lips move on the spoken words of a line */
const talking = <E extends Ex>(ex: E, t: number, si: number): E => {
  const w = WS.find((q) => q.si === si && t >= q.s && t <= q.e);
  if (!w) return { ...ex, mouth: ex.mouth === "o" ? "line" : ex.mouth };
  const u = (t - w.s) / Math.max(0.05, w.e - w.s);
  return { ...ex, mouth: "o", jaw: 0.12 + 0.35 * Math.sin(Math.PI * cl(u)) * (0.6 + 0.4 * rnd(w.wi + si * 31)) };
};
const talkT = (ex: ExT, t: number, si: number): ExT => {
  const w = WS.find((q) => q.si === si && t >= q.s && t <= q.e);
  return w && Math.sin(Math.PI * cl((t - w.s) / Math.max(0.05, w.e - w.s))) > 0.35 ? { ...ex, mouth: "open" } : ex;
};
const breathe = (t: number, k = 1) => Math.sin(t * 1.9) * k;

/* ---------- placing ---------- */
type Pl = { x: number; y: number; s: number; fy: number; m?: 1 | -1 };
const At: React.FC<Pl & { children: React.ReactNode; rot?: number; op?: number }> = ({ x, y, s, fy, m = 1, rot = 0, op, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * m} ${s}) translate(-500 ${-fy})`} opacity={op}>{children}</g>
);
const P_AD: Pl = { x: 600, y: 2000, s: 0.7, fy: A_FOOT }; // Amir at his desk: face ≈ (600, 1006), desk top 1454
const P_AR: Pl = { x: 800, y: 1960, s: 0.5, fy: A_FOOT }; // at the desk, on the right of a wide shot
const P_AS: Pl = { x: 650, y: 1900, s: 0.6, fy: A_FOOT }; // standing, full body
const P_DEAL: Pl = { x: 360, y: 1980, s: 0.62, fy: D_FOOT };
const FACE_Y = P_AD.y + (470 - A_FOOT) * P_AD.s;

/* ---------- camera ---------- */
type Cam = { x: number; y: number; z: number };
const clampCam = (c: Cam): Cam => {
  const hw = 540 / c.z, hh = 960 / c.z;
  return { ...c, x: cl(c.x, -300 + hw, 1380 - hw), y: cl(c.y, -300 + hh, 2220 - hh) };
};
const camLerp = (a: Cam, b: Cam, u: number): Cam => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u) });

/* ---------- expressions ---------- */
const A: Record<string, AmirEx> = {
  work: { brow: 0.1, open: 0.6, look: [0, 0.8], mouth: "line" },
  stern: { brow: 0.35, open: 0.85, look: [0, 0], mouth: "line" },
  order: { brow: 0.45, open: 0.9, look: [-0.7, -0.1], mouth: "line" },
  sad: { brow: 0, open: 0.7, look: [-0.5, 0.2], mouth: "frown", sad: 0.7 },
  weep: { brow: 0, open: 0.35, look: [0, 0.6], mouth: "frown", sad: 1, tears: 1, wet: 1 },
  closed: { brow: 0, open: 0, look: [0, 0], mouth: "frown", sad: 1 },
  speak: { brow: 0.05, open: 0.8, look: [0, 0], mouth: "line", sad: 0.8, wet: 1, tears: 1 },
  portrait: { brow: 0.2, open: 0.85, look: [0.1, 0], mouth: "line" },
};
const ET: Record<string, ExT> = {
  whisper: { brow: 0.4, open: 0.55, look: [-0.7, 0], mouth: "smirk" },
  wide: { brow: -0.5, open: 1, look: [-0.5, -0.1], mouth: "open", browUp: 0.6 },
};

/* ---------- props ---------- */
const Sword: React.FC = () => (
  <g>
    <Ink p={[[0, 0], [260, -40], [500, -130], [640, -230]]} w={30} s={9001} c="#c9ced8" taper={0.15} />
    <Ink p={[[20, -6], [270, -48], [500, -136]]} w={5} s={9002} c="#fff" op={0.7} />
    <Part p={[[-40, -40], [0, -10], [10, 30], [-30, 10]]} c={K.gold} s={9003} w={3} />
    <Part p={[[-170, 30], [-40, 0], [-36, 24], [-166, 56]]} c="#3a2418" s={9005} w={3} />
  </g>
);
const Pouch: React.FC = () => <Part p={[[-40, 0], [40, 0], [56, 80], [30, 120], [-30, 120], [-56, 80]]} c="#7a4a2e" s={9011} w={3.5} />;
const Amulets: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Ink p={[[-500, 0], [0, 60], [500, 0]]} w={5} s={9021} c="#5a3a1e" />
    {[[-300, 30, "tri"], [-120, 52, "eye"], [60, 56, "paper"], [240, 44, "tri"], [400, 24, "eye"]].map(([x, y, k], i) => {
      const sw = Math.sin(t * 1.1 + i) * 3;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${sw})`}>
          <Ink p={[[0, 0], [0, 120]]} w={3} s={9031 + i} c="#5a3a1e" />
          {k === "tri" && <Part p={[[-50, 120], [50, 120], [0, 230]]} c="#6b3a22" s={9041 + i} w={3.5} />}
          {k === "tri" && <Ink p={[[-30, 140], [30, 140]]} w={2.4} s={9046 + i} c={K.gold} />}
          {k === "eye" && <><circle cy={170} r={50} fill="#1f5fae" /><circle cy={170} r={30} fill="#f2f2f2" /><circle cy={170} r={14} fill="#122" /></>}
          {k === "paper" && <><Part p={[[-60, 120], [60, 120], [64, 330], [-56, 334]]} c="#efe0bc" s={9051} w={3} />{[0, 1, 2, 3].map((j) => <Ink key={j} p={[[40, 160 + j * 40], [0, 170 + j * 40], [-40, 158 + j * 40]]} w={3} s={9052 + j} c={K.redD} wob={2} />)}</>}
        </g>
      );
    })}
  </g>
);
const coin = (x: number, y: number, k: number, s: number) => k > 0 && (
  <g key={s} transform={`translate(${x} ${y - (1 - k) * 140})`} opacity={cl(k * 3)}><GoldCoin r={44} s={s} tilt={0.42} /></g>
);
const Smoke: React.FC<{ t: number; k: number; eyes: number }> = ({ t, k, eyes }) => (
  <g opacity={k}>
    {Array.from({ length: 9 }, (_, i) => {
      const ph = (t * 0.12 + i / 9) % 1;
      return <ellipse key={i} cx={640 + Math.sin(t * 0.6 + i * 1.7) * 60} cy={1250 - ph * 620} rx={90 + ph * 120} ry={60 + ph * 70} fill="#2a1f3a" opacity={0.55 * Math.sin(Math.PI * ph)} />;
    })}
    {eyes > 0 && [-40, 40].map((d, i) => <g key={i} opacity={eyes}><ellipse cx={660 + d} cy={820} rx={22} ry={9} fill="#ffd040" /><circle cx={660 + d} cy={820} r={40} fill="#ffd040" opacity={0.2} /></g>)}
  </g>
);

/* ---------- shots ---------- */
type Shot = { t0: number; n: string; mem?: boolean; cam: [Cam, Cam]; draw: (t: number, lt: number, u: number) => React.ReactNode; capTop?: number };
const T = {
  gozasht: W(0, "گذاشت"), gerist: W(0, "گریست"), hame0: W(0, "همه"),
  amma1: W(1, "اما"), jang: W(1, "جنگ"), shekast: W(1, "شکست"),
  hame2: W(2, "همه‌چیز"), dastur: W(2, "دستور"), vaksan2: W(2, "واکسن"), panj2: W(2, "۵"), toman2: W(2, "تومان"),
  amma3: W(3, "اما"), jen: W(3, "جن"), khun: W(3, "خون"),
  mardom: W(4, "مردم"), zirzamin: W(4, "زیرزمین"), penhan: W(4, "پنهان"),
  tuli: W(5, "طولی"), parpar: W(5, "پرپر"),
  vaghti6: W(6, "وقتی"), jarime6: W(6, "جریمه"), malum: W(6, "معلوم"), ghran: W(6, "قران"),
  amir7: W(7, "امیرکبیر"), khodesh: W(7, "خودش"), jarime7: W(7, "جریمه"), hormat: W(7, "حرمت"), ghanun: W(7, "قانون"),
  va8: W(8, "و"), ashk: W(8, "اشک‌هاش"),
  vaghti9: W(9, "وقتی"), agha: W(9, "آقا"),
  sarasho10: W(10, "سرشو"), goft: W(10, "گفت"),
  baraye11: W(11, "برای"), khorafat: W(11, "خرافات"),
  amir12: W(12, "امیرکبیر"), ghatl: W(12, "قتل"),
  salha: W(13, "سال‌ها"), able13: W(13, "آبله"),
};

/* Amir at his desk, with a pose script */
const AtDesk: React.FC<{ t: number; pl: Pl; ex: AmirEx; bow?: number; sob?: number; armL?: ArmPose; armR?: ArmPose; propR?: React.ReactNode }> = ({ t, pl, ex, bow = 0, sob = 0, armL, armR, propR }) => (
  <At {...pl}><AmirKabir ex={ex} bow={bow} sob={sob} breath={breathe(t, 0.6)} armL={armL} armR={armR} propR={propR} desk={<Desk />} /></At>
);
const WRITE_L: ArmPose = [8, 66, "open"], WRITE_R: ArmPose = [-10, -70, "pinch"];
const FOLD_L: ArmPose = [25, 65, "relax"], FOLD_R: ArmPose = [-25, -65, "relax"];
const REST_L: ArmPose = [12, 58, "relax"], REST_R: ArmPose = [-12, -58, "relax"];
const sobK = (t: number, k = 1) => k * (0.5 + 0.5 * Math.sin(t * 6.5)) * (0.6 + 0.4 * Math.sin(t * 1.3));
const Pen = <g><Ink p={[[0, 0], [0, 150]]} w={7} s={9061} c="#3a2418" /><Part p={[[-5, 150], [5, 150], [0, 176]]} c={K.ink} s={9062} w={2} /></g>;

const SHOTS: Shot[] = [
  /* 1 «امیر کبیر سرشو گذاشت روی میز» — his room: he writes; then lays his head down on his arms */
  { t0: 0, n: "اتاق امیرکبیر: می‌نویسد، بعد سرش را روی دست‌ها روی میز می‌گذارد", cam: [{ x: 560, y: 1080, z: 1.0 }, { x: 590, y: 1070, z: 1.1 }],
    draw: (t) => {
      const bow = ramp(t, T.gozasht - 0.1, T.gozasht + 0.75, IO);
      return (
        <>
          <Office t={t} />
          <AtDesk t={t} pl={P_AD} ex={live(bow > 0.3 ? A.closed : A.work, t, 11)} bow={bow} sob={sobK(t, ramp(t, T.gozasht + 0.8, T.gozasht + 1.4))}
            armL={smP(t, [[0, WRITE_L], [T.gozasht - 0.1, FOLD_L]], 0.7)} armR={smP(t, [[0, WRITE_R], [T.gozasht - 0.1, FOLD_R]], 0.7)} propR={t < T.gozasht ? Pen : undefined} />
        </>
      );
    } },
  /* 2 «طوری گریست» — closer: the bowed head on his arms, the shoulders shaking softly */
  { t0: T.gerist - 0.15, n: "نزدیک‌تر: سر روی دست‌ها، شانه‌ها آرام می‌لرزند", cam: [{ x: 600, y: 1150, z: 1.7 }, { x: 600, y: 1170, z: 1.82 }],
    draw: (t) => (<><Office t={t} blur={4} /><AtDesk t={t} pl={P_AD} ex={A.closed} bow={1} sob={sobK(t)} armL={FOLD_L} armR={FOLD_R} /></>) },
  /* 3 «که همه شوکه شدن» — the clerk and a servant at the side, shocked */
  { t0: T.hame0 - 0.1, n: "منشی و خدمتکار، شوکه", cam: [{ x: 560, y: 1330, z: 1.3 }, { x: 560, y: 1320, z: 1.38 }],
    draw: (t) => (
      <>
        <Office t={t} blur={4} />
        <At x={780} y={1990} s={0.5} fy={1890}><Villager s={9101} coat="#6a7a8a" coatD="#4a5868" capC="#3a2a2a" armL={[-10, 30]} armR={[10, -30]} /></At>
        <At {...P_DEAL}><Dealer ex={live({ ...EX.shock, look: [0.7, 0.2] }, t, 21)} noPurse breath={breathe(t)} armL={[-20, 60, "open"]} armR={[20, -60, "open"]} /></At>
      </>
    ) },
  /* 4 «اما علتش نه جنگ بود و نه شکست سیاسی» — on his desk: a sword, then the state seal on a decree; the camera passes over */
  { t0: T.amma1 - 0.1, n: "روی میز: شمشیر (نه جنگ) و فرمان مُهردار (نه سیاست)", cam: [{ x: 380, y: 980, z: 1.15 }, { x: 700, y: 980, z: 1.15 }],
    draw: (t) => (
      <>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#5a331e" />
        {Array.from({ length: 14 }, (_, i) => <Ink key={i} p={[[-300, -200 + i * 170], [1380, -180 + i * 170]]} w={3} s={9201 + i} c="#4a2a18" wob={4} />)}
        <g transform="translate(120 1000) rotate(-8)"><Sword /></g>
        <g transform="translate(860 980) rotate(4) scale(0.95)"><Farman s={9211} /></g>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#140a06" opacity={0.15} />
      </>
    ) },
  /* 5 «همه‌چیز از روزی شروع شد که امیرکبیر دستور داد» — FLASHBACK (sepia): he stands and dictates, pointing; the clerk writes */
  { t0: T.hame2 - 0.1, mem: true, n: "فلش‌بک: امیرکبیر ایستاده دستور می‌دهد، منشی می‌نویسد", cam: [{ x: 540, y: 1180, z: 1.0 }, { x: 560, y: 1160, z: 1.06 }],
    draw: (t) => (
      <>
        <Office t={t} />
        <At {...P_AS}><AmirKabir ex={live(t > T.dastur ? A.order : { ...A.stern, look: [-0.5, 0] }, t, 11)} breath={breathe(t)} armL={smP(t, [[0, [-8, 6, "relax"]], [T.dastur, [-96, -36, "point"]]], 0.6)} armR={[10, -8, "relax"]} /></At>
        <At x={240} y={1930} s={0.6} fy={D_FOOT}><Dealer ex={live({ ...EX.neutral, look: [0.3, 0.8] }, t, 21)} noPurse breath={breathe(t)} armL={[-6, 40, "open"]} armR={[-4, -80, "pinch"]} propR={Pen} /></At>
      </>
    ) },
  /* 6 «هر کس بچه‌اش رو واکسن آبله نزنه» — the vaccinator's lancet scratches a child's arm */
  { t0: T.vaksan2 - 0.12, mem: true, n: "آبله‌کوب با نیشتر روی بازوی بچه خراش می‌زند", cam: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 960, z: 1.08 }],
    draw: (t, lt) => {
      const sc = (k: number) => cl((lt - 0.3 - k * 0.32) / 0.25);
      const dx = lt > 0.3 && lt < 1.3 ? Math.sin((lt - 0.3) * Math.PI * 3) * 14 : 0;
      return (
        <>
          <Sickroom t={t} blur={10} />
          <Part p={[[-300, 880], [260, 900], [270, 1120], [-300, 1130]]} c="#7a8a3a" s={9301} w={5} />
          <Part p={[[230, 920], [820, 950], [880, 1010], [820, 1070], [230, 1100]]} c={K.skin} s={9303} w={5} />
          <Fill p={[[230, 1060], [820, 1040], [830, 1070], [230, 1100]]} c={K.skinD} s={9305} op={0.7} />
          {[0, 1, 2].map((k) => sc(k) > 0 && <Ink key={k} p={[[470 + k * 34, 980], [470 + k * 34 + 20 * sc(k), 1010]]} w={4} s={9311 + k} c="#b3141c" />)}
          <g transform={`translate(${760 + dx} 560) rotate(30) scale(2.4)`}><Hand k="pinch" s={9321} prop={<Part p={[[-4, 0], [4, 0], [2, 56], [0, 66], [-2, 56]]} c="#d8dde6" s={9331} w={2} />} /></g>
          <Part p={[[880, 300], [1300, 200], [1380, 700], [900, 640]]} c="#3a4a5a" s={9341} w={5} />
        </>
      );
    } },
  /* 7 «۵ تومان جریمه بشه» — the decree: five tomans; five gold coins settle beside it */
  { t0: T.panj2 - 0.1, mem: true, n: "فرمان: ۵ تومان جریمه؛ پنج سکه کنارش", cam: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 980, z: 1.05 }],
    draw: (t) => (
      <>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#4e2b18" />
        <g transform="translate(470 860) rotate(-3) scale(1.25)">
          <Farman s={9401}>
            <text x={0} y={60} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={120} fill={K.redD}>۵ تومان</text>
            <text x={0} y={170} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={70} fill={K.fine}>جریمه</text>
          </Farman>
        </g>
        {[0, 1, 2, 3, 4].map((i) => coin(860, 1330 - i * 26, ramp(t, T.toman2 + i * 0.16, T.toman2 + i * 0.16 + 0.3), 9411 + i * 3))}
      </>
    ) },
  /* 8 «اما رمال‌ها شایعه کرده بودن واکسن» — the bazaar: a fortune-teller whispers to the townsfolk */
  { t0: T.amma3 - 0.1, mem: true, n: "بازار: رمال در گوش مردم شایعه می‌کند", cam: [{ x: 560, y: 1320, z: 1.12 }, { x: 600, y: 1300, z: 1.2 }],
    draw: (t, _lt) => (
      <>
        <StreetA t={t} crowd={false} />
        {[[220, 1, 9501, "#8a6a3a", "#6a4a2a"], [420, 1, 9511, "#5a7a8a", "#3a5a6a"]].map(([x, _m, s, c, cd]) => (
          <At key={s as number} x={x as number} y={1930} s={0.46} fy={1890}><Villager s={s as number} coat={c as string} coatD={cd as string} capC="#3a2a2a" /></At>
        ))}
        <At x={790} y={1920} s={0.55} fy={1890}><Sahl ex={talkT(live(ET.whisper, t, 31), t, 3)} armL={[-14, 8]} armR={[sm(t, [[0, 14], [T.amma3 + 0.5, 150]], 0.7), sm(t, [[0, -8], [T.amma3 + 0.5, 20]], 0.7), "point"]} /></At>
      </>
    ) },
  /* 9 ««جن» وارد خون بچه می‌کنه» — close on him: dark smoke behind, two eyes open in it */
  { t0: T.jen - 0.2, mem: true, n: "رمال نزدیک؛ دود سیاه پشتش، دو چشم در دود", cam: [{ x: 760, y: 1120, z: 2.0 }, { x: 760, y: 1100, z: 2.15 }],
    draw: (t) => (
      <>
        <StreetA t={t} crowd={false} blur={7} />
        <rect x={-400} y={-400} width={1880} height={2800} fill="#1a1020" opacity={ramp(t, T.jen - 0.2, T.jen + 0.6) * 0.45} />
        <Smoke t={t} k={ramp(t, T.jen - 0.2, T.jen + 0.5)} eyes={ramp(t, T.jen + 0.2, T.jen + 0.7)} />
        <At x={790} y={1920} s={0.55} fy={1890}><Sahl ex={talkT(live(ET.wide, t, 31), t, 3)} armL={[-14, 8]} armR={[150, 20, "point"]} /></At>
      </>
    ) },
  /* 10 «مردم هم از ترس بچه‌هاشونو تو زیرزمین … پنهان می‌کردن» — a cellar: a mother in a chador holds two children; the door's light narrows */
  { t0: T.mardom - 0.1, mem: true, n: "زیرزمین: مادر چادری دو بچه را بغل کرده؛ نور در کم می‌شود", cam: [{ x: 540, y: 1200, z: 1.1 }, { x: 540, y: 1180, z: 1.2 }],
    draw: (t) => (
      <>
        <Cellar t={t} door={lerp(1, 0.25, ramp(t, T.penhan - 0.2, T.penhan + 0.6, IO))} />
        <At x={480} y={1720} s={0.62} fy={1880}><Mother ex={live({ ...EX.fear, look: [0.6, -0.5] }, t, 41)} breath={breathe(t)} /></At>
        <At x={330} y={1760} s={0.5} fy={C_FOOT}><Child ex={live({ ...EX.fear, look: [0.4, -0.3] }, t, 51)} s={9601} armR={[20, -40, "relax"]} /></At>
        <At x={630} y={1770} s={0.48} fy={C_FOOT}><Child ex={live({ ...EX.fear, look: [-0.3, -0.2] }, t, 52)} s={9701} girl armL={[-20, 40, "relax"]} /></At>
      </>
    ) },
  /* 11 «طولی نکشید که دو تا بچه» — a sickroom: the child in bed with the pox, the father beside him */
  { t0: T.tuli - 0.1, mem: true, n: "اتاق بیمار: بچه‌ی آبله‌ای در بستر، پدر کنارش", cam: [{ x: 540, y: 1300, z: 1.2 }, { x: 560, y: 1320, z: 1.3 }],
    draw: (t) => (
      <>
        <Sickroom t={t} />
        <At x={250} y={1660} s={0.5} fy={B_SEAT + 60}><Beggar ex={live({ ...EX.grief, look: [0.7, 0.6] }, t, 61)} breath={breathe(t)} mat={false} /></At>
        <g transform="translate(640 1620) scale(1.05)">
          <Bed s={9801}><g transform="translate(-270 -40) rotate(-78) scale(0.45) translate(-500 -1080)"><ChildHead ex={{ ...EX.blink, mouth: "frown" }} s={9811} pox={1} /></g></Bed>
        </g>
      </>
    ) },
  /* 12 «جلوی چشم پدرهاشون پرپر شدن» — the lamp goes out; two small shrouds, two fathers bowed */
  { t0: T.parpar - 0.5, mem: true, n: "چراغ خاموش می‌شود؛ دو کفن کوچک، دو پدر سرافکنده", cam: [{ x: 540, y: 1300, z: 1.05 }, { x: 540, y: 1300, z: 1.1 }],
    draw: (t) => {
      const fl = 1 - ramp(t, T.parpar + 0.2, T.parpar + 0.6);
      return (
        <>
          <Sickroom t={t} flame={fl} />
          <At x={180} y={1640} s={0.46} fy={B_SEAT + 60} rot={4}><Beggar ex={{ ...EX.grief, open: 0.2, look: [0, 1] }} breath={breathe(t, 0.5)} mat={false} /></At>
          <At x={930} y={1880} s={0.46} fy={1890} rot={-3}><Villager s={9901} coat="#6a5a4a" coatD="#4a3a2a" capC="#2a2020" armL={[-4, 4]} armR={[4, -4]} /></At>
          <g transform="translate(400 1660) scale(0.62)"><Bed s={9911} shroud /></g>
          <g transform="translate(720 1760) scale(0.62)"><Bed s={9921} shroud /></g>
          <rect x={-400} y={-400} width={1880} height={2800} fill="#0a0604" opacity={(1 - fl) * 0.45} />
        </>
      );
    } },
  /* 13 «وقتی پدرها رو آوردن پیش امیرکبیر» — back in his room (colour): a guard brings the two fathers before his desk */
  { t0: T.vaghti6 - 0.1, n: "اتاق امیرکبیر: نگهبان دو پدر را می‌آورد", cam: [{ x: 540, y: 1320, z: 1.0 }, { x: 540, y: 1300, z: 1.05 }],
    draw: (t, lt) => {
      const inX = lerp(-140, 0, ramp(lt, 0, 1.2, OUT));
      return (
        <>
          <Office t={t} />
          <AtDesk t={t} pl={P_AR} ex={live({ ...A.stern, look: [-0.8, 0.1] }, t, 11)} armL={REST_L} armR={REST_R} />
          <g transform={`translate(${inX} 0)`}>
            <At x={80} y={1900} s={0.44} fy={1890}><Soldier s={9951} t={t} spear={false} walk={lt < 1.2 ? lt * 1.4 : 0} /></At>
            <At x={270} y={1990} s={0.46} fy={B_FOOT}><Beggar ex={live({ ...EX.grief, look: [0.6, 0.5] }, t, 61)} stand breath={breathe(t)} /></At>
            <At x={470} y={2000} s={0.46} fy={1890}><Villager s={9901} coat="#6a5a4a" coatD="#4a3a2a" capC="#2a2020" walk={lt < 1.2 ? lt * 1.4 : 0} /></At>
          </g>
        </>
      );
    } },
  /* 14 «تا جریمه ۵ تومانی رو بگیرن» — the clerk asks for the fine, an open hand */
  { t0: T.jarime6 - 0.12, n: "منشی جریمه را می‌خواهد", cam: [{ x: 420, y: 1300, z: 1.55 }, { x: 420, y: 1290, z: 1.62 }],
    draw: (t) => (
      <>
        <Office t={t} blur={4} />
        <At {...P_DEAL}><Dealer ex={talking(live({ ...EX.neutral, brow: 0.3, look: [-0.6, 0] }, t, 21), t, 6)} noPurse breath={breathe(t)} armL={smP(t, [[0, [-10, 8, "relax"]], [T.jarime6 + 0.2, [-70, -40, "open"]]], 0.5)} /></At>
      </>
    ) },
  /* 15 «معلوم شد حتی پنج قران هم تو جیبشون ندارن» — the poor father shows his empty hands, eyes down */
  { t0: T.malum - 0.1, n: "پدر فقیر دست‌های خالی‌اش را نشان می‌دهد", cam: [{ x: 500, y: 1280, z: 1.5 }, { x: 500, y: 1300, z: 1.6 }],
    draw: (t) => (
      <>
        <Office t={t} blur={7} />
        <At x={500} y={2010} s={0.6} fy={B_FOOT}><Beggar ex={live({ ...EX.grief, look: [0, 0.8] }, t, 61)} stand tilt={sm(t, [[0, 0], [T.ghran, 6]], 0.8)} breath={breathe(t)}
          armL={smP(t, [[0, [-8, 6, "relax"]], [T.malum + 0.3, [-25, 75, "open"]]], 0.6)} armR={smP(t, [[0, [8, -6, "relax"]], [T.malum + 0.3, [25, -75, "open"]]], 0.6)} /></At>
      </>
    ) },
  /* 16 «امیرکبیر دست کرد تو جیب خودش» — he reaches into his robe and brings out a purse */
  { t0: T.amir7 - 0.1, n: "امیرکبیر دست در جیب ردایش می‌کند و کیسه درمی‌آورد", cam: [{ x: 600, y: 1150, z: 1.3 }, { x: 600, y: 1140, z: 1.36 }],
    draw: (t) => {
      const out = t > T.khodesh + 0.1;
      return (
        <>
          <Office t={t} blur={2} />
          <AtDesk t={t} pl={P_AD} ex={live({ ...A.sad, look: [0, 0.4] }, t, 11)} armL={REST_L}
            armR={smP(t, [[0, REST_R], [T.amir7 + 0.3, [10, -130, "relax"]], [T.khodesh + 0.1, [10, -100, "hold"]]], 0.5)} propR={out ? <Pouch /> : undefined} />
        </>
      );
    } },
  /* 17 «جریمه هر دو نفر رو داد تا حرمت قانون نشکنه» — ten gold tomans counted onto the desk; the seal on the decree */
  { t0: T.jarime7 - 0.12, n: "ده سکه‌ی طلا روی میز؛ مُهر روی فرمان", cam: [{ x: 540, y: 980, z: 1.0 }, { x: 540, y: 960, z: 1.06 }],
    draw: (t) => (
      <>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#5a331e" />
        {Array.from({ length: 14 }, (_, i) => <Ink key={i} p={[[-300, -200 + i * 170], [1380, -180 + i * 170]]} w={3} s={9201 + i} c="#4a2a18" wob={4} />)}
        <g transform="translate(400 820) rotate(-2) scale(1.1)"><Farman s={9401} seal={ramp(t, T.hormat - 0.1, T.hormat + 0.35)} /></g>
        {Array.from({ length: 10 }, (_, i) => coin(i < 5 ? 780 : 940, 1330 - (i % 5) * 26, ramp(t, T.jarime7 + i * 0.12, T.jarime7 + i * 0.12 + 0.3), 9431 + i * 3))}
      </>
    ) },
  /* 18 «و همون‌جا اون اشک‌هاش جاری شد» — his face: the tears run */
  { t0: T.va8 - 0.1, n: "صورت امیرکبیر: اشک جاری می‌شود", cam: [{ x: 600, y: FACE_Y + 70, z: 2.1 }, { x: 600, y: FACE_Y + 60, z: 2.25 }], capTop: 1500,
    draw: (t, lt) => (
      <>
        <Office t={t} blur={10} />
        <AtDesk t={t} pl={P_AD} ex={live({ ...A.weep, tears: ramp(lt, 0.3, 1.6, IO), wet: ramp(lt, 0, 0.6) }, t, 11)} armL={REST_L} armR={REST_R} />
      </>
    ) },
  /* 19 «وقتی با تعجب پرسیدن: آقا، چرا…» — the clerk asks, puzzled */
  { t0: T.vaghti9 - 0.1, n: "منشی با تعجب می‌پرسد", cam: [{ x: 520, y: 1330, z: 1.3 }, { x: 500, y: 1320, z: 1.4 }],
    draw: (t) => (
      <>
        <Office t={t} blur={4} />
        <At x={780} y={1990} s={0.5} fy={1890}><Villager s={9101} coat="#6a7a8a" coatD="#4a5868" capC="#3a2a2a" /></At>
        <At {...P_DEAL}><Dealer ex={talking(live({ ...EX.fear, mouth: "line", sad: 0.4, look: [0.7, 0] }, t, 21), t, 9)} noPurse breath={breathe(t)} armL={[-12, 8, "relax"]} armR={smP(t, [[0, [12, -8, "relax"]], [T.agha, [60, 40, "open"]]], 0.5)} /></At>
      </>
    ) },
  /* 20 «سرشو آورد بالا و با چشمای خیس گفت» — head down on the desk, then he lifts it, eyes wet */
  { t0: T.sarasho10 - 0.1, n: "سرش را از روی میز بالا می‌آورد، چشم‌ها خیس", cam: [{ x: 600, y: 1180, z: 1.35 }, { x: 600, y: 1130, z: 1.45 }],
    draw: (t) => {
      const bow = 1 - ramp(t, T.sarasho10 + 0.05, T.sarasho10 + 1.1, IO);
      return (
        <>
          <Office t={t} blur={2} />
          <AtDesk t={t} pl={P_AD} ex={bow > 0.3 ? A.closed : live({ ...A.weep, open: 0.75, look: [-0.3, 0] }, t, 11)} bow={bow} sob={sobK(t, bow)}
            armL={smP(t, [[0, FOLD_L], [T.sarasho10 + 0.05, REST_L]], 1.0)} armR={smP(t, [[0, FOLD_R], [T.sarasho10 + 0.05, REST_R]], 1.0)} />
        </>
      );
    } },
  /* 21 «برای نادانی ملتی می‌گریم که نجاتشون رو تو» — he speaks, wet eyes */
  { t0: T.baraye11 - 0.1, n: "امیرکبیر با چشمان خیس می‌گوید", cam: [{ x: 600, y: FACE_Y + 80, z: 1.9 }, { x: 600, y: FACE_Y + 60, z: 2.15 }], capTop: 1500,
    draw: (t) => (
      <>
        <Office t={t} blur={10} />
        <AtDesk t={t} pl={P_AD} ex={talking(live(A.speak, t, 11), t, 11)} armL={REST_L} armR={REST_R} />
      </>
    ) },
  /* 22 «خرافات می‌دونن» — amulets and talismans hung over a cradle */
  { t0: T.khorafat - 0.12, n: "طلسم و دعا و مهره‌ی چشم‌زخم آویزان", cam: [{ x: 540, y: 900, z: 1.0 }, { x: 540, y: 940, z: 1.06 }],
    draw: (t) => (
      <>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#2a1a12" />
        <g transform="translate(540 1500)"><Part p={[[-460, 0], [460, 0], [420, 260], [-420, 260]]} c="#6b3e24" s={9971} w={5} /><Ink p={[[-440, 60], [440, 60]]} w={3} s={9972} c="#4e2b18" /></g>
        <g transform="translate(540 620) scale(1.05)"><Amulets t={t} /></g>
        <circle cx={540} cy={900} r={700} fill="#ffcf8a" opacity={0.06} />
      </>
    ) },
  /* 23 «امیرکبیر مدتی بعد قربانی همون جهل شد» — the bath at Fin: empty, steam; his hat left on the stone */
  { t0: T.amir12 - 0.1, n: "حمام فین: خالی، بخار؛ کلاهش روی سکو", cam: [{ x: 540, y: 1100, z: 1.0 }, { x: 560, y: 1150, z: 1.1 }],
    draw: (t) => (
      <>
        <Hammam t={t} />
        <g transform="translate(250 1350) scale(0.32) translate(-500 -336)"><HatAlone /></g>
        <g transform="translate(330 1400)"><Part p={[[-120, -70], [160, -80], [190, 0], [-140, 6]]} c={ROBE} s={9981} w={4} /><Ink p={[[-110, -40], [170, -50]]} w={10} s={9982} c={FUR} /></g>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#06141a" opacity={0.25} />
      </>
    ) },
  /* 24 «و به قتل رسید» — the water of the pool; his hand hangs over the edge and the water turns red */
  { t0: T.ghatl - 0.35, n: "آب خزینه؛ دستش از لبه آویزان و آب سرخ می‌شود", cam: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 980, z: 1.06 }],
    draw: (t) => (
      <>
        <PoolWater t={t} red={ramp(t, T.ghatl - 0.1, T.ghatl + 1.6, IO)} />
        <Part p={[[-300, 200], [1380, 200], [1380, 330], [-300, 330]]} c="#b8b2a6" s={9991} w={5} />
        <Part p={[[300, -300], [620, -300], [600, 260], [380, 280]]} c={ROBE} s={9993} w={5} />
        <g transform="translate(520 300) rotate(-6) scale(2.2)"><Hand k="relax" c="#d6907a" s={9995} /></g>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#06141a" opacity={0.2} />
      </>
    ) },
  /* 25 «سال‌ها بعد همون واکسنی که مردم ازش می‌ترسیدن» — sun in the bazaar: healthy children */
  { t0: T.salha - 0.1, n: "سال‌ها بعد: بازار آفتابی، بچه‌های سالم", cam: [{ x: 540, y: 1340, z: 1.15 }, { x: 560, y: 1320, z: 1.2 }],
    draw: (t) => (
      <>
        <StreetA t={t} crowd={false} />
        {[[560, 1780], [660, 1810]].map(([x, y], i) => <Pigeon key={i} x={x} y={y} t={t} s={9161 + i * 11} k={0.8} d={i ? -1 : 1} />)}
        <At x={260} y={1930} s={0.55} fy={C_FOOT}><Child ex={live({ ...EX.smile, look: [0.3, 0] }, t, 71)} s={9601} armR={[30, -20, "relax"]} /></At>
        <At x={520} y={1950} s={0.52} fy={C_FOOT}><Child ex={live({ ...EX.joy, look: [0, 0] }, t, 72)} s={9701} girl /></At>
        <At x={790} y={1930} s={0.56} fy={C_FOOT}><Child ex={live({ ...EX.smile, look: [-0.3, 0] }, t, 73)} s={9631} coat="#3a55b4" armL={[-40, 20, "open"]} /></At>
      </>
    ) },
  /* 26 «آبله رو برای همیشه ریشه‌کن کرد» — his portrait in a gold frame, in a beam of light */
  { t0: T.able13 - 0.1, n: "تابلوی امیرکبیر در قاب طلایی، در نور", cam: [{ x: 540, y: 900, z: 1.0 }, { x: 540, y: 880, z: 1.12 }],
    draw: (t) => (
      <>
        <rect x={-400} y={-400} width={1880} height={2800} fill="#d9bc92" />
        <path d="M200 -300 L700 -300 L1100 1700 L300 1700 Z" fill="#fff4d8" opacity={0.25} />
        <g transform="translate(540 860)">
          <Part p={[[-330, -480], [330, -480], [330, 480], [-330, 480]]} c={K.gold} s={9701 + 300} w={6} />
          <Part p={[[-280, -430], [280, -430], [280, 430], [-280, 430]]} c="#3a2a22" s={10003} w={4} />
          <clipPath id="frameClip"><rect x={-280} y={-430} width={560} height={860} /></clipPath>
          <g clipPath="url(#frameClip)">
            <rect x={-280} y={-430} width={560} height={860} fill="#5a4030" />
            <g transform="translate(0 -120) scale(0.62) translate(-500 -470)"><AmirKabir ex={A.portrait} /></g>
          </g>
          {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-310 + (i % 2) * 620} cy={-440 + Math.floor(i / 2) * 176} r={10} fill={K.goldD} />)}
        </g>
      </>
    ) },
];
const SHOT_ENDS = SHOTS.map((s, i) => (SHOTS[i + 1] ? SHOTS[i + 1].t0 : TOTAL));

/* ---------- captions (v69/v71 style: white words, keywords gold, words brighten as they are spoken) ---------- */
const GOLD = "#F2B860", SHADOW = "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)";
const KW = ["امیر", "کبیر", "امیرکبیر", "گریست", "شوکه", "جنگ", "سیاسی", "واکسن", "آبله", "۵", "تومان", "جریمه", "رمال‌ها", "جن", "خون", "زیرزمین", "پستوی", "پرپر", "قران", "جیب", "قانون", "اشک‌هاش", "بی‌تابی", "نادانی", "خرافات", "جهل", "قتل", "ریشه‌کن"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
type Chunk = { words: (Wd & { kw: boolean })[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let si = 0; si <= 13; si++) {
    const ws = WS.filter((q) => q.si === si).map((q) => ({ ...q, kw: isKW(q.w) }));
    for (let i = 0; i < ws.length; ) {
      let j = i + 1, chars = ws[i].w.length;
      while (j < ws.length && j - i < 3 && chars + ws[j].w.length < 20 && !/[.،؛؟:!…»]$/.test(ws[j - 1].w)) { chars += ws[j].w.length; j++; }
      const c = ws.slice(i, j);
      out.push({ words: c, s: c[0].s, e: c[c.length - 1].e });
      i = j;
    }
  }
  return out;
})();
const Captions: React.FC<{ t: number; f: number; top: number }> = ({ t, f, top }) => {
  const i = CHUNKS.findIndex((c, k) => t >= c.s - 0.06 && t < (CHUNKS[k + 1] ? Math.min(CHUNKS[k + 1].s - 0.06, c.e + 0.6) : c.e + 0.6));
  if (i < 0) return null;
  const c = CHUNKS[i];
  const f0 = Math.round((c.s - 0.06) * FPS), dim = f - f0 < 3;
  const k = cl((t - c.s + 0.06) / 0.12);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 68, lineHeight: 1.35, transform: `translateY(${(1 - k) * 10}px)`, opacity: dim ? 0.6 : 1 }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        return <span key={j} style={{ color: w.kw ? (on ? GOLD : "rgba(242,184,96,.55)") : on ? "#fff" : "rgba(255,255,255,.55)", textShadow: SHADOW, margin: "0 9px", display: "inline-block" }}>{w.w.replace(/[«»:…!؛*]/g, "").replace(/[،.]+$/, "")}</span>;
      })}
    </div>
  );
};

/* ---------- the frame ---------- */
const SEPIA = "0.62 0.38 0.1 0 0.03  0.18 0.72 0.09 0 0.02  0.13 0.27 0.5 0 0.01  0 0 0 1 0";
export const V73Frame: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  let i = SHOTS.findIndex((s, k) => t >= s.t0 && t < SHOT_ENDS[k]);
  if (i < 0) i = SHOTS.length - 1;
  const S = SHOTS[i], lt = t - S.t0, dur = SHOT_ENDS[i] - S.t0, u = cl(lt / dur);
  const c = clampCam(camLerp(S.cam[0], S.cam[1], IO(u)));
  const prev = SHOTS[i - 1], next = SHOTS[i + 1];
  // hard cuts; only the way into and out of the flashback dips through dark (0.2 s each side)
  const dipIn = prev && !!prev.mem !== !!S.mem ? 1 - cl(lt / 0.2) : 0;
  const dipOut = next && !!next.mem !== !!S.mem ? 1 - cl((SHOT_ENDS[i] - t) / 0.2) : 0;
  return (
    <AbsoluteFill style={{ background: "#1a0c06" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SetDefs />
        <FinishDefs seed={7 + (f % 3)} />
        <defs><filter id="sepia"><feColorMatrix type="matrix" values={SEPIA} /></filter></defs>
        <g filter="url(#cel)">
          <g filter={S.mem ? "url(#sepia)" : undefined}>
            <g transform={`translate(540 960) scale(${c.z}) translate(${-c.x} ${-c.y})`}>{S.draw(t, lt, u)}</g>
          </g>
        </g>
        {S.mem && <rect width={1080} height={1920} fill="url(#vig)" opacity={0.9} />}
        <FinishTop t={t} w={1080} h={1920} />
        {Math.max(dipIn, dipOut) > 0 && <rect width={1080} height={1920} fill="#0d0604" opacity={Math.max(dipIn, dipOut) * 0.85} />}
      </svg>
      <Captions t={t} f={f} top={S.capTop ?? 1440} />
    </AbsoluteFill>
  );
};

export const V73: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / FPS;
  return (
    <>
      <V73Frame t={t} f={times ? 0 : f} />
      {!silent && !times && <Html5Audio src={staticFile("v73/vo.wav")} />}
    </>
  );
};
export const V73_LOOK: number[] = SHOTS.map((s, i) => s.t0 + (SHOT_ENDS[i] - s.t0) * 0.62);
export const V73_SHOTS = SHOTS.map((s, i) => ({ n: s.n, t0: s.t0, t1: SHOT_ENDS[i], mem: !!s.mem }));
