import React, { useLayoutEffect, useRef } from "react";
import { Img, staticFile } from "remotion";
import { GOLD, INK, FA_T, FA_UI, cl, lerp, rnd, drawFlames } from "./Hook";
import type { Em } from "./Hook";

// v69 objects: realistic, lit, no cartoon (user 2026-12-06). Everything is drawn in a local box and placed by the caller.
export const FA = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

/* ---------- archive print with a slow camera move inside the frame ---------- */
export type Crop = { cx: number; cy: number; z: number }; // centre (fractions of the image) + visible width fraction
export const Print: React.FC<{
  src: string; iw: number; ih: number; x: number; y: number; w: number; h: number; from: Crop; to: Crop; u: number; k: number;
  rot?: number; caption?: string; grey?: number; dark?: number; mat?: boolean;
}> = ({ src, iw, ih, x, y, w, h, from, to, u, k, rot = 0, caption, grey = 0, dark = 0, mat = true }) => {
  if (k <= 0.001) return null;
  const pad = mat ? 12 : 0, wi = w - 2 * pad, hi = h - 2 * pad;
  const c = { cx: lerp(from.cx, to.cx, u), cy: lerp(from.cy, to.cy, u), z: lerp(from.z, to.z, u) };
  let Wd = wi / c.z, Hd = (Wd * ih) / iw;
  if (Hd < hi) { Hd = hi; Wd = (Hd * iw) / ih; }
  const left = cl(wi / 2 - c.cx * Wd, wi - Wd, 0), top = cl(hi / 2 - c.cy * Hd, hi - Hd, 0);
  const f = [grey > 0.01 ? `grayscale(${grey.toFixed(2)})` : "", dark > 0.01 ? `brightness(${(1 - 0.6 * dark).toFixed(2)})` : "", "sepia(0.12) contrast(1.04)"].join(" ");
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w, height: h, opacity: k,
      transform: `translateY(${(1 - k) * 26}px) rotate(${rot}deg)`, background: mat ? "linear-gradient(160deg,#f1e6cb,#dccba3)" : "#000",
      boxShadow: "0 22px 50px rgba(0,0,0,.65), 0 0 0 2px #2a1a0e", padding: pad, boxSizing: "border-box",
    }}>
      <div style={{ position: "relative", width: wi, height: hi, overflow: "hidden", boxShadow: "inset 0 0 0 1px rgba(60,40,15,.5)" }}>
        <Img src={staticFile(src)} style={{ position: "absolute", left, top, width: Wd, height: Hd, maxWidth: "none", filter: f }} />
        <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 60px rgba(30,15,5,.45)" }} />
      </div>
      {caption && (
        <div dir="rtl" style={{
          position: "absolute", left: "50%", bottom: -26, transform: "translateX(-50%)", whiteSpace: "nowrap",
          background: "#1a0f08", border: `1.5px solid ${GOLD}`, color: INK, fontFamily: FA_UI, fontWeight: 900, fontSize: 30, padding: "6px 20px", borderRadius: 8,
        }}>{caption}</div>
      )}
    </div>
  );
};

/* ---------- canvas flames (any box) ---------- */
export const Flames: React.FC<{ t: number; ems: Em[]; F: number; w: number; h: number; x?: number; y?: number; blur?: number }> = ({ t, ems, F, w, h, x = 0, y = 0, blur = 1.2 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (c) drawFlames(c, t, ems, F); }, [t, ems, F]);
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: x, top: y, filter: `blur(${blur}px)` }} />;
};

