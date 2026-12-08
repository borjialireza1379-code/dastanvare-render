import React from "react";
import { Img, staticFile } from "remotion";
import { GOLD, INK, RED, FA_T, FA_UI, cl, lerp, rnd, ramp, OUT, IO, LIN, SHADOW, FA_SEP } from "./base";

// v70 objects: realistic, lit, textured; no cartoon (user). Each one draws in its own local box; the caller places it.

/* ---------- wet blood smear: four finger streaks, rough edges, a specular sheen, slow drips ---------- */
const STREAKS = [
  { x0: 820, y0: 600, x1: 300, y1: 1150, w: 50, d: 0 },
  { x0: 880, y0: 670, x1: 360, y1: 1225, w: 44, d: 0.04 },
  { x0: 925, y0: 750, x1: 430, y1: 1290, w: 40, d: 0.08 },
  { x0: 950, y0: 840, x1: 520, y1: 1330, w: 32, d: 0.12 },
];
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
          // the finger lifts at the end: thinner, lighter tail
          return (
            <g key={i}>
              <path d={`M ${s.x0} ${s.y0} Q ${mx} ${my} ${s.x1} ${s.y1}`} fill="none" stroke={`url(#bg${id})`} strokeWidth={s.w} strokeLinecap="round"
                strokeDasharray={`${L * 1.05} ${L * 2}`} strokeDashoffset={L * 1.05 * (1 - u)} opacity={0.93} />
              <path d={`M ${s.x0} ${s.y0} Q ${mx} ${my} ${s.x1} ${s.y1}`} fill="none" stroke="#B3161E" strokeWidth={s.w * 0.35} strokeLinecap="round"
                strokeDasharray={`${L * 1.05} ${L * 2}`} strokeDashoffset={L * 1.05 * (1 - u)} opacity={0.22} />
            </g>
          );
        })}
        {/* drips run down slowly from the lower edge of each streak */}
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
const Easing2 = (x: number) => 1 - Math.pow(1 - x, 2.2);

/* ---------- parchment scroll that unrolls, then the line is written in ink, then a wax seal ---------- */
export const Scroll: React.FC<{ t: number; a: number; write0: number; write1: number; seal: number; title: string; line: string }> = ({ t, a, write0, write1, seal, title, line }) => {
  const W = 900, H = 470;
  const open = ramp(t, a, a + 0.75, IO);
  const w = lerp(70, W - 70, open);
  const wr = ramp(t, write0, write1, LIN);
  const sk = ramp(t, seal, seal + 0.35, OUT);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id="paper" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.04" numOctaves={3} seed={3} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.22 0" result="fib" />
          <feComposite in="fib" in2="SourceGraphic" operator="in" result="f2" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="f2" /></feMerge>
        </filter>
        <linearGradient id="parch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D9C08E" /><stop offset="0.12" stopColor="#EEDDB6" /><stop offset="0.85" stopColor="#E6D0A2" /><stop offset="1" stopColor="#C6A56F" />
        </linearGradient>
        <linearGradient id="roll" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8A6A3C" /><stop offset="0.35" stopColor="#F2E2BE" /><stop offset="0.6" stopColor="#D8BF8E" /><stop offset="1" stopColor="#6E5028" />
        </linearGradient>
        <radialGradient id="wax" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#E0474C" /><stop offset="0.55" stopColor="#A3141B" /><stop offset="1" stopColor="#5A060B" />
        </radialGradient>
        <clipPath id="wclip"><rect x={(W - w) / 2 + 40 + (w - 80) * (1 - wr)} y={0} width={(w - 80) * wr + 2} height={H} /></clipPath>
      </defs>
      <g transform={`translate(0 ${(1 - open) * 10})`}>
        <rect x={(W - w) / 2} y={40} width={w} height={H - 80} fill="url(#parch)" filter="url(#paper)" />
        <rect x={(W - w) / 2} y={40} width={w} height={H - 80} fill="none" stroke="rgba(90,60,25,.35)" strokeWidth={2} />
        <rect x={(W - w) / 2} y={40} width={w} height={H - 80} fill="none" style={{ filter: "blur(10px)" }} stroke="rgba(80,50,20,.35)" strokeWidth={30} />
        {/* the two rolled ends */}
        {[(W - w) / 2 - 26, (W + w) / 2 - 26].map((x, i) => (
          <g key={i}>
            <rect x={x} y={22} width={52} height={H - 44} rx={24} fill="url(#roll)" />
            <rect x={x + 6} y={14} width={40} height={14} rx={6} fill="#5a3e1c" />
            <rect x={x + 6} y={H - 28} width={40} height={14} rx={6} fill="#5a3e1c" />
          </g>
        ))}
        {open > 0.85 && (
          <g opacity={ramp(t, a + 0.6, a + 0.95)}>
            <text x={W / 2} y={120} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={700} fontSize={34} fill="rgba(70,40,15,.8)">{title}</text>
            <line x1={W / 2 - 150} x2={W / 2 + 150} y1={140} y2={140} stroke="rgba(70,40,15,.4)" strokeWidth={2} />
          </g>
        )}
        <g clipPath="url(#wclip)">
          <text x={W / 2} y={265} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={70} fill="#3A1A0A" style={{ filter: "blur(0.4px)" }}>{line}</text>
        </g>
        {sk > 0.001 && (
          <g transform={`translate(${W / 2 - 230} ${352}) scale(${1.12 - 0.12 * sk})`} opacity={sk}>
            <path d="M -46 4 C -50 -30 -20 -52 6 -48 C 36 -46 52 -20 48 8 C 46 38 18 52 -8 50 C -34 48 -44 30 -46 4 Z" fill="url(#wax)" style={{ filter: "drop-shadow(0 4px 6px rgba(40,10,5,.6))" }} />
            <circle r={28} fill="none" stroke="rgba(60,5,8,.55)" strokeWidth={3} />
            <circle r={22} fill="none" stroke="rgba(255,170,160,.25)" strokeWidth={1.5} />
            <path d="M -10 -10 L 10 10 M 10 -10 L -10 10" stroke="rgba(60,5,8,.6)" strokeWidth={3} />
          </g>
        )}
      </g>
    </svg>
  );
};

