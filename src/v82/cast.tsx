import React from "react";
import { C, Gem, Pearls, Tufts, Vol, arcP, cl, ell, lerp, limb, rnd, rr, shade } from "./art";

// v82 cast: cut-out puppets with soft volume. Figure units: feet at (0,0), up is negative.
// Henry is recognisable from the Holbein portrait (flat feathered hat, square ginger beard, slashed gold doublet, fur gown),
// Catherine from the 1545 portrait (French hood, square neckline, brocade forepart), here in emerald.
export type F = { look?: [number, number]; blink?: number; brow?: number; frown?: number; smile?: number; open?: number; tilt?: number; wide?: number };
export const live = (t: number, seed = 0): F => {
  const p = (t + seed * 1.37) % 3.6;
  return { blink: p < 0.16 ? 1 - Math.abs(p - 0.08) / 0.08 : 0, tilt: 1.1 * Math.sin(t * 1.1 + seed * 2) };
};
type HandK = "rest" | "fist" | "flat" | "grip" | "none";

/* ---------- hands: wrist at (0,0), fingers down ---------- */
export const Hand: React.FC<{ k?: HandK; s?: number; c?: string }> = ({ k = "rest", s = 1, c = C.skin }) => {
  if (k === "none") return null;
  const f = (x: number, y: number, L: number, w: number, a: number) => <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}><Vol d={limb(L, w, w * 1.06, w * 0.72) + ell(0, L, w * 0.72, w * 0.7)} c={c} dp={2.2} sh={0.08} line={null} /><path d={`M${-w},0 C${-w * 1.05},${L * 0.4} ${-w * 0.8},${L} ${-w * 0.6},${L + 3} Q0,${L + w} ${w * 0.6},${L + 3} C${w * 0.8},${L} ${w * 1.05},${L * 0.4} ${w},0`} fill="none" stroke={shade(c, -0.55)} strokeWidth={1.8} /></g>;
  const palm = <Vol d="M-17,-6 C-27,12 -29,34 -25,52 C-12,60 14,60 25,52 C29,34 27,12 17,-6 Z" c={c} dp={3} sh={0.07} line={1.8} />;
  if (k === "fist" || k === "grip")
    return (
      <g transform={`scale(${s} 1)`}>
        {palm}
        {[-19, -6.5, 6.5, 19].map((x, i) => <g key={i} transform={`translate(${x} ${44 + (i === 0 || i === 3 ? -2 : 2)})`}><Vol d={rr(-7.6, -14, 15.2, 30, 7)} c={c} dp={2.2} sh={0.08} line={1.7} /></g>)}
        <g transform="translate(26 14) rotate(38)"><Vol d={rr(-8, -4, 16, k === "grip" ? 46 : 38, 8)} c={c} dp={2.2} sh={0.08} line={1.8} /></g>
      </g>
    );
  return (
    <g transform={`scale(${s} 1)`}>
      {k === "flat" ? <>{f(-19, 48, 30, 7, 10)}{f(-7, 52, 36, 7.4, 3)}{f(6, 52, 35, 7.4, -4)}{f(18, 48, 27, 6.6, -12)}</> : <>{f(-18, 46, 24, 7, -4)}{f(-6, 50, 29, 7.4, -5)}{f(7, 50, 28, 7.4, -6)}{f(18, 46, 21, 6.6, -8)}</>}
      {palm}
      <g transform={`translate(24 12) rotate(${k === "flat" ? -34 : -12})`}><Vol d={limb(34, 8, 8.6, 6) + ell(0, 34, 6, 6)} c={c} dp={2.2} sh={0.08} line={null} /><path d="M8,0 C9,12 8,26 5,36 Q0,42 -5,36 C-8,26 -9,14 -8,4" fill="none" stroke={shade(c, -0.55)} strokeWidth={1.8} /></g>
    </g>
  );
};

/* two-bone arm: angles that bring the wrist to the target */
const ik = (S: [number, number], T: [number, number], a: number, b: number, bend: number) => {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = cl(Math.hypot(dx, dy), Math.abs(a - b) + 2, a + b - 1), base = Math.atan2(-dx, dy);
  const A = Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1)), a1 = base + bend * A;
  const E: [number, number] = [S[0] - Math.sin(a1) * a, S[1] + Math.cos(a1) * a];
  const a2 = Math.atan2(-(T[0] - E[0]), T[1] - E[1]), g = 180 / Math.PI;
  return { a1: a1 * g, a2: a2 * g, E, W: [E[0] - Math.sin(a2) * b, E[1] + Math.cos(a2) * b] as [number, number] };
};
type ArmP = { S: [number, number]; T: [number, number]; L: [number, number]; bend: number; up: React.ReactNode; fore: React.ReactNode; cuff?: React.ReactNode; hand?: HandK; hs?: number; hr?: number; hsc?: number; prop?: React.ReactNode; skin?: string; upFirst?: boolean };
const Arm: React.FC<ArmP> = ({ S, T, L, bend, up, fore, cuff, hand = "rest", hs = 1, hr = 0, hsc = 1, prop, skin, upFirst }) => {
  const q = ik(S, T, L[0], L[1], bend);
  const U = <g transform={`translate(${S[0]} ${S[1]}) rotate(${q.a1})`}>{up}</g>;
  return (
    <g>
      {upFirst && U}
      <g transform={`translate(${q.E[0]} ${q.E[1]}) rotate(${q.a2})`}>{fore}</g>
      <g transform={`translate(${q.W[0]} ${q.W[1]}) rotate(${q.a2 + hr}) scale(${hsc})`}>{prop && <g transform={`rotate(${-(q.a2 + hr)}) scale(${1 / hsc})`}>{prop}</g>}<Hand k={hand} s={hs} c={skin} /></g>
      <g transform={`translate(${q.E[0]} ${q.E[1]}) rotate(${q.a2})`}>{cuff}</g>
      {!upFirst && U}
    </g>
  );
};
const Ruffle: React.FC<{ y: number; w: number }> = ({ y, w }) => {
  const n = 7; let d = `M${-w * 0.8},${y - 12} L${w * 0.8},${y - 12} L${w},${y + 6}`;
  for (let i = 0; i < n; i++) { const x = w - ((i + 1) * 2 * w) / n; d += ` Q${x + w / n},${y + 26} ${x},${y + 6}`; }
  return <g><Vol d={d + " Z"} c="#F4ECD9" dp={3} sh={0.06} line={1.6} />{Array.from({ length: n - 1 }, (_, i) => <path key={i} d={`M${lerp(-w * 0.7, w * 0.7, (i + 1) / n)},${y - 9} L${lerp(-w, w, (i + 1) / n)},${y + 8}`} stroke="#a08f70" strokeWidth={1.4} />)}</g>;
};

