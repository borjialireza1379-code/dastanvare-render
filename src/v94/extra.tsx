import React from "react";
import { C, Pearls, Tufts, Vol, arcP, ell, lerp, limb, rr, shade } from "./art";
import { Queen, type QP } from "./cast82";
import { Arms, HAIR, LINEN, MarquisHead, type ArmsP } from "./cast";
import { Face, Hand, type F } from "./puppet";

// v94: the people and props outside the bed. Origins: Finery and Kid = centre of the head, Lady = feet at (0,0) (head at -930).
export const COAT = "#5A2338";
/* the marquis dressed for Paris: velvet coat, gold braid, lace cravat, plumed hat */
export const Finery: React.FC<{ f: F; top?: "hat" | "hair"; plume?: number; sweat?: number; legs?: boolean; front?: React.ReactNode } & ArmsP> = ({ f, top = "hat", plume, sweat, legs, front, ...arms }) => (
  <g>
    {legs && [-1, 1].map((s) => <g key={s}><Vol d={`M${s * 14},740 L${s * 128},740 C${s * 130},840 ${s * 116},900 ${s * 104},930 L${s * 26},930 C${s * 18},880 ${s * 12},800 ${s * 14},740 Z`} c="#3B2A3A" pat="weave" po={0.6} dp={7} /><Vol d={`M${s * 30},930 L${s * 100},930 C${s * 104},980 ${s * 92},1030 ${s * 88},1062 L${s * 44},1062 C${s * 38},1020 ${s * 28},970 ${s * 30},930 Z`} c="#E6DCC6" dp={5} /><path d={`M${s * 26},934 H${s * 106}`} stroke="url(#goldG)" strokeWidth={13} /><Vol d={`M${s * 40},1050 L${s * 94},1050 C${s * 124},1062 ${s * 142},1084 ${s * 138},1100 L${s * 34},1100 Z`} c={C.black} dp={4} /></g>)}
    <Vol d="M-72,130 C-170,140 -226,186 -232,280 C-214,420 -206,520 -228,790 C-120,826 120,826 228,790 C206,520 214,420 232,280 C226,186 170,140 72,130 Z" c={COAT} pat="damask" po={0.13} dp={14}>
      {[-1, 1].map((s) => <g key={s}><path d={`M${s * 62},140 C${s * 40},340 ${s * 40},560 ${s * 66},820`} stroke="url(#goldG)" strokeWidth={20} fill="none" />{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${s * (54 - 6 * Math.sin((i / 10) * 3.1))},${250 + i * 52} h${s * 62}`} stroke="#D9A650" strokeWidth={7} strokeLinecap="round" />)}</g>)}
    </Vol>
    <Vol d="M-44,200 L44,200 C30,400 32,600 52,812 L-52,812 C-32,600 -30,400 -44,200 Z" c="#B98A46" pat="brocade" po={0.5} dp={7}>{[300, 380, 460, 540, 620, 700].map((y) => <circle key={y} cx={0} cy={y} r={8} fill="#F1CE83" stroke="#5a3a12" strokeWidth={2} />)}</Vol>
    <Vol d="M-92,120 C-40,150 40,150 92,120 L104,176 C70,196 50,196 34,190 L48,318 C20,336 -20,336 -48,318 L-34,190 C-50,196 -70,196 -104,176 Z" c="#F6EFDF" pat="weave" po={0.3} dp={7}>{[-26, -9, 9, 26].map((x) => <path key={x} d={`M${x * 0.6},180 C${x},230 ${x * 1.2},280 ${x * 1.3},330`} stroke="#a99a78" strokeWidth={4} fill="none" />)}</Vol>
    <g fill="#F6EFDF" stroke="#8f7f5e" strokeWidth={1.6}>{[-36, -18, 0, 18, 36].map((x) => <circle key={x} cx={x} cy={324 - Math.abs(x) * 0.14} r={10} />)}</g>
    <MarquisHead f={f} top={top} plume={plume} sweat={sweat} />
    {front}
    <Arms c={COAT} {...arms} />
  </g>
);
/* Paris ladies and the bride: the v82 gown with loose 1650s ringlets */
export const Lady: React.FC<QP & { wreath?: boolean }> = ({ wreath, hair = "#6b3f22", ...p }) => (
  <g>
    <Queen hood="none" hair={hair} {...p} />
    <g transform={`translate(0 ${-930 + (p.bob ?? 0)}) rotate(${p.f.tilt ?? 0} 0 60)`}>
      {[-1, 1].map((s) => <g key={s}><Vol d={`M${s * 70},-70 C${s * 116},-60 ${s * 128},10 ${s * 118},86 C${s * 108},104 ${s * 86},100 ${s * 84},80 C${s * 92},30 ${s * 88},-20 ${s * 70},-70 Z`} c={hair} dp={5} line={2} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${s * (86 + i * 3)},${-34 + i * 32} q${s * 16},${10} ${s * 30},${-2}`} stroke={shade(hair, 0.28)} strokeWidth={4} fill="none" strokeLinecap="round" />)}</g>)}
      <Vol d="M-86,-50 C-92,-124 -40,-138 0,-126 C40,-138 92,-124 86,-50 C60,-88 30,-96 0,-98 C-30,-96 -60,-88 -86,-50 Z" c={hair} dp={5} line={2} /><Vol d={ell(0, -138, 44, 27)} c={hair} dp={5} line={2} />
      {wreath ? <g>{arcP(0, -40, 92, 82, 196, 344, 11).map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={9 * Math.cos((a * Math.PI) / 180)} cy={9 * Math.sin((a * Math.PI) / 180)} r={8} fill={i % 2 ? "#F6EFDF" : "#D98C7A"} stroke="#6b3a30" strokeWidth={1} />)}<circle r={5} fill="#E0B45A" /></g>)}</g> : <Pearls pts={arcP(0, -92, 60, 40, 200, 340, 9)} r={5} />}
    </g>
  </g>
);
export const Fan: React.FC<{ c?: string }> = ({ c = "#A8642A" }) => (
  <g><path d={`M0,0 L${-150},${-96} A178,178 0 0 1 150,-96 Z`} fill={c} stroke="#2a160d" strokeWidth={3} /><path d={`M-138,-88 A164,164 0 0 1 138,-88 L108,-68 A128,128 0 0 0 -108,-68 Z`} fill="#F1E3C0" opacity={0.75} />{Array.from({ length: 11 }, (_, i) => { const a = lerp(-147.4, -32.6, i / 10) * (Math.PI / 180); return <path key={i} d={`M0,0 L${178 * Math.cos(a)},${178 * Math.sin(a)}`} stroke="#4b2c0a" strokeWidth={4} />; })}<circle r={9} fill="url(#goldG)" /></g>
);
const KC = ["#7A2A2E", "#46523A", "#8A6430", "#5A2338", "#3F4A57", "#8E5A2A", "#6A5A33"];
export const Kid: React.FC<{ i: number; f: F }> = ({ i, f }) => {
  const girl = i % 2 === 1, h = i % 3 === 2 ? "#8a5a34" : HAIR, c = KC[i % 7];
  return (
    <g>
      <Vol d="M-60,110 C-130,122 -150,170 -156,240 L-170,560 L170,560 L156,240 C150,170 130,122 60,110 Z" c={c} pat="damask" po={0.12} dp={9} />
      <Vol d={girl ? "M-100,-60 C-134,0 -128,90 -118,150 C-60,176 60,176 118,150 C128,90 134,0 100,-60 Z" : "M-98,-60 C-122,-10 -118,50 -106,96 C-60,120 60,120 106,96 C118,50 122,-10 98,-60 Z"} c={h} dp={8} line={2} />
      <Vol d="M-96,96 L96,96 L118,176 C60,196 -60,196 -118,176 Z" c={LINEN} pat="weave" po={0.3} dp={5} />
      <g transform={`rotate(${f.tilt ?? 0} 0 90)`}>
        <Vol d="M-90,-40 C-94,-116 94,-116 90,-40 C96,40 62,106 0,108 C-62,106 -96,40 -90,-40 Z" c={C.skin} dp={7} sh={0.06} line={2.2} />
        <Face f={f} skin={C.skin} ex={38} ey={0} ew={23} eh={15} iris="#5a4630" brow={shade(h, -0.1)} bw={6} my={66} mw={15} lip="#C0665A" nose={34} nw={9} lash={girl} />
        <Vol d="M0,-86 C-52,-92 -88,-58 -96,14 C-112,-10 -116,-56 -102,-92 C-84,-140 -40,-142 0,-126 C40,-142 84,-140 102,-92 C116,-56 112,-10 96,14 C88,-58 52,-92 0,-86 Z" c={h} dp={6} line={2} />
        {girl && [-1, 1].map((s) => <path key={s} d={`M${s * 84},-78 l${s * 34},-20 l${s * 2},38 Z M${s * 84},-78 l${s * -26},-26 l${s * -8},32 Z`} fill="#D98C7A" stroke="#6b3a30" strokeWidth={2} strokeLinejoin="round" />)}
      </g>
    </g>
  );
};
/* a chair seen from behind, back rail at y = 0 */
export const Chair: React.FC = () => (
  <g>{[-1, 1].map((s) => <Vol key={s} d={rr(s * 118 - 15, -30, 30, 640, 8)} c={C.wood} pat="grain" po={0.9} dp={4} />)}<Vol d="M-120,-10 C-60,-34 60,-34 120,-10 V70 C60,50 -60,50 -120,70 Z" c={C.wood} pat="grain" po={0.9} dp={6} /><Vol d={rr(-104, 90, 208, 170, 8)} c="#6E1C28" pat="damask" po={0.25} dp={8} /><Vol d={rr(-132, 300, 264, 44, 10)} c={C.wood} pat="grain" po={0.9} dp={5} /></g>
);
export const CoinStack: React.FC<{ n: number; seed?: number }> = ({ n, seed = 0 }) => (
  <g>{Array.from({ length: Math.ceil(n) }, (_, i) => { const last = i === Math.ceil(n) - 1 ? n - i : 1, x = 5 * Math.sin(i * 2.3 + seed); return <g key={i} transform={`translate(${x} ${-i * 19 - (1 - last) * 90})`} opacity={Math.min(1, last * 3)}><path d="M-52,0 V14 A52,17 0 0 0 52,14 V0 Z" fill="#A8692A" stroke="#4b2c0a" strokeWidth={2} /><ellipse rx={52} ry={17} fill="#F2B860" stroke="#4b2c0a" strokeWidth={2} /><ellipse rx={37} ry={11} fill="none" stroke="#A8692A" strokeWidth={3} /></g>; })}</g>
);
/* the decree, centred, 380 x 500 */
export const Decree: React.FC<{ text?: boolean }> = ({ text = true }) => (
  <g>
    <Vol d="M-190,-250 L-40,-254 L110,-248 L190,-251 L193,-40 L188,130 L191,250 L30,253 L-120,248 L-190,251 L-193,60 L-188,-110 Z" c={C.paper} dp={9} sh={0.05}><path d="M-190,-84 L190,-80 M-190,88 L190,84" stroke="#8d6f3c" strokeWidth={5} opacity={0.26} /></Vol>
    {text ? <g fontFamily="Nastaliq" fill="#23120a" direction="rtl" textAnchor="middle"><text y={-150} fontSize={62}>حکم دادگاه</text><text y={-10} fontSize={50}>ازدواج دوباره:</text><text y={122} fontSize={72} fill="#7E1420">ممنوع</text></g> : <g stroke="#2B170B" strokeWidth={4} opacity={0.6} strokeLinecap="round">{[-180, -140, -100, -60, -20, 20, 60].map((y, i) => <path key={y} d={`M${i % 3 === 2 ? -70 : -150},${y} H150`} />)}</g>}
    <g transform="translate(-126 196)"><Vol d={ell(0, 0, 36, 35)} c="#A81E2C" dp={5} /><circle r={21} fill="none" stroke="#5d0c15" strokeWidth={4} /></g>
  </g>
);
/* fist with the index finger up; wrist at (0,0), finger towards -y */
export const Point: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s} -1)`}><g transform="translate(-14 52)"><Vol d={limb(64, 9, 9.4, 7) + ell(0, 64, 7, 7)} c={C.skinM} dp={2.6} line={null} /><path d="M-9,0 C-9.6,26 -8,54 -6,68 Q0,76 6,68 C8,54 9.6,26 9,0" fill="none" stroke={shade(C.skinM, -0.55)} strokeWidth={1.8} /></g><Hand k="fist" c={C.skinM} /></g>;
export const Magnifier: React.FC = () => <g><Vol d={rr(-9, 60, 18, 150, 8)} c={C.wood} pat="grain" po={0.9} dp={3} /><circle r={62} fill="#dfe8ea" opacity={0.28} /><circle r={62} fill="none" stroke="#5a3a12" strokeWidth={18} /><circle r={62} fill="none" stroke="url(#goldG)" strokeWidth={13} /><path d="M-38,-14 A42,42 0 0 1 -8,-40" stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" /></g>;
export const Bouquet: React.FC = () => (
  <g><path d="M-10,0 L-26,150 M4,0 L2,160 M16,0 L30,150" stroke="#4c5a34" strokeWidth={9} strokeLinecap="round" /><Tufts pts={[[-80, 0], [0, 30], [80, 0]]} w={50} c="#5E7040" n={50} len={44} dir={[0, -0.6]} seed={4} sw={6} />{[[-62, -20], [0, -54], [60, -22], [-32, 14], [32, 16], [-30, -66], [36, -70]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={19 * Math.cos((a * Math.PI) / 180)} cy={19 * Math.sin((a * Math.PI) / 180)} r={17} fill={i % 2 ? "#D98C7A" : "#F6EFDF"} stroke="#6b3a30" strokeWidth={1.6} />)}<circle r={11} fill="#E0B45A" /></g>)}</g>
);
