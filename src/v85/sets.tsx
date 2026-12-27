import React from "react";
import { C, Floor, FY, Gem, Pl, Poly, Pool, SH, SW, Vol, cl, ell, lerp, limb, proj, rnd, rr, shade, sm, useCam } from "./art";
import { SKIN } from "./cast";

// v85 sets: Safavid rooms (plaster, pointed niches, girih tiles, lattice windows), Herat's skyline, a garden, Isfahan.
// World units; the floor is y = FY, the main plane is off = 0, walls are farther (off > 0).
export const PLASTER = "#8A5A36", TILE = "#175F68", COB = "#1B3F6E";
const STAR = "M60,8 L72,31 L97,23 L89,48 L112,60 L89,72 L97,97 L72,89 L60,112 L48,89 L23,97 L31,72 L8,60 L31,48 L23,23 L48,31 Z";
export const Defs85: React.FC = () => (
  <defs>
    <pattern id="eslimi" width={150} height={170} patternUnits="userSpaceOnUse">
      <g fill="none" stroke="#fff" strokeWidth={4.5} opacity={0.7} strokeLinecap="round"><path d="M20,160 C10,110 60,100 60,64 C60,34 24,34 24,60 C24,78 46,78 44,62 M130,10 C140,60 90,70 90,106 C90,136 126,136 126,110 C126,92 104,92 106,108" /></g>
      <path d="M60,64 C74,48 78,30 74,12 C60,24 52,42 60,64 Z M90,106 C76,122 72,140 76,158 C90,146 98,128 90,106 Z M20,160 C34,150 40,138 40,126 C28,132 20,144 20,160 Z" fill="#fff" opacity={0.6} />
      <circle cx={34} cy={62} r={7} fill="#fff" opacity={0.5} /><circle cx={116} cy={108} r={7} fill="#fff" opacity={0.5} />
    </pattern>
    <pattern id="girih" width={120} height={120} patternUnits="userSpaceOnUse">
      <rect width={120} height={120} fill="#1D7A80" /><path d={STAR} fill={COB} stroke="#EBD9A9" strokeWidth={4} /><path d="M60,34 L78,42 L86,60 L78,78 L60,86 L42,78 L34,60 L42,42 Z" fill="#D9A650" stroke="#3d2408" strokeWidth={2} /><circle cx={60} cy={60} r={9} fill="#F4EAD0" />
      {[[0, 0], [120, 0], [0, 120], [120, 120]].map(([x, y], i) => <path key={i} d={`M${x},${y - 24} L${x + 24},${y} L${x},${y + 24} L${x - 24},${y} Z`} fill="#F0E3C0" stroke="#17444a" strokeWidth={3} />)}
    </pattern>
    <pattern id="jali" width={68} height={68} patternUnits="userSpaceOnUse"><path d="M34,0 L46,22 L68,34 L46,46 L34,68 L22,46 L0,34 L22,22 Z M0,0 L22,22 M68,0 L46,22 M0,68 L22,46 M68,68 L46,46" fill="none" stroke="#2A170C" strokeWidth={7} /></pattern>
    <pattern id="brick" width={64} height={36} patternUnits="userSpaceOnUse"><path d="M0,1 H64 M0,19 H64 M16,1 V19 M48,19 V36" stroke="#2a1408" strokeWidth={2.6} opacity={0.5} fill="none" /></pattern>
    <pattern id="khatai" width={210} height={230} patternUnits="userSpaceOnUse">
      <g fill="none" stroke="#FFE4B0" strokeWidth={5} opacity={0.6}><path d="M105,10 C170,50 180,100 105,220 C30,100 40,50 105,10 Z" /><path d="M105,10 C60,-30 20,-20 0,20 M105,10 C150,-30 190,-20 210,20" /></g>
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={105 + 22 * Math.cos((a * Math.PI) / 180)} cy={104 + 22 * Math.sin((a * Math.PI) / 180)} rx={15} ry={10} transform={`rotate(${a} ${105 + 22 * Math.cos((a * Math.PI) / 180)} ${104 + 22 * Math.sin((a * Math.PI) / 180)})`} fill="#FFE4B0" opacity={0.6} />)}
    </pattern>
    <linearGradient id="skyDusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2A4C" /><stop offset="0.5" stopColor="#A3503F" /><stop offset="0.8" stopColor="#F0A04A" /><stop offset="1" stopColor="#FFD487" /></linearGradient>
    <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#090F22" /><stop offset="0.7" stopColor="#1D2C50" /><stop offset="1" stopColor="#3A4870" /></linearGradient>
    <linearGradient id="skyBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3F86A8" /><stop offset="0.7" stopColor="#B5D2C8" /><stop offset="1" stopColor="#F2DDA8" /></linearGradient>
    <linearGradient id="skyWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6E8C94" /><stop offset="0.55" stopColor="#E5C68C" /><stop offset="1" stopColor="#F8DDA0" /></linearGradient>
    <radialGradient id="domeG" cx="0.34" cy="0.3" r="0.85"><stop offset="0" stopColor="#5FD0CB" /><stop offset="0.45" stopColor="#1E8E95" /><stop offset="1" stopColor="#0B3E4A" /></radialGradient>
    <radialGradient id="domeC" cx="0.34" cy="0.3" r="0.85"><stop offset="0" stopColor="#FBE8BC" /><stop offset="0.5" stopColor="#D3A766" /><stop offset="1" stopColor="#6d4823" /></radialGradient>
    <radialGradient id="moonG"><stop offset="0" stopColor="#FFF4D0" stopOpacity={0.6} /><stop offset="1" stopColor="#BFD0FF" stopOpacity={0} /></radialGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E09A4C" /><stop offset="0.5" stopColor="#5a4a5c" /><stop offset="1" stopColor="#1b2340" /></linearGradient>
  </defs>
);

