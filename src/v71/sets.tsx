import React from "react";
import { K, Ink, Fill as Fill0, Part as Part0, Ticks, Dots, DashRow, Medallion, rnd } from "./ink70";
import type { Pt } from "./ink70";

// long straight edges get extra points so the Catmull–Rom fill keeps walls, posts and shelves straight
// (a bare 4-point rectangle would round into a pillow)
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

// v71 sets: one Qajar-era bazaar street by day. Pale blue sky, warm sunlit plaster, blue-violet shadows split by
// hard diagonal edges. Built in sky / back / middle / foreground layers so the camera can parallax them.
// Local frame 1080 × 1920 with ~300 px of spare set on every side (the camera is clamped inside it).

export const SW = 1080, SH = 1920;
const SUN = "#f2d6b2", SUN_D = "#e2bd94", FAR = "#efcfb0", FAR_SH = "#a99bc9", SHADE = "#5d52a0", GROUND = "#e3bf96";
const WOOD = "#7a4a2e", WOOD_D = "#5a331e";

export const SetDefs: React.FC = () => (
  <defs>
    {[2, 4, 7, 10].map((b) => <filter key={b} id={`dof${b}`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={b} /></filter>)}
  </defs>
);
/* a hard-edged flat shadow tone laid over the set */
export const Shadow: React.FC<{ p: Pt[]; s: number; op?: number }> = ({ p, s, op = 0.46 }) => <path d={`M${p.map((q) => q.join(",")).join("L")}Z`} fill={SHADE} opacity={op} style={{ mixBlendMode: "multiply" }} data-s={s} />;

const Masonry: React.FC<{ x: number; y: number; w: number; h: number; s: number; c?: string; row?: number }> = ({ x, y, w, h, s, c = "#b98a64", row = 46 }) => (
  <>
    {Array.from({ length: Math.floor(h / row) }, (_, r) => <DashRow key={r} a={[x, y + r * row + row / 2]} b={[x + w, y + r * row + row / 2 + (rnd(s + r) - 0.5) * 6]} n={Math.max(2, Math.floor(w / 64))} s={s + r * 13} c={c} w={2.6} />)}
    {Array.from({ length: Math.floor((w * h) / 26000) }, (_, i) => { const px = x + rnd(s + i) * w, py = y + rnd(s + i + 7) * h; return <Ink key={`c${i}`} p={[[px, py], [px + 8, py + 20], [px + 2, py + 36], [px + 14, py + 50]]} w={2} s={s + 200 + i} c={K.fine} taper={0.4} />; })}
  </>
);
const Cobbles: React.FC<{ y: number; h: number; s: number }> = ({ y, h, s }) => (
  <>
    <rect x={-300} y={y} width={SW + 600} height={h} fill={GROUND} />
    {Array.from({ length: 70 }, (_, i) => {
      const r = Math.floor(i / 10), px = -280 + (i % 10) * 175 + (r % 2) * 80 + (rnd(s + i) - 0.5) * 40, py = y + 30 + r * (h / 7) * (0.6 + r * 0.06);
      const rw = 50 + r * 10, rh = 14 + r * 5;
      return <Ink key={i} p={Array.from({ length: 8 }, (_, k) => [px + Math.cos((k / 8) * Math.PI * 2) * rw, py + Math.sin((k / 8) * Math.PI * 2) * rh] as Pt)} w={2.2 + r * 0.25} s={s + 10 + i} closed c="#9a6e4a" wob={1.5} />;
    })}
    <Dots x={-300} y={y} w={SW + 600} h={h} n={120} s={s + 99} r={2} c="#a77b56" />
  </>
);
const Cloud: React.FC<{ x: number; y: number; k: number; s: number }> = ({ x, y, k, s }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={0.9}>
    <Fill p={[[-160, 30], [-140, -10], [-90, -30], [-50, -60], [10, -64], [60, -40], [120, -36], [170, 0], [160, 30]]} c={K.cream} s={s} jit={2} />
    <Ink p={[[-150, 30], [0, 34], [160, 30]]} w={2.4} s={s + 1} c="#9aa8d8" />
  </g>
);
export const Pigeon: React.FC<{ x: number; y: number; t: number; s: number; fly?: boolean; k?: number; d?: 1 | -1 }> = ({ x, y, t, s, fly, k = 1, d = 1 }) => {
  const flap = fly ? Math.sin(t * 22 + s) : 0, peck = fly ? 0 : Math.max(0, Math.sin(t * 3 + s)) ** 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * d} ${k})`}>
      {fly && <Part p={[[-6, -4], [-30, -30 - 30 * flap], [-50, -20 - 40 * flap], [-10, 2]]} c="#8f88a8" s={s} w={2.6} />}
      <Part p={[[-34, 0], [-18, -18], [14, -20], [30, -10], [26, 6], [-6, 12]]} c="#a9a3bd" s={s + 1} w={2.8} />
      <g transform={`rotate(${peck * 40} 24 -12)`}>
        <Part p={[[18, -14], [22, -34], [38, -36], [42, -22], [32, -10]]} c="#8f88a8" s={s + 2} w={2.6} />
        <Fill p={[[42, -28], [52, -24], [42, -22]]} c={K.goldD} s={s + 3} />
        <circle cx={34} cy={-28} r={2.6} fill={K.ink} />
      </g>
      <Fill p={[[-34, 0], [-52, -6], [-48, 6]]} c="#6e6890" s={s + 4} />
      {fly ? <Part p={[[4, -6], [-20, -40 + 30 * flap], [-34, -46 + 50 * flap], [-4, -2]]} c="#a9a3bd" s={s + 5} w={2.6} /> : <Ink p={[[-16, -8], [4, -12], [16, -4]]} w={2.2} s={s + 6} c={K.fine} />}
      {!fly && <><Ink p={[[-4, 10], [-6, 22]]} w={2.2} s={s + 7} c={K.red} /><Ink p={[[8, 10], [8, 22]]} w={2.2} s={s + 8} c={K.red} /></>}
    </g>
  );
};
const Lantern: React.FC<{ x: number; y: number; t: number; s: number }> = ({ x, y, t, s }) => (
  <g transform={`rotate(${Math.sin(t * 1.3 + s) * 3} ${x} ${y - 200})`}>
    <Ink p={[[x, y - 200], [x, y - 40]]} w={3} s={s} c={K.ink} taper={0.02} />
    <circle cx={x} cy={y + 10} r={46} fill="#ffd98a" opacity={0.22} />
    <Part p={[[x - 26, y - 40], [x + 26, y - 40], [x + 34, y + 20], [x, y + 50], [x - 34, y + 20]]} c={K.gold} s={s + 1} w={3.6} />
    <Fill p={[[x - 12, y - 24], [x + 12, y - 24], [x + 16, y + 14], [x - 16, y + 14]]} c="#fff1c0" s={s + 2} />
    <path d={`M${x + 14} ${y - 30} l3 -12 l3 12 l12 3 l-12 3 l-3 12 l-3 -12 l-12 -3 z`} fill="#fff" />
  </g>
);

/* ---------- STREET A: the bazaar gate. The beggar sits on his mat by the right pier, in the sun. ---------- */
export const BeggarX = 860, GROUND_Y = 1560;
export const StreetA: React.FC<{ t: number; px?: number; blur?: number; crowd?: boolean }> = ({ t, px = 0, blur = 0, crowd = true }) => {
  // px = how far the camera has moved from centre; deep layers follow it (move less on screen), the jar moves more
  const L = (k: number) => `translate(${px * (1 - k)} 0)`;
  return (
    <g filter={blur ? `url(#dof${blur})` : undefined}>
      {/* sky */}
      <rect x={-400} y={-400} width={SW + 800} height={SH + 800} fill={K.sky} />
      <g transform={L(0.1)}>
        <Cloud x={((t * 14) % 1800) - 300} y={210} k={1} s={6001} />
        <Cloud x={((t * 9 + 900) % 1800) - 300} y={420} k={0.7} s={6005} />
      </g>
      {/* back: dome, wind tower and minaret */}
      <g transform={L(0.25)}>
        <Fill p={[[-60, 830], [-48, 700], [10, 600], [90, 540], [150, 516], [210, 540], [290, 600], [348, 700], [360, 830]]} c="#7f93cf" s={6011} />
        <Fill p={[[-60, 830], [-48, 700], [10, 600], [90, 540], [150, 516], [100, 600], [80, 830]]} c="#6676b4" s={6013} />
        <Ink p={[[-60, 830], [-48, 700], [10, 600], [90, 540], [150, 516], [210, 540], [290, 600], [348, 700], [360, 830]]} w={4} s={6012} />
        {[0, 1, 2].map((i) => <Ink key={i} p={[[-30 + i * 10, 760 - i * 70], [150, 740 - i * 90], [330 - i * 10, 760 - i * 70]]} w={2} s={6014 + i} c="#4e5a98" />)}
        <Ink p={[[150, 516], [150, 450]]} w={6} s={6017} c={K.goldD} /><circle cx={150} cy={440} r={12} fill={K.gold} />
        <Part p={[[-60, 830], [360, 830], [360, 1010], [-60, 1010]]} c={FAR} s={6019} w={4} />
        <Fill p={[[-60, 830], [80, 830], [80, 1010], [-60, 1010]]} c={FAR_SH} s={6021} />
        <Part p={[[560, 600], [700, 600], [700, 1010], [560, 1010]]} c={FAR} s={6023} w={4} />
        <Fill p={[[560, 600], [604, 600], [604, 1010], [560, 1010]]} c={FAR_SH} s={6025} />
        {[0, 1, 2].map((i) => <Fill key={i} p={[[618 + i * 26, 630], [636 + i * 26, 630], [636 + i * 26, 720], [618 + i * 26, 720]]} c="#3e3a6a" s={6027 + i} />)}
        <Part p={[[880, 360], [950, 360], [958, 1010], [872, 1010]]} c={FAR} s={6031} w={4} />
        <Fill p={[[880, 360], [905, 360], [900, 1010], [872, 1010]]} c={FAR_SH} s={6033} />
        <Part p={[[856, 420], [974, 420], [966, 452], [864, 452]]} c={K.cobalt} s={6035} w={3.5} />
        <Part p={[[890, 360], [915, 290], [940, 360]]} c="#7f93cf" s={6037} w={3.5} />
        <DashRow a={[880, 560]} b={[952, 560]} n={4} s={6039} c="#b98a64" /><DashRow a={[878, 700]} b={[954, 700]} n={4} s={6040} c="#b98a64" />
      </g>
      {/* birds over the roofs */}
      <g transform={L(0.3)}>
        {[0, 1, 2].map((i) => <Pigeon key={i} x={((t * 120 + i * 260) % 1700) - 300} y={300 + i * 60 + Math.sin(t * 2 + i) * 20} t={t} s={6051 + i * 11} fly k={0.5} />)}
      </g>
      {/* middle: the iwan of the bazaar and the right pier */}
      <g transform={L(0.6)}>
        <Part p={[[-300, 880], [SW + 300, 880], [SW + 300, GROUND_Y], [-300, GROUND_Y]]} c={SUN} s={6101} w={5} />
        <Masonry x={-300} y={890} w={SW + 600} h={660} s={6103} />
        {/* pishtaq frame with a tiled border */}
        <Part p={[[40, 640], [720, 640], [720, GROUND_Y], [40, GROUND_Y]]} c={SUN} s={6111} w={6} />
        <Part p={[[40, 640], [720, 640], [720, 700], [40, 700]]} c={K.cobalt} s={6113} w={4} />
        {Array.from({ length: 8 }, (_, i) => <Medallion key={i} x={80 + i * 86} y={670} r={18} s={6115 + i * 5} c={K.gold} />)}
        <Part p={[[40, 700], [100, 700], [100, GROUND_Y], [40, GROUND_Y]]} c={K.cobalt} s={6161} w={4} />
        <Part p={[[660, 700], [720, 700], [720, GROUND_Y], [660, GROUND_Y]]} c={K.cobalt} s={6163} w={4} />
        {Array.from({ length: 9 }, (_, i) => <g key={i}><Medallion x={70} y={760 + i * 92} r={16} s={6165 + i * 3} c={K.gold} /><Medallion x={690} y={760 + i * 92} r={16} s={6195 + i * 3} c={K.gold} /></g>)}
        {/* the arch opening into the dark, cool bazaar */}
        {(() => {
          const A: Pt[] = [[150, GROUND_Y], [150, 1010], [180, 900], [250, 810], [330, 760], [380, 744], [430, 760], [510, 810], [580, 900], [610, 1010], [610, GROUND_Y]];
          return (
            <g>
              <Fill p={A} c="#2e2c66" s={6221} />
              <Fill p={[[150, GROUND_Y], [150, 1010], [180, 900], [250, 810], [330, 760], [380, 744], [330, 900], [300, GROUND_Y]]} c="#232052" s={6223} />
              {/* the arcade inside: receding arches and lamps */}
              {[0, 1, 2].map((i) => <Ink key={i} p={[[230 + i * 40, 1300 - i * 40], [230 + i * 40, 1010 + i * 30], [380, 900 + i * 50], [530 - i * 40, 1010 + i * 30], [530 - i * 40, 1300 - i * 40]]} w={4 - i} s={6225 + i} c="#4a4890" />)}
              {[[300, 1000], [460, 1040], [380, 1110]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={26} fill="#ffd98a" opacity={0.25 + 0.05 * Math.sin(t * 3 + i)} /><circle cx={x} cy={y} r={7} fill="#ffe6a8" /></g>)}
              {crowd && [0, 1, 2, 3].map((i) => {
                const u = ((t * (18 + i * 6) + i * 97) % 340), x = 190 + (i % 2 ? 340 - u : u), y = 1420 - (i % 2) * 40;
                return <g key={`p${i}`} opacity={0.55}><Fill p={[[x - 24, y + 100], [x - 20, y + 10], [x, y - 6], [x + 20, y + 10], [x + 24, y + 100]]} c="#17163a" s={6231 + i} /><circle cx={x} cy={y - 22} r={17} fill="#17163a" /></g>;
              })}
              <Ink p={A} w={6} s={6222} />
            </g>
          );
        })()}
        <Lantern x={380} y={900} t={t} s={6241} />
        {/* the right pier with a blind niche behind the beggar */}
        <Part p={[[770, 980], [800, 920], [860, 880], [930, 864], [1000, 880], [1060, 920], [1090, 980], [1090, 1420], [770, 1420]]} c={SUN_D} s={6251} w={5} />
        <Fill p={[[770, 980], [800, 920], [860, 880], [930, 864], [900, 940], [880, 1420], [770, 1420]]} c="#c99e76" s={6253} />
        <Part p={[[750, 1420], [1110, 1420], [1110, 1450], [750, 1450]]} c="#d8b58e" s={6255} w={4} />
        {/* a crack and a broken corner */}
        <Ink p={[[1120, 1000], [1100, 1060], [1116, 1120], [1096, 1180]]} w={2.6} s={6257} c={K.fine} />
        <Ink p={[[1100, 1060], [1076, 1076]]} w={2} s={6258} c={K.fine} />
        {/* the cornice shadow along the top of the wall */}
        <Shadow p={[[-300, 880], [SW + 300, 880], [SW + 300, 940], [-300, 960]]} s={6261} />
        <Shadow p={[[720, 640], [790, 640], [790, GROUND_Y], [720, GROUND_Y]]} s={6263} op={0.3} />
      </g>
      {/* foreground: ground, a hard diagonal shadow from the left, a big clay jar */}
      <g transform={L(1)}>
        <Cobbles y={GROUND_Y} h={700} s={6301} />
        <Ink p={[[-300, GROUND_Y + 4], [SW + 300, GROUND_Y + 2]]} w={5} s={6303} />
        <Shadow p={[[-300, 1260], [40, 1260], [700, 2300], [-300, 2300]]} s={6305} />
      </g>
      <g transform={L(1.35)}>
        <Part p={[[-180, 1480], [-60, 1460], [30, 1500], [80, 1600], [96, 1760], [60, 1900], [-40, 1960], [-180, 1960]]} c="#c46a44" s={6311} w={6} />
        <Fill p={[[-180, 1480], [-60, 1460], [-40, 1600], [-60, 1900], [-180, 1960]]} c="#9a4e34" s={6313} />
        <Part p={[[-120, 1440], [-40, 1430], [0, 1470], [-100, 1480]]} c="#9a4e34" s={6315} w={4} />
        <DashRow a={[-170, 1640]} b={[86, 1650]} n={6} s={6317} c="#5a2a1a" />
        <path d="M40 1580 l4 -16 l4 16 l16 4 l-16 4 l-4 16 l-4 -16 l-16 -4 z" fill="#fff" opacity={0.8} />
      </g>
    </g>
  );
};

