import React from "react";
import { K, Ink, Fill as Fill0, Part as Part0, Ticks, Dots, DashRow, Medallion, rnd } from "./ink70";
import type { Pt } from "./ink70";

// v73 sets: Amir Kabir's room (orosi window, niches, carpet), a hiding cellar, a sickroom, the bath at Fin.
// Stage 1080 × 1920 with ~300 px spare on every side, like v71. Nothing here moves by itself except light and steam.

const dense = (p: Pt[], step = 60): Pt[] => {
  const out: Pt[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = l > 150 ? Math.ceil(l / step) : 1;
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  });
  return out;
};
const Part: React.FC<React.ComponentProps<typeof Part0>> = (q) => <Part0 {...q} p={dense(q.p)} />;
const Fill: React.FC<React.ComponentProps<typeof Fill0>> = (q) => <Fill0 {...q} p={dense(q.p)} />;
const R = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const arch = (x: number, y: number, w: number, h: number, n = 10): Pt[] => {
  const r = w / 2, top: Pt[] = Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [x + r + Math.cos(a) * r, y + r - Math.sin(a) * r * 1.25 + (i === n / 2 ? -10 : 0)] as Pt; });
  return [[x, y + h], ...top, [x + w, y + h]];
};
const blur = (b: number) => (b ? `url(#dof${b})` : undefined);

