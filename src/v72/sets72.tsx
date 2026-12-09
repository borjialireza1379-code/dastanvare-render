import React from "react";
import { K, Ink, Ticks, Dots, rnd, vnoise } from "./ink70";
import type { Pt } from "./ink70";
import { Part, Fill, Ribbon } from "./cast72";

// v72 sets: ONE bedroom at night (it is the darkroom too: red safelight at the start, the desk lamp later),
// plus the night road of the crash memory. Local frame 1080 × 1920 with ~300 px spare on every side.

export const SetDefs: React.FC = () => (
  <defs>
    {[2, 4, 7, 10].map((b) => <filter key={b} id={`dof${b}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={b} /></filter>)}
    <radialGradient id="moonGlow"><stop offset="0" stopColor="#cfe0ff" stopOpacity={0.5} /><stop offset="1" stopColor="#cfe0ff" stopOpacity={0} /></radialGradient>
    <radialGradient id="cone" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.55} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0} /></radialGradient>
  </defs>
);

const WALL = "#252a37", WALL_D = "#1a1e29", WOOD = "#2c211c", WOOD_D = "#1c1512", FLOOR = "#2a221d";

/* frost: white feathers growing in from the edges of a rectangle */
export const Frost: React.FC<{ x: number; y: number; w: number; h: number; k: number; s: number }> = ({ x, y, w, h, k, s }) => {
  if (k <= 0.01) return null;
  const n = Math.round(70 * k);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#dfe9f2" opacity={0.18 * k} />
      {Array.from({ length: n }, (_, i) => {
        const side = i % 4, u = rnd(s + i), d = rnd(s + i + 50) * Math.min(w, h) * 0.45 * k;
        const px = side === 0 ? x + d : side === 1 ? x + w - d : x + u * w, py = side === 2 ? y + d : side === 3 ? y + h - d : y + u * h;
        const a = rnd(s + i + 9) * Math.PI * 2, l = 14 + rnd(s + i + 3) * 40;
        return <Ink key={i} p={[[px, py], [px + Math.cos(a) * l * 0.5, py + Math.sin(a) * l * 0.5 + 4], [px + Math.cos(a) * l, py + Math.sin(a) * l]]} w={2.6} s={s + i * 3} c="#eef4fa" taper={0.4} op={0.85} />;
      })}
    </g>
  );
};

/* the mirror on the wall: whatever is reflected is passed in, already placed in mirror coordinates */
export const MIRROR = { x: 640, y: 250, w: 330, h: 760 };
export const Mirror: React.FC<{ children?: React.ReactNode; frost?: number; id: string; m?: typeof MIRROR }> = ({ children, frost = 0, id, m = MIRROR }) => (
  <g>
    <rect x={m.x - 22} y={m.y - 22} width={m.w + 44} height={m.h + 44} rx={20} fill="#121015" />
    <clipPath id={id}><rect x={m.x} y={m.y} width={m.w} height={m.h} rx={8} /></clipPath>
    <g clipPath={`url(#${id})`}>
      <rect x={m.x} y={m.y} width={m.w} height={m.h} fill="#323a48" />
      {children}
      <path d={`M${m.x + m.w * 0.15} ${m.y} L${m.x + m.w * 0.45} ${m.y} L${m.x} ${m.y + m.h * 0.5} L${m.x} ${m.y + m.h * 0.2} Z`} fill="#fff" opacity={0.05} />
      <Frost x={m.x} y={m.y} w={m.w} h={m.h} k={frost} s={6101} />
    </g>
    <Ink p={[[m.x - 22, m.y - 22], [m.x + m.w + 22, m.y - 22], [m.x + m.w + 22, m.y + m.h + 22], [m.x - 22, m.y + m.h + 22]]} w={5} s={6111} closed />
    <Ink p={[[m.x, m.y + 2], [m.x + m.w, m.y + 2], [m.x + m.w, m.y + m.h], [m.x, m.y + m.h]]} w={2.4} s={6113} closed c="#6c7280" />
  </g>
);

/* the bedroom */
export const Room: React.FC<{ t: number; px?: number; blur?: number; frost?: number; red?: boolean; mirror?: React.ReactNode; ribbon?: boolean }> = ({ t, px = 0, blur = 0, frost = 0, red, mirror, ribbon = true }) => {
  const L = (k: number) => `translate(${px * (1 - k)} 0)`;
  return (
    <g filter={blur ? `url(#dof${blur})` : undefined}>
      <rect x={-300} y={-300} width={1680} height={1880} fill={WALL} />
      {Array.from({ length: 19 }, (_, i) => <Ink key={i} p={[[-280 + i * 90, -300], [-282 + i * 90, 1560]]} w={2} s={6201 + i} c={WALL_D} op={0.7} />)}
      <Dots x={-300} y={-300} w={1680} h={1860} n={160} s={6230} r={2.2} c="#1e2330" />
      {/* the window: night, a cold moon, bare branches */}
      <g transform={L(0.4)}>
        <rect x={40} y={240} width={400} height={680} fill={WOOD_D} />
        <rect x={64} y={264} width={352} height={632} fill="#0a1220" />
        <circle cx={330} cy={380} r={140} fill="url(#moonGlow)" />
        <circle cx={330} cy={380} r={38} fill="#d6deea" />
        {[[[64, 700], [180, 620], [260, 520], [300, 420]], [[180, 620], [140, 520]], [[260, 520], [360, 500], [416, 470]], [[64, 820], [200, 800], [300, 860]]].map((p, i) => <Ink key={i} p={p as Pt[]} w={10 - i * 1.5} s={6250 + i} c="#05080e" taper={0.5} />)}
        <Frost x={64} y={264} w={352} h={632} k={frost} s={6300} />
        <rect x={232} y={264} width={14} height={632} fill={WOOD_D} />
        <rect x={64} y={572} width={352} height={14} fill={WOOD_D} />
        <Ink p={[[40, 240], [440, 240], [440, 920], [40, 920]]} w={5} s={6260} closed />
      </g>
      {/* curtains */}
      <Part p={[[-60, 200], [60, 200], [80, 600], [50, 1000], [70, 1180], [-60, 1180]]} c="#3a1c24" s={6270} />
      <Part p={[[430, 200], [520, 200], [540, 1180], [440, 1180], [470, 800], [420, 500]]} c="#341920" s={6272} />
      <Ink p={[[-120, 196], [560, 196]]} w={8} s={6274} c="#111" />
      {/* the mirror */}
      <Mirror id="roomMirror" frost={frost}>{mirror}</Mirror>
      {/* shelf over the bed with my portrait (always there, never noticed) */}
      {ribbon && <g transform="translate(1160 860) scale(0.62)"><Ribbon /></g>}
      <Part p={[[1010, 1000], [1330, 1000], [1330, 1030], [1010, 1030]]} c={WOOD} s={6280} w={3.6} />
      {/* the door, far right */}
      <Part p={[[1240, 300], [1420, 300], [1420, 1560], [1240, 1560]]} c="#30272a" s={6282} />
      <circle cx={1262} cy={950} r={10} fill="#8c8576" />
      {/* floor */}
      <rect x={-300} y={1560} width={1680} height={660} fill={FLOOR} />
      {Array.from({ length: 8 }, (_, i) => <Ink key={i} p={[[-300, 1600 + i * 80], [1380, 1600 + i * 80 + 6]]} w={2.2} s={6290 + i} c="#1a1512" />)}
      {/* the bed, right */}
      <Part p={[[760, 1380], [1380, 1380], [1380, 1700], [760, 1700]]} c="#2a2f3a" s={6300} />
      <Part p={[[780, 1330], [1000, 1310], [1010, 1400], [790, 1410]]} c="#c9c4bc" s={6302} />
      <Part p={[[760, 1420], [1380, 1400], [1380, 1620], [760, 1640]]} c="#4a3a44" s={6304} />
      {/* the desk, left, with the lamp */}
      <g transform={L(1.15)}>
        <Part p={[[-300, 1180], [620, 1180], [620, 1230], [-300, 1230]]} c={WOOD} s={6310} w={4} />
        <Part p={[[-300, 1230], [580, 1230], [580, 1560], [-300, 1560]]} c={WOOD_D} s={6312} w={4} />
        <Ink p={[[260, 1280], [540, 1280], [540, 1400], [260, 1400]]} w={3} s={6314} closed c="#0e0a09" />
        <Lamp x={470} y={1180} red={red} />
      </g>
      {/* darkroom: the clothes line with drying prints under the red bulb */}
      {red && (
        <g>
          <circle cx={540} cy={120} r={210} fill="#ff2a1a" opacity={0.28} />
          <circle cx={540} cy={120} r={26} fill="#ff6a50" />
          <Ink p={[[-100, 190], [540, 230], [1200, 186]]} w={3} s={6320} c="#0c0c0c" />
          {[80, 260, 760, 940].map((x, i) => <g key={i} transform={`translate(${x} ${208 + (i === 1 || i === 2 ? 18 : 0)}) rotate(${Math.sin(t * 0.8 + i) * 2})`}><rect x={-60} y={10} width={120} height={160} fill="#d8d2c8" /><rect x={-50} y={20} width={100} height={124} fill={i % 2 ? "#5a4a40" : "#3f342e"} /><rect x={-8} y={-6} width={16} height={26} fill="#6b6b6b" /></g>)}
        </g>
      )}
    </g>
  );
};

export const Lamp: React.FC<{ x: number; y: number; red?: boolean; on?: number }> = ({ x, y, red, on = 1 }) => (
  <g>
    {!red && on > 0 && <path d={`M${x - 120} ${y - 180} L${x - 420} ${y} L${x + 140} ${y} L${x - 20} ${y - 180} Z`} fill="url(#cone)" opacity={on} />}
    <Part p={[[x - 50, y - 18], [x + 50, y - 18], [x + 56, y], [x - 56, y]]} c="#1b1b1f" s={6401} w={3} />
    <Ink p={[[x, y - 16], [x - 30, y - 120], [x - 60, y - 170]]} w={10} s={6402} c="#1b1b1f" taper={0.05} />
    <Part p={[[x - 130, y - 230], [x - 10, y - 200], [x - 26, y - 160], [x - 150, y - 186]]} c="#2a2c33" s={6403} w={3} />
    {!red && on > 0 && <ellipse cx={x - 86} cy={y - 178} rx={36} ry={10} fill="#ffe6b8" opacity={on} />}
  </g>
);

/* the night road, seen through the windscreen. k = how close the truck is (0..1), crack = the glass after the hit */
export const Road: React.FC<{ t: number; k: number; crack: number }> = ({ t, k, crack }) => {
  const vx = 540, vy = 860;
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#05070c" />
      <path d={`M${vx - 6} ${vy} L${vx + 6} ${vy} L1500 1900 L-420 1900 Z`} fill="#15161a" />
      {Array.from({ length: 7 }, (_, i) => {
        const u = ((i / 7 + t * 0.9) % 1), y0 = vy + Math.pow(u, 2.2) * 1100, y1 = vy + Math.pow(Math.min(1, u + 0.05), 2.2) * 1100;
        const w0 = 2 + u * 22;
        return <path key={i} d={`M${vx - w0 / 2} ${y0} L${vx + w0 / 2} ${y0} L${vx + w0} ${y1} L${vx - w0} ${y1} Z`} fill="#c8c0a0" opacity={0.7} />;
      })}
      {Array.from({ length: 5 }, (_, i) => { const u = ((i / 5 + t * 0.5) % 1), x = vx + 40 + Math.pow(u, 2) * 900, y = vy - 30 - Math.pow(u, 2) * 900; return <g key={i}><Ink p={[[x, y], [x, vy + Math.pow(u, 2) * 200]]} w={3 + u * 10} s={6500 + i} c="#0e0f12" /><circle cx={x - 10} cy={y} r={8 + u * 30} fill="#ffcf8a" opacity={0.5} /></g>; })}
      {/* the truck's headlights */}
      {k > 0 && <>
        <circle cx={vx} cy={vy + 20 * k} r={60 + 1200 * k * k} fill="#fff6e0" opacity={0.25 + 0.5 * k} />
        {[-1, 1].map((d) => <circle key={d} cx={vx + d * (10 + 300 * k * k)} cy={vy + 30 * k} r={8 + 200 * k * k} fill="#fffdf4" />)}
      </>}
      {/* rain on the glass */}
      {Array.from({ length: 50 }, (_, i) => { const x = rnd(6600 + i) * 1080, y = ((rnd(6650 + i) * 1920 + t * 600 * (0.5 + rnd(6700 + i))) % 1920); return <Ink key={i} p={[[x, y], [x + 2, y + 30]]} w={2} s={6800 + i} c="#9fb2c8" op={0.4} />; })}
      {/* the car: A-pillars, roof, dashboard */}
      <path d="M-300 -300 L120 -300 L-40 1500 L-300 1500 Z" fill="#030304" />
      <path d="M1380 -300 L960 -300 L1120 1500 L1380 1500 Z" fill="#030304" />
      <path d="M-300 -300 L1380 -300 L1380 120 Q540 60 -300 120 Z" fill="#030304" />
      <path d="M-300 1420 Q540 1330 1380 1420 L1380 2220 L-300 2220 Z" fill="#0b0b0e" />
      <Ink p={[[-300, 1424], [540, 1336], [1380, 1424]]} w={5} s={6901} c="#26262c" />
      {/* the crack */}
      {crack > 0 && Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + rnd(7000 + i), L1 = 200 + rnd(7020 + i) * 700 * crack;
        const p: Pt[] = [[600, 760]]; for (let j = 1; j <= 4; j++) p.push([600 + Math.cos(a + (rnd(7040 + i * 4 + j) - 0.5) * 0.3) * L1 * j / 4, 760 + Math.sin(a + (rnd(7060 + i * 4 + j) - 0.5) * 0.3) * L1 * j / 4]);
        return <Ink key={i} p={p} w={3} s={7100 + i} c="#e8eef6" op={0.85} taper={0.2} />;
      })}
      {crack > 0 && [1, 2, 3].map((r) => <Ink key={r} p={Array.from({ length: 12 }, (_, i) => [600 + Math.cos(i * 0.57) * r * 70 * (0.8 + rnd(7200 + r * 12 + i) * 0.4), 760 + Math.sin(i * 0.57) * r * 70 * (0.8 + rnd(7300 + r * 12 + i) * 0.4)] as Pt)} w={2.4} s={7400 + r} closed c="#e8eef6" op={0.7} />)}
    </g>
  );
};

/* a flickering bulb: mostly on, with sudden dips */
export const flicker = (t: number, k = 1) => 1 - k * (vnoise(77, t * 9) > 0.72 ? 0.65 : 0) - k * 0.15 * vnoise(78, t * 23);

/* the room floor seen close, for the floating feet */
export const FloorClose: React.FC<{ t: number }> = () => (
  <g>
    <rect x={-300} y={-300} width={1680} height={1800} fill={WALL} />
    {Array.from({ length: 19 }, (_, i) => <Ink key={i} p={[[-280 + i * 90, -300], [-282 + i * 90, 1500]]} w={2} s={6201 + i} c={WALL_D} op={0.7} />)}
    <rect x={-300} y={1440} width={1680} height={60} fill="#1d1714" />
    <rect x={-300} y={1500} width={1680} height={720} fill={FLOOR} />
    {Array.from({ length: 8 }, (_, i) => <Ink key={i} p={[[-300, 1560 + i * 90], [1380, 1560 + i * 90 + 8]]} w={2.4} s={6290 + i} c="#1a1512" />)}
    <Ticks x={-300} y={1500} w={1680} h={700} n={40} s={6299} len={30} ang={0.02} c="#221b17" wd={2} />
    {/* my slippers, left on the floor */}
    <Fill p={[[300, 1700], [430, 1690], [460, 1720], [440, 1750], [300, 1756]]} c="#7d6d74" s={6501} />
    <Fill p={[[600, 1730], [740, 1710], [770, 1744], [750, 1772], [610, 1784]]} c="#7d6d74" s={6503} />
    <Ink p={[[300, 1700], [430, 1690], [460, 1720], [440, 1750], [300, 1756]]} w={3} s={6502} closed c={K.ink} />
    <Ink p={[[600, 1730], [740, 1710], [770, 1744], [750, 1772], [610, 1784]]} w={3} s={6504} closed c={K.ink} />
  </g>
);