/* ---------- STREET B: across the street, the cloth seller's stall. The rich man waits in its shade. ---------- */
export const StreetB: React.FC<{ t: number; px?: number; blur?: number }> = ({ t, px = 0, blur = 0 }) => {
  const L = (k: number) => `translate(${px * (1 - k)} 0)`;
  const wave = (k: number) => Math.sin(t * 4 + k) * 8;
  return (
    <g filter={blur ? `url(#dof${blur})` : undefined}>
      <rect x={-400} y={-400} width={SW + 800} height={SH + 800} fill={K.sky} />
      <g transform={L(0.1)}><Cloud x={((t * 12 + 400) % 1800) - 300} y={260} k={0.9} s={6401} /></g>
      <g transform={L(0.25)}>
        {[[180, 0.8], [760, 1]].map(([x, k], i) => (
          <g key={i} transform={`translate(${x} 780) scale(${k})`}>
            <Fill p={[[-200, 0], [-180, -130], [-100, -230], [0, -270], [100, -230], [180, -130], [200, 0]]} c="#7f93cf" s={6411 + i * 5} />
            <Fill p={[[-200, 0], [-180, -130], [-100, -230], [0, -270], [-50, -120], [-60, 0]]} c="#6676b4" s={6412 + i * 5} />
            <Ink p={[[-200, 0], [-180, -130], [-100, -230], [0, -270], [100, -230], [180, -130], [200, 0]]} w={4} s={6413 + i * 5} />
            <Part p={[[-210, 0], [210, 0], [210, 240], [-210, 240]]} c={FAR} s={6414 + i * 5} w={4} />
            <Fill p={[[-210, 0], [-80, 0], [-80, 240], [-210, 240]]} c={FAR_SH} s={6415 + i * 5} />
          </g>
        ))}
        {/* a cypress */}
        <Part p={[[470, 1020], [440, 860], [452, 660], [480, 520], [500, 470], [520, 520], [548, 660], [560, 860], [530, 1020]]} c="#3f5e58" s={6431} w={4} />
        <Ticks x={450} y={520} w={100} h={480} n={30} s={6433} len={16} ang={-1.2} c="#263c38" />
      </g>
      <g transform={L(0.6)}>
        {/* the back wall of the stall, in shade */}
        <Part p={[[-300, 760], [SW + 300, 760], [SW + 300, GROUND_Y], [-300, GROUND_Y]]} c="#8b7fbe" s={6501} w={5} />
        <Masonry x={-300} y={780} w={SW + 600} h={760} s={6503} c="#5e5296" />
        {/* the hanging carpet */}
        <Part p={[[-40, 860], [300, 860], [300, 1380], [-40, 1380]]} c={K.red} s={6511} w={5} />
        <Part p={[[0, 900], [260, 900], [260, 1340], [0, 1340]]} c={K.redD} s={6513} w={3} />
        <Medallion x={130} y={1120} r={70} s={6515} c={K.gold} />
        {[[40, 940], [220, 940], [40, 1300], [220, 1300]].map(([x, y], i) => <Medallion key={i} x={x} y={y} r={22} s={6517 + i * 5} c={K.cream} />)}
        <DashRow a={[-30, 1390]} b={[290, 1390]} n={14} s={6539} c={K.cream} w={4} />
        {/* shelves of cloth bolts */}
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <Part p={[[380, 960 + r * 150], [1180, 960 + r * 150], [1180, 980 + r * 150], [380, 980 + r * 150]]} c={WOOD} s={6541 + r} w={3.5} />
            {Array.from({ length: 7 }, (_, i) => {
              const c = [K.cobalt, K.red, K.cream, K.gold, K.lilac, K.cobaltD, "#3f5e58"][(i + r * 3) % 7];
              return <g key={i}><Part p={[[400 + i * 108, 960 + r * 150], [400 + i * 108, 860 + r * 150], [496 + i * 108, 860 + r * 150], [496 + i * 108, 960 + r * 150]]} c={c} s={6551 + r * 20 + i} w={3.5} /><Ink p={[[410 + i * 108, 890 + r * 150], [486 + i * 108, 890 + r * 150]]} w={2} s={6600 + r * 20 + i} c={K.fine} /></g>;
            })}
          </g>
        ))}
        {/* the counter */}
        <Part p={[[340, 1360], [1200, 1360], [1200, GROUND_Y], [340, GROUND_Y]]} c={WOOD} s={6661} w={5} />
        {Array.from({ length: 4 }, (_, i) => <Ink key={i} p={[[340, 1410 + i * 40], [1200, 1410 + i * 40]]} w={2.4} s={6663 + i} c={WOOD_D} />)}
        <Ticks x={350} y={1370} w={840} h={180} n={40} s={6671} len={16} ang={0.05} c={WOOD_D} />
        {/* a brass tray with a glint */}
        <ellipse cx={980} cy={1350} rx={110} ry={22} fill={K.goldD} />
        <ellipse cx={980} cy={1344} rx={98} ry={16} fill={K.gold} />
        <path d="M1020 1336 l4 -16 l4 16 l16 4 l-16 4 l-4 16 l-4 -16 l-16 -4 z" fill="#fff" />
      </g>
      {/* the awning: planks with grain, a fringe that flaps, and its hard shadow */}
      <g transform={L(0.8)}>
        <Part p={[[-300, 600], [SW + 300, 640], [SW + 300, 760], [-300, 730]]} c={WOOD} s={6701} w={5} />
        {Array.from({ length: 12 }, (_, i) => <Ink key={i} p={[[-300 + i * 150, 604 + i * 3.4], [-290 + i * 150, 730 + i * 2.5]]} w={2.6} s={6703 + i} c={WOOD_D} />)}
        <Ticks x={-300} y={620} w={SW + 600} h={110} n={60} s={6721} len={18} ang={0.03} c={WOOD_D} />
        {Array.from({ length: 16 }, (_, i) => {
          const x = -300 + i * 110;
          return <Part key={i} p={[[x, 730 + i * 1.9], [x + 110, 732 + i * 1.9], [x + 104 + wave(i), 800], [x + 55 + wave(i + 1), 830], [x + 6 + wave(i), 800]]} c={i % 2 ? K.red : K.cream} s={6731 + i} w={3.4} />;
        })}
        {[60, 1020].map((x, i) => <g key={i}><Part p={[[x - 30, 620], [x + 30, 620], [x + 30, GROUND_Y + 40], [x - 30, GROUND_Y + 40]]} c={WOOD} s={6761 + i} w={5} /><Ticks x={x - 24} y={680} w={48} h={860} n={24} s={6763 + i} len={20} ang={1.55} c={WOOD_D} /></g>)}
      </g>
      <g transform={L(1)}>
        <Cobbles y={GROUND_Y} h={700} s={6801} />
        <Ink p={[[-300, GROUND_Y + 4], [SW + 300, GROUND_Y + 2]]} w={5} s={6803} />
        {/* the awning throws its shade over the stall front and the man who waits there */}
        <Shadow p={[[-300, 760], [SW + 300, 800], [SW + 300, 1700], [700, 1980], [-300, 1700]]} s={6805} op={0.4} />
        {[[180, 1700, 1], [330, 1760, -1]].map(([x, y, d], i) => <Pigeon key={i} x={x} y={y} t={t} s={6811 + i * 11} d={d as 1 | -1} k={1.1} />)}
      </g>
    </g>
  );
};