/* ---------- metal gradients ---------- */
export const MetalDefs: React.FC = () => (
  <defs>
    {([["gold", ["#4a2f0c", "#a7741f", "#f6d98f", "#d6a23f", "#8a5c18", "#3a2407"]], ["silver", ["#3c3f44", "#8d9297", "#eef1f3", "#b3b8bd", "#6b7075", "#2c2f33"]], ["brass", ["#3e2a0c", "#8f6a28", "#e8c879", "#b98d3c", "#6e4f1a", "#2e1f08"]]] as [string, string[]][]).map(([id, s]) => (
      <linearGradient key={id} id={`m-${id}`} x1="0" x2="1">
        {s.map((c, i) => <stop key={i} offset={[0, 0.22, 0.44, 0.58, 0.8, 1][i]} stopColor={c} />)}
      </linearGradient>
    ))}
    <linearGradient id="m-shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff2c8" stopOpacity={0.3} />
      <stop offset="0.35" stopColor="#fff2c8" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.4} />
    </linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7a4a22" /><stop offset="0.45" stopColor="#5a3214" /><stop offset="1" stopColor="#2e1708" />
    </linearGradient>
    <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#a9aeb3" /><stop offset="0.4" stopColor="#5d6267" /><stop offset="1" stopColor="#24272a" />
    </linearGradient>
    <radialGradient id="wineTop" cx="0.4" cy="0.4"><stop offset="0" stopColor="#8e1a2a" /><stop offset="1" stopColor="#2a0409" /></radialGradient>
    <linearGradient id="arak" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f3e7c0" stopOpacity={0.85} /><stop offset="1" stopColor="#c9a960" stopOpacity={0.85} />
    </linearGradient>
    <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#000" floodOpacity="0.55" /></filter>
    <filter id="soft6"><feGaussianBlur stdDeviation="6" /></filter>
  </defs>
);

