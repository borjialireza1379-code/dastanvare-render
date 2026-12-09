import React from "react";
import { K, Ink, Fill as Fill0, Part as Part0, Ticks, Dots, rnd, barbs } from "./ink70";
import type { Pt } from "./ink70";
import { Eye, Brow, Mouth, Arm, Hand } from "./cast";
import type { Ex, ArmPose } from "./cast";

// v72 horror cast, in the v71 hand-inked cel look but with today's faces. Four people only:
// ME (young woman, charcoal hoodie, long loose dark hair, a birthmark on the left of her neck),
// the GHOST (the same face, grey, fully black eyes, a dirty black chador, hunched),
// the BRIDE (her sister, white lace dress, bun and veil) and MOM (loose maroon scarf, cardigan).
// Local box as in v71: face centre ≈ (500, 470), shoulders ≈ 900, bust cut at 1700.

const dense = (p: Pt[], step = 60): Pt[] => {
  const out: Pt[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = l > 150 ? Math.ceil(l / step) : 1;
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  });
  return out;
};
export const Part: React.FC<React.ComponentProps<typeof Part0>> = (q) => <Part0 {...q} p={dense(q.p)} />;
export const Fill: React.FC<React.ComponentProps<typeof Fill0>> = (q) => <Fill0 {...q} p={dense(q.p)} />;
const mir = (p: Pt[]): Pt[] => p.map(([x, y]) => [1000 - x, y] as Pt);

export type Who = "me" | "ghost" | "reflect" | "bride" | "mom";
type Look = { skin: string; skinD: string; skinL: string; hair: string; lip: string; iris: string };
const LOOK: Record<Who, Look> = {
  me: { skin: "#e8b8a0", skinD: "#b47c69", skinL: "#f8d8c6", hair: "#1a1312", lip: "#a24e58", iris: "#4a3426" },
  reflect: { skin: "#c9a090", skinD: "#86584c", skinL: "#dcbcae", hair: "#0d0909", lip: "#6e2c34", iris: "#1a0d0a" },
  ghost: { skin: "#b4b0ab", skinD: "#6f6a66", skinL: "#cfcbc6", hair: "#0c0909", lip: "#463a3c", iris: "#000" },
  bride: { skin: "#efc2a8", skinD: "#bf8670", skinL: "#fcdecd", hair: "#3a2418", lip: "#c0465a", iris: "#5a3a22" },
  mom: { skin: "#d9a68c", skinD: "#a3705d", skinL: "#ecc4ae", hair: "#3b2c26", lip: "#94585a", iris: "#3e2a1e" },
};
export const CHADOR = "#141114", CHADOR_D = "#060506", HOODIE = "#2b2e38", HOODIE_D = "#1b1d25", SCARF = "#6c2a33", SCARF_D = "#4a1a22";
export const WHITE = "#efebe4", WHITE_D = "#c9c2b6";

const FACE: Pt[] = [[362, 330], [344, 400], [340, 470], [350, 550], [374, 618], [414, 684], [462, 726], [500, 738], [538, 726], [586, 684], [626, 618], [650, 550], [660, 470], [656, 400], [638, 330], [590, 272], [500, 252], [410, 272]];
const jawF = (j: number) => (p: Pt[]): Pt[] => p.map(([x, y]) => [x, y > 600 ? y + j * 46 * Math.min(1, (y - 600) / 130) : y] as Pt);
const HAIR_BACK: Pt[] = [[500, 196], [398, 212], [326, 276], [296, 380], [286, 520], [282, 700], [270, 880], [292, 1030], [366, 1060], [430, 940], [446, 760], [554, 760], [570, 940], [634, 1060], [708, 1030], [730, 880], [718, 700], [714, 520], [704, 380], [674, 276], [602, 212]];
const FRINGE: Pt[] = [[512, 246], [430, 256], [368, 300], [340, 372], [334, 460], [352, 430], [376, 370], [430, 318], [500, 300], [548, 296], [612, 322], [650, 382], [664, 450], [670, 380], [648, 300], [588, 256]];
const NECK: Pt[] = [[452, 680], [448, 790], [440, 852], [560, 852], [552, 790], [548, 680]];
export const MARK: Pt[] = [[530, 760], [546, 752], [560, 760], [562, 776], [550, 786], [534, 784], [526, 772]];

