import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { K, Ink, Fill, Part, Ticks, Dots, DashRow, Medallion, barbs, rnd, FinishDefs, FinishTop } from "./ink";
import type { Pt } from "./ink";
import { BloodSmear } from "./parts";
import { Arm } from "./cast";
import type { ArmPose } from "./cast";
import { FPS, SW, SH, FA_UI, cl, lerp, ramp, OUT, IO, SOFT, LIN, LINES, S, Wn, norm } from "./base";

// v70 hook as a hand-inked cel cartoon (user, 2026-12-08: animation for the story parts, map where it can be on the map).
// Five shots: the blade and Babak's clenched jaw → his hand takes the blood → he smears it on his face (the caliph recoils) →
// the caliph in Baghdad, sleepless for twenty years → Babak's grin: "why? you'll see at the end".
// Original cast drawn in code; Babak wears the tall humiliation hat of Samarra.

/* ---------- timing ---------- */
export const T_MALID0 = Wn(0, "مالید");
const T_BORIDAN = Wn(0, "بریدن"), T_NAZAD = Wn(0, "نزد"), T_KHOON = Wn(0, "خون"), T_MALID = Wn(0, "مالید"), T_SURAT = Wn(0, "صورتش");
const T_20 = Wn(1, "۲۰"), T_KHAB = Wn(1, "خواب"), T_BI = Wn(1, "بی");
const T_KARD2 = Wn(2, "کرد"), T_AKHAR = Wn(2, "آخر"), T_MIFAHMI = Wn(2, "می‌فهمی");
const B1 = T_KHOON - 0.16, B2 = T_MALID - 0.12, B3 = S(1) - 0.04, B4 = S(2) - 0.08;
export const HOOK_END = S(3) + 0.15;
export const V70HOOK_FPS = FPS, V70HOOK_FRAMES = Math.ceil(HOOK_END * FPS);
const SHOTS = [0, B1, B2, B3, B4, HOOK_END];
export const spring = (t: number, t0: number, amp = 1) => (t < t0 ? 0 : amp * Math.exp(-(t - t0) * 7) * Math.sin((t - t0) * 22));

/* ======================================================================================= */
/* BABAK — local box 1000×1000, face centre ≈ (500, 480)                                   */
/* ======================================================================================= */
export type Ex = { brow: number; open: number; look: [number, number]; mouth: "line" | "clench" | "grin" | "smirk"; browUp?: number; shock?: boolean };
const mx = (p: Pt[]): Pt[] => p.map(([x, y]) => [1000 - x, y] as Pt);
const FACE: Pt[] = [[330, 300], [300, 360], [290, 430], [298, 505], [316, 575], [350, 642], [402, 700], [462, 734], [540, 737], [604, 704], [656, 644], [690, 572], [706, 500], [710, 430], [700, 360], [670, 300], [600, 268], [500, 256], [400, 268]];
const EAR_L: Pt[] = [[304, 418], [266, 404], [250, 452], [256, 500], [282, 524], [306, 516]];
const NOSE: Pt[] = [[488, 404], [503, 468], [538, 532], [552, 566], [528, 584], [500, 574], [474, 584], [450, 566], [468, 532], [478, 468]];
const HAT: Pt[] = [[316, 322], [360, 248], [418, 120], [466, -4], [494, -150], [520, -168], [536, -10], [584, 116], [640, 246], [686, 322], [600, 300], [500, 292], [400, 300]];
const BAND: Pt[] = [[308, 336], [316, 292], [500, 270], [688, 292], [694, 336], [500, 314]];

