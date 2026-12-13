import React from "react";
import { GOLD, INK, FA_T, FA_UI, FA, cl, lerp, rnd, ramp, IO, LIN, SHADOW } from "./base";

// v75 objects copied from src/v70/parts.tsx (the user liked the wet blood smear and the flames on Babak).

/* ---------- wet blood smear: four finger streaks, rough edges, a specular sheen, slow drips ---------- */
const STREAKS = [
  { x0: 820, y0: 600, x1: 300, y1: 1150, w: 50, d: 0 },
  { x0: 880, y0: 670, x1: 360, y1: 1225, w: 44, d: 0.04 },
  { x0: 925, y0: 750, x1: 430, y1: 1290, w: 40, d: 0.08 },
  { x0: 950, y0: 840, x1: 520, y1: 1330, w: 32, d: 0.12 },
];
const Easing2 = (x: number) => 1 - Math.pow(1 - x, 2.2);
export const BloodSmear: React.FC<{ t: number; t0: number; dur?: number; k?: number; id: string; dx?: number; dy?: number }> = ({ t, t0, dur = 0.42, k = 1, id, dx = 0, dy = 0 }) => {
  if (t < t0 || k <= 0.001) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k }}>
      <defs>
        <filter id={`rough${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={18} xChannelSelector="R" yChannelSelector="G" result="r" />
          <feGaussianBlur in="r" stdDeviation={0.6} result="rb" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={5} result="b" />
          <feSpecularLighting in="b" surfaceScale={6} specularConstant={0.85} specularExponent={28} lightingColor="#ffd9cf" result="sp">
            <fePointLight x={-300} y={-400} z={420} />
          </feSpecularLighting>
          <feComposite in="sp" in2="rb" operator="in" result="sp2" />
          <feMerge><feMergeNode in="rb" /><feMergeNode in="sp2" /></feMerge>
        </filter>
        <linearGradient id={`bg${id}`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9E1219" /><stop offset="0.55" stopColor="#7A0A10" /><stop offset="1" stopColor="#5A060B" />
        </linearGradient>
      </defs>
      <g filter={`url(#rough${id})`} transform={`translate(${dx} ${dy})`}>
        {STREAKS.map((s, i) => {
          const u = ramp(t, t0 + s.d, t0 + s.d + dur, LIN);
          const L = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
          const mx = (s.x0 + s.x1) / 2 + 40, my = (s.y0 + s.y1) / 2 + 10;
          return (
            <g key={i}>
              <path d={`M ${s.x0} ${s.y0} Q ${mx} ${my} ${s.x1} ${s.y1}`} fill="none" stroke={`url(#bg${id})`} strokeWidth={s.w} strokeLinecap="round"
                strokeDasharray={`${L * 1.05} ${L * 2}`} strokeDashoffset={L * 1.05 * (1 - u)} opacity={0.93} />
              <path d={`M ${s.x0} ${s.y0} Q ${mx} ${my} ${s.x1} ${s.y1}`} fill="none" stroke="#B3161E" strokeWidth={s.w * 0.35} strokeLinecap="round"
                strokeDasharray={`${L * 1.05} ${L * 2}`} strokeDashoffset={L * 1.05 * (1 - u)} opacity={0.22} />
            </g>
          );
        })}
        {STREAKS.map((s, i) => [0.3, 0.62].map((f, j) => {
          const g = ramp(t, t0 + s.d + dur * f + 0.15, t0 + s.d + dur * f + 2.6, Easing2);
          if (g <= 0) return null;
          const x = lerp(s.x0, s.x1, f) + 18, y = lerp(s.y0, s.y1, f) + s.w * 0.35;
          const len = (30 + 70 * rnd(i * 3 + j)) * g;
          return <path key={`${i}-${j}`} d={`M ${x} ${y} L ${x + 1} ${y + len}`} stroke="#7A0A10" strokeWidth={7 + 4 * rnd(i + j * 7)} strokeLinecap="round" />;
        }))}
      </g>
    </svg>
  );
};