/* a fully black eye: no white, no glint, a bruise under it and thin dark veins */
const BlackEye: React.FC<{ cx: number; cy: number; open: number; s: number }> = ({ cx, cy, open, s }) => {
  const ry = 20 * Math.max(0.15, open) + 2;
  return (
    <g>
      <ellipse cx={cx} cy={cy + 6} rx={36} ry={ry + 14} fill="#2a1c22" opacity={0.55} />
      {[0, 1, 2, 3].map((i) => { const a = -0.4 + i * 1.1 + rnd(s + i) * 0.4, r0 = 30, r1 = 52 + rnd(s + i + 9) * 16; return <Ink key={i} p={[[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.7], [cx + Math.cos(a + 0.2) * (r0 + r1) / 2, cy + Math.sin(a + 0.2) * (r0 + r1) / 2 * 0.7], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.7]]} w={1.8} s={s + i * 3} c="#3a2430" taper={0.4} />; })}
      <ellipse cx={cx} cy={cy} rx={28} ry={ry} fill="#030203" />
      <Ink p={[[cx - 34, cy + 2], [cx - 14, cy - ry - 3], [cx + 14, cy - ry - 3], [cx + 35, cy]]} w={7} s={s + 20} taper={0.3} />
      <Ink p={[[cx - 26, cy + ry - 1], [cx, cy + ry + 4], [cx + 26, cy + ry - 1]]} w={2.4} s={s + 21} c="#1a0d10" />
    </g>
  );
};

/* loose strands: a few hand-drawn hairs drifting over the face and shoulders */
const strands = (n: number, seed: number, c: string) =>
  Array.from({ length: n }, (_, i) => {
    const side = i % 2 ? 1 : -1, x0 = 500 + side * (40 + rnd(seed + i) * 110), y0 = 258 + rnd(seed + i + 5) * 30;
    const p: Pt[] = [[x0, y0], [x0 + side * (20 + rnd(seed + i + 7) * 50), y0 + 120 + rnd(seed + i + 3) * 80], [x0 + side * (rnd(seed + i + 11) * 90 - 10), y0 + 260 + rnd(seed + i + 13) * 200], [x0 + side * (40 + rnd(seed + i + 17) * 120), y0 + 420 + rnd(seed + i + 19) * 260]];
    return <Ink key={i} p={p} w={2.6 + rnd(seed + i + 23) * 2.4} s={seed + i * 7} c={c} taper={0.3} wob={2} />;
  });

