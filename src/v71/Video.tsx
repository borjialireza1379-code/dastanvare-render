import React from "react";
import { AbsoluteFill, Easing, Html5Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { K, rnd, FinishDefs, FinishTop, Ink } from "./ink70";
import type { Pt } from "./ink70";
import { Villager } from "./cast70";
import { EX, RichMan, Beggar, Dealer, Hand, BrassCoin, GoldCoin, GoldSack, Bowl, Loupe, R_FOOT, B_SEAT, B_FOOT, D_FOOT } from "./cast";
import type { Ex, ArmPose } from "./cast";
import { SetDefs, StreetA, StreetB, MatClose, Storeroom, JunkChest, Pigeon } from "./sets";
import WORDS from "./words.json";

// v71 «سکه‌ی برنجی» (Agarlogy): the user's narration and voice, unchanged; told as a hand-inked cel cartoon
// (user's director prompt, as in v70). Every shot and every gesture hangs on a narration word (ElevenLabs forced
// alignment, videos/71/words.json). Captions in the v69 style. No logo.

export const FPS = 30;
export const FA_T = "Estedad", FA_UI = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v71 video fonts");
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
export const TOTAL = VO_END + 1.4;
export const FRAMES = Math.ceil(TOTAL * FPS);
export const V71_FPS = FPS, V71_FRAMES = FRAMES; // names the cloud Root imports

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const OUT = Easing.bezier(0.2, 0.8, 0.2, 1), IO = Easing.bezier(0.65, 0, 0.35, 1);
const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));

/* snap to a new value in one frame, then settle with a spring overshoot */
const snapV = (t: number, keys: [number, number][], ov = 0.22) => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  if (i === 0 || t < keys[i][0]) return keys[0][1];
  const v = keys[i][1], prev = keys[i - 1][1], dt = t - keys[i][0];
  return v + (v - prev) * ov * Math.exp(-dt * 8) * Math.sin(dt * 20);
};
const snapP = (t: number, keys: [number, ArmPose][]): ArmPose => {
  let i = 0;
  while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
  return [snapV(t, keys.map(([k, p]) => [k, p[0]])), snapV(t, keys.map(([k, p]) => [k, p[1]])), keys[i][1][2]];
};
const keyAt = <T,>(t: number, keys: [number, T][]): T => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; return keys[i][1]; };
/* a living face: blinks, and the eyes/brows shift a little every ~0.55 s */
const live = (ex: Ex, t: number, seed: number): Ex => {
  const p = 2.7 + rnd(seed) * 1.3, ph = (t + rnd(seed + 1) * p) % p;
  const b = ex.shock || ex.open < 0.15 ? 1 : ph < 0.11 ? 0.05 : 1;
  const st = Math.floor(t / 0.55 + rnd(seed + 2) * 3);
  return { ...ex, open: ex.open * b, look: [cl(ex.look[0] + (rnd(seed + st * 7) - 0.5) * 0.4, -1, 1), cl(ex.look[1] + (rnd(seed + st * 13) - 0.5) * 0.25, -1, 1)], brow: ex.brow + (rnd(seed + st * 5) - 0.5) * 0.14 };
};
const exK = (t: number, keys: [number, Ex][], seed: number) => live(keyAt(t, keys), t, seed);
/* lips move on the spoken words of a line */
const talking = (ex: Ex, t: number, si: number): Ex => {
  const w = WS.find((q) => q.si === si && t >= q.s && t <= q.e);
  if (!w) return { ...ex, mouth: ex.mouth === "o" ? "line" : ex.mouth };
  const u = (t - w.s) / Math.max(0.05, w.e - w.s);
  return { ...ex, mouth: "o", jaw: 0.15 + 0.45 * Math.sin(Math.PI * cl(u)) * (0.6 + 0.4 * rnd(w.wi + si * 31)) };
};
const breathe = (t: number, k = 1) => Math.sin(t * 2.1) * k;

