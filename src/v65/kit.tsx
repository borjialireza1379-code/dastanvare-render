import React from "react";
import { Easing } from "remotion";
import VO from "./vo.json";

/* ---------- timing ---------- */
export type Wt = { w: string; s: number; e: number };
export const LINES = VO.lines as { n: number; text: string; head: boolean; s: number; e: number; words: Wt[] }[];
export const VO_TOTAL = VO.total;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const IO = Easing.inOut(Easing.cubic), OUT = Easing.out(Easing.cubic), INQ = Easing.in(Easing.cubic);
export const BACK = Easing.out(Easing.back(1.5)), SINE = Easing.inOut(Easing.sin), LIN = (x: number) => x;
export const ramp = (t: number, a: number, b: number, e: (x: number) => number = IO) => e(clamp((t - a) / (b - a)));
export const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b));
export const wob = (t: number, s: number) => Math.sin(t * 1.7 + s * 3.1) * 0.5 + Math.sin(t * 2.9 + s * 1.3) * 0.3 + Math.sin(t * 0.7 + s * 5.7) * 0.2;
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** start (or end) time of the k-th word of line n that contains `sub` */
export const cue = (n: number, sub: string, k = 0, end = false) => {
  const w = LINES[n].words.filter((x) => x.w.includes(sub))[k];
  if (!w) throw new Error(`v65 cue: line ${n} has no «${sub}» #${k}`);
  return end ? w.e : w.s;
};
export const LS = (n: number) => LINES[n].s, LE = (n: number) => LINES[n].e;
/** exponential zoom between two scales */
export const zlerp = (a: number, b: number, k: number) => Math.exp(lerp(Math.log(a), Math.log(b), k));

/* ---------- look ---------- */
export const FA = "Vazirmatn", FT = "Lalezar";
export const C = {
  bg: "#0c0d10", line: "#2c2f39", line2: "#3d414d", me: "#ECE5D5", meSh: "#C9C0AD", ink: "#24211d",
  red: "#FF3B3B", warm: "#FFAE5E", moon: "#E8E3D2", gold: "#F6C46A", green: "#7FD49B", text: "#ECE5D5", dim: "#8a8d98",
};
export type Mood = "night" | "dawn" | "day" | "gray" | "warm" | "dusk";
export const MOOD: Record<Mood, { wall: string; wall2: string; floor: string; sky: [string, string]; line: string; body: "moon" | "sun" | "none"; light: string; la: number }> = {
  night: { wall: "#15161c", wall2: "#101116", floor: "#0a0b0e", sky: ["#060912", "#111a2e"], line: "#2c2f39", body: "moon", light: "#8fa6d6", la: 0.06 },
  dawn: { wall: "#1c1c24", wall2: "#16161d", floor: "#0e0e12", sky: ["#2d3c69", "#e79a63"], line: "#363844", body: "sun", light: "#f0a56c", la: 0.1 },
  day: { wall: "#26252a", wall2: "#1f1e23", floor: "#141317", sky: ["#7fa7d6", "#f2d7ad"], line: "#3e3d46", body: "sun", light: "#ffd9a0", la: 0.12 },
  gray: { wall: "#1b1b1d", wall2: "#161618", floor: "#0e0e0f", sky: ["#303134", "#3c3d40"], line: "#2e2e32", body: "none", light: "#9a9ba0", la: 0.04 },
  warm: { wall: "#2b2320", wall2: "#231c19", floor: "#16110e", sky: ["#f0b56d", "#fde2b0"], line: "#463a33", body: "sun", light: "#ffc77a", la: 0.16 },
  dusk: { wall: "#221c26", wall2: "#1a1520", floor: "#100d12", sky: ["#3b2c5c", "#f08a5d"], line: "#3a3142", body: "sun", light: "#f39a6a", la: 0.12 },
};

