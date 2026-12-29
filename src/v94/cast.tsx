import React from "react";
import { C, Tufts, Vol, arcP, ell, limb, rnd, rr, shade } from "./art";
import { QueenHead } from "./cast82";
import { Arm, Face, type F, type HandK } from "./puppet";

// v94 «مارکی دو لانژه» (Paris 1659): the marquis, his wife (both in high-necked linen, always under the blanket) and the examiners.
// Every figure's origin is the centre of the head; the shoulders are at y = 150..250.
export const LINEN = "#EFE6D2", HAIR = "#4A2A1A", ROBE = "#262027";
type P2 = [number, number];
const mir = (p: P2[]): P2[] => p.map(([x, y]) => [-x, y]);

/* long wavy strands, mirrored left and right */
const Strands: React.FC<{ x: number[]; y0: number; y1: number; c: string }> = ({ x, y0, y1, c }) => <g fill="none" strokeLinecap="round">{x.map((q, i) => [-1, 1].map((s) => { const h = (y1 - y0) / 4; return <path key={`${q}${s}`} d={`M${s * q * 0.8},${y0} q${s * 16},${h * 0.5} ${s * q * 0.08},${h} t${s * q * 0.06},${h} t${s * q * 0.04},${h} t0,${h}`} stroke={i % 2 ? shade(c, 0.24) : shade(c, -0.45)} strokeWidth={i % 2 ? 3 : 4.5} opacity={0.75} />; }))}</g>;
/* ---------- the marquis: long chestnut hair, thin moustache, linen nightcap ---------- */
/* the ostrich feather of his hat, the running gag of the film: k = 1 stands proud, k = 0 hangs down beside his cheek; origin = where it is pinned */
export const Plume: React.FC<{ k: number; L?: number }> = ({ k, L = 200 }) => {
  const N = 40, tilt = 0.1 + 0.42 * (1 - k), bend = 0.55 + 2.05 * (1 - k), P: [number, number, number][] = [[0, 0, tilt]];
  for (let i = 1; i <= N; i++) { const th = tilt + bend * (1 - Math.pow(1 - i / N, 1.8)), [x, y] = P[i - 1]; P.push([x + (L / N) * Math.sin(th), y - (L / N) * Math.cos(th), th]); }
  const w = (q: number) => 40 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + q * 0.95)), 0.7), side = (s: number) => P.map(([x, y, th], i) => [x + s * w(i / N) * Math.cos(th), y + s * w(i / N) * Math.sin(th)]);
  const d = "M" + [...side(-1), ...side(1).reverse()].map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L") + " Z", tone = ["", "", ""];
  for (let i = 2; i <= N; i++) for (const s of [-1, 1]) { const [x, y, th] = P[i], l = w(i / N) * (1.04 + 0.16 * Math.sin(i * 2.7 + s)), a = th + s * 0.95; tone[(i + (s > 0 ? 1 : 0)) % 3] += `M${x.toFixed(1)},${y.toFixed(1)} q${(l * 0.62 * Math.sin(a)).toFixed(1)},${(-l * 0.62 * Math.cos(a)).toFixed(1)} ${(l * 1.12 * Math.sin(a + s * 0.3)).toFixed(1)},${(-l * 1.12 * Math.cos(a + s * 0.3)).toFixed(1)}`; }
  return (
    <g strokeLinecap="round" fill="none">
      <path d={d} fill="#CDBB95" stroke="#6b5430" strokeWidth={3} strokeLinejoin="round" />{["#F6EDD8", "#D9C9A4", "#EADFC6"].map((c, i) => <path key={c} d={tone[i]} stroke={c} strokeWidth={5} />)}
      <path d={"M" + P.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")} stroke="#9A7C48" strokeWidth={5} /><circle r={13} fill="url(#goldG)" stroke="#5a3a12" strokeWidth={3} />
    </g>
  );
};
export const MarquisHead: React.FC<{ f: F; sweat?: number; top?: "cap" | "hat" | "hair"; plume?: number }> = ({ f, sweat = 0, top = "cap", plume = 1 }) => {
  const lock: P2[] = [[-108, -40], [-126, 50], [-132, 140]];
  return (
    <g transform={`rotate(${f.tilt ?? 0} 0 100)`}>
      <Vol d="M-96,-76 C-150,-20 -146,80 -164,164 C-168,212 -108,222 -84,186 L84,186 C108,222 168,212 164,164 C146,80 150,-20 96,-76 Z" c={HAIR} dp={9} line={2}><Strands x={[92, 106, 120, 134, 148]} y0={-70} y1={200} c={HAIR} /></Vol>
      <Tufts pts={lock} w={26} c={HAIR} n={26} len={34} dir={[-0.12, 1]} seed={2} sw={2.4} /><Tufts pts={mir(lock)} w={26} c={HAIR} n={26} len={34} dir={[0.12, 1]} seed={6} sw={2.4} />
      <g transform="translate(0 84)"><Vol d={limb(100, 44, 40, 58)} c={C.skinM} dp={7} line={2} /></g>
      <Vol d="M-88,-64 C-92,-128 92,-128 88,-64 L90,14 C88,76 52,124 0,124 C-52,124 -88,76 -90,14 Z" c={C.skin} dp={8} sh={0.07} line={2.3} />
      <Face f={f} skin={C.skin} ex={38} ey={-14} ew={23} eh={12.5} iris="#5a4630" brow={shade(HAIR, -0.2)} bw={8} my={74} mw={21} lip="#B0584B" nose={46} nw={13}
        mous={<g><path d="M-3,52 C-16,48 -34,52 -46,46 C-40,62 -18,62 -3,58 Z M3,52 C16,48 34,52 46,46 C40,62 18,62 3,58 Z" fill={HAIR} stroke={shade(HAIR, -0.4)} strokeWidth={1.4} /><path d="M-7,98 Q0,94 7,98 L3,116 Q0,120 -3,116 Z" fill={HAIR} /></g>} />
      {top !== "cap" && <Vol d="M0,-104 C-58,-112 -96,-74 -104,24 C-122,20 -130,-20 -122,-70 C-110,-140 -50,-160 0,-138 C50,-160 110,-140 122,-70 C130,-20 122,20 104,24 C96,-74 58,-112 0,-104 Z" c={HAIR} dp={7} line={2}><path d="M-6,-130 C-60,-126 -100,-80 -112,0 M6,-130 C60,-126 100,-80 112,0 M-4,-118 C-50,-116 -86,-78 -100,-20 M4,-118 C50,-116 86,-78 100,-20" stroke={shade(HAIR, 0.22)} strokeWidth={3.4} fill="none" /></Vol>}
      {top === "hat" && <g transform="rotate(-5)"><Vol d="M-96,-92 C-100,-190 -60,-214 0,-212 C60,-214 100,-190 96,-92 Z" c="#3A2620" pat="weave" po={0.8} dp={9} /><path d="M-97,-104 C-40,-90 40,-90 97,-104" stroke="url(#goldG)" strokeWidth={17} fill="none" /><Vol d="M-206,-84 C-170,-126 170,-130 206,-92 C170,-54 -160,-46 -206,-84 Z" c="#3A2620" pat="weave" po={0.8} dp={7} /><g transform="translate(74 -116)"><Plume k={plume} /></g></g>}
      {top === "cap" && <><Vol d="M-104,-56 C-122,-150 -74,-204 4,-208 C92,-208 126,-146 106,-56 C70,-82 -66,-82 -104,-56 Z" c={LINEN} pat="weave" po={0.35} dp={10} sh={0.08} line={2.4}>
        <path d="M-30,-204 C-46,-160 -52,-130 -50,-100 M34,-206 C52,-166 56,-130 54,-100" stroke="#a99a78" strokeWidth={4} fill="none" opacity={0.7} />
      </Vol>
      <Vol d="M-112,-44 C-70,-76 70,-76 112,-44 L116,-90 C70,-122 -70,-122 -116,-90 Z" c="#F6EFDF" dp={5} sh={0.06} line={2.2} />
      <g fill="#F6EFDF" stroke="#8f7f5e" strokeWidth={1.6}>{arcP(0, 26, 176, 128, 226, 314, 15).map(([x, y], i) => <circle key={i} cx={x} cy={y - 14} r={8} />)}</g></>}
      {sweat > 0 && <g opacity={sweat}>{[[-74, -26, 1], [80, 6, 0.8], [-62, 40, 0.7]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><path d="M0,-17 C9,-3 11,5 0,12 C-11,5 -9,-3 0,-17 Z" fill="#E7F0F2" stroke="#7d8f94" strokeWidth={1.8} /><ellipse cx={-3} cy={2} rx={2.4} ry={4} fill="#fff" /></g>)}</g>}
    </g>
  );
};
/* ---------- his wife: an adult woman in a linen coif, auburn curls ---------- */
export const WifeHead: React.FC<{ f: F }> = ({ f }) => {
  const hair = "#7C3F20", curl: P2[] = [[-84, 10], [-98, 70], [-94, 130]];
  return (
    <g>
      <g transform={`rotate(${f.tilt ?? 0} 0 60)`}><Tufts pts={curl} w={36} c={hair} n={60} len={46} dir={[-0.1, 1]} seed={3} sw={3.4} /><Tufts pts={mir(curl)} w={36} c={hair} n={60} len={46} dir={[0.1, 1]} seed={9} sw={3.4} /></g>
      <QueenHead f={f} hood="none" hair={hair} iris="#5b6b3c" />
      <g transform={`rotate(${f.tilt ?? 0} 0 60)`}>
        <Vol d="M-100,36 C-130,-60 -104,-168 0,-172 C104,-168 130,-60 100,36 C96,-26 74,-80 0,-94 C-74,-80 -96,-26 -100,36 Z" c={LINEN} pat="weave" po={0.35} dp={8} sh={0.08} line={2.3}><path d="M-60,-150 C-74,-120 -84,-90 -88,-50 M60,-150 C74,-120 84,-90 88,-50 M0,-170 V-96" stroke="#a99a78" strokeWidth={3.6} fill="none" opacity={0.7} /></Vol>
        <g fill="#F6EFDF" stroke="#8f7f5e" strokeWidth={1.5}>{arcP(0, 22, 98, 118, 176, 364, 21).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8.5} />)}</g>
      </g>
    </g>
  );
};
/* linen nightshirt, buttoned to the neck (+ her wool shawl) */
export const Shirt: React.FC<{ shawl?: boolean }> = ({ shawl }) => (
  <g>
    <Vol d="M-66,132 C-150,142 -204,176 -212,256 L-228,560 L228,560 L212,256 C204,176 150,142 66,132 C40,158 -40,158 -66,132 Z" c={LINEN} pat="weave" po={0.35} dp={12} sh={0.09}>
      {[-150, -96, -44, 44, 96, 150].map((x) => <path key={x} d={`M${x * 0.6},150 C${x * 0.95},260 ${x},400 ${x * 1.05},560`} stroke="#a99a78" strokeWidth={5} fill="none" opacity={0.6} />)}
      <path d="M0,160 V560" stroke="#8f7f5e" strokeWidth={3} />{[210, 270, 330, 390].map((y) => <circle key={y} cx={0} cy={y} r={6.5} fill="#d8c9a4" stroke="#6b5638" strokeWidth={2} />)}
    </Vol>
    <g fill="#F6EFDF" stroke="#8f7f5e" strokeWidth={1.6}>{arcP(0, 132, 72, 34, 176, 4, 11).map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={12} ry={15} />)}</g>
    {shawl && <Vol d="M-84,130 C-170,140 -226,190 -236,290 L-246,560 L-120,560 C-116,420 -70,300 0,236 C70,300 116,420 120,560 L246,560 L236,290 C226,190 170,140 84,130 C60,180 26,206 0,216 C-26,206 -60,180 -84,130 Z" c="#6A5A33" pat="weave" po={0.8} dp={11}>{[-190, -140, 140, 190].map((x) => <path key={x} d={`M${x * 0.7},150 C${x},260 ${x * 1.05},400 ${x},560`} stroke="#2c2410" strokeWidth={6} fill="none" opacity={0.4} />)}</Vol>}
  </g>
);
export type ArmsP = { hL?: P2; hR?: P2; kL?: HandK; kR?: HandK; pL?: React.ReactNode; pR?: React.ReactNode; bL?: number; bR?: number; rL?: number; rR?: number; c?: string; only?: "L" | "R" };
export const Arms: React.FC<ArmsP> = ({ hL = [-150, 520], hR = [150, 520], kL = "rest", kR = "rest", pL, pR, bL = 1, bR = -1, rL = 0, rR = 0, c = LINEN, only }) => {
  const lin = c === LINEN;
  const A = {
    up: <Vol d={limb(172, 48, 58, 48)} c={c} pat="weave" po={0.45} dp={9} />, fore: <Vol d={limb(150, 46, 50, 34)} c={c} pat="weave" po={0.45} dp={8} />,
    cuff: <g>{lin ? <g fill="#F6EFDF" stroke="#8f7f5e" strokeWidth={1.6}>{[-32, -16, 0, 16, 32].map((x) => <ellipse key={x} cx={x} cy={150} rx={11} ry={13} />)}</g> : <Vol d={rr(-37, 124, 74, 28, 8)} c={LINEN} dp={3} />}</g>,
  };
  return (
    <g>
      {only !== "R" && <Arm S={[-176, 218]} T={hL} L={[172, 158]} bend={bL} {...A} hand={kL} hs={-1} hr={rL} prop={pL} />}
      {only !== "L" && <Arm S={[176, 218]} T={hR} L={[172, 158]} bend={bR} {...A} hand={kR} hs={1} hr={rR} prop={pR} />}
    </g>
  );
};