/* ---------- placing characters on a set (local box → stage) ---------- */
type Pl = { x: number; y: number; s: number; fy: number; m?: 1 | -1 };
const At: React.FC<Pl & { children: React.ReactNode; rot?: number }> = ({ x, y, s, fy, m = 1, rot = 0, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * m} ${s}) translate(-500 ${-fy})`}>{children}</g>
);
const dirV = (deg: number): Pt => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
/* where a hand's grip (hold, 84) or fingertip pinch (162) lands on the stage */
const handAt = (pl: Pl, sh: Pt, pose: ArmPose, l1: number, l2: number, tip = 84, hs = 1): Pt => {
  const d1 = dirV(pose[0]), d2 = dirV(pose[0] + pose[1]);
  const lx = sh[0] + d1[0] * l1 + d2[0] * (l2 + 4 + tip * hs), ly = sh[1] + d1[1] * l1 + d2[1] * (l2 + 4 + tip * hs);
  return [pl.x + (lx - 500) * pl.s * (pl.m ?? 1), pl.y + (ly - pl.fy) * pl.s];
};
const RICH_R: Pt = [752, 884], RICH_L: Pt = [248, 884], BEG_R: Pt = [668, 872], BEG_L: Pt = [332, 872], DEAL_R: Pt = [706, 836], DEAL_L: Pt = [294, 836];

/* ---------- where everyone stands ---------- */
const P_BEG: Pl = { x: 860, y: 1700, s: 0.42, fy: B_SEAT + 60 };
const P_BEG_ST: Pl = { x: 860, y: 1760, s: 0.42, fy: B_FOOT };
const P_RICH_A: Pl = { x: 400, y: 1900, s: 0.5, fy: R_FOOT };
const P_RICH_B: Pl = { x: 640, y: 1700, s: 0.56, fy: R_FOOT };
/* a sack hangs from the fist by its neck, whatever the arm does */
const hang = (g: Pt, s: number) => `translate(${g[0]} ${g[1] + 330 * s}) scale(${s})`;
const BOWL_AT: Pt = [P_BEG.x, P_BEG.y + (1660 - P_BEG.fy) * P_BEG.s];
const BowlA: React.FC<{ coin?: boolean; coinK?: number }> = ({ coin }) => <g transform={`translate(${P_BEG.x} ${P_BEG.y + (1720 - P_BEG.fy) * P_BEG.s}) scale(${P_BEG.s})`}><Bowl brass={coin ? <BrassCoin r={20} tilt={0.45} /> : undefined} /></g>;
const pigeonsA = (t: number) => [[560, 1790, 1], [640, 1830, -1]].map(([x, y, d], i) => <Pigeon key={i} x={x + Math.sin(t * 0.7 + i) * 20} y={y} t={t} s={9101 + i * 11} d={d as 1 | -1} k={0.8} />);

/* ---------- camera ---------- */
type Cam = { x: number; y: number; z: number; r?: number };
const clampCam = (c: Cam): Cam => {
  const hw = 540 / c.z, hh = 960 / c.z;
  return { ...c, x: cl(c.x, -300 + hw, 1380 - hw), y: cl(c.y, -300 + hh, 2220 - hh) };
};
const camLerp = (a: Cam, b: Cam, u: number): Cam => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), r: lerp(a.r ?? 0, b.r ?? 0, u) });

/* ---------- shots ---------- */
type Shot = { t0: number; n: string; loc: "A" | "B" | "I" | "R"; cam: [Cam, Cam]; ease?: (x: number) => number; draw: (t: number, lt: number, u: number, px: number) => React.ReactNode; free?: boolean; capTop?: number };

const T = {
  hagir: W(0, "تحقیر"), gadai: W(0, "گدای"), yek: W(0, "یک"), zard: W(0, "زرد"), tooye: W(0, "توی"), andakht: W(0, "انداخت"),
  gada1: W(1, "گدا"), tashakor: W(1, "تشکر"), sarvat2: W(2, "ثروتمند"), montazer: W(2, "منتظر"), ta2: W(2, "تا"), bebinad: W(2, "ببیند"),
  dar3: W(3, "در"), porav: W(3, "پرآوازه"), az3: W(3, "از"), cheshm: W(3, "چشمش"), faryad: W(3, "فریاد"),
  in4: W(4, "این"), atiqe4: W(4, "عتیقه"), nayab: W(4, "نایاب"),
  atiqe5: W(5, "عتیقه‌فروش"), hamanja: W(5, "همان‌جا"), tamam5: W(5, "تمام"), tala5: W(5, "طلای"), dar5: W(5, "در"), an5: W(5, "آن"), dad: W(5, "داد"),
  gada6: W(6, "گدا"), bardasht: W(6, "برداشت"), negah: W(6, "نگاهی"), goft: W(6, "گفت"),
  niyat7: W(7, "نیت"), amma: W(7, "اما"), na7: W(7, "نه"), sekke7: W(7, "سکه"),
  sarvat8: W(8, "ثروتمند"), saalha: W(9, "سال‌ها"), biaanke: W(9, "بی‌آنکه"), servat9: W(9, "ثروتش"), dast9: W(9, "دست"), be9: W(9, "به"), daasht: W(9, "داشت"),
};

/* the flick of S5, reused (slowed and faded) in the S29 memory */
const flickScene = (t: number, tFlick: number, slow = 1) => {
  const armR = snapP(t, [[0, [58, 52, "pinch"]], [tFlick, [76, 26, "open"]]]);
  const start = handAt(P_RICH_A, RICH_R, [58, 52, "pinch"], 220, 200, 166);
  const dur = 0.6 * slow, u = cl((t - tFlick) / dur);
  const cx = lerp(start[0], BOWL_AT[0] + 10, u), cy = lerp(start[1], BOWL_AT[1] - 2, u) - Math.sin(Math.PI * u) * 230;
  const landed = t >= tFlick + dur;
  const begEx = landed ? (t < tFlick + dur + 0.5 ? { ...EX.neutral, look: [0.2, 0.9] as [number, number], open: 0.9 } : { ...EX.smile }) : { ...EX.neutral, look: [-0.6, -0.2] as [number, number] };
  return (
    <>
      <At {...P_BEG}><Beggar ex={live(begEx, t, 31)} breath={breathe(t)} bowl={<g transform="translate(500 1720)"><Bowl brass={landed ? <BrassCoin r={20} tilt={0.45} shine={t < tFlick + dur + 0.3 ? 1 : 0} /> : undefined} /></g>} /></At>
      {pigeonsA(t)}
      <At {...P_RICH_A}><RichMan ex={live(t < tFlick ? EX.smug : { ...EX.joy, look: [0.8, 0.2] }, t, 11)} tilt={snapV(t, [[0, -4], [tFlick, -9]])} breath={breathe(t)} armR={armR} propR={t < tFlick ? <BrassCoin r={22} /> : undefined} frontR /></At>
      {t >= tFlick && !landed && (
        <g transform={`translate(${cx} ${cy}) rotate(${u * 720})`}>
          <BrassCoin r={11} tilt={0.3 + 0.7 * Math.abs(Math.cos(u * 9))} />
        </g>
      )}
      {t >= tFlick && !landed && <Ink p={[[lerp(start[0], cx, 0.4), lerp(start[1], cy, 0.4) - 20], [cx - 6, cy]]} w={4} s={9201} c="#fff" op={0.5} />}
    </>
  );
};

const SHOTS: Shot[] = [
  /* 1 «مرد ثروتمندی برای تحقیر» — CU: the rich man, chin up, the coin turning in his ringed fingers */
  { t0: 0, n: "ثروتمند، نمای نزدیک، پوزخند و سکه لای انگشت", loc: "A", cam: [{ x: 430, y: 1260, z: 1.75 }, { x: 440, y: 1230, z: 2.1 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={7} />
        <At {...P_RICH_A}><RichMan ex={exK(t, [[0, EX.smug], [0.75, { ...EX.joy, look: [0.5, 0] }], [1.35, { ...EX.smug, look: [0.9, 0.1] }]], 11)} tilt={snapV(t, [[0, -2], [0.75, -8], [1.35, -5]])} breath={breathe(t) + Math.max(0, Math.sin(t * 16)) * (t > 0.75 && t < 1.35 ? 0.8 : 0)}
          armR={snapP(t, [[0, [-20, -128, "pinch"]], [1.0, [-22, -122, "pinch"]]])} propR={<g transform={`scale(${0.4 + 0.6 * Math.abs(Math.cos(t * 3))} 1)`}><BrassCoin r={22} shine={t > 1.6 ? 1 : 0} /></g>} frontR /></At>
      </>
    ) },
  /* 2 «گدای کنار خیابان» — the beggar on his mat by the bazaar gate */
  { t0: T.gadai - 0.1, n: "گدا روی حصیر کنار دروازه‌ی بازار", loc: "A", cam: [{ x: 760, y: 1320, z: 1.5 }, { x: 860, y: 1300, z: 1.65 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={2} />
        <At {...P_BEG}><Beggar ex={exK(t, [[0, { ...EX.neutral, look: [0, 0.4] }], [T.gadai + 0.6, { ...EX.neutral, look: [-0.5, 0] }], [T.gadai + 1.2, { ...EX.smile, look: [-0.4, 0] }]], 31)} breath={breathe(t)} tilt={snapV(t, [[0, 0], [T.gadai + 0.6, -4]])} bowl={<g transform="translate(500 1720)"><Bowl /></g>} /></At>
        {pigeonsA(t)}
      </>
    ) },
  /* 3 «یک سکه برنجی» — insert: the ringed hand lifts the brass coin into frame */
  { t0: T.yek - 0.12, n: "دستِ انگشتردار سکه را بالا می‌آورد", loc: "I", cam: [{ x: 540, y: 960, z: 1 }, { x: 540, y: 930, z: 1.08, r: -2 }],
    draw: (t, lt) => {
      const y = lerp(1900, 1150, ramp(lt, 0, 0.7));
      return (
        <>
          <g transform="translate(-200 -900) scale(1.4)"><StreetA t={t} blur={10} /></g>
          <g transform={`translate(560 ${y}) rotate(${172 + Math.sin(lt * 2) * 4}) scale(4.2)`}><path d="M-40 -10 L40 -10 L60 -260 L-60 -260 Z" fill={K.cobalt} /><path d="M-44 -6 L44 -6 L48 -60 L-48 -60 Z" fill={K.lilac} /></g>
          <g transform={`translate(560 ${y}) rotate(${172 + Math.sin(lt * 2) * 4}) scale(4.2)`}><Hand k="pinch" s={9301} ring prop={<BrassCoin r={24} shine={lt > 0.9 ? 1 : 0} />} /></g>
        </>
      );
    } },
  /* 4 «زرد و بی‌ارزش» — ECU: the coin itself, dull, rubbed, patina; it turns */
  { t0: T.zard - 0.3, n: "سکه‌ی برنجی خیلی نزدیک: کدر و بی‌ارزش", loc: "I", cam: [{ x: 540, y: 960, z: 1 }, { x: 540, y: 960, z: 1.15 }],
    draw: (t, lt) => (
      <>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2a2258" />
        <g transform="translate(-260 -700) scale(1.5)" opacity={0.6}><StreetA t={t} blur={10} /></g>
        <g transform={`translate(540 900) rotate(${-8 + lt * 10}) scale(${0.85 + 0.15 * Math.abs(Math.cos(lt * 1.6))} 1)`}><BrassCoin r={300} /></g>
        {Array.from({ length: 6 }, (_, i) => <Ink key={i} p={[[380 + i * 60, 760 + (i % 3) * 90], [420 + i * 60, 790 + (i % 3) * 90]]} w={3} s={9401 + i} c="#6a4c14" />)}
      </>
    ) },
  /* 5 «توی کاسه‌اش انداخت» — wide: the flick, the coin arcs into the bowl */
  { t0: T.tooye - 0.1, n: "سکه با تلنگر توی کاسه می‌افتد", loc: "A", cam: [{ x: 640, y: 1360, z: 1.25 }, { x: 680, y: 1400, z: 1.35 }],
    draw: (t, _lt, _u, px) => (<><StreetA t={t} px={px} />{flickScene(t, T.andakht - 0.15)}</>) },
  /* 6 «گدا با لبخند تشکر کرد» — two-shot: the beggar smiles and thanks him, hand on chest; the rich man smirks at left */
  { t0: T.gada1 - 0.15, n: "گدا با لبخند، دست روی سینه، تشکر می‌کند", loc: "A", cam: [{ x: 700, y: 1320, z: 1.55 }, { x: 740, y: 1300, z: 1.7 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={2} />
        <At {...P_BEG}><Beggar ex={exK(t, [[0, { ...EX.smile, look: [-0.7, -0.3] }], [T.tashakor, { ...EX.smile, open: 0.3, look: [-0.6, 0.2] }], [T.tashakor + 0.6, { ...EX.joy, look: [-0.7, -0.2] }]], 31)} tilt={snapV(t, [[0, 0], [T.tashakor, 9], [T.tashakor + 0.7, 3]])} breath={breathe(t)}
          armR={snapP(t, [[0, [16, -52, "relax"]], [T.gada1 + 0.2, [-20, -120, "open"]]])} bowl={<g transform="translate(500 1720)"><Bowl brass={<BrassCoin r={20} tilt={0.45} />} /></g>} /></At>
        <At {...P_RICH_A}><RichMan ex={exK(t, [[0, { ...EX.smug, look: [0.9, 0.1] }], [T.tashakor + 0.3, { ...EX.joy, look: [0.9, 0] }]], 11)} tilt={-6} breath={breathe(t) + (t > T.tashakor + 0.3 ? Math.max(0, Math.sin(t * 15)) * 0.8 : 0)} armR={[30, -40, "relax"]} /></At>
      </>
    ) },
  /* 7 «ثروتمند کمی دورتر» — across the street: he strolls to the cloth stall */
  { t0: T.sarvat2 - 0.14, n: "ثروتمند کمی دورتر، زیر سایه‌بانِ پارچه‌فروشی", loc: "B", cam: [{ x: 520, y: 1250, z: 1.05 }, { x: 600, y: 1280, z: 1.15 }],
    draw: (t, lt, _u, px) => {
      const x = lerp(260, 640, ramp(lt, 0, 1.5, IO));
      return (
        <>
          <StreetB t={t} px={px} />
          <At {...P_RICH_B} x={x}><RichMan ex={exK(t, [[0, { ...EX.smug, look: [0.6, 0] }], [T.sarvat2 + 0.9, { ...EX.smug, look: [-0.7, 0.1] }]], 11)} walk={lt < 1.5 ? lt * 1.4 : 0} tilt={-4} breath={breathe(t)} armL={[-20, 30, "fist"]} armR={[20, -30, "fist"]} /></At>
        </>
      );
    } },
  /* 8 «منتظر ماند» — hands on hips, he waits in the shade, tapping */
  { t0: T.montazer - 0.12, n: "دست به کمر منتظر می‌ماند", loc: "B", cam: [{ x: 640, y: 1220, z: 1.5 }, { x: 620, y: 1200, z: 1.62 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetB t={t} px={px} blur={2} />
        <At {...P_RICH_B}><RichMan ex={exK(t, [[0, { ...EX.smug, look: [-0.8, 0.1] }], [T.montazer + 0.5, { ...EX.neutral, open: 0.6, look: [-0.9, 0] }], [T.ta2 - 0.1, { ...EX.smug, look: [-0.9, 0.1] }]], 11)} tilt={snapV(t, [[0, -3], [T.montazer + 0.5, 4], [T.ta2 - 0.1, -6]])} breath={breathe(t)} armL={[-30, 70, "fist"]} armR={[30, -70, "fist"]} lean={Math.sin(t * 6) * 0.6} /></At>
      </>
    ) },
  /* 9 «تا تحقیر شدن او را ببیند» — CU: the silent chuckle, eyes sliding to the beggar */
  { t0: T.ta2 - 0.08, n: "خنده‌ی بی‌صدا، چشم به گدا", loc: "B", cam: [{ x: 640, y: 1020, z: 2 }, { x: 650, y: 990, z: 2.3 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetB t={t} px={px} blur={7} />
        <At {...P_RICH_B}><RichMan ex={exK(t, [[0, { ...EX.smug, look: [-0.9, 0.1] }], [T.ta2 + 0.6, { ...EX.joy, look: [-0.9, 0] }], [T.bebinad, { ...EX.smug, open: 0.4, look: [-1, 0.2], browUp: 1 }]], 11)} tilt={snapV(t, [[0, -4], [T.ta2 + 0.6, -10], [T.bebinad, -7]])} breath={breathe(t) + (t > T.ta2 + 0.6 && t < T.bebinad ? Math.max(0, Math.sin(t * 16)) : 0)} armL={[-30, 70, "fist"]} armR={[30, -70, "fist"]} /></At>
      </>
    ) },
  /* 10 «در همین حین، عتیقه‌فروشی» — back at the gate: a short man with big spectacles steps out of the bazaar */
  { t0: T.dar3 - 0.12, n: "عتیقه‌فروش از دل بازار بیرون می‌آید", loc: "A", cam: [{ x: 520, y: 1300, z: 1.1 }, { x: 560, y: 1320, z: 1.2 }],
    draw: (t, lt, _u, px) => {
      const k = ramp(lt, 0, 1.6, IO);
      return (
        <>
          <StreetA t={t} px={px} />
          <At {...P_BEG}><Beggar ex={live({ ...EX.neutral, look: [-0.6, 0] }, t, 31)} breath={breathe(t)} bowl={<g transform="translate(500 1720)"><Bowl brass={<BrassCoin r={20} tilt={0.45} />} /></g>} /></At>
          <At x={lerp(380, 520, k)} y={lerp(1600, 1790, k)} s={lerp(0.3, 0.46, k)} fy={D_FOOT}><Dealer ex={live({ ...EX.neutral, look: [0.3, 0.2] }, t, 51)} walk={lt * 1.5} breath={breathe(t)} armR={[18, -20, "hold"]} propR={<g transform="rotate(90) scale(0.55)"><Loupe /></g>} /></At>
          {pigeonsA(t)}
        </>
      );
    } },
  /* 11 «پرآوازه» — everyone knows him: two passers-by bow and point */
  { t0: T.porav - 0.1, n: "مشهور است؛ رهگذرها سلام می‌کنند و نشانش می‌دهند", loc: "A", cam: [{ x: 520, y: 1380, z: 1.5 }, { x: 600, y: 1380, z: 1.55 }],
    draw: (t, lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={2} />
        <At x={230} y={1640} s={0.36} fy={1890}><Villager s={9501} coat={K.cobalt} coatD={K.cobaltD} capC={K.red} armR={[snapV(t, [[0, 20], [T.porav + 0.2, 150]]), 10, "point"]} /></At>
        <At x={380} y={1660} s={0.34} fy={1890} rot={snapV(t, [[0, 0], [T.porav + 0.4, -8]])}><Villager s={9601} coat="#3f5e58" coatD="#263c38" capC={K.cream} /></At>
        <At x={lerp(560, 700, lt / 1.3)} y={1800} s={0.48} fy={D_FOOT}><Dealer ex={exK(t, [[0, { ...EX.smile, look: [-0.6, 0] }], [T.porav + 0.5, { ...EX.joy, look: [-0.5, 0.1] }]], 51)} walk={lt * 1.5} tilt={snapV(t, [[0, 0], [T.porav + 0.5, -6]])} breath={breathe(t)} armR={[18, -20, "hold"]} propR={<g transform="rotate(90) scale(0.55)"><Loupe /></g>} armL={snapP(t, [[0, [-12, 8, "relax"]], [T.porav + 0.5, [-120, -40, "open"]]])} /></At>
      </>
    ) },
  /* 12 «از آنجا گذشت» — he passes right in front of the beggar's bowl */
  { t0: T.az3 - 0.1, n: "از جلوی گدا و کاسه‌اش می‌گذرد", loc: "A", cam: [{ x: 760, y: 1420, z: 1.35 }, { x: 860, y: 1420, z: 1.4 }],
    draw: (t, lt, _u, px) => (
      <>
        <StreetA t={t} px={px} />
        <At {...P_BEG}><Beggar ex={live({ ...EX.smile, look: [0.6, 0] }, t, 31)} breath={breathe(t)} bowl={<g transform="translate(500 1720)"><Bowl brass={<BrassCoin r={20} tilt={0.45} />} /></g>} /></At>
        <At x={lerp(700, 1060, ramp(lt, 0, 1.0, IO))} y={1840} s={0.5} fy={D_FOOT}><Dealer ex={live({ ...EX.neutral, look: [0.6, 0] }, t, 51)} walk={lt < 1 ? lt * 1.6 : 0} breath={breathe(t)} armR={[18, -20, "hold"]} propR={<g transform="rotate(90) scale(0.55)"><Loupe /></g>} /></At>
        {pigeonsA(t)}
      </>
    ) },
  /* 13 «چشمش به سکه افتاد» — ECU: the spectacles flash; the eyes drop to the bowl */
  { t0: T.cheshm - 0.12, n: "برقِ عینک؛ چشم‌ها می‌افتند روی سکه", loc: "A", cam: [{ x: 1060, y: 1290, z: 3 }, { x: 1060, y: 1290, z: 3.4 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={10} />
        <At x={1060} y={1840} s={0.5} fy={D_FOOT}><Dealer ex={exK(t, [[0, { ...EX.neutral, look: [0.6, 0] }], [T.cheshm + 0.25, { ...EX.neutral, look: [-0.9, 0.8], brow: 0.5 }], [T.cheshm + 0.7, { ...EX.neutral, open: 1.2, look: [-0.9, 0.9], brow: -0.4 }]], 51)} glint={ramp(t, T.cheshm, T.cheshm + 0.2) * (1 - ramp(t, T.cheshm + 0.5, T.cheshm + 0.8))} breath={breathe(t)} armR={[18, -20, "hold"]} /></At>
      </>
    ) },
  /* 14 «و فریاد زد» — shock: head and torso thrown back; the beggar startles behind him */
  { t0: T.faryad - 0.2, n: "عتیقه‌فروش جا می‌خورد و فریاد می‌زند؛ گدا از جا می‌پرد", loc: "A", cam: [{ x: 980, y: 1350, z: 2.1 }, { x: 990, y: 1330, z: 2.35 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={4} />
        <At {...P_BEG}><Beggar ex={exK(t, [[0, { ...EX.smile, look: [0.6, 0] }], [T.faryad + 0.1, { ...EX.shock }]], 31)} tilt={snapV(t, [[0, 0], [T.faryad + 0.1, 6]])} breath={breathe(t)} bowl={<g transform="translate(500 1720)"><Bowl brass={<BrassCoin r={20} tilt={0.45} />} /></g>} /></At>
        <At x={1060} y={1840} s={0.5} fy={D_FOOT} rot={snapV(t, [[0, 0], [T.faryad, 7]])}><Dealer ex={exK(t, [[0, { ...EX.shock }], [T.faryad + 0.25, { ...EX.anger, mouth: "shout", jaw: 1, pupil: 1, brow: -0.6, flare: 0, shock: true }]], 51)} breath={breathe(t)}
          armL={snapP(t, [[0, [-12, 8, "relax"]], [T.faryad, [-150, -20, "open"]]])} armR={snapP(t, [[0, [18, -20, "hold"]], [T.faryad, [150, 20, "open"]]])} /></At>
      </>
    ) },
  /* 15 «این یک سکه» — insert: the loupe over the coin, the lion and sun swim up huge */
  { t0: T.in4 - 0.12, n: "ذره‌بین روی سکه: نقش شیر و خورشید", loc: "I", cam: [{ x: 540, y: 960, z: 1 }, { x: 540, y: 940, z: 1.1 }],
    draw: (t, lt) => {
      const gx = 520 + Math.sin(lt * 2.2) * 30, gy = 820;
      return (
        <>
          <g transform="translate(-200 -800) scale(1.45)"><StreetA t={t} blur={10} /></g>
          <g transform={`translate(600 1230) rotate(180) scale(3.6)`}><Hand k="pinch" s={9701} prop={<BrassCoin r={24} />} /></g>
          <clipPath id="lens15"><circle cx={gx} cy={gy} r={200} /></clipPath>
          <g clipPath="url(#lens15)"><rect x={gx - 210} y={gy - 210} width={420} height={420} fill="#d9c9a0" /><g transform={`translate(${gx + (600 - gx) * 0.2} ${gy + 30}) scale(1.0)`}><BrassCoin r={240} /></g></g>
          <g transform={`translate(${gx} ${gy + 130 * 3.5}) scale(3.5)`}><Loupe /></g>
        </>
      );
    } },
  /* 16 «عتیقه بسیار قدیمی و نایاب است!» — he holds it up to the sky; the street turns to look */
  { t0: T.atiqe4 - 0.15, n: "سکه را رو به آسمان می‌گیرد؛ گدا و رهگذرها برمی‌گردند", loc: "A", cam: [{ x: 900, y: 1320, z: 1.45 }, { x: 920, y: 1250, z: 1.6 }],
    draw: (t, _lt, _u, px) => {
      const pl: Pl = { x: 1060, y: 1840, s: 0.5, fy: D_FOOT };
      const pose: ArmPose = [165, 12, "pinch"];
      const cp = handAt(pl, DEAL_R, pose, 170, 160, 162);
      return (
        <>
          <StreetA t={t} px={px} blur={2} />
          <At x={300} y={1640} s={0.34} fy={1890} rot={-6}><Villager s={9501} coat={K.cobalt} coatD={K.cobaltD} capC={K.red} armR={[150, 10, "point"]} /></At>
          <At {...P_BEG}><Beggar ex={exK(t, [[0, { ...EX.shock, look: [0.8, -0.6] }], [T.nayab, { ...EX.neutral, open: 1, look: [0.8, -0.8], brow: -0.4 }]], 31)} tilt={6} breath={breathe(t)} bowl={<g transform="translate(500 1720)"><Bowl /></g>} /></At>
          {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.6, r0 = 30, r1 = 110 + 30 * Math.sin(t * 7 + i); return <Ink key={i} p={[[cp[0] + Math.cos(a) * r0, cp[1] + Math.sin(a) * r0], [cp[0] + Math.cos(a) * r1, cp[1] + Math.sin(a) * r1]]} w={5} s={9801 + i} c="#fff2b0" op={0.8} />; })}
          <At {...pl}><Dealer ex={exK(t, [[0, { ...EX.joy, look: [-0.3, -1] }], [T.atiqe4 + 0.5, { ...EX.anger, mouth: "shout", jaw: 0.9, pupil: 1, brow: -0.6, flare: 0, look: [-0.2, -1] }], [T.nayab, { ...EX.joy, look: [-0.4, -1], jaw: 0.5 }]], 51)} tilt={snapV(t, [[0, -4], [T.atiqe4 + 0.5, 6], [T.nayab, -8]])} breath={breathe(t)} armR={pose} propR={<BrassCoin r={24} shine={1} />} armL={[-130, -30, "open"]} frontR /></At>
        </>
      );
    } },
  /* 17 «عتیقه‌فروش همان‌جا» — across the street: the smirk slides off the rich man's face */
  { t0: T.nayab + 0.55, n: "پوزخندِ ثروتمند ماسیده؛ به جلو خم می‌شود", loc: "B", cam: [{ x: 640, y: 1100, z: 1.8 }, { x: 640, y: 1060, z: 2.1 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetB t={t} px={px} blur={4} />
        <At {...P_RICH_B} rot={snapV(t, [[0, 0], [T.hamanja, -3]])}><RichMan ex={exK(t, [[0, { ...EX.smug, look: [-0.9, 0.1] }], [T.atiqe5, { ...EX.neutral, open: 1, look: [-1, 0], browUp: 1 }], [T.hamanja + 0.4, { ...EX.fear, look: [-1, 0] }]], 11)} tilt={snapV(t, [[0, -6], [T.atiqe5, 2], [T.hamanja + 0.4, 6]])} breath={breathe(t)} armL={snapP(t, [[0, [-30, 70, "fist"]], [T.hamanja, [-14, 10, "open"]]])} armR={snapP(t, [[0, [30, -70, "fist"]], [T.hamanja, [14, -10, "open"]]])} /></At>
      </>
    ) },
  /* 18 «تمام کیسه سکه‌های» — the dealer unhooks his whole purse */
  { t0: T.tamam5 - 0.12, n: "کیسه را از کمرش باز می‌کند", loc: "A", cam: [{ x: 1000, y: 1460, z: 1.7 }, { x: 980, y: 1420, z: 1.85 }],
    draw: (t, _lt, _u, px) => {
      const pl: Pl = { x: 1060, y: 1840, s: 0.5, fy: D_FOOT };
      const off = t > T.tamam5 + 0.5;
      const pose = snapP(t, [[0, [20, -40, "hold"]], [T.tamam5 + 0.5, [-40, 120, "hold"]]]);
      const g = handAt(pl, DEAL_L, pose, 170, 160, 84);
      return (
        <>
          <StreetA t={t} px={px} blur={2} />
          <At {...P_BEG}><Beggar ex={live({ ...EX.neutral, open: 1, look: [0.8, -0.2], brow: -0.3 }, t, 31)} breath={breathe(t)} bowl={<g transform="translate(500 1720)"><Bowl /></g>} /></At>
          {off && <g transform={hang(g, 0.45)}><GoldSack open={0} spill={0} /></g>}
          <At {...pl}><Dealer ex={exK(t, [[0, { ...EX.joy, look: [0, 0.8] }], [T.tamam5 + 0.5, { ...EX.smile, look: [-0.8, 0.2] }]], 51)} breath={breathe(t)} noPurse={off} armL={off ? pose : [10, -40, "hold"]} armR={[165, 12, "pinch"]} propR={<BrassCoin r={24} />} /></At>
        </>
      );
    } },
  /* 19 «طلای خالصش را در ازای» — insert: the sack tips, pure gold pours into the bowl */
  { t0: T.tala5 - 0.12, n: "طلای خالص توی کاسه‌ی گدا می‌ریزد", loc: "I", cam: [{ x: 540, y: 1000, z: 1 }, { x: 540, y: 1060, z: 1.12 }],
    draw: (t, lt) => (
      <>
        <MatClose t={t} blur={2} />
        <g transform="translate(540 1600) scale(3)"><Bowl coins={0} brass={<g>{Array.from({ length: Math.min(9, Math.floor(lt * 6)) }, (_, i) => <g key={i} transform={`translate(${-60 + (i % 5) * 28} ${-4 - Math.floor(i / 5) * 8})`}><GoldCoin r={14} tilt={0.45} s={9901 + i * 5} spark={i === 3} /></g>)}</g>} /></g>
        <g transform={`translate(400 760) rotate(${lerp(-60, -130, ramp(lt, 0, 0.6))})`}><g transform="scale(1.3)"><GoldSack spill={0} /></g></g>
        {Array.from({ length: 14 }, (_, i) => {
          const ph = (lt * 1.6 + i / 14) % 1;
          if (lt < 0.4) return null;
          return <g key={i} transform={`translate(${560 + (rnd(9950 + i) - 0.5) * 120 + ph * 40} ${900 + ph * 600}) rotate(${ph * 400 + i * 40})`}><GoldCoin r={22} tilt={0.3 + 0.7 * Math.abs(Math.cos(ph * 8 + i))} s={9960 + i * 5} spark={i % 4 === 0} /></g>;
        })}
      </>
    ) },
  /* 20 «آن سکه زرد به گدا داد» — the trade: the brass coin goes up in one hand, the gold lands in the beggar's lap */
  { t0: T.an5 - 0.12, n: "معامله: سکه‌ی زرد برای او، کیسه‌ی طلا برای گدا", loc: "A", cam: [{ x: 920, y: 1420, z: 1.5 }, { x: 900, y: 1440, z: 1.62 }],
    draw: (t, lt, _u, px) => {
      const pl: Pl = { x: 1100, y: 1840, s: 0.5, fy: D_FOOT };
      const pose: ArmPose = [-75, -12, "hold"];
      const g = handAt(pl, DEAL_L, pose, 170, 160, 84);
      const k = ramp(t, T.dad - 0.1, T.dad + 0.35, IO);
      const sx = lerp(g[0], P_BEG.x - 40, k), sy = lerp(g[1] + 330 * 0.45, P_BEG.y - 40, k) - Math.sin(Math.PI * k) * 60;
      return (
        <>
          <StreetA t={t} px={px} blur={2} />
          <At {...P_BEG}><Beggar ex={exK(t, [[0, { ...EX.neutral, look: [0.8, 0.3], brow: -0.4 }], [T.dad + 0.2, { ...EX.shock }]], 31)} tilt={snapV(t, [[0, 2], [T.dad + 0.2, 7]])} breath={breathe(t)} armR={snapP(t, [[0, [16, -52, "relax"]], [T.dad, [50, -20, "open"]]])} bowl={<g transform="translate(500 1720)"><Bowl /></g>} /></At>
          <g transform={`translate(${sx} ${sy}) scale(0.45)`}><GoldSack open={k > 0.9 ? 1 : 0} spill={k > 0.9 ? 1 : 0} /></g>
          <At {...pl}><Dealer ex={exK(t, [[0, { ...EX.smile, look: [-0.8, 0.3] }], [T.dad, { ...EX.joy, look: [-0.6, 0] }]], 51)} breath={breathe(t)} noPurse armL={pose} armR={[165, 12, "pinch"]} propR={<BrassCoin r={24} shine={lt > 1.2 ? 1 : 0} />} /></At>
        </>
      );
    } },
  /* 21 «گدا کیسه طلا را برداشت» — the beggar rises with the sack */
  { t0: T.gada6 - 0.15, n: "گدا کیسه‌ی طلا را برمی‌دارد و بلند می‌شود", loc: "A", cam: [{ x: 820, y: 1360, z: 1.55 }, { x: 840, y: 1300, z: 1.7 }],
    draw: (t, _lt, _u, px) => {
      const up = t >= T.bardasht;
      const pl = up ? P_BEG_ST : P_BEG;
      const pose: ArmPose = up ? [10, -6, "hold"] : [40, -40, "hold"];
      const g = handAt(pl, BEG_R, pose, 210, 196, 84);
      const sq = up ? 1 + 0.06 * Math.exp(-(t - T.bardasht) * 8) * Math.sin((t - T.bardasht) * 20) : 1;
      return (
        <>
          <StreetA t={t} px={px} blur={2} />
          {up && <BowlA />}
          {up && <g transform={`translate(${P_BEG.x} ${P_BEG.y + 40}) scale(0.42)`}><path d="M-420 -70 L420 -70 L480 50 L-480 50 Z" fill="#d8b878" /></g>}
          <g transform={up ? hang(g, 0.4) : `translate(${g[0]} ${g[1] + 40}) scale(0.4)`}><GoldSack open={up ? 0 : 1} spill={0} /></g>
          <g transform={`translate(${pl.x} ${pl.y}) scale(1 ${sq}) translate(${-pl.x} ${-pl.y})`}>
            <At {...pl}><Beggar stand={up} ex={exK(t, [[0, { ...EX.shock, look: [0.2, 0.9] }], [T.bardasht, { ...EX.joy, look: [0, 0.6] }]], 31)} breath={breathe(t)} armR={pose} armL={up ? [-8, 6, "relax"] : [-16, 52, "relax"]} bowl={up ? undefined : <g transform="translate(500 1720)"><Bowl /></g>} /></At>
          </g>
          <At x={1120} y={1840} s={0.5} fy={D_FOOT}><Dealer ex={live({ ...EX.smile, look: [-0.8, -0.3] }, t, 51)} breath={breathe(t)} noPurse armR={[165, 12, "pinch"]} propR={<BrassCoin r={24} />} /></At>
        </>
      );
    } },
  /* 22 «نگاهی به ثروتمند انداخت» — he turns his head and looks across the street, calm */
  { t0: T.negah - 0.15, n: "آرام برمی‌گردد و به ثروتمند نگاه می‌کند", loc: "A", cam: [{ x: 860, y: 1120, z: 2.2 }, { x: 860, y: 1080, z: 2.6 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={7} />
        <At {...P_BEG_ST}><Beggar stand ex={exK(t, [[0, { ...EX.smile, look: [0.4, 0.3] }], [T.negah + 0.3, { ...EX.neutral, open: 0.7, look: [-1, 0], brow: 0.2 }], [T.goft - 0.2, { ...EX.smile, open: 0.6, look: [-1, 0] }]], 31)} tilt={snapV(t, [[0, 3], [T.negah + 0.3, -5]])} breath={breathe(t)} armR={[10, -6, "hold"]} /></At>
      </>
    ) },
  /* 23 «و گفت: نیت تو تحقیر من بود» — CU: he speaks, a bony finger toward the rich man */
  { t0: T.goft - 0.1, n: "گدا حرف می‌زند، انگشتش رو به ثروتمند", loc: "A", cam: [{ x: 820, y: 1160, z: 2 }, { x: 800, y: 1140, z: 2.2 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetA t={t} px={px} blur={7} />
        <At {...P_BEG_ST}><Beggar stand ex={talking(exK(t, [[0, { ...EX.talk, look: [-1, 0] }], [T.niyat7 + 0.8, { ...EX.talk, brow: 0.5, look: [-1, 0.1] }]], 31), t, t < T.niyat7 ? 6 : 7)} tilt={snapV(t, [[0, -4], [T.niyat7, -7]])} breath={breathe(t)} armR={[10, -6, "hold"]} armL={snapP(t, [[0, [-8, 6, "relax"]], [T.niyat7, [-110, -40, "point"]]])} /></At>
      </>
    ) },
  /* 24 «اما روزگار پاداش نیت را می‌دهد» — wide: he lifts the gold into the sun; the dealer nods; pigeons rise */
  { t0: T.amma - 0.15, n: "کیسه را رو به آفتاب بالا می‌برد؛ کبوترها پر می‌کشند", loc: "A", cam: [{ x: 840, y: 1300, z: 1.25 }, { x: 820, y: 1180, z: 1.4 }],
    draw: (t, lt, _u, px) => {
      const pose: ArmPose = snapP(t, [[0, [10, -6, "hold"]], [T.amma + 0.6, [168, 6, "hold"]]]) as ArmPose;
      const g = handAt(P_BEG_ST, BEG_R, pose, 210, 196, 84);
      const up = t >= T.amma + 0.6;
      return (
        <>
          <StreetA t={t} px={px} />
          <BowlA />
          {[0, 1, 2, 3].map((i) => <Pigeon key={i} x={560 + i * 70 + lt * (80 + i * 30)} y={1780 - lt * (260 + i * 90)} t={t} s={9131 + i * 11} fly k={0.7} />)}
          <At {...P_BEG_ST}><Beggar stand ex={talking(live({ ...EX.talk, look: [-0.8, -0.2], brow: -0.3 }, t, 31), t, 7)} tilt={-4} breath={breathe(t)} armR={pose} armL={[-110, -40, "point"]} /></At>
<g transform={hang(g, 0.4)}><GoldSack open={0} spill={0} /></g>
          {up && <path d={`M${g[0] + 30} ${g[1] - 90} l7 -30 l7 30 l30 7 l-30 7 l-7 30 l-7 -30 l-30 -7 z`} fill="#fff" />}
          <At x={1150} y={1860} s={0.5} fy={D_FOOT}><Dealer ex={live({ ...EX.smile, look: [-0.9, -0.4] }, t, 51)} tilt={Math.sin(t * 5) * 4} breath={breathe(t)} noPurse armR={[24, -30, "pinch"]} propR={<BrassCoin r={24} />} /></At>
        </>
      );
    } },
  /* 25 «نه جنس سکه را» — insert: the brass coin spins on its edge on the mat and falls flat */
  { t0: T.na7 - 0.15, n: "سکه‌ی برنجی روی لبه می‌چرخد و می‌خوابد", loc: "I", cam: [{ x: 540, y: 1000, z: 1.05 }, { x: 540, y: 1040, z: 1.2 }],
    draw: (t, lt) => {
      const spin = Math.max(0, 1 - lt / 1.6), ang = lt * (18 - lt * 5);
      return (
        <>
          <MatClose t={t} blur={2} />
          <ellipse cx={540} cy={1200} rx={190 * (1 - spin * 0.4)} ry={30} fill="#3e2a14" opacity={0.35} />
          <g transform={`translate(540 ${1060 + (1 - spin) * 100})`}><g transform={`scale(${spin > 0.02 ? Math.max(0.06, Math.abs(Math.cos(ang))) : 1} ${spin > 0.02 ? 1 : 0.35})`}><BrassCoin r={200} /></g></g>
        </>
      );
    } },
  /* 26 «ثروتمند بهت‌زده به گدا خیره شد» — shock: the jaw and every chin drop; hands fly up */
  { t0: T.sarvat8 - 0.2, n: "ثروتمند بهت‌زده؛ فک و غبغب‌ها پایین می‌افتند", loc: "B", cam: [{ x: 640, y: 1060, z: 2 }, { x: 640, y: 1020, z: 2.45 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetB t={t} px={px} blur={7} />
        <At {...P_RICH_B} rot={snapV(t, [[0, 0], [T.sarvat8 + 0.4, -5]])}><RichMan ex={exK(t, [[0, { ...EX.fear, look: [-1, 0] }], [T.sarvat8 + 0.4, { ...EX.shock }]], 11)} tilt={snapV(t, [[0, 4], [T.sarvat8 + 0.4, -6]])} breath={breathe(t)} armL={snapP(t, [[0, [-14, 10, "open"]], [T.sarvat8 + 0.4, [-130, -30, "open"]]])} armR={snapP(t, [[0, [14, -10, "open"]], [T.sarvat8 + 0.4, [130, 30, "open"]]])} /></At>
      </>
    ) },
  /* 27 «او سال‌ها آن سکه را بی‌ارزش می‌دانست» — memory (sepia): the coin tossed into a dusty junk chest, years ago */
  { t0: T.saalha - 0.35, n: "خاطره: سال‌ها سکه را توی صندوقچه‌ی خرت‌وپرت انداخته بود", loc: "R", cam: [{ x: 540, y: 1100, z: 1.1 }, { x: 560, y: 1180, z: 1.3 }],
    draw: (t, lt) => {
      const drop = ramp(lt, 0.5, 1.1, (x) => x * x);
      return (
        <>
          <Storeroom t={t} />
          <g transform="translate(540 1720) scale(0.9)"><JunkChest coin={drop >= 1 ? <BrassCoin r={24} tilt={0.45} /> : undefined} dust={ramp(lt, 1.1, 2.4)} /></g>
          {drop < 1 && <g transform={`translate(${600 + drop * 20} ${lerp(700, 1250, drop)}) rotate(${drop * 300})`}><BrassCoin r={26} tilt={0.4 + 0.6 * Math.abs(Math.cos(drop * 7))} /></g>}
          <g transform={`translate(620 ${lerp(280, 240, ramp(lt, 0.5, 0.9))}) scale(2.4)`}><path d="M-40 -10 L40 -10 L60 -300 L-60 -300 Z" fill={K.cobalt} /><path d="M-44 -6 L44 -6 L48 -60 L-48 -60 Z" fill={K.lilac} /></g>
          <g transform={`translate(620 ${lerp(280, 240, ramp(lt, 0.5, 0.9))}) scale(2.4)`}><Hand k={lt < 0.5 ? "pinch" : "open"} s={9351} ring prop={lt < 0.5 ? <BrassCoin r={24} /> : undefined} /></g>
        </>
      );
    } },
  /* 28 «بی‌آنکه بداند تمام» — back now: he stares at his own empty hand */
  { t0: T.biaanke - 0.15, n: "به دستِ خالیِ خودش خیره می‌شود", loc: "B", cam: [{ x: 600, y: 1080, z: 2.1 }, { x: 600, y: 1040, z: 2.3 }],
    draw: (t, _lt, _u, px) => (
      <>
        <StreetB t={t} px={px} blur={7} />
        <At {...P_RICH_B}><RichMan ex={exK(t, [[0, { ...EX.shock, look: [0.2, 0.8] }], [T.biaanke + 0.6, { ...EX.grief, open: 0.8, look: [0.1, 0.9] }]], 11)} tilt={snapV(t, [[0, -2], [T.biaanke + 0.6, 5]])} breath={breathe(t)} sink={ramp(t, T.biaanke, T.biaanke + 1.5) * 0.4} armR={[-20, -130, "open"]} frontR /></At>
      </>
    ) },
  /* 29 «ثروتش را با دست خودش» — the memory of his own flick, slowed and faded */
  { t0: T.servat9 - 0.2, n: "تلنگرِ خودش، آهسته و رنگ‌پریده", loc: "R", cam: [{ x: 640, y: 1380, z: 1.3 }, { x: 700, y: 1420, z: 1.45 }],
    draw: (t, lt, _u, px) => (<><StreetA t={t} px={px} />{flickScene(lt + 5, 5.35, 2.2)}</>) },
  /* 30 «به کسی بخشیده که قصد تحقیرش را داشت!» — wide: alone under the awning, the shoulders sink; the camera leaves him */
  { t0: T.be9 - 0.15, n: "تنها زیر سایه‌بان، شانه‌ها می‌افتند؛ دوربین عقب می‌کشد", loc: "B", cam: [{ x: 640, y: 1150, z: 1.7 }, { x: 600, y: 1080, z: 1.0 }], ease: IO,
    draw: (t, lt, _u, px) => (
      <>
        <StreetB t={t} px={px} />
        {[0, 1, 2].map((i) => <Pigeon key={i} x={300 + i * 90 + lt * (60 + i * 40)} y={1650 - lt * (200 + i * 80)} t={t} s={9161 + i * 11} fly k={0.8} />)}
        <At {...P_RICH_B}><RichMan ex={exK(t, [[0, { ...EX.grief, look: [0, 0.8] }], [T.daasht - 0.3, { ...EX.grief, open: 0.3, look: [0, 1] }]], 11)} tilt={lerp(4, 10, ramp(lt, 0, 3))} breath={breathe(t, 0.5)} sink={0.4 + ramp(lt, 0, 3) * 0.6} armL={[-6, 4, "relax"]} armR={[6, -4, "relax"]} /></At>
      </>
    ) },
];
const SHOT_ENDS = SHOTS.map((s, i) => (SHOTS[i + 1] ? SHOTS[i + 1].t0 : TOTAL));

/* ---------- captions (v69 style: white words, keywords gold, words brighten as they are spoken) ---------- */
const GOLD = "#F2B860", SHADOW = "0 3px 12px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)";
const KW = ["ثروتمندی", "تحقیر", "سکه", "برنجی", "بی‌ارزش", "لبخند", "عتیقه‌فروشی", "عتیقه", "نایاب", "طلای", "خالصش", "طلا", "نیت", "روزگار", "پاداش", "جنس", "بهت", "ثروتش", "تحقیرش"];
const isKW = (w: string) => KW.some((k) => norm(w) === norm(k));
type Chunk = { words: (Wd & { kw: boolean })[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let si = 0; si <= 9; si++) {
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
    <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 68, lineHeight: 1.35, transform: `translateY(${(1 - k) * 14}px) scale(${0.96 + 0.04 * k})`, opacity: dim ? 0.55 : 1 }}>
      {c.words.map((w, j) => {
        const on = t >= w.s - 0.03;
        return <span key={j} style={{ color: w.kw ? (on ? GOLD : "rgba(242,184,96,.55)") : on ? "#fff" : "rgba(255,255,255,.55)", textShadow: SHADOW, margin: "0 9px", display: "inline-block" }}>{w.w.replace(/[«»:…!؛]/g, "").replace(/[،.]+$/, "")}</span>;
      })}
    </div>
  );
};

/* ---------- the frame ---------- */
const SEPIA = "0.62 0.38 0.1 0 0.03  0.18 0.72 0.09 0 0.02  0.13 0.27 0.5 0 0.01  0 0 0 1 0";
export const V71Frame: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  let i = SHOTS.findIndex((s, k) => t >= s.t0 && t < SHOT_ENDS[k]);
  if (i < 0) i = SHOTS.length - 1;
  const S = SHOTS[i], lt = t - S.t0, dur = SHOT_ENDS[i] - S.t0, u = cl(lt / dur);
  const c = clampCam(camLerp(S.cam[0], S.cam[1], (S.ease ?? IO)(u)));
  // bridges: every change gets a 4-frame zoom-whip; a change of place gets a blur-whip sideways
  const prev = SHOTS[i - 1], next = SHOTS[i + 1];
  const inK = prev ? cl(1 - lt / (4 / FPS)) : 0, outK = next ? cl(1 - (SHOT_ENDS[i] - t) / (2 / FPS)) : 0;
  const moveIn = prev && prev.loc !== S.loc, moveOut = next && next.loc !== S.loc;
  const wk = Math.max(inK, outK), side = moveIn && inK > 0 ? 1 : moveOut && outK > 0 ? -1 : 0;
  const bx = side ? 70 * wk : 22 * wk, by = side ? 2 * wk : 22 * wk;
  const zoomW = 1 + 0.14 * wk, slide = side * 260 * wk * (inK > 0 ? 1 : -1);
  const memory = S.loc === "R";
  return (
    <AbsoluteFill style={{ background: "#1a0c06" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <SetDefs />
        <FinishDefs seed={7 + (f % 3)} />
        <defs>
          <filter id="whip" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${bx.toFixed(1)} ${by.toFixed(1)}`} /></filter>
          <filter id="sepia"><feColorMatrix type="matrix" values={SEPIA} /></filter>
        </defs>
        <g filter="url(#cel)">
          <g filter={wk > 0.01 ? "url(#whip)" : undefined}>
            <g filter={memory ? "url(#sepia)" : undefined}>
              <g transform={`translate(${540 + slide} 960) scale(${c.z * zoomW}) rotate(${c.r ?? 0}) translate(${-c.x} ${-c.y})`}>{S.draw(t, lt, u, c.x - 540)}</g>
            </g>
          </g>
        </g>
        {memory && <rect width={1080} height={1920} fill="url(#vig)" opacity={0.9} />}
        <FinishTop t={t} w={1080} h={1920} />
      </svg>
      <Captions t={t} f={f} top={S.capTop ?? 1440} />
    </AbsoluteFill>
  );
};

export const V71: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent, times }) => {
  const f = useCurrentFrame();
  const t = times ? times[f] ?? 0 : f / FPS;
  return (
    <>
      <V71Frame t={t} f={times ? 0 : f} />
      {!silent && !times && <Html5Audio src={staticFile("v71/vo.wav")} />}
    </>
  );
};
/* one representative still per shot, for the contact sheet */
export const V71_LOOK: number[] = SHOTS.map((s, i) => s.t0 + (SHOT_ENDS[i] - s.t0) * 0.62);
export const V71_SHOTS = SHOTS.map((s, i) => ({ n: s.n, t0: s.t0, t1: SHOT_ENDS[i], loc: s.loc }));