/* ---------- face ---------- */
const Eye: React.FC<{ x: number; y: number; w: number; h: number; f: F; iris: string; skin: string; lash?: boolean }> = ({ x, y, w, h, f, iris, skin, lash }) => {
  const b = cl(f.blink ?? 0), wd = f.wide ?? 0, H = h * (1 + 0.35 * wd), [lx, ly] = f.look ?? [0, 0], id = `e${Math.round(x * 7 + 900)}${Math.round(w * 9)}${Math.round(H * 10)}${Math.round(b * 20)}`;
  const top = -H * 1.75 + b * (H * 3.1), lid = `M${-w},2 Q0,${top} ${w},2`, alm = `M${-w},2 Q0,${-H * 1.75} ${w},2 Q0,${H * 1.5} ${-w},2 Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}><path d={alm} /></clipPath>
      <ellipse cx={0} cy={2} rx={w * 1.35} ry={H * 1.7} fill={shade(skin, -0.25)} opacity={0.22} />
      <g clipPath={`url(#${id})`}>
        <rect x={-w} y={-H * 2} width={w * 2} height={H * 4} fill="#F3ECDF" />
        <g transform={`translate(${lx * w * 0.42} ${1 + ly * H * 0.45})`}>
          <circle r={H * 0.92} fill={shade(iris, -0.45)} /><circle r={H * 0.8} fill={iris} /><circle r={H * 0.42} fill="#140b08" /><circle cx={H * 0.3} cy={-H * 0.34} r={H * 0.2} fill="#fff" />
        </g>
        <path d={`M${-w},-2 Q0,${-H * 1.75} ${w},-2 L${w},4 Q0,${-H * 1.15} ${-w},4 Z`} fill="#3a1c10" opacity={0.35} />
        {b > 0.02 && <path d={`M${-w - 2},-60 L${w + 2},-60 L${w + 2},2 L${w},2 Q0,${top} ${-w},2 L${-w - 2},2 Z`} fill={shade(skin, -0.1)} />}
      </g>
      <path d={`M${-w},2 Q0,${H * 1.5} ${w},2`} fill="none" stroke={shade(skin, -0.5)} strokeWidth={1.6} />
      <path d={lid} fill="none" stroke="#2A130B" strokeWidth={lash ? 4.4 : 3.6} strokeLinecap="round" />
      <path d={`M${-w * 0.92},${-H * 0.55} Q0,${-H * 2.35} ${w * 0.92},${-H * 0.55}`} fill="none" stroke={shade(skin, -0.42)} strokeWidth={1.8} opacity={0.8 * (1 - b)} />
      {lash && <path d={`M${x < 0 ? -w : w},2 l${x < 0 ? -7 : 7},-6`} stroke="#2A130B" strokeWidth={3.4} strokeLinecap="round" />}
    </g>
  );
};
type FaceP = { f: F; skin: string; ex: number; ey: number; ew: number; eh: number; iris: string; brow: string; bw: number; my: number; mw: number; lip: string; nose: number; lash?: boolean; nw?: number; mous?: React.ReactNode };
const Face: React.FC<FaceP> = ({ f, skin, ex, ey, ew, eh, iris, brow, bw, my, mw, lip, nose, lash, nw = 14, mous }) => {
  const sm = f.smile ?? 0, op = f.open ?? 0, br = f.brow ?? 0, fr = f.frown ?? 0, ny = ey + nose;
  const c = -sm * 9, up = `M${-mw},${c} C${-mw * 0.5},${-7 - op * 5} ${-mw * 0.2},${-9 - op * 6} 0,${-5 - op * 6} C${mw * 0.2},${-9 - op * 6} ${mw * 0.5},${-7 - op * 5} ${mw},${c}`;
  const mid = sm * 5, drop = op * 34;
  const B = (s: number) => { const cx = s * ex, y = ey - eh * 2.35 - br * 10; return <path d={`M${cx + s * ew * 1.15},${y + 7 - fr * 3} Q${cx + s * ew * 0.3},${y - 8 - br * 3 + fr * 3} ${cx - s * ew * 0.95},${y + 3 + fr * 13}`} stroke={brow} strokeWidth={bw} fill="none" strokeLinecap="round" />; };
  return (
    <g>
      {[-1, 1].map((s) => <ellipse key={s} cx={s * ex * 1.18} cy={ny + 2} rx={ew * 1.15} ry={ew * 0.85} fill="url(#cheek)" />)}
      {[-1, 1].map((s) => <Eye key={s} x={s * ex} y={ey} w={ew} h={eh} f={f} iris={iris} skin={skin} lash={lash} />)}
      {B(-1)}{B(1)}
      {fr > 0.3 && <path d={`M-6,${ey - eh * 1.7} q3,-8 1,-16 M7,${ey - eh * 1.7} q-3,-8 -1,-16`} stroke={shade(skin, -0.42)} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={fr} />}
      <path d={`M${nw * 0.35},${ey - 4} C${nw * 0.55},${ny - 18} ${nw * 1.35},${ny - 6} ${nw},${ny + 5} C${nw * 0.5},${ny + 11} ${-nw * 0.3},${ny + 10} ${-nw * 0.2},${ny + 7} C${nw * 0.5},${ny - 6} ${nw * 0.2},${ey + 8} ${nw * 0.35},${ey - 4} Z`} fill={shade(skin, -0.32)} opacity={0.55} />
      <path d={`M${-nw},${ny + 3} q-3,-9 4,-11 M${-nw * 0.55},${ny + 8} Q0,${ny + 13} ${nw * 0.55},${ny + 8} M${nw},${ny + 3} q3,-9 -4,-11`} stroke={shade(skin, -0.55)} strokeWidth={2} fill="none" strokeLinecap="round" />
      <ellipse cx={-nw * 0.22} cy={ny - 4} rx={4} ry={6} fill="#fff" opacity={0.32} />
      <g transform={`translate(0 ${my})`}>
        {op > 0.03 && <><path d={`${up} C${mw * 0.7},${c + 8 + drop} ${mw * 0.3},${11 + drop} 0,${11 + drop} C${-mw * 0.3},${11 + drop} ${-mw * 0.7},${c + 8 + drop} ${-mw},${c} Z`} fill="#3d0d0c" /><path d={`M${-mw * 0.62},${-4 - op * 4} Q0,${-1} ${mw * 0.62},${-4 - op * 4} L${mw * 0.5},${2 + op * 3} Q0,${5 + op * 3} ${-mw * 0.5},${2 + op * 3} Z`} fill="#F2EADA" /><ellipse cx={0} cy={drop + 3} rx={mw * 0.42} ry={drop * 0.28} fill="#b04b42" /></>}
        <path d={`${up} C${mw * 0.5},${mid - op * 5} ${mw * 0.2},${mid - op * 6} 0,${mid - op * 5 + 1} C${-mw * 0.2},${mid - op * 6} ${-mw * 0.5},${mid - op * 5} ${-mw},${c} Z`} fill={shade(lip, -0.12)} />
        <path d={`M${-mw},${c} C${-mw * 0.5},${mid + drop} ${-mw * 0.2},${mid + drop} 0,${mid + 1 + drop} C${mw * 0.2},${mid + drop} ${mw * 0.5},${mid + drop} ${mw},${c} C${mw * 0.55},${mid + 11 + drop} ${mw * 0.25},${mid + 14 + drop} 0,${mid + 14 + drop} C${-mw * 0.25},${mid + 14 + drop} ${-mw * 0.55},${mid + 11 + drop} ${-mw},${c} Z`} fill={lip} />
        <ellipse cx={-2} cy={mid + 8 + drop} rx={mw * 0.25} ry={2.4} fill="#fff" opacity={0.28} />
        {op <= 0.03 && <path d={`M${-mw - 2},${c} C${-mw * 0.5},${mid} ${mw * 0.5},${mid} ${mw + 2},${c}`} stroke="#4a1710" strokeWidth={2.4} fill="none" strokeLinecap="round" />}
      </g>
      {mous}
    </g>
  );
};