const Eye: React.FC<{ cx: number; cy: number; ex: Ex; s: number; bags?: number }> = ({ cx, cy, ex, s, bags = 2 }) => {
  const shock = !!ex.shock;
  const rx = shock ? 40 : 33, ry = (shock ? 32 : 17) * ex.open;
  const lid = (p: Pt[]) => <Ink p={p} w={shock ? 5 : 8} s={s + 2} c={K.ink} taper={0.3} />;
  return (
    <g>
      {ex.open > 0.12 ? (
        <>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={K.lilac} />
          <clipPath id={`ec${s}`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
          <circle cx={cx + ex.look[0] * rx * 0.45} cy={cy + ex.look[1] * ry * 0.4} r={shock ? 4 : 8.5} fill={K.ink} clipPath={`url(#ec${s})`} />
          <Ink p={[[cx - rx, cy], [cx, cy + ry], [cx + rx, cy]]} w={2.2} s={s + 4} c={K.fine} />
          {lid([[cx - rx - 6, cy + 3], [cx - rx * 0.5, cy - ry - 2], [cx + rx * 0.4, cy - ry - 3], [cx + rx + 6, cy]])}
        </>
      ) : (
        lid([[cx - rx - 6, cy + 2], [cx, cy + 7], [cx + rx + 6, cy + 1]])
      )}
      {/* hooded fold above, stacked bags below */}
      <Ink p={[[cx - rx + 2, cy - ry - 13], [cx + 4, cy - ry - 19], [cx + rx, cy - ry - 11]]} w={2.6} s={s + 6} c={K.fine} />
      {Array.from({ length: bags }, (_, i) => (
        <Ink key={i} p={[[cx - rx + 8 + i * 4, cy + Math.max(ry, 6) + 9 + i * 11], [cx + 2, cy + Math.max(ry, 6) + 16 + i * 12], [cx + rx - 6 - i * 4, cy + Math.max(ry, 6) + 8 + i * 11]]} w={2.4} s={s + 10 + i} c={K.fine} />
      ))}
    </g>
  );
};
const Brow: React.FC<{ side: 1 | -1; ex: Ex; s: number }> = ({ side, ex, s }) => {
  const up = (side === 1 ? ex.browUp ?? 0 : 0) * 26;
  const inner: Pt = [side === -1 ? 468 : 532, 412 + ex.brow * 22 - up];
  const mid: Pt = [side === -1 ? 418 : 582, 396 + ex.brow * 6 - up * 1.2 - (ex.shock ? 18 : 0)];
  const outer: Pt = [side === -1 ? 364 : 636, 404 - ex.brow * 8 - up * 0.6 - (ex.shock ? 14 : 0)];
  const pts: Pt[] = side === -1 ? [outer, mid, inner] : [inner, mid, outer];
  return (
    <g>
      <Ink p={pts} w={19} s={s} c={K.beard} taper={0.32} press={0.3} />
      <Ticks x={Math.min(inner[0], outer[0])} y={Math.min(inner[1], outer[1]) - 10} w={Math.abs(inner[0] - outer[0])} h={14} n={9} s={s + 20} len={12} ang={side === -1 ? -2.6 : -0.5} c={K.beard} wd={2.6} />
    </g>
  );
};
const Mouth: React.FC<{ ex: Ex; s: number }> = ({ ex, s }) => {
  if (ex.mouth === "line") return <Ink p={[[452, 654], [500, 650], [548, 656]]} w={5.5} s={s} />;
  if (ex.mouth === "smirk") return <Ink p={[[450, 658], [496, 652], [536, 646], [560, 634]]} w={5.5} s={s} />;
  const grin = ex.mouth === "grin";
  const O: Pt[] = grin ? [[426, 628], [470, 640], [530, 640], [574, 626], [566, 666], [500, 700], [434, 666]] : [[446, 638], [500, 632], [554, 638], [558, 670], [500, 676], [442, 670]];
  return (
    <g>
      <Fill p={O} c="#3a0d0a" s={s} />
      {grin && <Fill p={[[432, 632], [568, 630], [560, 646], [440, 648]]} c="#e8838a" s={s + 1} />}
      <Fill p={grin ? [[440, 646], [560, 644], [552, 664], [448, 666]] : [[450, 640], [550, 640], [552, 654], [448, 654]]} c={K.cream} s={s + 2} />
      {Array.from({ length: grin ? 8 : 7 }, (_, i) => {
        const x = (grin ? 452 : 462) + i * 14;
        return <Ink key={i} p={[[x, grin ? 647 : 641], [x + 1, grin ? 664 : 653]]} w={1.8} s={s + 10 + i} c={K.fine} taper={0.4} wob={0.1} />;
      })}
      {!grin && <Fill p={[[452, 657], [548, 657], [546, 669], [454, 669]]} c={K.cream} s={s + 3} />}
      {!grin && Array.from({ length: 7 }, (_, i) => <Ink key={`l${i}`} p={[[463 + i * 13, 658], [463 + i * 13, 668]]} w={1.8} s={s + 30 + i} c={K.fine} taper={0.4} wob={0.1} />)}
      {grin && <Fill p={[[470, 676], [500, 668], [530, 676], [500, 692]]} c="#d0525a" s={s + 4} />}
      <Ink p={O} w={4.5} s={s + 5} closed />
    </g>
  );
};
export const Babak: React.FC<{ ex: Ex; streak?: number; s?: number; t: number; armUp?: boolean; hat?: "tall" | "cap"; armL?: ArmPose; armR?: ArmPose; walk?: number; noBody?: boolean }> = ({ ex, streak = 0, t, armUp, hat = "tall", armL, armR, walk = 0, noBody }) => {
  const beardTop: Pt[] = [[694, 522], [652, 600], [562, 626], [500, 620], [438, 626], [348, 600], [306, 522]];
  const beardOut = barbs([[306, 522], [318, 610], [352, 700], [410, 790], [470, 852], [500, 872], [530, 852], [590, 790], [648, 700], [682, 610], [694, 522]], 34, 26, 77);
  const stache = barbs([[612, 640], [590, 604], [548, 592], [500, 598], [452, 592], [410, 604], [388, 640]], 16, 10, 91);
  const lift = ex.mouth === "grin" ? -6 : 0;
  return (
    <g>
      {/* the whole body: boots, trousers, the long red qaba with brocade, gold sash, arms hanging at his sides */}
      {!noBody && [[380, 1], [620, -1]].map(([x, d], i) => (
        <g key={`leg${i}`} transform={`rotate(${Math.sin(walk * Math.PI * 2 + i * Math.PI) * 6} ${x} 1440)`}>
          <Part p={[[x - 70, 1440], [x - 64, 1790], [x + 64, 1790], [x + 70, 1440]]} c={K.cobaltD} s={341 + i * 9} w={4.5} />
          <Part p={[[x - 74, 1770], [x - 80, 1880], [x + d * 120 + (d > 0 ? 0 : 0), 1890], [x + d * 110, 1846], [x + 70, 1770]]} c={K.black} s={345 + i * 9} w={4.5} />
          <Ticks x={x - 50} y={1480} w={100} h={260} n={8} s={349 + i * 9} len={14} ang={1.4} />
        </g>
      ))}
      <Part p={[[200, 880], [150, 1150], [118, 1500], [300, 1540], [500, 1520], [700, 1540], [882, 1500], [850, 1150], [800, 880], [700, 800], [580, 770], [500, 800], [420, 770], [300, 800]]} c={K.red} s={301} w={5} />
      <Fill p={[[200, 880], [150, 1150], [118, 1500], [300, 1540], [360, 1200], [330, 960], [300, 800]]} c={K.redD} s={303} />
      {[[300, 1000], [420, 900], [600, 920], [720, 1010], [520, 1020], [260, 1330], [430, 1380], [600, 1360], [760, 1320]].map(([x, y], i) => <Medallion key={i} x={x} y={y} r={20} s={320 + i * 7} />)}
      <Ink p={[[420, 772], [500, 1520]]} w={4.5} s={331} />
      <Part p={[[170, 1150], [500, 1180], [830, 1150], [836, 1210], [500, 1240], [164, 1210]]} c={K.gold} s={333} w={4} />
      <DashRow a={[200, 1196]} b={[800, 1196]} n={14} s={335} />
      {(armL || armR) && !noBody && (
        <>
          <Arm sh={[230, 870]} pose={armL ?? [-12, 8]} c={K.redD} s={371} />
          <Arm sh={[770, 870]} pose={armR ?? [12, -8]} c={K.red} s={381} />
        </>
      )}
      {!(armL || armR) && !noBody && [[1, 150], [-1, 850]].map(([d, x], i) => (i === 1 && armUp ? (
        <Part key="armUp" p={[[800, 820], [880, 880], [900, 760], [850, 560], [790, 470], [740, 520], [790, 640], [760, 860]]} c={K.red} s={391} w={4.5} />
      ) : (
        <g key={`arm${i}`}>
          <Part p={[[x + d * 70, 820], [x + d * 10, 900], [x - d * 20, 1120], [x - d * 10, 1300], [x + d * 70, 1310], [x + d * 90, 1120], [x + d * 120, 900]]} c={i ? K.red : K.redD} s={361 + i * 11} w={4.5} />
          <Part p={[[x - d * 12, 1300], [x - d * 18, 1360], [x + d * 10, 1400], [x + d * 60, 1392], [x + d * 74, 1320]]} c={i ? K.skin : K.skinD} s={365 + i * 11} w={4} />
          <Ink p={[[x + d * 8, 1352], [x + d * 40, 1360]]} w={2.2} s={369 + i * 11} c={K.fine} />
        </g>
      )))}
      {/* ears, face */}
      <Part p={EAR_L} c={K.skin} s={11} />
      <Part p={mx(EAR_L)} c={K.skin} s={13} />
      <Ink p={[[290, 440], [272, 462], [284, 492]]} w={2.6} s={15} c={K.fine} />
      <Ink p={[[710, 440], [728, 462], [716, 492]]} w={2.6} s={16} c={K.fine} />
      <Fill p={FACE} c={K.skin} s={21} />
      {/* one hard-edged shadow tone, one raised-bone highlight */}
      <Fill p={[[330, 300], [300, 360], [290, 430], [298, 505], [316, 575], [350, 642], [380, 560], [372, 470], [400, 360], [430, 300]]} c={K.skinD} s={23} />
      <Fill p={[[612, 470], [664, 456], [684, 500], [640, 520]]} c={K.skinL} s={25} />
      <Fill p={[[495, 410], [512, 470], [530, 520], [512, 520], [496, 470]]} c={K.skinL} s={27} op={0.8} />
      <Dots x={360} y={470} w={300} h={90} n={26} s={41} r={1.6} />
      <Ink p={FACE} w={5} s={22} closed />
      {/* folds and wrinkles that follow the skull */}
      <Ink p={[[456, 560], [430, 600], [414, 640]]} w={3.2} s={51} c={K.fine} />
      <Ink p={[[544, 560], [570, 600], [586, 640]]} w={3.2} s={53} c={K.fine} />
      {[[350, 442], [650, 442]].map(([x, y], i) => [0, 1, 2].map((k) => <Ink key={`${i}${k}`} p={[[x + (i ? 6 : -6), y + k * 10], [x + (i ? 22 : -22), y + k * 12 - 4]]} w={2} s={60 + i * 5 + k} c={K.fine} taper={0.45} />))}
      <Ink p={[[402, 352], [500, 344], [598, 352]]} w={2.4} s={57} c={K.fine} />
      {/* nose */}
      <Part p={NOSE} c={K.skin} s={31} w={4} />
      <Fill p={[[503, 468], [538, 532], [552, 566], [532, 552], [512, 500]]} c={K.skinD} s={33} />
      <Ink p={[[460, 566], [474, 572], [486, 566]]} w={3} s={35} />
      <Ink p={[[514, 566], [526, 572], [540, 566]]} w={3} s={36} />
      {/* blood smeared across the cheek and the nose */}
      {streak > 0 && [0, 1, 2, 3].map((i) => {
        const u = cl((streak - i * 0.08) / 0.72);
        if (u <= 0) return null;
        const a: Pt = [712, 468 + i * 30], b: Pt = [466, 512 + i * 32];
        const e: Pt = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], m: Pt = [lerp(a[0], e[0], 0.5), lerp(a[1], e[1], 0.5) + 6];
        return (
          <g key={i}>
            <Ink p={[a, m, e]} w={24 - i * 3} s={200 + i} c={K.red} taper={0.18} press={0.6} wob={2} />
            <Ink p={[[a[0], a[1] + 9], [m[0], m[1] + 9], [e[0], e[1] + 6]]} w={5} s={210 + i} c={K.redD} taper={0.3} />
            {u > 0.9 && <Ink p={[[lerp(a[0], b[0], 0.3 + i * 0.1), lerp(a[1], b[1], 0.3 + i * 0.1) + 8], [lerp(a[0], b[0], 0.3 + i * 0.1) + 2, lerp(a[1], b[1], 0.3 + i * 0.1) + 8 + 30 * ramp(t, 0, 99, LIN) * 0 + 26]]} w={6} s={220 + i} c={K.red} taper={0.6} />}
          </g>
        );
      })}
      {/* eyes and brows */}
      <Eye cx={418} cy={456} ex={ex} s={101} />
      <Eye cx={582} cy={456} ex={ex} s={121} />
      <Brow side={-1} ex={ex} s={141} />
      <Brow side={1} ex={ex} s={161} />
      {/* beard: a solid dark shape with barbed edges, fur ticks running down */}
      <Fill p={[...beardOut, ...beardTop]} c={K.beard} s={401} jit={2} />
      <Ticks x={360} y={640} w={280} h={200} n={40} s={411} len={22} ang={1.5} c="#5a3322" wd={2.6} />
      <Mouth ex={ex} s={451} />
      <g transform={`translate(0 ${lift})`}>
        <Fill p={stache} c={K.beard} s={431} jit={1.5} />
        <Ticks x={410} y={598} w={180} h={30} n={14} s={441} len={14} ang={1.9} c="#5a3322" wd={2.2} />
      </g>
      {hat === "tall" ? (
        <>
          {/* the tall felt hat of Samarra */}
          <Part p={HAT} c={K.cream} s={501} w={5} />
          <Fill p={[[316, 322], [360, 248], [418, 120], [466, -4], [494, -150], [480, 0], [440, 140], [410, 300]]} c={K.creamD} s={503} />
          {[0, 1, 2, 3, 4].map((i) => <DashRow key={i} a={[440 + i * 6, 250 - i * 80]} b={[560 - i * 6, 250 - i * 80]} n={5} s={520 + i * 9} />)}
          <Part p={BAND} c={K.gold} s={511} w={4} />
          {[380, 450, 500, 550, 620].map((x, i) => <circle key={i} cx={x} cy={308 - (x === 500 ? 6 : 0)} r={5} fill={K.goldD} />)}
        </>
      ) : (
        <>
          {/* free Babak: a red felt cap wrapped with a cream band */}
          <Part p={[[306, 336], [314, 250], [372, 196], [500, 176], [628, 196], [686, 250], [694, 336], [500, 314]]} c={K.red} s={541} w={5} />
          <Fill p={[[306, 336], [314, 250], [372, 196], [430, 186], [390, 260], [380, 330]]} c={K.redD} s={543} />
          <Part p={[[300, 352], [306, 306], [500, 288], [694, 306], [700, 352], [500, 334]]} c={K.cream} s={545} w={4} />
          <DashRow a={[320, 330]} b={[680, 328]} n={12} s={547} />
        </>
      )}
    </g>
  );
};

