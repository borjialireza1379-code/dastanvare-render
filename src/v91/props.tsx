import React from "react";
import { C, FY, Gem, Poly, SH, SW, Shadow, Vol, cl, ell, lerp, rnd, rr, shade } from "./art";
import { Arch, Dome, Minaret, Moon, archD } from "./sets";

// v91 props: the salt crystal (the thread of the story), sacks of gold, chests, swords, the spread with bread and salt,
// poems on paper and in the air, a phone, and Sistan's skyline with its wind mills.

/* ---------- salt ---------- */
const PT: [number, number][] = [[-46, -30], [-10, -66], [34, -52], [58, -6], [40, 48], [-8, 62], [-52, 34]], IN: [number, number][] = [[-20, -16], [-4, -34], [16, -26], [28, -2], [16, 24], [-6, 30], [-24, 14]];
const FC = ["#F4EEF0", "#FFFFFF", "#E9D9DC", "#CDBFCB", "#B9A9B8", "#D9C6CC", "#E6DCE2"];
export const Star: React.FC<{ x: number; y: number; r: number; o?: number; a?: number }> = ({ x, y, r, o = 1, a = 0 }) => o <= 0.01 ? null : <g transform={`translate(${x} ${y}) rotate(${a})`} opacity={o}><circle r={r * 1.1} fill="url(#glow)" opacity={0.6} /><path d={`M0,${-r} L${r * 0.09},${-r * 0.09} L${r},0 L${r * 0.09},${r * 0.09} L0,${r} L${-r * 0.09},${r * 0.09} L${-r},0 L${-r * 0.09},${-r * 0.09} Z`} fill="#fff" /></g>;
export const Salt: React.FC<{ s?: number; r?: number; gem?: number; spark?: number; t?: number }> = ({ s = 1, r = 0, gem = 0, spark = 0, t = 0 }) => (
  <g transform={`scale(${s}) rotate(${r})`}>
    {gem > 0 && <circle r={190} fill="url(#moonG)" opacity={0.9 * gem} />}
    {PT.map((p, i) => { const q = PT[(i + 1) % 7], a = IN[i], b = IN[(i + 1) % 7]; return <path key={i} d={`M${p} L${q} L${b} L${a} Z`} fill={FC[(i + 1) % 7]} stroke="#9c8a98" strokeWidth={1.2} />; })}
    <path d={"M" + IN.join("L") + "Z"} fill="#FBF7F8" /><path d={`M${IN[1]} L${IN[4]} L${IN[5]} L${IN[6]} L${IN[0]} Z`} fill="#E4D5DB" />
    {gem > 0 && <g opacity={0.55 * gem}><path d={`M${PT[1]} L${PT[2]} L${IN[2]} L${IN[1]} Z`} fill="#8FE3FF" /><path d={`M${PT[4]} L${PT[5]} L${IN[5]} L${IN[4]} Z`} fill="#FFB6E0" /><path d={`M${PT[6]} L${PT[0]} L${IN[0]} L${IN[6]} Z`} fill="#A9F2C9" /><path d={`M${IN[1]} L${IN[2]} L${IN[3]} L${IN[4]} Z`} fill="#CFF3FF" /></g>}
    <path d={"M" + PT.join("L") + "Z"} fill="none" stroke="#6d5a68" strokeWidth={2.6} strokeLinejoin="round" /><path d="M-38,-28 L-8,-56 L28,-44" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
    <Star x={14} y={-34} r={96 * spark * (0.85 + 0.15 * Math.sin(t * 9))} o={spark} a={t * 14} />
  </g>
);
export const Grains: React.FC<{ n?: number; w?: number; h?: number; seed?: number }> = ({ n = 40, w = 260, h = 40, seed = 1 }) => <g>{Array.from({ length: n }, (_, i) => { const a = rnd(seed + i) * 6.283, q = Math.sqrt(rnd(seed + i * 1.9)); return <rect key={i} x={Math.cos(a) * q * w} y={Math.sin(a) * q * h} width={5 + 7 * rnd(i + seed)} height={5 + 6 * rnd(i + 3)} transform={`rotate(${i * 40} ${Math.cos(a) * q * w} ${Math.sin(a) * q * h})`} fill={i % 3 ? "#FBF5F6" : "#D9CAD2"} />; })}</g>;
/* tongue in head units: the mouth is at (0, 66) */
export const Tongue: React.FC<{ k: number }> = ({ k }) => k <= 0.03 ? null : <g transform={`translate(0 68) scale(1 ${k})`}><Vol d="M-17,-2 C-19,18 -17,40 -9,47 C-3,51 3,51 9,47 C17,40 19,18 17,-2 Z" c="#CF6A64" dp={2.6} sh={0.08} line={1.8} /><path d="M0,4 V36" stroke="#8d3a38" strokeWidth={2.4} opacity={0.6} /></g>;