export const Head: React.FC<{ who: Who; ex: Ex; black?: boolean; messy?: number; mark?: boolean; turn?: number }> = ({ who, ex, black, messy = 0, mark, turn = 0 }) => {
  const L = LOOK[who];
  const J = jawF(ex.jaw ?? 0);
  const S = who === "ghost" ? 3000 : who === "bride" ? 3400 : who === "mom" ? 3800 : 2600;
  const veiled = who === "ghost" || who === "mom";
  const showMark = mark ?? (who === "me" || who === "ghost" || who === "reflect");
  const blk = black ?? who === "ghost";
  const eo = (side: number) => turn * side * 6; // a slight three-quarter turn moves the features
  return (
    <g>
      {/* behind the head: hair / bun + veil / chador hood / scarf */}
      {who === "bride" && <Fill p={[[500, 170], [356, 214], [258, 400], [196, 800], [150, 1400], [850, 1400], [804, 800], [742, 400], [644, 214]]} c="#f6f2ea" s={S + 1} op={0.32} />}
      {(who === "me" || who === "reflect") && <Part p={HAIR_BACK} c={L.hair} s={S + 2} w={4} />}
      {who === "bride" && <><Part p={HAIR_BACK.map(([x, y]) => [x, Math.min(y, 520)] as Pt)} c={L.hair} s={S + 3} /><circle cx={500} cy={206} r={74} fill={L.hair} /><Ink p={Array.from({ length: 14 }, (_, i) => [500 + Math.cos(i * 0.48) * 74, 206 + Math.sin(i * 0.48) * 74] as Pt)} w={4} s={S + 4} closed /></>}
      {veiled && <Part p={[[500, 160], [372, 180], [292, 250], [254, 380], [244, 560], [240, 760], [228, 900], [772, 900], [760, 760], [756, 560], [746, 380], [708, 250], [628, 180]]} c={who === "ghost" ? CHADOR : SCARF} s={S + 5} w={4.5} />}
      {who === "mom" && <Dots x={270} y={200} w={460} h={680} n={70} s={S + 6} r={4} c="#a8545e" />}
      {who === "ghost" && <Fill p={[[300, 520], [330, 640], [290, 760], [250, 700]]} c="#2a2420" s={S + 7} op={0.6} />}
      {/* neck + birthmark */}
      <Part p={NECK} c={L.skin} s={S + 10} w={4} />
      <Fill p={[[452, 690], [548, 690], [550, 740], [500, 760], [450, 740]]} c={L.skinD} s={S + 11} op={0.8} />
      {showMark && <Fill p={MARK} c={who === "ghost" ? "#3a2420" : "#6a3626"} s={S + 12} op={0.9} />}
      {/* the face */}
      <Fill p={J(FACE)} c={L.skin} s={S + 20} />
      <Fill p={J([[362, 330], [344, 400], [340, 470], [350, 550], [374, 618], [414, 684], [430, 640], [392, 560], [384, 440], [400, 340]])} c={L.skinD} s={S + 21} op={0.7} />
      <Fill p={[[580, 520], [630, 512], [640, 560], [596, 570]]} c={L.skinL} s={S + 22} op={0.7} />
      {who !== "ghost" && who !== "reflect" && <><ellipse cx={404} cy={584} rx={40} ry={20} fill="#e06f72" opacity={0.2} /><ellipse cx={596} cy={584} rx={40} ry={20} fill="#e06f72" opacity={0.2} /></>}
      {who === "ghost" && <><Fill p={[[400, 300], [470, 290], [460, 340], [410, 350]]} c="#8f8a85" s={S + 23} op={0.6} /><Dots x={380} y={540} w={240} h={140} n={26} s={S + 24} r={2} c="#5d5652" /></>}
      <Ink p={J(FACE)} w={4.4} s={S + 25} closed />
      {who === "mom" && <><Ink p={[[424, 352], [500, 344], [576, 352]]} w={2} s={S + 26} c={K.fine} /><Ink p={J([[452, 596], [436, 650]])} w={2.2} s={S + 27} c={K.fine} /><Ink p={J([[548, 596], [564, 650]])} w={2.2} s={S + 28} c={K.fine} /></>}
      {/* eyes, brows, nose, mouth */}
      <g transform={`translate(${eo(1)} 0)`}>
        {blk ? (
          <><BlackEye cx={438} cy={466} open={ex.open} s={S + 30} /><BlackEye cx={562} cy={466} open={ex.open} s={S + 40} /></>
        ) : (
          <><Eye cx={438} cy={466} ex={ex} s={S + 30} rx0={25} bags={who === "mom" ? 1 : 0} lash={who === "bride" ? 10 : 8} wc="#efe9e2" iris={L.iris} /><Eye cx={562} cy={466} ex={ex} s={S + 40} rx0={25} bags={who === "mom" ? 1 : 0} lash={who === "bride" ? 10 : 8} wc="#efe9e2" iris={L.iris} /></>
        )}
        {who === "reflect" && <><ellipse cx={438} cy={472} rx={40} ry={30} fill="#1a0f14" opacity={0.35} /><ellipse cx={562} cy={472} rx={40} ry={30} fill="#1a0f14" opacity={0.35} /></>}
        <Brow cx={440} y={418} side={-1} ex={ex} s={S + 50} L={36} w={11} c="#2a1816" pale />
        <Brow cx={560} y={418} side={1} ex={ex} s={S + 52} L={36} w={11} c="#2a1816" pale />
        <Fill p={[[514, 500], [524, 556], [512, 576], [500, 560]]} c={L.skinD} s={S + 55} op={0.6} />
        <Ink p={[[504, 486], [512, 548], [520, 572], [506, 584]]} w={3} s={S + 56} c={K.fine} />
        <Ink p={[[478, 580], [488, 588], [498, 584]]} w={2.6} s={S + 57} />
        <Mouth x={500} y={646} w={34} ex={ex} s={S + 60} lip={L.lip} />
      </g>
      {/* in front: fringe, chador / scarf rim, tiara */}
      {(who === "me" || who === "reflect") && <Part p={FRINGE} c={L.hair} s={S + 70} w={4} />}
      {who === "bride" && <><Part p={[[512, 248], [430, 258], [370, 300], [346, 360], [380, 320], [440, 292], [500, 286], [560, 292], [620, 320], [654, 360], [630, 300], [580, 258]]} c={L.hair} s={S + 71} w={3.6} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={430 + i * 23} cy={258 - Math.sin((i / 6) * Math.PI) * 14} r={6} fill="#e8eef4" />)}</>}
      {who === "mom" && <Part p={[[512, 262], [440, 268], [390, 300], [420, 296], [470, 286], [530, 288], [580, 300], [610, 300], [570, 270]]} c={L.hair} s={S + 72} w={3} />}
      {veiled && <><Ink p={[[318, 700], [316, 560], [324, 420], [368, 314], [440, 262], [500, 252], [560, 262], [632, 314], [676, 420], [684, 560], [682, 700]]} w={who === "ghost" ? 50 : 40} s={S + 73} c={who === "ghost" ? CHADOR : SCARF} taper={0.08} wob={3} /><Ink p={[[340, 690], [338, 560], [346, 430], [386, 330], [450, 282], [500, 274], [550, 282], [614, 330], [654, 430], [662, 560], [660, 690]]} w={4} s={S + 74} taper={0.08} /></>}
      {who === "mom" && <Ticks x={330} y={260} w={340} h={60} n={10} s={S + 75} len={12} ang={0.4} c="#a8545e" wd={3} />}
      {who === "ghost" && <>{strands(7, S + 80, L.hair)}<Fill p={[[360, 300], [420, 270], [400, 330], [370, 380]]} c={L.hair} s={S + 81} /><Fill p={[[640, 300], [590, 276], [610, 336], [632, 372]]} c={L.hair} s={S + 82} /></>}
      {messy > 0 && strands(Math.round(messy * 9), S + 90, L.hair)}
    </g>
  );
};