/* ---------- Babak's hand (back of the left hand, fingers up), local 400×560 ---------- */
const capsule = (a: Pt, b: Pt, w: number): Pt[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, ux = dx / l, uy = dy / l;
  const out: Pt[] = [[a[0] + nx * w * 0.5, a[1] + ny * w * 0.5]];
  for (let i = 0; i <= 6; i++) { const ang = Math.PI * (i / 6); const c = Math.cos(ang), s = Math.sin(ang); out.push([b[0] + nx * w * 0.5 * c + ux * w * 0.5 * s, b[1] + ny * w * 0.5 * c + uy * w * 0.5 * s]); }
  out.push([a[0] - nx * w * 0.5, a[1] - ny * w * 0.5]);
  return out;
};
const FINGERS: [Pt, Pt, number][] = [[[132, 262], [104, 96], 58], [[190, 250], [192, 60], 60], [[248, 254], [272, 82], 58], [[296, 288], [340, 152], 50]];
export const Hand: React.FC<{ blood: number; t: number; shade?: boolean }> = ({ blood, t, shade }) => {
  const base = shade ? K.skinD : K.skin;
  return (
    <g>
      <Part p={[[150, 560], [130, 470], [100, 380], [100, 290], [140, 240], [300, 250], [338, 300], [320, 400], [290, 480], [280, 560]]} c={K.red} s={601} />
      <Part p={[[104, 420], [96, 330], [118, 258], [306, 262], [334, 320], [312, 420], [276, 470], [150, 474]]} c={base} s={611} />
      <Part p={capsule([120, 380], [34, 268], 56)} c={base} s={621} />
      {FINGERS.map(([a, b, w], i) => (
        <g key={i}>
          <Part p={capsule(a, b, w)} c={base} s={631 + i * 10} w={4} />
          {[0.38, 0.68].map((f, k) => {
            const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
            return <Ink key={k} p={[[x - w * 0.22, y + 3], [x, y - 3], [x + w * 0.22, y + 3]]} w={2.2} s={660 + i * 4 + k} c={K.fine} />;
          })}
          {/* short dark nail ending at the fingertip */}
          <Fill p={capsule([a[0] + (b[0] - a[0]) * 0.8, a[1] + (b[1] - a[1]) * 0.8], [a[0] + (b[0] - a[0]) * 0.97, a[1] + (b[1] - a[1]) * 0.97], w * 0.48)} c="#7a3a2c" s={680 + i} />
          {/* the blood climbs down from the tips */}
          {blood > 0.01 && <Fill p={capsule([lerp(b[0], a[0], 0.15 + 0.5 * blood), lerp(b[1], a[1], 0.15 + 0.5 * blood)], b, w * 1.02)} c={K.red} s={690 + i} op={0.92} />}
          {blood > 0.4 && <Ink p={[[lerp(b[0], a[0], 0.6 * blood), lerp(b[1], a[1], 0.6 * blood) + 4], [lerp(b[0], a[0], 0.6 * blood) + 3, lerp(b[1], a[1], 0.6 * blood) + 18 + 30 * cl((t * 3 + i) % 1)]]} w={7} s={700 + i} c={K.redD} taper={0.5} />}
        </g>
      ))}
      <Ink p={[[150, 300], [180, 340], [230, 344], [280, 320]]} w={2.4} s={711} c={K.fine} />
      <Dots x={140} y={300} w={160} h={120} n={14} s={721} r={1.4} />
    </g>
  );
};