/* ---------- gold ---------- */
export const Coin: React.FC<{ x: number; y: number; r?: number; k?: number; a?: number }> = ({ x, y, r = 17, k = 0.5, a = 0 }) => <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})`}><ellipse cy={r * 0.22} rx={r} ry={r * k} fill="#6F4517" /><ellipse rx={r} ry={r * k} fill="url(#goldG)" stroke="#5a3610" strokeWidth={1.6} /><ellipse rx={r * 0.62} ry={r * k * 0.62} fill="none" stroke="#8a5a1e" strokeWidth={1.6} /></g>;
export const Coins: React.FC<{ n?: number; w?: number; h?: number; seed?: number; r?: number }> = ({ n = 60, w = 170, h = 70, seed = 1, r = 17 }) => <g>{Array.from({ length: n }, (_, i) => { const u = i / n, lvl = (1 - u) * rnd(seed + i * 3), x = (rnd(seed + i) - 0.5) * 2 * w * (1 - lvl * 0.8); return <Coin key={i} x={x} y={-lvl * h * (1 - Math.abs(x) / w * 0.5) + u * 8} r={r * (0.85 + 0.3 * rnd(i))} k={0.35 + 0.4 * rnd(seed + i * 7)} a={(rnd(i + 5) - 0.5) * 50} />; })}</g>;
/* neck at (0,0), the body hangs down 370 */
export const Sack: React.FC<{ tear?: boolean; c?: string; open?: boolean }> = ({ tear, c = "#8F6C42", open }) => (
  <g>
    {open && <g transform="translate(0 10)"><Coins n={34} w={70} h={52} seed={4} /></g>}
    <Vol d="M-34,0 C-60,40 -188,88 -202,214 C-208,330 -112,372 0,372 C112,372 208,330 202,214 C188,88 60,40 34,0 Z" c={c} pat="weave" po={0.75} dp={13}>
      {[-20, 0, 20].map((x, i) => <path key={x} d={`M${x},4 C${x * 3},60 ${x * 6},120 ${x * 5 + 10},${190 + i * 20}`} stroke="#2a1608" strokeWidth={7} fill="none" opacity={0.35} />)}
      {[[-90, 250], [30, 290], [100, 220], [-30, 190]].map(([x, y], i) => <path key={i} d={`M${x - 34},${y} q34,-30 68,0`} stroke="#2a1608" strokeWidth={5} fill="none" opacity={0.22} />)}
    </Vol>
    {tear && <g transform="translate(58 176) rotate(-18) scale(1.65)"><path d="M-52,-20 L-20,-34 L18,-28 L54,-6 L30,30 L-14,36 L-46,16 Z" fill="#1d0e05" /><Coins n={20} w={36} h={28} seed={9} r={15} /></g>}
    {!open && <Vol d="M-32,-4 C-74,-62 -56,-92 -22,-80 C-6,-98 18,-98 34,-80 C70,-86 66,-50 32,-4 Z" c={shade(c, 0.08)} pat="weave" po={0.6} dp={5} />}
    <Vol d={rr(-40, -14, 80, 28, 10)} c="#C99A45" dp={4} />
  </g>
);
/* stands on (0,0); lid open or shut; gold 0..1 */
export const Chest: React.FC<{ open?: boolean; gold?: number; w?: number }> = ({ open, gold = 0, w = 380 }) => {
  const h = 200, a = w / 2, band = (x: number) => <rect key={x} x={x - 15} y={-h} width={30} height={h} fill="#8a5f28" stroke="#2a1608" strokeWidth={2} />;
  return (
    <g>
      {open ? <g><Vol d={`M${-a - 4},${-h} L${a + 4},${-h} L${a - 16},${-h - 150} C${a - 70},${-h - 184} ${-a + 70},${-h - 184} ${-a + 16},${-h - 150} Z`} c="#4a2a16" pat="grain" po={0.9} dp={9} /><path d={`M${-a + 12},${-h} L${a - 12},${-h} L${a - 34},${-h - 130} L${-a + 34},${-h - 130} Z`} fill="#1c0d06" /><ellipse cx={0} cy={-h} rx={a - 8} ry={20} fill="#0d0502" />{gold > 0 && <g transform={`translate(0 ${-h + 8})`}><Coins n={Math.round(80 * gold)} w={a - 26} h={90 * gold} seed={2} /></g>}</g>
        : <Vol d={`M${-a - 6},${-h} C${-a},${-h - 110} ${a},${-h - 110} ${a + 6},${-h} Z`} c="#6B4226" pat="grain" po={0.9} dp={9} />}
      <Vol d={rr(-a, -h, w, h, 8)} c="#6B4226" pat="grain" po={0.9} dp={11}>{[-a * 0.62, a * 0.62].map(band)}</Vol>
      <rect x={-a - 4} y={-h - 6} width={w + 8} height={20} fill="url(#goldG)" stroke="#3d2408" strokeWidth={2} /><Vol d={rr(-26, -h + 4, 52, 62, 8)} c="#C99A45" dp={4} /><circle cx={0} cy={-h + 30} r={8} fill="#1c0d06" />
    </g>
  );
};

/* ---------- swords: guard at (0,0), blade down, grip up. Straight, as in the 9th century ---------- */
export const Sword: React.FC<{ L?: number; w?: number; gl?: number; plain?: boolean }> = ({ L = 640, w = 23, gl = -1, plain }) => (
  <g>
    <path d={`M${-w},0 L${-w * 0.86},${L - 90} C${-w * 0.7},${L - 40} ${-w * 0.2},${L - 8} 0,${L} C${w * 0.2},${L - 8} ${w * 0.7},${L - 40} ${w * 0.86},${L - 90} L${w},0 Z`} fill="url(#steelG)" stroke="#23282c" strokeWidth={3} strokeLinejoin="round" /><path d={`M0,8 V${L - 130}`} stroke="#5b636b" strokeWidth={w * 0.34} opacity={0.7} /><path d={`M${-w * 0.72},6 L${-w * 0.6},${L - 96}`} stroke="#fff" strokeWidth={2.6} opacity={0.75} />
    {gl >= 0 && gl <= 1 && <g opacity={Math.sin(Math.PI * gl)}><Star x={0} y={gl * L} r={110} /></g>}
    <Vol d={rr(-14, -112, 28, 106, 9)} c={plain ? "#3a2417" : "#7E1E26"} dp={4}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-16,${-94 + i * 20} L16,${-104 + i * 20}`} stroke="#E3B34C" strokeWidth={4} />)}</Vol>
    <Vol d="M-78,-14 C-50,-6 50,-6 78,-14 C88,-6 88,10 78,14 C50,10 -50,10 -78,14 C-88,10 -88,-6 -78,-14 Z" c={plain ? "#6b6f74" : "#C99A45"} dp={5} /><Vol d={ell(0, -124, 25, 21)} c={plain ? "#6b6f74" : "#C99A45"} dp={4} />{!plain && <><Gem x={0} y={-124} r={9} /><Gem x={0} y={0} r={8} c="#1E8E86" /></>}
  </g>
);

