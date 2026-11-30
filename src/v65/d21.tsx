import React from "react";
import { Scene, Bedroom, Char, Head, Phone, Brain, Tx, C, FT, MOOD, POSE, ramp, lerp, zlerp, clamp, wob, hash, cue, LS, LE, IO, OUT, BACK, SINE, LIN, walkPose, walkBob, charPts, Face, Pose } from "./kit";
import { Room, Vow, BedCover, MEX, PW, PH } from "./d1";

type Shot = { a: number; R: React.FC<{ t: number }> };
const S = 2.2;

/* ===================== DAY 21 · small pleasures come back ===================== */
const A21 = LS(21) - 0.5, D21_B = LS(22) - 0.05, D21_C = cue(22, "موسیقی") - 0.1, D21_D = cue(22, "می‌تونی") - 0.1, D21_E = cue(22, "اتفاق") - 0.1;

/* s21a · colour returns: curtains open on a warm afternoon; the shadow is a tiny puff that pops */
const D21Color: React.FC<{ t: number }> = ({ t }) => {
  const col = ramp(t, cue(21, "لذت‌های") - 0.2, cue(21, "برمی‌گردن", 0, true) + 0.3, IO);
  const cur = ramp(t, A21 + 0.3, cue(21, "برمی‌گردن") + 0.2, IO);
  const pop = ramp(t, cue(21, "ضعیف") - 0.1, cue(21, "ضعیف") + 0.35, OUT);
  return (
    <Scene cx={lerp(820, 860, ramp(t, A21, D21_B, SINE))} cy={590} z={1.18} filter={`saturate(${lerp(0.2, 1.05, col)})`}>
      <Bedroom mood="warm" t={t} clock="16:20" curtain={cur} sunY={380} />
      <Char x={620} y={860} s={S} dir={-1} pose={{ ra: lerp(150, 30, cur), re: 20, la: -4 }} face={col > 0.5 ? "smile" : "neutral"} turn={lerp(0.75, 0.3, col)} />
      <g opacity={1 - pop} transform={`translate(1640 860) scale(${0.55 * (1 - 0.6 * pop)}) translate(-1640 -860)`}>
        <Char x={1640} y={860} s={1} dir={-1} v="shadow" face="sad" turn={0.4} rim={0.4} op={0.6} />
      </g>
      {pop > 0 && pop < 1 && [0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return <circle key={i} cx={1640 + Math.cos(a) * 60 * pop} cy={760 + Math.sin(a) * 60 * pop} r={7 * (1 - pop)} fill="#3a3a44" />; })}
    </Scene>
  );
};

/* s21b · food tastes better */
const D21Food: React.FC<{ t: number }> = ({ t }) => {
  const cyc = ((t - D21_B) % 1.7) / 1.7;
  const up = Math.sin(Math.PI * clamp((cyc - 0.15) / 0.55));
  const pose: Pose = { ...POSE.sit, lean: 6, head: -4 * up, ra: lerp(70, 140, up), re: lerp(30, 70, up), la: 60, le: 40 };
  const face: Face = up > 0.6 ? "bliss" : cyc > 0.7 ? "bliss" : "smile";
  return (
    <Scene cx={960} cy={600} z={1.35}>
      <rect x={-500} y={-500} width={3000} height={1360} fill="#2b2320" />
      <rect x={-500} y={860} width={3000} height={700} fill="#17110e" />
      <line x1={-500} y1={860} x2={2500} y2={860} stroke="#463a33" strokeWidth={3} />
      <circle cx={1080} cy={420} r={330} fill="url(#r-warm)" opacity={0.75} />
      <line x1={1080} y1={-200} x2={1080} y2={360} stroke="#463a33" strokeWidth={4} />
      <path d="M1030 400 L1130 400 L1110 360 L1050 360 Z" fill="#f3c98d" />
      <rect x={720} y={784} width={140} height={14} rx={6} fill="#3a2e28" /><rect x={784} y={798} width={12} height={62} fill="#3a2e28" />
      <Char x={790} y={784 + 76 * 2.0} s={2.0} dir={1} pose={pose} face={face} turn={0.75} hold={<rect x={-4} y={-34} width={8} height={36} rx={4} fill="#cfc8b8" />} />
      <rect x={880} y={700} width={460} height={18} rx={6} fill="#4a3b31" />
      <rect x={900} y={718} width={14} height={142} fill="#3a2e28" /><rect x={1306} y={718} width={14} height={142} fill="#3a2e28" />
      <path d="M970 700 Q1030 748 1090 700 Z" fill="#e8e1d0" />
      <ellipse cx={1030} cy={700} rx={60} ry={9} fill="#d6a15c" />
      {[0, 1, 2].map((i) => <path key={i} d={`M${1006 + i * 22} 684 q10 -18 0 -34 q-10 -16 0 -34`} stroke={C.me} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.25 + 0.25 * Math.sin(t * 3 + i * 2)} transform={`translate(0 ${-((t * 18 + i * 9) % 18)})`} />)}
    </Scene>
  );
};

