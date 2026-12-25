// v80 «دفتر استیکر» — stop-motion of the user's own journal page: 16 aligned photos + the stickers cut out of them.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { EVENTS, Ev, FINALE, PHOTOS, TICKS } from "./timeline";

export const V80_FPS = 30;
export const V80_FRAMES = TICKS * 3;

// page space 1296x2304 -> screen
const S = 1080 / 1246, OX = -30, OY = -89;
const PINK = "#ff8da1", GOLD = "#f5b62f", MINT = "#74c9b0", INK = "#3a2c28", LILAC = "#b79ae0";
const rnd = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// leaf shadows on the table: x, y, angle, size, pairs of leaves
const SPRIGS: [number, number, number, number, number][] = [[1390, 2330, 205, 1.35, 7], [1330, 1880, 172, 0.9, 5], [-70, 2360, -58, 1.15, 5]];

// ---------- hand-drawn doodles (redrawn slightly on every other tick, like real stop-motion)
const star = (r: number) => Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; return `${i ? "L" : "M"}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join("") + "Z";
const HEART = "M0 9 C-14 -2 -11 -13 -4.5 -12 C-1.5 -11.6 0 -8.6 0 -7 C0 -8.6 1.5 -11.6 4.5 -12 C11 -13 14 -2 0 9Z";
const TWINKLE = "M0 -14 C1.6 -3.4 3.4 -1.6 14 0 C3.4 1.6 1.6 3.4 0 14 C-1.6 3.4 -3.4 1.6 -14 0 C-3.4 -1.6 -1.6 -3.4 0 -14Z";
const DROP = "M0 -13 C6 -4 8 1 8 5 A8 8 0 0 1 -8 5 C-8 1 -6 -4 0 -13Z";
const NOTE = "M-3 9 A6 4.6 -20 1 1 -3.2 7 L-3 -14 C2 -11 8 -10 7 -1 C5 -6 1 -7 -0.6 -7.4 L-0.4 8Z";

const Shape: React.FC<{ d: string; x: number; y: number; s: number; r: number; fill: string }> = ({ d, x, y, s, r, fill }) => (
  <path d={d} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={fill} stroke={INK} strokeWidth={2.2 / Math.sqrt(s)} strokeLinejoin="round" />
);

const Doodle: React.FC<{ e: Ev; k: number }> = ({ e, k }) => {
  const [bx, by, w, h] = e.box, cx = bx + w / 2, cy = by + h / 2, L = e.doodle === "beats" || e.doodle === "ha" || e.doodle === "notes" ? 13 : 9;
  if (!e.doodle || k < 0 || k >= L) return null;
  const p = 1 - (1 - Math.min(1, (k + 1) / 5)) ** 2, out = k > L - 4 ? (L - k) / 4 : 1, wob = (i: number) => (rnd(i + (k >> 1) * 9.7) - 0.5) * 12;
  const seed = e.at;
  const ring = (n: number, d: string[], cols: string[], size: number, reach = 46) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + rnd(seed + i) * 0.5, rx = w / 2 + reach * p, ry = h / 2 + reach * p;
    return <Shape key={i} d={d[i % d.length]} x={cx + Math.cos(a) * rx} y={cy + Math.sin(a) * ry} s={size * 1.45 * (0.75 + rnd(seed + i * 3) * 0.6) * p * out} r={(rnd(seed + i * 7) - 0.5) * 50 + wob(i)} fill={cols[i % cols.length]} />;
  });
  const ticks = (n: number, col: string, r0: number, r1: number) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.15, q = (r: number): [number, number] => [cx + Math.cos(a) * (w / 2 + r), cy + Math.sin(a) * (h / 2 + r)], A = q(lerp(r0, r1 * 0.75, p)), B = q(lerp(r0, r1, p));
    return <line key={i} x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={col} strokeWidth={9 * out} strokeLinecap="round" />;
  });
  switch (e.doodle) {
    case "drops": return <>{ring(9, [DROP], ["#8fd0ee", "#c2e8f6"], 1.7, 34)}</>;
    case "hearts": return <>{ring(8, [HEART, HEART, TWINKLE], [PINK, "#ffc0cb", GOLD], 1.9)}</>;
    case "stars": return <>{ring(7, [TWINKLE], ["#fff", GOLD, "#ffd9e0"], 1.6, 26)}</>;
    case "puff": return <>{ticks(14, INK, 8, 66)}{ring(5, [TWINKLE], [GOLD, "#fff"], 1.4, 60)}</>;
    case "rays": return <>{ticks(18, GOLD, 14, 74)}{ring(6, [TWINKLE], ["#fff6d0", GOLD], 1.6, 80)}</>;
    case "notes": return <>{Array.from({ length: 6 }, (_, i) => { const q = Math.max(0, k - i) / 9; return q > 0 && q < 1 ? <Shape key={i} d={NOTE} x={cx + (i % 2 ? 1 : -1) * (40 + i * 18) + Math.sin(q * 7 + i) * 14} y={by + 20 - q * 150} s={2.3 * Math.min(1, q * 4) * Math.min(1, (1 - q) * 3)} r={wob(i) * 1.6} fill={[PINK, MINT, GOLD, LILAC][i % 4]} /> : null; })}</>;
    case "beats": { const b = k % 4 < 2 ? 1 : 0.55; return <>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${bx + 6 - i * 24} ${by + 60}) rotate(-10)`}><path d={`M0 ${20 - i * 8} Q-13 ${60} 0 ${100 + i * 8}`} fill="none" stroke={PINK} strokeWidth={7 * b * out} strokeLinecap="round" /></g>)}{ring(4, ["M-9 -12 L3 -4 L-5 3 L9 13"], ["none"], 1.6 * b, 26)}</>; }
    case "ha": return <>{ring(10, [star(12), TWINKLE], [GOLD, PINK, MINT], 1.8, 40)}</>;
    default: return <>{ring(8, [TWINKLE], [GOLD, "#fff"], 1.6)}</>;
  }
};