/* ---------- bread and salt ---------- */
export const Bread: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><Vol d={ell(0, 0, 130, 34)} c="#C98B4A" dp={6} />{[-70, -35, 0, 35, 70].map((q) => <path key={q} d={`M${q - 10},-20 q12,20 4,40`} stroke="#7a4a1e" strokeWidth={5} fill="none" opacity={0.55} />)}{[[-60, -6], [20, 8], [70, -8], [-14, -12]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={13} ry={5} fill="#7a4418" opacity={0.6} />)}</g>;
export const SaltBowl: React.FC<{ s?: number; t?: number }> = ({ s = 1, t = 0 }) => <g transform={`scale(${s})`}><circle cy={-90} r={260} fill="url(#glow)" opacity={0.45} /><path d="M-92,-74 C-60,-128 -24,-156 0,-160 C30,-154 66,-122 92,-74 Z" fill="#F7F1F2" stroke="#a894a0" strokeWidth={2} /><path d="M10,-156 C40,-140 66,-112 86,-76 L20,-76 Z" fill="#D9C9D0" />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-60 + rnd(i) * 120} cy={-82 - rnd(i + 4) * 44} r={3} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 4 + i)} />)}<Vol d="M-120,-78 L120,-78 C112,-20 60,0 34,4 L-34,4 C-60,0 -112,-20 -120,-78 Z" c="#B98235" pat="brocade" po={0.5} dp={8} /><Vol d={rr(-124, -86, 248, 16, 8)} c="#D9A650" dp={3} /></g>;
export const Spread: React.FC<{ x0: number; x1: number; o0: number; o1: number }> = ({ x0, x1, o0, o1 }) => { const Q = (m: number, f: string) => <Poly p={[[x0 + m, FY - 4, o0 + m / 900], [x1 - m, FY - 4, o0 + m / 900], [x1 - m, FY - 4, o1 - m / 900], [x0 + m, FY - 4, o1 - m / 900]]} f={f} />; return <g>{Q(0, "#8E1F2B")}{Q(22, "#D9A650")}{Q(32, "#EFE3C8")}{Q(86, "#C9862E")}{Q(92, "#F4EBD4")}</g>; };

