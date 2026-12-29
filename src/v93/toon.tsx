import React from "react";
import { FA_T, FA_UI, OL, Pt, cl } from "./base";

// v93 cast: the germ (a corkscrew like the real Treponema, with a face), the countries that come alive on the map
// (eyes, mouth, hat, a pointing glove), the boxing glove («کوفت یعنی ضربه»), impact stars and the glowing route.
// Everything is drawn around (0,0); moves are eased by the caller.

export type Mood = "grin" | "sad" | "evil" | "shock" | "dizzy" | "calm";
const blink = (t: number, seed = 0) => (((t + seed * 1.3) % 3.4) > 3.28 ? 0.12 : 1);

/** the germ: head at (0,-40), tail down to y = 105, about 100 wide */
export const Germ: React.FC<{ t: number; mood?: Mood; look?: Pt; speed?: number; tag?: string; tagK?: number; tagFs?: number; tagTone?: "gold" | "grey"; strike?: number }> =
  ({ t, mood = "grin", look = { x: 0, y: 0 }, speed = 1, tag, tagK = 1, tagFs = 40, tagTone = "gold", strike = 0 }) => {
    const pts = Array.from({ length: 34 }, (_, i) => {
      const u = i / 33, y = -20 + u * 128;
      return [Math.sin(u * 13 - t * 6 * speed) * (8 + 17 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.08))), y];
    });
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const b = blink(t);
    const px = cl(look.x, -1, 1) * 6, py = cl(look.y, -1, 1) * 6;
    const w = (tag?.length ?? 0) * tagFs * 0.5 + tagFs * 1.1;
    return (
      <g>
        <path d={d} fill="none" stroke="#24380F" strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke="#8DBB3A" strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke="#CDEB78" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" transform="translate(-5 -2)" opacity={0.75} />
        <path d="M-28,-78 Q-38,-104 -26,-116 M28,-78 Q38,-104 26,-116" fill="none" stroke="#24380F" strokeWidth={6} strokeLinecap="round" />
        <circle cx={-26} cy={-118} r={8} fill="#E07048" stroke="#24380F" strokeWidth={3} /><circle cx={26} cy={-118} r={8} fill="#E07048" stroke="#24380F" strokeWidth={3} />
        <circle cx={0} cy={-42} r={48} fill="#8DBB3A" stroke="#24380F" strokeWidth={5} />
        <path d="M-34,-62 Q-24,-84 0,-84" fill="none" stroke="#DDF59A" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
        {[[-34, -30, 5], [36, -38, 6], [30, -18, 4]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#6B9427" />)}
        {[-19, 19].map((x) => mood === "dizzy"
          ? <path key={x} d={`M${x - 9},-59 L${x + 9},-41 M${x + 9},-59 L${x - 9},-41`} stroke="#24380F" strokeWidth={6} strokeLinecap="round" />
          : (
            <g key={x} transform={`translate(${x} -50) scale(1 ${b})`}>
              <circle r={mood === "shock" ? 18 : 16} fill="#FFFBEF" stroke="#24380F" strokeWidth={3.5} />
              <circle cx={px} cy={py} r={mood === "shock" ? 5 : 8} fill="#1a1206" /><circle cx={px + 3} cy={py - 3} r={2.4} fill="#fff" />
            </g>
          ))}
        {mood === "evil" && <path d="M-38,-76 L-6,-62 M38,-76 L6,-62" stroke="#24380F" strokeWidth={8} strokeLinecap="round" />}
        {mood === "sad" && <path d="M-36,-66 L-10,-76 M36,-66 L10,-76" stroke="#24380F" strokeWidth={6} strokeLinecap="round" />}
        {mood === "sad" || mood === "dizzy" ? <path d="M-14,-12 Q0,-26 14,-12" fill="none" stroke="#24380F" strokeWidth={5} strokeLinecap="round" />
          : mood === "shock" ? <ellipse cx={0} cy={-17} rx={9} ry={11} fill="#3a1408" stroke="#24380F" strokeWidth={3} />
          : mood === "calm" ? <path d="M-12,-18 Q0,-10 12,-18" fill="none" stroke="#24380F" strokeWidth={5} strokeLinecap="round" />
          : <g><path d="M-24,-26 Q0,-18 24,-26 Q20,0 0,0 Q-20,0 -24,-26 Z" fill="#3a1408" stroke="#24380F" strokeWidth={3.5} /><path d="M-17,-23 L-10,-13 L-4,-21 Z M4,-21 L10,-13 L17,-23 Z" fill="#FFFBEF" /></g>}
        {tag && tagK > 0.01 && (
          <g transform={`translate(0 62) rotate(-4) scale(${tagK})`} opacity={Math.min(1, tagK * 1.4)}>
            <rect x={-w / 2} y={-tagFs * 0.78} width={w} height={tagFs * 1.56} rx={12} fill={tagTone === "grey" ? "#CFC7B8" : "#FFF1CF"} stroke="#2a1a0e" strokeWidth={4} />
            <text x={0} y={tagFs * 0.3} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={tagFs} fill="#2a1606">{tag}</text>
            {strike > 0.01 && <path d={`M${w / 2 - 10},-10 L${w / 2 - 10 - (w - 20) * strike},10`} stroke="#C42A20" strokeWidth={9} strokeLinecap="round" />}
          </g>
        )}
      </g>
    );
  };

export type NHat = "french" | "italian" | "ottoman" | "iran" | "none";
export type NMood = "calm" | "angry" | "happy" | "shock" | "innocent" | "smug" | "sick";
/** a country's face, about 200 wide; `talk` opens the mouth in speech rhythm; `point` = angle (deg, 0 = right, 90 = down) of the glove */
export const Nation: React.FC<{ t: number; seed?: number; hat: NHat; mood?: NMood; look?: Pt; talk?: number; point?: number; pointK?: number; spots?: number }> =
  ({ t, seed = 0, hat, mood = "calm", look = { x: 0, y: 0 }, talk = 0, point = 0, pointK = 0, spots = 0 }) => {
    const b = mood === "shock" ? 1 : blink(t, seed);
    const px = cl(look.x, -1, 1) * 11, py = cl(look.y, -1, 1) * 10;
    const open = talk * (0.35 + 0.65 * Math.abs(Math.sin(t * 11 + seed)));
    const brow = mood === "angry" ? 12 : mood === "innocent" || mood === "sick" ? -10 : 0;
    const lift = mood === "shock" ? -14 : mood === "innocent" ? -8 : 0;
    const r = (point * Math.PI) / 180, L = 84 + 66 * pointK;
    return (
      <g>
        {pointK > 0.01 && (
          <g opacity={Math.min(1, pointK * 2)}>
            <path d={`M${Math.cos(r) * 60},${10 + Math.sin(r) * 60} L${Math.cos(r) * L},${10 + Math.sin(r) * L}`} stroke={OL} strokeWidth={26} strokeLinecap="round" />
            <path d={`M${Math.cos(r) * 60},${10 + Math.sin(r) * 60} L${Math.cos(r) * L},${10 + Math.sin(r) * L}`} stroke="#F2B860" strokeWidth={17} strokeLinecap="round" />
            <g transform={`translate(${Math.cos(r) * L} ${10 + Math.sin(r) * L}) rotate(${point})${Math.cos(r) < 0 ? " scale(1 -1)" : ""}`}>
              <path d="M-6,-21 Q18,-26 24,-15 L56,-15 Q66,-14 66,-6 Q66,2 56,2 L30,2 Q32,20 16,23 L-4,22 Q-18,14 -16,0 Q-16,-16 -6,-21 Z" fill="#FFFBEF" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
              <path d="M10,4 L28,4 M8,13 L26,13" stroke={OL} strokeWidth={3} strokeLinecap="round" />
            </g>
          </g>
        )}
        {[-36, 36].map((x, i) => (
          <g key={x} transform={`translate(${x} -6)`}>
            <g transform={`scale(1 ${b})`}>
              <ellipse rx={29} ry={mood === "shock" ? 38 : 33} fill="#FFFBEF" stroke={OL} strokeWidth={5} />
              <circle cx={px} cy={py} r={mood === "shock" ? 8 : 13} fill="#1a1206" /><circle cx={px + 5} cy={py - 5} r={4} fill="#fff" />
            </g>
            {(mood === "smug" || mood === "sick") && <path d="M-29,-6 Q0,-20 29,-6 Q26,-34 0,-34 Q-26,-34 -29,-6 Z" fill="#D9A24E" stroke={OL} strokeWidth={4} />}
            <path d={i === 0 ? `M-26,${-46 - brow + lift} L22,${-46 + brow + lift}` : `M-22,${-46 + brow + lift} L26,${-46 - brow + lift}`} stroke={OL} strokeWidth={11} strokeLinecap="round" />
          </g>
        ))}
        {open > 0.05 ? <path d={`M-30,50 Q0,42 30,50 Q24,${58 + 38 * open} 0,${58 + 38 * open} Q-24,${58 + 38 * open} -30,50 Z`} fill="#4a1010" stroke={OL} strokeWidth={5} />
          : mood === "innocent" ? <ellipse cx={0} cy={58} rx={9} ry={10} fill="#4a1010" stroke={OL} strokeWidth={5} />
          : mood === "shock" ? <ellipse cx={0} cy={64} rx={15} ry={20} fill="#4a1010" stroke={OL} strokeWidth={5} />
          : mood === "angry" || mood === "sick" ? <path d="M-24,66 Q0,46 24,66" fill="none" stroke={OL} strokeWidth={8} strokeLinecap="round" />
          : mood === "smug" ? <path d="M-22,58 Q8,70 26,48" fill="none" stroke={OL} strokeWidth={8} strokeLinecap="round" />
          : <path d="M-24,54 Q0,72 24,54" fill="none" stroke={OL} strokeWidth={8} strokeLinecap="round" />}
        {spots > 0.01 && [[-78, 20, 11], [72, 34, 12], [-52, 56, 9], [54, 66, 8], [0, -66, 9], [-74, -30, 8], [82, -14, 8]].map(([x, y, q], i) => {
          const k = cl(spots * 7 - i);
          return k > 0 ? <g key={i}><circle cx={x} cy={y} r={q * k} fill="#D9482E" stroke="#7A1A0E" strokeWidth={3} /><circle cx={x - 2} cy={y - 2} r={q * 0.35 * k} fill="#FFD9A8" /></g> : null;
        })}
        {hat === "french" && (
          <g transform="translate(0 -70) rotate(-6)">
            <path d="M48,-20 C96,-40 112,-84 76,-104 C80,-74 52,-54 28,-36 Z" fill="#FBF6EA" stroke={OL} strokeWidth={4} />
            <path d="M-78,2 Q-86,-40 -30,-46 Q40,-58 78,-24 Q90,-6 74,4 Q0,-16 -78,2 Z" fill="#2D4E8E" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={42} cy={-26} r={9} fill="#F2B860" stroke={OL} strokeWidth={3} />
          </g>
        )}
        {hat === "italian" && (
          <g transform="translate(0 -72) rotate(5)">
            <path d="M-66,6 Q-74,-58 -14,-64 Q58,-70 66,2 Q0,-14 -66,6 Z" fill="#B8322A" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-70,8 Q0,-18 70,4 L68,-14 Q0,-36 -70,-10 Z" fill="#8E1F1A" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        {hat === "ottoman" && (
          <g transform="translate(0 -74)">
            <path d="M-20,-86 Q0,-116 20,-86 Z" fill="#B8322A" stroke={OL} strokeWidth={5} />
            <path d="M-72,0 Q-104,-50 -58,-84 Q0,-108 58,-84 Q104,-50 72,0 Q0,20 -72,0 Z" fill="#FBF6EA" stroke={OL} strokeWidth={5} />
            <path d="M-78,-30 Q-10,-78 54,-84 M-70,-4 Q14,-44 84,-54 M-20,10 Q44,-8 78,-22" fill="none" stroke="#C9BDA2" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        {hat === "iran" && (
          <g transform="translate(0 -72)">
            <path d="M-11,-40 L-8,-112 Q0,-124 8,-112 L11,-40 Z" fill="#C42A20" stroke={OL} strokeWidth={5} />
            <path d="M-76,2 Q-92,-34 -44,-52 Q0,-64 44,-52 Q92,-34 76,2 Q0,18 -76,2 Z" fill="#F2E3C0" stroke={OL} strokeWidth={5} />
            <path d="M-66,-24 Q-10,-46 16,8 M-22,-52 Q34,-36 56,4 M24,-54 Q66,-42 80,-14" fill="none" stroke="#C49A54" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
      </g>
    );
  };

/** a red boxing glove punching toward +x, fist centre at (0,0) */
export const Glove: React.FC<{ arm?: number }> = ({ arm = 260 }) => (
  <g>
    <rect x={-arm} y={-26} width={arm - 40} height={52} fill="#5E3A20" stroke={OL} strokeWidth={6} />
    <rect x={-74} y={-44} width={42} height={88} rx={12} fill="#FBF6EA" stroke={OL} strokeWidth={6} />
    <path d="M-40,-46 Q0,-74 44,-54 Q78,-34 72,8 Q66,52 16,56 L-36,48 Z" fill="#D0302A" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-30,-14 Q4,-30 30,-8 Q36,12 10,14 L-30,8 Z" fill="#E8564A" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
    <path d="M0,-52 Q34,-54 54,-28" fill="none" stroke="#FFB0A0" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
  </g>
);

/** a comic impact star growing with u 0→1 */
export const Bang: React.FC<{ x: number; y: number; u: number; r?: number; text?: string }> = ({ x, y, u, r = 120, text }) => {
  if (u <= 0 || u >= 1) return null;
  const k = Math.min(1, u * 5), o = u > 0.7 ? (1 - u) / 0.3 : 1;
  const star = (R: number, q: number) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, rr = i % 2 ? R * q : R * (0.86 + 0.2 * Math.sin(i * 2.7)); return `${i ? "L" : "M"}${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`; }).join(" ") + "Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * k}) rotate(${-8 + 6 * u})`} opacity={o}>
      <path d={star(r, 0.62)} fill="#E8502E" stroke={OL} strokeWidth={6} strokeLinejoin="round" />
      <path d={star(r * 0.72, 0.64)} fill="#FFD84A" />
      {text && <text x={0} y={r * 0.16} textAnchor="middle" direction="rtl" fontFamily={FA_T} fontWeight={900} fontSize={r * 0.5} fill="#2a1606">{text}</text>}
    </g>
  );
};

/** the channel's route: a wide gold glow, a gold line, a cream core and a bright comet head */
export const Route: React.FC<{ pts: Pt[]; u: number; o?: number; w?: number }> = ({ pts, u, o = 1, w = 1 }) => {
  if (u <= 0.005 || o <= 0.01) return null;
  const n = Math.max(2, Math.ceil(pts.length * u)), q = pts.slice(0, n), h = q[q.length - 1];
  const d = q.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  return (
    <g opacity={o} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="rgba(255,190,80,.16)" strokeWidth={34 * w} /><path d={d} stroke="rgba(255,190,80,.28)" strokeWidth={20 * w} />
      <path d={d} stroke="#F2B860" strokeWidth={9 * w} /><path d={d} stroke="#FFF4D6" strokeWidth={3.4 * w} />
      <circle cx={h.x} cy={h.y} r={22 * w} fill="rgba(255,214,140,.35)" /><circle cx={h.x} cy={h.y} r={10 * w} fill="#FFF8E6" />
    </g>
  );
};

/** SVG label (rtl) on a pill, centred at (0,0) */
export const Lab: React.FC<{ text: string; fs?: number; bg?: string; fg?: string }> = ({ text, fs = 34, bg = "rgba(20,12,6,.92)", fg = "#FBEBCB" }) => {
  const w = text.length * fs * 0.5 + fs * 1.1;
  return (<g><rect x={-w / 2} y={-fs * 0.8} width={w} height={fs * 1.6} rx={fs * 0.5} fill={bg} stroke="rgba(242,184,96,.75)" strokeWidth={2.5} /><text x={0} y={fs * 0.32} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={900} fontSize={fs} fill={fg}>{text}</text></g>);
};