/* ---------- a living flame (layered, flickering), SVG group ---------- */
export const Flame: React.FC<{ x: number; y: number; t: number; s?: number; k?: number; id: string }> = ({ x, y, t, s = 1, k = 1, id }) => {
  if (k <= 0.001) return null;
  const ph = rnd(x * 0.13 + y * 0.07) * 6;
  const f1 = Math.sin((t + ph) * 9.7) * 0.5 + Math.sin((t + ph) * 17.3 + 1) * 0.3, f2 = Math.sin((t + ph) * 12.1 + 2) * 0.5 + Math.sin((t + ph) * 23.9) * 0.25;
  const hgt = 120 * (0.9 + 0.1 * f1) * k;
  const tip = (dx: number, hh: number) => `M ${-34} 0 C ${-38} ${-hh * 0.35} ${-10 + dx} ${-hh * 0.6} ${dx * 1.5} ${-hh} C ${10 + dx} ${-hh * 0.6} ${38} ${-hh * 0.35} ${34} 0 Q 0 16 ${-34} 0 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`fg${id}`} cx="0.5" cy="0.8" r="0.8"><stop offset="0" stopColor="#FFF6D0" /><stop offset="0.35" stopColor="#FFC24A" /><stop offset="0.75" stopColor="#F2661A" /><stop offset="1" stopColor="#A82A0A" stopOpacity={0} /></radialGradient>
        <radialGradient id={`fglow${id}`}><stop offset="0" stopColor="#FFB04A" stopOpacity={0.5} /><stop offset="1" stopColor="#FF6A10" stopOpacity={0} /></radialGradient>
      </defs>
      <circle cy={-50} r={220 * k} fill={`url(#fglow${id})`} />
      <path d={tip(f1 * 10, hgt * 1.1)} fill={`url(#fg${id})`} opacity={0.65} style={{ filter: "blur(3px)" }} />
      <path d={tip(f2 * 8, hgt)} fill={`url(#fg${id})`} />
      <path d={tip(f1 * 5, hgt * 0.55)} fill="#FFF4C8" opacity={0.8} transform="scale(0.55 1)" style={{ filter: "blur(1.5px)" }} />
    </g>
  );
};

/* ---------- smoke / dust puffs rising from a point (SVG group) ---------- */
export const Smoke: React.FC<{ x: number; y: number; t: number; t0: number; k: number; n?: number; scale?: number; dark?: boolean; dust?: boolean; once?: boolean }> = ({ x, y, t, t0, k, n = 14, scale = 1, dark, dust, once }) => {
  if (k <= 0.001 || t < t0) return null;
  const col = dust ? "rgba(196,170,132,.6)" : dark ? "rgba(25,22,20,.55)" : "rgba(160,150,140,.45)";
  return (
    <g opacity={k}>
      {Array.from({ length: n }, (_, i) => {
        const per = 2.6;
        // a dust burst (once): every puff starts at t0 and spreads outward, then settles
        if (once) {
          const u = cl((t - t0) / (per * (0.8 + 0.4 * rnd(i)))), a = (i / n) * Math.PI - Math.PI + (rnd(i + 3) - 0.5) * 0.6;
          const r = (30 + 110 * Easing2(u)) * scale * (0.7 + 0.5 * rnd(i + 5));
          const d = (60 + 200 * Easing2(u)) * scale * (0.6 + 0.6 * rnd(i + 9));
          return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.45 - u * 40 * scale} r={r} fill={col} opacity={(1 - u) * Math.min(1, u * 10)} style={{ filter: `blur(${(6 + 12 * u) * scale}px)` }} />;
        }
        const age = ((t - t0) + i * (per / n)) % per, u = age / per;
        if (t - t0 + i * (per / n) < per * 0.02) return null;
        const r = (18 + 70 * u) * scale, dx = (Math.sin(i * 2.1 + u * 3) * 30 + u * 60) * scale, dy = -u * 260 * scale;
        return <circle key={i} cx={x + dx} cy={y + dy} r={r} fill={col} opacity={(1 - u) * Math.min(1, u * 6)} style={{ filter: `blur(${(6 + 10 * u) * scale}px)` }} />;
      })}
    </g>
  );
};