/* ---------- words ---------- */
/* verse paper centred on (0,0), 460 x 560; k 0..1 = how much is written, from right to left */
export const VERSE = ["ای امیری که", "امیرانِ جهان", "خاصه و عام"];
export const Verse: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <Vol d="M-236,-286 L236,-286 L240,-40 L234,286 L-236,286 L-240,60 Z" c={C.paper} dp={9} sh={0.05} line={2}>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={-190 + rnd(i + 3) * 380} cy={-240 + rnd(i + 8) * 480} rx={30 + rnd(i) * 40} ry={20 + rnd(i + 5) * 24} fill="#b98d45" opacity={0.14} />)}</Vol>
    <rect x={-214} y={-264} width={428} height={528} fill="none" stroke="#B98235" strokeWidth={5} /><rect x={-204} y={-254} width={408} height={508} fill="none" stroke="#7E1E26" strokeWidth={2.4} />
    {VERSE.map((v, i) => { const q = cl(k * 3 - i); return <g key={v}><clipPath id={`vs${i}`}><rect x={196 - 392 * q} y={-240 + i * 160} width={400} height={170} /></clipPath><g clipPath={`url(#vs${i})`}><text x={0} y={-130 + i * 158} textAnchor="middle" direction="rtl" fontFamily="Naskh" fontWeight={700} fontSize={78} fill="#231008">{v}</text></g></g>; })}
  </g>
);
export const penAt = (k: number): [number, number] => { const i = Math.min(2, Math.floor(cl(k, 0, 0.999) * 3)), q = cl(k, 0, 0.999) * 3 - i; return [196 - 392 * q, -140 + i * 158 + 14 * Math.sin(q * 40)]; };
export const Reed: React.FC = () => <g transform="rotate(32)"><Vol d="M-9,-330 L9,-330 L9,-34 L2,0 L-3,0 L-9,-34 Z" c="#A8763E" dp={3} /><path d="M-3,0 L2,0 L5,-22 L-6,-22 Z" fill="#160905" /></g>;
/* a line of verse in the air */
export const Line: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number; a?: number; children: string }> = ({ x, y, s = 62, c = "#F6E7C2", o = 1, a = 0, children }) => o <= 0.01 ? null : <text transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`} textAnchor="middle" direction="rtl" fontFamily="Naskh" fontWeight={700} fontSize={s} fill={c} stroke="#1c0c05" strokeWidth={9} strokeLinejoin="round" paintOrder="stroke" opacity={o}>{children}</text>;
/* a rolled sheet in a hand */
export const Sheet: React.FC<{ seed?: number }> = ({ seed = 1 }) => <g><Vol d="M-104,-150 L104,-150 L100,150 L-100,150 Z" c={C.paper} dp={6} sh={0.05} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${78 - 20 * rnd(seed + i)},${-96 + i * 46} q-30,18 -60,0 t-56,2 t-${30 + 20 * rnd(i)},-4`} stroke="#2B170B" strokeWidth={6} fill="none" opacity={0.75} strokeLinecap="round" />)}<Vol d={rr(-116, -168, 232, 30, 14)} c="#D2B67C" dp={4} /><Vol d={rr(-112, 138, 224, 30, 14)} c="#D2B67C" dp={4} /></g>;

