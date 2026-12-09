import React from "react";
import { K, Ink, Fill, Part, Ticks, Dots, DashRow, barbs, rnd } from "./ink70";
import type { Pt } from "./ink70";
import { Eye, Brow, Mouth, Arm, Hand } from "./cast";
import type { Ex, ArmPose } from "./cast";

// v73 «امیرکبیر و واکسن آبله»: the new cast in the v71 hand-inked cel look.
// AMIR KABIR after his best-known portrait: long lean face, tall straight-sided black karakul hat, close-trimmed full
// black beard joined to a thick moustache, heavy black brows, long straight nose with a slight hook, heavy-lidded dark
// eyes; a long dark-brown robe with a narrow fur edge over a termeh (paisley) inner coat, termeh shawl as a belt.
// Local box like v71: face centre ≈ (500, 470), feet at 1890.

const mir = (p: Pt[]): Pt[] => p.map(([x, y]) => [1000 - x, y] as Pt);
/* straight-edged parts (desk, paper): extra points keep the Catmull–Rom outline from rounding into a pillow */
const dense = (p: Pt[], step = 50): Pt[] => {
  const out: Pt[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = l > 90 ? Math.ceil(l / step) : 1;
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  });
  return out;
};
const SPart: React.FC<React.ComponentProps<typeof Part>> = (q) => <Part {...q} p={dense(q.p)} />;
const HAT_K = "translate(0 336) scale(1 0.76) translate(0 -336)"; // the hat, a quarter lower than first drawn (closer to his portrait)
export const ROBE = "#4a3226", ROBE_D = "#2f1f18", FUR = "#2a1a14", TERMEH = "#b8742e", TERMEH_D = "#7c3f1c", HAT = "#191214", BEARD = "#1a1110";