/* ---------- a fluted beaker cup (origin = foot centre, height 230), gold or silver, wine fill 0..1 ---------- */
export const Beaker: React.FC<{ metal?: "gold" | "silver"; wine?: number; s?: number }> = ({ metal = "gold", wine = 1, s = 1 }) => {
  const fl = [-60, -42, -24, -8, 8, 24, 42, 60];
  return (
    <g transform={`scale(${s})`} filter="url(#sh)">
      <path d="M -58,0 C -54,-8 -30,-14 -18,-30 L 18,-30 C 30,-14 54,-8 58,0 Z" fill={`url(#m-${metal})`} />
      <ellipse cx={0} cy={0} rx={58} ry={7} fill={metal === "gold" ? "#5a3a10" : "#45484c"} />
      <path d="M -20,-30 C -62,-62 -88,-140 -86,-210 L 86,-210 C 88,-140 62,-62 20,-30 Z" fill={`url(#m-${metal})`} />
      {fl.map((x, i) => <path key={i} d={`M ${x * 0.28},-34 C ${x * 0.75},-70 ${x * 1.02},-140 ${x},-196`} stroke={i % 2 ? "rgba(40,30,10,.4)" : "rgba(255,245,220,.25)"} strokeWidth={i % 2 ? 3 : 2} fill="none" />)}
      {Array.from({ length: 11 }, (_, i) => -75 + i * 15).map((x, i) => <path key={i} d={`M ${x - 6},-186 Q ${x},-200 ${x + 6},-186`} stroke="rgba(50,35,10,.55)" strokeWidth={2.2} fill="none" />)}
      <path d="M -86,-210 C -88,-140 -62,-62 -20,-30 L 20,-30 C 62,-62 88,-140 86,-210 Z" fill="url(#m-shade)" />
      <ellipse cx={0} cy={-210} rx={86} ry={15} fill="#1d1104" />
      {wine > 0.01 && <ellipse cx={0} cy={-208 + 8 * (1 - wine)} rx={78 - 6 * (1 - wine)} ry={11} fill="url(#wineTop)" />}
      <ellipse cx={0} cy={-210} rx={86} ry={15} fill="none" stroke={metal === "gold" ? "#ffe7a8" : "#f4f6f8"} strokeWidth={3.5} />
      <path d="M 30,-205 C 60,-180 70,-120 52,-60" stroke="rgba(255,250,235,.5)" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ---------- a wooden torch (origin = flame base), the flame is drawn by the caller's canvas ---------- */
export const TorchStick: React.FC = () => (
  <g filter="url(#sh)">
    <rect x={-11} y={0} width={22} height={330} rx={8} fill="url(#wood)" />
    {[30, 70, 120, 200, 260].map((y, i) => <path key={i} d={`M -11,${y} q 11,${6 + i} 22,0`} stroke="rgba(0,0,0,.35)" strokeWidth={2} fill="none" />)}
    <path d="M -20,-6 L 20,-6 L 15,46 L -15,46 Z" fill="#3b2a1c" />
    {[4, 16, 28, 40].map((y) => <path key={y} d={`M -19,${y} L 18,${y + 6}`} stroke="#6b5136" strokeWidth={4} />)}
  </g>
);

/* ---------- matchlock musket with a cut-away barrel showing the smuggled spirit (local box 820 x 170) ---------- */
export const Musket: React.FC<{ t: number; cut: number }> = ({ t, cut }) => {
  const slosh = Math.sin(t * 6) * 6;
  return (
    <g filter="url(#sh)">
      <path d="M 0,95 C 40,80 120,70 210,72 L 300,74 L 300,104 L 230,112 C 160,150 70,165 10,160 C -4,140 -6,110 0,95 Z" fill="url(#wood)" />
      <path d="M 300,70 L 470,66 L 470,100 L 300,106 Z" fill="url(#wood)" />
      <rect x={240} y={60} width={600} height={22} rx={5} fill="url(#steel)" />
      {[300, 430, 560, 700].map((x) => <rect key={x} x={x} y={56} width={12} height={30} rx={3} fill="url(#m-brass)" />)}
      <path d="M 250,84 L 330,84 L 336,104 L 262,104 Z" fill="#4a4d52" />
      <path d="M 320,84 C 330,62 352,58 360,66" stroke="#2a2c30" strokeWidth={5} fill="none" />
      <circle cx={836} cy={71} r={4} fill="#111" />
      {cut > 0.01 && (
        <g opacity={cut}>
          <rect x={380} y={55} width={380} height={32} rx={4} fill="none" stroke={GOLD} strokeWidth={2.5} strokeDasharray="10 7" />
          <clipPath id="bore"><rect x={386} y={64} width={368} height={14} rx={4} /></clipPath>
          <rect x={386} y={64} width={368} height={14} rx={4} fill="#121314" />
          <g clipPath="url(#bore)">
            <path d={`M 386,${70 + slosh * 0.15} Q ${480 + slosh * 4},${66 - slosh * 0.2} 570,${70} T 754,${70 - slosh * 0.15} L 754,80 L 386,80 Z`} fill="url(#arak)" />
            {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={400 + ((i * 47 + t * 40) % 350)} cy={74 - (i % 3) * 2} r={1.6} fill="rgba(255,255,255,.7)" />)}
          </g>
          <line x1={570} y1={52} x2={570} y2={14} stroke={GOLD} strokeWidth={2} />
          <circle cx={570} cy={52} r={4} fill={GOLD} />
        </g>
      )}
    </g>
  );
};

/* ---------- brass balance (origin = top of the post, local width ~700); tilt in degrees (positive: right pan down) ---------- */
export const INDIA: [number, number][] = [[68.2, 23.7], [70.0, 20.8], [72.8, 19.0], [73.5, 16.0], [74.8, 12.8], [76.3, 9.5], [77.5, 8.1], [78.2, 8.9], [79.9, 10.3], [80.3, 13.0], [80.2, 15.9], [82.2, 16.6], [84.8, 19.2], [86.9, 21.5], [88.9, 21.6], [89.0, 22.9], [88.1, 24.9], [88.4, 26.6], [85.8, 27.3], [83.3, 27.4], [80.5, 28.7], [79.0, 30.4], [77.8, 32.4], [78.9, 34.3], [77.0, 35.5], [74.5, 34.7], [74.0, 32.6], [73.6, 31.0], [71.9, 28.0], [70.4, 27.8], [69.6, 26.6], [70.6, 25.0]];
const indiaPath = (sz: number) => {
  const xs = INDIA.map((p) => p[0]), ys = INDIA.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = sz / Math.max(x1 - x0, y1 - y0);
  return "M " + INDIA.map(([lo, la]) => `${((lo - (x0 + x1) / 2) * k).toFixed(1)},${(((y0 + y1) / 2 - la) * k).toFixed(1)}`).join(" L ") + " Z";
};
export const Balance: React.FC<{ tilt: number; left: number; right: number }> = ({ tilt, left, right }) => {
  const a = (tilt * Math.PI) / 180, L = 270;
  const pL = { x: -L * Math.cos(a), y: -L * Math.sin(a) }, pR = { x: L * Math.cos(a), y: L * Math.sin(a) };
  const pan = (p: { x: number; y: number }, content: React.ReactNode) => (
    <g transform={`translate(${p.x} ${p.y})`}>
      <path d="M 0,0 L -110,190 M 0,0 L 110,190 M 0,0 L 0,184" stroke="#9c7a3a" strokeWidth={2.5} />
      <g transform="translate(0 196)">{content}</g>
      <path d="M -130,192 Q 0,236 130,192 Z" fill="url(#m-brass)" />
      <ellipse cx={0} cy={192} rx={130} ry={10} fill="#d8b464" opacity={0.6} />
    </g>
  );
  return (
    <g filter="url(#sh)">
      <rect x={-12} y={0} width={24} height={420} fill="url(#m-brass)" />
      <path d="M -120,440 L 120,440 L 90,410 L -90,410 Z" fill="url(#m-brass)" />
      <circle cx={0} cy={0} r={18} fill="url(#m-brass)" stroke="#5a3d12" strokeWidth={2} />
      <g transform={`rotate(${tilt})`}>
        <rect x={-L - 10} y={-8} width={2 * L + 20} height={16} rx={8} fill="url(#m-brass)" />
        <path d="M 0,-34 L 10,-8 L -10,-8 Z" fill="#c9a24c" />
      </g>
      {pan(pL, <g opacity={left} transform="translate(0 -60)"><path d={indiaPath(150)} fill="rgba(242,184,96,.22)" stroke={GOLD} strokeWidth={3} /><text y={8} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={34} fill={INK}>هند</text></g>)}
      {pan(pR, <g opacity={right}><g transform="translate(-42 4)"><Beaker s={0.42} /></g><g transform="translate(52 0)"><path d="M -48,-34 Q 0,24 48,-34 Z" fill="url(#m-brass)" /><ellipse cx={0} cy={-34} rx={48} ry={9} fill="#6b3d17" /><ellipse cx={-6} cy={-36} rx={20} ry={3} fill="rgba(255,220,170,.35)" /></g></g>)}
    </g>
  );
};

/* ---------- opium poppy pod ---------- */
export const Poppy: React.FC = () => (
  <g filter="url(#sh)">
    <defs>
      <radialGradient id="pod" cx="0.38" cy="0.35"><stop offset="0" stopColor="#c9d3a8" /><stop offset="0.6" stopColor="#7d8c5a" /><stop offset="1" stopColor="#3f4a2a" /></radialGradient>
    </defs>
    <path d="M 0,40 C -6,120 6,200 -4,280" stroke="#5c6b3d" strokeWidth={9} fill="none" />
    <ellipse cx={0} cy={0} rx={62} ry={56} fill="url(#pod)" />
    {[-36, -18, 0, 18, 36].map((x) => <path key={x} d={`M ${x},-50 Q ${x * 1.25},0 ${x},50`} stroke="rgba(40,50,25,.35)" strokeWidth={2} fill="none" />)}
    <ellipse cx={0} cy={-56} rx={34} ry={8} fill="#5d6a3c" />
    {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <path key={i} d={`M 0,-58 L ${Math.cos(a) * 32},${-58 + Math.sin(a) * 7}`} stroke="#3c4626" strokeWidth={4} strokeLinecap="round" />; })}
    {[-20, -4, 12].map((x, i) => <path key={i} d={`M ${x},-20 l 3,34`} stroke="rgba(250,245,225,.6)" strokeWidth={2} />)}
  </g>
);