/* the whole person, bust (and the ghost's full drape) */
export type PersonP = { who: Who; ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; hunch?: number; black?: boolean; messy?: number; frontR?: boolean; mark?: boolean };
const SH_L: Pt = [316, 940], SH_R: Pt = [684, 940];
export const ARM_L1 = 200, ARM_L2 = 185;
export const shoulder = (side: "L" | "R") => (side === "L" ? SH_L : SH_R);
export const Person: React.FC<PersonP> = ({ who, ex, armL = [-10, 6, "relax"], armR = [10, -6, "relax"], propL, propR, tilt = 0, breath = 0, hunch = 0, black, messy, frontR, mark }) => {
  const L = LOOK[who];
  const b = 1 + breath * 0.012;
  const S = who === "ghost" ? 4000 : who === "bride" ? 4400 : who === "mom" ? 4800 : 4200;
  const sleeve = who === "bride" ? WHITE : who === "mom" ? "#7a6a58" : who === "ghost" ? CHADOR : HOODIE;
  const arm = (side: "L" | "R", pose: ArmPose, prop?: React.ReactNode) => (
    <Arm sh={side === "L" ? SH_L : SH_R} pose={pose} c={sleeve} skin={side === "L" ? L.skinD : L.skin} s={S + (side === "L" ? 60 : 80)} l1={ARM_L1} l2={ARM_L2} w={84} prop={prop} flip={side === "R"} />
  );
  const TORSO: Pt[] = [[500, 850], [420, 856], [350, 876], [298, 920], [266, 1000], [250, 1150], [244, 1350], [240, 1720], [760, 1720], [756, 1350], [750, 1150], [734, 1000], [702, 920], [650, 876], [580, 856]];
  let body: React.ReactNode;
  if (who === "ghost") {
    const D: Pt[] = [[500, 820], [380, 830], [280, 900], [214, 1060], [178, 1320], [150, 1640], [120, 1880], [880, 1880], [850, 1640], [822, 1320], [786, 1060], [720, 900], [620, 830]];
    body = (
      <>
        <Part p={D} c={CHADOR} s={S + 1} w={4.5} />
        <Fill p={[[214, 1060], [178, 1320], [150, 1640], [120, 1880], [330, 1880], [300, 1500], [290, 1150]]} c={CHADOR_D} s={S + 2} />
        {[[300, 1300, 70], [640, 1500, 90], [420, 1760, 80], [720, 1100, 50], [520, 1200, 40]].map(([x, y, r], i) => <Fill key={i} p={Array.from({ length: 8 }, (_, k) => [x + Math.cos(k * 0.785) * r * (0.7 + rnd(S + i * 9 + k) * 0.5), y + Math.sin(k * 0.785) * r * 0.6] as Pt)} c="#3b3026" s={S + 10 + i} op={0.45} />)}
        <Ink p={barbs([[120, 1880], [500, 1890], [880, 1880]], 30, 26, S + 20)} w={4} s={S + 21} c={CHADOR_D} />
        <Ink p={[[440, 900], [400, 1200], [380, 1600]]} w={2.4} s={S + 22} c="#2c2629" />
        <Ink p={[[580, 900], [620, 1250], [650, 1650]]} w={2.4} s={S + 23} c="#2c2629" />
      </>
    );
  } else if (who === "bride") {
    body = (
      <>
        <Part p={TORSO} c={WHITE} s={S + 1} w={4} />
        <Fill p={[[298, 920], [266, 1000], [250, 1150], [244, 1350], [240, 1720], [380, 1720], [360, 1200]]} c={WHITE_D} s={S + 2} op={0.8} />
        <Dots x={280} y={900} w={440} h={700} n={90} s={S + 3} r={3} c="#cfc6b8" />
        <Ink p={[[400, 870], [500, 960], [600, 870]]} w={3} s={S + 4} c="#b9ae9e" />
      </>
    );
  } else if (who === "mom") {
    body = (
      <>
        <Part p={TORSO} c="#3b3434" s={S + 1} w={4} />
        <Part p={[[350, 876], [298, 920], [266, 1000], [250, 1150], [244, 1350], [240, 1720], [440, 1720], [430, 1300], [420, 1000], [440, 880]]} c="#7a6a58" s={S + 2} w={4} />
        <Part p={mir([[350, 876], [298, 920], [266, 1000], [250, 1150], [244, 1350], [240, 1720], [440, 1720], [430, 1300], [420, 1000], [440, 880]])} c="#8a7a66" s={S + 3} w={4} />
        <Part p={[[380, 860], [330, 1000], [360, 1240], [420, 1200], [430, 960]]} c={SCARF} s={S + 4} w={3.6} />
        <Part p={mir([[380, 860], [330, 1000], [360, 1240], [420, 1200], [430, 960]])} c={SCARF_D} s={S + 5} w={3.6} />
      </>
    );
  } else {
    body = (
      <>
        <Part p={TORSO} c={HOODIE} s={S + 1} w={4.5} />
        <Fill p={[[298, 920], [266, 1000], [250, 1150], [244, 1350], [240, 1720], [370, 1720], [350, 1200], [340, 980]]} c={HOODIE_D} s={S + 2} />
        <Part p={[[380, 800], [336, 860], [360, 912], [440, 944], [500, 950], [560, 944], [640, 912], [664, 860], [620, 800], [560, 838], [500, 848], [440, 838]]} c={HOODIE_D} s={S + 3} w={4} />
        <Ink p={[[466, 940], [470, 1080], [462, 1130]]} w={4} s={S + 4} c="#b8b4ac" />
        <Ink p={[[534, 940], [530, 1090], [538, 1140]]} w={4} s={S + 5} c="#b8b4ac" />
        <Ink p={[[330, 1460], [500, 1480], [670, 1460]]} w={2.6} s={S + 6} c="#14151b" />
      </>
    );
  }
  const armRN = who === "ghost" ? null : arm("R", armR, propR);
  return (
    <g>
      <g transform={`translate(500 1700) scale(${b} ${1 + breath * 0.006}) translate(-500 -1700)`}>
        {body}
        {who !== "ghost" && arm("L", armL, propL)}
        {who === "ghost" && propR}
        {!frontR && armRN}
      </g>
      <g transform={`translate(0 ${hunch * 120}) rotate(${tilt + hunch * 14} 500 820)`}><Head who={who} ex={ex} black={black} messy={messy} mark={mark} /></g>
      {frontR && armRN}
    </g>
  );
};