export const Defs: React.FC = () => (
  <defs>
    <filter id="f-red" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b" />
      <feFlood floodColor="#ff2b2b" floodOpacity="0.95" />
      <feComposite in2="b" operator="in" result="g" />
      <feMerge><feMergeNode in="g" /><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="f-warm" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="b" />
      <feFlood floodColor="#ffb766" floodOpacity="0.8" />
      <feComposite in2="b" operator="in" result="g" />
      <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="f-blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="f-blur16" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="16" /></filter>
    <radialGradient id="r-warm"><stop offset="0" stopColor="#ffb766" stopOpacity="0.55" /><stop offset="0.45" stopColor="#ff9a40" stopOpacity="0.18" /><stop offset="1" stopColor="#ff9a40" stopOpacity="0" /></radialGradient>
    <radialGradient id="r-red"><stop offset="0" stopColor="#ff3030" stopOpacity="0.5" /><stop offset="0.5" stopColor="#ff2020" stopOpacity="0.14" /><stop offset="1" stopColor="#ff2020" stopOpacity="0" /></radialGradient>
    <radialGradient id="r-moon"><stop offset="0" stopColor="#dfe6ff" stopOpacity="0.5" /><stop offset="1" stopColor="#dfe6ff" stopOpacity="0" /></radialGradient>
    <radialGradient id="r-sun"><stop offset="0" stopColor="#fff1c9" stopOpacity="0.9" /><stop offset="0.35" stopColor="#ffd28a" stopOpacity="0.35" /><stop offset="1" stopColor="#ffb060" stopOpacity="0" /></radialGradient>
    <radialGradient id="r-gold"><stop offset="0" stopColor="#ffd27a" stopOpacity="0.7" /><stop offset="1" stopColor="#ffd27a" stopOpacity="0" /></radialGradient>
    <radialGradient id="r-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.6" /></radialGradient>
    <linearGradient id="l-blanket" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a4870" /><stop offset="1" stopColor="#262f4b" /></linearGradient>
    <linearGradient id="l-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffcf8f" /><stop offset="0.5" stopColor="#ff9f52" /><stop offset="1" stopColor="#e2663a" /></linearGradient>
  </defs>
);

