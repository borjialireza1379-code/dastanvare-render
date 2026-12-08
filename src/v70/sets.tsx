import React from "react";
import { K, Ink, Fill, Part, Ticks, Dots, DashRow, Medallion, rnd } from "./ink";
import type { Pt } from "./ink";
import { SW, SH, lerp, cl } from "./base";

// v70 sets and props for the inked scenes. Two flat light tones with hard diagonal edges; day = pale blue sky + warm sun +
// blue-violet shadow, night = salmon/pink light + cobalt shadow + pale moon with a halo; indoors = one warm shaft across a cool room.

const Moon: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g><circle cx={x} cy={y} r={150} fill={K.cream} opacity={0.14} /><circle cx={x} cy={y} r={64} fill={K.cream} /><circle cx={x + 18} cy={y - 10} r={12} fill={K.creamD} opacity={0.6} /></g>
);
const Masonry: React.FC<{ x: number; y: number; w: number; h: number; s: number; c?: string }> = ({ x, y, w, h, s, c = K.fine }) => (
  <>
    {Array.from({ length: Math.floor(h / 44) }, (_, r) => <DashRow key={r} a={[x, y + r * 44 + 22]} b={[x + w, y + r * 44 + 22 + (rnd(s + r) - 0.5) * 6]} n={Math.max(2, Math.floor(w / 70))} s={s + r * 13} c={c} w={2.6} />)}
    {Array.from({ length: Math.floor((w * h) / 9000) }, (_, i) => { const px = x + rnd(s + i) * w, py = y + rnd(s + i + 7) * h; return <Ink key={`c${i}`} p={[[px, py], [px + 10, py + 22], [px + 4, py + 40]]} w={2} s={s + 200 + i} c={c} taper={0.4} />; })}
  </>
);

/* ---------- throne room (Baghdad / Samarra) ---------- */
export const ThroneRoom: React.FC<{ t: number; dark?: number }> = ({ t, dark = 0 }) => (
  <g>
    <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill="#5a4f96" />
    <Fill p={[[-300, -300], [SW + 300, -300], [SW + 300, 600], [-300, 1400]]} c="#6e63ad" s={3001} />
    {[-140, 240, 620, 1000].map((x, i) => (
      <g key={i}>
        <Part p={[[x, 1500], [x, 500], [x + 30, 400], [x + 130, 340], [x + 230, 400], [x + 260, 500], [x + 260, 1500]]} c="#3e3680" s={3011 + i * 7} w={5} />
        <Masonry x={x + 10} y={520} w={240} h={900} s={3013 + i * 7} c="#2a2460" />
      </g>
    ))}
    {/* the warm shaft from a high window */}
    <Fill p={[[700, -300], [980, -300], [600, 1900], [120, 1900]]} c={K.salmon} s={3031} op={0.32 + 0.03 * Math.sin(t * 2)} />
    <Fill p={[[-300, 1450], [SW + 300, 1450], [SW + 300, SH + 300], [-300, SH + 300]]} c={K.red} s={3041} />
    {Array.from({ length: 10 }, (_, i) => <Medallion key={i} x={-60 + (i % 5) * 300 + (Math.floor(i / 5) % 2) * 150} y={1560 + Math.floor(i / 5) * 200} r={34} s={3051 + i * 3} />)}
    <DashRow a={[-300, 1470]} b={[SW + 300, 1470]} n={30} s={3071} c={K.gold} w={4} />
    {/* curtains */}
    {[[-60, 1], [SW + 60, -1]].map(([x, d], i) => <Part key={i} p={[[x, -300], [x + d * 220, -300], [x + d * 180, 400], [x + d * 230, 1000], [x + d * 160, 1500], [x, 1500]]} c={K.redD} s={3081 + i * 5} w={5} />)}
    {dark > 0.01 && <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill="#120a1e" opacity={dark} />}
  </g>
);
export const Throne: React.FC = () => (
  <g>
    <Part p={[[230, 1500], [220, 600], [290, 380], [500, 280], [710, 380], [780, 600], [770, 1500]]} c={K.gold} s={3101} w={6} />
    <Fill p={[[270, 1500], [262, 620], [320, 430], [500, 340], [680, 430], [738, 620], [730, 1500]]} c={K.goldD} s={3103} />
    {[[500, 420], [340, 640], [660, 640]].map(([x, y], i) => <Medallion key={i} x={x} y={y} r={36} s={3111 + i * 5} c={K.gold} />)}
    <Part p={[[200, 1180], [800, 1180], [830, 1300], [170, 1300]]} c={K.cobalt} s={3121} w={5} />
  </g>
);