/* ---------- today: a phone, 520 x 1000, centred on (0,0) ---------- */
const CHAT: [string, number][] = [["سلام، چطوری؟", 1], ["دلم برات تنگ شده", 0], ["منم همین‌طور", 1]];
export const Phone: React.FC<{ k: number }> = ({ k }) => (
  <g>
    <ellipse cx={30} cy={40} rx={380} ry={600} fill="url(#softSh)" opacity={0.9} /><Vol d={rr(-262, -500, 524, 1000, 66)} c="#1b1614" dp={9} /><rect x={-240} y={-478} width={480} height={956} rx={48} fill="#2A1A12" /><rect x={-240} y={-478} width={480} height={956} rx={48} fill="url(#khatai)" opacity={0.18} /><rect x={-70} y={-462} width={140} height={26} rx={13} fill="#0c0807" />
    {CHAT.map(([m, me], i) => { const q = cl(k * 3.4 - i), w = [330, 400, 320][i], x = me ? 220 - w : -220, y = -330 + i * 210; return q <= 0 ? null : <g key={m} opacity={q} transform={`translate(0 ${20 * (1 - q)})`}><path d={rr(x, y, w, 132, 38)} fill={me ? "#C9862E" : "#F4EBD4"} /><text x={x + w / 2} y={y + 86} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={50} fill={me ? "#1d0e05" : "#3a2010"}>{m}</text></g>; })}
  </g>
);

