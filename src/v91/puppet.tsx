import React from "react";
import { C, Gem, Pearls, Tufts, Vol, arcP, cl, ell, lerp, limb, rnd, rr, shade } from "./art";

// v85 puppet base (from v82): hands, two-bone arms, eyes and face. Figure units: feet at (0,0), up is negative.
// Henry is recognisable from the Holbein portrait (flat feathered hat, square ginger beard, slashed gold doublet, fur gown),
// Catherine from the 1545 portrait (French hood, square neckline, brocade forepart), here in emerald.
export type F = { look?: [number, number]; blink?: number; brow?: number; frown?: number; smile?: number; open?: number; tilt?: number; wide?: number };
export const live = (t: number, seed = 0): F => {
  const p = (t + seed * 1.37) % 3.6;
  return { blink: p < 0.16 ? 1 - Math.abs(p - 0.08) / 0.08 : 0, tilt: 1.1 * Math.sin(t * 1.1 + seed * 2) };
};
export type HandK = "rest" | "fist" | "flat" | "grip" | "none";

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
export const ik = (S: [number, number], T: [number, number], a: number, b: number, bend: number) => {
  const dx = T[0] - S[0], dy = T[1] - S[1], d = cl(Math.hypot(dx, dy), Math.abs(a - b) + 2, a + b - 1), base = Math.atan2(-dx, dy);
  const A = Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1)), a1 = base + bend * A;
  const E: [number, number] = [S[0] - Math.sin(a1) * a, S[1] + Math.cos(a1) * a];
  const a2 = Math.atan2(-(T[0] - E[0]), T[1] - E[1]), g = 180 / Math.PI;
  return { a1: a1 * g, a2: a2 * g, E, W: [E[0] - Math.sin(a2) * b, E[1] + Math.cos(a2) * b] as [number, number] };
};
type ArmP = { S: [number, number]; T: [number, number]; L: [number, number]; bend: number; up: React.ReactNode; fore: React.ReactNode; cuff?: React.ReactNode; hand?: HandK; hs?: number; hr?: number; hsc?: number; prop?: React.ReactNode; skin?: string; upFirst?: boolean };
export const Arm: React.FC<ArmP> = ({ S, T, L, bend, up, fore, cuff, hand = "rest", hs = 1, hr = 0, hsc = 1, prop, skin, upFirst }) => {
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
export const Face: React.FC<FaceP> = ({ f, skin, ex, ey, ew, eh, iris, brow, bw, my, mw, lip, nose, lash, nw = 14, mous }) => {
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
export type Hd = { f: F; hL?: [number, number]; hR?: [number, number]; kL?: HandK; kR?: HandK; pL?: React.ReactNode; pR?: React.ReactNode; bob?: number };