/* ---------- the fortress of Badh on its rock (tall set: 1080 × 3000, the camera tilts) ---------- */
export const Fortress: React.FC<{ t: number; night?: number; fall?: number; climb?: number; flags?: "red" | "black"; climbC?: string }> = ({ t, night = 0, fall = 0, climb = 0, flags = "red", climbC = K.red }) => {
  const wave = (k: number) => Math.sin(t * 5 + k) * 16;
  return (
    <g>
      <rect x={-400} y={-400} width={SW + 800} height={3800} fill={night > 0.5 ? K.cobaltN : K.sky} />
      {night > 0.5 && <Moon x={820} y={260} />}
      {night > 0.5 && <Dots x={0} y={0} w={SW} h={900} n={40} s={3201} r={2} c={K.cream} />}
      <Fill p={[[-400, 1500], [-100, 900], [200, 1200], [420, 820], [700, 1100], [1000, 760], [1400, 1200], [1400, 3400], [-400, 3400]]} c={night > 0.5 ? "#2b2f6e" : K.violet} s={3211} />
      <Fill p={[[-400, 2000], [0, 1500], [260, 1800], [560, 1520], [900, 1900], [1400, 1600], [1400, 3400], [-400, 3400]]} c={night > 0.5 ? "#232659" : "#6f78b8"} s={3213} />
      {/* the spire */}
      <Part p={[[120, 3400], [210, 2400], [300, 1700], [360, 1200], [420, 860], [470, 760], [640, 740], [700, 900], [760, 1300], [840, 1900], [960, 2600], [1060, 3400]]} c={night > 0.5 ? "#4b4a6e" : "#9a94a8"} s={3221} w={6} />
      <Fill p={[[120, 3400], [210, 2400], [300, 1700], [360, 1200], [420, 860], [470, 760], [520, 1300], [470, 2200], [520, 3400]]} c={night > 0.5 ? "#34345a" : "#7a7290"} s={3223} />
      {Array.from({ length: 22 }, (_, i) => { const x = 300 + rnd(3230 + i) * 480, y = 900 + rnd(3250 + i) * 2300; return <Ink key={i} p={[[x, y], [x + 18, y + 40], [x + 6, y + 80], [x + 26, y + 120]]} w={2.6} s={3270 + i} c={K.fine} taper={0.3} />; })}
      {/* the narrow zigzag path cut into the rock */}
      {(() => {
        const P: Pt[] = [[880, 3300], [700, 3000], [820, 2700], [620, 2400], [760, 2100], [600, 1800], [700, 1500], [580, 1200], [640, 900]];
        return (
          <g>
            <Ink p={P} w={30} s={3301} c={night > 0.5 ? "#6a6890" : K.cream} taper={0.02} wob={2} />
            <Ink p={P} w={4} s={3303} c={K.fine} taper={0.02} />
            {climb > 0 && Array.from({ length: 6 }, (_, i) => {
              const u = cl(climb - i * 0.06), k = Math.min(P.length - 2, Math.floor(u * (P.length - 1))), f = u * (P.length - 1) - k;
              const x = lerp(P[k][0], P[k + 1][0], f), y = lerp(P[k][1], P[k + 1][1], f);
              return <g key={i} transform={`translate(${x} ${y - 30})`}><Fill p={[[-10, 30], [-8, 0], [0, -10], [8, 0], [10, 30]]} c={climbC} s={3311 + i} /><circle cy={-18} r={8} fill={K.skin} /></g>;
            })}
          </g>
        );
      })()}
      {/* the fortress: walls, two towers, banners */}
      <Part p={[[400, 780], [410, 560], [470, 560], [470, 500], [540, 500], [540, 560], [640, 560], [640, 470], [720, 470], [720, 560], [760, 560], [770, 780]]} c={night > 0.5 ? "#8a7f9a" : K.cream} s={3321} w={6} />
      <Fill p={[[400, 780], [410, 560], [470, 560], [470, 780]]} c={night > 0.5 ? "#6a6080" : K.creamD} s={3323} />
      <Masonry x={410} y={570} w={350} h={200} s={3325} />
      {[[505, 500], [680, 470]].map(([x, y], i) => (
        <g key={i}>
          <Ink p={[[x, y], [x, y - 140]]} w={8} s={3331 + i} c="#5a3a1e" taper={0.02} />
          <Part p={[[x, y - 140], [x + 110 + wave(i), y - 132], [x + 96 + wave(i + 1), y - 96], [x + 120 + wave(i + 2), y - 60], [x, y - 66]]} c={flags === "red" ? K.red : K.black} s={3335 + i} w={4} />
        </g>
      ))}
      {fall > 0.01 && Array.from({ length: 4 }, (_, i) => <g key={i} opacity={fall}><circle cx={460 + i * 90} cy={600 - 40 * Math.sin(t * 3 + i)} r={30 + 40 * fall} fill="#ff9a4a" opacity={0.5} /><Fill p={[[440 + i * 90, 640], [460 + i * 90, 560 - 30 * Math.sin(t * 9 + i)], [480 + i * 90, 640]]} c="#ffd27a" s={3341 + i} /></g>)}
      {fall > 0.01 && Array.from({ length: 6 }, (_, i) => { const u = ((t * 0.5 + i / 6) % 1); return <circle key={`s${i}`} cx={520 + i * 30 + u * 80} cy={520 - u * 500} r={40 + u * 90} fill="#3a3448" opacity={fall * (1 - u) * 0.6} />; })}
      {night > 0.01 && night < 0.5 && <rect x={-400} y={-400} width={SW + 800} height={3800} fill={K.cobaltN} opacity={night} />}
    </g>
  );
};

