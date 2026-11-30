import React from "react";
import { Scene, Bedroom, Bed, Char, Sleeper, Brain, AboveClip, ABOVE, Tx, C, FT, FA, fa, ramp, win, lerp, clamp, wob, hash, cue, LS, LE, IO, OUT, BACK, SINE, LIN, INQ, walkPose, walkBob, Pose, Face } from "./kit";

type Shot = { a: number; R: React.FC<{ t: number }> };

/* ===================== DAY 3 · the hardest part ===================== */
const A3 = LS(5) - 0.5;
const D3_B = cue(5, "چون") - 0.1, D3_C = LS(6) - 0.05, D3_D = cue(6, "ناخودآگاه") - 0.1, D3_E = cue(6, "این") - 0.1, D3_F = LS(7) - 0.05, D3_G = cue(7, "پس") - 0.1;

/* s3a · awake at 01:43, the shadow rises behind the bed */
const D3Awake: React.FC<{ t: number }> = ({ t }) => {
  const rise = ramp(t, A3 + 0.5, D3_B + 0.1, OUT);
  return (
    <Scene cx={lerp(1150, 1185, ramp(t, A3, D3_B))} cy={640} z={lerp(1.22, 1.36, ramp(t, A3, D3_B, SINE))}>
      <AboveClip />
      <Bedroom mood="night" t={t} clock="01:43" noBed />
      <circle cx={1300} cy={560} r={330} fill="url(#r-red)" opacity={rise} />
      <g clipPath={`url(#${ABOVE})`}>
        <Char x={1300} y={860 + (1 - rise) * 430} s={2.4} dir={-1} v="shadow" face="grin" turn={0.3} pose={{ head: -6 + 4 * wob(t, 2), la: -12, ra: 14, re: 20 }} />
      </g>
      <Bed />
      <Sleeper face={t > cue(5, "اصلی") ? "worried" : "wide"} t={t} look={[2, -1]} />
    </Scene>
  );
};

/* s3b · inside the head: red cravings pour in until it is full */
const D3Mind: React.FC<{ t: number }> = ({ t }) => {
  const a = D3_B, b = LE(5), N = 120;
  const full = ramp(t, cue(5, "پر") - 0.3, b);
  const beat = Math.sin(Math.PI * ramp(t, cue(5, "شدیدترین"), cue(5, "شدیدترین") + 0.35, LIN));
  const parts = Array.from({ length: N }, (_, i) => {
    const ti = a + 0.15 + Math.pow(i / N, 0.8) * (b - a - 0.35);
    const k = ramp(t, ti, ti + 0.55, OUT);
    if (k <= 0) return null;
    const ang = hash(i) * Math.PI * 2, rr = Math.sqrt(hash(i + 50)) * 270;
    const tx = 960 + Math.cos(ang) * rr, ty = 560 + Math.sin(ang) * rr;
    const sa = hash(i + 9) * Math.PI * 2, sx = 960 + Math.cos(sa) * 1200, sy = 560 + Math.sin(sa) * 800;
    const x = lerp(sx, tx, k) + wob(t * 3, i) * 6, y = lerp(sy, ty, k) + wob(t * 3, i + 3) * 6;
    const sz = 14 + 12 * hash(i + 4);
    return <rect key={i} x={x - sz * 0.3} y={y - sz * 0.55} width={sz * 0.6} height={sz * 1.1} rx={sz * 0.14} fill={C.red} opacity={0.55 + 0.45 * hash(i + 7)} transform={`rotate(${(hash(i + 2) - 0.5) * 70} ${x} ${y})`} />;
  });
  const sc = 1 + 0.03 * beat;
  return (
    <Scene>
      <g transform={`translate(960 560) scale(${sc}) translate(-960 -560)`}>
        <circle cx={960} cy={560} r={560} fill="url(#r-red)" opacity={0.3 + 0.7 * full} />
        <path d="M940 255 C930 200 990 185 1000 222 C1006 244 980 246 984 232" fill="none" stroke={C.meSh} strokeWidth={10} strokeLinecap="round" />
        <circle cx={960} cy={560} r={320} fill="#111115" stroke={C.me} strokeWidth={6} />
        <clipPath id="v65-mind"><circle cx={960} cy={560} r={314} /></clipPath>
        <g clipPath="url(#v65-mind)"><g filter="url(#f-red)">{parts}</g></g>
        <circle cx={960} cy={560} r={320} fill="none" stroke={C.me} strokeWidth={6} />
      </g>
    </Scene>
  );
};

