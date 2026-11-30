import React from "react";
import { Scene, Bedroom, Char, Phone, Blanket, Head, Zzz, Tx, C, FT, POSE, ramp, lerp, zlerp, wob, hash, cue, LS, LE, IO, OUT, BACK, SINE, LIN, INQ, charPts, Pose, Face } from "./kit";

/* DAY 1 · the hook: shame on the bed edge → phone off → into the drawer, «دیگه هرگز.» → the camera pulls back:
   the same room, the same promise, hundreds of times → asleep, sure it won't happen again. */
export const S = 2.2, SEAT = 770;
const ME = { s: S, dir: -1 };

/* empty bed: a folded blanket at the foot */
const BedCover: React.FC = () => (
  <g>
    <path d="M1130 770 C1140 744 1240 738 1400 742 L1410 792 L1128 792 Z" fill="url(#l-blanket)" stroke="#45547f" strokeWidth={2} />
    <path d="M1150 752 C1220 746 1320 746 1396 750" stroke="#5a6a99" strokeWidth={2} fill="none" opacity={0.6} />
  </g>
);

/* s1a · sitting on the bed edge, the phone lighting the face */
const D1Sit: React.FC<{ t: number }> = ({ t }) => {
  const dis = cue(1, "انزجار");
  const drop = ramp(t, cue(1, "تمام"), cue(1, "وجودت") + 0.5);
  const pose: Pose = { ...POSE.sit, lean: 8 + 6 * drop, head: 10 + 14 * drop, ra: 16, re: 66, la: 64, le: 28 };
  const face: Face = t < dis ? "tired" : drop > 0.55 ? "sad" : "disgust";
  const fl = 0.78 + 0.12 * Math.sin(t * 7.3) + 0.07 * Math.sin(t * 13.1);
  return (
    <Scene cx={lerp(1020, 990, ramp(t, 0, A_PHONE, SINE))} cy={lerp(620, 600, ramp(t, 0, A_PHONE, SINE))} z={lerp(1.2, 1.45, ramp(t, 0, A_PHONE, SINE))}>
      <Bedroom mood="night" t={t} clock="00:12" />
      <BedCover />
      <Char x={990} y={SEAT + 76 * S + Math.sin(t * 2.1) * 1.4} {...ME} pose={pose} face={face} turn={0.8} look={[3, 3]} glow={fl} blink={win1(t, 2.95)}
        hold={<Phone w={19} rot={24} dark glow={fl} />} />
    </Scene>
  );
};
const win1 = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.08);