/* ---------- mountain top (Azerbaijan): a rock to stand on, villages below ---------- */
export const MountainTop: React.FC<{ t: number }> = () => (
  <g>
    <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill={K.sky} />
    <Fill p={[[-300, 900], [100, 520], [380, 760], [640, 460], [980, 720], [1400, 540], [1400, 2300], [-300, 2300]]} c={K.violet} s={3401} />
    <Fill p={[[-300, 1200], [160, 900], [460, 1120], [800, 860], [1400, 1100], [1400, 2300], [-300, 2300]]} c="#6f78b8" s={3403} />
    <Fill p={[[-300, 1500], [300, 1300], [700, 1420], [1400, 1300], [1400, 2300], [-300, 2300]]} c="#7aa06a" s={3405} />
    <Fill p={[[-300, 1500], [300, 1300], [500, 1360], [100, 1700], [-300, 1800]]} c="#5e8456" s={3407} />
    <Ticks x={0} y={1350} w={SW} h={500} n={40} s={3409} len={14} ang={-1.4} c="#3e5a3a" />
    {/* the rock */}
    <Part p={[[200, 2300], [240, 1560], [330, 1400], [560, 1360], [760, 1420], [860, 1600], [900, 2300]]} c="#a39cb0" s={3421} w={6} />
    <Fill p={[[200, 2300], [240, 1560], [330, 1400], [420, 1390], [380, 1700], [420, 2300]]} c="#7f7894" s={3423} />
    <Masonry x={300} y={1480} w={540} h={600} s={3425} c="#5a5470" />
  </g>
);