/* ---------- Henry ---------- */
export const HenryHead: React.FC<{ f: F; night?: boolean }> = ({ f, night }) => {
  const op = f.open ?? 0, d = op * 26, H = "M-101,-70 C-104,-134 104,-134 101,-70 L105,20 C105,92 64,140 0,140 C-64,140 -105,92 -105,20 Z";
  const beard = `M-107,-14 C-102,16 -90,30 -74,30 C-60,46 -36,46 0,42 C36,46 60,46 74,30 C90,30 102,16 107,-14 C114,${84 + d} 78,${166 + d} 0,${170 + d} C-78,${166 + d} -114,${84 + d} -107,-14 Z`;
  return (
    <g transform={`rotate(${f.tilt ?? 0})`}>
      {[-1, 1].map((s) => <g key={s}><Vol d={ell(s * 104, 0, 15, 26)} c={C.skinM} dp={3} /><Tufts pts={[[s * 92, -74], [s * 106, -20]]} w={26} c={C.ginger} n={26} len={36} dir={[s * 0.2, 1]} seed={s + 5} /></g>)}
      <Vol d={H} c={C.skin} dp={9} sh={0.07} line={2.4} />
      <Vol d={beard} c={C.ginger} dp={9} sh={0.09} hi={0.03} line={null} />
      <Tufts pts={[[-98, 24], [-62, 62], [0, 74], [62, 62], [98, 24]]} w={26} c={C.ginger} n={80} len={42} dir={[0, 1]} seed={2} />
      <Tufts pts={[[-96, 74], [-56, 118 + d], [0, 132 + d], [56, 118 + d], [96, 74]]} w={34} c={C.ginger} n={90} len={40} dir={[0, 1]} seed={9} />
      <Face f={f} skin={C.skin} ex={43} ey={-22} ew={25} eh={12.5} iris="#5F7E8C" brow={shade(C.ginger, -0.3)} bw={11} my={74} mw={25} lip="#B9584A" nose={48} nw={17}
        mous={<g><Vol d="M0,46 C-20,40 -56,48 -72,72 C-50,74 -24,66 0,58 C24,66 50,74 72,72 C56,48 20,40 0,46 Z" c={C.ginger} dp={3} sh={0.08} line={null} /><Tufts pts={[[-4, 48], [-40, 54], [-68, 66]]} w={8} c={C.ginger} n={26} len={20} dir={[-0.8, 0.6]} seed={3} sw={2.4} /><Tufts pts={[[4, 48], [40, 54], [68, 66]]} w={8} c={C.ginger} n={26} len={20} dir={[0.8, 0.6]} seed={4} sw={2.4} /></g>} />
      {night ? (
        <g><Vol d="M-122,-68 C-134,-168 -60,-196 6,-196 C84,-196 142,-160 124,-68 C80,-92 -78,-92 -122,-68 Z" c="#2B1B26" pat="weave" po={0.8} dp={11} line={2.6} /><path d="M-120,-72 C-78,-96 80,-96 122,-72" stroke="url(#goldG)" strokeWidth={9} fill="none" /></g>
      ) : (
        <g transform="rotate(-3)">
          <Vol d="M-112,-116 C-120,-196 -30,-208 24,-204 C110,-200 138,-168 128,-112 Z" c="#2A2025" pat="weave" po={0.8} dp={10} />
          <Vol d="M-164,-92 C-156,-134 -70,-146 10,-146 C96,-146 168,-130 166,-94 C150,-72 80,-70 0,-70 C-84,-70 -152,-70 -164,-92 Z" c="#2A2025" pat="weave" po={0.8} dp={8} />
          {[-122, -78, -32, 16, 64, 110].map((x, i) => <Gem key={x} x={x} y={-104 - 8 * Math.cos(x / 90)} r={8.5} c={i % 2 ? "#1E5E74" : "#A3182A"} sq />)}
          <Tufts pts={[[146, -112], [96, -176], [10, -202], [-80, -190], [-150, -140], [-172, -70]]} w={18} c="#E9DDC2" n={150} len={34} dir={[-0.55, 0.75]} seed={7} sw={3.4} />
          <path d="M150,-108 C110,-190 -60,-230 -160,-120" stroke="#FFF9EA" strokeWidth={4} fill="none" opacity={0.8} />
        </g>
      )}
    </g>
  );
};
const Slash: React.FC<{ x: number; y: number; h?: number; r?: number }> = ({ x, y, h = 30, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}><path d={`M0,${-h} C15,${-h * 0.3} 15,${h * 0.3} 0,${h} C-15,${h * 0.3} -15,${-h * 0.3} 0,${-h} Z`} fill="#F1E7D0" stroke="#5a3a12" strokeWidth={3} /><path d={`M-2,${-h * 0.6} q-5,${h * 0.6} 1,${h * 1.2} M4,${-h * 0.4} q3,${h * 0.4} -1,${h * 0.8}`} stroke="#b9a57e" strokeWidth={2} fill="none" /></g>
);
export type Hd = { f: F; hL?: [number, number]; hR?: [number, number]; kL?: HandK; kR?: HandK; pL?: React.ReactNode; pR?: React.ReactNode; bob?: number };
const HSL = (s: number) => ({
  up: <g><Vol d={limb(188, 66, 108, 56)} c={C.crimson} pat="weave" po={0.7} dp={13}>{[-44, 0, 44].map((x) => <path key={x} d={`M${x * 0.55},-60 C${x * 1.7},40 ${x * 1.7},130 ${x * 0.8},196`} stroke="url(#goldG)" strokeWidth={8} fill="none" />)}</Vol>{[[-24, 34], [24, 34], [-27, 104], [27, 104]].map(([x, y]) => <Slash key={`${x}${y}`} x={x} y={y} h={25} />)}</g>,
  fore: <Vol d={limb(150, 50, 54, 32)} c={C.gold} pat="brocade" po={0.5} dp={8} />,
  cuff: <g><Ruffle y={146} w={40} /><Vol d={rr(-37, 112, 74, 22, 8)} c="#B98235" dp={3} /></g>,
  s,
});
export const Henry: React.FC<Hd> = ({ f, hL = [-95, -520], hR = [95, -520], kL = "fist", kR = "fist", pL, pR, bob = 0 }) => {
  const A = HSL(1);
  return (
    <g>
      {[-1, 1].map((s) => <g key={s}><Vol d={`M${s * 40},-360 L${s * 142},-360 C${s * 140},-220 ${s * 118},-120 ${s * 112},-36 L${s * 58},-36 C${s * 52},-140 ${s * 44},-240 ${s * 40},-360 Z`} c="#E6DCC6" dp={7} /><path d={`M${s * 50},-196 L${s * 134},-196`} stroke="url(#goldG)" strokeWidth={12} /><Vol d={`M${s * 46},-52 L${s * 120},-52 C${s * 150},-40 ${s * 168},-16 ${s * 160},0 L${s * 42},0 Z`} c={C.black} dp={5} /></g>)}
      <g transform={`translate(0 ${bob})`}>
        <Vol d="M-140,-880 C-290,-870 -350,-800 -352,-690 L-372,-250 C-250,-222 -190,-230 -150,-240 L150,-240 C190,-230 250,-222 372,-250 L352,-690 C350,-800 290,-870 140,-880 Z" c={C.crimson} pat="damask" po={0.14} dp={14}>
          {[-300, -330, 300, 330].map((x) => <path key={x} d={`M${x * 0.8},-880 C${x * 1.02},-700 ${x * 1.04},-400 ${x * 1.08},-230`} stroke="#3d0a12" strokeWidth={5} fill="none" opacity={0.5} />)}
        </Vol>
        <Vol d="M-204,-540 L204,-540 L262,-330 C130,-296 -130,-296 -262,-330 Z" c={C.gold} pat="brocade" po={0.45} dp={11}>
          {[-150, -92, -32, 32, 92, 150].map((x) => <path key={x} d={`M${x * 0.86},-540 L${x * 1.3},-300`} stroke="#4b2c0a" strokeWidth={9} opacity={0.42} />)}
        </Vol>
        <Vol d="M-150,-882 L150,-882 C196,-780 224,-640 208,-520 C100,-496 -100,-496 -208,-520 C-224,-640 -196,-780 -150,-882 Z" c={C.gold} pat="brocade" po={0.5} dp={15} />
        {[0, 1, 2, 3].map((r) => [-1, 1].map((s) => [54, 108].map((x) => <Slash key={`${r}${s}${x}`} x={s * (x + r * 5)} y={-806 + r * 84} h={29} r={-s * 3} />)))}
        <path d="M0,-880 V-512" stroke="#5a3a12" strokeWidth={4} />
        {[-846, -764, -680, -596].map((y) => <Gem key={y} x={0} y={y} r={11} />)}
        <Vol d="M-212,-540 C-100,-514 100,-514 212,-540 L214,-506 C100,-480 -100,-480 -214,-506 Z" c="#B98235" dp={4} />
        {[-150, -76, 0, 76, 150].map((x, i) => <Gem key={x} x={x} y={-508 - Math.abs(x) * 0.09} r={9} c={i % 2 ? "#1E5E74" : "#A3182A"} sq />)}
        {[-1, 1].map((s) => { const p: [number, number][] = [[s * 86, -902], [s * 186, -842], [s * 206, -720], [s * 196, -540], [s * 216, -262]]; return <g key={s}><path d={"M" + p.map((q) => q.join(",")).join("L")} stroke={shade(C.fur, -0.35)} strokeWidth={96} fill="none" strokeLinejoin="round" /><path d={"M" + p.map((q) => q.join(",")).join("L")} stroke={C.fur} strokeWidth={82} fill="none" strokeLinejoin="round" /><Tufts pts={p} w={92} c={C.fur} n={210} len={36} dir={[s * 0.35, 0.9]} seed={s * 11 + 20} sw={3.6} /></g>; })}
        <g>{arcP(0, -884, 186, 150, 168, 12, 13).map(([x, y], i) => <Gem key={i} x={x} y={y} r={i % 2 ? 6 : 9} c={i % 2 ? "#F2EADA" : "#A3182A"} />)}<Gem x={0} y={-706} r={17} sq /></g>
        <Arm S={[-272, -792]} T={hL} L={[190, 160]} bend={1} {...A} hand={kL} hs={-1} prop={pL} />
        <Arm S={[272, -792]} T={hR} L={[190, 160]} bend={-1} {...A} hand={kR} hs={1} prop={pR} />
        <Vol d="M-84,-902 C-60,-872 60,-872 84,-902 L78,-930 L-78,-930 Z" c="#F4ECD9" dp={4} line={2} />
        <g transform="translate(0 -1010)"><HenryHead f={f} /></g>
      </g>
    </g>
  );
};