/* s21c · music hits deeper */
const D21Music: React.FC<{ t: number }> = ({ t }) => {
  const sway = Math.sin((t - D21_C) * 4.2);
  const pose: Pose = { lean: sway * 4, head: sway * 7, la: -8, ra: 10, le: 10, re: 10 };
  const hp = charPts(960, 870, S, 1, pose, 0.3).head;
  return (
    <Scene cx={960} cy={560} z={1.3}>
      <rect x={-500} y={-500} width={3000} height={2000} fill="#221c26" />
      <circle cx={960} cy={480} r={520} fill="url(#r-warm)" opacity={0.55} />
      <Char x={960} y={870} s={S} dir={1} pose={pose} face="bliss" turn={0.3} />
      <g transform={`translate(${hp[0]} ${hp[1]}) rotate(${sway * 7}) scale(${S})`}>
        <path d="M-33 -4 C-36 -46 36 -46 33 -4" stroke="#2a2a33" strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={-42} y={-12} width={16} height={28} rx={7} fill="#2a2a33" /><rect x={26} y={-12} width={16} height={28} rx={7} fill="#2a2a33" />
      </g>
      {Array.from({ length: 7 }, (_, i) => {
        const p = ((t - D21_C) * 0.45 + i / 7) % 1;
        const x = hp[0] + (i % 2 ? 1 : -1) * (110 + 90 * p) + wob(t + i, i) * 20, y = hp[1] + 40 - p * 300;
        return <g key={i} transform={`translate(${x} ${y}) scale(${1.2})`} opacity={Math.sin(Math.PI * p) * 0.9}><ellipse cx={-8} cy={14} rx={10} ry={7.5} fill={C.gold} transform="rotate(-20 -8 14)" /><path d="M1 12 L1 -22 Q12 -16 20 -24" stroke={C.gold} strokeWidth={4} fill="none" strokeLinecap="round" /></g>;
      })}
    </Scene>
  );
};

/* s21d · you can look people in the eye */
const D21Eyes: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, cue(22, "چشم‌های") - 0.3, cue(22, "چشم‌های") + 0.6, IO);
  const talk = Math.max(0, Math.sin((t - D21_D) * 11)) * (1 - ramp(t, D21_D + 1.0, D21_D + 1.3));
  const sit: Pose = { ...POSE.sit, la: 40, le: 50, ra: 50, re: 60, lean: 2 };
  return (
    <Scene cx={960} cy={lerp(620, 560, k)} z={lerp(1.15, 1.6, k)}>
      <defs><linearGradient id="v65-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2c5c" /><stop offset="1" stopColor="#f08a5d" /></linearGradient></defs>
      <rect x={-500} y={-500} width={3000} height={1360} fill="url(#v65-dusk)" />
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={-100 + i * 280} cy={800} rx={170} ry={120 + 40 * hash(i)} fill="#2a1f33" />)}
      <rect x={-500} y={860} width={3000} height={700} fill="#1a1420" />
      <rect x={1460} y={420} width={10} height={440} fill="#2a1f33" /><circle cx={1465} cy={418} r={70} fill="url(#r-warm)" /><circle cx={1465} cy={418} r={12} fill="#ffdca0" />
      <rect x={700} y={780} width={520} height={18} rx={6} fill="#4a3542" /><rect x={700} y={710} width={520} height={14} rx={6} fill="#4a3542" />
      <rect x={720} y={798} width={14} height={62} fill="#3a2a35" /><rect x={1186} y={798} width={14} height={62} fill="#3a2a35" />
      <Char x={820} y={784 + 76 * 2.0} s={2.0} dir={1} pose={sit} face={k > 0.3 ? "smile" : "neutral"} turn={0.9} look={[3, 0]} />
      <Char x={1100} y={784 + 76 * 2.0} s={2.0} dir={-1} v="friend" pose={sit} face="smile" turn={0.9} look={[3, 0]} mouth={talk * 0.6} />
    </Scene>
  );
};