/* ---------- the examiners: black robes, white falling bands ---------- */
const DH = ["#8d8980", "#4a3524", "#c9c3b4", "#6b4a2c"];
export const Hat: React.FC<{ v: number; back?: boolean }> = ({ v }) => v % 3 === 0 ? (
  <g><Vol d="M-92,-78 L-76,-214 C-40,-230 40,-230 76,-214 L92,-78 Z" c="#2A2429" pat="weave" po={0.8} dp={9} /><path d="M-90,-94 C-40,-80 40,-80 90,-94" stroke="#8C6A35" strokeWidth={15} fill="none" /><Vol d="M-192,-66 C-150,-106 150,-106 192,-66 C150,-34 -150,-34 -192,-66 Z" c="#2A2429" pat="weave" po={0.8} dp={6} /></g>
) : v % 3 === 1 ? <Vol d="M-95,-50 C-100,-142 100,-142 95,-50 C60,-78 -60,-78 -95,-50 Z" c="#2A2429" pat="weave" po={0.8} dp={7} />
  : <g><Vol d="M-100,-52 L-132,-160 C-60,-196 60,-196 132,-160 L100,-52 C60,-78 -60,-78 -100,-52 Z" c="#2F2528" pat="weave" po={0.8} dp={8}><path d="M0,-190 V-70 M-70,-180 L-52,-70 M70,-180 L52,-70" stroke="#0d090c" strokeWidth={5} /></Vol><Vol d={ell(0, -182, 17, 12)} c="#5B1620" dp={3} /></g>;