/* ---------- FLASHBACK: the rich man's storeroom, a cool room with one warm shaft from the window.
   An open junk chest where the brass coin lay for years, under dust and a cobweb. ---------- */
export const ChestTopY = 1240;
export const Storeroom: React.FC<{ t: number; blur?: number; dust?: number }> = ({ t, blur = 0, dust = 1 }) => (
  <g filter={blur ? `url(#dof${blur})` : undefined}>
    <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill="#4a4688" />
    <Masonry x={-300} y={-200} w={SW + 600} h={1500} s={7001} c="#34306a" row={56} />
    {/* the window high on the right, and its warm shaft falling across the room */}
    <Part p={[[760, 260], [980, 260], [980, 560], [760, 560]]} c="#ffe6b0" s={7011} w={6} />
    {[0, 1].map((i) => <Ink key={i} p={[[760 + (i + 1) * 73, 260], [760 + (i + 1) * 73, 560]]} w={6} s={7013 + i} c={K.ink} />)}
    <Ink p={[[760, 410], [980, 410]]} w={6} s={7015} c={K.ink} />
    <Fill p={[[760, 260], [980, 560], [560, 2000], [-100, 2000]]} c={K.salmon} s={7017} op={0.34} />
    {/* floor planks */}
    <Part p={[[-300, 1300], [SW + 300, 1300], [SW + 300, SH + 300], [-300, SH + 300]]} c="#6a4a3a" s={7021} w={5} />
    {Array.from({ length: 9 }, (_, i) => <Ink key={i} p={[[-300 + i * 230, 1300], [-500 + i * 300, SH + 300]]} w={3} s={7023 + i} c="#3e2a20" />)}
    <Ticks x={-300} y={1320} w={SW + 600} h={700} n={70} s={7041} len={20} ang={1.3} c="#4a3226" />
    <Fill p={[[180, 1300], [700, 1300], [330, 2300], [-300, 2300]]} c={K.salmon} s={7043} op={0.3} />
    {/* the cobweb in the corner */}
    {[0, 1, 2, 3, 4].map((i) => <Ink key={i} p={[[-40, -40], [60 + i * 60, 260 - i * 50]]} w={1.6} s={7051 + i} c={K.cream} op={0.6} />)}
    {[1, 2, 3].map((r) => <Ink key={`r${r}`} p={Array.from({ length: 5 }, (_, i) => [-40 + (60 + i * 60) * r * 0.3, -40 + (300 - i * 50) * r * 0.3] as Pt)} w={1.4} s={7061 + r} c={K.cream} op={0.55} />)}
    {/* dust drifting in the shaft */}
    {Array.from({ length: 40 }, (_, i) => { const u = (t * 0.04 + rnd(7100 + i)) % 1; return <circle key={i} cx={300 + rnd(7200 + i) * 600 + Math.sin(t + i) * 20} cy={300 + u * 1500} r={2 + rnd(7300 + i) * 3} fill="#fff4d8" opacity={0.5 * dust} />; })}
  </g>
);
/* the open chest of junk (local: front-bottom centre at 0,0) */
export const JunkChest: React.FC<{ coin?: React.ReactNode; dust?: number }> = ({ coin, dust = 1 }) => (
  <g>
    <Part p={[[-330, -560], [330, -560], [380, -760], [-380, -760]]} c={WOOD_D} s={7401} w={5} />
    <Part p={[[-360, 0], [-360, -420], [360, -420], [360, 0]]} c={WOOD} s={7403} w={6} />
    <Ticks x={-350} y={-400} w={700} h={380} n={36} s={7405} len={22} ang={0.04} c={WOOD_D} />
    {[-230, 0, 230].map((x, i) => <Part key={i} p={[[x - 20, 0], [x - 20, -420], [x + 20, -420], [x + 20, 0]]} c={K.goldD} s={7407 + i} w={3.5} />)}
    <Part p={[[-40, -330], [40, -330], [40, -250], [-40, -250]]} c={K.goldD} s={7411} w={3.5} />
    <circle cx={0} cy={-290} r={10} fill={K.ink} />
    {/* the junk heaped inside: a cracked teapot, a key, rags, a bent spoon */}
    <Part p={[[-340, -420], [-300, -520], [-160, -560], [60, -540], [220, -570], [340, -500], [350, -420]]} c="#7c6a8a" s={7421} w={4.5} />
    <Part p={[[-260, -470], [-250, -560], [-180, -600], [-110, -580], [-90, -480]]} c={K.lilac} s={7423} w={4} />
    <Ink p={[[-90, -540], [-40, -580], [-30, -560]]} w={8} s={7425} c={K.lilac} />
    <Ink p={[[-200, -590], [-170, -520], [-190, -490]]} w={2.4} s={7427} c={K.fine} />
    <Ink p={[[80, -520], [200, -560]]} w={10} s={7429} c={K.goldD} />
    <circle cx={214} cy={-566} r={18} fill="none" stroke={K.goldD} strokeWidth={0} />
    <Part p={[[196, -584], [232, -584], [232, -548], [196, -548]]} c={K.goldD} s={7431} w={3} />
    <Part p={[[0, -470], [140, -480], [170, -440], [20, -430]]} c={K.red} s={7433} w={3.5} />
    {coin && <g transform="translate(60 -520)">{coin}</g>}
    {/* a grey blanket of dust over everything */}
    <Dots x={-340} y={-600} w={680} h={200} n={90} s={7441} r={3} c="#d8d0e0" />
    <Fill p={[[-340, -470], [-200, -500], [0, -480], [200, -510], [340, -470], [340, -440], [-340, -440]]} c="#c9c0d6" s={7443} op={0.45 * dust} />
  </g>
);

/* ---------- the close insert: the straw mat under the bowl ---------- */
export const MatClose: React.FC<{ t: number; blur?: number }> = ({ blur = 0 }) => (
  <g filter={blur ? `url(#dof${blur})` : undefined}>
    <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill="#d8b878" />
    {Array.from({ length: 30 }, (_, r) => <DashRow key={r} a={[-300, -260 + r * 90]} b={[SW + 300, -250 + r * 90]} n={18} s={6901 + r} c="#8a6a3a" w={6} />)}
    {Array.from({ length: 30 }, (_, r) => <DashRow key={`b${r}`} a={[-260, -215 + r * 90]} b={[SW + 340, -205 + r * 90]} n={18} s={6951 + r} c="#b8955a" w={5} />)}
    <Shadow p={[[-300, -300], [500, -300], [-300, 900]]} s={6999} op={0.35} />
  </g>
);