/* ---------- AMIR KABIR'S ROOM ---------- */
export const FLOOR_Y = 1500;
const PANE = ["#c2362a", "#2f5fae", "#e9b23c", "#3f8f5a", "#c2362a", "#e9b23c"];
export const Office: React.FC<{ t: number; blur?: number; dim?: number }> = ({ t, blur: b = 0, dim = 0 }) => (
  <g filter={blur(b)}>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#e8cfa6" />
    <Dots x={-300} y={-300} w={1680} h={1800} n={160} s={8001} r={2} c="#c8a87e" />
    {/* the orosi: a tall sash window of coloured glass in a carved walnut lattice */}
    <Part p={[...arch(-40, 60, 520, 1180, 12)]} c="#5a331e" s={8011} w={6} />
    <g>
      {Array.from({ length: 7 * 4 }, (_, i) => {
        const c = i % 4, r = Math.floor(i / 4), x = -14 + c * 118, y = 420 + r * 112;
        return <rect key={i} x={x} y={y} width={104} height={98} fill={PANE[(c + r * 2) % 6]} opacity={0.78} />;
      })}
      {Array.from({ length: 6 }, (_, i) => { const a = Math.PI * (0.08 + i * 0.168); return <path key={i} d={`M220 390 L${220 + Math.cos(a) * 240} ${390 - Math.sin(a) * 300} L${220 + Math.cos(a + 0.16) * 240} ${390 - Math.sin(a + 0.16) * 300} Z`} fill={PANE[i % 6]} opacity={0.75} />; })}
      <rect x={-20} y={60} width={480} height={1180} fill="#fff6d8" opacity={0.16 + 0.03 * Math.sin(t * 0.8)} />
    </g>
    {Array.from({ length: 5 }, (_, i) => <Ink key={i} p={[[-18 + i * 118, 380], [-18 + i * 118, 1230]]} w={9} s={8021 + i} c="#5a331e" taper={0.02} />)}
    {Array.from({ length: 8 }, (_, i) => <Ink key={i} p={[[-30, 414 + i * 112], [470, 414 + i * 112]]} w={8} s={8031 + i} c="#5a331e" taper={0.02} />)}
    <Ink p={[[-30, 390], [470, 390]]} w={12} s={8041} c="#4e2b18" />
    {/* two plaster niches on the right with a lamp and a vase */}
    {[[620, 300], [840, 300]].map(([x, y], i) => (
      <g key={i}>
        <Part p={arch(x, y, 170, 420, 10)} c="#c9a878" s={8051 + i * 5} w={4} />
        <Fill p={arch(x + 18, y + 24, 134, 380, 10)} c="#a98a62" s={8053 + i * 5} />
      </g>
    ))}
    <g transform="translate(705 700)"><Part p={[[-40, 0], [-30, -70], [-10, -90], [10, -90], [30, -70], [40, 0]]} c="#2f5fae" s={8061} w={3} /><DashRow a={[-34, -40]} b={[34, -40]} n={4} s={8062} c={K.gold} /></g>
    <g transform="translate(925 700)"><Part p={[[-30, 0], [30, 0], [24, -40], [-24, -40]]} c={K.goldD} s={8063} w={3} /><ellipse cx={0} cy={-60} rx={10} ry={20} fill="#ffc870" /><circle cx={0} cy={-60} r={50} fill="#ffc870" opacity={0.18} /></g>
    {/* plaster frieze and tiled dado */}
    <Part p={R(-300, 220, 1680, 40)} c="#d9b88a" s={8071} w={3} />
    <DashRow a={[-280, 240]} b={[1360, 240]} n={30} s={8072} c="#a8741c" />
    <Part p={R(-300, 1250, 1680, 250)} c="#2f6f8a" s={8081} w={4} />
    {Array.from({ length: 16 }, (_, i) => <Medallion key={i} x={-260 + i * 110} y={1375} r={30} s={8083 + i * 3} c="#e8d8b0" c2="#1f4a5e" />)}
    {/* the carpet */}
    <rect x={-400} y={FLOOR_Y} width={1880} height={900} fill="#6e1c14" />
    <Part p={[[-200, 1530], [1280, 1530], [1340, 2240], [-260, 2240]]} c="#8f2a1c" s={8091} w={4} />
    <Part p={[[-130, 1580], [1210, 1580], [1260, 2240], [-180, 2240]]} c="#a8341f" s={8093} w={3} />
    <DashRow a={[-160, 1556]} b={[1240, 1556]} n={26} s={8095} c={K.gold} />
    {Array.from({ length: 6 }, (_, i) => <Medallion key={i} x={-60 + i * 240} y={1720 + (i % 2) * 120} r={44} s={8101 + i * 3} c="#e9b23c" c2="#4a1008" />)}
    {/* coloured light from the orosi on the carpet */}
    {[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 150} ${FLOOR_Y + 20} l140 0 l120 300 l-150 0 z`} fill={PANE[i * 2]} opacity={0.16} style={{ mixBlendMode: "screen" }} />)}
    {dim > 0 && <rect x={-400} y={-400} width={1880} height={2800} fill="#140a06" opacity={dim} />}
  </g>
);

/* ---------- THE CELLAR: a brick vault, steps up to a crack of daylight ---------- */
export const Cellar: React.FC<{ t: number; blur?: number; door?: number }> = ({ t, blur: b = 0, door = 1 }) => (
  <g filter={blur(b)}>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#1e1410" />
    <Part p={arch(-120, 120, 1320, 1500, 14)} c="#3a2820" s={8201} w={5} />
    {Array.from({ length: 22 }, (_, r) => <DashRow key={r} a={[-100, 360 + r * 56]} b={[1180, 360 + r * 56]} n={14} s={8211 + r} c="#251a14" w={3} />)}
    {/* the stairs on the right, light from the door above */}
    {Array.from({ length: 7 }, (_, i) => <Part key={i} p={R(820 + i * 40, 1500 - i * 110, 460, 40)} c="#4a3426" s={8241 + i} w={3.5} />)}
    <path d={`M1000 600 L1300 520 L1300 1560 L760 1560 Z`} fill="#ffd9a0" opacity={0.13 * door + 0.02 * Math.sin(t * 1.3)} />
    <Part p={R(1060, 420, 220, 160)} c="#ffe8b8" s={8251} w={3} />
    {/* jars and a rolled carpet */}
    {[[60, 1560, 1], [190, 1580, 0.8]].map(([x, y, k], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
        <Part p={[[-60, 0], [-80, -120], [-60, -230], [-30, -260], [30, -260], [60, -230], [80, -120], [60, 0]]} c="#8a4a2c" s={8261 + i * 3} w={4} />
        <Ink p={[[-70, -150], [70, -150]]} w={2.4} s={8262 + i * 3} c={K.fine} />
      </g>
    ))}
    <rect x={-400} y={1560} width={1880} height={900} fill="#160e0b" />
    <Dots x={-300} y={1580} w={1680} h={500} n={80} s={8271} r={2.4} c="#2e201a" />
  </g>
);

/* ---------- THE SICKROOM: a low room, an oil lamp in a niche, a mattress on the floor ---------- */
export const Sickroom: React.FC<{ t: number; blur?: number; flame?: number }> = ({ t, blur: b = 0, flame = 1 }) => (
  <g filter={blur(b)}>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#5a3a28" />
    <Dots x={-300} y={-300} w={1680} h={1800} n={140} s={8301} r={2.2} c="#4a2e20" />
    <Part p={arch(380, 420, 260, 460, 10)} c="#3e2618" s={8311} w={4} />
    {flame > 0 && (
      <g transform="translate(510 860)">
        <circle cx={0} cy={-80} r={260} fill="#ffb860" opacity={0.12 * flame} />
        <Part p={[[-60, 0], [60, 0], [40, -30], [-40, -30]]} c={K.goldD} s={8321} w={3} />
        <ellipse cx={30} cy={-56 + Math.sin(t * 7) * 2} rx={10 * flame} ry={24 * flame} fill="#ffc870" />
      </g>
    )}
    {flame <= 0 && <Ink p={[[540, 800], [520, 700], [560, 600], [530, 480]]} w={8} s={8323} c="#8a7a70" op={0.5} wob={3} />}
    <rect x={-400} y={1440} width={1880} height={1000} fill="#3a2418" />
    <Dots x={-300} y={1460} w={1680} h={600} n={70} s={8331} r={2.4} c="#2a180e" />
  </g>
);
/* a floor mattress with a quilt; children (the child's head) are drawn between pillow and quilt */
export const Bed: React.FC<{ s?: number; quilt?: string; children?: React.ReactNode; shroud?: boolean }> = ({ s = 8400, quilt = "#a8341f", children, shroud }) => (
  <g>
    <Part p={[[-380, 40], [380, 40], [400, 110], [-400, 110]]} c="#e6d6b8" s={s} w={4} />
    <Part p={[[-360, -60], [-180, -70], [-170, 40], [-360, 44]]} c="#efe3c8" s={s + 2} w={3.5} />
    {children}
    {shroud
      ? <Part p={[[-330, 40], [-300, -40], [-200, -70], [200, -60], [340, -20], [370, 50]]} c="#f2ece0" s={s + 4} w={4} />
      : <Part p={[[-170, 50], [-150, -50], [0, -70], [200, -60], [340, -30], [370, 60]]} c={quilt} s={s + 4} w={4} />}
    {!shroud && Array.from({ length: 6 }, (_, i) => <Medallion key={i} x={-90 + i * 72} y={-10 + (i % 2) * 20} r={18} s={s + 10 + i * 3} c={K.gold} c2="#5a1008" />)}
  </g>
);

/* ---------- THE BATH AT FIN: turquoise tiles, an arch, a stone pool, steam ---------- */
export const Hammam: React.FC<{ t: number; blur?: number }> = ({ t, blur: b = 0 }) => (
  <g filter={blur(b)}>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#1f5f68" />
    {Array.from({ length: 30 }, (_, r) => <Ink key={r} p={[[-300, -300 + r * 70], [1380, -300 + r * 70]]} w={2.6} s={8501 + r} c="#154248" />)}
    {Array.from({ length: 26 }, (_, c) => <Ink key={c} p={[[-300 + c * 70, -300], [-300 + c * 70, 1500]]} w={2.6} s={8541 + c} c="#154248" />)}
    {Array.from({ length: 40 }, (_, i) => <Medallion key={i} x={-265 + (i % 8) * 210} y={-265 + Math.floor(i / 8) * 280} r={16} s={8581 + i} c="#e8e0c8" c2="#154248" />)}
    <Part p={arch(200, 140, 680, 1200, 12)} c="#2a7a84" s={8701} w={5} />
    <Fill p={arch(240, 190, 600, 1140, 12)} c="#163e44" s={8703} />
    {/* the stone pool (khazineh) */}
    <rect x={-400} y={1330} width={1880} height={1000} fill="#8f8a80" />
    <Part p={[[-120, 1330], [1200, 1330], [1260, 1460], [-180, 1460]]} c="#b8b2a6" s={8711} w={5} />
    <Part p={[[-180, 1460], [1260, 1460], [1300, 2240], [-220, 2240]]} c="#6f6a62" s={8713} w={4} />
    {Array.from({ length: 9 }, (_, i) => <Ink key={i} p={[[-160 + i * 170, 1470], [-170 + i * 176, 2230]]} w={2.4} s={8721 + i} c="#4e4a44" />)}
    {/* steam */}
    {Array.from({ length: 6 }, (_, i) => {
      const ph = ((t * 0.08 + i / 6) % 1);
      return <ellipse key={i} cx={100 + i * 170 + Math.sin(t * 0.4 + i) * 40} cy={1300 - ph * 900} rx={180} ry={90} fill="#e8f2f2" opacity={0.12 * Math.sin(Math.PI * ph)} />;
    })}
  </g>
);
/* water in the pool, seen close: the red spreading from the hand */
export const PoolWater: React.FC<{ t: number; red: number }> = ({ t, red }) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#2a5a5e" />
    {Array.from({ length: 10 }, (_, i) => <Ink key={i} p={Array.from({ length: 8 }, (_, k) => [-300 + k * 240, 200 + i * 190 + Math.sin(t * 0.9 + k + i) * 14] as Pt)} w={3} s={8801 + i} c="#4a8a8c" op={0.6} />)}
    {red > 0 && (
      <g>
        {Array.from({ length: 7 }, (_, i) => {
          const r = 60 + red * (260 + i * 50), a = i * 0.9;
          return <ellipse key={i} cx={560 + Math.cos(a) * red * 90} cy={640 + Math.sin(a) * red * 70 + i * red * 30} rx={r} ry={r * 0.55} fill="#8a0a10" opacity={0.18 + 0.05 * (6 - i) * red} />;
        })}
        {Array.from({ length: 5 }, (_, i) => <Ink key={i} p={[[560, 600], [560 + Math.cos(i * 1.3) * 160 * red, 640 + Math.sin(i * 1.3) * 120 * red + 60 * red], [560 + Math.cos(i * 1.3 + 0.3) * 320 * red, 700 + Math.sin(i * 1.3) * 200 * red + 140 * red]]} w={10 * red + 2} s={8821 + i} c="#a8101a" taper={0.2} op={0.7} />)}
      </g>
    )}
  </g>
);
export { Ticks };