// the pen that writes: the user's black fineliner and gold marker, drawn
const Pen: React.FC<{ x: number; y: number; kind: "ink" | "gold"; r: number }> = ({ x, y, kind, r }) => {
  const g = kind === "gold", b = g ? "#e0a21c" : "#35302f", hi = g ? "#f7cb5c" : "#5f5754", w = g ? 30 : 19;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`} style={{ filter: "drop-shadow(14px 18px 9px rgba(90,60,40,.35))" }}>
      <path d={g ? "M-7 0 L6 -5 L9 -26 L-9 -26Z" : "M0 0 L5 -24 L-5 -24Z"} fill={g ? "#c98d12" : "#222"} />
      <path d={`M-9 -24 L9 -24 L${w} -62 L${-w} -62Z`} fill={g ? "#fff3d8" : "#d9d2cc"} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={-w} y={-400} width={2 * w} height={340} rx={9} fill={b} stroke={INK} strokeWidth={2.5} />
      <rect x={-w + 6} y={-392} width={w * 0.45} height={324} rx={4} fill={hi} />
      <rect x={-w} y={-120} width={2 * w} height={12} fill={hi} />
    </g>
  );
};

const Cut: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  const [x, y, w, h] = e.box, n = e.n ?? 6;
  const base: React.CSSProperties = { position: "absolute", left: x, top: y, width: w, height: h };
  const src = staticFile(`v80/c-${e.id}.png`);
  if (e.mode === "fly") {
    const k = t - (e.at - n); if (k < 0 || t >= e.until) return null;
    if (t < e.at) {
      const p = k / n, q = p * p * (3 - 2 * p), [dx, dy, r] = e.from ?? [0, 0, 0], hop = Math.abs(Math.sin(Math.PI * p * (e.hops ?? 1))) * (e.scale ? 0 : 90) * (1 - p * 0.4);
      const sc = e.scale ? lerp(e.scale, 1, p * p) : lerp(1.16, 1.05, q), lift = e.scale && e.scale < 1 ? 6 : 14 + 26 * (1 - p) + hop * 0.2;
      return <Img src={src} style={{ ...base, transform: `translate(${dx * (1 - q)}px, ${dy * (1 - q) - hop}px) rotate(${r * (1 - q) + (e.hops ? Math.sin(p * 9) * 5 : 0)}deg) scale(${sc})`, filter: `drop-shadow(${lift * 0.5}px ${lift}px ${lift * 0.55}px rgba(95,62,40,.36))` }} />;
    }
    const s = t - e.at, sq = [[1.07, 0.92], [0.97, 1.04], [1.01, 0.99]][s] ?? [1, 1], sh = e.shiver && s > 1 && s < 2 + e.shiver ? (s % 2 ? 1 : -1) * 1.1 : 0;
    return <Img src={src} style={{ ...base, transformOrigin: "50% 80%", transform: `rotate(${sh}deg) translateX(${sh * 3}px) scale(${sq[0]}, ${sq[1]})`, filter: "drop-shadow(1px 2px 2px rgba(95,62,40,.3))" }} />;
  }
  if (t < e.at || t >= e.until) return null;
  const p = Math.min(1, (t - e.at + 1) / n);
  if (e.mode === "unroll") return <Img src={src} style={{ ...base, clipPath: `inset(-5% ${100 * (1 - p)}% -5% 0)` }} />;
  const L = e.lines ?? [0, h], m = L.length - 1;
  return <>{Array.from({ length: m }, (_, i) => { const q = Math.max(0, Math.min(1, p * m - i)); return <Img key={i} src={src} style={{ ...base, clipPath: `inset(${L[i]}px ${(100 * (1 - q)).toFixed(1)}% ${h - L[i + 1]}px 0)` }} />; })}</>;
};

const PenFor: React.FC<{ e: Ev; t: number }> = ({ e, t }) => {
  if (e.mode !== "write" || !e.pen) return null;
  const n = e.n ?? 8, k = t - e.at; if (k < -2 || k > n + 1) return null;
  const [x, y, w, h] = e.box, L = e.lines ?? [0, h], m = L.length - 1;
  const p = Math.max(0, Math.min(0.999, (k + 1) / n)) * m, i = Math.floor(p), q = p - i, off = k < 0 ? -k * 90 : k >= n ? (k - n + 1) * 110 : 0;
  const slope = e.id === "bad" ? 38 : 0;
  return <Pen kind={e.pen} x={x + w * q + off} y={y + lerp(L[i], L[i + 1], 0.62) + (k >= 0 && k < n ? (k % 2 ? 1 : -1) * (e.pen === "gold" ? 26 : 9) : 0) - slope * (q - 0.5) + off * 0.7} r={34 + (k % 2) * 4} />;
};

export const V80: React.FC<{ silent?: boolean }> = () => {
  const frame = useCurrentFrame(), t = Math.floor(frame / 3);
  const photo = PHOTOS.filter(([a]) => a <= t).pop()![1], src = staticFile(`v80/s${photo}.jpg`);
  const drift = Math.sin(t / 34) * 26, fin = t - FINALE;
  const full: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: 1296, height: 2304 };
  return (
    <AbsoluteFill style={{ background: "#f7ecdd", overflow: "hidden" }}>
      <div style={{ ...full, transformOrigin: "0 0", transform: `scale(${S}) translate(${OX}px, ${OY}px)` }}>
        <Img src={src} style={full} />
        {/* miniature look: the far table and the front of the table go soft */}
        <div style={{ ...full, WebkitMaskImage: "linear-gradient(#000 0, #000 110px, transparent 330px, transparent 1690px, #000 1900px)", maskImage: "linear-gradient(#000 0, #000 110px, transparent 330px, transparent 1690px, #000 1900px)" }}>
          <Img src={src} style={{ ...full, filter: "blur(9px) saturate(1.1)" }} />
        </div>
        {EVENTS.map((e) => <Cut key={e.id} e={e} t={t} />)}
        {/* light: warm window glow with soft leaf shadows, moving very slowly */}
        <svg viewBox="0 0 1296 2304" style={{ ...full, mixBlendMode: "multiply", opacity: 0.4 }}>
          <defs><filter id="lf" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="11" /></filter></defs>
          <g filter="url(#lf)" fill="#c79a78" stroke="#c79a78" strokeLinecap="round" transform={`translate(${drift} ${drift * 0.5}) rotate(${drift * 0.05} 1296 2300)`}>
            {SPRIGS.map(([x, y, r, s, n], j) => (
              <g key={j} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
                <path d={`M0 0 Q ${n * 34} -34 ${n * 68} 0`} fill="none" strokeWidth={9} />
                {Array.from({ length: n * 2 }, (_, i) => { const q = (i + 1) / (n * 2), side = i % 2 ? 1 : -1, len = 150 - q * 62; return <path key={i} stroke="none" d={`M0 0 C ${len * 0.3} ${-len * 0.34} ${len * 0.75} ${-len * 0.26} ${len} 0 C ${len * 0.75} ${len * 0.26} ${len * 0.3} ${len * 0.34} 0 0Z`} transform={`translate(${q * n * 68} ${-68 * q * (1 - q)}) rotate(${side * (54 - q * 22)})`} />; })}
                <path stroke="none" d="M0 0 C 30 -30 70 -24 96 0 C 70 24 30 30 0 0Z" transform={`translate(${n * 68} 0) rotate(8)`} />
              </g>
            ))}
          </g>
        </svg>
        <svg viewBox="0 0 1296 2304" style={{ ...full, overflow: "visible" }}>
          {EVENTS.map((e) => <Doodle key={e.id} e={e} k={t - (e.mode === "unroll" ? e.at + 3 : e.at)} />)}
          {fin >= 0 && Array.from({ length: 30 }, (_, i) => {
            const k = fin - Math.floor(rnd(i * 3.1) * 7); if (k < 0) return null;
            const q = k / 19, side = i % 2 ? 1 : -1, x0 = 648 + side * 560, sway = Math.sin(k / 3 + i) * 22;
            const x = x0 - side * (90 + rnd(i) * 520) * (1 - (1 - Math.min(1, q * 1.7)) ** 2) + sway, y = 1750 - (650 + rnd(i * 5) * 900) * Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62) + q * q * 420;
            return <Shape key={i} d={[HEART, star(11), TWINKLE, HEART][i % 4]} x={x} y={y} s={(1.7 + rnd(i * 9) * 1.4) * Math.min(1, (k + 1) / 3) * Math.max(0, Math.min(1, (20 - k) / 5))} r={Math.sin(k / 2 + i * 2) * 34} fill={[PINK, GOLD, "#fff", "#ffc0cb", MINT, LILAC][i % 6]} />;
          })}
          {EVENTS.map((e) => <PenFor key={e.id} e={e} t={t} />)}
        </svg>
      </div>
      <AbsoluteFill style={{ mixBlendMode: "soft-light", background: `radial-gradient(1100px 1300px at ${24 + drift * 0.08}% 20%, rgba(255,236,190,.75), rgba(255,214,190,.15) 60%, transparent 80%)` }} />
      <AbsoluteFill style={{ mixBlendMode: "multiply", background: "radial-gradient(1000px 1350px at 50% 44%, transparent 58%, rgba(255,205,190,.55) 100%)" }} />
      {/* floating dust of light */}
      <AbsoluteFill>
        <svg viewBox="0 0 1080 1920" style={{ width: 1080, height: 1920 }}>
          {Array.from({ length: 9 }, (_, i) => { const ph = (t + i * 11) % 30, o = ph < 10 ? Math.sin((Math.PI * ph) / 10) : 0, c = Math.floor((t + i * 11) / 30); return <path key={i} d={TWINKLE} transform={`translate(${60 + rnd(i * 13 + c * 5) * 960} ${i % 3 ? 1370 + rnd(i * 17 + c) * 420 : 60 + rnd(i * 17 + c) * 190}) scale(${o * (1 + rnd(i) * 0.9)})`} fill="#fff" opacity={0.95} style={{ filter: "drop-shadow(0 0 7px #ffc46b)" }} />; })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