/* a paisley (boteh) for termeh cloth */
const Boteh: React.FC<{ x: number; y: number; r: number; s: number; c?: string; rot?: number }> = ({ x, y, r, s, c = "#e8c070", rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 20})`}>
    <Fill p={[[0, 18], [-12, 10], [-14, -4], [-6, -16], [6, -22], [14, -30], [12, -14], [14, 0], [10, 12]]} c={c} s={s} jit={0.4} />
    <circle cx={0} cy={2} r={4} fill={TERMEH_D} />
  </g>
);
export const TermehPatch: React.FC<{ x: number; y: number; w: number; h: number; s: number; n?: number }> = ({ x, y, w, h, s, n = 10 }) => (
  <>{Array.from({ length: n }, (_, i) => <Boteh key={i} x={x + ((i % 4) + 0.5 + (Math.floor(i / 4) % 2) * 0.5) * (w / 4.5)} y={y + (Math.floor(i / 4) + 0.5) * (h / Math.ceil(n / 4))} r={16} s={s + i} rot={(rnd(s + i) - 0.5) * 30} />)}</>
);

/* =============================== AMIR KABIR =============================== */
const A_FACE: Pt[] = [[392, 300], [372, 380], [366, 460], [374, 540], [392, 610], [420, 670], [456, 716], [500, 734], [544, 716], [580, 670], [608, 610], [626, 540], [634, 460], [628, 380], [608, 300], [556, 282], [500, 278], [444, 282]];
const A_EAR: Pt[] = [[372, 440], [342, 428], [330, 480], [338, 536], [362, 556], [376, 540]];
const A_NOSE: Pt[] = [[490, 404], [488, 450], [482, 500], [470, 548], [460, 572], [474, 594], [500, 602], [526, 594], [540, 572], [528, 548], [516, 500], [510, 450], [508, 404]];
const A_HAT: Pt[] = [[370, 336], [368, 220], [374, 90], [384, -40], [398, -92], [500, -104], [602, -92], [616, -40], [626, 90], [632, 220], [630, 336], [560, 318], [500, 314], [440, 318]];
/* the beard: outer edge round the jaw, inner edge along the cheeks and over the lip */
const A_BEARD: Pt[] = [
  ...barbs([[372, 396], [366, 500], [374, 600], [402, 690], [444, 768], [500, 806], [556, 768], [598, 690], [626, 600], [634, 500], [628, 396]], 30, 9, 7301),
  [606, 410], [600, 500], [586, 566], [552, 604], [500, 612], [448, 604], [414, 566], [400, 500], [394, 410],
];
export type AmirEx = Ex & { tears?: number; wet?: number };
export const AmirHead: React.FC<{ ex: AmirEx; s?: number }> = ({ ex, s = 7300 }) => {
  const jaw = ex.jaw ?? 0, tears = ex.tears ?? 0, wet = ex.wet ?? 0;
  const J = (p: Pt[]): Pt[] => p.map(([x, y]) => [x, y > 600 ? y + jaw * 40 * Math.min(1, (y - 600) / 120) : y] as Pt);
  const stache: Pt[] = [...barbs([[500, 606], [460, 600], [424, 608], [404, 628], [402, 652]], 10, 7, s + 61), [420, 640], [458, 626], [500, 628]];
  return (
    <g>
      <Part p={A_EAR} c={K.skinD} s={s + 1} />
      <Part p={mir(A_EAR)} c={K.skin} s={s + 3} />
      <Ink p={[[364, 456], [350, 480], [360, 516]]} w={2.4} s={s + 5} c={K.fine} />
      <Ink p={[[636, 456], [650, 480], [640, 516]]} w={2.4} s={s + 6} c={K.fine} />
      <Fill p={J(A_FACE)} c={K.skin} s={s + 11} />
      <Fill p={J([[392, 300], [372, 380], [366, 460], [374, 540], [392, 610], [420, 560], [414, 470], [424, 380], [446, 300]])} c={K.skinD} s={s + 13} />
      <Fill p={[[586, 486], [618, 476], [622, 520], [592, 532]]} c={K.skinL} s={s + 15} />
      <Fill p={[[452, 322], [548, 316], [560, 348], [462, 352]]} c={K.skinL} s={s + 17} op={0.7} />
      <Ink p={J(A_FACE)} w={4.8} s={s + 12} closed />
      {/* hollow cheeks under the cheekbones, two forehead lines */}
      <Ink p={[[412, 520], [420, 556], [428, 586]]} w={2.4} s={s + 21} c={K.fine} />
      <Ink p={[[588, 520], [580, 556], [572, 586]]} w={2.4} s={s + 22} c={K.fine} />
      {[0, 1].map((i) => <Ink key={i} p={[[438, 360 + i * 15], [500, 354 + i * 15], [562, 360 + i * 15]]} w={2} s={s + 23 + i} c={K.fine} />)}
      {/* the beard, close-trimmed, joining the sideburns under the hat */}
      <Fill p={J(A_BEARD)} c={BEARD} s={s + 31} jit={0.8} />
      <Ticks x={380} y={640 + jaw * 30} w={240} h={140} n={36} s={s + 33} len={12} ang={1.3} c="#3e2c26" wd={2} />
      <Ticks x={372} y={420} w={30} h={170} n={8} s={s + 35} len={10} ang={1.4} c="#3e2c26" wd={2} />
      <Ticks x={598} y={420} w={30} h={170} n={8} s={s + 37} len={10} ang={1.7} c="#3e2c26" wd={2} />
      <Mouth x={500} y={652} w={40} ex={ex} s={s + 41} lip="#b5503f" />
      {/* the moustache over the lip, merging into the beard */}
      <Fill p={[...stache, ...mir(stache).reverse()]} c={BEARD} s={s + 63} jit={0.8} />
      <Ticks x={410} y={604} w={180} h={26} n={14} s={s + 65} len={10} ang={0.35} c="#3e2c26" wd={2} />
      {/* the long nose */}
      <Part p={A_NOSE} c={K.skin} s={s + 71} w={4} />
      <Fill p={[[508, 420], [516, 500], [530, 552], [538, 572], [524, 578], [512, 520]]} c={K.skinD} s={s + 73} />
      <Fill p={[[492, 470], [500, 466], [502, 540], [490, 544]]} c={K.skinL} s={s + 75} op={0.8} />
      <Ink p={[[464, 576], [476, 588], [488, 582]]} w={3} s={s + 77} />
      <Ink p={[[512, 582], [524, 588], [536, 576]]} w={3} s={s + 78} />
      {/* heavy-lidded eyes, thick black brows close together */}
      <Eye cx={442} cy={468} ex={ex} s={s + 81} rx0={22} bags={1} lash={8} />
      <Eye cx={558} cy={468} ex={ex} s={s + 101} rx0={22} bags={1} lash={8} />
      {wet > 0 && [442, 558].map((x, i) => <g key={i} opacity={wet}><ellipse cx={x} cy={468 + 12 * ex.open} rx={20} ry={4} fill="#d8ecf8" opacity={0.75} /><circle cx={x + 8} cy={462} r={3.2} fill="#fff" /></g>)}
      <Brow cx={440} y={420} side={-1} ex={ex} s={s + 121} L={42} w={19} c="#140c0a" />
      <Brow cx={560} y={420} side={1} ex={ex} s={s + 123} L={42} w={19} c="#140c0a" />
      {/* tears: two streams from the inner corners, down the cheeks into the beard */}
      {tears > 0 && [[-1, 424], [1, 576]].map(([d, x], i) => {
        const L = 40 + tears * 150;
        return (
          <g key={i}>
            <Ink p={[[x + d * 4, 486], [x + d * 10, 486 + L * 0.5], [x + d * 6, 486 + L]]} w={7} s={s + 131 + i} c="#cfe6f6" taper={0.25} op={0.85} />
            <circle cx={x + d * 6} cy={492 + L} r={6} fill="#e6f4fc" opacity={0.9} />
          </g>
        );
      })}
      {/* the tall black karakul hat */}
      <g transform={HAT_K}>
        <Part p={A_HAT} c={HAT} s={s + 141} w={5.5} />
        <Fill p={[[560, 318], [630, 336], [632, 220], [626, 90], [616, -40], [602, -92], [570, -96], [588, 60], [590, 220]]} c="#2c2226" s={s + 143} />
        {Array.from({ length: 44 }, (_, i) => {
          const cx = 396 + (i % 6) * 40 + (Math.floor(i / 6) % 2) * 20 + (rnd(s + 150 + i) - 0.5) * 10, cy = -70 + Math.floor(i / 6) * 52 + (rnd(s + 200 + i) - 0.5) * 12;
          return <Ink key={i} p={[[cx - 10, cy + 6], [cx - 8, cy - 6], [cx + 4, cy - 8], [cx + 8, cy + 2]]} w={2.2} s={s + 250 + i} c="#463a40" taper={0.35} />;
        })}
      </g>
      <Ink p={[[372, 332], [500, 312], [628, 332]]} w={3} s={s + 147} c="#463a40" />
    </g>
  );
};

/* the hat alone (left on the bath bench), same shape as on his head */
export const HatAlone: React.FC<{ s?: number }> = ({ s = 7700 }) => (
  <g transform={HAT_K}>
    <Part p={A_HAT} c={HAT} s={s} w={5.5} />
    <Fill p={[[560, 318], [630, 336], [632, 220], [626, 90], [616, -40], [602, -92], [570, -96], [588, 60], [590, 220]]} c="#2c2226" s={s + 2} />
    {Array.from({ length: 30 }, (_, i) => { const cx = 400 + (i % 5) * 48, cy = -60 + Math.floor(i / 5) * 62; return <Ink key={i} p={[[cx - 10, cy + 6], [cx - 8, cy - 6], [cx + 4, cy - 8], [cx + 8, cy + 2]]} w={2.2} s={s + 10 + i} c="#463a40" taper={0.35} />; })}
  </g>
);

/* the desk he sits at: a low walnut table, papers, a pen case and inkwell (local coords, top at y 1110) */
export const DESK_TOP = 1110;
export const Desk: React.FC<{ s?: number; papers?: boolean; children?: React.ReactNode }> = ({ s = 7600, papers = true, children }) => (
  <g>
    <SPart p={[[60, 1110], [940, 1110], [980, 1190], [20, 1190]]} c="#6b3e24" s={s} w={5} />
    <SPart p={[[20, 1190], [980, 1190], [972, 1250], [28, 1250]]} c="#4e2b18" s={s + 2} w={4.5} />
    <SPart p={[[40, 1250], [960, 1250], [950, 1700], [50, 1700]]} c="#5a331e" s={s + 4} w={4.5} />
    <SPart p={[[130, 1300], [870, 1300], [862, 1650], [138, 1650]]} c="#4e2b18" s={s + 6} w={3} />
    {[300, 500, 700].map((x, i) => <circle key={i} cx={x} cy={1470} r={16} fill={K.goldD} />)}
    <DashRow a={[40, 1220]} b={[960, 1220]} n={14} s={s + 8} c="#8a5a36" />
    {papers && (
      <>
        <g transform="rotate(-4 300 1140)"><SPart p={[[200, 1118], [420, 1116], [430, 1168], [196, 1172]]} c={K.cream} s={s + 10} w={3} />{[0, 1, 2].map((i) => <Ink key={i} p={[[220, 1130 + i * 12], [400, 1128 + i * 12]]} w={2} s={s + 11 + i} c={K.fine} wob={2} />)}</g>
        <Part p={[[700, 1124], [860, 1122], [858, 1150], [702, 1152]]} c="#3a2a6a" s={s + 20} w={3} />
        <DashRow a={[712, 1137]} b={[850, 1136]} n={6} s={s + 21} c={K.gold} />
        <Part p={[[620, 1106], [660, 1106], [664, 1140], [616, 1140]]} c="#2a2a30" s={s + 23} w={3} />
      </>
    )}
    {children}
  </g>
);

export type AmirP = { ex: AmirEx; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; bow?: number; sob?: number; desk?: React.ReactNode; frontR?: boolean };
export const A_FOOT = 1890;
export const AmirKabir: React.FC<AmirP> = ({ ex, armL = [-10, 8, "relax"], armR = [10, -8, "relax"], propL, propR, tilt = 0, breath = 0, bow = 0, sob = 0, desk, frontR }) => {
  const b = 1 + breath * 0.01;
  const sh = sob * 10; // the shoulders lift a little on each sob
  const robeL: Pt[] = [[470, 800], [350, 812], [270, 860], [224, 980], [200, 1200], [186, 1500], [190, 1840], [450, 1850], [440, 1400], [448, 1000]];
  const inner: Pt[] = [[446, 800], [420, 1000], [410, 1400], [420, 1846], [580, 1846], [590, 1400], [580, 1000], [554, 800]];
  const head = <g transform={`translate(0 ${bow * 560 - sh * 0.6}) rotate(${tilt} 500 780) translate(500 ${700}) scale(1 ${1 - bow * 0.16}) translate(-500 -700)`}><AmirHead ex={ex} /></g>;
  const arms = (
    <g transform={`translate(0 ${-sh})`}>
      <Arm sh={[270, 890]} pose={armL} c={ROBE_D} cuff={FUR} skin={K.skinD} s={7401} l1={230} l2={210} w={104} prop={propL} />
      {!frontR && <Arm sh={[730, 890]} pose={armR} c={ROBE} cuff={FUR} s={7411} l1={230} l2={210} w={104} prop={propR} flip />}
    </g>
  );
  return (
    <g>
      {[[420, 1], [580, -1]].map(([x, d], i) => (
        <Part key={i} p={[[x - 58, 1830], [x - 62, 1888], [x + d * 120, 1892], [x + d * 110, 1852], [x + 56, 1830]]} c={K.black} s={7311 + i * 3} w={4.5} />
      ))}
      <g transform={`translate(500 1700) scale(${b} ${1 + breath * 0.005}) translate(-500 -1700) translate(0 ${-sh * 0.5})`}>
        {/* termeh inner coat */}
        <Part p={inner} c={TERMEH} s={7321} w={4.5} />
        <TermehPatch x={420} y={840} w={170} h={980} s={7323} n={20} />
        <Fill p={[[446, 800], [420, 1000], [410, 1400], [420, 1846], [460, 1846], [450, 1300], [462, 900]]} c={TERMEH_D} s={7325} op={0.6} />
        {/* the termeh shawl tied as a belt */}
        <Part p={[[400, 1180], [500, 1196], [600, 1180], [606, 1250], [500, 1266], [394, 1250]]} c="#8f2a1c" s={7327} w={4} />
        <DashRow a={[404, 1222]} b={[596, 1222]} n={8} s={7329} c={K.gold} />
        {/* the long dark robe, open at the front, with a narrow fur edge */}
        <Part p={robeL} c={ROBE_D} s={7331} w={5} />
        <Part p={mir(robeL)} c={ROBE} s={7333} w={5} />
        <Fill p={[[620, 900], [700, 1000], [740, 1400], [760, 1820], [700, 1820], [690, 1400], [650, 1000]]} c="#5c4030" s={7335} op={0.7} />
        {[0, 1].map((i) => {
          const edge: Pt[] = i ? [[536, 800], [552, 1000], [560, 1400], [550, 1850]] : [[464, 800], [448, 1000], [440, 1400], [450, 1850]];
          return <Ink key={i} p={edge} w={22} s={7341 + i} c={FUR} taper={0.02} wob={2} />;
        })}
        {/* fur collar */}
        <Part p={[[330, 846], [390, 800], [450, 786], [500, 806], [550, 786], [610, 800], [670, 846], [610, 872], [550, 850], [500, 866], [450, 850], [390, 872]]} c={FUR} s={7345} w={4} />
        <Ticks x={340} y={790} w={320} h={80} n={30} s={7347} len={12} ang={1.3} c="#4a3226" wd={2} />
        {/* the white collar of the shirt at the neck */}
        <Part p={[[458, 760], [500, 800], [542, 760], [540, 800], [500, 822], [460, 800]]} c={K.cream} s={7349} w={3} />
      </g>
      {head}
      {desk}
      {arms}
      {frontR && <g transform={`translate(0 ${-sh})`}><Arm sh={[730, 890]} pose={armR} c={ROBE} cuff={FUR} s={7411} l1={230} l2={210} w={104} prop={propR} flip /></g>}
    </g>
  );
};

/* =============================== a child =============================== */
// standing child, ~60 % of an adult: head centre (500, 1080), feet at 1890. `pox` = smallpox pustules, `girl` = scarf.
export const C_FOOT = 1890;
export const ChildHead: React.FC<{ ex: Ex; s: number; girl?: boolean; pox?: number; pale?: number; scarf?: string; cap?: string }> = ({ ex, s, girl, pox = 0, pale = 0, scarf = "#c23a2a", cap = "#3a55b4" }) => {
  const face: Pt[] = [[420, 1000], [404, 1060], [410, 1130], [440, 1180], [500, 1200], [560, 1180], [590, 1130], [596, 1060], [580, 1000], [540, 974], [500, 968], [460, 974]];
  const skin = pale ? "#e9a08a" : K.skin;
  return (
    <g>
      {girl && <Part p={[[392, 1010], [386, 1120], [410, 1230], [500, 1250], [590, 1230], [614, 1120], [608, 1010], [560, 950], [500, 936], [440, 950]]} c={scarf} s={s + 1} w={4} />}
      <Fill p={face} c={skin} s={s + 3} />
      <Fill p={[[420, 1000], [404, 1060], [410, 1130], [440, 1180], [446, 1100], [440, 1030]]} c={K.skinD} s={s + 5} op={0.8} />
      <Ink p={face} w={4} s={s + 4} closed />
      {!girl && <Part p={[[414, 1010], [420, 960], [460, 934], [500, 928], [540, 934], [580, 960], [586, 1010], [500, 996]]} c={cap} s={s + 7} w={3.6} />}
      {!girl && <DashRow a={[424, 990]} b={[576, 990]} n={6} s={s + 9} c={K.gold} />}
      {!girl && <Fill p={barbs([[420, 1012], [440, 1000], [480, 996]], 6, 6, s + 11).concat([[470, 1010]] as Pt[])} c="#2a1810" s={s + 12} />}
      <circle cx={444} cy={1120} r={14} fill="#ff8f86" opacity={pale ? 0.2 : 0.5} />
      <circle cx={556} cy={1120} r={14} fill="#ff8f86" opacity={pale ? 0.2 : 0.5} />
      <Eye cx={462} cy={1076} ex={ex} s={s + 21} rx0={16} bags={0} lash={5} />
      <Eye cx={538} cy={1076} ex={ex} s={s + 31} rx0={16} bags={0} lash={5} />
      <Brow cx={462} y={1042} side={-1} ex={ex} s={s + 41} L={20} w={8} c="#2a1810" pale />
      <Brow cx={538} y={1042} side={1} ex={ex} s={s + 43} L={20} w={8} c="#2a1810" pale />
      <Ink p={[[496, 1096], [492, 1124], [502, 1130]]} w={3} s={s + 45} />
      <Mouth x={500} y={1156} w={20} ex={ex} s={s + 47} />
      {pox > 0 && Array.from({ length: Math.round(18 * pox) }, (_, i) => {
        const x = 420 + rnd(s + 60 + i) * 160, y = 1000 + rnd(s + 90 + i) * 180;
        return <g key={i}><circle cx={x} cy={y} r={5.5} fill="#f2d2a8" /><circle cx={x} cy={y} r={5.5} fill="none" stroke="#a8302a" strokeWidth={2} /></g>;
      })}
    </g>
  );
};
export const Child: React.FC<{ ex: Ex; s: number; girl?: boolean; pox?: number; coat?: string; armL?: ArmPose; armR?: ArmPose; tilt?: number; breath?: number }> = ({ ex, s, girl, pox = 0, coat = "#7a8a3a", armL = [-8, 6, "relax"], armR = [8, -6, "relax"], tilt = 0, breath = 0 }) => (
  <g>
    {[[450, 1], [550, -1]].map(([x, d], i) => <Part key={i} p={[[x - 34, 1700], [x - 36, 1884], [x + d * 70, 1890], [x + d * 64, 1850], [x + 32, 1700]]} c="#3a2a1a" s={s + 201 + i * 3} w={3.6} />)}
    <g transform={`translate(500 1700) scale(${1 + breath * 0.012} 1) translate(-500 -1700)`}>
      <Part p={[[440, 1220], [380, 1260], [356, 1400], [350, 1720], [500, 1736], [650, 1720], [644, 1400], [620, 1260], [560, 1220], [500, 1236]]} c={girl ? "#c9563e" : coat} s={s + 211} w={4} />
      {girl ? <TermehPatch x={380} y={1300} w={240} h={400} s={s + 213} n={8} /> : <DashRow a={[372, 1480]} b={[628, 1480]} n={7} s={s + 213} c={K.creamD} />}
      <Arm sh={[392, 1280]} pose={armL} c={girl ? "#a8432f" : "#5e6c2a"} s={s + 221} l1={150} l2={140} w={62} hs={0.62} />
      <Arm sh={[608, 1280]} pose={armR} c={girl ? "#c9563e" : coat} s={s + 231} l1={150} l2={140} w={62} hs={0.62} flip />
    </g>
    <g transform={`rotate(${tilt} 500 1220)`}><ChildHead ex={ex} s={s} girl={girl} pox={pox} /></g>
  </g>
);

/* =============================== a mother in a black chador (kneeling, arms round her children) =============================== */
export const Mother: React.FC<{ ex: Ex; s?: number; breath?: number }> = ({ ex, s = 7800, breath = 0 }) => {
  const face: Pt[] = [[440, 780], [430, 840], [444, 900], [500, 930], [556, 900], [570, 840], [560, 780], [500, 760]];
  return (
    <g transform={`translate(500 1880) scale(${1 + breath * 0.01} 1) translate(-500 -1880)`}>
      <Part p={[[500, 640], [400, 680], [340, 800], [300, 1000], [220, 1300], [150, 1600], [120, 1880], [880, 1880], [850, 1600], [780, 1300], [700, 1000], [660, 800], [600, 680]]} c="#1c1a24" s={s} w={5} />
      <Fill p={[[500, 640], [400, 680], [340, 800], [300, 1000], [220, 1300], [150, 1600], [120, 1880], [300, 1880], [360, 1400], [420, 1000], [430, 760]]} c="#2c2a38" s={s + 2} />
      {[0, 1, 2].map((i) => <Ink key={i} p={[[560 + i * 60, 900], [600 + i * 70, 1300], [640 + i * 70, 1860]]} w={2.6} s={s + 5 + i} c="#3c3a4c" />)}
      <Fill p={face} c={K.skin} s={s + 11} />
      <Fill p={[[440, 780], [430, 840], [444, 900], [470, 880], [462, 800]]} c={K.skinD} s={s + 13} />
      <Ink p={face} w={4} s={s + 12} closed />
      <Part p={[[430, 790], [440, 740], [500, 720], [560, 740], [570, 790], [540, 770], [500, 766], [460, 770]]} c="#1c1a24" s={s + 15} w={3} />
      <Eye cx={474} cy={830} ex={ex} s={s + 21} rx0={14} bags={1} lash={5} />
      <Eye cx={526} cy={830} ex={ex} s={s + 31} rx0={14} bags={1} lash={5} />
      <Brow cx={474} y={804} side={-1} ex={ex} s={s + 41} L={16} w={7} c="#2a1810" pale />
      <Brow cx={526} y={804} side={1} ex={ex} s={s + 43} L={16} w={7} c="#2a1810" pale />
      <Ink p={[[498, 840], [494, 866], [504, 870]]} w={2.6} s={s + 45} />
      <Mouth x={500} y={896} w={16} ex={ex} s={s + 47} />
      {/* the hand holding the chador shut under the chin */}
      <g transform="translate(520 950) rotate(170) scale(0.7)"><Hand k="fist" s={s + 51} /></g>
    </g>
  );
};

/* the decree (farman) with a red wax seal; children = what is written large on it */
export const Farman: React.FC<{ s?: number; seal?: number; children?: React.ReactNode }> = ({ s = 7900, seal = 1, children }) => (
  <g>
    <SPart p={[[-260, -360], [260, -364], [266, 360], [-262, 366]]} c="#f1e2c0" s={s} w={4} />
    <SPart p={[[-260, -380], [260, -384], [270, -340], [-266, -336]]} c="#d9c3a0" s={s + 2} w={3.5} />
    {Array.from({ length: 6 }, (_, i) => <Ink key={i} p={Array.from({ length: 9 }, (_, k) => [200 - k * 50, -270 + i * 46 + Math.sin(k * 1.7 + i) * 6] as Pt)} w={3.2} s={s + 10 + i} c={K.fine} wob={1.5} />)}
    {children}
    {seal > 0 && (
      <g transform={`translate(-150 270) scale(${seal})`}>
        <Fill p={Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.524) * (54 + (i % 2) * 8), Math.sin(i * 0.524) * (54 + (i % 2) * 8)] as Pt)} c={K.red} s={s + 30} jit={1.5} />
        <circle r={34} fill="none" stroke={K.redD} strokeWidth={4} />
        <Ink p={[[-18, -6], [0, 10], [18, -6]]} w={4} s={s + 31} c={K.redD} />
      </g>
    )}
  </g>
);
