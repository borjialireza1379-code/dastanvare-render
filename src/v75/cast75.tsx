import React from "react";
import { K, Ink, Fill, Part, Ticks, Dots, DashRow, Medallion, barbs, rnd } from "./ink70";
import type { Pt } from "./ink70";
import { Eye, Brow, Mouth, Arm } from "./cast";
import type { Ex, ArmPose } from "./cast";

// v75 «آریوبرزن و تنگه‌ی تکاب» (Agarlogy): the new cast in the v70/v71 hand-inked cel look (user's director prompt).
// The user asked (2026-12-13) for the leads to look like their famous images. Four builds: ARIOBARZAN is huge, after
// the Yasuj statue (tall flat-topped fluted cap, curls at the nape, long square beard, long belted crimson coat, spear,
// akinakes); YOUTAB is tall and thin (no famous image: black hair, gold diadem, long braid, bow and quiver);
// ALEXANDER is short and compact, after the Alexander Mosaic (dark tousled hair, sideburns, wide eyes, white cuirass
// with red borders, red sash, Medusa head; head tilted as in his busts); the SHEPHERD is thin and hunched (felt cap,
// hooked nose, grey stubble, sheepskin vest, crook).
// Persians wear red/gold, Macedonians cobalt/bronze. Local box like v71/v73: face centre ≈ (500, 470), feet at 1890.

const mir = (p: Pt[]): Pt[] => p.map(([x, y]) => [1000 - x, y] as Pt);
const off = (p: Pt[], dx: number, dy: number): Pt[] => p.map(([x, y]) => [x + dx, y + dy] as Pt);
const dense = (p: Pt[], step = 50): Pt[] => {
  const out: Pt[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = l > 90 ? Math.ceil(l / step) : 1;
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  });
  return out;
};
const SPart: React.FC<React.ComponentProps<typeof Part>> = (q) => <Part {...q} p={dense(q.p)} />;
const jawMap = (jaw: number, y0: number, k = 40) => (p: Pt[]): Pt[] => p.map(([x, y]) => [x, y > y0 ? y + jaw * k * Math.min(1, (y - y0) / 120) : y] as Pt);

export const C = {
  scale: "#6e4a2c", rockL: "#b8a58e", rock: "#8f7c68", rockD: "#5e4e44",
  bronze: "#c99042", bronzeD: "#82581f", hair: "#4a2e1c", hairD: "#2a180e", hairL: "#7a5236",
  felt: "#7a5634", feltD: "#553a22", fleece: "#efe2c4", fleeceD: "#cdb894", wood: "#7a4e2c", woodD: "#4e2f1a",
  tunic: "#8a6a4a", tunicD: "#634a32", boot: "#5a3420", steel: "#c9ced8",
};

/* small helpers */
const Curl: React.FC<{ x: number; y: number; r: number; s: number; c?: string }> = ({ x, y, r, s, c = "#4e3228" }) => (
  <Ink p={[[x - r, y + r * 0.2], [x - r * 0.6, y - r * 0.8], [x + r * 0.5, y - r * 0.7], [x + r * 0.7, y + r * 0.2], [x, y + r * 0.5], [x - r * 0.2, y]]} w={2.6} s={s} c={c} taper={0.3} />
);
/* the Vergina sun (16 rays): Macedonian shields and Alexander's chest */
export const Star: React.FC<{ x: number; y: number; r: number; s: number; c?: string }> = ({ x, y, r, s, c = K.gold }) => {
  const p: Pt[] = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, k = i % 2 ? 0.42 : 1; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k] as Pt; });
  return <><Fill p={p} c={c} s={s} jit={0.3} /><circle cx={x} cy={y} r={r * 0.22} fill={K.goldD} /></>;
};
/* gold scale armour: many small filled crescents in one path (cheap) */
const scalesD = (x0: number, x1: number, y0: number, y1: number, dx = 40, dy = 34) => {
  let d = "";
  for (let r = 0, y = y0; y <= y1; r++, y += dy)
    for (let x = x0 + (r % 2) * dx * 0.5; x <= x1; x += dx) d += `M${x - 16},${y - 4}Q${x},${y + 20} ${x + 16},${y - 4}Q${x},${y + 8} ${x - 16},${y - 4}Z`;
  return d;
};
const boot = (x: number, d: number, c: string): Pt[] => [[x - 66, 1800], [x - 70, 1888], [x + d * 120, 1892], [x + d * 112, 1852], [x + 62, 1800]];
const Boots: React.FC<{ xs?: [number, number]; c?: string; s: number }> = ({ xs = [420, 580], c = C.boot, s }) => (
  <>{xs.map((x, i) => <Part key={i} p={boot(x, i ? -1 : 1, c)} c={c} s={s + i * 3} w={4.5} />)}</>
);