/* ---------- royal seal (gold, engraved) ---------- */
export const Seal: React.FC<{ r?: number }> = ({ r = 70 }) => (
  <g filter="url(#sh)">
    <circle r={r} fill="url(#m-gold)" />
    <circle r={r * 0.86} fill="none" stroke="#6a4512" strokeWidth={3} />
    <circle r={r * 0.62} fill="none" stroke="#6a4512" strokeWidth={2} strokeDasharray="4 5" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-r * 0.08} y={-r * 0.5} width={r * 0.16} height={r * 1.0} fill="rgba(90,58,16,.55)" transform={`rotate(${i * 22.5})`} />)}
    <circle r={r * 0.2} fill="#f6d98f" stroke="#6a4512" strokeWidth={2} />
    <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.35} ry={r * 0.12} fill="rgba(255,250,225,.35)" transform="rotate(-30)" />
  </g>
);

/* ---------- pocket watch (minute hand sweeps past the hour) ---------- */
export const Watch: React.FC<{ u: number }> = ({ u }) => {
  const mn = -30 + 60 * u, hr = 0 + 5 * u;
  return (
    <g filter="url(#sh)">
      <circle cx={0} cy={-150} r={18} fill="none" stroke="url(#m-gold)" strokeWidth={8} />
      <rect x={-14} y={-136} width={28} height={24} rx={6} fill="url(#m-gold)" />
      <circle r={120} fill="url(#m-gold)" />
      <circle r={104} fill="#f4ecd8" stroke="#6a4512" strokeWidth={3} />
      {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2, l = i % 5 ? 6 : 14; return <line key={i} x1={Math.sin(a) * 96} y1={-Math.cos(a) * 96} x2={Math.sin(a) * (96 - l)} y2={-Math.cos(a) * (96 - l)} stroke="#2a1a0e" strokeWidth={i % 5 ? 1.5 : 3} />; })}
      <line x1={0} y1={0} x2={Math.sin((hr / 60) * Math.PI * 2) * 50} y2={-Math.cos((hr / 60) * Math.PI * 2) * 50} stroke="#1a0f08" strokeWidth={6} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.sin((mn / 60) * Math.PI * 2) * 82} y2={-Math.cos((mn / 60) * Math.PI * 2) * 82} stroke="#1a0f08" strokeWidth={4} strokeLinecap="round" />
      <circle r={6} fill="#6a4512" />
      <path d="M -70,-70 A 100 100 0 0 1 20,-98" stroke="rgba(255,255,255,.55)" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
};