/* ---------- Sahl's hall: carpet, the spread, a door to the night ---------- */
export const Hall: React.FC<{ t: number; night: number; food: number }> = ({ t, night, food }) => {
  const fl = 0.9 + 0.1 * Math.sin(t * 17) * Math.sin(t * 6.1 + 1);
  return (
    <g>
      <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill={night > 0.5 ? "#2a2c62" : "#c99a7a"} />
      <Fill p={[[-300, -300], [500, -300], [100, 1500], [-300, 1500]]} c={night > 0.5 ? "#1f2150" : "#b0836a"} s={3501} />
      {[80, 420].map((x, i) => <g key={i}><Part p={[[x, 1300], [x, 640], [x + 40, 540], [x + 130, 490], [x + 220, 540], [x + 260, 640], [x + 260, 1300]]} c={night > 0.5 ? "#151640" : "#7a4a3a"} s={3511 + i * 5} w={5} /><Medallion x={x + 130} y={600} r={30} s={3513 + i * 5} c={K.gold} /></g>)}
      {/* the door on the right, open onto the night */}
      <Part p={[[760, 1460], [760, 620], [800, 540], [900, 500], [1000, 540], [1040, 620], [1040, 1460]]} c={K.cobaltN} s={3521} w={6} />
      <Dots x={780} y={560} w={240} h={500} n={12} s={3523} r={2} c={K.cream} />
      <Fill p={[[-300, 1300], [SW + 300, 1300], [SW + 300, SH + 300], [-300, SH + 300]]} c={K.red} s={3531} />
      {Array.from({ length: 8 }, (_, i) => <Medallion key={i} x={(i % 4) * 300 + (Math.floor(i / 4) % 2) * 150} y={1420 + Math.floor(i / 4) * 300} r={30} s={3541 + i * 3} c={K.cobalt} />)}
      {/* the sofreh: cloth, bread, bowls, pomegranates, the lamp */}
      <g opacity={food > 0 ? 1 : 0} transform={`translate(0 ${(1 - Math.min(1, food * 3)) * 40})`}>
        <Part p={[[120, 1600], [960, 1600], [1000, 1800], [80, 1800]]} c={K.cream} s={3561} w={5} />
        <DashRow a={[140, 1620]} b={[940, 1620]} n={18} s={3563} c={K.red} w={4} />
        {[[260, 1690, 0.2], [440, 1680, 0.4], [640, 1700, 0.6], [820, 1680, 0.8]].map(([x, y, at], i) => (
          <g key={i} opacity={food > at ? 1 : 0}>
            {i % 2 === 0 ? (
              <><Part p={[[x - 80, y + 10], [x - 70, y - 24], [x, y - 34], [x + 70, y - 24], [x + 80, y + 10], [x, y + 26]]} c="#e2b06a" s={3571 + i * 5} w={4} /><Dots x={x - 60} y={y - 20} w={120} h={30} n={10} s={3573 + i * 5} r={3} c="#9a6a2a" /></>
            ) : (
              <><Part p={[[x - 60, y - 10], [x + 60, y - 10], [x + 44, y + 34], [x - 44, y + 34]]} c={K.cobalt} s={3575 + i * 5} w={4} /><Fill p={[[x - 54, y - 10], [x + 54, y - 10], [x + 40, y - 2], [x - 40, y - 2]]} c="#8a3a1a" s={3577 + i * 5} /></>
            )}
          </g>
        ))}
        {[[560, 1660], [596, 1672]].map(([x, y], i) => <g key={i} opacity={food > 0.9 ? 1 : 0}><Part p={[[x - 22, y], [x - 16, y - 22], [x, y - 28], [x + 16, y - 22], [x + 22, y], [x, y + 18]]} c="#c8243a" s={3581 + i} w={3} /></g>)}
      </g>
      <g transform="translate(900 1580)">
        <circle r={160 * fl} fill={K.pink} opacity={0.22 + 0.15 * night} />
        <Part p={[[-46, 0], [-40, -30], [40, -30], [56, -16], [90, -24], [60, 4], [40, 10], [-40, 10]]} c={K.gold} s={3591} w={4} />
        <Fill p={[[80, -24], [86, -56 - 10 * fl], [92, -24]]} c="#ffd27a" s={3593} />
      </g>
      {night > 0.01 && night < 0.99 && <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill={K.cobaltN} opacity={night * 0.55} />}
    </g>
  );
};