/* s21e · nothing strange happened: you just took your brain back (it flies out of the dark phone into his head) */
const D21Back: React.FC<{ t: number }> = ({ t }) => {
  const e = LS(23) - 0.8;
  const f = ramp(t, cue(22, "مغزت") - 0.3, cue(22, "گرفتی") + 0.1, IO);
  const land = ramp(t, cue(22, "گرفتی"), cue(22, "گرفتی") + 0.4);
  const hp = charPts(1150, 1180, 3.4, -1, {}, 0.4).head;
  const sx = 520, sy = 820;
  const bx = lerp(sx, hp[0], f), by = lerp(sy - 60, hp[1], f) - Math.sin(Math.PI * f) * 180;
  return (
    <Scene cx={960} cy={560} z={lerp(1, 1.05, ramp(t, D21_E, e, SINE))}>
      <rect x={-500} y={-500} width={3000} height={2000} fill="#1d1816" />
      <circle cx={hp[0]} cy={hp[1]} r={420} fill="url(#r-gold)" opacity={0.25 + 0.5 * land} />
      <rect x={300} y={860} width={560} height={30} rx={10} fill="#2d2420" />
      <g transform={`translate(${sx} ${sy + 40}) rotate(-90)`}><Phone w={60} dark glow={0} /></g>
      <Char x={1150} y={1180} s={3.4} dir={-1} face={land > 0.3 ? "smile" : "neutral"} turn={0.45} look={[-2, 1]} pose={{ la: 0, ra: 0 }} />
      {f > 0 && f < 0.97 && <g transform={`translate(${bx} ${by}) scale(${lerp(0.18, 0.08, f)})`} opacity={1 - ramp(f, 0.7, 0.95, LIN)}>
        <circle r={340} fill="url(#r-gold)" /><Brain stroke={C.gold} fill="#2a2418" sw={10} />
      </g>}
    </Scene>
  );
};

/* ===================== DAY 30 · you hold the wheel ===================== */
const A30 = LS(24) - 0.5, D30_B = cue(24, "اون") - 0.1, D30_C = LS(25) - 0.05, D30_D = cue(25, "پس") - 0.1;
export const END_A = LE(25) + 0.3;

/* s30a · an ordinary morning: no miracle */
const D30Morning: React.FC<{ t: number }> = ({ t }) => {
  const st = ramp(t, A30 + 0.6, D30_B - 0.2, IO);
  return (
    <Scene cx={lerp(1000, 980, ramp(t, A30, D30_B, SINE))} cy={610} z={lerp(1.2, 1.3, ramp(t, A30, D30_B, SINE))}>
      <Bedroom mood="day" t={t} clock="07:05" curtain={1} sunY={330} />
      <BedCover />
      <Char x={990} y={770 + 76 * S} s={S} dir={-1} pose={{ ...POSE.sit, la: lerp(64, 170, st), le: lerp(28, -10, st), ra: lerp(34, 172, st), re: lerp(88, -10, st), lean: -4 }} face={st > 0.4 ? "bliss" : "neutral"} turn={0.5} />
    </Scene>
  );
};