/* s1b · close-up: thumb scrolling, the screen goes black on «کنار» */
const BigPhone: React.FC<{ on: number; scroll: number }> = ({ on, scroll }) => {
  const w = 300, h = 615, x0 = -150, y0 = -660;
  return (
    <g>
      <ellipse cx={-60} cy={-30} rx={200} ry={150} fill={C.meSh} />
      <ellipse cx={-70} cy={-40} rx={186} ry={136} fill={C.me} />
      <rect x={x0} y={y0} width={w} height={h} rx={44} fill="#121215" stroke="#3a3a42" strokeWidth={5} />
      <clipPath id="v65-bp"><rect x={x0 + 14} y={y0 + 14} width={w - 28} height={h - 28} rx={32} /></clipPath>
      <g clipPath="url(#v65-bp)">
        <rect x={x0} y={y0} width={w} height={h} fill="#08080a" />
        <g opacity={on}>
          {/* the site from the reference: «Video» + orange «Hub», a dark grid of blurred thumbnails (nothing explicit) */}
          <rect x={x0} y={y0} width={w} height={h} fill="#0c0c0e" />
          {Array.from({ length: 14 }, (_, i) => {
            const col = i % 2, row = Math.floor(i / 2), P = 7 * 118;
            const yy = y0 + 160 + (((row * 118 - scroll) % P) + P) % P - 118, xx = x0 + 22 + col * 132;
            return (
              <g key={i}>
                <rect x={xx} y={yy} width={124} height={76} rx={8} fill="#2a2a2f" />
                <ellipse cx={xx + 62 + (hash(i) - 0.5) * 30} cy={yy + 44} rx={26} ry={20} fill="#4a4442" filter="url(#f-blur6)" />
                <rect x={xx} y={yy + 84} width={124 * (0.6 + 0.3 * hash(i + 3))} height={8} rx={4} fill="#3a3a40" />
                <rect x={xx} y={yy + 97} width={50} height={7} rx={3.5} fill="#2c2c32" />
              </g>
            );
          })}
          <rect x={x0} y={y0} width={w} height={156} fill="#0c0c0e" />
          <text x={x0 + 34} y={y0 + 52} fontFamily="Inter" fontWeight={600} fontSize={16} fill="#e8e8e8">1:07</text>
          <text x={x0 + 40} y={y0 + 106} fontFamily="Inter" fontWeight={800} fontSize={34} fill="#ffffff">Video</text>
          <rect x={x0 + 150} y={y0 + 76} width={78} height={42} rx={8} fill="#FF9000" />
          <text x={x0 + 189} y={y0 + 106} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={32} fill="#000000">Hub</text>
          {[0, 1, 2, 3].map((i) => <rect key={i} x={x0 + 26 + i * 64} y={y0 + 130} width={56} height={16} rx={8} fill={i === 0 ? "#FF9000" : "#2a2a30"} />)}
        </g>
      </g>
      <rect x={-40} y={y0 + 24} width={80} height={20} rx={10} fill="#0a0a0c" />
      {[0, 1, 2].map((i) => <rect key={i} x={112} y={-452 + i * 78} width={86} height={74} rx={36} fill={C.me} stroke={C.meSh} strokeWidth={3} />)}
      <path d="M-175 -70 C-196 -210 -160 -300 -112 -338" stroke={C.meSh} strokeWidth={78} strokeLinecap="round" fill="none" />
      <path d="M-175 -70 C-196 -210 -160 -300 -112 -338" stroke={C.me} strokeWidth={70} strokeLinecap="round" fill="none" />
    </g>
  );
};
const D1Phone: React.FC<{ t: number }> = ({ t }) => {
  const a = A_PHONE, off = cue(1, "کنار") + 0.12;
  const on = 1 - ramp(t, off, off + 0.12, LIN);
  const low = ramp(t, cue(1, "میذاری") + 0.1, cue(1, "میذاری") + 0.6, IO);
  const scroll = Math.min(t, off) * 120 + Math.min(1, Math.max(0, t - a) * 2) * 30 * Math.sin(Math.min(t, off) * 3);
  return (
    <Scene>
      <circle cx={960} cy={560} r={760} fill="url(#r-warm)" opacity={on} />
      <g transform={`translate(${960 + low * 60} ${1050 + low * 380}) rotate(${-6 - low * 12}) scale(${lerp(1, 1.06, ramp(t, a, a + 1.4, SINE))})`}>
        <BigPhone on={on} scroll={scroll} />
      </g>
    </Scene>
  );
};