/* s3c · can't sleep: the clock jumps 02:16 → 03:31 */
const D3Clock: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, D3_C, D3_D, LIN);
  const T = ["02:16", "02:47", "03:08", "03:31"][Math.min(3, Math.floor(k * 4))];
  return (
    <Scene cx={lerp(705, 712, k)} cy={lerp(684, 680, k)} z={lerp(4.0, 4.4, k)}>
      <Bedroom mood="night" t={t} clock={T} />
    </Scene>
  );
};

/* s3d · the hand drifts toward the drawer; the phone's light leaks out */
const D3Reach: React.FC<{ t: number }> = ({ t }) => {
  const r = ramp(t, D3_D + 0.15, D3_E - 0.05, IO);
  const hx = lerp(1040, 752, r) + wob(t * 4, 1) * 2.5 * r, hy = lerp(712, 772, r) + wob(t * 4, 5) * 2 * r;
  const leak = 0.35 + 0.45 * r + 0.1 * Math.sin(t * 6);
  return (
    <Scene cx={lerp(840, 800, r)} cy={740} z={lerp(2.05, 2.35, ramp(t, D3_D, D3_E, SINE))}>
      <Bedroom mood="night" t={t} clock="03:31" />
      <rect x={652} y={748} width={136} height={4} fill="#ffb766" opacity={leak} filter="url(#f-blur6)" />
      <rect x={656} y={749} width={128} height={2} fill="#ffcf8f" opacity={leak} />
      <path d={`M1090 752 C1000 752 ${hx + 70} ${hy - 40} ${hx} ${hy}`} stroke={C.meSh} strokeWidth={31} strokeLinecap="round" fill="none" />
      <path d={`M1090 752 C1000 752 ${hx + 70} ${hy - 40} ${hx} ${hy}`} stroke={C.me} strokeWidth={27} strokeLinecap="round" fill="none" />
      <g transform={`translate(${hx} ${hy}) rotate(${lerp(-20, 10, r)})`}>
        {[-9, 0, 9].map((fy, i) => <rect key={i} x={-30} y={fy - 4} width={24} height={9} rx={4.5} fill={C.me} stroke={C.meSh} strokeWidth={1.5} />)}
        <circle cx={0} cy={0} r={17} fill={C.me} stroke={C.meSh} strokeWidth={2} />
      </g>
      <Sleeper face="worried" t={t} look={[-2, 1]} />
    </Scene>
  );
};