/* ======================================================================================= */
/* THE CALIPH (Baghdad, sleepless) — local box 1000×1000                                    */
/* ======================================================================================= */
export const Caliph: React.FC<{ open: number; bags: number; beard: number; grey: number; shock: number; t: number; noHands?: boolean; mouth?: "o" | "smirk" | "shout" }> = ({ open, bags, beard, grey, shock, t, noHands, mouth = "o" }) => {
  const breathe = Math.sin(t * 2.2) * 4;
  const beardC = `rgb(${lerp(34, 205, grey)},${lerp(18, 198, grey)},${lerp(12, 205, grey)})`;
  const chinY = 560;
  return (
    <g>
      {/* body: black robe with gold trim, sitting up in bed */}
      <Part p={[[150, 1000], [190, 760], [300, 640], [420, 610], [580, 610], [700, 640], [810, 760], [850, 1000]]} c={K.black} s={801} w={5} />
      <Ink p={[[420, 612], [470, 760], [500, 1000]]} w={9} s={803} c={K.gold} />
      <Ink p={[[580, 612], [530, 760], [500, 1000]]} w={9} s={805} c={K.gold} />
      {/* the big lumpy head */}
      <Part p={[[330, 330], [318, 420], [330, 500], [370, 566], [430, 604], [500, 616], [570, 604], [630, 566], [670, 500], [682, 420], [670, 330], [600, 290], [500, 280], [400, 290]]} c={K.skin} s={811} w={5} />
      <Fill p={[[330, 330], [318, 420], [330, 500], [370, 566], [400, 520], [380, 420], [420, 320]]} c={K.skinD} s={813} />
      {/* jowls and the double chin */}
      <Ink p={[[372, 500], [392, 560], [440, 596]]} w={3} s={821} c={K.fine} />
      <Ink p={[[628, 500], [608, 560], [560, 596]]} w={3} s={823} c={K.fine} />
      <Part p={[[392, 600], [440, 640], [500, 654], [560, 640], [608, 600], [560, 618], [500, 626], [440, 618]]} c={K.skin} s={825} w={3.5} />
      {/* beard grows and greys with the years */}
      {beard > 0.02 && <Fill p={barbs([[400, chinY + 40], [440, chinY + 70 + 140 * beard], [500, chinY + 90 + 190 * beard], [560, chinY + 70 + 140 * beard], [600, chinY + 40]], 22, 18, 831).concat([[560, 618], [500, 628], [440, 618]] as Pt[])} c={beardC} s={833} jit={2} />}
      {/* eyes: small and crowded, they never close */}
      {[440, 560].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={420} rx={26 + 10 * shock} ry={Math.max(2, (16 + 14 * shock) * open)} fill={K.lilac} />
          {open > 0.15 && <circle cx={x + Math.sin(t * 9 + i) * 1.5} cy={420} r={3 + 2 * (1 - shock)} fill={K.ink} />}
          <Ink p={[[x - 32, 418], [x, 420 - (18 + 12 * shock) * open - 4], [x + 32, 416]]} w={6} s={841 + i} />
          {Array.from({ length: Math.round(bags) }, (_, k) => <Ink key={k} p={[[x - 24 + k * 3, 444 + k * 12], [x, 452 + k * 13], [x + 24 - k * 3, 444 + k * 12]]} w={2.4} s={845 + i * 10 + k} c={K.fine} />)}
        </g>
      ))}
      <Ink p={[[400, 378 - 10 * shock], [440, 368 - 14 * shock], [470, 380]]} w={9} s={861} c={beardC} />
      <Ink p={[[530, 380], [560, 368 - 14 * shock], [600, 378 - 10 * shock]]} w={9} s={863} c={beardC} />
      <Part p={[[488, 430], [512, 430], [528, 470], [500, 486], [472, 470]]} c={K.skin} s={871} w={3.5} />
      {mouth === "o" && <Fill p={[[486, 510], [514, 510], [520, 520 + 14 * shock], [480, 520 + 14 * shock]]} c="#3a0d0a" s={873} />}
      {mouth === "smirk" && <Ink p={[[474, 516], [500, 520], [532, 506]]} w={5} s={874} />}
      {mouth === "shout" && <Part p={[[470, 506], [530, 506], [540, 540], [500, 566], [460, 540]]} c="#3a0d0a" s={876} w={4} />}
      <Ink p={[[480, 508], [500, 504], [520, 508]]} w={3.5} s={875} />
      {/* the black Abbasid turban */}
      <Part p={[[290, 340], [300, 230], [360, 150], [440, 110], [520, 104], [600, 120], [670, 170], [712, 250], [712, 340], [610, 310], [500, 300], [390, 310]]} c={K.black} s={881} w={5} />
      {[0, 1, 2, 3].map((i) => <Ink key={i} p={[[310 + i * 10, 300 - i * 40], [500, 260 - i * 44 + (i === 3 ? 10 : 0)], [700 - i * 10, 300 - i * 40]]} w={3} s={891 + i} c="#4a3a40" />)}
      <Medallion x={500} y={236} r={22} s={899} />
      {/* hands clutching the blanket */}
      {!noHands && [[330, 820], [670, 820]].map(([x, y], i) => <Part key={i} p={[[x - 40, y], [x - 30, y - 40], [x + 30, y - 44], [x + 44, y - 6], [x + 10, y + 16]]} c={i ? K.skinD : K.skin} s={901 + i * 5} w={4} />)}
      <g transform={`translate(0 ${breathe * 0.3})`} />
    </g>
  );
};