/* ---------- the valley of the hunt ---------- */
export const Valley: React.FC<{ t: number; peek: number; jump: number }> = ({ t, peek, jump }) => (
  <g>
    <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill={K.sky} />
    <Fill p={[[-300, 900], [200, 400], [460, 780], [700, 360], [1400, 820], [1400, 2300], [-300, 2300]]} c={K.violet} s={3601} />
    <Fill p={[[-300, 1300], [300, 1100], [540, 1240], [800, 1080], [1400, 1300], [1400, 2300], [-300, 2300]]} c="#8aa86e" s={3603} />
    <Ticks x={0} y={1150} w={SW} h={500} n={50} s={3605} len={14} ang={-1.4} c="#4e6a42" />
    {/* soldiers hidden behind the rocks: helmets and spear tips peeking, then up */}
    {[[150, 1250, -1], [300, 1290, -1], [800, 1260, 1], [940, 1300, 1]].map(([x, y, d], i) => {
      const up = peek * 70 + jump * 260 + Math.sin(t * 6 + i) * 3;
      return (
        <g key={i} transform={`translate(${x} ${y - up})`}>
          <Ink p={[[d * 30, 80], [d * 40, -220]]} w={8} s={3611 + i} c="#5a3a1e" taper={0.02} />
          <Part p={[[d * 30, -220], [d * 42, -280], [d * 52, -220]]} c="#c9ced8" s={3613 + i} w={3} />
          <Part p={[[-50, 40], [-40, -30], [0, -60], [40, -30], [50, 40]]} c={K.skin} s={3615 + i} w={4} />
          <Part p={[[-56, -10], [-50, -60], [0, -96], [50, -60], [56, -10], [0, -24]]} c="#1d1a1e" s={3617 + i} w={4} />
          <circle cx={-16 + d * 8} cy={4} r={6} fill={K.ink} /><circle cx={16 + d * 8} cy={4} r={6} fill={K.ink} />
          {jump > 0.3 && <Part p={[[-80, 40], [-90, 300], [90, 300], [80, 40]]} c="#2a2228" s={3619 + i} w={4} />}
        </g>
      );
    })}
    {/* foreground rocks (the soldiers are behind them until they jump) */}
    <Part p={[[-200, 2300], [-120, 1320], [80, 1240], [300, 1300], [420, 1480], [440, 2300]]} c="#a39cb0" s={3631} w={6} />
    <Fill p={[[-200, 2300], [-120, 1320], [80, 1240], [120, 1500], [60, 2300]]} c="#7f7894" s={3633} />
    <Part p={[[640, 2300], [660, 1480], [780, 1290], [1000, 1250], [1200, 1340], [1300, 2300]]} c="#a39cb0" s={3635} w={6} />
    <Fill p={[[640, 2300], [660, 1480], [780, 1290], [840, 1500], [780, 2300]]} c="#7f7894" s={3637} />
    <Masonry x={-100} y={1360} w={480} h={500} s={3639} c="#5a5470" />
    <Masonry x={700} y={1360} w={540} h={500} s={3641} c="#5a5470" />
  </g>
);

/* ---------- prison cell ---------- */
export const Prison: React.FC<{ t: number; dim: number }> = ({ dim }) => (
  <g>
    <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill="#3a3550" />
    <Masonry x={-200} y={-200} w={SW + 400} h={1700} s={3701} c="#1e1a30" />
    {/* the high barred window and its cold shaft */}
    <Part p={[[640, 300], [880, 300], [880, 520], [640, 520]]} c={K.sky} s={3711} w={6} />
    {[700, 760, 820].map((x, i) => <Ink key={i} p={[[x, 300], [x, 520]]} w={12} s={3713 + i} c="#2a2632" taper={0.02} />)}
    <Fill p={[[640, 520], [880, 520], [560, 1900], [100, 1900]]} c={K.sky} s={3721} op={0.18 * (1 - dim)} />
    <Fill p={[[-300, 1500], [SW + 300, 1500], [SW + 300, SH + 300], [-300, SH + 300]]} c="#4a4258" s={3731} />
    <Ticks x={0} y={1520} w={SW} h={300} n={60} s={3733} len={22} ang={-0.3} c="#b89a5a" wd={2.6} />
    {dim > 0.01 && <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill="#0a0610" opacity={dim * 0.6} />}
  </g>
);
export const BarsFront: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`translate(0 ${(1 - k) * -1900})`}>
    {Array.from({ length: 7 }, (_, i) => <g key={i}><rect x={60 + i * 160} y={-200} width={36} height={2300} fill="#2a2632" /><rect x={66 + i * 160} y={-200} width={10} height={2300} fill="#6b6680" /></g>)}
    {[300, 1500].map((y, i) => <g key={i}><rect x={-100} y={y} width={SW + 200} height={44} fill="#2a2632" /><DashRow a={[0, y + 22]} b={[SW, y + 22]} n={7} s={3741 + i} c="#6b6680" w={6} /></g>)}
  </g>
);