/* s3e · withdrawal: the brain wants its usual reward */
const D3Brain: React.FC<{ t: number }> = ({ t }) => {
  const kx = ramp(t, cue(6, "خُماریه") - 0.1, cue(6, "خُماریه") + 0.3, BACK);
  const kp = ramp(t, cue(6, "پاداش") - 0.1, cue(6, "پاداش") + 0.3, BACK);
  const dem = cue(6, "طلب");
  const beat = (tt: number) => Math.max(0, Math.sin(Math.PI * clamp((t - tt) / 0.3)));
  const pulse = beat(dem) + beat(dem + 0.55) * 0.8 + 0.4 * (0.5 + 0.5 * Math.sin(t * 5));
  const sc = lerp(0.92, 1.0, ramp(t, D3_E, D3_F, SINE)) * (1 + 0.025 * (beat(dem) + beat(dem + 0.55)));
  return (
    <Scene>
      <circle cx={960} cy={540} r={620} fill="url(#r-red)" opacity={0.25 + 0.35 * ramp(t, dem - 0.2, dem + 0.3)} />
      {[0, 1, 2].map((i) => { const p = ((t - dem) / 1.1 + i / 3) % 1; return t > dem ? <ellipse key={i} cx={960} cy={540} rx={330 + p * 300} ry={240 + p * 220} fill="none" stroke={C.red} strokeWidth={4} opacity={(1 - p) * 0.5} /> : null; })}
      <g transform={`translate(960 545) scale(${1.35 * sc})`}>
        <Brain>
          <rect x={20} y={-80} width={64} height={124} rx={14} fill="#060607" stroke={C.red} strokeWidth={4 + 2 * pulse} opacity={0.6 + 0.4 * pulse} filter="url(#f-red)" />
          <rect x={30} y={-68} width={44} height={100} rx={9} fill="none" stroke={C.red} strokeWidth={2} strokeDasharray="6 6" opacity={0.7} />
        </Brain>
      </g>
      <g transform={`translate(960 222) scale(${0.6 + 0.4 * kx})`} opacity={kx}><Tx x={0} y={0} size={72} font={FT} w={400} c={C.red}>خماری</Tx></g>
      <g transform={`translate(1330 470) scale(${0.6 + 0.4 * kp}) rotate(-5)`} opacity={kp}>
        <path d="M-140 30 L-80 20" stroke={C.red} strokeWidth={3} />
        <Tx x={0} y={14} size={56} w={900} c={C.red}>پاداش؟</Tx>
      </g>
    </Scene>
  );
};

/* s3f · the craving is a wave: it peaks, then fades within 15–20 minutes (a small surfer rides it) */
const X = (m: number) => 430 + m * 54, IW = (m: number) => Math.pow(m / 5, 2) * Math.exp(2 * (1 - m / 5)), Y = (i: number) => 800 - i * 430;
const D3Wave: React.FC<{ t: number }> = ({ t }) => {
  const t0 = LS(7) + 0.3, tp = cue(7, "اوج") + 0.25, tf = cue(7, "فروکش", 0, true) + 0.15;
  const m = t < tp ? 5 * ramp(t, t0, tp, SINE) : 5 + 15 * ramp(t, tp, tf, SINE);
  const pts: string[] = [];
  for (let x = 0; x <= m + 1e-6; x += 0.1) pts.push(`${X(x).toFixed(1)},${Y(IW(x)).toFixed(1)}`);
  pts.push(`${X(m).toFixed(1)},${Y(IW(m)).toFixed(1)}`);
  const sl = Math.atan2(Y(IW(m + 0.05)) - Y(IW(m - 0.05)), X(m + 0.05) - X(m - 0.05)) * 180 / Math.PI;
  const ax = ramp(t, D3_F, D3_F + 0.4);
  const kPeak = ramp(t, cue(7, "اوج"), cue(7, "اوج") + 0.3, BACK);
  const kBand = ramp(t, cue(7, "۱۵") - 0.1, cue(7, "۱۵") + 0.3);
  const kOut = ramp(t, cue(7, "فروکش"), cue(7, "فروکش") + 0.3, BACK);
  const surf: Pose = { lt: -24, lk: 14, rt: 26, rk: 14, la: 70 + 10 * Math.sin(t * 3), le: 10, ra: 60 - 10 * Math.sin(t * 3), re: 10, lean: -sl * 0.25 };
  const face: Face = m < 3.5 ? "neutral" : m < 7 ? "worried" : m < 12 ? "determined" : "smile";
  return (
    <Scene>
      <linearGradient id="v65-wave" gradientUnits="userSpaceOnUse" x1={430} y1={0} x2={1510} y2={0}><stop offset="0" stopColor="#ff7a4a" /><stop offset="0.28" stopColor="#ff3b3b" /><stop offset="0.75" stopColor="#f6c46a" /></linearGradient>
      <g opacity={ax}>
        <rect x={X(15)} y={250} width={X(20) - X(15)} height={550} fill={C.gold} opacity={0.1 * kBand} />
        <line x1={430} y1={800} x2={1540} y2={800} stroke={C.line2} strokeWidth={4} />
        <line x1={430} y1={800} x2={430} y2={240} stroke={C.line2} strokeWidth={4} />
        {[0, 5, 10, 15, 20].map((v) => <g key={v}><line x1={X(v)} y1={800} x2={X(v)} y2={814} stroke={C.line2} strokeWidth={3} /><Tx x={X(v)} y={858} size={36} w={600} c={v >= 15 ? lerp(0, 1, kBand) > 0.5 ? C.gold : C.dim : C.dim}>{fa(v)}</Tx></g>)}
        <Tx x={1540} y={916} size={32} w={600} c={C.dim} anchor="end">زمان (دقیقه)</Tx>
        <Tx x={430} y={214} size={34} w={700} c={C.dim} anchor="start">شدت هوس</Tx>
      </g>
      <polyline points={pts.join(" ")} fill="none" stroke="url(#v65-wave)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${X(5)} ${Y(1) - 150}) scale(${kPeak})`} opacity={kPeak}><Tx x={0} y={0} size={58} font={FT} w={400} c={C.red}>اوج</Tx></g>
      <g transform={`translate(${(X(15) + X(20)) / 2} 300) scale(${kOut})`} opacity={kOut}><Tx x={0} y={0} size={50} font={FT} w={400} c={C.gold}>فروکش</Tx></g>
      <g transform={`translate(${X(m)} ${Y(IW(m))}) rotate(${sl})`}>
        <rect x={-54} y={-9} width={108} height={13} rx={6} fill="#d8cfb9" />
        <Char x={0} y={-8} s={0.68} dir={1} pose={surf} face={face} turn={0.6} />
      </g>
    </Scene>
  );
};