/* ---------- Sistan: mud brick, domes and wind mills (vertical sails between two walls) ---------- */
export const Mill: React.FC<{ x: number; y?: number; s?: number; t: number; c?: string }> = ({ x, y = 0, s = 1, t, c = "#8A5B34" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-150} width={300} height={160} fill={shade(c, -0.12)} stroke="#1c0f08" strokeWidth={3} /><rect x={-150} y={-150} width={300} height={160} fill="url(#brick)" /><path d={archD(0, 6, 74, 116)} fill="#1c0d06" />
    <rect x={-120} y={-430} width={240} height={282} fill="#2a180d" opacity={0.75} />
    {[0, 1, 2, 3, 4, 5].map((k) => { const f = t * 2.2 + (k * Math.PI) / 3, w = 96 * Math.cos(f), z = Math.sin(f); return <rect key={k} x={Math.min(0, w)} y={-412} width={Math.abs(w)} height={250} fill={shade("#C79C62", z * 0.35 - 0.1)} stroke="#4a2c14" strokeWidth={3} opacity={z > -0.2 ? 1 : 0.55} />; })}
    <rect x={-7} y={-440} width={14} height={292} fill="#3a2010" />{[-150, 116].map((q) => <g key={q}><rect x={q} y={-450} width={34} height={302} fill={c} stroke="#1c0f08" strokeWidth={3} /><rect x={q} y={-450} width={34} height={302} fill="url(#brick)" /></g>)}<rect x={-158} y={-466} width={316} height={24} fill={shade(c, 0.12)} stroke="#1c0f08" strokeWidth={3} />
  </g>
);
export const Town: React.FC<{ lit?: number; t?: number }> = ({ lit = 0, t = 0 }) => (
  <g>
    <Mill x={-560} y={-190} s={0.8} t={t} /><Mill x={-250} y={-200} s={0.95} t={t + 1} /><Mill x={610} y={-190} s={0.85} t={t + 2} />
    <path d="M-1100,-150 L-820,-150 L-820,-220 L-420,-220 L-420,-250 L-60,-250 L-60,-170 L260,-170 L260,-220 L760,-220 L760,-170 L1300,-170 L1300,60 L-1100,60 Z" fill="#5E3A24" /><path d="M-1100,-150 L-820,-150 L-820,-220 L-420,-220 L-420,-250 L-60,-250 L-60,-170 L260,-170 L260,-220 L760,-220 L760,-170 L1300,-170 L1300,60 L-1100,60 Z" fill="url(#brick)" />
    <Dome x={110} y={-150} r={150} cream /><Minaret x={330} y={0} h={430} w={46} lit={lit} /><Dome x={-820} y={-150} r={90} cream /><Dome x={950} y={-150} r={100} cream />
    {Array.from({ length: 38 }, (_, i) => { const x = -1040 + i * 60 + rnd(i) * 20, y = -100 + rnd(i + 8) * 90; return <g key={i}><path d={archD(x, y, 22, 40)} fill="#1c0d06" /><path d={archD(x, y, 22, 40)} fill="#FFC060" opacity={lit * (0.65 + 0.35 * Math.sin(t * 5 + i * 3)) * (rnd(i + 3) > 0.3 ? 1 : 0)} /></g>; })}
  </g>
);
/* the treasury door, standing on the floor of a wall: outside is the town, by night or by day */
export const Gate: React.FC<{ x: number; t: number; night: number; w?: number; h?: number }> = ({ x, t, night, w = 600, h = 1260 }) => (
  <g><Arch x={x} y={FY} w={w} h={h} b={32} tile>
    <rect x={x - w / 2} y={FY - h} width={w} height={h} fill="url(#skyWarm)" /><rect x={x - w / 2} y={FY - h} width={w} height={h} fill="url(#skyNight)" opacity={night} />
    {night > 0.4 && <g opacity={night}>{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={x - w / 2 + rnd(i) * w} cy={FY - h + rnd(i + 30) * h * 0.55} r={1.8 + 2.6 * rnd(i + 5)} fill="#F4EBCF" opacity={0.8} />)}<Moon x={x + w * 0.12} y={FY - h * 0.68} r={62} lit={0.7} /></g>}
    {night < 0.5 && <circle cx={x - 60} cy={FY - h * 0.55} r={330} fill="url(#glow)" />}
    <g transform={`translate(${x + 10} ${FY - 250}) scale(0.62)`}><Town lit={night} t={t} /></g><rect x={x - w / 2} y={FY - 254} width={w} height={260} fill={night > 0.5 ? "#26304e" : "#D2A266"} />{night > 0.4 && <rect x={x - w / 2} y={FY - h} width={w} height={h} fill="#0b1230" opacity={0.22 * night} />}
  </Arch>
  {[-1, 1].map((s) => <g key={s} transform={`translate(${x + s * (w / 2 + 6)} ${FY}) scale(${s} 1)`}><Vol d={`M0,${-h * 0.72} L150,${-h * 0.8} L150,46 L0,0 Z`} c={C.wood} pat="grain" po={0.9} dp={9}>{[0.2, 0.45, 0.68].map((q) => <path key={q} d={`M0,${-h * q} L150,${-h * q * 1.08 + 20}`} stroke="#B98235" strokeWidth={16} />)}</Vol></g>)}</g>
);
void SH; void SW; void Shadow; void lerp;