/* ---------- sofreh seen from above, lit by an oil lamp ---------- */
const Bread: React.FC<{ x: number; y: number; r: number; seed: number; rot?: number }> = ({ x, y, r, seed, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 0.62} fill="url(#breadG)" style={{ filter: "drop-shadow(0 6px 6px rgba(20,8,2,.55))" }} />
    {Array.from({ length: 14 }, (_, i) => (
      <ellipse key={i} cx={(rnd(seed + i) - 0.5) * r * 1.5} cy={(rnd(seed + i + 40) - 0.5) * r * 0.9} rx={4 + 6 * rnd(seed + i + 9)} ry={3 + 3 * rnd(seed + i + 3)} fill="rgba(120,60,15,.45)" />
    ))}
  </g>
);
const Bowl: React.FC<{ x: number; y: number; r: number; fill: string; level?: number }> = ({ x, y, r, fill, level = 1 }) => (
  <g transform={`translate(${x} ${y})`} style={{ filter: "drop-shadow(0 10px 10px rgba(15,6,2,.6))" }}>
    <circle r={r} fill="url(#glaze)" />
    <circle r={r * 0.82} fill="#2a1408" />
    {level > 0.02 && <circle r={r * 0.8 * Math.sqrt(level)} fill={fill} />}
    {level > 0.02 && <ellipse cx={-r * 0.25} cy={-r * 0.25} rx={r * 0.25} ry={r * 0.1} fill="rgba(255,240,220,.18)" />}
    <circle r={r} fill="none" stroke="rgba(255,240,215,.35)" strokeWidth={2} />
  </g>
);
const Pomegranate: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y})`} style={{ filter: "drop-shadow(0 8px 6px rgba(15,6,2,.6))" }}>
    <circle r={r} fill="url(#pom)" />
    <path d={`M ${-r * 0.22} ${-r * 0.92} L ${-r * 0.12} ${-r * 1.18} L 0 ${-r * 0.98} L ${r * 0.12} ${-r * 1.18} L ${r * 0.22} ${-r * 0.92} Z`} fill="#6a1a14" />
    <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.25} ry={r * 0.15} fill="rgba(255,220,210,.35)" />
  </g>
);
export const Lamp: React.FC<{ x: number; y: number; t: number; on: number; s?: number }> = ({ x, y, t, on, s = 1 }) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 19) * Math.sin(t * 7.3 + 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={46} ry={22} fill="url(#brass)" style={{ filter: "drop-shadow(0 8px 6px rgba(15,6,2,.6))" }} />
      <path d="M 30 0 Q 70 -6 76 -2 Q 70 6 34 12 Z" fill="url(#brass)" />
      <ellipse cx={-6} cy={2} rx={22} ry={10} fill="#3a2410" />
      {on > 0.01 && (
        <g opacity={on}>
          <circle cx={76} cy={-16} r={120 * fl} fill="url(#lampGlow)" />
          <path d={`M 72 -2 Q ${70 + 3 * Math.sin(t * 11)} -30 ${76 + 2 * Math.sin(t * 13)} ${-46 * fl} Q 84 -24 80 -2 Z`} fill="url(#flameG)" />
        </g>
      )}
    </g>
  );
};
export const SofrehDefs: React.FC = () => (
  <defs>
    <radialGradient id="breadG" cx="0.45" cy="0.4" r="0.65"><stop offset="0" stopColor="#E9C27E" /><stop offset="0.7" stopColor="#C98E45" /><stop offset="1" stopColor="#8E5A22" /></radialGradient>
    <radialGradient id="glaze" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#7FB3B8" /><stop offset="0.6" stopColor="#2F6E78" /><stop offset="1" stopColor="#173A40" /></radialGradient>
    <radialGradient id="pom" cx="0.35" cy="0.35" r="0.75"><stop offset="0" stopColor="#E0505A" /><stop offset="0.6" stopColor="#9E1A24" /><stop offset="1" stopColor="#4E0A10" /></radialGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3D08A" /><stop offset="0.5" stopColor="#B4813A" /><stop offset="1" stopColor="#5E3E16" /></linearGradient>
    <radialGradient id="lampGlow"><stop offset="0" stopColor="#FFD58A" stopOpacity={0.55} /><stop offset="0.4" stopColor="#FF9A3A" stopOpacity={0.18} /><stop offset="1" stopColor="#FF7A20" stopOpacity={0} /></radialGradient>
    <linearGradient id="flameG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFF4C8" /><stop offset="0.4" stopColor="#FFC14A" /><stop offset="1" stopColor="#FF6A1A" stopOpacity={0.2} /></linearGradient>
    <pattern id="clothP" width="46" height="46" patternUnits="userSpaceOnUse">
      <rect width="46" height="46" fill="#EADBB8" />
      <path d="M 0 23 L 46 23 M 23 0 L 23 46" stroke="rgba(150,110,60,.12)" strokeWidth={1} />
    </pattern>
  </defs>
);
export const Sofreh: React.FC<{ t: number; a: number; night: number }> = ({ t, a, night }) => {
  const W = 1000, H = 650;
  const cloth = ramp(t, a, a + 0.55, IO);
  const put = (i: number) => ramp(t, a + 0.35 + i * 0.09, a + 0.75 + i * 0.09, OUT);
  const p = (i: number): React.CSSProperties => ({ opacity: put(i), transform: `translateY(${(1 - put(i)) * -10}px)` });
  const cw = 820 * cloth;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <SofrehDefs />
      {/* carpet under the cloth */}
      <rect width={W} height={H} fill="#3B1210" />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-20} y={i * 80 - 10} width={W + 40} height={40} fill="rgba(20,30,60,.22)" />)}
      <rect x={18} y={18} width={W - 36} height={H - 36} fill="none" stroke="rgba(200,150,80,.35)" strokeWidth={10} strokeDasharray="22 10" />
      {/* the cloth unrolls from the right */}
      <g>
        <rect x={W - 90 - cw} y={80} width={cw} height={490} fill="url(#clothP)" style={{ filter: "drop-shadow(0 12px 14px rgba(10,4,2,.6))" }} />
        <rect x={W - 90 - cw + 18} y={98} width={Math.max(0, cw - 36)} height={454} fill="none" stroke="#9E2235" strokeWidth={6} opacity={0.7} />
        <rect x={W - 90 - cw + 30} y={110} width={Math.max(0, cw - 60)} height={430} fill="none" stroke="#2F6E78" strokeWidth={3} opacity={0.6} strokeDasharray="8 6" />
        {cloth < 1 && <rect x={W - 90 - cw - 22} y={72} width={44} height={506} rx={20} fill="#D8C59B" style={{ filter: "drop-shadow(0 6px 8px rgba(10,4,2,.6))" }} />}
      </g>
      <g style={p(0)}><Bread x={330} y={230} r={95} seed={3} rot={-8} /></g>
      <g style={p(1)}><Bread x={640} y={430} r={88} seed={21} rot={12} /></g>
      <g style={p(2)}><Bowl x={520} y={250} r={70} fill="#7A3A14" /></g>
      <g style={p(3)}><Bowl x={360} y={440} r={58} fill="#E8DFC8" /></g>
      <g style={p(4)}><Pomegranate x={760} y={210} r={44} /><Pomegranate x={815} y={268} r={38} /></g>
      <g style={p(5)}><Bowl x={210} y={360} r={44} fill="#5E2A0E" /></g>
      <Lamp x={830} y={480} t={t} on={1} s={0.9} />
      {/* warm lamp light over everything, then night */}
      <rect width={W} height={H} fill="url(#lampGlow)" opacity={0.25} />
      <rect width={W} height={H} fill="rgba(6,10,28,1)" opacity={0.55 * night} />
      <circle cx={898} cy={445} r={260} fill="url(#lampGlow)" opacity={0.6 * night} />
    </svg>
  );
};

/* ---------- silver coin stacks (dirhams) ---------- */
export const CoinStack: React.FC<{ x: number; base: number; n: number; r?: number; gold?: boolean }> = ({ x, base, n, r = 46, gold }) => {
  const h = 7;
  const c0 = gold ? "#F5D38A" : "#E8EBEE", c1 = gold ? "#B98532" : "#9AA2A9", c2 = gold ? "#6E4A16" : "#4F565C";
  return (
    <g>
      <ellipse cx={x} cy={base + 6} rx={r * 1.25} ry={r * 0.32} fill="rgba(0,0,0,.45)" style={{ filter: "blur(5px)" }} />
      {Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => {
        const y = base - i * h, j = (rnd(i + (gold ? 50 : 0)) - 0.5) * 5;
        return (
          <g key={i}>
            <rect x={x - r + j} y={y - h} width={2 * r} height={h} fill={i % 2 ? c1 : c2} />
            <ellipse cx={x + j} cy={y} rx={r} ry={r * 0.28} fill={c2} />
            <ellipse cx={x + j} cy={y - h} rx={r} ry={r * 0.28} fill={c1} />
            <ellipse cx={x + j - r * 0.25} cy={y - h - 2} rx={r * 0.45} ry={r * 0.08} fill={c0} opacity={0.7} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- iron bars sliding down over a picture ---------- */
export const Bars: React.FC<{ w: number; h: number; k: number }> = ({ w, h, k }) => {
  if (k <= 0.001) return null;
  const n = 6, dx = w / n;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="iron" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#141414" /><stop offset="0.35" stopColor="#6B6662" /><stop offset="0.5" stopColor="#9A938C" /><stop offset="0.7" stopColor="#3A3734" /><stop offset="1" stopColor="#111" />
        </linearGradient>
        <linearGradient id="ironH" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1a1a" /><stop offset="0.4" stopColor="#7a736c" /><stop offset="1" stopColor="#141414" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="rgba(0,0,0,.35)" opacity={k} />
      <g transform={`translate(0 ${(1 - k) * -h})`}>
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <rect x={dx * (i + 0.5) - 3 + 10} y={0} width={14} height={h} fill="rgba(0,0,0,.45)" style={{ filter: "blur(4px)" }} />
            <rect x={dx * (i + 0.5) - 7} y={-10} width={14} height={h + 20} fill="url(#iron)" />
          </g>
        ))}
        {[0.18, 0.78].map((f, i) => (
          <g key={i}>
            <rect x={-10} y={h * f - 9} width={w + 20} height={18} fill="url(#ironH)" />
            {Array.from({ length: n }, (_, j) => <circle key={j} cx={dx * (j + 0.5)} cy={h * f} r={5} fill="#8a837c" stroke="#222" strokeWidth={1.5} />)}
          </g>
        ))}
      </g>
    </svg>
  );
};

/* ---------- a living flame (layered, flickering) ---------- */
export const Flame: React.FC<{ x: number; y: number; t: number; s?: number; k?: number; id: string }> = ({ x, y, t, s = 1, k = 1, id }) => {
  if (k <= 0.001) return null;
  const f1 = Math.sin(t * 9.7) * 0.5 + Math.sin(t * 17.3 + 1) * 0.3, f2 = Math.sin(t * 12.1 + 2) * 0.5 + Math.sin(t * 23.9) * 0.25;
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

/* ---------- a stone fire altar (Sasanian style) ---------- */
export const Altar: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <linearGradient id="stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3D342B" /><stop offset="0.45" stopColor="#9C8B74" /><stop offset="0.6" stopColor="#857560" /><stop offset="1" stopColor="#2A231C" /></linearGradient>
      <filter id="stoneTex"><feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves={3} seed={11} result="n" /><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.1 0 0 0 0 0.08 0 0 0 0 0.06 0 0 0 0.35 0" result="c" /><feComposite in="c" in2="SourceGraphic" operator="in" result="d" /><feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="d" /></feMerge></filter>
    </defs>
    <g filter="url(#stoneTex)">
      <rect x={-120} y={0} width={240} height={34} fill="url(#stone)" />
      <rect x={-100} y={-26} width={200} height={28} fill="url(#stone)" />
      <rect x={-60} y={-196} width={120} height={172} fill="url(#stone)" />
      <rect x={-96} y={-226} width={192} height={32} fill="url(#stone)" />
      <rect x={-112} y={-258} width={224} height={34} fill="url(#stone)" />
      <path d="M -112 -258 L -96 -284 L 96 -284 L 112 -258 Z" fill="url(#stone)" />
    </g>
    <rect x={-60} y={-196} width={120} height={172} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth={2} />
  </g>
);

/* ---------- smoke puffs rising from a point (local coords) ---------- */
export const Smoke: React.FC<{ x: number; y: number; t: number; t0: number; k: number; n?: number; scale?: number; dark?: boolean }> = ({ x, y, t, t0, k, n = 14, scale = 1, dark }) => {
  if (k <= 0.001 || t < t0) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: n }, (_, i) => {
        const per = 2.6, age = ((t - t0) + i * (per / n)) % per, u = age / per;
        if (t - t0 + i * (per / n) < per * 0.02) return null;
        const r = (18 + 70 * u) * scale, dx = (Math.sin(i * 2.1 + u * 3) * 30 + u * 60) * scale, dy = -u * 260 * scale;
        return <circle key={i} cx={x + dx} cy={y + dy} r={r} fill={dark ? "rgba(25,22,20,.55)" : "rgba(160,150,140,.45)"} opacity={(1 - u) * Math.min(1, u * 6)} style={{ filter: `blur(${(6 + 10 * u) * scale}px)` }} />;
      })}
    </g>
  );
};

/* ---------- steel blade with a travelling glint ---------- */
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

/* ---------- comment-free follow button ---------- */
export const FollowBtn: React.FC<{ k: number; press: number; y?: number }> = ({ k, press, y = 1150 }) => {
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

/* ---------- the real dirham of al-Mu'tasim + a running total ---------- */
export const DirhamPhoto: React.FC<{ k: number; x: number; y: number; w: number }> = ({ k, x, y, w }) => {
  if (k <= 0.001) return null;
  const h = (w * 236) / 500;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: k, transform: `scale(${0.97 + 0.03 * k})` }}>
      <Img src={staticFile("v70/footage/s18a.jpg")} style={{ width: w, height: h, filter: "contrast(1.08) brightness(1.05)", mixBlendMode: "lighten", borderRadius: 8 }} />
    </div>
  );
};
export const Counter: React.FC<{ v: number; k: number; x: number; y: number; unit: string; size?: number; color?: string }> = ({ v, k, x, y, unit, size = 96, color }) => (
  <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", opacity: k, whiteSpace: "nowrap", textAlign: "center" }}>
    <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: size, color: color ?? INK, textShadow: SHADOW }}>{FA_SEP(v)}</span>
    <span style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: size * 0.42, color: GOLD, marginRight: 14, textShadow: SHADOW }}>{unit}</span>
  </div>
);
export { RED };