/* Henry at night: seated, bandaged leg up on a stool. Origin: floor below the chair centre. */
export const HenrySeat: React.FC<Hd & { lean?: number }> = ({ f, hL = [-150, -470], hR = [150, -470], kL = "rest", kR = "rest", lean = 0 }) => {
  const robe = "#6B2A22";
  const A = { up: <Vol d={limb(186, 62, 88, 58)} c={robe} pat="damask" po={0.16} dp={12} />, fore: <Vol d={limb(150, 60, 72, 58)} c={robe} pat="damask" po={0.16} dp={10} />, cuff: <g><Vol d={rr(-62, 122, 124, 34, 14)} c={C.fur} dp={4} /><Tufts pts={[[-58, 134], [58, 134]]} w={26} c={C.fur} n={50} len={24} seed={3} /></g> };
  return (
    <g>
      <Vol d="M-268,-1010 C-200,-1080 -90,-1050 0,-1100 C90,-1050 200,-1080 268,-1010 L256,-300 L-256,-300 Z" c={C.wood} pat="grain" po={0.9} dp={12} />
      <Vol d="M-206,-950 L206,-950 L206,-330 L-206,-330 Z" c="#8A2430" pat="damask" po={0.3} dp={10} />
      {[-1, 1].map((s) => <g key={s}><Vol d={rr(s * 262 - 28, -560, 56, 560, 10)} c={C.wood} pat="grain" po={0.9} dp={7} /><Vol d={ell(s * 262, -1034, 26, 34)} c="#A9762F" dp={5} /></g>)}
      <Vol d={rr(-262, -330, 524, 74, 14)} c={C.woodD} pat="grain" po={0.9} dp={8} />
      <Vol d="M40,-330 L196,-330 C196,-200 170,-110 160,-30 L70,-30 C66,-140 40,-220 40,-330 Z" c="#E6DCC6" dp={8} />
      <Vol d="M62,-46 L170,-46 C206,-36 220,-14 214,0 L56,0 Z" c={C.black} dp={5} />
      <g transform={`rotate(${lean} 0 -330)`}>
        <Vol d="M-150,-800 C-270,-790 -318,-700 -330,-560 L-346,-300 C-200,-250 200,-250 346,-300 L330,-560 C318,-700 270,-790 150,-800 Z" c={robe} pat="damask" po={0.16} dp={15} />
        <Vol d="M-92,-818 L92,-818 L74,-430 L-74,-430 Z" c="#EFE6D2" dp={8}>{[-40, -14, 14, 40].map((x) => <path key={x} d={`M${x * 1.3},-820 L${x},-430`} stroke="#a99a78" strokeWidth={3} opacity={0.7} />)}</Vol>
        {[-1, 1].map((s) => { const p: [number, number][] = [[s * 74, -838], [s * 146, -770], [s * 134, -600], [s * 96, -410], [s * 110, -290]]; return <g key={s}><path d={"M" + p.map((q) => q.join(",")).join("L")} stroke={shade(C.fur, -0.35)} strokeWidth={92} fill="none" strokeLinejoin="round" /><path d={"M" + p.map((q) => q.join(",")).join("L")} stroke={C.fur} strokeWidth={78} fill="none" strokeLinejoin="round" /><Tufts pts={p} w={88} c={C.fur} n={180} len={34} dir={[s * 0.35, 0.9]} seed={s * 13 + 40} sw={3.6} /></g>; })}
        <Arm S={[-232, -716]} T={hL} L={[186, 158]} bend={1} {...A} hand={kL} hs={-1} />
        <Arm S={[232, -716]} T={hR} L={[186, 158]} bend={-1} {...A} hand={kR} hs={1} />
        <g transform="translate(0 -930)"><HenryHead f={f} night /></g>
      </g>
      {/* the bad leg on the stool */}
      <Vol d="M-470,-196 L-250,-196 L-236,-150 L-484,-150 Z" c="#8A2430" pat="damask" po={0.3} dp={6} />
      {[-462, -268].map((x) => <Vol key={x} d={rr(x - 14, -152, 28, 152, 5)} c={C.wood} pat="grain" po={0.9} dp={4} />)}
      <g transform="translate(-40 -318) rotate(71)">
        <Vol d={limb(330, 62, 70, 40)} c="#EDE2C6" dp={9}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-90,${20 + i * 36} L90,${(i % 2 ? 44 : 0) + i * 36}`} stroke={i % 2 ? "#a68f63" : "#c6b48b"} strokeWidth={4} />)}<ellipse cx={8} cy={190} rx={34} ry={42} fill="#C99B4E" opacity={0.45} /></Vol>
        <Vol d="M-40,322 C-52,360 -34,398 0,404 C36,400 50,366 40,322 Z" c={C.skinM} dp={5} />
        {[-24, -8, 8, 23].map((x, i) => <Vol key={x} d={ell(x, 396 - Math.abs(i - 1) * 4, 9.5, 14)} c={C.skinM} dp={2.4} line={1.6} />)}
      </g>
    </g>
  );
};

/* ---------- the queens ---------- */
export type QP = Hd & { gown?: string; hair?: string; hood?: "french" | "gable" | "caul" | "none"; under?: string; iris?: string; noHead?: number; bust?: boolean };
export const QueenHead: React.FC<{ f: F; gown?: string; hair?: string; hood?: QP["hood"]; iris?: string }> = ({ f, gown = C.emerald, hair = C.auburn, hood = "french", iris = "#6B7F4C" }) => {
  const H = "M-80,-36 C-84,-116 84,-116 80,-36 C82,34 50,108 0,112 C-50,108 -82,34 -80,-36 Z";
  return (
    <g transform={`rotate(${f.tilt ?? 0} 0 60)`}>
      <Vol d={limb(110, 40, 34, 48)} c={C.skinM} dp={7} line={null} /><g transform="translate(0 60)"><Vol d={limb(80, 38, 32, 50)} c={C.skinM} dp={7} line={2} /></g>
      <Vol d={H} c={C.skin} dp={8} sh={0.06} line={2.2} />
      <Vol d="M0,-104 C-54,-104 -88,-70 -88,-6 C-84,10 -78,14 -76,8 C-74,-40 -50,-66 0,-82 C50,-66 74,-40 76,8 C78,14 84,10 88,-6 C88,-70 54,-104 0,-104 Z" c={hair} dp={5} line={2} />
      <Tufts pts={[[-6, -90], [-46, -72], [-76, -20]]} w={18} c={hair} n={34} len={36} dir={[-0.7, 0.7]} seed={4} sw={2.2} /><Tufts pts={[[6, -90], [46, -72], [76, -20]]} w={18} c={hair} n={34} len={36} dir={[0.7, 0.7]} seed={8} sw={2.2} />
      <Face f={f} skin={C.skin} ex={35} ey={-8} ew={22} eh={12.5} iris={iris} brow={shade(hair, -0.25)} bw={5.5} my={66} mw={19} lip="#B8433F" nose={42} nw={10} lash />
      {hood === "french" && <g>
        <path d="M-94,36 C-120,-60 -84,-140 0,-142 C84,-140 120,-60 94,36" fill="none" stroke={shade(gown, -0.6)} strokeWidth={47} strokeLinecap="round" />
        <path d="M-94,36 C-120,-60 -84,-140 0,-142 C84,-140 120,-60 94,36" fill="none" stroke={gown} strokeWidth={42} strokeLinecap="round" />
        <path d="M-104,34 C-132,-68 -92,-152 0,-154 C92,-152 132,-68 104,34" fill="none" stroke="#fff" strokeWidth={8} opacity={0.14} />
        <path d="M-82,34 C-104,-52 -72,-118 0,-120 C72,-118 104,-52 82,34" fill="none" stroke="#7a5018" strokeWidth={17} /><path d="M-82,34 C-104,-52 -72,-118 0,-120 C72,-118 104,-52 82,34" fill="none" stroke="url(#goldG)" strokeWidth={13} />
        <Pearls pts={arcP(0, -26, 113, 136, 156, 384, 23)} r={6.4} /><Pearls pts={arcP(0, -22, 88, 98, 158, 382, 21)} r={4} />
      </g>}
      {hood === "gable" && <g><Vol d="M0,-172 L104,-96 L112,70 L80,70 L78,-66 L0,-122 L-78,-66 L-80,70 L-112,70 L-104,-96 Z" c={gown} pat="weave" po={0.6} dp={7} /><path d="M-80,70 L-78,-66 L0,-122 L78,-66 L80,70" fill="none" stroke="url(#goldG)" strokeWidth={11} /><Pearls pts={[[-78, -40], [-79, -10], [-79, 20], [-80, 50], [78, -40], [79, -10], [79, 20], [80, 50], [-40, -94], [0, -122], [40, -94]]} r={5} /></g>}
      {hood === "caul" && <g><Vol d="M-96,-20 C-112,-140 -40,-164 0,-164 C40,-164 112,-140 96,-20 C74,-84 36,-104 0,-104 C-36,-104 -74,-84 -96,-20 Z" c={C.gold} pat="brocade" po={0.6} dp={7} /><Pearls pts={arcP(0, -20, 92, 86, 184, 356, 17)} r={5} /></g>}
    </g>
  );
};
export const Queen: React.FC<QP> = ({ f, hL = [-52, -520], hR = [52, -520], kL = "rest", kR = "rest", pL, pR, bob = 0, gown = C.emerald, hair, hood, under = C.gold, iris, noHead = 0, bust }) => {
  const g = gown;
  const A = {
    up: <Vol d={limb(168, 47, 54, 48)} c={g} pat="damask" po={0.13} dp={9} />,
    fore: <Vol d={limb(146, 28, 32, 20)} c="#EFE6D2" dp={5}>{[-14, 0, 14].map((x) => <path key={x} d={`M${x},0 V150`} stroke="#b3a27d" strokeWidth={2} />)}</Vol>,
    cuff: <g><Ruffle y={140} w={26} /><Vol d="M-46,-26 C-86,20 -96,74 -84,104 C-40,130 40,130 84,104 C96,74 86,20 46,-26 Z" c={under} pat="brocade" po={0.5} dp={9} /><path d="M-84,102 C-40,128 40,128 84,102" stroke="url(#goldG)" strokeWidth={9} fill="none" /></g>,
  };
  return (
    <g>
      {!bust && <g>
        <Vol d="M-92,-572 C-160,-500 -270,-210 -345,-6 C-200,16 200,16 345,-6 C270,-210 160,-500 92,-572 Z" c={g} pat="damask" po={0.13} dp={16}>
          {[-250, -190, -130, 150, 205, 262].map((x) => <path key={x} d={`M${x * 0.28},-560 C${x * 0.55},-380 ${x * 0.95},-160 ${x * 1.12},10`} stroke="#04120e" strokeWidth={11} fill="none" opacity={0.34} />)}
          {[-222, -160, 178, 236].map((x) => <path key={x} d={`M${x * 0.28},-560 C${x * 0.55},-380 ${x * 0.95},-160 ${x * 1.12},10`} stroke="#fff" strokeWidth={7} fill="none" opacity={0.1} />)}
        </Vol>
        <Vol d="M-26,-566 L26,-566 C60,-380 104,-160 126,6 L-126,6 C-104,-160 -60,-380 -26,-566 Z" c={under} pat="brocade" po={0.55} dp={9} />
        {[-1, 1].map((s) => <path key={s} d={`M${s * 26},-566 C${s * 60},-380 ${s * 104},-160 ${s * 126},6`} stroke="url(#goldG)" strokeWidth={10} fill="none" />)}
      </g>}
      <g transform={`translate(0 ${bob})`}>
        {hood !== "none" && noHead < 0.5 && <g transform={`translate(0 -930) rotate(${f.tilt ?? 0} 0 60)`}><Vol d="M-90,-70 C-138,20 -140,170 -128,300 C-60,330 60,330 128,300 C140,170 138,20 90,-70 Z" c={C.black} pat="weave" po={0.6} dp={8} /></g>}
        <Vol d="M-92,-832 L92,-832 L98,-716 L-98,-716 Z" c="#F1E8D4" dp={6} line={null}>{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${-80 + i * 16},-840 V-710`} stroke="#b9a983" strokeWidth={2} opacity={0.7} />)}</Vol>
        <Vol d="M-92,-832 C-138,-822 -164,-796 -160,-752 L-94,-556 C-40,-534 40,-534 94,-556 L160,-752 C164,-796 138,-822 92,-832 L98,-722 L-98,-722 Z" c={g} pat="damask" po={0.13} dp={10} />
        <path d="M-92,-834 L-98,-720 L98,-720 L92,-834" fill="none" stroke="#6d4615" strokeWidth={20} strokeLinejoin="round" /><path d="M-92,-834 L-98,-720 L98,-720 L92,-834" fill="none" stroke="url(#goldG)" strokeWidth={15} strokeLinejoin="round" />
        {[-72, -36, 0, 36, 72].map((x, i) => <Gem key={x} x={x} y={-720} r={6} c={i % 2 ? "#F2EADA" : "#A3182A"} />)}
        <path d="M-96,-560 C-40,-536 40,-536 96,-560" stroke="url(#goldG)" strokeWidth={13} fill="none" />
        <g opacity={1 - noHead}><g transform="translate(0 -930)"><QueenHead f={f} gown={g} hair={hair} hood={hood} iris={iris} /></g></g>
        {noHead < 0.5 && <><Pearls pts={arcP(0, -850, 52, 34, 176, 4, 13)} r={5.4} /><Pearls pts={arcP(0, -838, 66, 62, 170, 10, 15)} r={4.4} /><Gem x={0} y={-764} r={11} /></>}
        <Arm S={[-134, -776]} T={hL} L={[168, 158]} bend={1} {...A} hand={kL} hs={-1} hsc={0.86} prop={pL} upFirst />
        <Arm S={[134, -776]} T={hR} L={[168, 158]} bend={-1} {...A} hand={kR} hs={1} hsc={0.86} prop={pR} upFirst />
      </g>
    </g>
  );
};