/* ======================================================================================= */
/* SETS                                                                                     */
/* ======================================================================================= */
// Samarra court by day: pale sky, sunlit arches with blue-violet shadow, a crowd that breathes; defocused behind close-ups
export const Court: React.FC<{ t: number; blur: number; react: number; caliph?: number; cx?: number }> = ({ t, blur, react, caliph = 0, cx = 0 }) => (
  <g style={{ filter: blur > 0.2 ? `blur(${blur}px)` : undefined }} transform={`translate(${cx} 0)`}>
    <rect x={-300} y={-200} width={SW + 600} height={SH + 400} fill={K.sky} />
    {[-260, 120, 500, 880, 1260].map((x, i) => (
      <g key={i}>
        <Part p={[[x, 1500], [x, 520], [x + 40, 420], [x + 160, 360], [x + 280, 420], [x + 320, 520], [x + 320, 1500]]} c={K.cream} s={1001 + i * 11} w={5} />
        <Fill p={[[x + 50, 1500], [x + 50, 560], [x + 90, 480], [x + 160, 450], [x + 230, 480], [x + 270, 560], [x + 270, 1500]]} c={K.violet} s={1003 + i * 11} />
        <Fill p={[[x + 50, 1500], [x + 50, 560], [x + 90, 480], [x + 160, 450], [x + 270, 900], [x + 270, 1500]]} c={K.salmon} s={1005 + i * 11} op={0.55} />
        <Ticks x={x} y={560} w={320} h={900} n={10} s={1007 + i * 11} len={16} ang={0} />
      </g>
    ))}
    <Fill p={[[-300, 1420], [SW + 300, 1420], [SW + 300, SH + 300], [-300, SH + 300]]} c={K.salmon} s={1101} />
    {caliph > 0 && (
      <g transform={`translate(540 1060) scale(0.36) rotate(${-8 * react}) translate(-500 -600)`}>
        <Part p={[[220, 1000], [240, 500], [500, 380], [760, 500], [780, 1000]]} c={K.gold} s={1111} />
        <Caliph open={0.6 + 0.6 * react} bags={1} beard={0.3} grey={0.2} shock={react} t={t} />
      </g>
    )}
    {Array.from({ length: 16 }, (_, i) => {
      const x = -120 + i * 85 + (i % 2) * 30, y = 1300 + (i % 3) * 40, bob = Math.sin(t * 2 + i) * 4 - react * (10 + 6 * (i % 3));
      const col = [K.cream, K.cobalt, K.red, K.black][i % 4];
      return (
        <g key={i} transform={`translate(${x} ${y + bob}) rotate(${react * (i % 2 ? -6 : 6)})`}>
          <Part p={[[-40, 200], [-34, 70], [0, 50], [34, 70], [40, 200]]} c={[K.cobaltD, K.redD, K.goldD, K.violet][i % 4]} s={1201 + i * 7} w={3} />
          <Part p={[[-26, 40], [-28, 0], [0, -14], [28, 0], [26, 40], [0, 56]]} c={K.skin} s={1203 + i * 7} w={3} />
          <Part p={[[-34, 0], [-30, -36], [0, -50], [30, -36], [34, 0], [0, -8]]} c={col} s={1205 + i * 7} w={3} />
          <circle cx={-9} cy={16} r={2.6 + react * 2} fill={K.ink} /><circle cx={9} cy={16} r={2.6 + react * 2} fill={K.ink} />
        </g>
      );
    })}
  </g>
);

