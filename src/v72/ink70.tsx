import React from "react";

// v70 toon: old hand-inked cel look, drawn entirely in code (user's director prompt, 2026-12-08).
// Every line is a filled variable-width polygon (Catmull–Rom centre line, pressure swell, tapered ends, slight wobble) —
// never an SVG stroke. Each part keeps its own fixed seed so still details don't shimmer between frames.
export type Pt = [number, number];

/* ---------- locked palette ---------- */
export const K = {
  ink: "#170b08", fine: "#4d140a",
  cobalt: "#3a55b4", cobaltD: "#26367a", cobaltN: "#1b2457",
  skin: "#f0785f", skinD: "#c24c3c", skinL: "#ffa98e",
  cream: "#f6e7c8", creamD: "#d9c3a0", lilac: "#dccbf2",
  red: "#b3141c", redD: "#7a0a10", gold: "#e9b23c", goldD: "#a8741c",
  black: "#1d1412", beard: "#22120c", grey: "#b9b1b8",
  sky: "#bcd3ee", salmon: "#f4a18c", pink: "#f2a7a0", violet: "#8a7fc0",
};

export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = (x: number) => x * x * (3 - 2 * x);
export const vnoise = (seed: number, x: number) => { const i = Math.floor(x), f = x - i; return rnd(seed * 17.3 + i) * (1 - sm(f)) + rnd(seed * 17.3 + i + 1) * sm(f); };

/* Catmull–Rom resampling */
export const smooth = (pts: Pt[], n = 7, closed = false): Pt[] => {
  if (pts.length < 3) return pts;
  const out: Pt[] = [];
  const N = pts.length, segs = closed ? N : N - 1;
  const P = (i: number) => (closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < segs; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(pts[N - 1]);
  return out;
};

type InkOpt = { closed?: boolean; taper?: number; wob?: number; press?: number; n?: number };
/* the pen: a centre line → a filled polygon (closed lines = ring with evenodd) */
export const inkD = (pts: Pt[], w: number, seed: number, o: InkOpt = {}): string => {
  const P = smooth(pts, o.n ?? 7, o.closed);
  const N = P.length;
  if (N < 2) return "";
  const tap = o.taper ?? 0.22, wob = o.wob ?? 0.9, press = o.press ?? 0.45;
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const nx = -ty, ny = tx, s = i / (N - 1);
    const end = o.closed ? 1 : Math.min(1, s / tap, (1 - s) / tap);
    const shape = o.closed ? 1 : Math.sqrt(Math.max(0, end));
    const pr = 1 + press * (vnoise(seed, s * 3.1) - 0.5) * 2;
    const hw = (w / 2) * Math.max(0.06, shape) * pr;
    const wb = wob * (vnoise(seed + 9, s * 5.3) - 0.5) * 2;
    const cx = P[i][0] + nx * wb, cy = P[i][1] + ny * wb;
    L.push([cx + nx * hw, cy + ny * hw]); R.push([cx - nx * hw, cy - ny * hw]);
  }
  const f = (q: Pt[]) => q.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  return o.closed ? `${f(L)}Z${f(R)}Z` : `${f(L)}${f(R.reverse()).replace(/^M/, "L")}Z`;
};
/* a flat fill with a hand-cut edge */
export const blobD = (pts: Pt[], seed: number, jit = 1.2, n = 5): string => {
  const P = smooth(pts, n, true).map((p, i) => [p[0] + (rnd(seed + i) - 0.5) * jit, p[1] + (rnd(seed + i + 99) - 0.5) * jit] as Pt);
  return P.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("") + "Z";
};

export const Ink: React.FC<{ p: Pt[]; w?: number; s: number; c?: string; closed?: boolean; taper?: number; wob?: number; press?: number; op?: number }> = ({ p, w = 4, s, c = K.ink, closed, taper, wob, press, op }) => (
  <path d={inkD(p, w, s, { closed, taper, wob, press })} fill={c} fillRule="evenodd" opacity={op} />
);
export const Fill: React.FC<{ p: Pt[]; c: string; s: number; jit?: number; op?: number }> = ({ p, c, s, jit, op }) => <path d={blobD(p, s, jit)} fill={c} opacity={op} />;
/* fill + its ink outline */
export const Part: React.FC<{ p: Pt[]; c: string; s: number; w?: number; line?: string }> = ({ p, c, s, w = 4.5, line }) => (
  <>
    <Fill p={p} c={c} s={s} />
    <Ink p={p} w={w} s={s + 1} closed c={line ?? K.ink} />
  </>
);