/* s3g · hold on, let it pass: the shadow dissolves, sleep comes */
const D3Pass: React.FC<{ t: number }> = ({ t }) => {
  const g = cue(7, "بگذار"), e = LS(8) - 0.8;
  const go = ramp(t, g - 0.1, g + 0.9, IO);
  const face: Face = t < g + 0.6 ? "determined" : "closed";
  const T = t < cue(7, "بگذره") ? "03:52" : "04:12";
  return (
    <Scene cx={1170} cy={640} z={lerp(1.3, 1.4, ramp(t, D3_G, e, SINE))}>
      <AboveClip />
      <Bedroom mood="night" t={t} clock={T} noBed />
      <circle cx={1250} cy={560} r={330} fill="url(#r-red)" opacity={0.8 * (1 - go)} />
      <g opacity={1 - go} transform={`translate(0 ${-60 * go})`} clipPath={`url(#${ABOVE})`}>
        <Char x={1250} y={860} s={2.4} dir={-1} v="shadow" face="grin" turn={0.4} pose={{ lean: 16, head: 14, la: 40, le: 30, ra: 60, re: 20 }} />
      </g>
      {Array.from({ length: 14 }, (_, i) => {
        const p = clamp((t - g - hash(i) * 0.5) / 1.2);
        return p > 0 && p < 1 ? <circle key={i} cx={1180 + hash(i + 3) * 160 + wob(t, i) * 20} cy={520 - p * 260 + hash(i + 8) * 120} r={6 + 10 * hash(i + 1)} fill={C.red} opacity={(1 - p) * 0.4} filter="url(#f-blur6)" /> : null;
      })}
      <Bed />
      <Sleeper face={face} t={t} look={[1, -1]} />
    </Scene>
  );
};

/* ===================== DAY 7 · energy back ===================== */
const A7 = LS(9) - 0.5;
const D7_B = cue(9, "حس") - 0.1, D7_C = LS(10) - 0.05, D7_D = cue(10, "انرژی") - 0.1, D7_E = LS(11) - 0.05, D7_F = cue(11, "پس") - 0.1;

/* s7a · dawn; the shadow in the corner pales and shrinks */
const D7Dawn: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, cue(9, "کم‌رنگ‌تر") - 0.1, cue(9, "کم‌رنگ‌تر") + 0.6);
  return (
    <Scene cx={lerp(940, 900, ramp(t, A7, D7_B, SINE))} cy={590} z={lerp(1.0, 1.06, ramp(t, A7, D7_B, SINE))}>
      <Bedroom mood="dawn" t={t} clock="05:58" sunY={500} />
      <circle cx={130} cy={600} r={240} fill="url(#r-red)" opacity={0.6 * (1 - k)} />
      <Char x={130} y={860} s={lerp(2.2, 1.5, k)} dir={1} v="shadow" face="smirk" turn={0.5} pose={{ head: 8, la: -8, ra: 8 }} op={lerp(0.95, 0.28, k)} rim={1 - 0.6 * k} />
      <Sleeper face="neutral" t={t} look={[-2, -1]} />
    </Scene>
  );
};