// Baghdad bedroom at night: cobalt shadow, salmon candle light, pale moon with a halo, candle stubs piling up
export const Bedroom: React.FC<{ t: number; years: number; px: number }> = ({ t, years, px }) => {
  const moonU = (years * 3) % 1;
  const fl = 0.9 + 0.1 * Math.sin(t * 17) * Math.sin(t * 6.1 + 1);
  const stubs = Math.floor(years * 11);
  return (
    <g>
      <rect x={-200} y={-200} width={SW + 400} height={SH + 400} fill={K.cobaltN} />
      {/* window with the moon racing across the years */}
      <g transform={`translate(${px * 0.3} 0)`}>
        <Part p={[[90, 980], [90, 420], [140, 300], [260, 240], [380, 300], [430, 420], [430, 980]]} c="#0e1640" s={1301} w={6} />
        <clipPath id="win"><path d="M100 975 L100 425 L145 305 L260 250 L375 305 L420 425 L420 975 Z" /></clipPath>
        <g clipPath="url(#win)">
          <circle cx={lerp(60, 460, moonU)} cy={lerp(520, 380, Math.sin(moonU * Math.PI))} r={120} fill={K.cream} opacity={0.18} />
          <circle cx={lerp(60, 460, moonU)} cy={lerp(520, 380, Math.sin(moonU * Math.PI))} r={52} fill={K.cream} />
          <Dots x={110} y={300} w={300} h={600} n={18} s={1311} r={2} c={K.cream} />
        </g>
        <Ink p={[[260, 250], [260, 975]]} w={6} s={1321} />
        <Ink p={[[100, 610], [420, 610]]} w={6} s={1323} />
      </g>
      {/* candle light shaft: two flat tones, a hard diagonal edge */}
      <Fill p={[[SW + 200, 820], [SW + 200, 1500], [300, 1920], [-200, 1920], [-200, 1700]]} c={K.pink} s={1331} op={0.3 * fl} />
      <Fill p={[[-200, 1500], [SW + 200, 1500], [SW + 200, SH + 200], [-200, SH + 200]]} c="#2a2a6a" s={1333} />
      {/* headboard */}
      <Part p={[[190, 1500], [190, 760], [300, 620], [540, 560], [780, 620], [890, 760], [890, 1500]]} c={K.goldD} s={1341} w={6} />
      <Fill p={[[230, 1500], [230, 790], [320, 670], [540, 616], [760, 670], [850, 790], [850, 1500]]} c="#5e3a18" s={1343} />
      {[[540, 700], [360, 820], [720, 820]].map(([x, y], i) => <Medallion key={i} x={x} y={y} r={30} s={1351 + i * 5} />)}
      {/* side table, the candle and the stubs of all the nights */}
      <Part p={[[860, 1300], [1060, 1300], [1060, 1330], [860, 1330]]} c="#6b4320" s={1361} />
      {Array.from({ length: stubs }, (_, i) => {
        const x = 880 + (i % 6) * 30, y = 1300 - Math.floor(i / 6) * 22, h = 14 + rnd(i + 5) * 10;
        return <Part key={i} p={[[x - 9, y], [x - 9, y - h], [x - 3, y - h - 6], [x + 9, y - h], [x + 9, y]]} c={K.cream} s={1371 + i * 3} w={2.5} />;
      })}
      <Part p={[[980, 1300], [980, 1150], [1010, 1150], [1010, 1300]]} c={K.cream} s={1401} w={3} />
      <circle cx={995} cy={1110} r={120 * fl} fill={K.pink} opacity={0.25} />
      <Fill p={[[995, 1150], [985, 1128], [995, 1090 - 8 * fl], [1005, 1128]]} c="#ffd27a" s={1403} />
      <path d="M995 1094 l4 -14 l4 14 l14 4 l-14 4 l-4 14 l-4 -14 l-14 -4 z" fill="#fff6d8" opacity={0.6 + 0.4 * fl} />
    </g>
  );
};
// the blanket in front of the caliph
export const Blanket: React.FC = () => (
  <g>
    <Part p={[[60, 1700], [120, 1420], [300, 1360], [540, 1380], [780, 1360], [960, 1420], [1020, 1700], [1020, 2000], [60, 2000]]} c={K.cobalt} s={1501} w={6} />
    <Fill p={[[60, 1700], [120, 1420], [300, 1360], [420, 1374], [260, 1600], [200, 2000], [60, 2000]]} c={K.cobaltD} s={1503} />
    {Array.from({ length: 9 }, (_, i) => <Medallion key={i} x={200 + (i % 3) * 300 + (Math.floor(i / 3) % 2) * 150} y={1500 + Math.floor(i / 3) * 150} r={26} s={1511 + i * 4} c={K.cream} />)}
  </g>
);