/* a little car, side view, facing +x; driver + passenger in the back */
const Car: React.FC<{ t: number; back: number; push: number }> = ({ t, back, push }) => {
  const wr = t * 9;
  const wheel = (x: number) => <g transform={`translate(${x} 0) rotate(${(wr * 180) / Math.PI})`}><circle r={46} fill="#141418" /><circle r={20} fill="#55586a" /><rect x={-3} y={-20} width={6} height={40} fill="#141418" /></g>;
  return (
    <g>
      <path d="M-270 -30 C-270 -80 -250 -100 -200 -104 L-150 -110 C-110 -190 -60 -200 40 -200 C100 -200 140 -190 190 -116 L240 -104 C270 -96 282 -70 282 -40 L282 -20 C282 -4 270 0 256 0 L-250 0 C-264 0 -270 -10 -270 -30 Z" fill="#4c5a78" />
      <path d="M-130 -116 C-96 -176 -60 -184 -20 -184 L-20 -116 Z" fill="#8ea3c7" opacity={0.55} />
      <path d="M0 -116 L0 -184 C60 -184 110 -178 160 -116 Z" fill="#8ea3c7" opacity={0.55} />
      {/* passenger: the voice, small and quiet in the back */}
      <g opacity={back}><g transform="translate(-72 -146) scale(0.95)" filter="url(#f-red)"><Head face="smirk" turn={0.5} look={[2, 0]} blink={0} col={{ f: "#09090b", sh: "#060607", ink: "#ff5050" }} v="shadow" /></g></g>
      {/* driver */}
      <g transform="translate(64 -146) scale(1.05)"><Head face={push > 0.5 ? "smile" : "neutral"} turn={0.8} look={[2, 0]} blink={0} col={{ f: C.me, sh: C.meSh, ink: C.ink }} v="me" /></g>
      <path d="M118 -96 L150 -130" stroke="#2a2a33" strokeWidth={8} strokeLinecap="round" />
      <ellipse cx={148} cy={-128} rx={7} ry={22} fill="none" stroke="#2a2a33" strokeWidth={6} />
      <circle cx={140} cy={-112} r={9} fill={C.me} />
      <rect x={-20} y={-116} width={8} height={116} fill="#3e4a64" />
      <rect x={250} y={-70} width={30} height={16} rx={6} fill="#ffe1a8" />
      {wheel(-160)}{wheel(170)}
    </g>
  );
};
const D30Car: React.FC<{ t: number }> = ({ t }) => {
  const x = (t - D30_B) * 520;
  const push = ramp(t, cue(24, "کنترل") - 0.3, cue(24, "کنترل") + 0.6, IO);
  const mutter = ramp(t, cue(24, "هنوز") - 0.2, cue(24, "هنوز") + 0.2);
  const off = (sp: number, per: number) => ((x * sp) % per + per) % per;
  return (
    <Scene cx={lerp(960, 1010, push)} cy={lerp(600, 690, push)} z={lerp(1, 1.75, push)}>
      <defs><linearGradient id="v65-sunrise" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f5788" /><stop offset="1" stopColor="#f4c08a" /></linearGradient></defs>
      <rect x={-500} y={-300} width={3000} height={1160} fill="url(#v65-sunrise)" />
      <circle cx={1500} cy={700} r={300} fill="url(#r-sun)" /><circle cx={1500} cy={700} r={60} fill="#fff1cf" />
      {Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={i * 320 - off(0.2, 320) - 200} cy={860} rx={220} ry={90 + 50 * hash(i)} fill="#41507a" opacity={0.7} />)}
      <rect x={-500} y={860} width={3000} height={500} fill="#262a36" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 200 - off(1, 200) - 200} y={958} width={100} height={10} rx={5} fill="#e9dcbc" opacity={0.6} />)}
      <g transform={`translate(900 ${905 + Math.sin(t * 13) * 1.5})`}><Car t={t} back={1} push={push} /></g>
      {[0, 1, 2].map((i) => { const p = ((t * 0.9 + i / 3) % 1); return <path key={i} d={`M${780 - p * 60} ${700 - p * 50} q8 -8 16 0 t16 0`} stroke={C.red} strokeWidth={4} fill="none" strokeLinecap="round" opacity={mutter * (1 - p) * 0.8 * (1 - 0.7 * push)} />; })}
    </Scene>
  );
};