/* ---------- Peter's "eagle cup": a tall gold goblet with a double-headed eagle, cut away to show the level ---------- */
export const EagleCup: React.FC<{ level: number; cut: number }> = ({ level, cut }) => {
  const top = -330, bot = -120, y = lerp(bot, top + 20, cl(level));
  return (
    <g filter="url(#sh)">
      <path d="M -70,0 C -60,-14 -26,-20 -18,-46 L -14,-120 L 14,-120 L 18,-46 C 26,-20 60,-14 70,0 Z" fill="url(#m-gold)" />
      <ellipse cx={0} cy={0} rx={70} ry={9} fill="#5a3a10" />
      <path d="M -24,-118 C -110,-150 -132,-260 -118,-340 L 118,-340 C 132,-260 110,-150 24,-118 Z" fill="url(#m-gold)" />
      <path d="M -118,-340 C -132,-260 -110,-150 -24,-118 L 24,-118 C 110,-150 132,-260 118,-340 Z" fill="url(#m-shade)" />
      <ellipse cx={0} cy={-340} rx={118} ry={18} fill="#1d1104" />
      <ellipse cx={0} cy={-340} rx={118} ry={18} fill="none" stroke="#ffe7a8" strokeWidth={4} />
      <g transform="translate(0 -235)">
        <circle r={48} fill="rgba(90,58,16,.35)" stroke="#6a4512" strokeWidth={2} />
        <path d="M 0,-8 C -10,-26 -30,-34 -40,-22 C -30,-20 -24,-12 -20,-4 C -34,-2 -40,8 -34,18 C -24,10 -12,8 -6,10 L -6,30 L 6,30 L 6,10 C 12,8 24,10 34,18 C 40,8 34,-2 20,-4 C 24,-12 30,-20 40,-22 C 30,-34 10,-26 0,-8 Z" fill="#7a5014" />
        <circle cx={-14} cy={-16} r={3} fill="#3a2407" /><circle cx={14} cy={-16} r={3} fill="#3a2407" />
      </g>
      {cut > 0.01 && (
        <g opacity={cut}>
          <clipPath id="ec"><path d="M -14,-124 C -96,-156 -116,-260 -104,-330 L 104,-330 C 116,-260 96,-156 14,-124 Z" /></clipPath>
          <rect x={-130} y={-345} width={260} height={230} fill="rgba(10,6,4,.55)" clipPath="url(#ec)" />
          <rect x={-130} y={y} width={260} height={bot - y + 10} fill="url(#arak)" clipPath="url(#ec)" />
          <path d="M -14,-124 C -96,-156 -116,-260 -104,-330 L 104,-330 C 116,-260 96,-156 14,-124 Z" fill="none" stroke={GOLD} strokeWidth={2.5} strokeDasharray="10 7" />
        </g>
      )}
    </g>
  );
};