// a blade crossing the foreground with one glint
export const Blade: React.FC<{ u: number }> = ({ u }) => {
  if (u <= 0 || u >= 1) return null;
  const x = lerp(1500, -500, u), y = lerp(300, 1300, u);
  return (
    <g transform={`translate(${x} ${y}) rotate(-28)`} style={{ filter: "blur(3px)" }}>
      <Part p={[[-700, -26], [500, -18], [600, 0], [500, 18], [-700, 26]]} c="#d8dde6" s={1601} w={5} />
      <Fill p={[[-700, -4], [500, -2], [560, 0], [500, 2], [-700, 4]]} c="#8f98a8" s={1603} />
      <path d="M520 -10 l8 -40 l8 40 l40 8 l-40 8 l-8 40 l-8 -40 l-40 -8 z" fill="#fff" />
    </g>
  );
};

/* ======================================================================================= */
/* SHOTS                                                                                    */
/* ======================================================================================= */
// the smear's 1080×1920 frame mapped onto Babak's cheek and nose (head-local space)
export const SMEAR_LOCAL = "translate(240 120) scale(0.5)";
export const place = (x: number, y: number, s: number, rot = 0) => `translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-500 -480)`;
export const blink = (t: number, at: number[]) => (at.some((a) => t > a && t < a + 0.12) ? 0.05 : 1);

const Shot1: React.FC<{ t: number }> = ({ t }) => {
  // the blade, then the clenched jaw: he doesn't scream
  const hit = T_BORIDAN + 0.1;
  const ex: Ex = t < hit ? { brow: 0.3, open: 1, look: [0, 0], mouth: "line" }
    : t < T_NAZAD - 0.1 ? { brow: 1, open: 0.3, look: [0, 0], mouth: "clench" }
    : { brow: 1.2, open: 0.85, look: [0, 0.2], mouth: "clench" };
  const jolt = spring(t, hit, 14);
  const cam = lerp(1.0, 1.08, ramp(t, 0, B1, LIN));
  return (
    <g transform={`translate(540 960) scale(${cam}) translate(-540 -960)`}>
      <Court t={t} blur={6} react={ramp(t, hit, hit + 0.25) * (1 - ramp(t, hit + 0.8, hit + 1.4))} cx={-20 * ramp(t, 0, B1, LIN)} />
      <g transform={place(540, 880 + jolt, 1.2 + jolt * 0.002, 0)}><Babak ex={ex} t={t} /></g>
      <Blade u={ramp(t, T_BORIDAN - 0.12, T_BORIDAN + 0.12, LIN)} />
    </g>
  );
};
const Shot2: React.FC<{ t: number }> = ({ t }) => {
  // insert: his left hand comes up; the blood takes the fingertips
  const up = ramp(t, B1, B1 + 0.32, OUT) + spring(t, B1 + 0.32, 0.03);
  const blood = ramp(t, T_KHOON, T_KHOON + 0.7, SOFT);
  const rot = lerp(-6, 4, ramp(t, B1, B2, LIN));
  return (
    <g>
      <g transform={`translate(-100 -80) scale(1.25)`}><Court t={t} blur={12} react={0} /></g>
      <g transform={`translate(${520} ${lerp(2000, 1300, up)}) rotate(${rot}) scale(2.1) translate(-200 -300)`}><Hand blood={blood} t={t} /></g>
    </g>
  );
};
export const Shot3: React.FC<{ t: number }> = ({ t }) => {
  // the smear: the hand drags across his face; the caliph recoils behind him
  const drag = ramp(t, T_MALID - 0.02, T_SURAT + 0.25, IO);
  const after = t > T_SURAT + 0.3;
  const ex: Ex = drag > 0.02 && drag < 0.98 ? { brow: 1, open: 0.05, look: [0, 0], mouth: "clench" }
    : after ? { brow: -0.2, open: 0.8, look: [-0.2, 0], mouth: "smirk", browUp: 0.6 } : { brow: 0.9, open: 0.9, look: [0.3, 0], mouth: "line" };
  const chin = after ? spring(t, T_SURAT + 0.3, -1) * 4 - 4 * ramp(t, T_SURAT + 0.3, T_SURAT + 0.6) : 0;
  // wide on his whole figure in the court, then a punch-in onto the face as the hand comes up
  const push = ramp(t, B2, T_MALID + 0.25, IO);
  const rise = ramp(t, B2, T_MALID, OUT);
  const hx = drag > 0 ? lerp(710, 395, drag) : lerp(860, 710, rise), hy = drag > 0 ? lerp(354, 638, drag) : lerp(1250, 354, rise);
  const react = ramp(t, T_SURAT + 0.05, T_SURAT + 0.35);
  const handOn = t > B2 && t < T_SURAT + 0.3;
  return (
    <g>
      <Court t={t} blur={lerp(1.5, 4, push)} react={react} caliph={1} cx={30} />
      <g transform={place(520, lerp(670, 960, push), lerp(0.58, 0.95, push), chin)}>
        <Babak ex={ex} t={t} armUp={handOn} />
        {/* the wet blood smear the user liked (v70 first cut), on his cheek, following the hand */}
        <g transform={SMEAR_LOCAL}><BloodSmear t={t} t0={T_MALID - 0.02} dur={T_SURAT + 0.2 - T_MALID} id="h3" /></g>
        {handOn && <g transform={`translate(${hx} ${hy}) rotate(${-70 + 10 * drag}) scale(1.1) translate(-200 -300)`} opacity={1 - ramp(t, T_SURAT + 0.15, T_SURAT + 0.3)}><Hand blood={1} t={t} shade /></g>}
      </g>
    </g>
  );
};
const Shot4: React.FC<{ t: number }> = ({ t }) => {
  // Baghdad: the caliph who hasn't slept for twenty years
  const years = ramp(t, T_20 - 0.05, T_KHAB - 0.1, SOFT);
  const push = ramp(t, T_20 - 0.05, T_20 + 0.7, IO);
  const droop = ramp(t, T_KHAB, T_BI + 0.05, LIN) * (1 - ramp(t, T_BI + 0.12, T_BI + 0.2, LIN));
  const snap = spring(t, T_BI + 0.15, 0.25);
  const open = Math.max(0.1, 1 - 0.75 * droop) + snap;
  const shock = t > T_BI + 0.12 ? 1 : 0.55;
  const z = lerp(1, 1.32, push) * lerp(1, 1.04, ramp(t, B3, B4, LIN));
  return (
    <g transform={`translate(540 ${lerp(960, 900, push)}) scale(${z}) translate(-540 -960)`}>
      <Bedroom t={t} years={years} px={-30 * push} />
      <g transform={`translate(540 1180) scale(0.78) translate(-500 -560)`}><Caliph open={open} bags={1 + 3 * years} beard={0.25 + 0.75 * years} grey={years} shock={shock} t={t} /></g>
      <g transform={`translate(0 ${20 * push})`}><Blanket /></g>
      {/* a curtain edge in the foreground (parallax) */}
      <g transform={`translate(${-60 - 60 * push} 0)`}>
        <Part p={[[-40, -40], [150, -40], [120, 600], [160, 1200], [110, 1960], [-40, 1960]]} c={K.red} s={1701} w={5} />
        {[30, 70, 110].map((x, i) => <Ink key={i} p={[[x, -20], [x - 10, 700], [x + 6, 1400], [x - 8, 1940]]} w={3} s={1711 + i} c={K.redD} />)}
      </g>
    </g>
  );
};
const Shot5: React.FC<{ t: number }> = ({ t }) => {
  // back to Babak, bloodied: the smirk, the head cock, then the grin to camera
  const cock = ramp(t, T_KARD2 - 0.1, T_KARD2 + 0.2, OUT) * 7 + spring(t, T_KARD2 + 0.2, 1.2);
  const toCam = t > T_AKHAR - 0.05;
  const ex: Ex = !toCam ? { brow: -0.3, open: blink(t, [T_KARD2 + 0.35]) * 0.8, look: [-0.5, 0], mouth: "smirk", browUp: ramp(t, T_KARD2, T_KARD2 + 0.2) }
    : { brow: 0.2, open: blink(t, [T_MIFAHMI + 0.3]) * 0.75, look: [0, 0.1], mouth: "grin", browUp: 0.4 };
  const push = ramp(t, T_AKHAR - 0.1, HOOK_END, SOFT);
  return (
    <g transform={`translate(540 900) scale(${lerp(1, 1.14, push)}) translate(-540 -900)`}>
      <Court t={t} blur={7} react={0} cx={-30 + 20 * push} />
      <g transform={place(540, 900 + spring(t, T_AKHAR - 0.05, 6), 1.15, -cock)}>
        <Babak ex={ex} t={t} />
        {/* the same smear, now dry on his face (mapped into the head's own space so it moves with him) */}
        <g transform={SMEAR_LOCAL}><BloodSmear t={t + 30} t0={0} id="h5" /></g>
      </g>
    </g>
  );
};
const SHOT_C = [Shot1, Shot2, Shot3, Shot4, Shot5];

