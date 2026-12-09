import React from "react";
import { AbsoluteFill, Easing, Html5Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { K, rnd, vnoise, FinishDefs, FinishTop, Ink } from "./ink70";
import { Hand } from "./cast";
import type { Ex, ArmPose } from "./cast";
import { Person, Head, Legs, Magnifier, Ribbon, WeddingPhoto, Part, Fill, CHADOR } from "./cast72";
import { SetDefs, Room, Road, Mirror, Frost, FloorClose, Lamp, flicker } from "./sets72";
import WORDS from "./words.json";

// v72 «عکس عروسی» (new horror page): the user's narration (Gemini take, 1.2×, pauses capped), told in the v71
// hand-inked cel engine with today's faces and a cold horror grade. One room (darkroom → lamp), four people
// (me, my ghost, the bride, mom), a crash memory, and a jump scare before the follow line. No logo.

export const FPS = 30;
export const FA_UI = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v72 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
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
const LINE_END = (si: number) => Math.max(...WS.filter((q) => q.si === si).map((q) => q.e));
const VO_END = WS[WS.length - 1].e;
export const TOTAL = VO_END + 0.9;
export const FRAMES = Math.ceil(TOTAL * FPS);
export const V72_FPS = FPS, V72_FRAMES = FRAMES;
const STORY_END = LINE_END(12);
const CTA = W(13, "برای");
export const JUMP = STORY_END + 1.55; // the scare lands in the silence between the story and the follow line
const JUMP_END = JUMP + 1.15;

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const OUT = Easing.bezier(0.2, 0.8, 0.2, 1), IO = Easing.bezier(0.65, 0, 0.35, 1);
const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
const snapV = (t: number, keys: [number, number][], ov = 0.18) => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  if (i === 0 || t < keys[i][0]) return keys[0][1];
  const v = keys[i][1], prev = keys[i - 1][1], dt = t - keys[i][0];
  return v + (v - prev) * ov * Math.exp(-dt * 8) * Math.sin(dt * 20);
};
const keyAt = <T,>(t: number, keys: [number, T][]): T => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; return keys[i][1]; };
const live = (ex: Ex, t: number, seed: number, still = false): Ex => {
  const p = 3.2 + rnd(seed) * 1.3, ph = (t + rnd(seed + 1) * p) % p;
  const b = still || ex.shock || ex.open < 0.15 ? 1 : ph < 0.11 ? 0.05 : 1;
  const st = Math.floor(t / 0.7 + rnd(seed + 2) * 3);
  return { ...ex, open: ex.open * b, look: [cl(ex.look[0] + (rnd(seed + st * 7) - 0.5) * 0.25, -1, 1), cl(ex.look[1] + (rnd(seed + st * 13) - 0.5) * 0.15, -1, 1)] };
};
const exK = (t: number, keys: [number, Ex][], seed: number, still = false) => live(keyAt(t, keys), t, seed, still);
const breathe = (t: number, k = 1) => Math.sin(t * 2.1) * k;
const shiver = (t: number, k = 1) => (vnoise(91, t * 30) - 0.5) * 3 * k;

/* expressions for this story */
const E: Record<string, Ex> = {
  calm: { brow: -0.1, open: 0.85, look: [0, 0.2], mouth: "line" },
  down: { brow: 0.1, open: 0.45, look: [0, 0.9], mouth: "line" },
  worry: { brow: -0.3, open: 1, look: [0, 0], mouth: "clench", sad: 0.7 },
  fear: { brow: -0.5, open: 1, look: [0, 0], mouth: "open", jaw: 0.25, sad: 0.9 },
  shock: { brow: -0.6, open: 1, look: [0, 0], mouth: "open", jaw: 0.7, shock: true },
  evil: { brow: 0.9, open: 0.55, look: [0, 0], mouth: "grin", jaw: 0.15 },
  cry: { brow: 0, open: 0.55, look: [0, 0.5], mouth: "frown", sad: 1 },
  scream: { brow: 0.6, open: 1, look: [0, 0], mouth: "shout", jaw: 1.1 },
};