/* s30c · day 30 is not a finish line: the banner turns from «پایان» to «شروع» and he walks on */
const D30Line: React.FC<{ t: number }> = ({ t }) => {
  const cross = ramp(t, cue(25, "نیست") - 0.1, cue(25, "نیست") + 0.3);
  const flip = ramp(t, cue(25, "اولین") - 0.15, cue(25, "اولین") + 0.25, IO);
  const x = 560 + (t - D30_C) * 150;
  const ph = (t - D30_C) * 6.3;
  const proud = ramp(t, cue(25, "کنترل") - 0.2, cue(25, "کنترل") + 0.3, BACK) * (1 - ramp(t, D30_D - 0.5, D30_D));
  return (
    <Scene cx={lerp(960, 1080, ramp(t, D30_C, D30_D, SINE))} cy={580} z={1}>
      <defs><linearGradient id="v65-sunrise2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f5788" /><stop offset="1" stopColor="#f4c08a" /></linearGradient></defs>
      <rect x={-500} y={-300} width={3000} height={1160} fill="url(#v65-sunrise2)" />
      <circle cx={1780} cy={760} r={380} fill="url(#r-sun)" /><circle cx={1780} cy={760} r={70} fill="#fff1cf" />
      <rect x={-500} y={860} width={3000} height={500} fill="#262a36" />
      <path d="M-500 900 L2500 900" stroke="#e9dcbc" strokeWidth={5} strokeDasharray="60 50" opacity={0.5} />
      <rect x={1000} y={520} width={12} height={340} fill="#e9dcbc" /><rect x={1300} y={520} width={12} height={340} fill="#e9dcbc" />
      <g transform={`translate(1156 560) scale(1 ${Math.abs(Math.cos(Math.PI * flip)) + 0.02})`}>
        <rect x={-150} y={-36} width={300} height={72} rx={8} fill={flip < 0.5 ? "#e9dcbc" : C.gold} />
        <Tx x={0} y={18} size={48} font={FT} w={400} c="#262a36">{flip < 0.5 ? "پایان" : "شروع"}</Tx>
        {flip < 0.5 && <line x1={-70} y1={-4} x2={-70 + 140 * cross} y2={-4} stroke={C.red} strokeWidth={8} strokeLinecap="round" />}
      </g>
      <Char x={x} y={860 + walkBob(ph)} s={1.9} dir={1} pose={proud > 0.02 ? { ...walkPose(ph, 1 - proud), ra: lerp(walkPose(ph).ra ?? 0, 130, proud), re: lerp(18, 38, proud) } : walkPose(ph)} face={proud > 0.3 ? "determined" : "smile"} turn={0.6} />
    </Scene>
  );
};

/* s30d · if today is your day 1: the night room, then the grid where every room turns to «روز ۳۰» */
const D30Grid: React.FC<{ t: number }> = ({ t }) => {
  const a = D30_D, h = cue(25, "همه"), w0 = cue(25, "رسیدن") - 0.2;
  const zk = ramp(t, h - 0.2, LE(25) + 0.2, IO);
  const z = zlerp(1.0, 0.085, zk), cx = 960, cy = 540;
  const fin = ramp(t, a, a + 0.4);
  const rooms: React.ReactNode[] = [];
  const vx0 = cx - 960 / z, vx1 = cx + 960 / z, vy0 = cy - 540 / z, vy1 = cy + 540 / z;
  for (let i = Math.floor(vx0 / PW) - 1; i <= Math.ceil(vx1 / PW); i++)
    for (let j = Math.floor(vy0 / PH) - 1; j <= Math.ceil(vy1 / PH); j++) {
      const x = i * PW, y = j * PH;
      if (x + 1920 < vx0 || x > vx1 || y + 1080 < vy0 || y > vy1) continue;
      const dist = Math.hypot(i, j);
      const day = clamp((t - (w0 + dist * 0.16)) / 0.35);
      rooms.push(
        <g key={`${i}_${j}`} transform={`translate(${x} ${y})`}>
          <g clipPath="url(#v65-room2)"><Room t={t} k={i * 31 + j * 17} lite={i !== 0 || j !== 0 || z < 0.5} label={1} day={day} /></g>
          <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#2a2c35" strokeWidth={8} />
        </g>,
      );
    }
  return (
    <Scene cx={cx} cy={cy} z={z} bg="#050506" op={fin}>
      <clipPath id="v65-room2"><rect x={0} y={0} width={1920} height={1080} /></clipPath>
      {rooms}
    </Scene>
  );
};

export const D21_SHOTS: Shot[] = [
  { a: A21, R: D21Color }, { a: D21_B, R: D21Food }, { a: D21_C, R: D21Music }, { a: D21_D, R: D21Eyes }, { a: D21_E, R: D21Back },
  { a: A30, R: D30Morning }, { a: D30_B, R: D30Car }, { a: D30_C, R: D30Line }, { a: D30_D, R: D30Grid },
];
void Vow; void BedCover; void MEX; void MOOD; void LIN; void BACK;