export const Doc: React.FC<{ v?: number; f: F; specs?: boolean; robe?: string } & ArmsP> = ({ v = 0, f, specs, robe = ROBE, ...arms }) => {
  const h = DH[v % 4], long = v % 3 !== 0, side: P2[] = [[-92, -40], [-108, 40], [-108, 110]];
  return (
    <g>
      <Vol d="M-92,128 C-190,144 -236,210 -240,320 L-266,820 L266,820 L240,320 C236,210 190,144 92,128 Z" c={robe} pat="weave" po={0.6} dp={13}>{[-170, -110, -50, 50, 110, 170].map((x) => <path key={x} d={`M${x * 0.6},170 C${x},330 ${x * 1.05},560 ${x * 1.15},820`} stroke="#000" strokeWidth={8} fill="none" opacity={0.4} />)}</Vol>
      <g transform={`rotate(${f.tilt ?? 0} 0 110)`}>
        {long && <><Vol d="M-90,-70 C-128,-10 -126,80 -128,136 C-90,170 90,170 128,136 C126,80 128,-10 90,-70 Z" c={h} dp={8} line={2} /><Tufts pts={side} w={40} c={h} n={60} len={50} dir={[-0.1, 1]} seed={v + 2} /><Tufts pts={mir(side)} w={40} c={h} n={60} len={50} dir={[0.1, 1]} seed={v + 12} /></>}
      </g>
      <Vol d="M-92,108 L92,108 L122,212 L14,200 L0,152 L-14,200 L-122,212 Z" c={LINEN} pat="weave" po={0.3} dp={5} />
      <g transform={`rotate(${f.tilt ?? 0} 0 110)`}>
        <Vol d="M-82,-60 C-84,-118 84,-118 82,-60 L84,18 C84,84 46,118 0,118 C-46,118 -84,84 -84,18 Z" c={C.skinM} dp={8} sh={0.08} />
        {v % 4 !== 1 && <><Vol d={`M-84,8 C-72,36 -44,42 0,40 C44,42 72,36 84,8 C86,90 44,${v % 2 ? 150 : 176} 0,${v % 2 ? 154 : 184} C-44,${v % 2 ? 150 : 176} -86,90 -84,8 Z`} c={h} dp={7} sh={0.09} line={null} /><Tufts pts={[[-78, 44], [-40, 90], [0, 104], [40, 90], [78, 44]]} w={40} c={h} n={70} len={44} seed={v + 3} /></>}
        <Face f={f} skin={C.skinM} ex={36} ey={-18} ew={21} eh={10.5} iris="#5a4630" brow={shade(h, -0.3)} bw={9} my={68} mw={19} lip="#A5564A" nose={44} nw={15}
          mous={<path d="M0,44 C-18,38 -40,46 -52,58 C-34,62 -14,60 0,54 C14,60 34,62 52,58 C40,46 18,38 0,44 Z" fill={h} stroke={shade(h, -0.4)} strokeWidth={1.4} />} />
        {specs && <g fill="#dfe8ea" fillOpacity={0.16} stroke="#2b1a0d" strokeWidth={5}><circle cx={-36} cy={-16} r={30} /><circle cx={36} cy={-16} r={30} /><path d="M-8,-22 Q0,-34 8,-22" fill="none" /></g>}
        <Hat v={v} />
      </g>
      <Arms c={robe} {...arms} />
    </g>
  );
};
export const DocBack: React.FC<{ v?: number; tilt?: number; you?: boolean }> = ({ v = 0, tilt = 0, you }) => {
  const h = DH[v % 4];
  return (
    <g>
      <Vol d="M-92,128 C-200,144 -262,220 -270,340 L-290,820 L290,820 L270,340 C262,220 200,144 92,128 Z" c={you ? "#6A4526" : "#2B242C"} pat="weave" po={0.6} dp={13}>{[-150, -70, 0, 70, 150].map((x) => <path key={x} d={`M${x * 0.6},190 C${x},360 ${x * 1.05},560 ${x * 1.15},820`} stroke="#000" strokeWidth={9} fill="none" opacity={0.45} />)}</Vol>
      <Vol d="M-112,104 L112,104 L150,190 C60,224 -60,224 -150,190 Z" c={LINEN} pat="weave" po={0.3} dp={6} />
      <g transform={`rotate(${tilt} 0 130)`}>
        <Vol d={v % 3 ? "M-88,-76 C-132,10 -124,110 -114,164 C-60,196 60,196 114,164 C124,110 132,10 88,-76 Z" : "M-86,-76 C-104,0 -96,84 -78,126 C-40,150 40,150 78,126 C96,84 104,0 86,-76 Z"} c={h} dp={9} line={2}><Strands x={[8, 28, 48, 68, 88, 108]} y0={-80} y1={v % 3 ? 190 : 150} c={h} /></Vol>
        {you ? <Vol d="M-96,-40 C-108,-150 108,-150 96,-40 C60,-60 -60,-60 -96,-40 Z" c={h} dp={8} line={null}><path d="M0,-124 C-40,-110 -66,-80 -74,-40 M0,-124 C40,-110 66,-80 74,-40 M0,-124 V-40" stroke={shade(h, 0.2)} strokeWidth={4} fill="none" /></Vol> : <Hat v={v} />}
      </g>
    </g>
  );
};
/* an examiner seen from straight above: shoulders + hat */
export const DocTop: React.FC<{ v?: number; r?: number }> = ({ v = 0, r = 0 }) => (
  <g transform={`rotate(${r})`}>
    <ellipse cx={14} cy={22} rx={200} ry={120} fill="url(#softSh)" />
    <Vol d="M-170,20 C-176,-44 -110,-66 0,-64 C110,-66 176,-44 170,20 C160,78 90,88 0,86 C-90,88 -160,78 -170,20 Z" c="#2B242C" pat="weave" po={0.6} dp={9} />
    <Vol d={ell(0, 8, 128, 80)} c={LINEN} dp={5} />
    {v % 3 === 0 ? <g><Vol d={ell(0, 0, 108, 102)} c="#4A3E46" pat="weave" po={0.8} dp={7} /><circle r={66} fill="#0d090c" opacity={0.5} cx={5} cy={6} /><Vol d={ell(0, 0, 60, 57)} c="#54474F" pat="weave" po={0.8} dp={6} /><circle r={61} fill="none" stroke="#8C6A35" strokeWidth={7} /></g>
      : <g><Vol d={ell(0, 0, 84, 88)} c={DH[v % 4]} dp={7} /><Tufts pts={arcP(0, 0, 66, 68, 0, 360, 13)} w={22} c={DH[v % 4]} n={90} len={26} dir={[0, 0.3]} seed={v} /><Vol d={ell(0, -4, 52, 52)} c="#2A2429" pat="weave" po={0.8} dp={6} /></g>}
  </g>
);