/* pointed Persian arch standing on (x, y), w wide, h high */
export const archD = (x: number, y: number, w: number, h: number) => `M${x - w / 2},${y} V${y - h * 0.62} C${x - w / 2},${y - h * 0.83} ${x - w * 0.22},${y - h * 0.92} ${x},${y - h} C${x + w * 0.22},${y - h * 0.92} ${x + w / 2},${y - h * 0.83} ${x + w / 2},${y - h * 0.62} V${y} Z`;
export const Arch: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; b?: number; tile?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, fill = "#1B0D07", b = 26, tile, children }) => {
  const id = `ar${Math.round(x)}_${Math.round(y)}_${Math.round(w)}_${Math.round(h)}`;
  return (
    <g>
      {tile && <g><rect x={x - w / 2 - b * 2.4} y={y - h - b * 2.6} width={w + b * 4.8} height={h + b * 2.6} fill="#174C55" /><rect x={x - w / 2 - b * 2.4} y={y - h - b * 2.6} width={w + b * 4.8} height={h + b * 2.6} fill="url(#khatai)" opacity={0.75} /><rect x={x - w / 2 - b * 2.4} y={y - h - b * 2.6} width={w + b * 4.8} height={h + b * 2.6} fill="none" stroke="#C99A45" strokeWidth={b * 0.4} /></g>}
      <path d={archD(x, y, w + b * 1.5, h + b)} fill="#C99A45" stroke="#3d2408" strokeWidth={3} /><path d={archD(x, y, w + b * 0.7, h + b * 0.5)} fill="#5b3412" />
      <clipPath id={id}><path d={archD(x, y, w, h)} /></clipPath>
      <g clipPath={`url(#${id})`}><path d={archD(x, y, w, h)} fill={fill} />{children}<path d={archD(x, y, w, h)} fill="none" stroke="#000" strokeWidth={b * 1.4} opacity={0.3} /></g>
    </g>
  );
};
export const Lamp: React.FC<{ t: number; s?: number; on?: number; smoke?: number }> = ({ t, s = 1, on = 1, smoke = 0 }) => {
  const k = 1 + 0.08 * Math.sin(t * 9) + 0.05 * Math.sin(t * 17 + 1), sw = 3 * Math.sin(t * 6);
  return (
    <g transform={`scale(${s})`}>
      {on > 0 && <circle cx={0} cy={-190} r={430 * k} fill="url(#glow)" opacity={0.75 * on} />}
      <Vol d={ell(0, 0, 62, 17)} c="#B98235" dp={4} /><Vol d="M-9,-8 C-22,-34 -22,-44 -8,-60 L8,-60 C22,-44 22,-34 9,-8 Z" c="#B98235" dp={3} /><Vol d="M-44,-60 C-40,-84 40,-84 44,-60 Z" c="#B98235" dp={3} />
      <Vol d={rr(-17, -156, 34, 82, 6)} c="#EFE3C2" dp={4} /><path d="M0,-156 V-168" stroke="#1c0f08" strokeWidth={3} />
      {on > 0 && <g opacity={on}><path d={`M-14,-172 C-18,-198 ${sw},${-216 * k} ${sw * 1.6},${-246 * k} C${sw + 6},-216 18,-198 14,-172 Q0,-160 -14,-172 Z`} fill="#FFAE3B" /><path d={`M-6,-172 C-8,-190 ${sw * 0.6},-198 ${sw},-216 C8,-194 8,-186 6,-172 Z`} fill="#FFF3C0" /></g>}
      {smoke > 0 && <g fill="none" stroke="#D8D2C4" strokeLinecap="round">{[0, 1, 2].map((i) => <path key={i} d={`M0,-172 C${20 * Math.sin(t * 2 + i)},-230 ${-34 * Math.sin(t * 1.6 + i)},${-270 - 40 * smoke} ${30 * Math.sin(t * 1.3 + i * 2)},${-200 - 260 * smoke}`} strokeWidth={12 - i * 3} opacity={(0.34 - 0.08 * i) * (1 - smoke * 0.5)} />)}</g>}
    </g>
  );
};