/* ---------- captions: bold rounded yellow, 1–3 words, dim for three frames then full ---------- */
type Cap = { w: string; s: number; e: number };
const CAPS: Cap[] = (() => {
  const out: Cap[] = [];
  LINES.slice(0, 3).forEach((ln) => {
    const ws = ln.words;
    for (let i = 0; i < ws.length;) {
      let j = i + 1;
      while (j < ws.length && j - i < 3 && !/[.،؛؟:!…»]$/.test(ws[j - 1].w) && (ws[i].w + ws[j].w).length < 14) j++;
      if (ws.length - j === 1 && ws[j].w.length <= 3) j++;
      out.push({ w: ws.slice(i, j).map((q) => q.w.replace(/[«»:…!؛]/g, "").replace(/[،.]$/, "")).join(" "), s: ws[i].s, e: ws[j - 1].e });
      i = j;
    }
  });
  return out;
})();
const Caption: React.FC<{ t: number }> = ({ t }) => {
  const i = CAPS.findIndex((c, k) => t >= c.s - 0.05 && t < (CAPS[k + 1] ? Math.min(CAPS[k + 1].s - 0.05, c.e + 0.45) : c.e + 0.4));
  if (i < 0) return null;
  const c = CAPS[i];
  const dim = t < c.s - 0.05 + 3 / FPS;
  const o = "#1a0b05";
  return (
    <div dir="rtl" style={{ position: "absolute", left: 40, right: 40, top: 1500, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 92, lineHeight: 1.25, color: "#ffe21a", opacity: dim ? 0.45 : 1,
      textShadow: `0 0 2px ${o}, 3px 3px 0 ${o}, -3px 3px 0 ${o}, 3px -3px 0 ${o}, -3px -3px 0 ${o}, 0 4px 0 ${o}, 0 -4px 0 ${o}, 4px 0 0 ${o}, -4px 0 0 ${o}, 0 8px 18px rgba(0,0,0,.55)` }}>{c.w}</div>
  );
};

/* ---------- compositor: zoom-whips between shots, the cel finish, captions on top ---------- */
export const ToonHook: React.FC<{ t: number }> = ({ t }) => {
  const k = SHOTS.findIndex((b, i) => t >= b && t < SHOTS[i + 1]);
  const idx = k < 0 ? SHOT_C.length - 1 : k;
  const W = 5 / FPS / 2;
  const next = SHOTS[idx + 1], prev = SHOTS[idx];
  const outU = idx < SHOT_C.length - 1 ? ramp(t, next - W, next, LIN) : ramp(t, HOOK_END - 0.25, HOOK_END, LIN);
  const inU = idx > 0 ? 1 - ramp(t, prev, prev + W, LIN) : 0;
  const whip = Math.max(outU, inU);
  const dir = outU > inU ? -1 : 1;
  const Shot = SHOT_C[idx];
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ position: "absolute", inset: 0 }}>
        <FinishDefs seed={Math.floor(t * FPS) % 9} />
        <g filter="url(#cel)">
          <g style={{ filter: whip > 0.02 ? `blur(${(whip * 22).toFixed(1)}px)` : undefined }} transform={`translate(540 960) scale(${1 + whip * 0.18}) translate(${-540 + dir * whip * 140} -960)`}>
            <Shot t={t} />
          </g>
        </g>
        <FinishTop t={t} w={SW} h={SH} />
      </svg>
      <Caption t={t} />
    </AbsoluteFill>
  );
};
export const V70HOOK: React.FC<{ silent?: boolean }> = () => {
  const f = useCurrentFrame();
  return <ToonHook t={f / FPS} />;
};
void norm; void IO;
