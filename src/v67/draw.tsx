import React from "react";
import { GOLD, Person, Face, ik, rnd } from "./base";

// v67 drawings (all vector, side views, toe/head toward -x unless flipped):
// the modern red stiletto (the familiar object of the hook), the Safavid riding boot with its thick tall heel,
// the galloping horse with a Qizilbash rider who can stand in the stirrups, the stirrup lock close-up, bow, arrows, sword.

/** today's red stiletto pump, ~390×200, ground at y = 100, toe at x ≈ -192, needle heel at x ≈ 146 */
export const Stiletto: React.FC<{ t: number; gloss?: number }> = ({ t, gloss = 1 }) => {
  const sh = ((t * 0.35) % 1) * 520 - 260;
  return (
    <g>
      <defs>
        <clipPath id="v67stc"><path d="M-192,94 C-190,70 -160,58 -120,56 C-95,55 -75,54 -62,52 C-10,40 90,-30 150,-74 L160,-70 C162,-50 160,-30 154,-24 C90,10 0,70 -70,98 C-120,104 -180,104 -192,94 Z" /></clipPath>
      </defs>
      <ellipse cx={-10} cy={104} rx={190} ry={9} fill="rgba(0,0,0,.4)" />
      {/* needle heel */}
      <path d="M126,-20 L158,-24 L151,94 L143,98 L139,94 Z" fill="#7A0A14" stroke="#3a0408" strokeWidth={2} />
      <path d="M140,92 L152,92 L151,100 L141,100 Z" fill="#111" />
      <path d="M134,-14 L146,-16 L144,80" stroke="rgba(255,190,190,.45)" strokeWidth={3} fill="none" />
      {/* inner lining seen through the opening */}
      <path d="M-62,52 C-10,40 90,-30 150,-74 C110,-40 20,20 -60,62 Z" fill="#E9C9A8" />
      {/* the shoe */}
      <path d="M-192,94 C-190,70 -160,58 -120,56 C-95,55 -75,54 -62,52 C-10,40 90,-30 150,-74 L160,-70 C162,-50 160,-30 154,-24 C90,10 0,70 -70,98 C-120,104 -180,104 -192,94 Z"
        fill="url(#v67red)" stroke="#4a040c" strokeWidth={2.4} strokeLinejoin="round" />
      <g clipPath="url(#v67stc)">
        <rect x={sh} y={-100} width={40} height={240} fill="rgba(255,255,255,.22)" transform={`skewX(-24)`} opacity={gloss} />
      </g>
      {/* gloss */}
      <path d="M-178,82 C-170,66 -146,62 -118,62" stroke="rgba(255,255,255,.75)" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M-40,48 C20,30 90,-20 140,-58" stroke="rgba(255,255,255,.4)" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {/* sole edge */}
      <path d="M154,-24 C90,10 0,70 -70,98 C-120,104 -180,104 -192,94" stroke="#2a0206" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** the Safavid riding boot: knee-high red-brown leather, upturned toe, gold cuff and stitching, a thick tall block heel; ground y = 100 */
export const Boot: React.FC<{ t: number; mud?: number }> = ({ t, mud = 0 }) => (
  <g>
    <ellipse cx={-50} cy={104} rx={170} ry={9} fill="rgba(0,0,0,.4)" />
    {/* heel block (the star of the story) */}
    <path d="M14,56 L86,50 L90,100 L22,100 Z" fill="#4a2410" stroke="#1e0c04" strokeWidth={2.4} />
    {[30, 50, 70].map((x) => <circle key={x} cx={x} cy={92} r={2.6} fill="#C9A060" />)}
    <path d="M18,64 L88,58" stroke="rgba(255,220,170,.25)" strokeWidth={3} />
    {/* boot */}
    <path d="M-30,-270 L70,-280 C74,-180 72,-90 76,10 L82,54 C20,60 -40,86 -70,94 C-120,100 -160,98 -178,88 C-196,82 -206,66 -200,50 C-170,62 -120,50 -80,20 C-55,0 -42,-30 -38,-90 Z"
      fill="url(#v67leather)" stroke="#2a0e04" strokeWidth={2.6} strokeLinejoin="round" />
    {/* cuff + stitching + toe tip */}
    <path d="M-31,-262 L70,-272 L71,-238 L-33,-228 Z" fill="url(#v67g)" stroke="#6b3d10" strokeWidth={1.6} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${-26 + i * 12},${-236 - i * 1.2} l6,-14 l6,14`} stroke="#6b3d10" strokeWidth={1.6} fill="none" />)}
    <path d="M10,-228 C14,-150 14,-80 18,0" stroke="#E8C070" strokeWidth={2.4} strokeDasharray="7 7" fill="none" opacity={0.85} />
    <path d="M-60,40 C-100,66 -150,74 -188,70" stroke="#E8C070" strokeWidth={2.4} strokeDasharray="7 7" fill="none" opacity={0.85} />
    {[[-10, -170], [26, -120], [-6, -60], [30, -20]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r={7} fill="none" stroke="#E8C070" strokeWidth={2} /><circle r={2.4} fill="#E8C070" /></g>)}
    <path d="M-200,50 C-206,40 -200,30 -192,32" stroke="#2a0e04" strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M60,-250 C62,-170 60,-80 64,0" stroke="rgba(255,230,200,.28)" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M82,54 C20,60 -40,86 -70,94 C-120,100 -160,98 -178,88" stroke="#1e0c04" strokeWidth={5} fill="none" />
    {mud > 0.01 && [[-150, 84], [-110, 90], [-60, 80], [40, 70], [-20, 40]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={10 + 6 * rnd(i)} ry={5} fill="#3a2816" opacity={0.7 * mud} />)}
    {t < -1 && null}
  </g>
);

/** a curved Persian sword (shamshir), hilt at (0,0), blade toward -y */
export const Sword: React.FC = () => (
  <g>
    <path d="M-3,-6 C-8,-60 -2,-110 26,-150 C8,-108 6,-60 5,-6 Z" fill="url(#v67steel)" stroke="#3a3e44" strokeWidth={1.4} />
    <rect x={-12} y={-8} width={24} height={6} rx={2} fill={GOLD} stroke="#6b3d10" strokeWidth={1} />
    <rect x={-3} y={-2} width={6} height={22} rx={2} fill="#3a1a0a" />
    <circle cx={0} cy={22} r={4} fill={GOLD} />
  </g>
);
/** a recurve bow held in the middle (0,0), string toward +x */
export const Bow: React.FC<{ draw?: number }> = ({ draw = 0 }) => (
  <g>
    <path d="M6,-64 C-14,-54 -12,-20 -4,0 C-12,20 -14,54 6,64" stroke="#5A2E12" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M6,-64 C2,-70 10,-72 12,-66 M6,64 C2,70 10,72 12,66" stroke="#E8C070" strokeWidth={3} fill="none" />
    <path d={`M8,-64 L${8 + 30 * draw},0 L8,64`} stroke="#F4EEE2" strokeWidth={1.6} fill="none" />
  </g>
);
export const Arrow: React.FC<{ x: number; y: number; rot?: number; s?: number; o?: number }> = ({ x, y, rot = 0, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M0,0 L70,0" stroke="#C8A070" strokeWidth={3} />
    <path d="M-12,0 L2,-6 L2,6 Z" fill="#B8BEC6" stroke="#4a4e54" strokeWidth={1} />
    <path d="M58,0 L74,-8 L70,0 L74,8 Z" fill="#E8E2D6" />
    <path d="M0,0 L-40,0" stroke="rgba(255,236,200,.35)" strokeWidth={2} />
  </g>
);

/** the galloping horse (bay, saddle cloth) with a Qizilbash rider; local origin = middle of the horse's body, hooves near y = 150.
 *  stand 0..1: the rider rises from the saddle to full height in the stirrups; shoot 0..1: bow arm + arrows; sword 0..1: blade up and slashing */
export const HorseRider: React.FC<{ t: number; speed?: number; stand?: number; shoot?: number; slash?: number; still?: number; lockGlow?: number }> = ({ t, speed = 1, stand = 0, shoot = 0, slash = 0, still = 0, lockGlow = 0 }) => {
  const ph = t * 11 * speed;
  const run = 1 - still;
  const bob = 7 * Math.sin(2 * ph) * run;
  const L1 = 60, L2 = 64;
  const legs = (x: number, y: number, off: number, front: boolean, col: string, k: string) => {
    const p = ph + off;
    const a1 = (front ? -28 * Math.sin(p) : 26 * Math.sin(p + 1.8)) * run;
    const a2 = a1 + (front ? 55 * Math.max(0, Math.sin(p + 1.2)) : -50 * Math.max(0, Math.sin(p + 0.6))) * run;
    const r = Math.PI / 180;
    const kx = x + Math.sin(a1 * r) * L1, ky = y + Math.cos(a1 * r) * L1;
    const fx = kx + Math.sin(a2 * r) * L2, fy = ky + Math.cos(a2 * r) * L2;
    return (
      <g key={k}>
        <path d={`M${x},${y} L${kx},${ky} L${fx},${fy}`} stroke={col} strokeWidth={front ? 17 : 19} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M${fx - 9},${fy - 2} L${fx + 9},${fy - 2} L${fx + 10},${fy + 9} L${fx - 10},${fy + 9} Z`} fill="#1a120c" transform={`rotate(${a2} ${fx} ${fy})`} />
      </g>
    );
  };
  // the stirrup hangs under the saddle; the rider's foot sits in it
  const ST = { x: -10, y: 48 };
  const sc = 1.0;
  const hip = { x: 6 - 8 * stand, y: -52 - 34 * stand };
  const hipL = { x: -14, y: -4 }, hipR = { x: 14, y: -4 };
  const foot = { x: (ST.x - hip.x) / sc, y: (ST.y - 12 - hip.y) / sc };
  const [l1a, l1b] = ik(hipL, foot, 62, 60, -1);
  const [l2a, l2b] = ik(hipR, { x: foot.x + 6, y: foot.y }, 62, 60, -1);
  const draw = shoot > 0.01 ? 0.5 + 0.5 * Math.sin(t * 22) : 0;
  const pose = {
    lean: -14 * (1 - stand) + 4 * Math.sin(ph) * 0.3,
    aL: shoot > 0.01 ? ([-90, -90] as [number, number]) : ([-60, -20] as [number, number]),
    aR: slash > 0.01 ? ([180 - 60 * Math.sin(t * 9) * slash, 170 - 80 * Math.sin(t * 9) * slash] as [number, number]) : shoot > 0.01 ? ([-80 + 30 * draw, -20 + 60 * draw] as [number, number]) : ([-40, -10] as [number, number]),
    lL: [l1a, l1b] as [number, number], lR: [l2a, l2b] as [number, number], legLen: [62, 60] as [number, number],
  };
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* far legs */}
      {legs(-80, 20, 0.6, true, "#4A2A18", "fl")}
      {legs(92, 14, 0.6, false, "#4A2A18", "bl")}
      {/* tail */}
      <path d={`M116,-22 C150,${-10 + 10 * Math.sin(ph)} 168,${20 + 12 * Math.sin(ph + 1)} 160,${54 + 10 * Math.sin(ph + 2)} C148,${30 + 8 * Math.sin(ph)} 134,${6} 112,-6 Z`} fill="#2A1A10" />
      {/* body, neck, head */}
      <ellipse cx={0} cy={0} rx={128} ry={52} fill="#7A4A2A" stroke="#3a200e" strokeWidth={2} />
      <path d="M-84,-26 C-108,-70 -124,-112 -136,-146 L-104,-156 C-92,-116 -66,-74 -36,-44 Z" fill="#7A4A2A" stroke="#3a200e" strokeWidth={2} />
      <path d="M-136,-146 C-158,-156 -186,-134 -206,-100 C-213,-88 -200,-78 -188,-84 C-168,-96 -150,-112 -104,-156 Z" fill="#7A4A2A" stroke="#3a200e" strokeWidth={2} />
      <path d="M-124,-152 L-118,-178 L-108,-154 Z" fill="#5A341C" stroke="#3a200e" strokeWidth={1.4} />
      <circle cx={-158} cy={-126} r={4} fill="#120a04" />
      <path d="M-200,-92 C-196,-96 -190,-94 -192,-88" stroke="#120a04" strokeWidth={2} fill="none" />
      {Array.from({ length: 7 }, (_, i) => { const u = i / 6; const x = -106 + 70 * u, y = -152 + 106 * u; return <path key={i} d={`M${x},${y} q${14 + 6 * Math.sin(ph + i)},${4} ${22},${16}`} stroke="#2A1A10" strokeWidth={8} strokeLinecap="round" fill="none" />; })}
      <path d="M-150,-120 L-112,-150 M-150,-120 L-40,-48" stroke="#3a1a08" strokeWidth={2.4} fill="none" />
      <path d="M-30,30 C0,40 50,40 90,26" stroke="rgba(0,0,0,.18)" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* saddle cloth */}
      <path d="M-56,-50 Q0,-60 56,-48 L62,14 Q0,26 -62,16 Z" fill="#9E2A1E" stroke="#E8C070" strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-58 + i * 10.6},${16 + 2 * Math.sin(i)} l0,10`} stroke="#E8C070" strokeWidth={3} />)}
      <path d="M-40,-54 Q0,-70 40,-52" stroke="#4a2410" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* near legs */}
      {legs(-70, 24, 0, true, "#6A3E22", "fr")}
      {legs(84, 20, 0, false, "#6A3E22", "br")}
      {/* stirrup strap + stirrup (glows on the lock) */}
      <path d={`M-4,-40 L${ST.x},${ST.y - 4}`} stroke="#3a200e" strokeWidth={4} />
      {lockGlow > 0.01 && <circle cx={ST.x} cy={ST.y} r={26 + 6 * Math.sin(t * 12)} fill="none" stroke="#FFE2A6" strokeWidth={4} opacity={lockGlow} />}
      <path d={`M${ST.x - 16},${ST.y + 10} Q${ST.x - 18},${ST.y - 14} ${ST.x},${ST.y - 16} Q${ST.x + 18},${ST.y - 14} ${ST.x + 16},${ST.y + 10} Z`} fill="none" stroke="url(#v67steel)" strokeWidth={5} />
      {/* the rider */}
      <g transform={`translate(${hip.x} ${hip.y}) scale(${sc})`}>
        <Person t={t} pose={pose} outfit="safavid" shoe="boot" dir={-1}
          face={<Face t={t} eyes={stand > 0.5 ? "angry" : "dot"} mouth={shoot > 0.01 || slash > 0.01 ? "open" : "line"} hat="taj" />}
          holdL={shoot > 0.01 ? <g transform="rotate(90)"><Bow draw={draw} /></g> : undefined}
          hold={slash > 0.01 ? <g transform={`rotate(${-30 + 50 * Math.sin(t * 9)})`}><Sword /></g> : undefined} />
      </g>
      {/* dust */}
      {run > 0.01 && Array.from({ length: 6 }, (_, i) => { const u = (t * 1.6 + i / 6) % 1; return <circle key={i} cx={120 + 160 * u} cy={150 - 20 * u - 8 * rnd(i)} r={10 + 26 * u} fill="rgba(210,180,140,.45)" opacity={(1 - u) * run} />; })}
    </g>
  );
};

/** close-up of the lock: the boot slides into the stirrup and the heel hooks on the tread (200×200 medal space) */
export const StirrupLock: React.FC<{ t: number; slide: number; lock: number }> = ({ t, slide, lock }) => (
  <g>
    <rect x={0} y={0} width={200} height={200} fill="rgba(0,0,0,0)" />
    {/* strap */}
    <path d="M100,0 L100,70" stroke="#3a200e" strokeWidth={12} />
    {/* stirrup: arch + wide tread */}
    <path d="M52,148 Q48,70 100,64 Q152,70 148,148" fill="none" stroke="url(#v67steel)" strokeWidth={10} strokeLinecap="round" />
    {/* the boot (scaled) slides in toe first from the right; its heel block stops against the stirrup */}
    <g transform={`translate(${344 - 200 * slide + (lock > 0.01 && lock < 0.6 ? 3 * Math.sin(t * 60) : 0)} 104) scale(0.42)`}>
      <Boot t={t} />
    </g>
    <rect x={40} y={146} width={120} height={14} rx={4} fill="url(#v67steel)" stroke="#4a4e54" strokeWidth={1.4} />
    {lock > 0.01 && (
      <g opacity={Math.min(1, lock)}>
        <circle cx={150} cy={146} r={18 + 30 * (1 - Math.min(1, lock))} fill="none" stroke="#FFE2A6" strokeWidth={4} opacity={1 - 0.6 * Math.min(1, lock)} />
        <g transform={`translate(46 50) scale(${Math.min(1.15, lock)})`}>
          <rect x={-18} y={-4} width={36} height={30} rx={6} fill={GOLD} stroke="#6b3d10" strokeWidth={2} />
          <path d="M-11,-4 L-11,-14 Q0,-28 11,-14 L11,-4" stroke="#E8E2D6" strokeWidth={5} fill="none" />
          <circle cx={0} cy={10} r={4} fill="#3a1a08" />
        </g>
      </g>
    )}
  </g>
);