/* ---------- texture marks ---------- */
export const Ticks: React.FC<{ x: number; y: number; w: number; h: number; n: number; s: number; len?: number; ang?: number; c?: string; wd?: number }> = ({ x, y, w, h, n, s, len = 10, ang = -0.6, c = K.fine, wd = 2.2 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const px = x + rnd(s + i) * w, py = y + rnd(s + i + 50) * h, a = ang + (rnd(s + i + 7) - 0.5) * 0.5, l = len * (0.6 + 0.6 * rnd(s + i + 3));
      return <Ink key={i} p={[[px, py], [px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5], [px + Math.cos(a) * l, py + Math.sin(a) * l]]} w={wd} s={s + i * 3} c={c} taper={0.45} wob={0.2} />;
    })}
  </>
);
export const Dots: React.FC<{ x: number; y: number; w: number; h: number; n: number; s: number; r?: number; c?: string }> = ({ x, y, w, h, n, s, r = 1.8, c = K.fine }) => (
  <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={x + rnd(s + i) * w} cy={y + rnd(s + i + 31) * h} r={r * (0.6 + 0.7 * rnd(s + i + 5))} fill={c} />)}</>
);
/* a row of short dashes along a line */
export const DashRow: React.FC<{ a: Pt; b: Pt; n: number; s: number; c?: string; w?: number }> = ({ a, b, n, s, c = K.fine, w = 2.4 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const u0 = (i + 0.15) / n, u1 = (i + 0.6) / n;
      return <Ink key={i} p={[[a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0], [a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1]]} w={w} s={s + i} c={c} taper={0.5} wob={0.3} />;
    })}
  </>
);
/* a barbed edge (beards, fur): spikes along a curve, pointing to its left */
export const barbs = (pts: Pt[], n: number, len: number, seed: number): Pt[] => {
  const P = smooth(pts, 6);
  const out: Pt[] = [];
  const tot = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * tot, k = Math.min(tot - 1, Math.floor(f)), u = f - k;
    const x = P[k][0] + (P[k + 1][0] - P[k][0]) * u, y = P[k][1] + (P[k + 1][1] - P[k][1]) * u;
    const tx = P[k + 1][0] - P[k][0], ty = P[k + 1][1] - P[k][1], l = Math.hypot(tx, ty) || 1;
    const nx = -ty / l, ny = tx / l, d = i % 2 ? len * (0.6 + 0.8 * rnd(seed + i)) : 0;
    out.push([x + nx * d, y + ny * d]);
  }
  return out;
};
/* a medallion / brocade scroll for patterned cloth */
export const Medallion: React.FC<{ x: number; y: number; r: number; s: number; c?: string; c2?: string }> = ({ x, y, r, s, c = K.gold, c2 = K.fine }) => (
  <g>
    <Fill p={Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.628) * r * (i % 2 ? 0.75 : 1), y + Math.sin(i * 0.628) * r * (i % 2 ? 0.75 : 1)] as Pt)} c={c} s={s} />
    <Ink p={Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.628) * r * (i % 2 ? 0.75 : 1), y + Math.sin(i * 0.628) * r * (i % 2 ? 0.75 : 1)] as Pt)} w={2} s={s + 1} closed c={c2} />
    <circle cx={x} cy={y} r={r * 0.25} fill={c2} />
  </g>
);

/* ---------- the film finish (applied to the whole composed frame) ---------- */
export const FinishDefs: React.FC<{ seed: number }> = ({ seed }) => (
  <defs>
    <filter id="cel" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={0.7} result="soft" />
      {/* chroma offset: red 2 px right, blue 1 px left */}
      <feColorMatrix in="soft" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feOffset in="r" dx={2} result="r2" />
      <feColorMatrix in="soft" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
      <feColorMatrix in="soft" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
      <feOffset in="b" dx={-1} result="b2" />
      <feBlend in="r2" in2="g" mode="screen" result="rg" />
      <feBlend in="rg" in2="b2" mode="screen" result="rgb" />
      {/* warmth + lifted deep-brown blacks */}
      {/* v72 horror: cold, half-desaturated, blue-lifted blacks */}
      <feColorMatrix in="rgb" type="matrix" values="0.74 0.2 0.06 0 0.004  0.1 0.8 0.1 0 0.012  0.08 0.16 0.86 0 0.03  0 0 0 1 0" result="warm" />
      {/* gentle bloom */}
      <feGaussianBlur in="warm" stdDeviation={10} result="bl" />
      <feComponentTransfer in="bl" result="bl2"><feFuncR type="linear" slope={0.18} /><feFuncG type="linear" slope={0.16} /><feFuncB type="linear" slope={0.12} /></feComponentTransfer>
      <feBlend in="warm" in2="bl2" mode="screen" />
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={seed} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0.33 0.33 0.33 0 -0.25" />
    </filter>
    <filter id="mottle" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency={0.004} numOctaves={3} seed={4} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0.9 -0.35" />
    </filter>
    <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.4" stopColor="#020306" stopOpacity={0} /><stop offset="1" stopColor="#020306" stopOpacity={0.85} /></radialGradient>
  </defs>
);
export const FinishTop: React.FC<{ t: number; w: number; h: number }> = ({ t, w, h }) => (
  <>
    <rect x={-60 + 30 * Math.sin(t * 0.21)} y={-60 + 30 * Math.cos(t * 0.17)} width={w + 120} height={h + 120} filter="url(#mottle)" opacity={0.16} />
    <rect width={w} height={h} fill="url(#vig)" />
    <rect width={w} height={h} filter="url(#grain)" opacity={0.1} style={{ mixBlendMode: "overlay" }} />
  </>
);