/** full-frame svg with a camera: (cx, cy) world point at the frame centre, zoom z */
export const Scene: React.FC<{ cx?: number; cy?: number; z?: number; rot?: number; bg?: string; children: React.ReactNode; over?: React.ReactNode; filter?: string; op?: number }> = ({ cx = 960, cy = 540, z = 1, rot = 0, bg = C.bg, children, over, filter, op = 1 }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, filter, opacity: op, background: bg }}>
    <Defs />
    <g transform={`translate(960 540) rotate(${rot}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
    {over}
    <rect width={1920} height={1080} fill="url(#r-vig)" />
  </svg>
);

/* ---------- character ---------- */
export type Face = "neutral" | "sad" | "disgust" | "determined" | "happy" | "smile" | "tired" | "worried" | "closed" | "wide" | "smirk" | "grin" | "bliss" | "flat";
export type Pose = { lean?: number; head?: number; lt?: number; lk?: number; rt?: number; rk?: number; la?: number; le?: number; ra?: number; re?: number };
export type Variant = "me" | "shadow" | "friend" | "ghost";
const rad = (d: number) => (d * Math.PI) / 180;
const dv = (deg: number, len: number): [number, number] => [Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len];
const add = (a: [number, number], b: [number, number]): [number, number] => [a[0] + b[0], a[1] + b[1]];
export const POSE = {
  stand: { lt: -3, rt: 3, la: -4, le: 6, ra: 5, re: 8 } as Pose,
  sit: { lt: 86, lk: 88, rt: 92, rk: 90, la: 20, le: 40, ra: 28, re: 50, lean: -4 } as Pose,
  slump: { lt: 80, lk: 76, rt: 88, rk: 84, la: 14, le: 22, ra: 20, re: 26, lean: -16, head: 18 } as Pose,
};
export function walkPose(ph: number, amp = 1, run = false): Pose {
  const s = Math.sin(ph), c = Math.cos(ph);
  const A = (run ? 38 : 24) * amp, K = (run ? 70 : 34) * amp;
  return {
    lean: run ? 10 : 2, head: run ? -6 : 0,
    lt: -A * s, lk: Math.max(0, -c) * K + (run ? 14 : 4), rt: A * s, rk: Math.max(0, c) * K + (run ? 14 : 4),
    la: (run ? 42 : 24) * s * amp, le: run ? 80 : 18, ra: -(run ? 42 : 24) * s * amp, re: run ? 80 : 18,
  };
}
export const walkBob = (ph: number, amp = 1, run = false) => -Math.abs(Math.cos(ph)) * (run ? 9 : 4) * amp;

type CharP = {
  x: number; y: number; s?: number; dir?: number; pose?: Pose; face?: Face; turn?: number; look?: [number, number]; blink?: number;
  v?: Variant; mouth?: number; op?: number; hold?: React.ReactNode; holdBack?: React.ReactNode; glow?: number; rim?: number; noTuft?: boolean;
};
export const Char: React.FC<CharP> = ({ x, y, s = 1, dir = 1, pose = {}, face = "neutral", turn = 0.55, look = [0, 0], blink = 0, v = "me", mouth = 0, op = 1, hold, holdBack, glow = 0, rim = 1, noTuft }) => {
  const P = { lean: 0, head: 0, lt: -3, lk: 0, rt: 3, rk: 0, la: -4, le: 6, ra: 5, re: 8, ...pose };
  const col = v === "shadow" ? { f: "#09090b", sh: "#060607", ink: "#ff5050" } : v === "friend" ? { f: "#C99C76", sh: "#A88160", ink: "#2a1d14" } : v === "ghost" ? { f: "#80838e", sh: "#6b6e78", ink: "#1c1d22" } : { f: C.me, sh: C.meSh, ink: C.ink };
  const H: [number, number] = [0, -76];
  const hipO = 2 + 8 * (1 - turn), shO = 2 + 17 * (1 - turn); // front view: limbs come from the sides
  const leg = (th: number, kn: number, side: number) => { const H2 = add(H, [side * hipO, 0]); const K = add(H2, dv(th, 38)); return { H2, K, F: add(K, dv(th - kn, 38)) }; };
  const up: [number, number] = [Math.sin(rad(P.lean)), -Math.cos(rad(P.lean))];
  const S = add(H, [up[0] * 56, up[1] * 56]);
  const arm = (a: number, e: number, side: number) => { const S2 = add(S, [side * shO, 0]); const E = add(S2, dv(a, 29)); return { S2, E, Hd: add(E, dv(a + e, 27)) }; };
  const bl = leg(P.lt, P.lk, -1), fl = leg(P.rt, P.rk, 1);
  const ba = arm(P.la, P.le, -1), fa = arm(P.ra, P.re, 1);
  const limb = (pts: [number, number][], c: string, w: number, edge?: string) => (
    <>
      {edge && <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={edge} strokeWidth={w + 3} strokeLinecap="round" strokeLinejoin="round" />}
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  const foot = (F: [number, number], c: string) => <ellipse cx={F[0] + 5} cy={F[1] + 1} rx={9.5} ry={5.5} fill={c} />;
  const isSh = v === "shadow";
  const filt = isSh && rim > 0 ? "url(#f-red)" : undefined;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} opacity={op}>
      {glow > 0 && <circle cx={20} cy={-170} r={150} fill="url(#r-warm)" opacity={glow} />}
      <g filter={filt}>
        {/* back limbs */}
        {limb([bl.H2, bl.K, bl.F], col.sh, 15)}
        {foot(bl.F, col.sh)}
        {limb([ba.S2, ba.E, ba.Hd], col.sh, 12)}
        {holdBack && <g transform={`translate(${ba.Hd[0]} ${ba.Hd[1]})`}>{holdBack}</g>}
        {/* torso */}
        <g transform={`translate(${H[0]} ${H[1]}) rotate(${P.lean})`}>
          <rect x={-23} y={-70} width={46} height={78} rx={23} fill={col.f} />
          {/* head */}
          <g transform={`translate(0 -62) rotate(${P.head}) translate(0 -30)`}>
            <Head face={face} turn={turn} look={look} blink={blink} col={col} v={v} mouth={mouth} noTuft={noTuft} />
          </g>
        </g>
        {/* front limbs */}
        {limb([fl.H2, fl.K, fl.F], col.f, 15)}
        {foot(fl.F, col.f)}
        {hold && <g transform={`translate(${fa.Hd[0]} ${fa.Hd[1]})`}>{hold}</g>}
        {limb([fa.S2, fa.E, fa.Hd], col.f, 12, isSh ? undefined : col.sh)}
      </g>
    </g>
  );
};

/** world points of a Char: front hand, back hand, head centre */
export function charPts(x: number, y: number, s: number, dir: number, pose: Pose, turn = 0.55) {
  const P = { lean: 0, head: 0, la: -4, le: 6, ra: 5, re: 8, ...pose };
  const H: [number, number] = [0, -76];
  const up: [number, number] = [Math.sin(rad(P.lean)), -Math.cos(rad(P.lean))];
  const S = add(H, [up[0] * 56, up[1] * 56]);
  const shO = 2 + 17 * (1 - turn);
  const hand = (a: number, e: number, side: number) => add(add(add(S, [side * shO, 0]), dv(a, 29)), dv(a + e, 27));
  const w = (p: [number, number]): [number, number] => [x + p[0] * s * dir, y + p[1] * s];
  return { hand: w(hand(P.ra, P.re, 1)), back: w(hand(P.la, P.le, -1)), head: w(add(H, [up[0] * 92, up[1] * 92])) };
}

/** the head alone (r 31, centre 0,0), facing +x by `turn` */
export const Head: React.FC<{ face: Face; turn: number; look: [number, number]; blink: number; col: { f: string; sh: string; ink: string }; v: Variant; mouth?: number; noTuft?: boolean }> = ({ face, turn, look, blink, col, v, mouth = 0, noTuft }) => {
  const isSh = v === "shadow";
  const ex = [-10 + 14 * turn, 10 + 14 * turn], ey = -3;
  const ink = col.ink;
  const eyeR = face === "wide" ? 1.3 : 1;
  const lid = face === "tired" ? 0.45 : face === "disgust" ? 0.6 : 1;
  const ry = 4.4 * eyeR * lid * (1 - 0.92 * clamp(blink));
  // brow: [lift of the inner end, overall height]
  const BROW: Partial<Record<Face, [number, number]>> = { sad: [5, 0], worried: [7, 2], disgust: [-5, 0], determined: [-4, -1], tired: [2, -1], wide: [0, 4], smirk: [-4, 0], grin: [-5, 0], flat: [0, -1] };
  const [bi, bh] = BROW[face] ?? [0, 0];
  const closedEyes = face === "closed" || face === "happy" || face === "bliss";
  const mx = 13 * turn, my = 13;
  let m: React.ReactNode = null;
  const sw = 3;
  switch (face) {
    case "smile": case "bliss": m = <path d={`M${mx - 8} ${my - 1} Q${mx} ${my + 7} ${mx + 8} ${my - 1}`} stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />; break;
    case "happy": m = <path d={`M${mx - 9} ${my - 2} Q${mx} ${my + 11} ${mx + 9} ${my - 2} Z`} fill={ink} />; break;
    case "sad": case "worried": m = <path d={`M${mx - 7} ${my + 4} Q${mx} ${my - 3} ${mx + 7} ${my + 4}`} stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />; break;
    case "disgust": m = <path d={`M${mx - 8} ${my + 3} Q${mx - 3} ${my - 1} ${mx} ${my + 2} T${mx + 8} ${my + 1}`} stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />; break;
    case "determined": case "flat": m = <path d={`M${mx - 8} ${my + 1} L${mx + 8} ${my + 1}`} stroke={ink} strokeWidth={sw} strokeLinecap="round" />; break;
    case "wide": m = <ellipse cx={mx} cy={my + 2} rx={3.5} ry={4.5} fill={ink} />; break;
    case "smirk": m = <path d={`M${mx - 8} ${my + 2} Q${mx + 2} ${my + 4} ${mx + 9} ${my - 4}`} stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />; break;
    case "grin": m = <path d={`M${mx - 12} ${my - 3} Q${mx} ${my + 14} ${mx + 12} ${my - 3} Q${mx} ${my + 4} ${mx - 12} ${my - 3} Z`} fill={ink} />; break;
    case "closed": m = <path d={`M${mx - 5} ${my + 1} L${mx + 5} ${my + 1}`} stroke={ink} strokeWidth={2.6} strokeLinecap="round" />; break;
    default: m = <path d={`M${mx - 6} ${my + 1} Q${mx} ${my + 3} ${mx + 6} ${my + 1}`} stroke={ink} strokeWidth={sw} fill="none" strokeLinecap="round" />;
  }
  if (mouth > 0.02) m = <ellipse cx={mx} cy={my + 2} rx={5 + 2 * mouth} ry={2 + 6 * mouth} fill={ink} />;
  return (
    <g>
      {!noTuft && v !== "friend" && <path d="M-9 -27 C-12 -44 6 -50 9 -38 C11 -31 2 -30 2 -36" fill="none" stroke={isSh ? col.f : col.sh} strokeWidth={5} strokeLinecap="round" />}
      <circle r={31} fill={col.f} />
      {v === "friend" && <path d="M-31 -2 C-34 -30 -10 -40 8 -36 C26 -33 34 -18 31 -6 C20 -20 0 -24 -20 -16 Z" fill="#2b1d14" />}
      {!isSh && v !== "ghost" && <ellipse cx={-14 + 6 * turn} cy={12} rx={16} ry={11} fill={col.sh} opacity={0.35} />}
      {ex.map((x, i) => {
        const side = i === 0 ? -1 : 1; // -1 = left eye, inner end is +x
        const bx = x + look[0], byy = ey - 11 - bh;
        const brow = (
          <path d={`M${bx - 6 * side * -1} ${byy} L${bx + 6 * side * -1} ${byy - bi}`} transform="" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />
        );
        const eye = closedEyes
          ? <path d={face === "closed" ? `M${x - 5} ${ey} Q${x} ${ey + 4} ${x + 5} ${ey}` : `M${x - 5} ${ey + 1} Q${x} ${ey - 5} ${x + 5} ${ey + 1}`} stroke={ink} strokeWidth={2.8} fill="none" strokeLinecap="round" />
          : <ellipse cx={x + look[0]} cy={ey + look[1]} rx={3.4 * eyeR} ry={Math.max(0.6, ry)} fill={ink} />;
        return <g key={i}>{(bi !== 0 || bh !== 0 || face === "neutral") && face !== "happy" && face !== "bliss" && brow}{eye}{lid < 1 && !closedEyes && <path d={`M${x - 5} ${ey - 2.5} L${x + 5} ${ey - 2.5}`} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />}</g>;
      })}
      {m}
    </g>
  );
};

/* ---------- props ---------- */
/** phone in a hand (local 0,0 = grip point); on = screen light 0..1 */
export const Phone: React.FC<{ w?: number; on?: number; rot?: number; glow?: number; time?: string; dark?: boolean }> = ({ w = 26, on = 1, rot = 0, glow = 1, time, dark }) => {
  const h = w * 2.05, r = w * 0.18;
  return (
    <g transform={`rotate(${rot})`}>
      {on > 0 && glow > 0 && <circle cx={0} cy={-h / 2} r={w * 5} fill="url(#r-warm)" opacity={on * glow} />}
      <rect x={-w / 2} y={-h} width={w} height={h} rx={r} fill="#101012" stroke="#3a3a40" strokeWidth={w * 0.05} />
      <rect x={-w / 2 + w * 0.07} y={-h + w * 0.07} width={w * 0.86} height={h - w * 0.14} rx={r * 0.7} fill={dark ? "#0a0a0c" : "url(#l-screen)"} opacity={dark ? 1 : on} />
      {!dark && on > 0.05 && !time && [0.22, 0.42, 0.62].map((yy, i) => (
        <rect key={i} x={-w * 0.34} y={-h + h * yy} width={w * 0.68} height={h * 0.13} rx={w * 0.06} fill="#fff4e0" opacity={0.22 * on} />
      ))}
      {time && <text x={0} y={-h * 0.72} textAnchor="middle" fontFamily={FA} fontWeight={700} fontSize={w * 0.3} fill="#f4efe6" opacity={on}>{time}</text>}
    </g>
  );
};

/** bedroom: floor at y 860. Bed x 930–1560 (head end right), nightstand x 640–800, window x 250–520 */
export const Bedroom: React.FC<{ mood?: Mood; t?: number; drawer?: number; clock?: string; lamp?: number; inDrawer?: React.ReactNode; curtain?: number; noBed?: boolean; sunY?: number; lite?: boolean }> = ({ mood = "night", t = 0, drawer = 0, clock = "00:12", lamp = 0, inDrawer, curtain = 0, noBed, sunY, lite }) => {
  const M = MOOD[mood];
  const gid = `sky-${mood}`;
  const sy = sunY ?? (mood === "dawn" ? 470 : 330);
  return (
    <g>
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={M.sky[0]} /><stop offset="1" stopColor={M.sky[1]} /></linearGradient></defs>
      <rect x={-2000} y={-1000} width={6000} height={1860} fill={M.wall} />
      <rect x={-2000} y={700} width={6000} height={160} fill={M.wall2} />
      <rect x={-2000} y={860} width={6000} height={1400} fill={M.floor} />
      <line x1={-2000} y1={860} x2={4000} y2={860} stroke={M.line} strokeWidth={3} />
      <line x1={-2000} y1={826} x2={4000} y2={826} stroke={M.line} strokeWidth={2} opacity={0.6} />
      {/* window */}
      <g>
        <rect x={250} y={250} width={270} height={270} rx={6} fill={`url(#${gid})`} />
        {M.body === "moon" && <g><circle cx={440} cy={318} r={70} fill="url(#r-moon)" /><circle cx={440} cy={318} r={24} fill={C.moon} /></g>}
        {M.body === "sun" && <g><circle cx={400} cy={sy} r={140} fill="url(#r-sun)" /><circle cx={400} cy={sy} r={30} fill="#fff0cf" /></g>}
        {M.body === "moon" && [[290, 290], [480, 440], [330, 470], [500, 270]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={1.8} fill="#cfd8ff" opacity={0.35 + 0.35 * Math.sin(t * 2 + i * 2)} />)}
        <rect x={250} y={250} width={270} height={270} rx={6} fill="none" stroke={M.line} strokeWidth={8} />
        <line x1={385} y1={250} x2={385} y2={520} stroke={M.line} strokeWidth={6} />
        <line x1={250} y1={385} x2={520} y2={385} stroke={M.line} strokeWidth={6} />
        <rect x={236} y={520} width={298} height={14} rx={4} fill={M.line} />
        {/* curtains */}
        <path d={`M228 228 L${300 - 60 * curtain} 228 C${290 - 60 * curtain} 360 ${310 - 60 * curtain} 480 ${292 - 60 * curtain} 560 L228 560 Z`} fill={M.wall2} stroke={M.line} strokeWidth={3} />
        <path d={`M542 228 L${470 + 60 * curtain} 228 C${480 + 60 * curtain} 360 ${460 + 60 * curtain} 480 ${478 + 60 * curtain} 560 L542 560 Z`} fill={M.wall2} stroke={M.line} strokeWidth={3} />
        <rect x={214} y={218} width={342} height={10} rx={5} fill={M.line} />
      </g>
      {/* window light on the floor */}
      {!lite && <path d="M250 860 L520 860 L600 1000 L170 1000 Z" fill={M.light} opacity={M.la} filter="url(#f-blur16)" />}
      {/* nightstand */}
      <g>
        {lamp > 0 && <circle cx={760} cy={600} r={260} fill="url(#r-warm)" opacity={lamp} />}
        <rect x={640} y={700} width={160} height={150} rx={8} fill="#1b1c22" stroke={M.line} strokeWidth={3} />
        <rect x={652} y={850} width={10} height={10} fill={M.line} /><rect x={778} y={850} width={10} height={10} fill={M.line} />
        {/* drawer (slides toward the viewer: drawn lower and bigger) */}
        <g transform={`translate(${-6 * drawer} ${22 * drawer})`}>
          {drawer > 0.02 && <rect x={652} y={748 - 30 * drawer} width={136} height={30 * drawer + 4} fill="#0d0e11" stroke={M.line} strokeWidth={2} />}
          {inDrawer}
          <rect x={650} y={752} width={140} height={44} rx={4} fill="#202128" stroke={M.line} strokeWidth={3} />
          <rect x={704} y={769} width={32} height={8} rx={4} fill={M.line} />
        </g>
        <rect x={650} y={806} width={140} height={36} rx={4} fill="#1d1e24" stroke={M.line} strokeWidth={2} opacity={0.8} />
        {/* clock */}
        <rect x={658} y={668} width={86} height={34} rx={7} fill="#0b0b0d" stroke={M.line} strokeWidth={2} />
        <text x={701} y={693} textAnchor="middle" fontFamily="Chakra Petch" fontWeight={600} fontSize={22} fill="#ff4d4d" style={{ letterSpacing: 1 }}>{clock}</text>
        {/* lamp */}
        <rect x={760} y={690} width={26} height={10} rx={3} fill={M.line} />
        <rect x={770} y={628} width={6} height={62} fill={M.line} />
        <path d="M746 640 L800 640 L788 598 L758 598 Z" fill={lamp > 0.1 ? "#f3c98d" : "#24252c"} stroke={M.line} strokeWidth={2} />
      </g>
      {!noBed && <Bed />}
    </g>
  );
};
export const Bed: React.FC<{ line?: string }> = ({ line = "#2c2f39" }) => (
  <g>
    <rect x={1520} y={590} width={52} height={270} rx={16} fill="#1c1d23" stroke={line} strokeWidth={3} />
    <rect x={930} y={760} width={600} height={70} rx={14} fill="#22242c" stroke={line} strokeWidth={3} />
    <rect x={940} y={830} width={14} height={30} fill={line} />
    <rect x={1490} y={830} width={14} height={30} fill={line} />
    <ellipse cx={1440} cy={746} rx={70} ry={24} fill="#c9c4b8" />
    <ellipse cx={1440} cy={740} rx={60} ry={14} fill="#d8d3c7" />
  </g>
);
/** blanket over a sleeper; `lift` raises it (tossing) */
export const Blanket: React.FC<{ lift?: number; x0?: number }> = ({ lift = 0, x0 = 940 }) => (
  <path d={`M${x0} 770 C${x0} ${742 - lift} ${x0 + 120} ${728 - lift} ${x0 + 260} ${730 - lift * 1.4} C${x0 + 360} ${728 - lift} ${x0 + 420} ${722 - lift * 0.6} 1395 728 L1400 790 L${x0} 790 Z`} fill="url(#l-blanket)" stroke="#45547f" strokeWidth={2} />
);

