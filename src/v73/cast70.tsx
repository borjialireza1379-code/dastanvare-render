import React from "react";
import { K, Ink, Fill, Part, Ticks, Dots, DashRow, Medallion, barbs, rnd } from "./ink70";
import type { Pt } from "./ink70";

// v70 cast beyond the hook (Babak/Caliph/Hand live in Hook.tsx): posable arms, Afshin, Sahl, extras, the elephant.
// Local box convention (same as Babak): face centre ≈ (500, 480), neck ≈ 760, feet ≈ 1890.

export type ExT = { brow: number; open: number; look: [number, number]; mouth: "line" | "clench" | "grin" | "smirk" | "open" | "frown"; browUp?: number; shock?: boolean };

/* ---------- a posable arm: shoulder + two angles (deg; 0 = straight down, 90 = to the viewer's right, 180 = up) ---------- */
export const cap = (a: Pt, b: Pt, w: number): Pt[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ux = dx / l, uy = dy / l;
  const out: Pt[] = [[a[0] + nx * w * 0.5, a[1] + ny * w * 0.5]];
  for (let i = 0; i <= 6; i++) { const g = Math.PI * (i / 6); out.push([b[0] + nx * w * 0.5 * Math.cos(g) + ux * w * 0.5 * Math.sin(g), b[1] + ny * w * 0.5 * Math.cos(g) + uy * w * 0.5 * Math.sin(g)]); }
  out.push([a[0] - nx * w * 0.5, a[1] - ny * w * 0.5]);
  return out;
};
const dir = (deg: number): Pt => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
export type ArmPose = [number, number, ("fist" | "open" | "point" | "hold")?];
export const Arm: React.FC<{ sh: Pt; pose: ArmPose; c: string; skin?: string; s: number; l1?: number; l2?: number; w?: number; prop?: React.ReactNode }> = ({ sh, pose, c, skin = K.skin, s, l1 = 250, l2 = 230, w = 92, prop }) => {
  const [a1, a2, hand = "fist"] = pose;
  const d1 = dir(a1), d2 = dir(a1 + a2);
  const el: Pt = [sh[0] + d1[0] * l1, sh[1] + d1[1] * l1], wr: Pt = [el[0] + d2[0] * l2, el[1] + d2[1] * l2];
  const hc: Pt = [wr[0] + d2[0] * 34, wr[1] + d2[1] * 34];
  const ang = (Math.atan2(d2[1], d2[0]) * 180) / Math.PI - 90;
  return (
    <g>
      <Part p={cap(sh, el, w)} c={c} s={s} w={4.5} />
      <Part p={cap(el, wr, w * 0.86)} c={c} s={s + 3} w={4.5} />
      {prop && <g transform={`translate(${hc[0]} ${hc[1]}) rotate(${ang})`}>{prop}</g>}
      <g transform={`translate(${hc[0]} ${hc[1]}) rotate(${ang})`}>
        {hand === "open" ? (
          <>
            <Part p={[[-34, -24], [-40, 20], [-30, 64], [-14, 80], [0, 66], [10, 84], [24, 70], [36, 60], [44, 20], [34, -24]]} c={skin} s={s + 5} w={3.5} />
            {[-18, 0, 18].map((x, i) => <Ink key={i} p={[[x, 40], [x + 2, 66]]} w={2} s={s + 9 + i} c={K.fine} taper={0.4} />)}
          </>
        ) : hand === "point" ? (
          <>
            <Part p={[[-32, -24], [-36, 30], [0, 46], [34, 30], [32, -24]]} c={skin} s={s + 5} w={3.5} />
            <Part p={cap([6, 30], [10, 110], 22)} c={skin} s={s + 7} w={3} />
          </>
        ) : (
          <>
            <Part p={[[-34, -26], [-40, 22], [-14, 50], [20, 50], [40, 22], [34, -26]]} c={skin} s={s + 5} w={3.5} />
            {[-16, 2, 20].map((x, i) => <Ink key={i} p={[[x - 6, 30], [x, 38], [x + 6, 30]]} w={2} s={s + 11 + i} c={K.fine} />)}
          </>
        )}
      </g>
    </g>
  );
};