/* battery above the head */
const Battery: React.FC<{ x: number; y: number; lvl: number; k: number }> = ({ x, y, lvl, k }) => {
  const c = lvl < 0.35 ? C.red : lvl < 0.7 ? C.gold : C.green;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={k}>
      <rect x={-70} y={-34} width={130} height={68} rx={12} fill="#141418" stroke={C.me} strokeWidth={6} />
      <rect x={62} y={-14} width={12} height={28} rx={4} fill={C.me} />
      <rect x={-60} y={-24} width={110 * lvl} height={48} rx={6} fill={c} />
    </g>
  );
};
/* s7b · sitting up, stretching; the battery fills */
const D7Energy: React.FC<{ t: number }> = ({ t }) => {
  const st = ramp(t, D7_B + 0.1, D7_B + 0.7, OUT) * (1 - ramp(t, D7_C - 0.5, D7_C));
  const lvl = lerp(0.2, 1, ramp(t, cue(9, "انرژیت") - 0.1, cue(9, "برگشته", 0, true), IO));
  const pose: Pose = { la: lerp(-6, 172, st), le: lerp(6, -10, st), ra: lerp(6, 176, st), re: lerp(8, -10, st), head: -8 * st };
  return (
    <Scene cx={860} cy={600} z={1.45}>
      <Bedroom mood="dawn" t={t} clock="06:00" sunY={460} />
      <Char x={880} y={860 - 6 * st} s={2.2} dir={-1} pose={pose} face={st > 0.5 ? "bliss" : "smile"} turn={0.2} />
      <Battery x={1090} y={410} lvl={lvl} k={ramp(t, D7_B, D7_B + 0.35, BACK)} />
    </Scene>
  );
};

/* s7c · up early: curtains open on the sunrise, 05:30 */
const D7Early: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, D7_C, D7_D, IO);
  return (
    <Scene cx={560} cy={585} z={1.5}>
      <Bedroom mood="dawn" t={t} clock="05:30" curtain={ramp(t, D7_C + 0.1, D7_C + 0.9, IO)} sunY={lerp(560, 430, k)} />
      <Char x={600} y={860} s={2.2} dir={-1} pose={{ ra: lerp(20, 140, ramp(t, D7_C, D7_C + 0.4)), re: 20, la: -4, lean: 4 }} face="smile" turn={0.7} />
    </Scene>
  );
};