/** someone in bed: head on the pillow (face up), blanket over the body */
export const Sleeper: React.FC<{ face: Face; t: number; look?: [number, number]; lift?: number; roll?: number; mouth?: number }> = ({ face, t, look = [0, -1], lift = 0, roll = 0, mouth = 0 }) => (
  <g>
    <g transform={`translate(1432 712) rotate(${roll}) matrix(0 -2.2 -2.2 0 0 0)`}>
      <Head face={face} turn={0.5} look={look} blink={0} col={{ f: C.me, sh: C.meSh, ink: C.ink }} v="me" mouth={mouth} />
    </g>
    <Blanket lift={lift + Math.sin(t * 1.6) * 2} />
  </g>
);
/** clip: only above the floor line (y < 860) */
export const ABOVE = "v65-above";
export const AboveClip: React.FC = () => <clipPath id={ABOVE}><rect x={-3000} y={-3000} width={9000} height={3860} /></clipPath>;

/** line-art brain centred on 0,0 (≈ 560 × 400) */
export const Brain: React.FC<{ stroke?: string; fill?: string; sw?: number; children?: React.ReactNode }> = ({ stroke = C.me, fill = "#17171c", sw = 6, children }) => {
  const N = 12, pts: [number, number][] = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + 0.2; pts.push([Math.cos(a) * 250, Math.sin(a) * 172 * (Math.sin(a) > 0 ? 0.86 : 1)]); }
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < N; i++) { const p = pts[i], q = pts[(i + 1) % N]; d += ` Q${((p[0] + q[0]) / 2) * 1.14} ${((p[1] + q[1]) / 2) * 1.14} ${q[0]} ${q[1]}`; }
  const g = { stroke, strokeWidth: sw * 0.8, fill: "none", strokeLinecap: "round" as const, opacity: 0.75 };
  return (
    <g>
      <path d="M70 120 C80 170 100 205 128 228" stroke={stroke} strokeWidth={sw * 7} strokeLinecap="round" fill="none" />
      <path d="M70 120 C80 170 100 205 128 228" stroke={fill} strokeWidth={sw * 5.4} strokeLinecap="round" fill="none" />
      <path d={d + " Z"} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      {children}
      <path d="M-15 -176 C-5 -110 -38 -60 -8 0 C12 50 -18 92 2 140" {...g} />
      <path d="M-212 -36 C-160 -70 -118 -18 -76 -50 C-44 -72 -66 -112 -108 -124" {...g} />
      <path d="M-218 62 C-166 40 -132 92 -82 70 C-58 60 -60 110 -40 128" {...g} />
      <path d="M50 -132 C96 -98 140 -138 196 -96" {...g} />
      <path d="M62 -28 C106 -48 140 6 212 -12" {...g} />
      <path d="M44 72 C88 52 120 104 178 76" {...g} />
    </g>
  );
};