/* ---------- shared face parts ---------- */
export const EyeT: React.FC<{ cx: number; cy: number; ex: ExT; s: number; bags?: number; rx0?: number }> = ({ cx, cy, ex, s, bags = 1, rx0 = 30 }) => {
  const shock = !!ex.shock, rx = shock ? rx0 + 8 : rx0, ry = (shock ? 30 : 15) * ex.open;
  return (
    <g>
      {ex.open > 0.12 ? (
        <>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={K.lilac} />
          <clipPath id={`et${s}`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
          <circle cx={cx + ex.look[0] * rx * 0.45} cy={cy + ex.look[1] * ry * 0.4} r={shock ? 3.5 : 7.5} fill={K.ink} clipPath={`url(#et${s})`} />
          <Ink p={[[cx - rx - 5, cy + 3], [cx - rx * 0.5, cy - ry - 2], [cx + rx * 0.4, cy - ry - 3], [cx + rx + 5, cy]]} w={shock ? 5 : 7} s={s + 2} taper={0.3} />
        </>
      ) : <Ink p={[[cx - rx - 5, cy + 2], [cx, cy + 7], [cx + rx + 5, cy + 1]]} w={7} s={s + 2} taper={0.3} />}
      {Array.from({ length: bags }, (_, i) => <Ink key={i} p={[[cx - rx + 8, cy + Math.max(ry, 6) + 9 + i * 10], [cx, cy + Math.max(ry, 6) + 15 + i * 11], [cx + rx - 6, cy + Math.max(ry, 6) + 8 + i * 10]]} w={2.3} s={s + 10 + i} c={K.fine} />)}
    </g>
  );
};
export const BrowT: React.FC<{ side: 1 | -1; ex: ExT; s: number; c?: string; w?: number; y?: number }> = ({ side, ex, s, c = K.beard, w = 15, y = 400 }) => {
  const up = (side === 1 ? ex.browUp ?? 0 : 0) * 24;
  const inner: Pt = [side === -1 ? 466 : 534, y + 12 + ex.brow * 20 - up], mid: Pt = [side === -1 ? 420 : 580, y - 4 + ex.brow * 5 - up * 1.2 - (ex.shock ? 18 : 0)], outer: Pt = [side === -1 ? 372 : 628, y + 4 - ex.brow * 8 - up * 0.6 - (ex.shock ? 14 : 0)];
  return <Ink p={side === -1 ? [outer, mid, inner] : [inner, mid, outer]} w={w} s={s} c={c} taper={0.32} press={0.3} />;
};
export const MouthT: React.FC<{ ex: ExT; s: number; y?: number; sc?: number }> = ({ ex, s, y = 650, sc = 1 }) => {
  const T = (p: Pt[]) => p.map(([x, yy]) => [500 + (x - 500) * sc, y + (yy - 650) * sc] as Pt);
  if (ex.mouth === "line") return <Ink p={T([[456, 654], [500, 650], [544, 655]])} w={5} s={s} />;
  if (ex.mouth === "frown") return <Ink p={T([[456, 664], [500, 650], [544, 664]])} w={5} s={s} />;
  if (ex.mouth === "smirk") return <Ink p={T([[452, 658], [498, 652], [536, 646], [558, 634]])} w={5} s={s} />;
  const O: Pt[] = ex.mouth === "open" ? T([[462, 636], [500, 628], [538, 636], [544, 680], [500, 700], [456, 680]]) : ex.mouth === "grin" ? T([[428, 628], [470, 640], [530, 640], [572, 626], [564, 666], [500, 698], [436, 666]]) : T([[448, 638], [500, 632], [552, 638], [556, 668], [500, 674], [444, 668]]);
  return (
    <g>
      <Fill p={O} c="#3a0d0a" s={s} />
      {ex.mouth !== "open" && <Fill p={T(ex.mouth === "grin" ? [[442, 640], [558, 638], [552, 660], [448, 662]] : [[452, 640], [548, 640], [550, 653], [450, 653]])} c={K.cream} s={s + 2} />}
      {ex.mouth === "open" && <Fill p={T([[474, 676], [500, 668], [526, 676], [500, 694]])} c="#d0525a" s={s + 4} />}
      {ex.mouth === "open" && <Fill p={T([[466, 636], [534, 636], [530, 646], [470, 646]])} c={K.cream} s={s + 6} />}
      {ex.mouth !== "open" && Array.from({ length: 7 }, (_, i) => <Ink key={i} p={T([[460 + i * 13, 641], [461 + i * 13, 653]])} w={1.8} s={s + 10 + i} c={K.fine} taper={0.4} wob={0.1} />)}
      <Ink p={O} w={4.5} s={s + 5} closed />
    </g>
  );
};

/* ---------- a generic body: legs, coat, sash, two posable arms ---------- */
export type BodyOpt = { coat: string; coatD: string; sash?: string; legs?: string; boots?: string; w?: number; h?: number; armL?: ArmPose; armR?: ArmPose; skin?: string; s: number; armor?: boolean; propR?: React.ReactNode; propL?: React.ReactNode; walk?: number };
export const Body: React.FC<BodyOpt> = ({ coat, coatD, sash = K.gold, legs = K.cobaltD, boots = K.black, w = 1, h = 1, armL = [-12, 8], armR = [12, -8], skin = K.skin, s, armor, propR, propL, walk = 0 }) => {
  const X = (x: number) => 500 + (x - 500) * w, Y = (y: number) => 760 + (y - 760) * h;
  const P = (p: Pt[]): Pt[] => p.map(([x, y]) => [X(x), Y(y)] as Pt);
  return (
    <g>
      {[[380, 1], [620, -1]].map(([x, d], i) => {
        const sw = Math.sin(walk * Math.PI * 2 + i * Math.PI) * 26;
        return (
          <g key={i} transform={`rotate(${sw * 0.25} ${X(x)} ${Y(1440)})`}>
            <Part p={P([[x - 66, 1440], [x - 60, 1790], [x + 60, 1790], [x + 66, 1440]])} c={legs} s={s + i * 9} w={4.5} />
            <Part p={P([[x - 70, 1770], [x - 76, 1880], [x + d * 118, 1890], [x + d * 108, 1846], [x + 66, 1770]])} c={boots} s={s + 4 + i * 9} w={4.5} />
          </g>
        );
      })}
      <Part p={P([[200, 880], [150, 1150], [118, 1500], [300, 1540], [500, 1520], [700, 1540], [882, 1500], [850, 1150], [800, 880], [700, 800], [580, 770], [500, 800], [420, 770], [300, 800]])} c={coat} s={s + 21} w={5} />
      <Fill p={P([[200, 880], [150, 1150], [118, 1500], [300, 1540], [360, 1200], [330, 960], [300, 800]])} c={coatD} s={s + 23} />
      {armor
        ? Array.from({ length: 9 }, (_, r) => <DashRow key={r} a={[X(190 + r * 4), Y(880 + r * 62)]} b={[X(810 - r * 4), Y(880 + r * 62)]} n={14} s={s + 30 + r} c="#3b3f4e" w={3} />)
        : [[300, 1000], [600, 920], [720, 1010], [430, 1380], [760, 1320]].map(([x, y], i) => <Medallion key={i} x={X(x)} y={Y(y)} r={18 * w} s={s + 40 + i * 7} c={sash} />)}
      <Ink p={P([[420, 772], [500, 1520]])} w={4.5} s={s + 51} />
      <Part p={P([[170, 1150], [500, 1180], [830, 1150], [836, 1210], [500, 1240], [164, 1210]])} c={sash} s={s + 53} w={4} />
      <Arm sh={[X(230), Y(870)]} pose={armL} c={coatD} skin={skin} s={s + 61} w={92 * Math.min(1.2, w)} l1={250 * h} l2={230 * h} prop={propL} />
      <Arm sh={[X(770), Y(870)]} pose={armR} c={coat} skin={skin} s={s + 71} w={92 * Math.min(1.2, w)} l1={250 * h} l2={230 * h} prop={propR} />
    </g>
  );
};

/* ---------- AFSHIN: thin and tall, steel pointed helmet with mail, long drooping moustache, narrow smug eyes ---------- */
export const AfshinHead: React.FC<{ ex: ExT; thin?: number }> = ({ ex, thin = 0 }) => {
  const face: Pt[] = [[384, 330], [364, 420], [372, 520], [396, 610], [442, 690], [500, 724], [558, 690], [604, 610], [628, 520], [636, 420], [616, 330], [560, 300], [500, 292], [440, 300]].map(([x, y]) => [500 + (x - 500) * (1 - 0.12 * thin), y] as Pt);
  return (
    <g>
      {/* mail aventail behind the face */}
      <Part p={[[330, 380], [312, 560], [330, 760], [500, 800], [670, 760], [688, 560], [670, 380]]} c="#8e94a6" s={2001} w={4.5} />
      <Dots x={320} y={400} w={360} h={380} n={140} s={2003} r={2.2} c="#4a4f60" />
      <Fill p={face} c={K.skin} s={2011} />
      <Fill p={[[384, 330], [364, 420], [372, 520], [396, 610], [430, 560], [420, 470], [440, 360]]} c={K.skinD} s={2013} />
      <Fill p={[[600, 486], [630, 470], [626, 530], [600, 520]]} c={K.skinL} s={2015} />
      {thin > 0.05 && <Fill p={[[410, 540], [440, 600], [430, 640]]} c={K.skinD} s={2017} op={thin} />}
      {thin > 0.05 && <Fill p={[[590, 540], [560, 600], [570, 640]]} c={K.skinD} s={2019} op={thin} />}
      <Ink p={face} w={4.8} s={2012} closed />
      <Ink p={[[452, 570], [430, 620]]} w={2.6} s={2021} c={K.fine} />
      <Ink p={[[548, 570], [570, 620]]} w={2.6} s={2023} c={K.fine} />
      <Part p={[[492, 410], [504, 520], [522, 562], [500, 574], [478, 562], [490, 520]]} c={K.skin} s={2031} w={3.6} />
      <EyeT cx={428} cy={462} ex={{ ...ex, open: ex.open * 0.75 }} s={2041} bags={1 + Math.round(thin * 2)} rx0={27} />
      <EyeT cx={572} cy={462} ex={{ ...ex, open: ex.open * 0.75 }} s={2061} bags={1 + Math.round(thin * 2)} rx0={27} />
      <BrowT side={-1} ex={ex} s={2081} w={10} y={412} />
      <BrowT side={1} ex={ex} s={2083} w={10} y={412} />
      <MouthT ex={ex} s={2091} y={640} sc={0.85} />
      {/* long thin moustache drooping past the chin, a small pointed beard */}
      <Ink p={[[500, 608], [452, 612], [418, 650], [404, 712], [398, 760]]} w={12} s={2101} c={K.beard} taper={0.25} />
      <Ink p={[[500, 608], [548, 612], [582, 650], [596, 712], [602, 760]]} w={12} s={2103} c={K.beard} taper={0.25} />
      <Fill p={[[472, 690], [500, 790], [528, 690], [500, 704]]} c={K.beard} s={2105} />
      {/* steel helmet with a black plume */}
      <Part p={[[350, 372], [360, 280], [412, 190], [470, 120], [500, 40], [530, 120], [588, 190], [640, 280], [650, 372], [500, 344]]} c="#aab1c2" s={2111} w={5} />
      <Fill p={[[350, 372], [360, 280], [412, 190], [470, 120], [500, 40], [480, 160], [440, 260], [420, 360]]} c="#737a8e" s={2113} />
      <Part p={[[340, 380], [346, 346], [500, 330], [654, 346], [660, 380], [500, 362]]} c={K.gold} s={2115} w={3.5} />
      <Ink p={[[500, 44], [470, -40], [420, -90], [380, -100]]} w={26} s={2117} c={K.black} taper={0.2} />
      <path d="M520 150 l5 -24 l5 24 l24 5 l-24 5 l-5 24 l-5 -24 l-24 -5 z" fill="#fff" opacity={0.85} />
    </g>
  );
};
export const Afshin: React.FC<{ ex: ExT; armL?: ArmPose; armR?: ArmPose; thin?: number; walk?: number; propR?: React.ReactNode }> = ({ ex, armL = [-10, 6], armR = [12, -10], thin = 0, walk, propR }) => (
  <g>
    <Body coat="#59607a" coatD="#3c4157" sash={K.gold} legs="#2a2433" w={0.86 - 0.1 * thin} h={1.08} armL={armL} armR={armR} s={2201} armor walk={walk} propR={propR} />
    <g transform="translate(500 760) scale(0.96 1) translate(-500 -760)"><AfshinHead ex={ex} thin={thin} /></g>
  </g>
);

/* ---------- SAHL: short and wide, tall brown fur hat, big curly beard, rosy two-faced smile ---------- */
export const SahlHead: React.FC<{ ex: ExT }> = ({ ex }) => {
  const face: Pt[] = [[300, 360], [280, 460], [300, 560], [350, 640], [430, 690], [500, 700], [570, 690], [650, 640], [700, 560], [720, 460], [700, 360], [620, 312], [500, 298], [380, 312]];
  const beard = barbs([[290, 520], [300, 640], [360, 760], [430, 830], [500, 860], [570, 830], [640, 760], [700, 640], [710, 520]], 30, 22, 2301);
  return (
    <g>
      <Fill p={face} c={K.skin} s={2311} />
      <Fill p={[[300, 360], [280, 460], [300, 560], [350, 640], [370, 540], [360, 420], [400, 320]]} c={K.skinD} s={2313} />
      <circle cx={380} cy={540} r={34} fill="#ff8f86" opacity={0.6} /><circle cx={620} cy={540} r={34} fill="#ff8f86" opacity={0.6} />
      <Dots x={340} y={500} w={320} h={80} n={22} s={2315} r={1.6} />
      <Ink p={face} w={5} s={2312} closed />
      <Fill p={[...beard, [690, 560], [600, 620], [500, 630], [400, 620], [310, 560]]} c="#5a3418" s={2321} jit={2} />
      {Array.from({ length: 16 }, (_, i) => { const x = 360 + (i % 6) * 56 + (Math.floor(i / 6) % 2) * 26, y = 660 + Math.floor(i / 6) * 58; return <Ink key={i} p={[[x - 12, y], [x - 4, y - 12], [x + 8, y - 6], [x + 4, y + 6]]} w={3} s={2331 + i} c="#2e1608" />; })}
      <Part p={[[456, 430], [470, 500], [440, 540], [460, 566], [500, 572], [540, 566], [560, 540], [530, 500], [544, 430]]} c={K.skin} s={2351} w={3.8} />
      <Fill p={[[470, 520], [460, 556], [500, 568], [540, 556], [530, 520]]} c={K.skinL} s={2353} op={0.7} />
      <EyeT cx={414} cy={456} ex={ex} s={2361} bags={2} />
      <EyeT cx={586} cy={456} ex={ex} s={2381} bags={2} />
      <BrowT side={-1} ex={ex} s={2401} w={20} y={404} c="#3e220e" />
      <BrowT side={1} ex={ex} s={2403} w={20} y={404} c="#3e220e" />
      <MouthT ex={ex} s={2411} y={630} />
      <Fill p={barbs([[600, 612], [560, 596], [500, 600], [440, 596], [400, 612]], 12, 9, 2421)} c="#5a3418" s={2423} />
      <Part p={[[300, 352], [292, 210], [320, 130], [500, 104], [680, 130], [708, 210], [700, 352], [500, 330]]} c="#6b4a2e" s={2431} w={5} />
      <Ticks x={310} y={130} w={380} h={210} n={60} s={2433} len={18} ang={-1.4} c="#3a2412" wd={2.4} />
      <Part p={[[292, 366], [296, 332], [500, 316], [704, 332], [708, 366], [500, 350]]} c={K.cobalt} s={2435} w={3.5} />
      {[360, 440, 560, 640].map((x, i) => <circle key={i} cx={x} cy={341} r={5} fill={K.gold} />)}
    </g>
  );
};
export const Sahl: React.FC<{ ex: ExT; armL?: ArmPose; armR?: ArmPose; walk?: number }> = ({ ex, armL = [-14, 8], armR = [14, -8], walk }) => (
  <g>
    <g transform="translate(500 1890) scale(1 0.86) translate(-500 -1890)">
      <Body coat="#2f7a6e" coatD="#1f544c" sash={K.gold} legs="#3b2a1e" w={1.22} h={0.9} armL={armL} armR={armR} s={2501} walk={walk} />
    </g>
    <g transform="translate(500 1890) scale(1 0.86) translate(-500 -1890)"><SahlHead ex={ex} /></g>
  </g>
);

/* ---------- extras: a soldier of the caliph (black), a villager (colour), simple marks ---------- */
const ExtraHead: React.FC<{ kind: "helmet" | "cap" | "turban"; c: string; s: number; open?: number; beard?: string }> = ({ kind, c, s, open = 1, beard = K.beard }) => (
  <g>
    <Part p={[[380, 340], [366, 460], [392, 580], [500, 650], [608, 580], [634, 460], [620, 340], [500, 300]]} c={K.skin} s={s} w={5} />
    <Fill p={[[380, 340], [366, 460], [392, 580], [430, 520], [420, 400]]} c={K.skinD} s={s + 2} />
    <Fill p={barbs([[372, 520], [400, 620], [500, 690], [600, 620], [628, 520]], 14, 16, s + 3).concat([[560, 580], [500, 590], [440, 580]] as Pt[])} c={beard} s={s + 4} />
    {[440, 560].map((x, i) => (open > 0.2 ? <circle key={i} cx={x} cy={455} r={9} fill={K.ink} /> : <Ink key={i} p={[[x - 14, 456], [x + 14, 458]]} w={5} s={s + 7 + i} />))}
    <Ink p={[[492, 470], [500, 520], [486, 532]]} w={4} s={s + 9} />
    {kind === "helmet" && <Part p={[[360, 400], [380, 280], [500, 200], [620, 280], [640, 400], [500, 372]]} c={c} s={s + 11} w={5} />}
    {kind === "helmet" && <Ink p={[[500, 200], [500, 150]]} w={10} s={s + 13} c={c} />}
    {kind === "cap" && <Part p={[[364, 392], [380, 300], [500, 262], [620, 300], [636, 392], [500, 372]]} c={c} s={s + 11} w={5} />}
    {kind === "turban" && <Part p={[[350, 400], [356, 300], [440, 240], [560, 240], [644, 300], [650, 400], [500, 370]]} c={c} s={s + 11} w={5} />}
  </g>
);
export const Soldier: React.FC<{ s: number; t: number; banner?: boolean; spear?: boolean; walk?: number; open?: number }> = ({ s, t, banner, spear = true, walk = 0, open = 1 }) => (
  <g>
    <Body coat="#2a2228" coatD="#141014" sash="#6b5a40" legs="#2a2433" w={0.9} armL={[-18, 10]} armR={[20, 150, "hold"]} s={s} walk={walk}
      propR={spear || banner ? (
        <g>
          <Ink p={[[0, 420], [0, -700]]} w={12} s={s + 91} c="#5a3a1e" taper={0.02} />
          {spear && !banner && <Part p={[[-16, -700], [0, -790], [16, -700]]} c="#c9ced8" s={s + 93} w={3} />}
          {banner && <Part p={[[0, -700], [220 + 20 * Math.sin(t * 5 + s), -680], [200 + 16 * Math.sin(t * 5 + s + 1), -560], [230 + 20 * Math.sin(t * 5 + s + 2), -440], [0, -460]]} c={K.black} s={s + 95} w={4} />}
        </g>
      ) : undefined} />
    <ExtraHead kind="helmet" c="#1d1a1e" s={s + 100} open={open} />
  </g>
);
export const Villager: React.FC<{ s: number; coat: string; coatD: string; capC: string; walk?: number; armR?: ArmPose; armL?: ArmPose }> = ({ s, coat, coatD, capC, walk = 0, armR = [16, -6], armL = [-16, 6] }) => (
  <g>
    <Body coat={coat} coatD={coatD} sash={K.creamD} legs="#4a3a2a" boots="#3a2a1a" w={0.95} h={0.95} armL={armL} armR={armR} s={s} walk={walk} />
    <ExtraHead kind="cap" c={capC} s={s + 100} beard={rnd(s) > 0.5 ? K.beard : "#5a3418"} />
  </g>
);
export const Executioner: React.FC<{ raise: number }> = ({ raise }) => (
  <g>
    <Body coat="#1a1214" coatD="#0d0a0b" sash="#3a1010" legs="#1a1214" boots="#0d0a0b" w={1.45} h={1.1} armL={[-30, 10]} armR={[30 + 150 * raise, -20 * raise, "hold"]} skin={K.skinD} s={2701}
      propR={<g><Part p={[[-14, 0], [-20, -560], [0, -640], [26, -560], [14, 0]]} c="#d8dde6" s={2711} w={4} /><Fill p={[[-4, 0], [-6, -560], [4, -600], [6, 0]]} c="#8f98a8" s={2713} /></g>} />
    <Part p={[[360, 300], [340, 460], [380, 640], [500, 700], [620, 640], [660, 460], [640, 300], [500, 250]]} c="#2a1c1a" s={2721} w={5} />
    <Ink p={[[420, 470], [470, 478]]} w={7} s={2723} c="#e0d6c8" /><Ink p={[[530, 478], [580, 470]]} w={7} s={2725} c="#e0d6c8" />
  </g>
);

/* ---------- the elephant (Babak rides it through Samarra) ---------- */
export const Elephant: React.FC<{ t: number; walk: number }> = ({ t, walk }) => {
  const sw = (i: number) => Math.sin(walk * Math.PI * 2 + i * Math.PI) * 8;
  const trunk = Math.sin(t * 2.2) * 30;
  return (
    <g>
      {[[260, 0], [380, 1], [640, 1], [760, 0]].map(([x, k], i) => (
        <g key={i} transform={`rotate(${sw(i + k)} ${x} 700)`}>
          <Part p={[[x - 60, 640], [x - 56, 1000], [x + 56, 1000], [x + 60, 640]]} c={i % 2 ? "#8c88a0" : "#a6a2b8"} s={2801 + i * 5} w={5} />
          <Ink p={[[x - 40, 990], [x - 34, 974]]} w={4} s={2803 + i * 5} /><Ink p={[[x, 994], [x, 976]]} w={4} s={2804 + i * 5} /><Ink p={[[x + 40, 990], [x + 34, 974]]} w={4} s={2805 + i * 5} />
        </g>
      ))}
      <Part p={[[160, 640], [150, 460], [240, 330], [460, 290], [700, 300], [860, 380], [900, 520], [880, 700], [700, 760], [400, 760], [220, 740]]} c="#a6a2b8" s={2821} w={6} />
      <Fill p={[[160, 640], [220, 740], [400, 760], [700, 760], [880, 700], [700, 680], [400, 690], [240, 660]]} c="#8c88a0" s={2823} />
      <Ticks x={260} y={360} w={560} h={340} n={30} s={2825} len={18} ang={0.3} c="#5e5a72" />
      {/* the head, ear, trunk and tusk */}
      <Part p={[[820, 360], [930, 300], [1040, 340], [1080, 460], [1060, 580], [990, 640], [900, 620]]} c="#a6a2b8" s={2831} w={6} />
      <Part p={[[880, 380], [800, 400], [770, 520], [800, 640], [880, 660], [930, 560], [920, 440]]} c="#9894ac" s={2833} w={5} />
      <Ink p={[[1060, 560], [1090 + trunk * 0.2, 700], [1080 + trunk * 0.6, 840], [1040 + trunk, 900], [1010 + trunk, 880]]} w={52} s={2835} c="#a6a2b8" taper={0.08} wob={1} />
      <Ink p={[[1060, 560], [1090 + trunk * 0.2, 700], [1080 + trunk * 0.6, 840], [1040 + trunk, 900]]} w={5} s={2837} />
      <Part p={[[1010, 600], [1050, 680], [1010, 700], [990, 640]]} c={K.cream} s={2839} w={3} />
      <circle cx={980} cy={440} r={9} fill={K.ink} />
      <Ink p={[[960, 420], [990, 414]]} w={4} s={2841} />
      {/* saddle cloth */}
      <Part p={[[330, 300], [700, 290], [740, 520], [300, 540]]} c={K.red} s={2851} w={5} />
      {[[400, 380], [520, 370], [640, 380], [460, 470], [600, 470]].map(([x, y], i) => <Medallion key={i} x={x} y={y} r={20} s={2861 + i * 5} />)}
      <DashRow a={[310, 520]} b={[730, 505]} n={14} s={2871} c={K.gold} />
    </g>
  );
};

/* ---------- a name tag (cream paper, ink border) ---------- */
export const NameTag: React.FC<{ x: number; y: number; name: string; sub?: string; k: number; red?: boolean }> = ({ x, y, name, sub, k, red }) => {
  if (k <= 0.01) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, 0) rotate(-1.5deg) scale(${0.9 + 0.1 * k})`, opacity: k, background: K.cream, border: `4px solid ${K.ink}`, borderRadius: 14, padding: "8px 30px 10px", boxShadow: "6px 8px 0 rgba(23,11,8,.55)", textAlign: "center", whiteSpace: "nowrap" }}>
      <div style={{ fontFamily: "Estedad", fontWeight: 900, fontSize: 64, color: red ? K.red : K.ink, lineHeight: 1.2 }}>{name}</div>
      {sub && <div style={{ fontFamily: "Vazirmatn", fontWeight: 700, fontSize: 32, color: K.fine }}>{sub}</div>}
    </div>
  );
};