/* =============================== ARIOBARZAN =============================== */
const AR_FACE: Pt[] = [[364, 330], [344, 410], [340, 490], [350, 570], [372, 640], [410, 696], [458, 728], [500, 736], [542, 728], [590, 696], [628, 640], [650, 570], [660, 490], [656, 410], [636, 330], [580, 310], [500, 304], [420, 310]];
const AR_EAR: Pt[] = [[346, 450], [312, 436], [298, 490], [306, 548], [334, 570], [350, 556]];
const AR_NOSE: Pt[] = [[488, 410], [484, 462], [472, 516], [452, 566], [444, 596], [466, 618], [500, 624], [534, 618], [556, 596], [544, 562], [524, 512], [514, 462], [510, 410]];
const AR_BEARD_OUT: Pt[] = [[344, 440], [338, 560], [348, 680], [366, 800], [378, 910], [420, 962], [500, 976], [580, 962], [622, 910], [634, 800], [652, 680], [662, 560], [656, 440]];
const AR_BEARD_IN: Pt[] = [[632, 452], [622, 540], [600, 606], [556, 640], [500, 648], [444, 640], [400, 606], [378, 540], [368, 452]];
// after the Yasuj statue: a tall, flat-topped Persian hat that flares a little, hair bunched at the nape, beard, long belted coat, spear
// (a cream cap this tall read as a chef's hat on the first sheet: now dark crimson felt, a third lower)
const AR_CAP: Pt[] = [[356, 352], [352, 250], [350, 120], [348, 20], [344, -26], [420, -36], [500, -38], [580, -36], [656, -26], [652, 20], [650, 120], [648, 250], [644, 352], [570, 334], [500, 330], [430, 334]];
const AR_HAIR: Pt[] = [[358, 330], [318, 400], [298, 520], [302, 650], [330, 744], [376, 774], [362, 640], [352, 520], [360, 420]];
export const AriobarzanHead: React.FC<{ ex: Ex; s?: number; blood?: number }> = ({ ex, s = 7500, blood = 0 }) => {
  const jaw = ex.jaw ?? 0, J = jawMap(jaw, 610, 40), fl = ex.flare ?? 0;
  const stache: Pt[] = [...barbs([[500, 618], [456, 610], [418, 620], [392, 642], [380, 674], [392, 694]], 10, 7, s + 61), [404, 668], [440, 642], [500, 638]];
  return (
    <g>
      {/* the bunch of curls at the nape, both sides */}
      {[AR_HAIR, mir(AR_HAIR)].map((h, i) => (
        <g key={i}>
          <Part p={h} c={K.beard} s={s + 1 + i} w={4} />
          {[0, 1, 2, 3].map((k) => <Curl key={k} x={i ? 668 : 332} y={470 + k * 72} r={14} s={s + 5 + i * 10 + k} />)}
        </g>
      ))}
      <Part p={AR_EAR} c={K.skinD} s={s + 21} />
      <Part p={mir(AR_EAR)} c={K.skin} s={s + 23} />
      <Fill p={J(AR_FACE)} c={K.skin} s={s + 25} />
      <Fill p={J([[364, 330], [344, 410], [340, 490], [350, 570], [372, 640], [404, 600], [394, 500], [402, 410], [422, 330]])} c={K.skinD} s={s + 27} />
      <Fill p={[[600, 470], [640, 462], [644, 514], [608, 526]]} c={K.skinL} s={s + 29} />
      <Ink p={J(AR_FACE)} w={5} s={s + 31} closed />
      {[0, 1, 2].map((i) => <Ink key={i} p={[[428, 372 + i * 14], [500, 364 + i * 14], [572, 372 + i * 14]]} w={2} s={s + 33 + i} c={K.fine} />)}
      {/* the long square Persian beard in rows of curls */}
      <Fill p={J([...barbs(AR_BEARD_OUT, 34, 9, s + 41), ...AR_BEARD_IN])} c={K.beard} s={s + 43} jit={0.8} />
      {[700, 760, 820, 880, 934].map((y, r) => Array.from({ length: r > 3 ? 5 : 6 }, (_, k) => <Curl key={`${r}-${k}`} x={400 + k * 40 + (r % 2) * 20 + (r > 3 ? 20 : 0)} y={y + jaw * 40} r={13} s={s + 50 + r * 10 + k} />))}
      <Ticks x={350} y={450} w={36} h={200} n={9} s={s + 47} len={10} ang={1.4} c="#4e3228" wd={2} />
      <Ticks x={614} y={450} w={36} h={200} n={9} s={s + 48} len={10} ang={1.7} c="#4e3228" wd={2} />
      <Mouth x={500} y={668} w={46} ex={ex} s={s + 71} lip="#a84a3a" />
      <Fill p={[...stache, ...mir(stache).reverse()]} c={K.beard} s={s + 75} jit={0.8} />
      <Ticks x={396} y={612} w={208} h={30} n={16} s={s + 77} len={10} ang={0.35} c="#4e3228" wd={2} />
      {/* the big hooked nose */}
      <Part p={AR_NOSE} c={K.skin} s={s + 81} w={4.2} />
      <Fill p={[[512, 430], [522, 510], [542, 560], [552, 590], [536, 598], [520, 530]]} c={K.skinD} s={s + 83} />
      <Fill p={[[490, 470], [498, 466], [496, 548], [484, 552]]} c={K.skinL} s={s + 85} op={0.8} />
      <Ink p={[[458 - fl * 6, 596], [472, 608], [486, 602]]} w={3} s={s + 87} />
      <Ink p={[[514, 602], [528, 608], [542 + fl * 6, 596]]} w={3} s={s + 88} />
      <Eye cx={438} cy={478} ex={ex} s={s + 91} rx0={23} bags={2} lash={8} />
      <Eye cx={562} cy={478} ex={ex} s={s + 101} rx0={23} bags={2} lash={8} />
      <Brow cx={436} y={430} side={-1} ex={ex} s={s + 111} L={48} w={21} c={K.beard} />
      <Brow cx={564} y={430} side={1} ex={ex} s={s + 113} L={48} w={21} c={K.beard} />
      {/* blood: three streaks over the left cheek (last stand) */}
      {blood > 0 && [0, 1, 2].map((i) => <Ink key={i} p={[[384 + i * 22, 520], [392 + i * 22, 520 + 60 * blood], [396 + i * 22, 540 + 100 * blood]]} w={9 - i * 2} s={s + 115 + i} c={K.red} taper={0.2} op={0.9} />)}
      {/* the fluted cream cap with a gold band and a gold rosette */}
      <Part p={AR_CAP} c="#7a1e22" s={s + 121} w={5} />
      <Fill p={[[570, 334], [644, 352], [648, 250], [650, 120], [652, 20], [656, -26], [600, -34], [604, 20], [606, 120], [606, 250]]} c="#521216" s={s + 123} />
      <Ink p={[[346, -24], [420, -12], [500, -10], [580, -12], [654, -24]]} w={9} s={s + 124} c={K.gold} taper={0.05} />
      {[396, 430, 465, 500, 535, 570, 604].map((x, i) => <Ink key={i} p={[[x + (x - 500) * 0.06, 4], [x + (x - 500) * 0.05, 150], [x + (x - 500) * 0.04, 292]]} w={2.4} s={s + 125 + i} c="#a8393a" />)}
      <SPart p={[[352, 296], [648, 296], [648, 352], [352, 352]]} c={K.gold} s={s + 135} w={4} />
      {[380, 420, 460, 540, 580, 620].map((x, i) => <circle key={i} cx={x} cy={324} r={6} fill={K.goldD} />)}
      <Medallion x={500} y={324} r={24} s={s + 141} />
    </g>
  );
};

export type ArP = { ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; wind?: number; lean?: number; frontR?: boolean; blood?: number; t?: number; sheathed?: boolean };
export const AR_FOOT = 1890;
export const Ariobarzan: React.FC<ArP> = ({ ex, armL = [-12, 8, "relax"], armR = [12, -8, "relax"], propL, propR, tilt = 0, breath = 0, wind = 0, lean = 0, frontR, blood = 0, t = 0, sheathed = true }) => {
  const b = 1 + breath * 0.01;
  const fl = (k: number) => wind * (60 + Math.sin(t * 2.4 + k) * 30);
  const cloak: Pt[] = [[250, 880], [500, 862], [750, 880], [800, 1200], [840 + fl(1) * 0.5, 1500], [870 + fl(2), 1830], [690 + fl(3), 1800], [500 + fl(4), 1840], [310 + fl(5), 1800], [130 + fl(6), 1830], [160 + fl(1) * 0.5, 1500], [200, 1200]];
  return (
    <g transform={`rotate(${lean} 500 1890)`}>
      <Part p={cloak} c={K.redD} s={7601} w={5} />
      {[0, 1, 2].map((i) => <Ink key={i} p={[[330 + i * 170, 1000], [300 + i * 190 + fl(i) * 0.6, 1500], [260 + i * 210 + fl(i + 2), 1800]]} w={2.6} s={7603 + i} c={K.fine} />)}
      <Boots s={7611} />
      {/* cobalt trousers */}
      <SPart p={[[330, 1500], [492, 1500], [478, 1830], [352, 1830]]} c={K.cobaltD} s={7615} w={4.5} />
      <SPart p={mir([[330, 1500], [492, 1500], [478, 1830], [352, 1830]])} c={K.cobalt} s={7617} w={4.5} />
      {[0, 1].map((i) => <Ink key={i} p={[[i ? 560 : 420, 1560], [i ? 572 : 410, 1680], [i ? 566 : 414, 1790]]} w={2.4} s={7619 + i} c={K.fine} />)}
      <g transform={`translate(500 1700) scale(${b} ${1 + breath * 0.005}) translate(-500 -1700)`}>
        {/* the long crimson coat to the knees (as on the Yasuj statue), wrapped over, gold-edged */}
        <SPart p={[[326, 1290], [674, 1290], [722, 1630], [278, 1630]]} c={K.red} s={7621} w={4.5} />
        {[380, 450, 630, 680].map((x, i) => <Ink key={i} p={[[x, 1340], [x + (x - 500) * 0.06, 1480], [x + (x - 500) * 0.12, 1616]]} w={2.4} s={7623 + i} c={K.redD} />)}
        <DashRow a={[284, 1612]} b={[716, 1612]} n={18} s={7628} c={K.gold} />
        <Part p={[[296, 880], [704, 880], [694, 1080], [668, 1300], [332, 1300], [306, 1080]]} c={K.red} s={7631} w={5} />
        <Fill p={[[590, 890], [700, 884], [690, 1080], [664, 1296], [610, 1296], [620, 1080]]} c={K.redD} s={7633} op={0.55} />
        <Ink p={[[410, 884], [470, 1010], [540, 1170], [568, 1290], [566, 1460], [560, 1630]]} w={18} s={7634} c={K.gold} taper={0.02} />
        <Ink p={[[410, 884], [470, 1010], [540, 1170], [568, 1290], [566, 1460], [560, 1630]]} w={3} s={7636} c={K.goldD} taper={0.02} />
        {/* belt + the akinakes in its gold scabbard on the right thigh */}
        <SPart p={[[322, 1278], [678, 1278], [678, 1328], [322, 1328]]} c={K.gold} s={7635} w={4} />
        <DashRow a={[330, 1303]} b={[670, 1303]} n={12} s={7637} c={K.goldD} />
        <Part p={[[598, 1330], [642, 1330], [654, 1370], [640, 1550], [622, 1574], [604, 1550], [588, 1370]]} c={K.gold} s={7639} w={4} />
        <Part p={[[640, 1340], [700, 1356], [692, 1400], [646, 1390]]} c={K.goldD} s={7641} w={3} />
        {sheathed && <><Part p={[[604, 1250], [636, 1250], [640, 1332], [600, 1332]]} c="#3a2418" s={7643} w={3} /><Part p={[[590, 1232], [650, 1232], [646, 1256], [594, 1256]]} c={K.gold} s={7645} w={3} /></>}
        {/* gold torque at the neck (mostly under the beard) */}
        <Part p={[[392, 850], [500, 882], [608, 850], [620, 884], [500, 916], [380, 884]]} c={K.gold} s={7647} w={3.5} />
      </g>
      <g transform={`rotate(${tilt} 500 800)`}><AriobarzanHead ex={ex} blood={blood} /></g>
      <Arm sh={[292, 910]} pose={armL} c={K.redD} cuff={K.gold} skin={K.skinD} s={7701} l1={236} l2={214} w={112} prop={propL} />
      <Arm sh={[708, 910]} pose={armR} c={K.red} cuff={K.gold} s={7711} l1={236} l2={214} w={112} prop={propR} flip />
      {frontR && null}
    </g>
  );
};