/* ---------- embers / ash drifting (SVG group, screen space) ---------- */
export const Embers: React.FC<{ t: number; n?: number; ash?: boolean; k?: number }> = ({ t, n = 40, ash, k = 1 }) => (
  <g opacity={k}>
    {Array.from({ length: n }, (_, i) => {
      const sp = ash ? 40 + 40 * rnd(i + 3) : 90 + 120 * rnd(i + 3);
      const y = ash ? ((rnd(i + 7) * 2100 + t * sp) % 2100) - 90 : 2010 - ((rnd(i + 7) * 2100 + t * sp) % 2100);
      const x = rnd(i) * 1080 + Math.sin(t * (0.6 + rnd(i + 1)) + i) * (ash ? 50 : 30);
      const r = ash ? 2.5 + 3 * rnd(i + 11) : 1.6 + 2.6 * rnd(i + 11);
      return <circle key={i} cx={x} cy={y} r={r} fill={ash ? "#bdb3a6" : i % 3 ? "#FFB04A" : "#FFE2A6"} opacity={ash ? 0.55 : 0.5 + 0.5 * Math.sin(t * 7 + i)} />;
    })}
  </g>
);

/* ---------- steel blade with a travelling glint (full frame) ---------- */
export const Blade: React.FC<{ u: number; glint: number }> = ({ u, glint }) => {
  if (u <= 0.001) return null;
  const x = lerp(1500, -100, u), y = lerp(300, 1500, u);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c3034" /><stop offset="0.45" stopColor="#c9d0d6" /><stop offset="0.55" stopColor="#7d868d" /><stop offset="1" stopColor="#1d2023" />
        </linearGradient>
        <linearGradient id="glint" x1="0" y1="0" x2="1" y2="0">
          <stop offset={Math.max(0, glint - 0.08)} stopColor="#fff" stopOpacity={0} /><stop offset={glint} stopColor="#fff" stopOpacity={0.95} /><stop offset={Math.min(1, glint + 0.08)} stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g transform={`translate(${x} ${y}) rotate(-52)`}>
        <path d="M -900 -22 L 520 -16 Q 610 0 520 16 L -900 22 Z" fill="url(#steel)" style={{ filter: "drop-shadow(0 20px 30px rgba(0,0,0,.7))" }} />
        <path d="M -900 -22 L 520 -16 Q 610 0 520 16 L -900 22 Z" fill="url(#glint)" />
        <path d="M -900 -3 L 500 -2" stroke="rgba(255,255,255,.35)" strokeWidth={2} />
      </g>
    </svg>
  );
};

/* ---------- follow button ---------- */
export const FollowBtn: React.FC<{ k: number; press: number; y?: number }> = ({ k, press, y = 1100 }) => {
  if (k <= 0.001) return null;
  const on = press > 0.5;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 290, width: 500, top: y, height: 108, opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${1 - 0.05 * Math.sin(cl(press) * Math.PI)})`,
      background: on ? "#2a1a0e" : "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", border: on ? `3px solid ${GOLD}` : "none",
      borderRadius: 54, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 36px rgba(0,0,0,.55)",
      fontFamily: FA_T, fontWeight: 900, fontSize: 52, color: on ? GOLD : "#1a0f08",
    }}>{on ? "دنبال شد ✓" : "دنبال کن"}</div>
  );
};

/* ---------- the year counter (331 → 330 BC): the old year slides up, the new one in from below ---------- */
export const YearCounter: React.FC<{ k: number; flip: number; y?: number }> = ({ k, flip, y = 200 }) => {
  if (k <= 0.001) return null;
  const u = IO(cl(flip));
  const yr = (v: number, dy: number, op: number) => (
    <span style={{ position: "absolute", left: 0, right: 0, top: dy, opacity: op, fontFamily: FA_T, fontWeight: 900, fontSize: 86, color: INK, textShadow: SHADOW, lineHeight: "110px", textAlign: "center" }}>{FA(v)}</span>
  );
  return (
    <div dir="rtl" style={{ position: "absolute", left: 340, width: 400, top: y, height: 150, opacity: k, transform: `translateY(${(1 - k) * -14}px)` }}>
      <div style={{ position: "absolute", left: 60, right: 60, top: 0, height: 110, overflow: "hidden", borderBottom: `3px solid ${GOLD}` }}>
        {u < 1 && yr(331, -u * 110, 1 - u)}
        {u > 0 && yr(330, (1 - u) * 110, u)}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 116, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 30, color: GOLD, textShadow: SHADOW }}>پیش از میلاد</div>
    </div>
  );
};