/* street at dawn, scrolling */
const Street: React.FC<{ t: number; x: number }> = ({ t, x }) => {
  const layer = (sp: number, n: number, period: number, draw: (i: number, xx: number) => React.ReactNode) => {
    const off = ((x * sp) % period + period) % period;
    return Array.from({ length: n }, (_, i) => draw(i, i * period - off - period));
  };
  return (
    <g>
      <defs><linearGradient id="v65-dawnsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24305a" /><stop offset="0.7" stopColor="#c9805f" /><stop offset="1" stopColor="#efab72" /></linearGradient></defs>
      <rect x={0} y={0} width={1920} height={880} fill="url(#v65-dawnsky)" />
      <circle cx={1450} cy={760} r={260} fill="url(#r-sun)" /><circle cx={1450} cy={760} r={56} fill="#fff0cf" />
      {layer(0.15, 9, 260, (i, xx) => { const h = 180 + 160 * hash(i % 7); return <g key={`f${i}`}><rect x={xx} y={880 - h} width={220} height={h} fill="#2a2a44" />{[0, 1, 2].map((r) => hash(i * 3 + r) > 0.5 ? <rect key={r} x={xx + 30 + r * 60} y={880 - h + 30} width={22} height={30} fill="#ffcf8f" opacity={0.35} /> : null)}</g>; })}
      {layer(0.4, 9, 300, (i, xx) => { const h = 120 + 140 * hash(i % 5 + 20); return <rect key={`m${i}`} x={xx} y={880 - h} width={250} height={h} fill="#1a1a2a" />; })}
      <rect x={0} y={880} width={1920} height={200} fill="#101016" />
      <line x1={0} y1={880} x2={1920} y2={880} stroke="#34364a" strokeWidth={4} />
      {layer(1, 6, 420, (i, xx) => <g key={`l${i}`}><rect x={xx} y={560} width={10} height={320} fill="#24263a" /><rect x={xx - 20} y={548} width={50} height={16} rx={6} fill="#24263a" /><circle cx={xx + 5} cy={570} r={50} fill="url(#r-warm)" opacity={0.25} /></g>)}
      {layer(1, 12, 160, (i, xx) => <rect key={`d${i}`} x={xx} y={966} width={80} height={8} rx={4} fill="#2b2d3d" />)}
    </g>
  );
};
/* s7d · lots of energy to move: a dawn run */
const D7Run: React.FC<{ t: number }> = ({ t }) => {
  const ph = t * 10.5;
  return (
    <Scene>
      <Street t={t} x={t * 620} />
      <Char x={880} y={880 + walkBob(ph, 1, true)} s={1.9} dir={1} pose={walkPose(ph, 1, true)} face="smile" turn={0.75} />
    </Scene>
  );
};

/* s7e · testosterone peaks around day 7, then levels out */
const DX = (d: number) => 440 + (d - 1) * 82, LV = (d: number) => 1 + 0.45 * Math.exp(-((d - 7) ** 2) / (2 * 1.15 ** 2)) * (d < 7 ? 1 : 1), LY = (l: number) => 800 - (l - 0.85) * 760;
const D7Chart: React.FC<{ t: number }> = ({ t }) => {
  const t0 = D7_E + 0.4, tp = cue(11, "اوج") + 0.2, tf = cue(11, "متعادل", 0, true) + 0.2;
  const d = t < tp ? 1 + 6 * ramp(t, t0, tp, SINE) : 7 + 7 * ramp(t, tp, tf, SINE);
  const pts: string[] = [];
  for (let x = 1; x <= d + 1e-6; x += 0.1) pts.push(`${DX(x).toFixed(1)},${LY(LV(x)).toFixed(1)}`);
  pts.push(`${DX(d).toFixed(1)},${LY(LV(d)).toFixed(1)}`);
  const ax = ramp(t, D7_E, D7_E + 0.4);
  const kP = ramp(t, cue(11, "اوج"), cue(11, "اوج") + 0.3, BACK), kE = ramp(t, cue(11, "متعادل"), cue(11, "متعادل") + 0.3, BACK);
  return (
    <Scene>
      <g opacity={ax}>
        <line x1={440} y1={800} x2={1540} y2={800} stroke={C.line2} strokeWidth={4} />
        <line x1={440} y1={800} x2={440} y2={240} stroke={C.line2} strokeWidth={4} />
        <line x1={440} y1={LY(1)} x2={1540} y2={LY(1)} stroke={C.line2} strokeWidth={2} strokeDasharray="10 10" />
        {[1, 7, 14].map((v) => <Tx key={v} x={DX(v)} y={858} size={34} w={600} c={v === 7 ? (kP > 0.5 ? C.gold : C.dim) : C.dim}>{`روز ${fa(v)}`}</Tx>)}
        <Tx x={440} y={214} size={34} w={700} c={C.dim} anchor="start">سطح تستوسترون</Tx>
        <Tx x={1540} y={1000} size={24} w={600} c="#6c6f7a" anchor="end">منبع: Jiang و همکاران، ۲۰۰۳</Tx>
      </g>
      <line x1={DX(7)} y1={LY(1.45)} x2={DX(7)} y2={800} stroke={C.gold} strokeWidth={3} strokeDasharray="8 8" opacity={kP * 0.6} />
      <polyline points={pts.join(" ")} fill="none" stroke={C.gold} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={DX(d)} cy={LY(LV(d))} r={46} fill="url(#r-gold)" /><circle cx={DX(d)} cy={LY(LV(d))} r={11} fill="#fff1cf" />
      <g transform={`translate(${DX(7)} ${LY(1.45) - 60}) scale(${kP})`} opacity={kP}><Tx x={0} y={0} size={56} font={FT} w={400} c={C.gold}>اوج</Tx></g>
      <g transform={`translate(${DX(12)} ${LY(1) - 50}) scale(${kE})`} opacity={kE}><Tx x={0} y={0} size={46} font={FT} w={400} c={C.me}>متعادل</Tx></g>
    </Scene>
  );
};