/* =============================== YOUTAB =============================== */
const YO_FACE: Pt[] = [[404, 330], [388, 410], [386, 490], [396, 570], [418, 636], [454, 690], [500, 712], [546, 690], [582, 636], [604, 570], [614, 490], [612, 410], [596, 330], [550, 306], [500, 300], [450, 306]];
const YO_EAR: Pt[] = [[392, 450], [366, 440], [358, 490], [366, 536], [388, 548], [398, 536]];
const YO_NOSE: Pt[] = [[492, 430], [490, 480], [482, 530], [470, 556], [486, 574], [500, 578], [514, 574], [530, 556], [518, 530], [510, 480], [508, 430]];
const YO_HAIR_TOP: Pt[] = [[382, 470], [374, 360], [404, 268], [460, 228], [500, 222], [540, 228], [596, 268], [626, 360], [618, 470], [604, 384], [564, 330], [500, 312], [436, 330], [396, 384]];
const YO_HAIR_BACK: Pt[] = [[384, 300], [344, 420], [334, 600], [352, 760], [404, 806], [596, 806], [648, 760], [666, 600], [656, 420], [616, 300]];
export const YoutabHead: React.FC<{ ex: Ex; s?: number; braid?: number }> = ({ ex, s = 7800, braid = 1 }) => {
  const J = jawMap(ex.jaw ?? 0, 600, 34);
  return (
    <g>
      <Part p={YO_HAIR_BACK} c={K.black} s={s + 1} w={4} />
      {[0, 1, 2, 3].map((i) => <Ink key={i} p={[[372 + i * 6, 420 + i * 80], [356 + i * 4, 560 + i * 50], [372 + i * 10, 760]]} w={2} s={s + 26 + i} c="#4a3a44" />)}
      <Part p={[[458, 640], [542, 640], [550, 870], [450, 870]]} c={K.skin} s={s + 24} w={3.8} />
      <Fill p={[[458, 640], [496, 640], [486, 740], [452, 870], [450, 870]]} c={K.skinD} s={s + 25} op={0.8} />
      <Part p={YO_EAR} c={K.skinD} s={s + 3} />
      <Part p={mir(YO_EAR)} c={K.skin} s={s + 5} />
      {[372, 628].map((x, i) => <g key={i}><circle cx={x} cy={566} r={9} fill={K.gold} /><circle cx={x} cy={590} r={6} fill={K.gold} /></g>)}
      <Fill p={J(YO_FACE)} c={K.skin} s={s + 7} />
      <Fill p={J([[404, 330], [388, 410], [386, 490], [396, 570], [418, 636], [436, 590], [426, 490], [430, 400], [440, 330]])} c={K.skinD} s={s + 9} />
      <Fill p={[[586, 480], [606, 474], [610, 520], [590, 528]]} c={K.skinL} s={s + 11} />
      {[430, 570].map((x, i) => <ellipse key={i} cx={x} cy={566} rx={26} ry={13} fill="#d8453e" opacity={0.3} />)}
      <Ink p={J(YO_FACE)} w={4.4} s={s + 13} closed />
      <Part p={YO_NOSE} c={K.skin} s={s + 15} w={3.6} />
      <Fill p={[[508, 440], [516, 520], [528, 552], [516, 556], [508, 520]]} c={K.skinD} s={s + 17} />
      <Ink p={[[476, 560], [486, 570], [494, 566]]} w={2.6} s={s + 19} />
      <Ink p={[[506, 566], [514, 570], [524, 560]]} w={2.6} s={s + 20} />
      <Mouth x={500} y={630} w={38} ex={ex} s={s + 21} lip="#c0303a" />
      <Eye cx={444} cy={480} ex={ex} s={s + 31} rx0={22} bags={0} lash={11} />
      <Eye cx={556} cy={480} ex={ex} s={s + 41} rx0={22} bags={0} lash={11} />
      <Brow cx={444} y={432} side={-1} ex={ex} s={s + 51} L={40} w={12} c={K.black} />
      <Brow cx={556} y={432} side={1} ex={ex} s={s + 53} L={40} w={12} c={K.black} />
      {/* black hair parted in the middle, a gold diadem */}
      <Part p={YO_HAIR_TOP} c={K.black} s={s + 55} w={4} />
      {[0, 1, 2].map((i) => <Ink key={i} p={[[490 - i * 30, 236 + i * 8], [440 - i * 24, 280 + i * 14], [400 - i * 8, 360 + i * 20]]} w={2} s={s + 57 + i} c="#4a3a44" />)}
      {[0, 1, 2].map((i) => <Ink key={i} p={[[510 + i * 30, 236 + i * 8], [560 + i * 24, 280 + i * 14], [600 + i * 8, 360 + i * 20]]} w={2} s={s + 61 + i} c="#4a3a44" />)}
      <Part p={[[392, 352], [440, 318], [500, 304], [560, 318], [608, 352], [604, 372], [560, 340], [500, 328], [440, 340], [396, 372]]} c={K.gold} s={s + 65} w={3} />
      <Medallion x={500} y={318} r={17} s={s + 67} />
      {/* the long braid over her right shoulder */}
      {braid > 0 && Array.from({ length: 10 }, (_, i) => {
        const cx = 600 - i * 3 + Math.sin(i * 0.9) * 6, cy = 660 + i * 58, rot = i % 2 ? 24 : -24;
        return <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot})`}><Part p={[[-30, 0], [-20, -30], [0, -40], [20, -30], [30, 0], [16, 30], [0, 38], [-16, 30]]} c={K.black} s={s + 70 + i} w={3} /><Ink p={[[-14, -8], [0, 6], [14, -8]]} w={1.8} s={s + 90 + i} c="#4a3a44" /></g>;
      })}
      {braid > 0 && <><Part p={[[556, 1226], [590, 1226], [592, 1252], [554, 1252]]} c={K.gold} s={s + 101} w={3} /><Ink p={[[564, 1252], [560, 1300]]} w={6} s={s + 103} c={K.black} /><Ink p={[[580, 1252], [588, 1296]]} w={6} s={s + 104} c={K.black} /></>}
    </g>
  );
};

export type YoP = { ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; wind?: number; lean?: number; t?: number; quiver?: boolean };
export const YO_FOOT = 1890;
export const Youtab: React.FC<YoP> = ({ ex, armL = [-10, 8, "relax"], armR = [10, -8, "relax"], propL, propR, tilt = 0, breath = 0, wind = 0, lean = 0, t = 0, quiver = true }) => {
  const b = 1 + breath * 0.01;
  const fl = (k: number) => wind * (50 + Math.sin(t * 2.6 + k) * 26);
  return (
    <g transform={`rotate(${lean} 500 1890)`}>
      {/* short cobalt cape */}
      <Part p={[[330, 862], [670, 862], [716, 1200], [726 + fl(1), 1560], [500 + fl(2), 1600], [276 + fl(3), 1560], [284, 1200]]} c={K.cobaltD} s={7901} w={4.5} />
      {/* the quiver on her back, arrows over the left shoulder */}
      {quiver && <g transform="rotate(-18 340 900)">
        {[0, 1, 2, 3].map((i) => <g key={i}><Ink p={[[316 + i * 12, 760], [314 + i * 12, 640]]} w={4} s={7903 + i} c={C.wood} /><Fill p={[[306 + i * 12, 660], [314 + i * 12, 610], [326 + i * 12, 660]]} c={i % 2 ? K.cream : K.red} s={7907 + i} /></g>)}
        <SPart p={[[294, 740], [384, 740], [376, 1180], [302, 1180]]} c={C.felt} s={7911} w={4} />
        <DashRow a={[300, 800]} b={[380, 800]} n={4} s={7913} c={K.gold} />
      </g>}
      <Boots xs={[430, 570]} s={7915} />
      <SPart p={[[360, 1500], [494, 1500], [484, 1830], [378, 1830]]} c={K.cobaltD} s={7919} w={4.2} />
      <SPart p={mir([[360, 1500], [494, 1500], [484, 1830], [378, 1830]])} c={K.cobalt} s={7921} w={4.2} />
      <g transform={`translate(500 1700) scale(${b} ${1 + breath * 0.005}) translate(-500 -1700)`}>
        {/* red tunic with gold borders */}
        <SPart p={[[348, 850], [652, 850], [662, 1150], [692, 1524], [308, 1524], [338, 1150]]} c={K.red} s={7923} w={4.5} />
        <Fill p={[[560, 860], [650, 856], [660, 1150], [690, 1520], [600, 1520], [590, 1150]]} c={K.redD} s={7925} op={0.5} />
        <DashRow a={[312, 1508]} b={[688, 1508]} n={14} s={7927} c={K.gold} />
        {[420, 500, 580].map((x, i) => <Ink key={i} p={[[x, 1300], [x - 6, 1400], [x - 10, 1500]]} w={2.2} s={7929 + i} c={K.redD} />)}
        <SPart p={[[340, 1236], [660, 1236], [660, 1276], [340, 1276]]} c={K.gold} s={7933} w={3.5} />
        <Part p={[[420, 836], [500, 872], [580, 836], [590, 860], [500, 900], [410, 860]]} c={K.gold} s={7935} w={3} />
      </g>
      <g transform={`rotate(${tilt} 500 800)`}><YoutabHead ex={ex} /></g>
      <Arm sh={[352, 900]} pose={armL} c={K.redD} cuff={K.gold} skin={K.skinD} s={7941} l1={214} l2={196} w={84} prop={propL} />
      <Arm sh={[648, 900]} pose={armR} c={K.red} cuff={K.gold} s={7951} l1={214} l2={196} w={84} prop={propR} flip />
    </g>
  );
};

/* =============================== ALEXANDER =============================== */
const AL_FACE: Pt[] = [[384, 340], [368, 420], [366, 500], [376, 580], [398, 646], [436, 700], [476, 728], [500, 732], [524, 728], [564, 700], [602, 646], [624, 580], [634, 500], [632, 420], [616, 340], [560, 316], [500, 310], [440, 316]];
const AL_EAR: Pt[] = [[370, 450], [344, 440], [334, 492], [344, 540], [368, 552], [378, 538]];
const AL_NOSE: Pt[] = [[494, 412], [492, 470], [486, 530], [474, 566], [486, 584], [500, 590], [514, 584], [526, 566], [514, 530], [508, 470], [506, 412]];
// after the Alexander Mosaic (Pompeii): dark-brown tousled hair swept back from the brow, sideburns, wide intense eyes,
// white cuirass with red borders, a red sash and the Medusa head on the chest
const AL_HAIR_OUT: Pt[] = [[352, 520], [328, 430], [332, 330], [364, 240], [420, 184], [480, 168], [522, 190], [566, 156], [632, 178], [678, 250], [692, 350], [682, 450], [658, 530]];
const AL_HAIR_IN: Pt[] = [[640, 440], [616, 372], [560, 336], [500, 328], [446, 338], [400, 368], [372, 440]];
const AL_BURN: Pt[] = [[372, 470], [366, 560], [380, 640], [408, 664], [404, 580], [396, 480]];
const Gorgon: React.FC<{ x: number; y: number; r: number; s: number }> = ({ x, y, r, s }) => (
  <g>
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Ink key={i} p={[[x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7], [x + Math.cos(a + 0.2) * r * 1.05, y + Math.sin(a + 0.2) * r * 1.05], [x + Math.cos(a - 0.1) * r * 1.3, y + Math.sin(a - 0.1) * r * 1.3]]} w={6} s={s + i} c={K.redD} taper={0.3} />; })}
    <circle cx={x} cy={y} r={r * 0.78} fill={K.skinL} />
    <Fill p={Array.from({ length: 12 }, (_, i) => [x + Math.cos((i / 12) * Math.PI * 2) * r * 0.62, y - r * 0.18 + Math.sin((i / 12) * Math.PI * 2) * r * 0.36] as Pt)} c={C.hair} s={s + 20} />
    <circle cx={x - r * 0.25} cy={y + r * 0.05} r={r * 0.09} fill={K.ink} /><circle cx={x + r * 0.25} cy={y + r * 0.05} r={r * 0.09} fill={K.ink} />
    <Ink p={[[x - r * 0.2, y + r * 0.42], [x, y + r * 0.36], [x + r * 0.2, y + r * 0.42]]} w={2.4} s={s + 21} />
    <Ink p={Array.from({ length: 17 }, (_, i) => [x + Math.cos((i / 16) * Math.PI * 2) * r * 0.8, y + Math.sin((i / 16) * Math.PI * 2) * r * 0.8] as Pt)} w={3.4} s={s + 22} closed />
  </g>
);
export const AlexanderHead: React.FC<{ ex: Ex; s?: number }> = ({ ex, s = 8100 }) => {
  const J = jawMap(ex.jaw ?? 0, 600, 38), fl = ex.flare ?? 0;
  return (
    <g>
      <Part p={AL_EAR} c={K.skinD} s={s + 1} />
      <Part p={mir(AL_EAR)} c={K.skin} s={s + 3} />
      <Fill p={J(AL_FACE)} c={K.skin} s={s + 5} />
      <Fill p={J([[384, 340], [368, 420], [366, 500], [376, 580], [398, 646], [424, 600], [412, 500], [418, 410], [430, 340]])} c={K.skinD} s={s + 7} />
      <Fill p={[[590, 470], [622, 462], [626, 516], [594, 526]]} c={K.skinL} s={s + 9} />
      <Ink p={J(AL_FACE)} w={4.8} s={s + 11} closed />
      {/* strong jaw and cleft chin */}
      <Ink p={J([[418, 600], [440, 660], [476, 700]])} w={2.2} s={s + 13} c={K.fine} />
      <Ink p={J([[582, 600], [560, 660], [524, 700]])} w={2.2} s={s + 14} c={K.fine} />
      <Ink p={J([[500, 700], [498, 722]])} w={2.6} s={s + 15} c={K.fine} />
      <Part p={AL_NOSE} c={K.skin} s={s + 17} w={3.8} />
      <Fill p={[[510, 430], [516, 520], [526, 556], [514, 560], [506, 520]]} c={K.skinD} s={s + 19} />
      <Ink p={[[476 - fl * 5, 568], [486, 578], [494, 574]]} w={2.8} s={s + 21} />
      <Ink p={[[506, 574], [514, 578], [524 + fl * 5, 568]]} w={2.8} s={s + 22} />
      <Mouth x={500} y={646} w={40} ex={ex} s={s + 23} lip="#c0504a" />
      <Eye cx={446} cy={478} ex={ex} s={s + 31} rx0={21} bags={0} lash={8} />
      <Eye cx={554} cy={478} ex={ex} s={s + 41} rx0={21} bags={0} lash={8} />
      <Brow cx={446} y={432} side={-1} ex={ex} s={s + 51} L={42} w={15} c={C.hairD} />
      <Brow cx={554} y={432} side={1} ex={ex} s={s + 53} L={42} w={15} c={C.hairD} />
      {/* sideburns down to the jaw, a shadow of stubble */}
      {[AL_BURN, mir(AL_BURN)].map((b2, i) => <Fill key={i} p={J(b2)} c={C.hairD} s={s + 57 + i} jit={1} />)}
      <Dots x={392} y={600} w={216} h={110} n={34} s={s + 59} r={1.8} c="#b0584a" />
      {/* dark tousled hair swept back from the brow (Alexander Mosaic) */}
      <Fill p={[...barbs(AL_HAIR_OUT, 32, 18, s + 61), ...AL_HAIR_IN]} c={C.hair} s={s + 63} jit={1.1} />
      <Fill p={[[566, 156], [632, 178], [678, 250], [692, 350], [682, 450], [658, 530], [640, 440], [646, 340], [614, 240]]} c={C.hairD} s={s + 65} op={0.8} />
      <Ink p={[...barbs(AL_HAIR_OUT, 32, 18, s + 61), ...AL_HAIR_IN]} w={4} s={s + 67} closed />
      {[[500, 330, 470, 196], [524, 330, 566, 170], [548, 338, 628, 214], [464, 336, 412, 226], [430, 350, 364, 288], [584, 350, 670, 300], [410, 380, 346, 380], [600, 372, 676, 400]].map(([a, b2, c2, d], i) => (
        <Ink key={i} p={[[a, b2], [(a + c2) / 2 + (i % 2 ? 14 : -14), (b2 + d) / 2 - 10], [c2, d]]} w={2.8} s={s + 71 + i} c={C.hairL} taper={0.3} />
      ))}
      {/* wavy locks falling over the ears */}
      {[0, 1].map((i) => { const L: Pt[] = [[362, 420], [318, 520], [326, 640], [366, 676], [386, 570], [384, 470]]; return <Part key={i} p={i ? mir(L) : L} c={i ? C.hairD : C.hair} s={s + 81 + i} w={3.5} />; })}
    </g>
  );
};

export type AlP = { ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; wind?: number; lean?: number; t?: number };
export const AL_FOOT = 1890;
export const Alexander: React.FC<AlP> = ({ ex, armL = [-12, 8, "relax"], armR = [12, -8, "relax"], propL, propR, tilt = -7, breath = 0, wind = 0, lean = 0, t = 0 }) => {
  const b = 1 + breath * 0.01;
  const fl = (k: number) => wind * (60 + Math.sin(t * 2.3 + k) * 30);
  const flap: Pt[] = [[306, 862], [392, 850], [402, 962], [324, 986]];
  return (
    <g transform={`rotate(${lean} 500 1890)`}>
      {/* cobalt chlamys behind */}
      <Part p={[[300, 870], [700, 870], [760, 1100], [800 + fl(1) * 0.5, 1460], [760 + fl(2), 1700], [560 + fl(3), 1640], [400 + fl(4), 1560], [270, 1300]]} c={K.cobaltD} s={8201} w={4.5} />
      <Boots xs={[430, 570]} c={C.woodD} s={8203} />
      {/* bare legs, bronze greaves */}
      {[0, 1].map((i) => {
        const leg: Pt[] = [[384, 1440], [482, 1440], [474, 1700], [392, 1700]], g: Pt[] = [[382, 1630], [484, 1630], [474, 1830], [392, 1830]];
        return <g key={i}><SPart p={i ? mir(leg) : leg} c={i ? K.skin : K.skinD} s={8207 + i * 4} w={4} /><SPart p={i ? mir(g) : g} c={i ? C.bronze : C.bronzeD} s={8209 + i * 4} w={4} /></g>;
      })}
      {/* the neck (the first sheet had none: the head floated) */}
      <Part p={[[446, 640], [554, 640], [566, 900], [434, 900]]} c={K.skin} s={8217} w={4} />
      <Fill p={[[446, 640], [490, 640], [480, 760], [436, 900], [434, 900]]} c={K.skinD} s={8219} op={0.8} />
      <g transform={`translate(500 1700) scale(${b} ${1 + breath * 0.005}) translate(-500 -1700)`}>
        <SPart p={[[330, 1270], [670, 1270], [690, 1470], [310, 1470]]} c={K.red} s={8221} w={4} />
        {/* pteruges: linen strips */}
        {Array.from({ length: 9 }, (_, i) => { const x = 330 + i * 38; return <SPart key={i} p={[[x, 1280], [x + 36, 1280], [x + 36 + (i - 4) * 2, 1440], [x + (i - 4) * 2, 1440]]} c={i % 2 ? K.creamD : K.cream} s={8223 + i} w={3} />; })}
        {/* the white cuirass of the Alexander Mosaic: red borders, a red sash, the Medusa head on the chest */}
        <SPart p={[[320, 870], [680, 870], [672, 1060], [662, 1290], [338, 1290], [328, 1060]]} c="#ece4d4" s={8241} w={4.8} />
        <Fill p={[[580, 880], [676, 876], [668, 1060], [660, 1286], [600, 1286], [610, 1060]]} c="#c9bfae" s={8243} op={0.8} />
        <Ink p={[[330, 900], [420, 948], [500, 958], [580, 948], [670, 900]]} w={12} s={8244} c={K.red} taper={0.05} />
        <Ink p={[[336, 1250], [500, 1264], [664, 1250]]} w={12} s={8245} c={K.red} taper={0.05} />
        <Ink p={[[340, 1170], [500, 1186], [660, 1170]]} w={13} s={8247} c={K.red} taper={0.05} />
        {[[480, 1186, -1], [520, 1186, 1]].map(([x, y, d], i) => <Ink key={i} p={[[x, y], [x + d * 30, y + 40], [x + d * 10, y + 80]]} w={8} s={8248 + i} c={K.red} taper={0.2} />)}
        <Ink p={[[360, 892], [470, 1000], [580, 1110], [660, 1200]]} w={24} s={8250} c={K.redD} taper={0.02} />
        {[0.12, 0.3, 0.48, 0.66, 0.84].map((u, i) => <circle key={i} cx={360 + 300 * u} cy={892 + 308 * u} r={5} fill={K.gold} />)}
        <Gorgon x={452} y={1104} r={54} s={8253} />
      </g>
      <g transform={`rotate(${tilt} 500 800)`}><AlexanderHead ex={ex} /></g>
      <Arm sh={[318, 902]} pose={armL} c={K.skinD} skin={K.skinD} s={8301} l1={226} l2={206} w={94} prop={propL} />
      <Arm sh={[682, 902]} pose={armR} c={K.skin} s={8311} l1={226} l2={206} w={94} prop={propR} flip />
      {[flap, mir(flap)].map((p, i) => (
        <g key={i}>
          <Part p={p} c={i ? "#c9bfae" : "#ece4d4"} s={8321 + i * 4} w={3.5} />
          <Ink p={i ? mir([[312, 940], [398, 920]]) : [[312, 940], [398, 920]]} w={9} s={8322 + i * 4} c={K.red} taper={0.1} />
          <Ink p={i ? mir([[312, 900], [394, 884]]) : [[312, 900], [394, 884]]} w={2.4} s={8323 + i * 4} c="#9a8f80" />
        </g>
      ))}
    </g>
  );
};

/* =============================== THE SHEPHERD =============================== */
const SH_FACE: Pt[] = [[414, 310], [398, 390], [394, 480], [402, 570], [420, 650], [448, 722], [482, 766], [514, 770], [546, 734], [574, 664], [594, 576], [604, 480], [600, 390], [586, 310], [540, 292], [460, 292]];
const SH_EAR: Pt[] = [[402, 440], [350, 420], [334, 490], [350, 562], [394, 584], [406, 560]];
const SH_NOSE: Pt[] = [[494, 420], [502, 470], [518, 528], [546, 584], [554, 612], [532, 632], [502, 630], [478, 616], [484, 580], [482, 520], [480, 470], [482, 420]];
const SH_CAP: Pt[] = [[390, 342], [384, 262], [412, 200], [470, 174], [530, 174], [588, 200], [616, 262], [610, 342], [540, 326], [460, 326]];
export const ShepherdHead: React.FC<{ ex: Ex; s?: number }> = ({ ex, s = 8500 }) => {
  const J = jawMap(ex.jaw ?? 0, 640, 34);
  return (
    <g>
      <Part p={SH_EAR} c={K.skinD} s={s + 1} />
      <Part p={mir(SH_EAR)} c={K.skin} s={s + 3} />
      <Fill p={J(SH_FACE)} c={K.skin} s={s + 5} />
      <Fill p={J([[414, 310], [398, 390], [394, 480], [402, 570], [420, 650], [446, 610], [434, 500], [440, 400], [452, 310]])} c={K.skinD} s={s + 7} />
      <Ink p={J(SH_FACE)} w={4.4} s={s + 9} closed />
      {/* hollow cheeks, deep folds, forehead wrinkles, crow's feet */}
      <Ink p={J([[430, 560], [440, 620], [452, 676]])} w={2.4} s={s + 11} c={K.fine} />
      <Ink p={J([[570, 560], [560, 620], [550, 676]])} w={2.4} s={s + 12} c={K.fine} />
      {[0, 1, 2].map((i) => <Ink key={i} p={[[440, 362 + i * 14], [500, 354 + i * 14 + (i % 2) * 6], [560, 362 + i * 14]]} w={2} s={s + 13 + i} c={K.fine} />)}
      {[[408, 478, -1], [592, 478, 1]].map(([x, y, d], i) => [0, 1].map((k) => <Ink key={`${i}${k}`} p={[[x, y - 6 + k * 14], [x + d * 18, y - 12 + k * 22]]} w={1.8} s={s + 17 + i * 2 + k} c={K.fine} />))}
      {/* grey stubble and a thin chin tuft */}
      <Dots x={420} y={600} w={160} h={150} n={60} s={s + 21} r={2} c="#8e8088" />
      <Fill p={J([[476, 720], [470, 770], [490, 818], [500, 836], [512, 814], [528, 770], [524, 724], [500, 740]])} c={K.grey} s={s + 23} jit={1} />
      <Mouth x={506} y={690} w={36} ex={ex} s={s + 25} lip="#a85a4a" />
      {/* the long hooked nose, leaning to his left */}
      <Part p={SH_NOSE} c={K.skin} s={s + 31} w={4} />
      <Fill p={[[504, 440], [520, 520], [544, 580], [550, 606], [534, 614], [512, 540]]} c={K.skinD} s={s + 33} />
      <Ink p={[[484, 612], [494, 622], [506, 620]]} w={2.6} s={s + 35} />
      <Eye cx={452} cy={486} ex={ex} s={s + 41} rx0={17} bags={3} lash={6} />
      <Eye cx={552} cy={486} ex={ex} s={s + 51} rx0={17} bags={3} lash={6} />
      <Brow cx={450} y={440} side={-1} ex={ex} s={s + 61} L={40} w={18} c={K.grey} />
      <Brow cx={554} y={440} side={1} ex={ex} s={s + 63} L={40} w={18} c={K.grey} />
      {/* round brown felt cap */}
      <Part p={SH_CAP} c={C.felt} s={s + 71} w={4.5} />
      <Fill p={[[540, 326], [610, 342], [616, 262], [588, 200], [548, 182], [570, 262], [574, 330]]} c={C.feltD} s={s + 73} />
      <Ticks x={404} y={200} w={190} h={120} n={22} s={s + 75} len={8} ang={0.3} c={C.feltD} wd={1.8} />
    </g>
  );
};

export type ShP = { ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; hunch?: number; crook?: boolean };
export const SH_FOOT = 1890;
export const Shepherd: React.FC<ShP> = ({ ex, armL = [-8, 10, "relax"], armR = [-20, 80, "hold"], propL, propR, tilt = 6, breath = 0, hunch = 1, crook = true }) => {
  const b = 1 + breath * 0.01;
  const vest: Pt[] = [[364, 862], [452, 852], [444, 1300], [362, 1320], [356, 1100]];
  return (
    <g>
      {crook && <g>
        <SPart p={[[714, 420], [736, 420], [740, 1890], [712, 1890]]} c={C.wood} s={8601} w={3.5} />
        <Ink p={[[725, 440], [718, 340], [756, 286], [810, 300], [826, 360], [810, 392]]} w={24} s={8603} c={C.wood} taper={0.1} />
        <Ink p={[[725, 440], [718, 340], [756, 286], [810, 300], [826, 360], [810, 392]]} w={4} s={8605} c={K.ink} taper={0.1} />
        <Ticks x={716} y={600} w={20} h={1200} n={14} s={8607} len={10} ang={1.5} c={C.woodD} wd={2} />
      </g>}
      <Boots xs={[440, 560]} c={C.woodD} s={8611} />
      {/* thin legs in wrapped cloth */}
      {[0, 1].map((i) => {
        const leg: Pt[] = [[408, 1540], [482, 1540], [478, 1830], [414, 1830]];
        return <g key={i}><SPart p={i ? mir(leg) : leg} c={i ? K.cream : K.creamD} s={8615 + i * 3} w={3.8} />{[0, 1, 2, 3].map((k) => <Ink key={k} p={i ? mir([[412, 1590 + k * 60], [480, 1620 + k * 60]]) : [[412, 1590 + k * 60], [480, 1620 + k * 60]]} w={2} s={8621 + i * 4 + k} c={C.fleeceD} />)}</g>;
      })}
      <g transform={`rotate(${8 * hunch} 500 1540)`}>
        <Part p={[[462, 690], [542, 690], [552, 890], [452, 890]]} c={K.skin} s={8627} w={3.8} />
        <Ink p={[[484, 720], [480, 800], [470, 880]]} w={2} s={8629} c={K.fine} />
        <g transform={`translate(500 1700) scale(${b} ${1 + breath * 0.005}) translate(-500 -1700)`}>
          <SPart p={[[370, 860], [630, 860], [648, 1200], [668, 1560], [332, 1560], [352, 1200]]} c={C.tunic} s={8631} w={4.5} />
          {[420, 500, 580].map((x, i) => <Ink key={i} p={[[x, 1300], [x - 4, 1420], [x - 8, 1550]]} w={2.2} s={8633 + i} c={C.tunicD} />)}
          <Fill p={[[600, 1320], [640, 1316], [646, 1380], [604, 1384]]} c={C.tunicD} s={8637} />
          {/* sheepskin vest, open at the front */}
          <Part p={vest} c={C.fleeceD} s={8641} w={4} />
          <Part p={mir(vest)} c={C.fleece} s={8643} w={4} />
          {[vest, mir(vest)].map((v, i) => <Dots key={i} x={i ? 552 : 366} y={880} w={80} h={420} n={40} s={8645 + i} r={3} c={C.fleeceD} />)}
          <Ink p={[[350, 1232], [500, 1250], [650, 1232]]} w={10} s={8649} c="#b09060" taper={0.05} />
          <Ink p={[[520, 1246], [530, 1300], [520, 1340]]} w={7} s={8651} c="#b09060" />
        </g>
        <g transform={`rotate(${tilt} 500 800)`}><ShepherdHead ex={ex} /></g>
        <Arm sh={[374, 900]} pose={armL} c={C.tunicD} skin={K.skinD} s={8661} l1={206} l2={192} w={78} prop={propL} />
      </g>
      <Arm sh={[642, 940]} pose={armR} c={C.tunic} s={8671} l1={206} l2={192} w={78} prop={propR} flip />
    </g>
  );
};

/* =============================== extras (same box, fewer marks) =============================== */
// Macedonian phalangite: bronze Phrygian helmet with a red crest, cobalt round shield with the Vergina sun, long sarissa.
export const Hoplite: React.FC<{ s: number; t?: number; walk?: number; fall?: number; pike?: boolean; back?: boolean }> = ({ s, t = 0, walk = 0, fall = 0, pike = true, back }) => {
  const bob = walk ? Math.abs(Math.sin(t * 6 + s)) * 14 * walk : 0;
  return (
    <g transform={`translate(0 ${-bob}) rotate(${fall * 70} 500 1890)`}>
      {pike && <><Ink p={[[700, 1880], [716, -420]]} w={9} s={s} c={C.wood} taper={0.02} /><Fill p={[[704, -480], [730, -400], [702, -400]]} c={C.steel} s={s + 1} /></>}
      <Boots xs={[440, 560]} c={C.woodD} s={s + 3} />
      {[0, 1].map((i) => <SPart key={i} p={i ? mir([[400, 1460], [486, 1460], [478, 1830], [408, 1830]]) : [[400, 1460], [486, 1460], [478, 1830], [408, 1830]]} c={i ? C.bronze : C.bronzeD} s={s + 7 + i * 2} w={4} />)}
      <SPart p={[[350, 840], [650, 840], [676, 1480], [324, 1480]]} c={back ? K.cobaltD : K.cobalt} s={s + 11} w={4.5} />
      {!back && <><SPart p={[[360, 860], [640, 860], [632, 1250], [368, 1250]]} c={K.cream} s={s + 13} w={4} /><DashRow a={[370, 1230]} b={[630, 1230]} n={8} s={s + 15} c={K.gold} /></>}
      {/* face under the helmet (none from the back) */}
      {!back && <><Fill p={[[410, 360], [400, 520], [440, 640], [500, 670], [560, 640], [600, 520], [590, 360]]} c={K.skin} s={s + 17} /><circle cx={455} cy={470} r={9} fill={K.ink} /><circle cx={545} cy={470} r={9} fill={K.ink} /><Ink p={[[470, 580], [500, 590], [530, 580]]} w={3} s={s + 19} /></>}
      <Part p={[[372, 520], [364, 360], [400, 250], [470, 196], [560, 190], [620, 230], [640, 330], [630, 520], [592, 540], [590, 400], [500, 380], [410, 400], [408, 540]]} c={C.bronze} s={s + 21} w={4.5} />
      <Fill p={[[560, 200], [620, 230], [640, 330], [630, 520], [592, 540], [596, 400]]} c={C.bronzeD} s={s + 23} op={0.7} />
      <Ink p={[[420, 210], [500, 120], [600, 130], [660, 210]]} w={34} s={s + 25} c={K.red} taper={0.1} />
      {/* round shield on the left arm */}
      {!back && <g><circle cx={430} cy={1100} r={210} fill={C.bronzeD} /><circle cx={430} cy={1100} r={190} fill={K.cobalt} /><Star x={430} y={1100} r={110} s={s + 27} /><Ink p={Array.from({ length: 25 }, (_, i) => [430 + Math.cos((i / 24) * Math.PI * 2) * 200, 1100 + Math.sin((i / 24) * Math.PI * 2) * 200] as Pt)} w={4} s={s + 29} closed /></g>}
      {back && <g><circle cx={500} cy={1060} r={200} fill={C.bronzeD} opacity={0.9} /><Ink p={Array.from({ length: 25 }, (_, i) => [500 + Math.cos((i / 24) * Math.PI * 2) * 200, 1060 + Math.sin((i / 24) * Math.PI * 2) * 200] as Pt)} w={4} s={s + 29} closed /></g>}
    </g>
  );
};
// Persian soldier of Ariobarzan's band: red hood with flaps, black beard, wicker shield, spear or bow.
export const PersianSoldier: React.FC<{ s: number; t?: number; bow?: boolean; raise?: number }> = ({ s, t = 0, bow, raise = 0 }) => (
  <g transform={`translate(0 ${Math.sin(t * 1.9 + s) * 4})`}>
    {!bow && <><Ink p={[[700, 1880 - raise * 200], [716, -200 - raise * 200]]} w={9} s={s} c={C.wood} taper={0.02} /><Fill p={[[706, -260 - raise * 200], [730, -170 - raise * 200], [700, -170 - raise * 200]]} c={C.steel} s={s + 1} /></>}
    <Boots xs={[440, 560]} s={s + 3} />
    {[0, 1].map((i) => <SPart key={i} p={i ? mir([[392, 1460], [488, 1460], [480, 1830], [400, 1830]]) : [[392, 1460], [488, 1460], [480, 1830], [400, 1830]]} c={i ? K.cobalt : K.cobaltD} s={s + 7 + i * 2} w={4} />)}
    <SPart p={[[350, 840], [650, 840], [680, 1480], [320, 1480]]} c={K.red} s={s + 11} w={4.5} />
    <SPart p={[[330, 1230], [670, 1230], [670, 1270], [330, 1270]]} c={K.gold} s={s + 13} w={3} />
    <Fill p={[[412, 370], [402, 520], [440, 640], [500, 668], [560, 640], [598, 520], [588, 370]]} c={K.skin} s={s + 15} />
    <Fill p={[...barbs([[404, 520], [420, 640], [470, 720], [500, 740], [530, 720], [580, 640], [596, 520]], 14, 8, s + 17), [560, 560], [500, 590], [440, 560]]} c={K.beard} s={s + 19} />
    <circle cx={455} cy={470} r={9} fill={K.ink} /><circle cx={545} cy={470} r={9} fill={K.ink} />
    <Part p={[[380, 560], [366, 380], [400, 260], [470, 214], [540, 214], [604, 260], [636, 380], [620, 560], [596, 760], [580, 560], [580, 400], [500, 372], [420, 400], [420, 560], [404, 760]]} c={K.red} s={s + 21} w={4.5} />
    <Fill p={[[540, 220], [604, 260], [636, 380], [620, 560], [596, 760], [580, 560], [584, 400]]} c={K.redD} s={s + 23} op={0.7} />
    {/* wicker shield */}
    {!bow && <g><SPart p={[[300, 900], [560, 900], [570, 1380], [290, 1380]]} c="#c9a46a" s={s + 25} w={4.5} /><Ticks x={300} y={910} w={260} h={460} n={40} s={s + 27} len={14} ang={0} c="#8a6a3a" wd={2.2} /></g>}
    {bow && <g><Ink p={[[260, 700], [200, 900], [230, 1100], [200, 1300], [260, 1500]]} w={12} s={s + 29} c={C.woodD} /><Ink p={[[262, 700], [262, 1500]]} w={2} s={s + 31} c={K.cream} /></g>}
  </g>
);

/* =============================== props =============================== */
export const Boulder: React.FC<{ s: number; r?: number; spin?: number }> = ({ s, r = 160, spin = 0 }) => {
  const p: Pt[] = Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2, k = 0.78 + rnd(s + i) * 0.3; return [Math.cos(a) * r * k, Math.sin(a) * r * k * 0.86] as Pt; });
  return (
    <g transform={`rotate(${spin})`}>
      <Part p={p} c={C.rock} s={s} w={5} />
      <Fill p={p.map(([x, y]) => [x * 0.86 + r * 0.12, y * 0.86 + r * 0.1] as Pt).slice(0, 6)} c={C.rockD} s={s + 1} op={0.7} />
      <Fill p={[[-r * 0.5, -r * 0.5], [-r * 0.1, -r * 0.62], [-r * 0.05, -r * 0.4], [-r * 0.45, -r * 0.3]]} c={C.rockL} s={s + 2} />
      <Ink p={[[-r * 0.3, -r * 0.1], [-r * 0.05, r * 0.05], [r * 0.05, r * 0.3]]} w={3} s={s + 3} c={K.ink} />
      <Ink p={[[-r * 0.05, r * 0.05], [r * 0.25, -r * 0.05]]} w={2.2} s={s + 4} c={K.ink} />
      <Dots x={-r * 0.6} y={-r * 0.3} w={r * 1.1} h={r * 0.8} n={14} s={s + 5} r={2.4} c={C.rockD} />
    </g>
  );
};
export const Arrow: React.FC<{ s: number; len?: number }> = ({ s, len = 260 }) => (
  <g>
    <Ink p={[[-len / 2, 0], [len / 2, 0]]} w={5} s={s} c={C.wood} taper={0.02} />
    <Fill p={[[len / 2 + 30, 0], [len / 2 - 6, -12], [len / 2 - 6, 12]]} c={C.steel} s={s + 1} />
    <Fill p={[[-len / 2, 0], [-len / 2 + 46, -16], [-len / 2 + 30, 0], [-len / 2 + 46, 16]]} c={K.red} s={s + 2} />
  </g>
);
/* the akinakes (Persian short sword), grip at the origin, blade along +x */
export const Akinakes: React.FC<{ s?: number; glint?: number }> = ({ s = 8701, glint = 0 }) => (
  <g>
    <Part p={[[-70, -14], [0, -12], [0, 12], [-70, 14]]} c="#3a2418" s={s} w={3} />
    <Part p={[[-96, -20], [-70, -22], [-66, 22], [-96, 20]]} c={K.gold} s={s + 1} w={3} />
    <Part p={[[0, -34], [26, -22], [26, 22], [0, 34], [12, 0]]} c={K.gold} s={s + 2} w={3} />
    <Part p={[[26, -16], [330, -10], [400, 0], [330, 10], [26, 16]]} c={C.steel} s={s + 3} w={3.5} />
    <Ink p={[[40, -3], [340, -1]]} w={2.4} s={s + 4} c="#fff" op={0.8} />
    {glint > 0 && <g transform="translate(300 -4)" opacity={glint}><Fill p={[[0, -40], [8, -8], [40, 0], [8, 8], [0, 40], [-8, 8], [-40, 0], [-8, -8]]} c="#fff" s={s + 5} jit={0.2} /></g>}
  </g>
);
/* a spear held at the origin, point along +x (Ariobarzan's statue holds one) */
export const Spear: React.FC<{ s?: number; len?: number }> = ({ s = 8731, len = 1500 }) => {
  const a = -len * 0.35, b = len * 0.65;
  return (
    <g>
      <Ink p={[[a, 0], [b, 0]]} w={14} s={s} c={C.wood} taper={0.02} />
      <Fill p={[[b + 100, 0], [b - 4, -24], [b - 4, 24]]} c={C.steel} s={s + 1} />
      <Part p={[[b - 18, -15], [b + 4, -15], [b + 4, 15], [b - 18, 15]]} c={K.gold} s={s + 2} w={2.5} />
      <Fill p={[[a - 44, 0], [a, -13], [a, 13]]} c={K.gold} s={s + 3} />
    </g>
  );
};
/* a Persian recurve bow held at the grip (origin), limbs along ±y */
export const Bow: React.FC<{ s?: number; draw?: number }> = ({ s = 8711, draw = 0 }) => (
  <g>
    <Ink p={[[30, -300], [-30, -220], [-40, -80], [0, 0], [-40, 80], [-30, 220], [30, 300]]} w={13} s={s} c={C.woodD} taper={0.25} />
    <Ink p={[[30, -300], [30 + draw * 160, 0], [30, 300]]} w={2.2} s={s + 1} c={K.cream} taper={0} />
  </g>
);
/* the Achaemenid war banner: red cloth with a gold falcon on a tall pole */
export const Banner: React.FC<{ s?: number; t?: number; torn?: number }> = ({ s = 8721, t = 0, torn = 0 }) => {
  const w = (k: number) => Math.sin(t * 3 + k) * 16;
  return (
    <g>
      <Ink p={[[0, 0], [0, -900]]} w={12} s={s} c={C.wood} taper={0.02} />
      <Fill p={[[-30, -940], [0, -990], [30, -940], [60, -930], [0, -905], [-60, -930]]} c={K.gold} s={s + 1} />
      <Part p={[[6, -880], [300 + w(1), -870 + w(2) * 0.4], [320 + w(3) - torn * 60, -700], [290 + w(4), -540], [6, -560]]} c={K.red} s={s + 2} w={4} />
      <Fill p={[[110, -760], [160, -800], [200, -760], [230, -752], [160, -720], [90, -752]]} c={K.gold} s={s + 3} />
    </g>
  );
};
export { off };