/* a pale bony hand clutching the chador at the chest (the ghost's only visible hand) */
export const GhostHand: React.FC<{ x: number; y: number; r?: number; sc?: number }> = ({ x, y, r = 170, sc = 1.1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${sc})`}><Hand k="fist" c="#a9a49f" s={4991} /></g>
);

/* the lower legs, hanging: sweatpants and grey socks, toes pointing down (local: knees at y 0) */
export const Legs: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[[400, -1], [600, 1]].map(([x, d], i) => {
      const sw = Math.sin(t * 1.3 + i * 1.7) * 10;
      return (
        <g key={i} transform={`rotate(${sw * 0.3} ${x} 0)`}>
          <Part p={[[x - 66, -40], [x - 60, 300], [x - 52, 420], [x + 52, 420], [x + 60, 300], [x + 66, -40]]} c={HOODIE} s={5100 + i * 10} w={4.5} />
          <Ink p={[[x - 50, 380], [x, 392], [x + 50, 380]]} w={3} s={5101 + i * 10} c="#14151b" />
          <Part p={[[x - 50, 410], [x - 56, 520], [x - 36 * d, 610], [x + 4 * d, 650], [x + 40 * d, 620], [x + 54, 520], [x + 50, 410]]} c="#cbc6be" s={5102 + i * 10} w={4} />
          <Ink p={[[x - 46, 470], [x + 46, 470]]} w={2.2} s={5103 + i * 10} c="#8f8a82" />
        </g>
      );
    })}
  </g>
);

/* ---------------- props ---------------- */
export const Magnifier: React.FC<{ r?: number; children?: React.ReactNode; id: string }> = ({ r = 180, children, id }) => (
  <g>
    <clipPath id={id}><circle cx={0} cy={0} r={r} /></clipPath>
    <g clipPath={`url(#${id})`}><circle r={r} fill="#d8d2c6" />{children}<ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.35} ry={r * 0.14} fill="#fff" opacity={0.18} transform={`rotate(-30 ${-r * 0.35} ${-r * 0.4})`} /></g>
    <circle r={r + 12} fill="none" stroke="#1c1b1f" strokeWidth={26} />
    <circle r={r + 12} fill="none" stroke="#5c5a62" strokeWidth={6} />
    <Part p={[[r * 0.74, r * 0.74], [r * 0.82, r * 0.66], [r * 1.9, r * 1.74], [r * 1.78, r * 1.86]]} c="#22201f" s={5201} w={4} />
  </g>
);

/* the mourning portrait: my photo in a dark frame with the black ribbon across its corner */
export const Ribbon: React.FC<{ s?: number; light?: number }> = ({ light = 1 }) => (
  <g>
    <rect x={-150} y={-200} width={300} height={400} fill="#1a1210" />
    <clipPath id="ribbonIn"><rect x={-126} y={-176} width={252} height={352} /></clipPath>
    <g clipPath="url(#ribbonIn)">
      <rect x={-126} y={-176} width={252} height={352} fill="#5e6a72" />
      <g transform="translate(0 210) scale(0.34) translate(-500 -1700)"><Person who="me" ex={{ brow: -0.2, open: 0.7, look: [0, 0], mouth: "smile" }} /></g>
      <rect x={-126} y={-176} width={252} height={352} fill="#d8c8a0" opacity={0.12} />
    </g>
    <Ink p={[[-150, -200], [150, -200], [150, 200], [-150, 200]]} w={6} s={5301} closed />
    <path d="M40 -200 L150 -200 L150 -90 Z" fill="#050405" />
    <path d="M70 -200 L150 -200 L150 -120 Z" fill="#1a1a1e" />
    {light < 1 && <rect x={-150} y={-200} width={300} height={400} fill="#000" opacity={1 - light} />}
  </g>
);

/* the wedding photo, 800 × 1100 (white border). dev = how far it has developed; ghost = the extra woman; turn = her head toward us */
export const WeddingPhoto: React.FC<{ dev?: number; ghost?: number; look?: number; t: number; id: string }> = ({ dev = 1, ghost = 1, look = 0, t, id }) => (
  <g>
    <rect x={0} y={0} width={800} height={1100} fill="#ece7dc" />
    <clipPath id={id}><rect x={34} y={34} width={732} height={900} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <rect x={34} y={34} width={732} height={900} fill="#3a2a22" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={60 + rnd(5400 + i) * 700} cy={60 + rnd(5440 + i) * 420} r={18 + rnd(5480 + i) * 30} fill="#f2c878" opacity={0.18 + rnd(5500 + i) * 0.2} />)}
      <rect x={34} y={620} width={732} height={320} fill="#2a1d18" />
      {/* a guest's shoulder on the left, out of focus */}
      <g filter="url(#dof7)"><Part p={[[30, 700], [120, 640], [210, 660], [250, 940], [30, 940]]} c="#16141a" s={5520} /></g>
      {/* the extra woman, hunched behind the bride's right shoulder */}
      <g opacity={ghost}>
        <g transform="translate(600 1080) scale(0.5) translate(-500 -1700)">
          <Person who="ghost" hunch={0.5} ex={{ brow: 0.1, open: look > 0.5 ? 1 : 0.35, look: [look * -0.4, 0.6 - look * 0.6], mouth: "line" }} propR={<GhostHand x={560} y={1060} />} />
        </g>
      </g>
      <g transform="translate(390 1100) scale(0.6) translate(-500 -1700)">
        <Person who="bride" ex={{ brow: -0.2, open: 0.6, look: [0, 0], mouth: "grin", jaw: 0.1 }} armL={[-8, 40, "hold"]} armR={[8, -40, "hold"]}
          propR={<g>{[[-30, 30], [10, 10], [40, 40], [0, 50], [-20, 70], [30, 70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={22} fill={i % 2 ? "#f4f0ec" : "#e6c9cc"} stroke={K.ink} strokeWidth={3} />)}</g>} />
      </g>
      <rect x={34} y={34} width={732} height={900} fill="#e8c890" opacity={0.12} style={{ mixBlendMode: "multiply" }} />
      {/* not developed yet: the paper is still white */}
      <rect x={34} y={34} width={732} height={900} fill="#ece7dc" opacity={Math.pow(1 - dev, 1.4)} />
    </g>
    <Ink p={[[34, 34], [766, 34], [766, 934], [34, 934]]} w={2} s={5530} closed c="#9a958c" />
  </g>
);