/* s7f · spend it on the right path: a fork, the bright road wins */
const D7Fork: React.FC<{ t: number }> = ({ t }) => {
  const km = ramp(t, cue(11, "مسیر") - 0.1, cue(11, "مسیر") + 0.4);
  const walk = ramp(t, cue(11, "مسیر") + 0.2, LS(12) - 0.6, LIN);
  const ph = (t - D7_F) * 7;
  const x = 1010 + walk * 380;
  return (
    <Scene cx={lerp(940, 1060, walk)} cy={560} z={1}>
      <defs><linearGradient id="v65-forksky" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#14141c" /><stop offset="0.5" stopColor="#2a2633" /><stop offset="1" stopColor="#d99062" /></linearGradient></defs>
      <rect x={-500} y={0} width={3000} height={700} fill="url(#v65-forksky)" />
      <circle cx={1900} cy={690} r={360} fill="url(#r-sun)" opacity={0.6 + 0.4 * km} />
      <rect x={-500} y={700} width={3000} height={500} fill="#0f0f13" />
      <path d="M960 1100 C940 900 700 760 260 712 L330 708 C760 750 990 880 1010 1100 Z" fill="#1b1b23" />
      <path d="M960 1100 C980 900 1220 760 1700 712 L1630 708 C1200 750 1010 880 1020 1100 Z" fill={km > 0 ? "#4a3a2c" : "#1b1b23"} />
      <path d="M960 1100 C980 900 1220 760 1700 712 L1630 708 C1200 750 1010 880 1020 1100 Z" fill={C.gold} opacity={0.22 * km} />
      {/* signpost */}
      <rect x={765} y={420} width={14} height={440} fill="#2c2c36" />
      <path d="M760 470 L570 470 L530 505 L570 540 L760 540 Z" fill="#1d1d24" stroke="#3a2a2e" strokeWidth={3} />
      <rect x={610} y={485} width={22} height={40} rx={5} fill="none" stroke={C.red} strokeWidth={4} opacity={0.8} />
      <path d="M785 560 L1000 560 L1040 595 L1000 630 L785 630 Z" fill={km > 0.5 ? "#f1e3c2" : "#2a2a32"} stroke={C.gold} strokeWidth={3 * km} />
      <Tx x={895} y={608} size={34} w={900} c={km > 0.5 ? "#2a2218" : C.dim}>مسیر درست</Tx>
      <Char x={x} y={860 + walkBob(ph, walk > 0 ? 1 : 0)} s={1.9} dir={walk > 0 || km > 0.5 ? 1 : -1} pose={walk > 0 ? walkPose(ph) : { ra: 6, la: -4 }} face={km > 0.5 ? "smile" : "neutral"} turn={0.6} />
    </Scene>
  );
};

export const D3_SHOTS: Shot[] = [
  { a: A3, R: D3Awake }, { a: D3_B, R: D3Mind }, { a: D3_C, R: D3Clock }, { a: D3_D, R: D3Reach }, { a: D3_E, R: D3Brain }, { a: D3_F, R: D3Wave }, { a: D3_G, R: D3Pass },
  { a: A7, R: D7Dawn }, { a: D7_B, R: D7Energy }, { a: D7_C, R: D7Early }, { a: D7_D, R: D7Run }, { a: D7_E, R: D7Chart }, { a: D7_F, R: D7Fork },
];
void win; void INQ; void FA;