/* ---------- props ---------- */
export const Quill: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}><path d="M0,0 L10,-34 L64,-230 L58,-232 L2,-38 Z" fill="#E9DDC2" stroke="#5a4a30" strokeWidth={2} /><Vol d="M22,-86 C2,-150 26,-250 92,-330 C104,-250 92,-160 34,-84 Z" c="#F1E8D4" dp={5} line={2} /><path d="M24,-82 C44,-160 64,-240 90,-324" stroke="#8f7f5e" strokeWidth={3} fill="none" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${34 + i * 6},${-112 - i * 22} l${-15},${-16} M${36 + i * 6},${-112 - i * 22} l${17},${-9}`} stroke="#a99a78" strokeWidth={2} />)}</g>
);
/* k = how much sand has run down (0..1) */
export const Hourglass: React.FC<{ k: number }> = ({ k }) => {
  const top = 1 - k;
  return (
    <g>
      {[-1, 1].map((s) => <Vol key={s} d={rr(s * 74 - 9, -126, 18, 252, 6)} c={C.wood} pat="grain" po={0.9} dp={3} />)}
      <path d="M-56,-122 C-58,-50 -10,-22 -7,0 C-10,22 -58,50 -56,122 L56,122 C58,50 10,22 7,0 C10,-22 58,-50 56,-122 Z" fill="#dfe8ea" fillOpacity={0.24} stroke="#cfd8d6" strokeWidth={4} />
      {top > 0.03 && <path d={`M${-50 * top - 4},${-14 - 88 * top} Q0,${-6 - 88 * top} ${50 * top + 4},${-14 - 88 * top} C${44 * top},-36 9,-18 0,0 C-9,-18 ${-44 * top},-36 ${-50 * top - 4},${-14 - 88 * top} Z`} fill="#D9A650" />}
      <path d={`M-52,120 C-40,${118 - 84 * k} -14,${112 - 92 * k} 0,${110 - 94 * k} C14,${112 - 92 * k} 40,${118 - 84 * k} 52,120 Z`} fill="#D9A650" />{k < 0.99 && <path d={`M0,0 V${110 - 94 * k}`} stroke="#E9C06B" strokeWidth={4} />}
      <path d="M-40,-104 C-42,-64 -26,-44 -18,-34" stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
      {[-1, 1].map((s) => <Vol key={s} d={rr(-96, s * 136 - 14, 192, 28, 9)} c={C.wood} pat="grain" po={0.9} dp={5} />)}
    </g>
  );
};
/* bare foot seen from its owner's side: heel down, toes up */
export const Foot: React.FC<{ s?: number; c?: string }> = ({ s = 1, c = C.skin }) => (
  <g transform={`scale(${s} 1)`}>
    <Vol d="M-38,30 C-44,-40 -50,-92 -42,-128 C-28,-146 30,-150 44,-132 C48,-90 40,-40 36,30 Z" c={c} dp={6} sh={0.08} />
    {[[-29, -146, 17, 23], [-3, -150, 11.5, 17], [16, -145, 10.5, 15], [32, -137, 9.5, 13], [45, -125, 8, 11]].map(([x, y, a, b], i) => <g key={i}><Vol d={ell(x, y, a, b)} c={c} dp={2.6} line={1.8} /><ellipse cx={x} cy={y - b * 0.42} rx={a * 0.55} ry={b * 0.34} fill="#F6DCC6" stroke={shade(c, -0.35)} strokeWidth={1.4} /></g>)}
  </g>
);
export const fold = (i: number) => rnd(i * 3.3);