/** a little chair-less sofa (seat top y 740) */
export const Couch: React.FC<{ x?: number; w?: number; c?: string; line?: string }> = ({ x = 640, w = 640, c = "#2a2c36", line = "#3a3d48" }) => (
  <g>
    <rect x={x} y={640} width={w} height={130} rx={30} fill={c} stroke={line} strokeWidth={3} />
    <rect x={x + 20} y={736} width={w - 40} height={60} rx={18} fill="#30333e" stroke={line} strokeWidth={3} />
    <rect x={x - 30} y={700} width={70} height={130} rx={26} fill={c} stroke={line} strokeWidth={3} />
    <rect x={x + w - 40} y={700} width={70} height={130} rx={26} fill={c} stroke={line} strokeWidth={3} />
    <rect x={x + 10} y={830} width={12} height={30} fill={line} /><rect x={x + w - 22} y={830} width={12} height={30} fill={line} />
  </g>
);

/** big Persian/latin text in svg */
export const Tx: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; c?: string; w?: number; op?: number; anchor?: "start" | "middle" | "end"; font?: string; rot?: number; ls?: number }> = ({ x, y, size, children, c = C.text, w = 700, op = 1, anchor = "middle", font = FA, rot = 0, ls }) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={w} fontSize={size} fill={c} opacity={op} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} style={{ direction: "rtl", letterSpacing: ls }}>{children}</text>
);

export const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

/** "z" letters floating up from (x, y) */
export const Zzz: React.FC<{ x: number; y: number; t: number; op?: number }> = ({ x, y, t, op = 1 }) => (
  <g opacity={op}>
    {[0, 1, 2].map((i) => {
      const p = ((t * 0.5 + i / 3) % 1);
      return <text key={i} x={x + p * 40 + Math.sin(p * 6) * 6} y={y - p * 90} fontFamily="Chakra Petch" fontWeight={600} fontSize={18 + 14 * p} fill={C.me} opacity={Math.sin(p * Math.PI) * 0.8}>z</text>;
    })}
  </g>
);