/* ---------- props ---------- */
export const ScrollT: React.FC<{ open: number; write: number; line: string }> = ({ open, write, line }) => {
  const w = lerp(60, 760, open);
  return (
    <g>
      <Part p={[[-w / 2, -170], [w / 2, -170], [w / 2, 170], [-w / 2, 170]]} c={K.cream} s={3801} w={4.5} />
      <Ticks x={-w / 2 + 20} y={-150} w={Math.max(10, w - 40)} h={300} n={14} s={3803} len={14} ang={0} c={K.creamD} />
      {[-1, 1].map((d) => <Part key={d} p={[[d * w / 2 - 28, -200], [d * w / 2 + 28, -200], [d * w / 2 + 28, 200], [d * w / 2 - 28, 200]]} c={K.creamD} s={3805 + d} w={4.5} />)}
      {open > 0.9 && (
        <foreignObject x={-340} y={-80} width={680} height={160}>
          <div dir="rtl" style={{ width: 680, textAlign: "center", fontFamily: "Estedad", fontWeight: 900, fontSize: 64, color: K.ink, clipPath: `inset(0 0 0 ${(1 - write) * 100}%)` }}>{line}</div>
        </foreignObject>
      )}
    </g>
  );
};
export const CoinPile: React.FC<{ n: number; s: number }> = ({ n, s }) => (
  <g>
    {Array.from({ length: Math.floor(n) }, (_, i) => {
      const row = Math.floor(Math.sqrt(i * 2)), x = (rnd(s + i) - 0.5) * (420 - row * 30), y = -row * 26 - rnd(s + i + 3) * 8;
      return <g key={i}><ellipse cx={x} cy={y} rx={34} ry={13} fill="#d9dce4" /><ellipse cx={x} cy={y} rx={34} ry={13} fill="none" stroke={K.ink} strokeWidth={3} /><ellipse cx={x - 6} cy={y - 3} rx={14} ry={4} fill="#fff" opacity={0.7} /></g>;
    })}
  </g>
);
export const Wanted: React.FC<{ k: number; face: React.ReactNode }> = ({ k, face }) => (
  <g opacity={k} transform={`rotate(${-3 + 3 * k})`}>
    <Part p={[[-260, -360], [260, -360], [270, 360], [-250, 370]]} c={K.cream} s={3901} w={5} />
    <Ticks x={-230} y={-330} w={460} h={680} n={18} s={3903} len={12} ang={0} c={K.creamD} />
    <g transform="translate(-160 -330) scale(0.32)">{face}</g>
  </g>
);
export const AltarT: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.sin(t * 11) * 6;
  return (
    <g>
      <circle cx={0} cy={-300} r={260} fill="#ff9a4a" opacity={0.25 + 0.05 * Math.sin(t * 9)} />
      <Part p={[[-160, 0], [-140, -40], [-80, -50], [-70, -230], [-130, -250], [-140, -290], [140, -290], [130, -250], [70, -230], [80, -50], [140, -40], [160, 0]]} c="#9a8f80" s={3951} w={5} />
      <Masonry x={-70} y={-230} w={140} h={180} s={3953} />
      <Fill p={[[-70, -290], [-40, -380 + f], [-10, -330], [0, -440 - f], [20, -340], [50, -400 + f], [70, -290]]} c="#ff7a2a" s={3955} />
      <Fill p={[[-40, -290], [-10, -350 - f], [10, -310], [30, -360 + f], [44, -290]]} c="#ffd27a" s={3957} />
    </g>
  );
};
export const Candle: React.FC<{ t: number; h: number; out: number }> = ({ t, h, out }) => (
  <g>
    <Part p={[[-20, 0], [-20, -h], [20, -h], [20, 0]]} c={K.cream} s={3971} w={4} />
    {out < 1 && <g opacity={1 - out}><circle cy={-h - 30} r={70} fill={K.pink} opacity={0.3} /><Fill p={[[-10, -h - 4], [0, -h - 50 - 6 * Math.sin(t * 13)], [10, -h - 4]]} c="#ffd27a" s={3973} /></g>}
    {out > 0 && <Ink p={[[0, -h - 6], [8, -h - 60], [-6, -h - 110], [6, -h - 160]]} w={6} s={3975} c="#8a8496" op={out * (1 - out * 0.5)} />}
  </g>
);