/* s1c + s1d · the drawer, the promise, then the pull-back over the grid of identical rooms */
const T_OPEN = cue(1, "میذاری") + 0.42, T_DROP = T_OPEN + 0.44, T_CLOSE = T_OPEN + 0.8, T_UP = T_OPEN + 1.12;
const T_TXT = cue(1, "دیگه"), T_PUMP = cue(2, "انگیزه");
const T_CAM = cue(2, "اما") - 0.35, T_ZOOM = cue(2, "اما") + 0.25, T_ZEND = cue(2, "می‌کنی.") + 0.2, T_OUT = LE(2) + 0.05, T_D1E = LS(3);
const PW = 2000, PH = 1160;
const MEX = 905;
function drawerPose(t: number): { pose: Pose; turn: number; face: Face; hop: number } {
  const reach = ramp(t, T_OPEN - 0.2, T_OPEN + 0.2) * (1 - ramp(t, T_UP, T_UP + 0.45));
  const push = ramp(t, T_CLOSE, T_CLOSE + 0.25);
  const pump = ramp(t, T_PUMP, T_PUMP + 0.3, BACK) * (1 - ramp(t, T_CAM - 0.35, T_CAM + 0.05));
  const pose: Pose = {
    lean: 20 * reach, head: 6 * reach - 4 * pump,
    ra: lerp(lerp(5, 62 + 12 * push, reach), 128, pump), re: lerp(lerp(8, 18 - 14 * push, reach), 38, pump),
    la: lerp(-6, -14, reach), le: 8,
  };
  const face: Face = t < cue(1, "قول") ? "sad" : "determined";
  return { pose, turn: lerp(0.72, 0.12, ramp(t, T_UP, T_UP + 0.45)), face, hop: Math.sin(Math.PI * ramp(t, T_PUMP, T_PUMP + 0.36, LIN)) * 14 };
}
/** one grid room in its final state (standing, the promise above the head); k = per-room seed */
/** `day` 0..1: the room flips to morning, «روز ۳۰», a smile (the ending callback) */
export const Room: React.FC<{ t: number; k: number; lite?: boolean; label: number; day?: number }> = ({ t, k, lite, label, day = 0 }) => {
  const b = (t + hash(k) * 3) % 3.1;
  const on = day > 0.5;
  const pop = 1 + 0.12 * Math.sin(Math.PI * Math.min(1, day));
  return (
    <g>
      <Bedroom mood={on ? "warm" : "night"} t={t + k} clock={on ? "07:30" : "00:12"} lite={lite} curtain={on ? 1 : 0} />
      <BedCover />
      <Char x={MEX} y={860 + Math.sin(t * 2 + k) * 1.2} {...ME} pose={{ head: (hash(k + 7) - 0.5) * 8 }} face={on ? "smile" : "determined"} turn={0.12 + 0.1 * hash(k + 3)} blink={Math.max(0, 1 - Math.abs(b - 0.2) / 0.08)} />
      {!on && <Vow x={MEX} y={352} k={1} />}
      <g transform={`translate(960 74) scale(${pop}) translate(-960 -74)`}>
        <Tx x={960} y={92} size={54} font={FT} w={400} op={label} c={on ? C.gold : C.text}>{on ? "روز ۳۰" : "روز ۱"}</Tx>
      </g>
    </g>
  );
};
export { Vow, BedCover, MEX, PW, PH };
const Vow: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k}) rotate(-4)`} opacity={k}>
    <Tx x={0} y={0} size={42} w={600}>دیگه هرگز.</Tx>
  </g>
);
const D1Drawer: React.FC<{ t: number }> = ({ t }) => {
  const { pose, turn, face, hop } = drawerPose(t);
  const drawer = ramp(t, T_OPEN, T_OPEN + 0.3) * (1 - ramp(t, T_CLOSE, T_CLOSE + 0.28));
  const held = t < T_DROP;
  const fall = ramp(t, T_DROP, T_DROP + 0.3, INQ);
  const dp0 = drawerPose(T_DROP), ph0 = charPts(MEX, 860, S, -1, dp0.pose, dp0.turn).hand;
  const dOff = [-6 * drawer, 22 * drawer];
  const fallen = !held ? (
    <g transform={`translate(${lerp(ph0[0], 722, fall) - dOff[0]} ${lerp(ph0[1], 778, fall) - dOff[1]}) rotate(${lerp(-60, -90, fall)})`}><Phone w={42} dark glow={0} /></g>
  ) : undefined;
  const txt = ramp(t, T_TXT, T_TXT + 0.35, BACK);
  // camera: medium on the nightstand → the room → pull back over the grid
  const c1 = ramp(t, T_CAM, T_ZOOM, IO);
  const zk = ramp(t, T_ZOOM, T_ZEND, IO);
  const z = c1 < 1 ? lerp(1.32, 1, c1) : zlerp(1, 0.075, zk);
  const cx = lerp(830, 960, c1), cy = lerp(620, 540, c1);
  const label = ramp(t, T_ZOOM - 0.06, T_ZOOM);
  const op = 1 - ramp(t, T_OUT, T_D1E);
  // visible grid rooms
  const rooms: React.ReactNode[] = [];
  if (z < 0.999) {
    const vx0 = cx - 960 / z, vx1 = cx + 960 / z, vy0 = cy - 540 / z, vy1 = cy + 540 / z;
    for (let i = Math.floor(vx0 / PW) - 1; i <= Math.ceil(vx1 / PW); i++)
      for (let j = Math.floor(vy0 / PH) - 1; j <= Math.ceil(vy1 / PH); j++) {
        if (i === 0 && j === 0) continue;
        const x = i * PW, y = j * PH;
        if (x + 1920 < vx0 || x > vx1 || y + 1080 < vy0 || y > vy1) continue;
        rooms.push(
          <g key={`${i}_${j}`} transform={`translate(${x} ${y})`}>
            <g clipPath="url(#v65-room)"><Room t={t} k={i * 31 + j * 17} lite label={1} /></g>
            <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#2a2c35" strokeWidth={8} />
          </g>,
        );
      }
  }
  return (
    <Scene cx={cx} cy={cy} z={z} op={op} bg="#050506">
      <clipPath id="v65-room"><rect x={0} y={0} width={1920} height={1080} /></clipPath>
      {rooms}
      <g clipPath={z < 0.999 ? "url(#v65-room)" : undefined}>
        <Bedroom mood="night" t={t} clock="00:12" drawer={drawer} inDrawer={fallen} lite={z < 0.5} />
        <BedCover />
        <Char x={MEX} y={860 - hop} {...ME} pose={pose} face={face} turn={turn} hold={held ? <Phone w={19} rot={-80} dark glow={0} /> : undefined} />
        <Vow x={MEX} y={352} k={txt} />
        <Tx x={960} y={92} size={54} font={FT} w={400} op={label}>روز ۱</Tx>
      </g>
      {z < 0.999 && <rect x={0} y={0} width={1920} height={1080} fill="none" stroke="#2a2c35" strokeWidth={8} />}
    </Scene>
  );
};

/* s1e · asleep, sure of it */
const D1Sleep: React.FC<{ t: number }> = ({ t }) => {
  const sl = cue(3, "می‌خوابی");
  const close = ramp(t, sl, sl + 0.35);
  const face: Face = close > 0.5 ? "closed" : t > cue(3, "آسون") ? "smile" : "neutral";
  return (
    <Scene cx={lerp(1180, 1210, ramp(t, T_D1E, LE(3) + 0.6, SINE))} cy={690} z={lerp(1.42, 1.62, ramp(t, T_D1E, LE(3) + 0.6, SINE))} op={ramp(t, T_D1E, T_D1E + 0.35)}>
      <Bedroom mood="night" t={t} clock="00:47" />
      <g transform={`matrix(0 ${-S} ${-S} 0 1432 712)`}>
        <Head face={face} turn={0.5} look={[0, -1]} blink={0} col={{ f: C.me, sh: C.meSh, ink: C.ink }} v="me" />
      </g>
      <Blanket lift={Math.sin(t * 1.6) * 2} />
      <Zzz x={1440} y={600} t={t} op={ramp(t, sl + 0.4, sl + 0.9)} />
    </Scene>
  );
};

export const A_PHONE = cue(1, "گوشیت") - 0.05;
export const D1_SHOTS: { a: number; R: React.FC<{ t: number }> }[] = [
  { a: -1, R: D1Sit },
  { a: A_PHONE, R: D1Phone },
  { a: T_OPEN, R: D1Drawer },
  { a: T_D1E, R: D1Sleep },
];
/** the HTML day label hides while the grid shows its own labels */
export const d1HideLabel = (t: number) => t > T_ZOOM - 0.04 && t < T_D1E + 0.1;
void wob; void OUT;