/* ---------- placing ---------- */
type Pl = { x: number; y: number; s: number; fy: number; m?: 1 | -1 };
const At: React.FC<Pl & { children: React.ReactNode; rot?: number; op?: number }> = ({ x, y, s, fy, m = 1, rot = 0, op, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * m} ${s}) translate(-500 ${-fy})`} opacity={op}>{children}</g>
);

/* ---------- camera ---------- */
type Cam = { x: number; y: number; z: number; r?: number };
const clampCam = (c: Cam): Cam => {
  const hw = 540 / c.z, hh = 960 / c.z;
  return { ...c, x: cl(c.x, -300 + hw, 1380 - hw), y: cl(c.y, -300 + hh, 2220 - hh) };
};
const camLerp = (a: Cam, b: Cam, u: number): Cam => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), r: lerp(a.r ?? 0, b.r ?? 0, u) });

/* ---------- light (screen space, over everything) ---------- */
type Light = { m: "red" | "lamp" | "dark" | "none"; x?: number; y?: number; k?: (t: number) => number };

/* ---------- the photo, placed on the stage ---------- */
const PH = { x: 100, y: 355, s: 1.1 }; // in the tray
const PD = { x: 140, y: 300, s: 1.0 }; // on the desk
const Photo: React.FC<{ at: typeof PH; t: number; dev?: number; ghost?: number; look?: number; id: string; rot?: number }> = ({ at, t, dev, ghost, look, id, rot = 0 }) => (
  <g transform={`translate(${at.x} ${at.y}) scale(${at.s}) rotate(${rot} 400 550)`}><WeddingPhoto t={t} dev={dev} ghost={ghost} look={look} id={id} /></g>
);
/* the ghost alone, as she is printed in the photo (for the magnifier close-ups): head-local point (tx, ty) lands on (cx, cy) */
const GhostPrint: React.FC<{ tx: number; ty: number; cx: number; cy: number; z: number; ex: Ex; me?: number }> = ({ tx, ty, cx, cy, z, ex, me = 0 }) => (
  <g transform={`translate(${cx - tx * z} ${cy - ty * z}) scale(${z})`}>
    <rect x={-400} y={-300} width={1800} height={2600} fill="#3a2a22" />
    {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={rnd(5600 + i) * 1000} cy={rnd(5640 + i) * 700} r={40 + rnd(5680 + i) * 50} fill="#f2c878" opacity={0.15} />)}
    <Person who="ghost" ex={ex} />
    {me > 0 && <g opacity={me}><Head who="me" ex={{ ...ex, mouth: "line" }} black={false} /></g>}
    <rect x={-400} y={-300} width={1800} height={2600} fill="#e8c890" opacity={0.14} style={{ mixBlendMode: "multiply" }} />
  </g>
);
const Lens: React.FC<{ x: number; y: number; r: number; id: string; children: React.ReactNode }> = ({ x, y, r, id, children }) => (
  <g transform={`translate(${x} ${y})`}><Magnifier r={r} id={id}><g transform={`translate(${-x} ${-y})`}>{children}</g></Magnifier></g>
);
/* the tray of developer, my hands rocking it */
const Tray: React.FC<{ t: number; dev: number; ghost: number }> = ({ t, dev, ghost }) => {
  const rock = Math.sin(t * 2.2) * 1.2;
  return (
    <g transform={`rotate(${rock} 540 1250)`}>
      <Part p={[[100, 930], [980, 930], [1010, 1600], [70, 1600]]} c="#3b3c40" s={7501} w={5} />
      <Part p={[[140, 970], [940, 970], [960, 1560], [120, 1560]]} c="#1d1e22" s={7503} w={3} />
      <g transform="translate(340 990) scale(0.5)"><WeddingPhoto t={t} dev={dev} ghost={ghost} id="trayPh" /></g>
      <rect x={140} y={970} width={800} height={590} fill="#20262a" opacity={0.35} />
      {[0, 1, 2].map((i) => { const ph = (t * 0.6 + i / 3) % 1; return <ellipse key={i} cx={540 + Math.sin(i * 2) * 120} cy={1260} rx={60 + ph * 360} ry={20 + ph * 120} fill="none" stroke="#9aa4a8" strokeWidth={2.4} opacity={(1 - ph) * 0.35} />; })}
    </g>
  );
};
const Tongs: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <Part p={[[-14, 0], [14, 0], [8, 420], [-8, 420]]} c="#c9c6bf" s={7601} w={3} />
    <Part p={[[16, 0], [40, 0], [30, 420], [18, 420]]} c="#b2afa8" s={7603} w={3} />
  </g>
);
/* breath fog in the cold */
const Breath: React.FC<{ x: number; y: number; t: number; k: number }> = ({ x, y, t, k }) => {
  if (k <= 0) return null;
  const ph = (t % 2.2) / 2.2;
  if (ph > 0.6) return null;
  const u = ph / 0.6;
  return <g opacity={(1 - u) * 0.55 * k}>{[0, 1, 2].map((i) => <circle key={i} cx={x + u * 90 + i * 22} cy={y - u * 50 - i * 10} r={18 + u * 46 + i * 8} fill="#dfe8f0" />)}</g>;
};
/* the back of my head and shoulder, close to the lens (over-the-shoulder) */
const BackOfHead: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Part p={[[-420, 520], [-300, 300], [-120, 260], [120, 260], [300, 300], [420, 520], [460, 900], [-460, 900]]} c="#2b2e38" s={7701} />
    <Part p={[[0, -330], [-150, -300], [-250, -180], [-280, 0], [-270, 200], [-250, 400], [-120, 440], [0, 420], [120, 440], [250, 400], [270, 200], [280, 0], [250, -180], [150, -300]]} c="#16100f" s={7703} />
    {Array.from({ length: 9 }, (_, i) => <Ink key={i} p={[[-200 + i * 50, -260], [-220 + i * 52, 0], [-210 + i * 50, 300]]} w={2.6} s={7710 + i} c="#2c2220" />)}
  </g>
);

/* ---------- shots ---------- */
type Shot = { t0: number; n: string; loc: "A" | "I" | "R" | "J" | "C"; cam: [Cam, Cam]; ease?: (x: number) => number; light: Light; draw: (t: number, lt: number, u: number, px: number) => React.ReactNode; capTop?: number };
const T = {
  zaher: W(0, "ظاهر"), posht: W(0, "پشت"), ezafe: W(0, "اضافه"),
  ye1: W(1, "یه"), chador: W(1, "چادر"), khamide: W(1, "خمیده"),
  maman: W(2, "مامانم"), ghasam: W(2, "قسم"),
  axo: W(3, "عکسو"), zoom: W(3, "زوم"),
  lak: W(4, "لک"), muha: W(4, "موهای"), khunam: W(4, "خونم"),
  surat: W(5, "صورت"), shabih: W(5, "شبیه"), vali5: W(5, "ولی"), siah: W(5, "سیاه"),
  hamun6: W(6, "همون"), sard: W(6, "سرد"),
  arum: W(7, "آروم"), aine: W(7, "آیینه"),
  enekas: W(8, "انعکاسم"), khabis: W(8, "خبیثی"), vali8: W(8, "ولی"), didam: W(8, "دیدم"), hava: W(8, "هواست"),
  hamunja: W(9, "همون‌جا"), tasadof: W(9, "تصادف"), shadid: W(9, "شدید"),
  taze: W(10, "تازه"), hichkas: W(10, "هیچ‌کس"), negam: W(10, "نگام"),
  un11: W(11, "اون"), ruh: W(11, "روح"),
  man12: W(12, "من"), morde: W(12, "مرده"),
};
const CRASH = T.shadid + 0.25;
const ME_AT: Pl = { x: 540, y: 2300, s: 1.15, fy: 1700 }; // close-up: face ≈ (540, 885)

const SHOTS: Shot[] = [
  /* 1 «وقتی عکسای عروسی خواهرمو ظاهر کردیم» — red safelight; the print rocks in the developer tray */
  { t0: 0, n: "تاریکخانه، نور قرمز، عکس توی تشت ظاهر می‌شود", loc: "A", light: { m: "red" }, cam: [{ x: 540, y: 1000, z: 1.0 }, { x: 540, y: 1100, z: 1.12 }],
    draw: (t, _lt, _u, px) => (
      <>
        <Room t={t} px={px} red blur={4} />
        <Tray t={t} dev={ramp(t, 0.4, T.posht, IO) * 0.75} ghost={0} />
        <Tongs x={760 + Math.sin(t * 2.2) * 12} y={1080} r={-150} />
        <g transform={`translate(${880 + Math.sin(t * 2.2) * 12} 1720) rotate(160) scale(2.1)`}><Hand k="pinch" c="#e8b8a0" s={7801} /></g>
      </>
    ) },
  /* 2 «پشت سر عروس یه نفر اضافه وایساده بود» — ECU on the print: the bride, and behind her someone fades in */
  { t0: T.posht - 0.12, n: "عروس توی عکس؛ پشتش کسی کم‌کم پیدا می‌شود", loc: "I", light: { m: "red" }, cam: [{ x: 520, y: 960, z: 1.05 }, { x: 700, y: 1000, z: 1.45 }],
    draw: (t) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#1d1e22" />
        <Photo at={PH} t={t} dev={lerp(0.75, 1, ramp(t, T.posht, T.ezafe))} ghost={ramp(t, T.ezafe - 0.7, T.ezafe + 0.4, IO)} id="ph2" />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#20262a" opacity={0.25} />
      </>
    ) },
  /* 3 «یه زن با چادر مشکی کثیف و قامت خمیده» — tilt up the hunched woman in the print */
  { t0: T.ye1 - 0.15, n: "زن چادری خمیده توی عکس، از پایین به بالا", loc: "I", light: { m: "red" }, cam: [{ x: 760, y: 1160, z: 2.3 }, { x: 760, y: 930, z: 2.6 }], ease: IO,
    draw: (t) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#1d1e22" />
        <Photo at={PH} t={t} id="ph3" />
      </>
    ) },
  /* 4 «مامانم قسم می‌خورد همچین کسی تو تالار نبوده» — mom at the door, the print in her hand, shaking her head (she never looks at me) */
  { t0: T.maman - 0.15, n: "مامان با عکس دم در؛ سر تکان می‌دهد و قسم می‌خورد", loc: "A", light: { m: "lamp", x: 300, y: 900 }, cam: [{ x: 860, y: 1180, z: 1.55 }, { x: 880, y: 1140, z: 1.7 }],
    draw: (t, _lt, _u, px) => {
      const swear = t > T.ghasam;
      return (
        <>
          <Room t={t} px={px} blur={4} />
          <At x={900} y={2020} s={0.8} fy={1700}>
            <Person who="mom" ex={{ ...exK(t, [[0, { ...E.worry, look: [-0.7, 0.1] }], [T.ghasam, { ...E.worry, look: [-0.8, 0], mouth: "o", jaw: 0.2 + 0.2 * Math.abs(Math.sin(t * 9)) }]], 21) }}
              tilt={swear ? Math.sin(t * 8) * 5 : 0} breath={breathe(t)}
              armL={snapV(t, [[0, 0], [T.ghasam, 1]]) ? [30, 120, "open"] : [-10, 6, "relax"]}
              armR={[-30, -110, "pinch"]} propR={<g transform="rotate(180) scale(0.16) translate(-400 -60)"><WeddingPhoto t={t} id="momPh" /></g>} frontR />
          </At>
        </>
      );
    } },
  /* 5 «عکسو گرفتم زیر نور» — me at the desk, the lamp on, the print held up to it */
  { t0: T.axo - 0.15, n: "من زیر نور چراغ، عکس را بالا می‌گیرم", loc: "A", light: { m: "lamp", x: 360, y: 760 }, cam: [{ x: 520, y: 1100, z: 1.45 }, { x: 520, y: 1060, z: 1.6 }],
    draw: (t, _lt, _u, px) => (
      <>
        <Room t={t} px={px} blur={4} />
        <At x={540} y={2050} s={0.85} fy={1700}>
          <Person who="me" ex={exK(t, [[0, { ...E.calm, look: [0, 0.5] }], [T.zoom - 0.3, { ...E.calm, brow: 0.3, look: [0, 0.6] }]], 11)} breath={breathe(t)} armL={[-20, 45, "pinch"]} armR={[20, -45, "pinch"]} />
          <g transform={`rotate(${-3 + Math.sin(t) * 1.5} 500 1420)`}><rect x={380} y={1250} width={240} height={330} fill="#ece7dc" /><Ink p={[[380, 1250], [620, 1250], [620, 1580], [380, 1580]]} w={3} s={7901} closed /><Ink p={[[400, 1500], [560, 1500]]} w={2} s={7902} c="#b8b2a6" /></g>
        </At>
        <g transform={`translate(${-px * 0.2} 0)`}><Lamp x={140} y={1560} /></g>
      </>
    ) },
  /* 6 «رو صورت زن زوم کردم» — the magnifier slides from the bride to the woman behind her */
  { t0: T.zoom - 0.2, n: "ذره‌بین از روی عروس می‌رود سمت زن", loc: "I", light: { m: "lamp", x: 540, y: 600 }, cam: [{ x: 560, y: 900, z: 1.0 }, { x: 640, y: 860, z: 1.15 }],
    draw: (t, lt) => {
      const k = ramp(lt, 0.1, 1.3, IO), mx = lerp(470, 761, k), my = lerp(640, 796, k);
      return (
        <>
          <rect x={-300} y={-300} width={1680} height={2520} fill="#2c211c" />
          <Photo at={PD} t={t} id="ph6" rot={-2} />
          <Lens x={mx} y={my} r={190} id="lens6"><g transform={`translate(${mx} ${my}) scale(2.2) translate(${-mx} ${-my})`}><Photo at={PD} t={t} id="ph6b" rot={-2} /></g></Lens>
        </>
      );
    } },
  /* 7 «لک مادرزادی رو گردنش» — in the lens: the birthmark on her neck */
  { t0: T.lak - 0.12, n: "توی ذره‌بین: لک مادرزادی روی گردن زن", loc: "I", light: { m: "lamp", x: 540, y: 700 }, cam: [{ x: 540, y: 900, z: 1.0 }, { x: 540, y: 890, z: 1.12 }],
    draw: (t, lt) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2c211c" />
        <Lens x={540} y={900} r={440} id="lens7"><GhostPrint tx={lerp(560, 546, ramp(lt, 0, 1))} ty={lerp(800, 770, ramp(lt, 0, 1))} cx={540} cy={900} z={3.6} ex={{ ...E.down, open: 0.3 }} /></Lens>
      </>
    ) },
  /* 8 «موهای آشفته» — the lens slides up: wild strands escaping the chador */
  { t0: T.muha - 0.1, n: "موهای آشفته از زیر چادر", loc: "I", light: { m: "lamp", x: 540, y: 700 }, cam: [{ x: 540, y: 900, z: 1.05 }, { x: 540, y: 900, z: 1.12 }],
    draw: (t, lt) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2c211c" />
        <Lens x={540} y={900} r={440} id="lens8"><GhostPrint tx={lerp(600, 380, ramp(lt, 0, 1.2, IO))} ty={lerp(600, 330, ramp(lt, 0, 1.2, IO))} cx={540} cy={900} z={2.9} ex={{ ...E.down, open: 0.3 }} /></Lens>
      </>
    ) },
  /* 9 «خونم منجمد شد» — me: the shock; my hand goes to my own neck */
  { t0: T.khunam - 0.12, n: "من شوکه؛ دستم می‌رود روی گردن خودم", loc: "A", light: { m: "lamp", x: 300, y: 700 }, cam: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 930, z: 1.12 }],
    draw: (t, _lt, _u, px) => (
      <>
        <Room t={t} px={px} blur={7} />
        <At {...ME_AT} rot={shiver(t, 0.6)}>
          <Person who="me" ex={exK(t, [[0, E.worry], [T.khunam + 0.25, E.shock]], 11, true)} breath={breathe(t)} tilt={snapV(t, [[0, 0], [T.khunam + 0.25, -5]])}
            armR={keyAt(t, [[0, [10, -6, "relax"] as ArmPose], [T.khunam + 0.35, [0, -160, "open"] as ArmPose]])} frontR />
        </At>
      </>
    ) },
  /* 10 «صورت اون زن، دقیقاً شبیه صورت خودم بود» — in the lens her face; my face flickers over it, the same face */
  { t0: T.surat - 0.15, n: "صورت زن توی ذره‌بین؛ صورت من رویش چشمک می‌زند", loc: "I", light: { m: "lamp", x: 540, y: 700 }, cam: [{ x: 540, y: 900, z: 1.0 }, { x: 540, y: 900, z: 1.18 }],
    draw: (t, lt) => {
      const on = t > T.shabih - 0.1 ? (Math.floor(t * 7) % 2 ? 0.75 : 0) : 0;
      return (
        <>
          <rect x={-300} y={-300} width={1680} height={2520} fill="#2c211c" />
          <Lens x={540} y={900} r={440} id="lens10"><GhostPrint tx={500} ty={lerp(520, 480, ramp(lt, 0, 3))} cx={540} cy={900} z={2.5} ex={{ ...E.down, open: 0.25 }} me={on} /></Lens>
        </>
      );
    } },
  /* 11 «ولی با چشمای کاملاً سیاه» — her eyes open: completely black */
  { t0: T.vali5 - 0.1, n: "چشم‌ها باز می‌شوند: کاملاً سیاه", loc: "I", light: { m: "lamp", x: 540, y: 700 }, cam: [{ x: 540, y: 900, z: 1.1 }, { x: 540, y: 860, z: 1.5 }], ease: OUT,
    draw: (t) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2c211c" />
        <Lens x={540} y={900} r={440} id="lens11"><GhostPrint tx={500} ty={470} cx={540} cy={900} z={3.1} ex={t > T.siah - 0.15 ? { ...E.calm, open: 1, look: [0, 0] } : { ...E.down, open: 0.25 }} /></Lens>
      </>
    ) },
  /* 12 «همون لحظه اتاق مثل یخچال سرد شد» — frost creeps over the window and the mirror, the lamp stutters, my breath shows */
  { t0: T.hamun6 - 0.15, n: "اتاق یخ می‌زند: شیشه‌ها برفک، چراغ پت‌پت، بخار نفس", loc: "A", light: { m: "lamp", x: 260, y: 880, k: (t) => flicker(t, 0.8) }, cam: [{ x: 600, y: 1050, z: 1.05 }, { x: 620, y: 1120, z: 1.2 }],
    draw: (t, lt, _u, px) => {
      const fr = ramp(lt, 0, 2.4, IO);
      return (
        <>
          <Room t={t} px={px} frost={fr} mirror={<g transform="translate(805 1480) scale(0.5) translate(-500 -1700)" opacity={0.7}><Person who="me" ex={E.worry} /></g>} />
          <At x={760} y={2060} s={0.72} fy={1700} rot={shiver(t)}>
            <Person who="me" ex={exK(t, [[0, E.worry], [T.sard, { ...E.fear, look: [-0.6, -0.2] }]], 11)} breath={breathe(t, 1.6)} armL={[30, 110, "open"]} armR={[-30, -110, "open"]} />
          </At>
          <Breath x={770} y={1240} t={t} k={fr} />
        </>
      );
    } },
  /* 13 «آروم سرمو آوردم بالا» — my head comes up, slowly */
  { t0: T.arum - 0.15, n: "آرام سرم را بالا می‌آورم", loc: "A", light: { m: "lamp", x: 200, y: 900, k: (t) => flicker(t, 0.4) }, cam: [{ x: 540, y: 980, z: 1.0 }, { x: 540, y: 940, z: 1.1 }],
    draw: (t, lt, _u, px) => {
      const up = ramp(lt, 0.1, 1.6, IO);
      return (
        <>
          <Room t={t} px={px} blur={7} frost={1} />
          <At {...ME_AT}><Person who="me" ex={live({ ...E.worry, look: [0, lerp(0.9, -0.1, up)], open: lerp(0.5, 1, up) }, t, 11)} tilt={lerp(10, 0, up)} breath={breathe(t)} /></At>
          <Breath x={560} y={1120} t={t} k={0.8} />
        </>
      );
    } },
  /* 14 «و تو آیینه به خودم نگاه کردم» — over my shoulder: the mirror, my reflection looking back */
  { t0: T.aine - 0.15, n: "از پشت سرم: آینه، انعکاسم", loc: "A", light: { m: "lamp", x: 200, y: 1000, k: (t) => flicker(t, 0.4) }, cam: [{ x: 800, y: 760, z: 1.45 }, { x: 805, y: 700, z: 1.62 }],
    draw: (t, _lt, _u, px) => (
      <>
        <Room t={t} px={px} frost={1} mirror={<g transform="translate(805 1500) scale(0.62) translate(-500 -1700)"><Person who="reflect" ex={live({ ...E.worry }, t, 13)} /></g>} />
        <BackOfHead x={740} y={1250} s={0.62} />
      </>
    ) },
  /* 15 «انعکاسم تو شیشه داشت با لبخند خبیثی نگام می‌کرد» — the mirror, close: the reflection smiles, I don't */
  { t0: T.enekas - 0.15, n: "انعکاسم لبخند خبیث می‌زند", loc: "A", light: { m: "lamp", x: 300, y: 1100, k: (t) => flicker(t, 0.3) }, cam: [{ x: 805, y: 640, z: 2.1 }, { x: 805, y: 610, z: 2.5 }], ease: IO,
    draw: (t, _lt, _u, px) => {
      const g = ramp(t, T.khabis - 0.2, T.khabis + 0.6, IO);
      return (
        <>
          <Room t={t} px={px} frost={1} mirror={<g transform="translate(805 1500) scale(0.62) translate(-500 -1700)"><Person who="reflect" tilt={lerp(0, 9, g)} ex={g < 0.3 ? { ...E.calm, look: [0, 0] } : { ...E.evil, jaw: 0.1 + 0.15 * g }} /></g>} />
        </>
      );
    } },
  /* 16 «ولی وقتی پایین رو نگاه کردم» — me, looking down */
  { t0: T.vali8 - 0.1, n: "نگاهم را پایین می‌برم", loc: "A", light: { m: "lamp", x: 200, y: 900, k: (t) => flicker(t, 0.4) }, cam: [{ x: 540, y: 940, z: 1.1 }, { x: 540, y: 980, z: 1.18 }],
    draw: (t, _lt, _u, px) => (
      <>
        <Room t={t} px={px} blur={7} frost={1} />
        <At {...ME_AT} rot={shiver(t)}><Person who="me" ex={live({ ...E.fear, look: [0, 0.95], open: 0.7 }, t, 11)} tilt={6} breath={breathe(t, 1.5)} /></At>
      </>
    ) },
  /* 17 «دیدم پاهام نیم‌متر رو هواست» — my feet hang half a metre above the floor; the slippers lie below */
  { t0: T.didam - 0.12, n: "پاهایم نیم‌متر بالای زمین معلق است", loc: "A", light: { m: "lamp", x: 300, y: 300, k: (t) => flicker(t, 0.4) }, cam: [{ x: 540, y: 1000, z: 1.25 }, { x: 540, y: 1300, z: 1.0 }], ease: IO,
    draw: (t) => {
      const bob = Math.sin(t * 1.4) * 16;
      return (
        <>
          <FloorClose t={t} />
          <ellipse cx={540} cy={1760} rx={260 - bob} ry={40} fill="#000" opacity={0.35} />
          <g transform={`translate(40 ${380 + bob})`}><Legs t={t} /></g>
        </>
      );
    } },
  /* 18 «همون‌جا یاد تصادف شدید دیشب تو راه تالار افتادم» — memory: the night road, headlights, the hit */
  { t0: T.hamunja - 0.2, n: "خاطره: جاده‌ی شب، نور کامیون، تصادف", loc: "R", light: { m: "none" }, cam: [{ x: 540, y: 960, z: 1.0 }, { x: 540, y: 940, z: 1.08 }],
    draw: (t) => {
      const k = ramp(t, T.tasadof - 0.7, CRASH, (x) => x * x * x);
      const shake = t > CRASH && t < CRASH + 0.6 ? (rnd(Math.floor(t * 30)) - 0.5) * 60 * (1 - (t - CRASH) / 0.6) : 0;
      return (
        <g transform={`translate(${shake} ${shake * 0.6})`}>
          <Road t={t} k={t < CRASH ? k : 0} crack={t > CRASH ? ramp(t, CRASH, CRASH + 0.3) : 0} />
          {t > CRASH && t < CRASH + 0.12 && <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" />}
        </g>
      );
    } },
  /* 19 «تازه فهمیدم چرا تمام امروز هیچ‌کس صدامو نمی‌شنید» — mom on the bed crying over my portrait; I wave, she doesn't hear */
  { t0: T.taze - 0.15, n: "مامان روی تخت با قاب عکس من گریه می‌کند؛ من دست تکان می‌دهم", loc: "A", light: { m: "lamp", x: 300, y: 900 }, cam: [{ x: 640, y: 1260, z: 1.15 }, { x: 680, y: 1240, z: 1.28 }],
    draw: (t, _lt, _u, px) => (
      <>
        <Room t={t} px={px} blur={2} ribbon={false} />
        <At x={950} y={2080} s={0.66} fy={1700}>
          <Person who="mom" ex={live({ ...E.cry, look: [0, 0.8] }, t, 21)} tilt={6} breath={breathe(t, 2)} armL={[20, 90, "hold"]} armR={[-20, -90, "hold"]} />
          <g transform="translate(500 1330) scale(0.95) rotate(-4)"><Ribbon /></g>
        </At>
        <At x={360} y={1960} s={0.7} fy={1700} op={0.85}>
          <Person who="me" ex={live({ ...E.fear, mouth: "o", jaw: 0.35 + 0.2 * Math.abs(Math.sin(t * 6)), look: [0.8, 0.2] }, t, 11)} breath={breathe(t)} armR={[120 + Math.sin(t * 9) * 22, -30, "open"]} frontR />
        </At>
      </>
    ) },
  /* 20 «و نگام نمی‌کرد» — mom's face: she looks straight through me; my hand passes in front of her eyes */
  { t0: T.negam - 0.15, n: "مامان از میان من نگاه می‌کند؛ دستم جلوی صورتش", loc: "A", light: { m: "lamp", x: 300, y: 800 }, cam: [{ x: 540, y: 900, z: 1.0 }, { x: 540, y: 880, z: 1.1 }],
    draw: (t, _lt, _u, px) => (
      <>
        <Room t={t} px={px} blur={10} ribbon={false} />
        <At x={540} y={2280} s={1.15} fy={1700}>
          <Person who="mom" ex={{ ...E.cry, open: 0.85, look: [0, 0], mouth: "line" }} breath={breathe(t)} />
          {[438, 562].map((x, i) => <Ink key={i} p={[[x + 6, 500], [x + 10, 560], [x + 4, 620]]} w={6} s={8001 + i} c="#cfe2f0" op={0.75} />)}
        </At>
        <g transform={`translate(${540 + Math.sin(t * 5) * 260} 1250) rotate(${180 + Math.sin(t * 5) * 10}) scale(2.6)`} opacity={0.45}><Hand k="open" c="#e8b8a0" s={8011} /></g>
      </>
    ) },
  /* 21 «اون زن تو عکس روح خودم بود» — the print on the desk: the woman in it has turned to look at us */
  { t0: T.un11 - 0.15, n: "عکس روی میز: زن توی عکس رو به ما برگشته", loc: "I", light: { m: "lamp", x: 700, y: 600, k: (t) => flicker(t, 0.5) }, cam: [{ x: 560, y: 880, z: 1.1 }, { x: 760, y: 800, z: 2.2 }], ease: IO,
    draw: (t) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2c211c" />
        <Photo at={PD} t={t} id="ph21" look={t > T.ruh - 0.1 ? 1 : 0.2} />
      </>
    ) },
  /* 22 «من دیشب تو اون تصادف مرده بودم» — I look at my hands, fading; the camera pulls back: my mourning portrait on the shelf */
  { t0: T.man12 - 0.15, n: "دست‌هایم محو می‌شوند؛ قاب عکس سیاه‌پوش من روی تاقچه", loc: "A", light: { m: "lamp", x: 260, y: 900, k: (t) => (t > JUMP - 0.55 ? 0 : flicker(t, 0.8)) }, cam: [{ x: 520, y: 1000, z: 1.35 }, { x: 760, y: 1000, z: 1.0 }], ease: IO,
    draw: (t, lt, _u, px) => {
      const fade = lerp(1, 0.3, ramp(lt, 0.3, 2.6));
      return (
        <>
          <Room t={t} px={px} frost={1} />
          <At x={480} y={2020} s={0.74} fy={1700} op={fade}>
            <Person who="me" ex={live({ ...E.fear, look: [0, 0.8], mouth: "frown", jaw: 0 }, t, 11)} breath={breathe(t)} armL={[20, 150, "open"]} armR={[-20, -150, "open"]} />
          </At>
        </>
      );
    } },
  /* 23 the silence: the lamp dies; darkness for a breath */
  { t0: JUMP - 0.45, n: "سکوت؛ چراغ خاموش", loc: "A", light: { m: "dark" }, cam: [{ x: 760, y: 1000, z: 1.0 }, { x: 760, y: 980, z: 1.04 }],
    draw: () => <rect x={-300} y={-300} width={1680} height={2520} fill="#010102" /> },
  /* 24 JUMP SCARE — her face, right in the lens */
  { t0: JUMP, n: "جامپ‌اسکر: صورت روح با چشم‌های سیاه، جیغ", loc: "J", light: { m: "none" }, cam: [{ x: 540, y: 960, z: 1 }, { x: 540, y: 960, z: 1 }],
    draw: (t, lt) => {
      const sh = (rnd(Math.floor(t * 30) + 3) - 0.5) * 70 * Math.exp(-lt * 2.2), sv = (rnd(Math.floor(t * 30) + 77) - 0.5) * 70 * Math.exp(-lt * 2.2);
      const z = lerp(3.6, 3.0, ramp(lt, 0, 0.18)) + lt * 0.25;
      return (
        <g transform={`translate(${sh} ${sv})`}>
          <rect x={-300} y={-300} width={1680} height={2520} fill="#06050a" />
          <g transform={`translate(${540 - 500 * z} ${980 - 520 * z}) scale(${z})`}>
            <Person who="ghost" ex={{ ...E.scream, jaw: 1.1 + Math.sin(lt * 40) * 0.08 }} />
          </g>
          {lt < 0.07 && <rect x={-300} y={-300} width={1680} height={2520} fill="#fff" opacity={0.9} />}
        </g>
      );
    } },
  /* 25 «برای داستان‌های ترسناک بیشتر پیجمو فالو کن» — dark: my mourning portrait, dimly lit */
  { t0: JUMP_END, n: "تاریکی؛ قاب عکس سیاه‌پوش؛ دعوت به فالو", loc: "C", light: { m: "none" }, cam: [{ x: 540, y: 860, z: 1.25 }, { x: 540, y: 880, z: 1.4 }], capTop: 1420,
    draw: (t) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#040406" />
        <circle cx={540} cy={860} r={420} fill="#ffd9a0" opacity={0.06 + 0.02 * Math.sin(t * 7)} />
        <g transform="translate(540 820) scale(1.15)"><Ribbon /></g>
        <g transform="translate(540 1110)"><Part p={[[-24, 0], [24, 0], [24, 120], [-24, 120]]} c="#e9e2d2" s={8101} w={3} /><ellipse cx={0} cy={-26 + Math.sin(t * 9) * 2} rx={12} ry={26} fill="#ffc870" /><circle cx={0} cy={-26} r={70} fill="#ffc870" opacity={0.15} /></g>
      </>
    ) },
];
const SHOT_ENDS = SHOTS.map((s, i) => (SHOTS[i + 1] ? SHOTS[i + 1].t0 : TOTAL));

/* ---------- captions ---------- */
const RED = "#e2333f", SHADOW = "0 3px 14px rgba(0,0,0,.95), 0 0 4px rgba(0,0,0,.95)";
const KW = ["عروسی", "عروس", "اضافه", "چادر", "مشکی", "خمیده", "قسم", "زوم", "لک", "مادرزادی", "منجمد", "خودم", "سیاه", "یخچال", "آیینه", "خبیثی", "هواست", "تصادف", "هیچ‌کس", "روح", "مرده", "ترسناک", "فالو"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
type Chunk = { words: (Wd & { kw: boolean })[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let si = 0; si <= 13; si++) {
    const ws = WS.filter((q) => q.si === si).map((q) => ({ ...q, kw: isKW(q.w) }));
    for (let i = 0; i < ws.length; ) {
      let j = i + 1, chars = ws[i].w.length;
      while (j < ws.length && j - i < 3 && chars + ws[j].w.length < 18 && !/[.،؛؟:!…»]$/.test(ws[j - 1].w)) { chars += ws[j].w.length; j++; }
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
    <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 70, lineHeight: 1.35, transform: `translateY(${(1 - k) * 14}px) scale(${0.96 + 0.04 * k})`, opacity: dim ? 0.55 : 1 }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        return <span key={j} style={{ color: w.kw ? (on ? RED : "rgba(226,51,63,.5)") : on ? "#f4f1ec" : "rgba(244,241,236,.5)", textShadow: SHADOW, margin: "0 9px", display: "inline-block" }}>{w.w.replace(/[«»:…!؛]/g, "").replace(/[،.]+$/, "")}</span>;
      })}
    </div>
  );
};

/* ---------- the frame ---------- */
const DESAT = "0.45 0.45 0.1 0 0  0.35 0.55 0.1 0 0  0.35 0.45 0.3 0 0.03  0 0 0 1 0";
const LightLayer: React.FC<{ L: Light; t: number }> = ({ L, t }) => {
  if (L.m === "none") return null;
  if (L.m === "dark") return <rect width={1080} height={1920} fill="#000" opacity={0.85} />;
  if (L.m === "red") return (
    <>
      <rect width={1080} height={1920} fill="#ff4030" style={{ mixBlendMode: "multiply" }} />
      <rect width={1080} height={1920} fill="url(#redGlow)" style={{ mixBlendMode: "screen" }} opacity={0.5} />
    </>
  );
  const k = L.k ? L.k(t) : 1;
  return (
    <>
      <rect width={1080} height={1920} fill="url(#lampDark)" opacity={0.6 + 0.4 * (1 - k)} />
      <rect width={1080} height={1920} fill="url(#lampGlow)" style={{ mixBlendMode: "screen" }} opacity={0.32 * k} />
    </>
  );
};
export const V72Frame: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  let i = SHOTS.findIndex((s, k) => t >= s.t0 && t < SHOT_ENDS[k]);
  if (i < 0) i = SHOTS.length - 1;
  const S = SHOTS[i], lt = t - S.t0, dur = SHOT_ENDS[i] - S.t0, u = cl(lt / dur);
  const c = clampCam(camLerp(S.cam[0], S.cam[1], (S.ease ?? IO)(u)));
  // slow-burn cuts: a 3-frame soft blur on every change, a short dip through black into and out of the memory
  const prev = SHOTS[i - 1];
  const inK = prev && S.loc !== "J" && prev.loc !== "J" ? cl(1 - lt / (3 / FPS)) : 0;
  const memory = S.loc === "R";
  const lx = S.light.x ?? 540, ly = S.light.y ?? 900;
  const glitch = memory && (vnoise(55, t * 6) > 0.78);
  return (
    <AbsoluteFill style={{ background: "#020203" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SetDefs />
        <FinishDefs seed={7 + (f % 3)} />
        <defs>
          <filter id="whip" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={(14 * inK).toFixed(1)} /></filter>
          <filter id="desat"><feColorMatrix type="matrix" values={DESAT} /></filter>
          <radialGradient id="lampDark" gradientUnits="userSpaceOnUse" cx={lx} cy={ly} r={1250}><stop offset="0" stopColor="#03050a" stopOpacity={0} /><stop offset="0.45" stopColor="#03050a" stopOpacity={0.35} /><stop offset="1" stopColor="#03050a" stopOpacity={0.9} /></radialGradient>
          <radialGradient id="lampGlow" gradientUnits="userSpaceOnUse" cx={lx} cy={ly} r={700}><stop offset="0" stopColor="#ffcf8a" stopOpacity={0.9} /><stop offset="1" stopColor="#ffcf8a" stopOpacity={0} /></radialGradient>
          <radialGradient id="redGlow" gradientUnits="userSpaceOnUse" cx={540} cy={120} r={1100}><stop offset="0" stopColor="#ff3020" stopOpacity={0.8} /><stop offset="1" stopColor="#ff3020" stopOpacity={0} /></radialGradient>
        </defs>
        <g filter="url(#cel)">
          <g filter={inK > 0.01 ? "url(#whip)" : undefined}>
            <g filter={memory ? "url(#desat)" : undefined} transform={glitch ? `translate(${(rnd(f) - 0.5) * 40} 0)` : undefined}>
              <g transform={`translate(540 960) scale(${c.z}) rotate(${c.r ?? 0}) translate(${-c.x} ${-c.y})`}>{S.draw(t, lt, u, c.x - 540)}</g>
            </g>
          </g>
        </g>
        <LightLayer L={S.light} t={t} />
        {S.loc === "J" && lt < 0.5 && <rect width={1080} height={1920} fill="#ff1020" opacity={0.18 * (1 - lt / 0.5)} style={{ mixBlendMode: "screen" }} />}
        {memory && glitch && <rect y={(rnd(f + 5) * 1800) | 0} width={1080} height={40 + rnd(f + 9) * 80} fill="#cfe0ff" opacity={0.12} />}
        <FinishTop t={t} w={1080} h={1920} />
        {prev && (prev.loc === "R") !== memory && lt < 0.2 && <rect width={1080} height={1920} fill="#000" opacity={1 - lt / 0.2} />}
      </svg>
      {S.loc !== "J" && <Captions t={t} f={f} top={S.capTop ?? 1470} />}
    </AbsoluteFill>
  );
};

export const V72: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / FPS;
  return (
    <>
      <V72Frame t={t} f={times ? 0 : f} />
      {!silent && !times && <Html5Audio src={staticFile("v72/vo.wav")} />}
    </>
  );
};
export const V72_SHOTS = SHOTS.map((s, i) => ({ n: s.n, t0: s.t0, t1: SHOT_ENDS[i], loc: s.loc }));