/* ---------- moon, stars, city ---------- */
/* lit = lit fraction of a waning moon (its left limb is the bright one) */
export const Moon: React.FC<{ x: number; y: number; r?: number; lit?: number; o?: number }> = ({ x, y, r = 78, lit = 0.7, o = 1 }) => {
  const k = Math.abs(1 - 2 * lit) * r;
  return <g transform={`translate(${x} ${y}) rotate(24)`} opacity={o}><circle r={r * 4.4} fill="url(#moonG)" opacity={0.3 + 0.7 * lit} /><circle r={r} fill="#2A3556" opacity={0.3} /><path d={`M0,${-r} A${r},${r} 0 0 0 0,${r} A${k.toFixed(1)},${r} 0 0 ${lit > 0.5 ? 0 : 1} 0,${-r} Z`} fill="#FBF0CC" />{lit > 0.45 && <g fill="#D9C79A" opacity={0.6}><circle cx={-r * 0.4} cy={-r * 0.2} r={r * 0.16} /><circle cx={-r * 0.3} cy={r * 0.42} r={r * 0.12} /><circle cx={-r * 0.66} cy={r * 0.16} r={r * 0.09} /></g>}</g>;
};
export const Stars: React.FC<{ t: number; n?: number; o?: number; h?: number }> = ({ t, n = 70, o = 1, h = 1000 }) => <g opacity={o}>{Array.from({ length: n }, (_, i) => <circle key={i} cx={rnd(i) * SW} cy={rnd(i + 40) * h} r={1.4 + rnd(i + 9) * 2.8} fill="#F4EBCF" opacity={0.45 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />)}</g>;
export const Dome: React.FC<{ x: number; y: number; r: number; cream?: boolean }> = ({ x, y, r, cream }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-r * 0.78} y={-r * 0.5} width={r * 1.56} height={r * 0.56} fill={cream ? "#B98A4E" : "#1B5F72"} stroke="#0c1f28" strokeWidth={3} /><rect x={-r * 0.78} y={-r * 0.4} width={r * 1.56} height={r * 0.2} fill="#EBD9A9" opacity={0.7} />
    <path d={`M${-r * 0.8},${-r * 0.5} C${-r * 1.18},${-r * 1.0} ${-r * 0.78},${-r * 1.62} 0,${-r * 1.98} C${r * 0.78},${-r * 1.62} ${r * 1.18},${-r * 1.0} ${r * 0.8},${-r * 0.5} Z`} fill={cream ? "url(#domeC)" : "url(#domeG)"} stroke="#0c1f28" strokeWidth={3} />
    <g fill="none" stroke={cream ? "#3a5a6a" : "#EBD9A9"} strokeWidth={r * 0.03} opacity={0.7}>{[-0.5, 0, 0.5].map((k) => <path key={k} d={`M${k * r * 1.2},${-r * 0.55} C${k * r * 1.8},${-r * 1.0} ${k * r * 1.0},${-r * 1.5} 0,${-r * 1.94} M${k * r * 1.1 + r * 0.14},${-r * 0.8} q${r * 0.16},${-r * 0.14} 0,${-r * 0.28} q${-r * 0.16},${r * 0.14} 0,${r * 0.28}`} />)}</g>
    <path d={`M0,${-r * 1.96} V${-r * 2.34}`} stroke="#D9A650" strokeWidth={r * 0.05} /><circle cy={-r * 2.12} r={r * 0.06} fill="#D9A650" /><circle cy={-r * 2.26} r={r * 0.04} fill="#D9A650" />
  </g>
);
export const Minaret: React.FC<{ x: number; y: number; h: number; w?: number; lit?: number }> = ({ x, y, h, w = 40, lit = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w / 2},0 L${-w * 0.38},${-h} L${w * 0.38},${-h} L${w / 2},0 Z`} fill="#8A5B34" stroke="#1c0f08" strokeWidth={3} /><path d={`M${-w / 2},0 L${-w * 0.38},${-h} L${w * 0.38},${-h} L${w / 2},0 Z`} fill="url(#girih)" opacity={0.45} />
    <rect x={-w * 0.68} y={-h - w * 0.36} width={w * 1.36} height={w * 0.4} fill="#C99A45" stroke="#3d2408" strokeWidth={2} /><rect x={-w * 0.3} y={-h - w * 1.3} width={w * 0.6} height={w} fill={lit > 0 ? "#FFD58A" : "#3a2413"} /><path d={`M${-w * 0.46},${-h - w * 1.26} Q0,${-h - w * 2.3} ${w * 0.46},${-h - w * 1.26} Z`} fill="#1E8E95" stroke="#0c1f28" strokeWidth={2} />
    {lit > 0 && <circle cy={-h - w * 0.8} r={w * 3.2} fill="url(#glow)" opacity={0.75 * lit} />}
  </g>
);
/* the city, 1900 wide, standing on y = 0; lit 0..1 lights the windows */
export const City: React.FC<{ lit?: number; t?: number }> = ({ lit = 0, t = 0 }) => (
  <g>
    <path d="M-900,-150 L-820,-150 L-820,-230 L-560,-230 L-560,-180 L-420,-180 L-420,-250 L-230,-250 L-230,-160 L260,-160 L260,-220 L520,-220 L520,-280 L720,-280 L720,-170 L1100,-170 L1100,60 L-900,60 Z" fill="#5E3A24" /><path d="M-900,-150 L-820,-150 L-820,-230 L-560,-230 L-560,-180 L-420,-180 L-420,-250 L-230,-250 L-230,-160 L260,-160 L260,-220 L520,-220 L520,-280 L720,-280 L720,-170 L1100,-170 L1100,60 L-900,60 Z" fill="url(#brick)" />
    <Minaret x={-180} y={0} h={520} w={46} lit={lit} /><Minaret x={330} y={0} h={520} w={46} lit={lit} /><Dome x={75} y={-160} r={170} />
    <Arch x={75} y={0} w={170} h={250} b={12} tile fill={lit > 0.3 ? "#FFC568" : "#2a1408"} />
    <Dome x={-560} y={-210} r={92} cream /><Dome x={640} y={-260} r={104} /><Minaret x={860} y={0} h={360} w={36} lit={lit * 0.8} /><Minaret x={-740} y={0} h={330} w={34} lit={lit * 0.8} />
    {Array.from({ length: 34 }, (_, i) => { const x = -860 + i * 57 + rnd(i) * 20, y = -112 + rnd(i + 8) * 90; return Math.abs(x - 75) < 130 ? null : <g key={i}><path d={archD(x, y, 22, 40)} fill="#1c0d06" /><path d={archD(x, y, 22, 40)} fill="#FFC060" opacity={lit * (0.65 + 0.35 * Math.sin(t * 5 + i * 3)) * (rnd(i + 3) > 0.25 ? 1 : 0)} /></g>; })}
  </g>
);
/* the mud-brick roofs of Herat right in front of us: small domes, wind towers, a few lit windows, cypresses; stands from y = 1500 down */
export const Roofs: React.FC<{ lit: number; t: number; c?: string }> = ({ lit, t, c = "#3b2219" }) => (
  <g>
    {[-330, 250, 760, 1370].map((x, i) => <path key={x} d={`M${x},${1240 + 60 * (i % 2)} C${x + 34},1400 ${x + 50},1560 ${x + 34},1720 H${x - 34} C${x - 50},1560 ${x - 34},1400 ${x},${1240 + 60 * (i % 2)} Z`} fill="#15231c" />)}
    {[[-700, 1590, 420], [-260, 1650, 330], [90, 1580, 380], [500, 1660, 300], [820, 1590, 420], [1260, 1640, 400], [1680, 1580, 420]].map(([x, y, w], i) => <g key={x}>
      {i % 2 === 0 && <path d={`M${x + w * 0.24},${y} C${x + w * 0.24},${y - 96} ${x + w * 0.76},${y - 96} ${x + w * 0.76},${y} Z`} fill={mixC(c, 1.18)} />}{i % 3 === 1 && <g><rect x={x + w * 0.6} y={y - 120} width={64} height={130} fill={mixC(c, 1.25)} />{[8, 26, 44].map((d) => <rect key={d} x={x + w * 0.6 + d} y={y - 104} width={11} height={60} fill="#120805" />)}</g>}
      <rect x={x} y={y} width={w + 6} height={1300} fill={mixC(c, 1 - 0.07 * (i % 3))} /><rect x={x} y={y} width={w + 6} height={1300} fill="url(#brick)" opacity={0.35} /><rect x={x - 6} y={y - 8} width={w + 18} height={20} fill={mixC(c, 1.35)} />
      {[0, 1, 2, 3, 4, 5].map((k) => { const wx = x + 70 + (k % 3) * (w - 130) / 2.4, wy = y + 130 + Math.floor(k / 3) * 190; return <g key={k}>{rnd(i * 7 + k) > 0.35 && <circle cx={wx} cy={wy - 40} r={110} fill="url(#glow)" opacity={0.4 * lit} />}<path d={archD(wx, wy, 44, 84)} fill="#150905" /><path d={archD(wx, wy, 44, 84)} fill="#FFBE5C" opacity={rnd(i * 7 + k) > 0.35 ? lit * (0.8 + 0.2 * Math.sin(t * 5 + i * 3 + k)) : 0} /></g>; })}
    </g>)}
  </g>
);
const mixC = (h: string, k: number) => "#" + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, "0")).join("");
/* whole night or dusk view, screen space sky */
export const Sky: React.FC<{ t: number; night: number; dawn?: boolean }> = ({ t, night, dawn }) => <g><rect x={-60} y={-60} width={SW + 120} height={SH + 120} fill={dawn ? "url(#skyWarm)" : "url(#skyDusk)"} /><rect x={-60} y={-60} width={SW + 120} height={SH + 120} fill="url(#skyNight)" opacity={night} /><Stars t={t} o={night} /></g>;

/* ---------- rooms ---------- */
export const PWall: React.FC<{ off: number; c?: string; x0?: number; x1?: number; dado?: number; top?: number; blur?: 0 | 3 | 7; children?: React.ReactNode }> = ({ off, c = PLASTER, x0 = -1800, x1 = 2900, dado = 430, top = -1500, blur = 0, children }) => (
  <><Pl off={off} blur={blur}>
    <rect x={x0} y={top} width={x1 - x0} height={FY - top} fill={c} /><rect x={x0} y={top} width={x1 - x0} height={FY - top} fill="url(#khatai)" opacity={0.16} />
    <rect x={x0} y={-330} width={x1 - x0} height={96} fill="#174C55" /><rect x={x0} y={-330} width={x1 - x0} height={96} fill="url(#eslimi)" opacity={0.8} />{[-338, -240].map((y) => <rect key={y} x={x0} y={y} width={x1 - x0} height={13} fill="#C99A45" />)}
    {dado > 0 && <g><rect x={x0} y={FY - dado} width={x1 - x0} height={dado} fill="url(#girih)" /><rect x={x0} y={FY - dado} width={x1 - x0} height={dado} fill="#0c1c22" opacity={0.28} /><rect x={x0} y={FY - dado - 30} width={x1 - x0} height={34} fill="#C99A45" /><rect x={x0} y={FY - dado - 24} width={x1 - x0} height={7} fill="#F6DB98" opacity={0.8} /><rect x={x0} y={FY - 40} width={x1 - x0} height={40} fill="#2b160b" /></g>}
    {children}
  </Pl><Pool /></>
);
/* a niche with a vessel in it */
export const Niche: React.FC<{ x: number; y?: number; w?: number; h?: number; k?: number }> = ({ x, y = 860, w = 230, h = 420, k = 0 }) => (
  <Arch x={x} y={y} w={w} h={h} fill="#4A2A18" b={18}>
    {k % 3 === 0 ? <Vol d={`M${x - 26},${y - 150} C${x - 20},${y - 120} ${x - 70},${y - 100} ${x - 66},${y - 48} C${x - 62},${y - 8} ${x + 62},${y - 8} ${x + 66},${y - 48} C${x + 70},${y - 100} ${x + 20},${y - 120} ${x + 26},${y - 150} Z`} c="#1E7F86" pat="eslimi" po={0.4} dp={6} />
      : k % 3 === 1 ? <g>{[0, 1, 2].map((i) => <Vol key={i} d={rr(x - 74 + i * 6, y - 38 - i * 34, 148 - i * 14, 32, 5)} c={["#8E1F2B", "#1C5F62", "#B5792E"][i]} dp={3} />)}</g>
        : <Vol d={`M${x - 14},${y - 190} L${x + 14},${y - 190} C${x + 12},${y - 130} ${x + 58},${y - 110} ${x + 52},${y - 50} C${x + 46},${y - 8} ${x - 46},${y - 8} ${x - 52},${y - 50} C${x - 58},${y - 110} ${x - 12},${y - 130} ${x - 14},${y - 190} Z`} c="#B98235" pat="brocade" po={0.4} dp={5} />}
  </Arch>
);
export const WINX = 540;
/* the big lattice window with the city outside */
export const LWindow: React.FC<{ x?: number; y?: number; w?: number; h?: number; night: number; t: number; lit?: number; moon?: number; open?: boolean }> = ({ x = WINX, y = 900, w = 620, h = 1000, night, t, lit = 0.7, moon = 0.7, open }) => (
  <Arch x={x} y={y} w={w} h={h} b={34} tile>
    <rect x={x - w / 2} y={y - h} width={w} height={h} fill="url(#skyBlue)" /><rect x={x - w / 2} y={y - h} width={w} height={h} fill="url(#skyNight)" opacity={night} />
    {night > 0.4 && <g opacity={night}>{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={x - w / 2 + rnd(i) * w} cy={y - h + rnd(i + 30) * h * 0.6} r={1.6 + 2.4 * rnd(i + 5)} fill="#F4EBCF" opacity={0.8} />)}<Moon x={x + w * 0.17} y={y - h * 0.62} r={46} lit={moon} /></g>}
    <g transform={`translate(${x - 20} ${y - 10}) scale(0.62)`}><City lit={night * lit} t={t} /></g>
    {night > 0.4 && <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#0b1230" opacity={0.3 * night} />}
    {!open && <path d={archD(x, y, w, h)} fill="url(#jali)" opacity={0.85} />}
    {[-1, 1].map((s) => <rect key={s} x={x + (s * w) / 6 - 9} y={y - h} width={18} height={h} fill="#3a2010" />)}<rect x={x - w / 2} y={y - h * 0.62} width={w} height={20} fill="#3a2010" />
    {!open && Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${x - w / 2 + (i * w) / 6 + 14},${y - h * 0.62} l${w / 12 - 14},-62 l${w / 12 - 14},62 Z`} fill={["#C23A2E", "#E0A53A", "#1E8E95"][i % 3]} opacity={0.75} stroke="#2A170C" strokeWidth={5} />)}
  </Arch>
);
/* a carpet lying on the floor in true perspective */
export const Carpet: React.FC<{ x0: number; x1: number; o0: number; o1: number; c?: string; y?: number }> = ({ x0, x1, o0, o1, c = "#7E1E26", y = FY - 3 }) => {
  const cam = useCam(), n0 = Math.max(o0, 0.09 - 1 / cam.z);
  if (o1 <= n0) return null;
  const Q = (a: number, b: number, e: number, f: number, col: string, st?: string) => <Poly key={`${a}${b}${e}${f}${col}`} p={[[lerp(x0, x1, a), y, Math.max(n0, lerp(o0, o1, e))], [lerp(x0, x1, b), y, Math.max(n0, lerp(o0, o1, e))], [lerp(x0, x1, b), y, Math.max(n0, lerp(o0, o1, f))], [lerp(x0, x1, a), y, Math.max(n0, lerp(o0, o1, f))]]} f={col} st={st} sw={2} />;
  const D = (u: number, v: number, a: number, b: number, col: string) => <Poly key={`${u}_${v}_${a}_${col}`} p={[[u - a, v], [u, v + b], [u + a, v], [u, v - b]].map(([p, q]) => [lerp(x0, x1, p), y, Math.max(n0, lerp(o0, o1, q))])} f={col} />;
  return (
    <g>
      {Q(0, 1, 0, 1, "#E4CF9E")}{Q(0.012, 0.988, 0.02, 0.98, "#17333C")}{Q(0.09, 0.91, 0.12, 0.88, "#D9A650")}{Q(0.1, 0.9, 0.135, 0.865, c)}
      {Array.from({ length: 13 }, (_, i) => { const u = 0.05 + (i * 0.9) / 12; return <g key={i}>{D(u, 0.07, 0.03, 0.04, i % 2 ? "#D9A650" : "#B5402F")}{D(u, 0.93, 0.03, 0.04, i % 2 ? "#D9A650" : "#B5402F")}</g>; })}
      {Array.from({ length: 7 }, (_, i) => <g key={i}>{D(0.05, 0.2 + i * 0.1, 0.03, 0.04, i % 2 ? "#B5402F" : "#D9A650")}{D(0.95, 0.2 + i * 0.1, 0.03, 0.04, i % 2 ? "#B5402F" : "#D9A650")}</g>)}
      {[0.22, 0.36, 0.64, 0.78].map((u) => [0.25, 0.5, 0.75].map((v) => D(u, v, 0.035, 0.06, "#C97F3E")))}
      {D(0.5, 0.5, 0.2, 0.32, "#17333C")}{D(0.5, 0.5, 0.17, 0.27, "#D9A650")}{D(0.5, 0.5, 0.15, 0.235, "#A8322F")}{D(0.5, 0.5, 0.07, 0.11, "#EBD9A9")}
    </g>
  );
};
export const STONE = { a: "#6E4A30", b: "#4A2E1C" };
/* bedding on the floor: mattress, bolster, quilt */
export const Bed: React.FC = () => (
  <g><Vol d={rr(-330, -66, 660, 66, 26)} c="#E4D4B0" pat="weave" po={0.6} dp={8} /><Vol d={rr(-330, -178, 210, 118, 50)} c="#A8322F" pat="brocade" po={0.4} dp={9} /><Vol d={rr(120, -178, 210, 118, 50)} c="#A8322F" pat="brocade" po={0.4} dp={9} /></g>
);
export const Quilt: React.FC = () => (
  <g><Vol d="M-250,-176 C-150,-222 150,-222 250,-176 C320,-130 350,-60 356,4 C200,26 -200,26 -356,4 C-350,-60 -320,-130 -250,-176 Z" c="#1F6A70" pat="brocade" po={0.35} dp={13}>{[-200, -100, 0, 100, 200].map((x) => <path key={x} d={`M${x},-210 C${x * 1.2},-120 ${x * 1.4},-60 ${x * 1.5},20`} stroke="#07262a" strokeWidth={8} fill="none" opacity={0.4} />)}<path d="M-262,-158 C-150,-204 150,-204 262,-158" stroke="#D9A650" strokeWidth={14} fill="none" /></Vol></g>
);
/* the throne: a wide carpeted platform with a back; sit figures at y = -404 of their own units on its top (platform top = FY - 330) */
export const Throne: React.FC<{ front?: boolean }> = ({ front }) => front ? (
  <g><Vol d={rr(-470, -350, 940, 350, 12)} c="#5E3820" pat="grain" po={0.9} dp={12} />{[-1, 0, 1].map((i) => <g key={i}><path d={archD(i * 290, -40, 220, 230)} fill="#1b0d06" stroke="#C99A45" strokeWidth={8} /></g>)}<Vol d="M-490,-372 L490,-372 L480,-300 C300,-276 -300,-276 -480,-300 Z" c="#8E1F2B" pat="brocade" po={0.45} dp={7} />{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${-470 + i * 41},-296 v34`} stroke="#E3B34C" strokeWidth={8} strokeLinecap="round" />)}</g>
) : (
  <g><Vol d="M-420,-330 L-420,-900 C-420,-1060 -160,-1110 0,-1220 C160,-1110 420,-1060 420,-900 L420,-330 Z" c="#B98235" pat="brocade" po={0.4} dp={14} /><Vol d="M-360,-330 L-360,-880 C-360,-1010 -140,-1050 0,-1140 C140,-1050 360,-1010 360,-880 L360,-330 Z" c="#5A1420" pat="eslimi" po={0.3} dp={12} />{[-1, 1].map((s) => <Gem key={s} x={s * 390} y={-900} r={16} />)}<Gem x={0} y={-1176} r={20} c="#1E8E86" />{[-1, 1].map((s) => <Vol key={s} d={rr(s * 330 - 110, -480, 220, 130, 60)} c="#C9862E" pat="brocade" po={0.4} dp={9} />)}</g>
);

/* ---------- the royal decree, centred on (0,0), 440 x 620 ---------- */
const scrib = (y: number, x0: number, x1: number, s: number) => { let d = `M${x1},${y}`; for (let x = x1; x > x0; x -= 26) { const k = rnd(s + x); d += k > 0.6 ? ` c-6,16 -20,16 -26,0` : k > 0.3 ? ` c-4,-20 -12,-20 -14,0 c-2,8 -10,8 -12,0` : ` c-10,6 -18,6 -26,0`; } return d; };
export const Farman: React.FC<{ back?: boolean }> = ({ back }) => {
  const W = 220, H = 310;
  return (
    <g>
      <Vol d={`M-${W},-${H} L${W},-${H} L${W + 3},-60 L${W - 2},${H} L-${W},${H} L-${W - 3},40 Z`} c={C.paper} dp={9} sh={0.05} line={2}>{[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={-190 + rnd(i + 3) * 380} cy={-260 + rnd(i + 8) * 520} rx={26 + rnd(i) * 40} ry={18 + rnd(i + 5) * 26} fill="#b98d45" opacity={0.13} />)}</Vol>
      {!back && <g>
        <rect x={-W + 16} y={-H + 16} width={2 * W - 32} height={2 * H - 32} fill="none" stroke="#C99A45" strokeWidth={6} /><rect x={-W + 26} y={-H + 26} width={2 * W - 52} height={2 * H - 52} fill="none" stroke="#1C5F62" strokeWidth={3} />
        <path d={`M${-W + 28},${-H + 28} H${W - 28} V-206 C120,-206 70,-190 0,-150 C-70,-190 -120,-206 ${-W + 28},-206 Z`} fill="#174C55" stroke="#C99A45" strokeWidth={5} /><path d={`M${-W + 28},${-H + 28} H${W - 28} V-206 C120,-206 70,-190 0,-150 C-70,-190 -120,-206 ${-W + 28},-206 Z`} fill="url(#eslimi)" opacity={0.7} />
        <text x={0} y={-52} textAnchor="middle" direction="rtl" fontFamily="Nastaliq" fontWeight={700} fontSize={82} fill="#1d0e06">فرمان شاه</text>
        <g stroke="#2B170B" strokeWidth={4} fill="none" opacity={0.75} strokeLinecap="round">{[36, 74, 112, 150].map((y, i) => <g key={y}><path d={scrib(y, i === 3 ? -20 : -168, 172, i * 31)} />{Array.from({ length: 9 }, (_, k) => <circle key={k} cx={-160 + k * 40 + 10 * rnd(i + k)} cy={y + (rnd(i * 3 + k) > 0.5 ? -20 : 20)} r={2} fill="#2B170B" />)}</g>)}</g>
        <g transform="translate(-104 218)"><Vol d="M-58,0 C-62,-34 -34,-58 2,-58 C38,-60 60,-32 58,2 C58,34 34,58 0,58 C-34,60 -56,34 -58,0 Z" c="#A81E2C" dp={6} /><circle r={42} fill="none" stroke="#5d0c15" strokeWidth={4} /><g transform="scale(0.62) translate(-60 -60)"><path d={STAR} fill="none" stroke="#5d0c15" strokeWidth={8} /></g></g>
      </g>}
    </g>
  );
};
/* first person: the khan's own hands around a paper centred on (0,0) */
export const PovHands: React.FC<{ spread?: number; children?: React.ReactNode }> = ({ spread = 225, children }) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * (spread + 34)} 150) scale(${s} 1)`}>
        <g transform="rotate(-14)"><Vol d={limb(660, 74, 104, 150)} c="#1C6F72" pat="brocade" po={0.25} dp={12} /><Vol d={rr(-92, 6, 184, 62, 14)} c="#B98235" pat="brocade" po={0.5} dp={6} /></g>
        <Vol d="M-96,40 C-104,-40 -70,-92 -20,-96 C34,-96 66,-50 62,30 C58,120 40,140 10,156 L-70,156 C-92,130 -96,96 -96,40 Z" c={SKIN} dp={8} sh={0.07} />
      </g>
    ))}
    {children}
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * (spread + 26)} 96) scale(${s} 1) rotate(112)`}><Vol d={limb(104, 30, 29, 21)} c={SKIN} dp={6} sh={0.07} /><path d="M-13,88 Q0,72 13,88 L12,112 Q0,122 -12,112 Z" fill="#EBC7A8" stroke={shade(SKIN, -0.4)} strokeWidth={2} /></g>)}
  </g>
);

/* ---------- two carved doors, screen space; k 1 = shut, 0 = open (they swing away from us) ---------- */
export const PDoors: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0.01) return null;
  const sx = Math.max(0.04, sm(k)), sk = 9 * (1 - sm(k));
  return <g>{[0, 1].map((s) => <g key={s} transform={`translate(${s ? SW + 30 : -30} 960) skewY(${s ? sk : -sk}) scale(${(s ? -1 : 1) * sx} 1) translate(0 -960)`}>
    <rect y={-300} width={572} height={SH + 600} fill={C.wood} /><rect y={-300} width={572} height={SH + 600} fill="url(#grain)" />
    {[60, 660, 1260].map((y) => <g key={y}><rect x={66} y={y} width={430} height={520} fill="#24120a" /><rect x={84} y={y + 18} width={394} height={484} fill="#6B4226" /><g transform={`translate(161 ${y + 140}) scale(2)`}><path d={STAR} fill="#4a2a18" stroke="#C99A45" strokeWidth={4} /><path d="M60,34 L78,42 L86,60 L78,78 L60,86 L42,78 L34,60 L42,42 Z" fill="#8a5a30" stroke="#24120a" strokeWidth={3} /></g>{[[84, y + 18], [478, y + 18], [84, y + 502], [478, y + 502]].map(([a, b], i) => <path key={i} d={`M${a},${b} l${i % 2 ? -100 : 100},0 L${a},${b + (i < 2 ? 100 : -100)} Z`} fill="#4a2a18" stroke="#C99A45" strokeWidth={4} />)}</g>)}
    {[600, 1220].map((y) => <g key={y}>{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={60 + i * 62} cy={y + 14} r={13} fill="url(#goldG)" stroke="#3d2408" strokeWidth={2} />)}</g>)}
    <rect x={540} y={-300} width={32} height={SH + 600} fill="#160a04" opacity={0.75} /><circle cx={506} cy={980} r={44} fill="none" stroke="#6d4615" strokeWidth={20} /><circle cx={506} cy={980} r={44} fill="none" stroke="url(#goldG)" strokeWidth={13} />
    <rect y={-300} width={572} height={SH + 600} fill="#0A0402" opacity={0.55 * (1 - k)} />
  </g>)}</g>;
};
/* a brick column with a lamp that passes in front of the lens */
export const Column: React.FC<{ x: number; w?: number; t: number }> = ({ x, w = 1500, t }) => (
  <g transform={`translate(${x} 0)`}><rect y={-20} width={w} height={SH + 40} fill="#4A2C1A" /><rect y={-20} width={w} height={SH + 40} fill="url(#brick)" />
    {[0, w - 150].map((X) => <g key={X}><rect x={X} y={-20} width={150} height={SH + 40} fill="url(#girih)" /><rect x={X} y={-20} width={150} height={SH + 40} fill="#0c1c22" opacity={0.3} /><rect x={X} y={-20} width={10} height={SH + 40} fill="#C99A45" /><rect x={X + 140} y={-20} width={10} height={SH + 40} fill="#C99A45" /></g>)}
    <g transform={`translate(${w / 2} 0)`}><Arch x={0} y={1200} w={420} h={760} fill="#1b0d06" b={26} /><g transform="translate(0 1196)"><Lamp t={t} s={1.5} /></g></g></g>
);
/* cloth of the king's cloak across the lens */
export const Cloak: React.FC<{ x: number; c?: string }> = ({ x, c = "#6E1622" }) => (
  <g transform={`translate(${x} 0)`}><rect y={-20} width={1500} height={SH + 40} fill={c} /><rect y={-20} width={1500} height={SH + 40} fill="url(#eslimi)" opacity={0.16} />
    {Array.from({ length: 13 }, (_, i) => <g key={i}><rect x={i * 118} y={-20} width={54} height={SH + 40} fill="#120206" opacity={0.42} /><rect x={i * 118 + 18} y={-20} width={20} height={SH + 40} fill="#120206" opacity={0.4} /><rect x={i * 118 + 78} y={-20} width={18} height={SH + 40} fill="#fff" opacity={0.08} /></g>)}
    {[0, 1430].map((X) => <g key={X}><rect x={X} y={-20} width={70} height={SH + 40} fill="#C99A45" /><rect x={X} y={-20} width={70} height={SH + 40} fill="url(#brocade)" opacity={0.6} /></g>)}</g>
);

/* ---------- garden ---------- */
export const Cypress: React.FC<{ x: number; h?: number; c?: string }> = ({ x, h = 900, c = "#24452F" }) => (
  <g transform={`translate(${x} ${FY})`}><rect x={-12} y={-90} width={24} height={90} fill="#3a2413" /><Vol d={`M0,${-h} C${h * 0.09},${-h * 0.7} ${h * 0.13},${-h * 0.34} ${h * 0.07},-60 C${h * 0.03},-40 ${-h * 0.03},-40 ${-h * 0.07},-60 C${-h * 0.13},${-h * 0.34} ${-h * 0.09},${-h * 0.7} 0,${-h} Z`} c={c} dp={12}>{Array.from({ length: 26 }, (_, i) => <path key={i} d={`M${(rnd(i + h) - 0.5) * h * 0.2},${-80 - rnd(i + 4) * h * 0.82} q4,-40 12,-66`} stroke={i % 2 ? "#fff" : "#000"} strokeWidth={6} opacity={i % 2 ? 0.12 : 0.28} fill="none" strokeLinecap="round" />)}</Vol></g>
);
/* a round fruit tree in one of the four seasons: 0 spring blossom, 1 summer, 2 autumn, 3 snow */
export const Tree: React.FC<{ x: number; s: number; seed?: number; k?: number }> = ({ x, s, seed = 1, k = 1 }) => {
  const P = [["#8BA35A", "#F3C9CF", "#FFFFFF"], ["#3F6B35", "#5E8A42", "#2C4F2B"], ["#B5622A", "#E09A3A", "#8A3A22"], ["#6a5a4c", "#E8EDF0", "#FFFFFF"]][s];
  return (
    <g transform={`translate(${x} ${FY}) scale(${k})`}>
      <Vol d="M-30,0 C-18,-160 -24,-260 -34,-340 L-120,-470 L-100,-484 L-14,-380 L-6,-520 L16,-520 L20,-372 L112,-470 L128,-452 L40,-320 C28,-220 24,-120 38,0 Z" c="#5a3a22" dp={7} />
      {Array.from({ length: s === 3 ? 60 : 190 }, (_, i) => { const a = rnd(seed + i) * 6.283, q = Math.sqrt(rnd(seed + i * 1.7)), r = 20 + 22 * rnd(seed + i * 2.1); return <ellipse key={i} cx={Math.cos(a) * q * 230} cy={-560 + Math.sin(a) * q * 200} rx={r} ry={r * (s === 3 ? 0.35 : 0.72)} fill={P[i % 3]} opacity={0.94} />; })}
    </g>
  );
};

/* ---------- Isfahan ---------- */
/* a two-storey arcade running away from us along x = X */
export const Arcade: React.FC<{ X: number; a?: number; b?: number; n?: number; k?: number }> = ({ X, a = -0.6, b = 6.5, n = 17, k = 1 }) => {
  const cam = useCam(), near = 0.12 - 1 / cam.z, yt = FY - 520;
  const A = (z0: number, z1: number, y: number, h: number): [number, number, number][] => { const w = z1 - z0, m = (z0 + z1) / 2; return [[X, y, z0], [X, y - h * 0.6, z0], [X, y - h * 0.84, z0 + w * 0.16], [X, y - h, m], [X, y - h * 0.84, z1 - w * 0.16], [X, y - h * 0.6, z1], [X, y, z1]]; };
  const cells: React.ReactNode[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const z0 = Math.max(lerp(a, b, i / n), near), z1 = lerp(a, b, (i + 1) / n), w = z1 - z0;
    if (w <= 0.02) continue;
    cells.push(<g key={i}><Poly p={[[X, yt, z0], [X, yt, z1], [X, FY, z1], [X, FY, z0]]} f="#C08A55" />
      <Poly p={A(z0 + w * 0.1, z1 - w * 0.1, FY, 270)} f="#4a2a18" st="#1E8E95" sw={3} /><Poly p={A(z0 + w * 0.1, z1 - w * 0.1, FY - 292, 196)} f="#6b4024" st="#1E8E95" sw={3} />
      <Poly p={[[X, yt, z0], [X, yt, z1], [X, yt + 16, z1], [X, yt + 16, z0]]} f="#1E8E95" /><Poly p={[[X, yt, z0], [X, yt, z1], [X, FY, z1], [X, FY, z0]]} f="#F2DDA8" o={cl(i * 0.028 * k, 0, 0.5)} /></g>);
  }
  return <g>{cells}</g>;
};
export const Mosque: React.FC = () => (
  <g>
    <Dome x={330} y={-330} r={250} /><Minaret x={150} y={-200} h={560} w={40} /><Minaret x={510} y={-200} h={560} w={40} />
    <rect x={-1500} y={-520} width={3000} height={520} fill="#C08A55" />{Array.from({ length: 26 }, (_, i) => <g key={i}><path d={archD(-1440 + i * 116, 0, 84, 250)} fill="#5b3620" stroke="#1E8E95" strokeWidth={5} /><path d={archD(-1440 + i * 116, -290, 84, 190)} fill="#6b4024" stroke="#1E8E95" strokeWidth={5} /></g>)}
    <Minaret x={-235} y={0} h={960} w={64} /><Minaret x={235} y={0} h={960} w={64} />
    <rect x={-215} y={-800} width={430} height={800} fill="#1D6F7C" stroke="#0c2f38" strokeWidth={5} /><rect x={-215} y={-800} width={430} height={800} fill="url(#girih)" opacity={0.65} /><rect x={-196} y={-780} width={392} height={780} fill="none" stroke="#EBD9A9" strokeWidth={9} />
    <Arch x={0} y={0} w={290} h={640} b={18} fill="#0F3A46">{Array.from({ length: 5 }, (_, r) => Array.from({ length: 7 }, (_, i) => <path key={`${r}${i}`} d={`M${-150 + i * 50 - (r % 2) * 25},${-630 + r * 52} q25,44 50,0 l-6,40 q-19,20 -38,0 Z`} fill={(r + i) % 2 ? "#2FA0A4" : "#D9B56A"} stroke="#0c2f38" strokeWidth={3} />))}<path d={archD(0, 0, 130, 240)} fill="#08222a" stroke="#C99A45" strokeWidth={7} /></Arch>
  </g>
);
/* Ali Qapu: a tall block with a columned porch */
export const AliQapu: React.FC = () => (
  <g><rect x={-210} y={-560} width={420} height={560} fill="#B47F4C" stroke="#4a2a18" strokeWidth={4} /><rect x={-210} y={-560} width={420} height={560} fill="url(#brick)" opacity={0.6} /><path d={archD(0, 0, 170, 400)} fill="#4a2a18" stroke="#1E8E95" strokeWidth={8} />{[-150, 150].map((x) => [0, -270].map((y) => <path key={`${x}${y}`} d={archD(x, y - 14, 74, 200)} fill="#5b3620" stroke="#1E8E95" strokeWidth={5} />))}
    <rect x={-200} y={-810} width={400} height={250} fill="#5a3420" />{[-186, -112, -38, 38, 112, 186].map((x) => <rect key={x} x={x - 8} y={-812} width={16} height={256} fill="#A9713C" stroke="#3a2010" strokeWidth={2} />)}<rect x={-230} y={-850} width={460} height={46} fill="#8a5a30" stroke="#3a2010" strokeWidth={3} /><rect x={-224} y={-580} width={448} height={24} fill="#C99A45" /></g>
);
/* the bridge of 33 arches: piers stand on y = 0 */
export const Bridge: React.FC<{ n?: number; on?: number }> = ({ n = 33, on = 1 }) => {
  const w = 150, x0 = (-n * w) / 2;
  return (
    <g><rect x={x0 - 400} y={-430} width={n * w + 800} height={430} fill="#A9713F" /><rect x={x0 - 400} y={-430} width={n * w + 800} height={430} fill="url(#brick)" />
      {Array.from({ length: n }, (_, i) => { const x = x0 + (i + 0.5) * w; return <g key={i}><path d={archD(x, 0, 104, 226)} fill="#3a1c0c" /><path d={archD(x, 0, 104, 226)} fill="#FFB44E" opacity={0.85 * on} /><path d={archD(x, 0, 60, 170)} fill="#5a2a10" opacity={0.75} />
        {[-37, 37].map((d) => <g key={d}><path d={archD(x + d, -262, 54, 136)} fill="#3a1c0c" /><path d={archD(x + d, -262, 54, 136)} fill="#FFC668" opacity={0.9 * on} /></g>)}<path d={`M${x - w / 2 - 17},0 L${x - w / 2 - 14},-120 L${x - w / 2},-150 L${x - w / 2 + 14},-120 L${x - w / 2 + 17},0 Z`} fill="#8A5A30" stroke="#3a1c0c" strokeWidth={2.4} /></g>; })}
      <rect x={x0 - 400} y={-446} width={n * w + 800} height={22} fill="#D9A650" /><rect x={x0 - 400} y={-252} width={n * w + 800} height={10} fill="#D9A650" opacity={0.8} />
    </g>
  );
};
void Floor; void Pool; void proj;