/* ---------- 1.5 litre glass bottle for scale ---------- */
export const Bottle: React.FC<{ fill: number }> = ({ fill }) => (
  <g filter="url(#sh)">
    <path d="M -46,0 L 46,0 C 52,-10 52,-200 46,-230 C 40,-262 18,-276 16,-300 L 16,-336 L -16,-336 L -16,-300 C -18,-276 -40,-262 -46,-230 C -52,-200 -52,-10 -46,0 Z" fill="rgba(200,225,220,.18)" stroke="rgba(230,245,240,.55)" strokeWidth={3} />
    <clipPath id="btl"><path d="M -43,-3 L 43,-3 C 48,-12 48,-200 43,-228 C 38,-258 16,-272 14,-298 L -14,-298 C -16,-272 -38,-258 -43,-228 C -48,-200 -48,-12 -43,-3 Z" /></clipPath>
    <rect x={-50} y={-3 - 290 * fill} width={100} height={290 * fill} fill="url(#arak)" clipPath="url(#btl)" />
    <rect x={-18} y={-352} width={36} height={18} rx={4} fill="#2e5a3a" />
    <path d="M -30,-210 C -34,-150 -34,-80 -30,-20" stroke="rgba(255,255,255,.5)" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

/* ---------- parchment decree with a wax seal (local box 640 x 520) ---------- */
export const Decree: React.FC<{ seal: number; t: number }> = ({ seal, t }) => (
  <g filter="url(#sh)">
    <defs>
      <linearGradient id="parch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#efe0b8" /><stop offset="0.6" stopColor="#ddc690" /><stop offset="1" stopColor="#b9995c" /></linearGradient>
      <radialGradient id="wax" cx="0.4" cy="0.35"><stop offset="0" stopColor="#c0303a" /><stop offset="0.7" stopColor="#7d1420" /><stop offset="1" stopColor="#4e0a12" /></radialGradient>
    </defs>
    <path d="M 0,10 Q 160,0 320,8 T 640,6 L 636,510 Q 480,520 320,512 T 4,516 Z" fill="url(#parch)" />
    <rect x={26} y={30} width={588} height={460} fill="none" stroke="#8a6a32" strokeWidth={2} />
    <rect x={36} y={40} width={568} height={440} fill="none" stroke="#8a6a32" strokeWidth={1} strokeDasharray="2 4" />
    <text x={320} y={110} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={44} fill="#5a3a12" direction="rtl">فرمانِ تزار</text>
    <text x={320} y={215} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={72} fill="#3a1f08" direction="rtl">شورای مست‌ها</text>
    {[270, 300, 330, 360, 390].map((y, i) => <rect key={y} x={90 + (i % 2) * 30} y={y} width={460 - (i % 3) * 50} height={6} rx={3} fill="rgba(90,58,18,.28)" />)}
    {seal > 0.01 && (
      <g transform={`translate(500 420) scale(${lerp(1.35, 1, seal)})`} opacity={cl(seal * 2)}>
        <path d="M -62,6 C -70,-30 -40,-66 0,-64 C 44,-66 70,-30 62,8 C 58,44 24,66 -4,62 C -40,64 -64,40 -62,6 Z" fill="url(#wax)" />
        <circle r={40} fill="none" stroke="rgba(40,0,5,.5)" strokeWidth={3} />
        <path d="M 0,-24 L 7,-7 L 25,-7 L 11,4 L 16,22 L 0,11 L -16,22 L -11,4 L -25,-7 L -7,-7 Z" fill="rgba(40,0,5,.45)" />
        <ellipse cx={-18} cy={-30} rx={16} ry={6} fill="rgba(255,190,190,.35)" />
      </g>
    )}
    <ellipse cx={320 + Math.sin(t) * 2} cy={530} rx={300} ry={10} fill="rgba(0,0,0,.25)" filter="url(#soft6)" />
  </g>
);

/* ---------- comment box + follow button ---------- */
export const CommentBox: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0.001) return null;
  const dots = Math.floor((t * 3) % 4);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 120, width: 840, top: 1060, height: 110, opacity: k, transform: `translateY(${(1 - k) * 24}px)`,
      background: "#f6efe0", borderRadius: 26, boxShadow: "0 18px 40px rgba(0,0,0,.6)", display: "flex", alignItems: "center", padding: "0 34px", boxSizing: "border-box",
      fontFamily: FA_UI, fontWeight: 700, fontSize: 40, color: "#5b4a36",
    }}>
      <span style={{ flex: 1 }}>{"به نظرم پارت بعد" + ".".repeat(dots)}<span style={{ display: "inline-block", width: 3, height: 44, background: "#2a1a0e", marginRight: 4, verticalAlign: "middle", opacity: (t * 2) % 1 < 0.5 ? 1 : 0 }} /></span>
      <span style={{ width: 70, height: 70, borderRadius: 35, background: GOLD, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#1a0f08", fontSize: 40 }}>➤</span>
    </div>
  );
};
export const FollowBtn: React.FC<{ k: number; press: number }> = ({ k, press }) => {
  if (k <= 0.001) return null;
  const on = press > 0.5;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 300, width: 480, top: 1200, height: 104, opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${1 - 0.05 * Math.sin(cl(press) * Math.PI)})`,
      background: on ? "#2a1a0e" : `linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)`, border: on ? `3px solid ${GOLD}` : "none",
      borderRadius: 52, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 36px rgba(0,0,0,.55)",
      fontFamily: FA_T, fontWeight: 900, fontSize: 50, color: on ? GOLD : "#1a0f08",
    }}>{on ? "دنبال شد ✓" : "دنبال کن"}</div>
  );
};

/* ---------- the noise helpers for little drifting dust in panels ---------- */
export const Dust: React.FC<{ t: number; w: number; h: number; n?: number }> = ({ t, w, h, n = 26 }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const x = (rnd(i) * w + t * (8 + 10 * rnd(i + 3))) % w, y = (rnd(i + 7) * h - t * (6 + 8 * rnd(i + 9)) + h * 4) % h;
      return <circle key={i} cx={x} cy={y} r={1 + 1.6 * rnd(i + 11)} fill="rgba(255,226,170,.35)" />;
    })}
  </svg>
);