/* ---------- lords and guards ---------- */
export const Halberd: React.FC<{ y?: number }> = ({ y = 0 }) => (
  <g transform={`translate(0 ${y})`}>
    <Vol d={rr(-9, -760, 18, 1225, 5)} c={C.wood} pat="grain" po={0.9} dp={3} />
    <path d="M0,-960 L13,-770 L-13,-770 Z M-10,-770 C-60,-800 -104,-770 -116,-700 C-96,-650 -50,-640 -10,-668 Z M10,-752 C40,-756 74,-736 92,-694 C60,-700 34,-690 10,-680 Z" fill="url(#steelG)" stroke="#23282c" strokeWidth={3} strokeLinejoin="round" />
    <Vol d={rr(-14, -776, 28, 120, 4)} c="#6d757c" dp={3} />
  </g>
);
const MF = ["#8a5a34", "#3a2a20", "#b98a50", "#5a3a22", "#7d7a74"];
export const Man: React.FC<Hd & { kind: "lord" | "guard" | "clerk"; v?: number; pole?: boolean; simple?: boolean }> = ({ kind, f, hL, hR, kL = "fist", kR = "fist", pL, pR, v = 0, bob = 0, pole, simple }) => {
  const guard = kind === "guard", lord = kind === "lord", cloth = guard ? "#7C3F1E" : lord ? "#231D22" : "#3E4A3A", hair = lord ? "#8d8980" : MF[v % 5];
  const fw = 78 + (v % 3) * 6;
  const A = { up: <Vol d={limb(170, 52, 64, 48)} c={cloth} pat="weave" po={0.6} dp={9}>{guard && [-26, 0, 26].map((x) => <path key={x} d={`M${x},-50 L${x * 1.1},180`} stroke="#D3A548" strokeWidth={9} />)}</Vol>, fore: <Vol d={limb(146, 46, 48, 32)} c={guard ? "#5b2d15" : cloth} pat="weave" po={0.6} dp={7} />, cuff: <Vol d={rr(-35, 118, 70, 24, 8)} c={guard ? "#8a929a" : "#E9DFC8"} dp={3} /> };
  return (
    <g>
      {!simple && (guard ? [-1, 1].map((s) => <g key={s}><Vol d={`M${s * 24},-330 L${s * 120},-330 L${s * 100},-40 L${s * 44},-40 Z`} c="#4A3626" dp={7} /><Vol d={`M${s * 34},-54 L${s * 108},-54 C${s * 134},-40 ${s * 146},-16 ${s * 140},0 L${s * 30},0 Z`} c={C.black} dp={5} /></g>)
        : <Vol d="M-190,-560 L190,-560 L246,-4 L-246,-4 Z" c={cloth} pat="weave" po={0.5} dp={12}>{[-120, -50, 40, 120].map((x) => <path key={x} d={`M${x * 0.8},-560 L${x * 1.3},0`} stroke="#000" strokeWidth={9} opacity={0.35} />)}</Vol>)}
      <g transform={`translate(0 ${bob})`}>
        <Vol d="M-100,-838 C-190,-826 -220,-760 -212,-640 L-204,-300 C-80,-272 80,-272 204,-300 L212,-640 C220,-760 190,-826 100,-838 Z" c={cloth} pat="weave" po={0.6} dp={13}>{guard && [-150, -110, 110, 150].map((x) => <path key={x} d={`M${x},-840 L${x * 1.1},-270`} stroke="#D3A548" strokeWidth={10} />)}</Vol>
        {guard && <><path d="M-126,-816 C-60,-846 60,-846 126,-816 L150,-620 C100,-530 -100,-530 -150,-620 Z" fill="url(#steelG)" stroke="#23282c" strokeWidth={3} /><path d="M0,-834 V-556" stroke="#3c4248" strokeWidth={4} /><path d="M-132,-640 C-60,-590 60,-590 132,-640" stroke="#fff" strokeWidth={4} fill="none" opacity={0.35} /></>}
        {lord && <>{[-1, 1].map((s) => <g key={s}><path d={`M${s * 60},-846 L${s * 110},-760 L${s * 92},-300`} stroke="#5b3d28" strokeWidth={56} fill="none" /><Tufts pts={[[s * 60, -846], [s * 110, -760], [s * 92, -300]]} w={60} c="#7a5638" n={110} len={30} dir={[s * 0.3, 0.9]} seed={s + 60} /></g>)}<path d="M-96,-800 C-60,-690 60,-690 96,-800" fill="none" stroke="url(#goldG)" strokeWidth={13} strokeDasharray="20 5" /><Gem x={0} y={-712} r={15} sq /></>}
        {kind === "clerk" && <Vol d="M-60,-846 L60,-846 L36,-600 L-36,-600 Z" c="#E9DFC8" dp={5} />}
        <Vol d={rr(-46, -870, 92, 50, 18)} c={guard ? "#5b2d15" : "#E9DFC8"} dp={4} />
        <Arm S={[-176, -770]} T={hL ?? [-150, -470]} L={[170, 156]} bend={1} {...A} hand={kL} hs={-1} prop={pL ?? (pole && v % 2 ? <Halberd /> : null)} skin={C.skinM} />
        <Arm S={[176, -770]} T={hR ?? [150, -470]} L={[170, 156]} bend={-1} {...A} hand={kR} hs={1} prop={pR} skin={C.skinM} />
        <g transform={`translate(0 -962) rotate(${f.tilt ?? 0})`}>
          <Vol d={`M${-fw},-60 C${-fw},-120 ${fw},-120 ${fw},-60 L${fw + 2},20 C${fw},86 46,118 0,118 C-46,118 ${-fw},86 ${-fw - 2},20 Z`} c={C.skinM} dp={8} sh={0.07} />
          {(lord || v % 3 !== 1) && <><Vol d={`M${-fw - 2},0 C${-fw + 8},36 -44,40 0,38 C44,40 ${fw - 8},36 ${fw + 2},0 C${fw + 8},${lord ? 120 : 84} 50,${lord ? 200 : 140} 0,${lord ? 206 : 142} C-50,${lord ? 200 : 140} ${-fw - 8},${lord ? 120 : 84} ${-fw - 2},0 Z`} c={hair} dp={7} sh={0.09} line={null} /><Tufts pts={[[-fw + 4, 40], [-40, 84], [0, 96], [40, 84], [fw - 4, 40]]} w={40} c={hair} n={70} len={lord ? 58 : 34} seed={v + 3} /></>}
          <Face f={f} skin={C.skinM} ex={36} ey={-20} ew={21} eh={10.5} iris="#5a4630" brow={shade(hair, -0.3)} bw={9} my={64} mw={20} lip="#A5564A" nose={42} nw={15} />
          {guard ? <g><path d="M-96,-62 C-96,-176 96,-176 96,-62 Z" fill="url(#steelG)" stroke="#23282c" strokeWidth={3} /><path d="M-138,-54 C-100,-92 100,-92 138,-54 C100,-36 -100,-36 -138,-54 Z" fill="url(#steelG)" stroke="#23282c" strokeWidth={3} /><path d="M0,-150 V-84" stroke="#fff" strokeWidth={5} opacity={0.4} /></g>
            : <Vol d={`M${-fw - 26},-56 C${-fw - 30},-116 -60,-150 0,-150 C60,-150 ${fw + 30},-116 ${fw + 26},-56 C60,-84 -60,-84 ${-fw - 26},-56 Z`} c={lord ? "#1d181c" : "#2d382b"} pat="weave" po={0.8} dp={7} />}
        </g>
      </g>
    </g>
  );
};
export const jit = (i: number, k = 1) => (rnd(i) - 0.5) * k;
