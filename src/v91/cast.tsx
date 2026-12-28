import React from "react";
import { C, Gem, Tufts, Vol, cl, ell, lerp, limb, rnd, rr, shade } from "./art";
import { Arm, Face, Hand, type F, type HandK, type Hd } from "./puppet";
export { live, Hand, type F, type Hd } from "./puppet";

// v91 cast, from the v85 kit: Sistan about 850 AD. Figure units: feet at (0,0), up is negative.
// «تو» is always in indigo with an ochre sash (dusty turban as a thief, white one with a jewel as emir); the ruler is in wine red with a grey beard.
export type Beard = "full" | "short" | "long" | "mous" | "shah" | "none";
export type Hat = "taj" | "royal" | "shah" | "felt" | "none";
export const SKIN = "#DDAA82", SKIN2 = "#C98F66";
export const YOU = { robe: "#2B4163", coat: null as string | null, trim: "#8C7A55", sash: "#B5792E", hair: "#1D1412", beard: "short" as Beard, skin: SKIN, wrap: "#A58A62", iris: "#4a2f1a" };
export const EMIR = { ...YOU, robe: "#2C4F80", coat: "#182C4C", trim: C.gold, sash: "#D9A33E", beard: "full" as Beard, wrap: "#F4EBD4", hat: "royal" as Hat };
export const RULER = { robe: "#8A2430", coat: "#4E0F1B", trim: "#E3B34C", sash: "#D9A33E", hair: "#8d8478", beard: "long" as Beard, skin: "#D3A07A", wrap: "#EAD9AE", hat: "royal" as Hat, iris: "#5d6a4a" };

/* ---------- the dagger: guard at (0,0), blade down, hilt up ---------- */
export const Khanjar: React.FC<{ gl?: number; blade?: boolean }> = ({ gl = 0, blade = true }) => (
  <g>
    {blade && <g><path d="M-18,-4 C-26,90 -16,190 34,282 C36,190 30,90 18,-4 Z" fill="url(#steelG)" stroke="#23282c" strokeWidth={3} strokeLinejoin="round" /><path d="M-2,4 C-6,96 2,180 30,262" stroke="#4a525a" strokeWidth={4} fill="none" /><path d="M-13,4 C-19,90 -10,176 26,256" stroke="#fff" strokeWidth={3} fill="none" opacity={0.65} /></g>}
    <Vol d="M-17,0 C-11,-34 -11,-62 -30,-100 C-16,-116 16,-116 30,-100 C11,-62 11,-34 17,0 Z" c="#E9DEC3" dp={5} line={2.6} />
    <Vol d={rr(-27, -9, 54, 20, 8)} c="#B98235" dp={3} /><Vol d="M-32,-100 C-18,-120 18,-120 32,-100 C18,-90 -18,-90 -32,-100 Z" c="#B98235" dp={3} />
    <Gem x={0} y={-50} r={8} c="#A3182A" /><Gem x={0} y={-78} r={5} c="#1E8E86" /><Gem x={0} y={-24} r={5} c="#1E8E86" />
    {gl > 0 && <g opacity={gl} transform="translate(4 110)"><circle r={130} fill="url(#glow)" /><path d="M0,-120 L9,-9 L104,0 L9,9 L0,120 L-9,9 L-104,0 L-9,-9 Z" fill="#fff" /></g>}
  </g>
);
export const Sheath: React.FC = () => (
  <g><Vol d="M-25,0 C-33,94 -22,204 34,304 C48,306 50,300 48,290 C44,190 38,94 25,0 Z" c="#5A1420" pat="brocade" po={0.5} dp={5} /><Vol d="M-28,-4 L28,-4 L30,34 L-30,34 Z" c="#B98235" dp={3} /><Vol d="M4,232 C14,262 24,286 34,306 C48,308 50,300 48,290 L46,226 Z" c="#B98235" dp={3} /></g>
);
/* where the dagger sits in the sash (figure units) and how far it comes out */
const DG = { x: 34, y: -566, r: 34 };
export const hilt = (draw: number): [number, number] => { const a = (DG.r * Math.PI) / 180, d = 62 + draw * 150; return [DG.x + Math.sin(a) * d, DG.y - Math.cos(a) * d]; };

/* ---------- headgear, around a head whose half width is ~84 and whose brow line is y = -58 ---------- */
const Wrap: React.FC<{ c: string; stripe?: string; w?: number; h?: number }> = ({ c, stripe, w = 1, h = 1 }) => {
  const d = `M${-98 * w},-50 C${-158 * w},-66 ${-164 * w},${-128 * h} ${-120 * w},${-160 * h} C${-70 * w},${-196 * h} ${70 * w},${-196 * h} ${120 * w},${-160 * h} C${164 * w},${-128 * h} ${158 * w},-66 ${98 * w},-50 C${56 * w},-78 ${-56 * w},-78 ${-98 * w},-50 Z`;
  return (
    <Vol d={d} c={c} pat="weave" po={0.35} dp={11} sh={0.1}>
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <g key={i}><path d={`M${i * 44 * w - 96},-36 C${i * 44 * w - 60},${-96 * h} ${i * 44 * w + 10},${-140 * h} ${i * 44 * w + 78},${-196 * h}`} stroke={shade(c, -0.45)} strokeWidth={5} fill="none" opacity={0.55} /><path d={`M${i * 44 * w - 89},-36 C${i * 44 * w - 53},${-96 * h} ${i * 44 * w + 17},${-140 * h} ${i * 44 * w + 85},${-196 * h}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5} />
        {stripe && <path d={`M${i * 44 * w - 72},-36 C${i * 44 * w - 36},${-96 * h} ${i * 44 * w + 34},${-140 * h} ${i * 44 * w + 102},${-196 * h}`} stroke={stripe} strokeWidth={13} fill="none" opacity={0.9} />}</g>)}
      <path d={`M${-128 * w},-74 C${-60 * w},-112 ${60 * w},-112 ${128 * w},-74`} stroke={shade(c, -0.4)} strokeWidth={5} fill="none" opacity={0.6} />
    </Vol>
  );
};
const Plume: React.FC<{ x?: number; c?: string; s?: number }> = ({ x = 0, c = "#1b1512", s = 1 }) => (
  <g transform={`translate(${x} -104) scale(${s})`}><Tufts pts={[[0, -40], [10, -110], [34, -172]]} w={24} c={c} n={90} len={42} dir={[0.5, -0.75]} seed={5} sw={3.4} /><path d="M0,0 C2,-60 10,-120 40,-186" stroke="url(#goldG)" strokeWidth={5} fill="none" /><Vol d="M0,-52 C20,-30 22,-4 0,20 C-22,-4 -20,-30 0,-52 Z" c="#B98235" dp={3} /><Gem x={0} y={-10} r={9} /></g>
);
export const Headgear: React.FC<{ hat: Hat; wrap?: string; baton?: string }> = ({ hat, wrap = "#CDB68C" }) =>
  hat === "none" ? null : hat === "felt" ? (
    <g><Vol d="M-92,-56 C-100,-150 -56,-214 6,-216 C70,-212 104,-150 92,-56 C50,-80 -50,-80 -92,-56 Z" c="#6E4A2E" pat="weave" po={0.8} dp={9} /><Vol d="M-100,-46 C-108,-74 -60,-92 0,-92 C60,-92 108,-74 100,-46 C60,-70 -60,-70 -100,-46 Z" c={C.fur} dp={5} /><Tufts pts={[[-98, -62], [0, -82], [98, -62]]} w={26} c={C.fur} n={90} len={22} dir={[0, 1]} seed={6} /></g>
  ) : hat === "shah" ? (
    <g><Wrap c="#F1E2B8" stripe="#A9762F" w={1.22} h={0.98} /><Plume x={0} s={0.95} /><Plume x={92} s={0.7} c="#3a2a20" /></g>
  ) : (
    <g><Wrap c={wrap} w={hat === "royal" ? 1.14 : 0.97} h={hat === "royal" ? 1.06 : 0.88} />{hat === "royal" && <><Plume s={0.95} /><path d="M-138,-92 C-70,-60 70,-60 138,-92" stroke="url(#goldG)" strokeWidth={8} fill="none" /><Gem x={-62} y={-72} r={7} c="#1E8E86" /><Gem x={62} y={-72} r={7} c="#1E8E86" /></>}</g>
  );

/* ---------- men ---------- */
export type HeadP = { f: F; skin?: string; hair?: string; beard?: Beard; hat?: Hat; wrap?: string; baton?: string; iris?: string; fw?: number; old?: boolean };
export const ManHead: React.FC<HeadP> = ({ f, skin = SKIN, hair = "#2B1A12", beard = "short", hat = "taj", wrap, baton, iris = "#4a2f1a", fw = 84 }) => {
  const d = (f.open ?? 0) * 24, bd = beard === "long" ? 236 : beard === "full" ? 178 : 146;
  const M = (k: number) => `M0,42 C${-16 * k},36 ${-46 * k},44 ${-62 * k},${66 + 6 * k} C${-44 * k},70 -20,62 0,56 C20,62 ${44 * k},70 ${62 * k},${66 + 6 * k} C${46 * k},44 ${16 * k},36 0,42 Z`;
  return (
    <g transform={`rotate(${f.tilt ?? 0} 0 60)`}>
      {[-1, 1].map((s) => <Vol key={s} d={ell(s * (fw + 1), -4, 12, 22)} c={shade(skin, -0.12)} dp={3} />)}
      <Vol d={`M${-fw},-60 C${-fw},-120 ${fw},-120 ${fw},-60 L${fw + 1},18 C${fw - 2},84 46,118 0,118 C-46,118 ${-fw + 2},84 ${-fw - 1},18 Z`} c={skin} dp={8} sh={0.07} />
      {(beard === "full" || beard === "short" || beard === "long") && <>
        <Vol d={`M${-fw - 3},-16 C${-fw + 10},34 -46,46 0,38 C46,46 ${fw - 10},34 ${fw + 3},-16 C${fw + 9},${70 + d} ${beard === "long" ? 40 : 54},${bd - 4 + d} 0,${bd + d} C${beard === "long" ? -40 : -54},${bd - 4 + d} ${-fw - 9},${70 + d} ${-fw - 3},-16 Z`} c={hair} dp={7} sh={0.09} line={null} />
        <Tufts pts={[[-fw + 24, 44], [-44, 84], [0, 100], [44, 84], [fw - 24, 44]]} w={26} c={hair} n={80} len={beard === "long" ? 66 : beard === "full" ? 44 : 28} seed={3} />
      </>}
      {beard === "shah" && <path d="M-60,70 C-40,104 40,104 60,70" stroke={shade(skin, -0.3)} strokeWidth={16} fill="none" opacity={0.18} strokeLinecap="round" />}
      <Face f={f} skin={skin} ex={36} ey={-18} ew={22} eh={11} iris={iris} brow={shade(hair, -0.1)} bw={beard === "shah" ? 11 : 10} my={66} mw={20} lip="#A5564A" nose={42} nw={15}
        mous={beard === "none" ? null : beard === "shah" || beard === "mous" ? (
          <g>{[-1, 1].map((s) => <g key={s}><Vol d={`M0,40 C${s * 26},34 ${s * 60},42 ${s * 86},62 C${s * 112},84 ${s * 124},112 ${s * 122},146 C${s * 108},120 ${s * 92},102 ${s * 70},88 C${s * 46},74 ${s * 20},66 0,58 Z`} c={hair} dp={4} sh={0.08} line={null} /><Tufts pts={[[s * 4, 46], [s * 50, 56], [s * 92, 82], [s * 114, 120]]} w={12} c={hair} n={46} len={26} dir={[s * 0.6, 0.7]} seed={s + 8} sw={2.4} /></g>)}</g>
        ) : <g><Vol d={M(1)} c={hair} dp={3} sh={0.08} line={null} />{[-1, 1].map((s) => <Tufts key={s} pts={[[s * 4, 46], [s * 32, 50], [s * 56, 64]]} w={8} c={hair} n={22} len={16} dir={[s * 0.8, 0.6]} seed={s + 4} sw={2.2} />)}</g>} />
      <Headgear hat={hat} wrap={wrap} baton={baton} />
    </g>
  );
};
export type PP = Hd & Omit<HeadP, "f"> & { robe?: string; coat?: string | null; trim?: string; sash?: string; dagger?: number | null; seated?: boolean; noHead?: boolean; pat?: string; armUp?: boolean; bR?: number };
export const Pers: React.FC<PP> = ({ f, hL = [-120, -500], hR = [120, -500], kL = "rest", kR = "rest", pL, pR, bob = 0, robe = "#7C3F1E", coat = null, trim = C.gold, sash = "#8E1F2B", dagger = null, seated, noHead, pat = "eslimi", bR = -1, ...h }) => {
  const A = {
    up: <Vol d={limb(168, 50, 62, 47)} c={coat ?? robe} pat={pat} po={0.16} dp={10} />,
    fore: <Vol d={limb(146, 42, 45, 31)} c={robe} pat="brocade" po={0.22} dp={7} />,
    cuff: <Vol d={rr(-36, 116, 72, 27, 8)} c="#B98235" pat="brocade" po={0.5} dp={3} />,
  };
  return (
    <g>
      {seated ? <Vol d="M-120,-560 C-250,-540 -352,-470 -350,-404 C-340,-356 340,-356 350,-404 C352,-470 250,-540 120,-560 Z" c={robe} pat={pat} po={0.18} dp={14}><path d="M-300,-392 C-160,-470 40,-470 210,-400 M300,-392 C200,-452 90,-456 -20,-430" stroke={shade(robe, -0.6)} strokeWidth={9} fill="none" opacity={0.6} /></Vol> : <g>
        {[-1, 1].map((s) => <Vol key={s} d={`M${s * 26},-90 L${s * 104},-90 C${s * 108},-50 ${s * 146},-40 ${s * 176},-26 C${s * 176},-8 ${s * 150},4 ${s * 120},4 L${s * 34},2 Z`} c="#5A2A18" dp={6} />)}
        <Vol d="M-128,-560 L128,-560 C168,-380 220,-190 236,-56 C120,-26 -120,-26 -236,-56 C-220,-190 -168,-380 -128,-560 Z" c={robe} pat={pat} po={0.18} dp={15}>
          {[-150, -84, -26, 60, 118, 170].map((x) => <path key={x} d={`M${x * 0.6},-560 C${x * 0.9},-380 ${x * 1.2},-180 ${x * 1.36},-20`} stroke="#000" strokeWidth={9} fill="none" opacity={0.24} />)}
          <path d="M22,-560 C44,-380 66,-180 74,-20" stroke={trim} strokeWidth={13} fill="none" /><path d="M-240,-66 C-120,-36 120,-36 240,-66" stroke={trim} strokeWidth={15} fill="none" />
        </Vol></g>}
      <g transform={`translate(0 ${bob})`}>
        <Vol d="M-90,-838 C-168,-828 -198,-782 -188,-690 L-140,-540 C-60,-520 60,-520 140,-540 L188,-690 C198,-782 168,-828 90,-838 C40,-814 -40,-814 -90,-838 Z" c={robe} pat={pat} po={0.2} dp={13}>
          <path d="M-62,-846 L62,-846 L6,-716 Z" fill="#EFE6D2" /><path d="M-66,-850 C-24,-770 50,-650 128,-540" stroke={trim} strokeWidth={16} fill="none" /><path d="M66,-850 L4,-716" stroke={trim} strokeWidth={14} fill="none" />
        </Vol>
        {[0, 1, 2].map((i) => <Gem key={i} x={34 + i * 27} y={-690 + i * 44} r={6} c={i % 2 ? "#1E8E86" : "#A3182A"} />)}
        <Vol d="M-146,-572 C-60,-552 60,-552 146,-572 L152,-496 C60,-472 -60,-472 -152,-496 Z" c={sash} pat="brocade" po={0.35} dp={6}>{[0, 1, 2].map((i) => <path key={i} d={`M-160,${-552 + i * 20} C-60,${-530 + i * 20} 60,${-530 + i * 20} 160,${-552 + i * 20}`} stroke="#3a1a08" strokeWidth={3.4} fill="none" opacity={0.5} />)}</Vol>
        {!seated && <Vol d="M-92,-500 L-44,-494 C-40,-420 -44,-370 -34,-316 L-88,-316 C-98,-370 -96,-430 -92,-500 Z" c={sash} pat="brocade" po={0.35} dp={5}>{[-80, -66, -52, -40].map((x) => <path key={x} d={`M${x},-346 V-300`} stroke={trim} strokeWidth={5} />)}</Vol>}
        {coat && [-1, 1].map((s) => <g key={s}><Vol d={seated ? `M${s * 66},-846 C${s * 196},-838 ${s * 240},-780 ${s * 244},-690 L${s * 330},-392 C${s * 250},-372 ${s * 190},-376 ${s * 150},-392 C${s * 140},-520 ${s * 118},-680 ${s * 66},-846 Z` : `M${s * 66},-846 C${s * 196},-838 ${s * 240},-780 ${s * 244},-690 L${s * 296},-66 C${s * 230},-40 ${s * 176},-40 ${s * 134},-50 C${s * 134},-300 ${s * 122},-620 ${s * 66},-846 Z`} c={coat} pat={pat} po={0.16} dp={12} /><path d={seated ? `M${s * 66},-846 C${s * 118},-680 ${s * 140},-520 ${s * 150},-392` : `M${s * 66},-846 C${s * 122},-620 ${s * 134},-300 ${s * 134},-50`} stroke={trim} strokeWidth={15} fill="none" /></g>)}
        {dagger != null && <g transform={`translate(${DG.x} ${DG.y}) rotate(${DG.r})`}>{dagger > 0 && <g transform={`translate(0 ${-150 * dagger})`}><Khanjar /></g>}<Sheath />{dagger <= 0 && <Khanjar blade={false} />}</g>}
        <Vol d={rr(-40, -884, 80, 62, 16)} c={shade(h.skin ?? SKIN, -0.1)} dp={5} line={2} />
        <Arm S={[-174, -770]} T={hL} L={[168, 156]} bend={1} {...A} hand={kL} hs={-1} prop={pL} skin={h.skin ?? SKIN} />
        <Arm S={[174, -770]} T={hR} L={[168, 156]} bend={bR} {...A} hand={kR} hs={1} prop={pR} skin={h.skin ?? SKIN} />
        {!noHead && <g transform="translate(0 -966)"><ManHead f={f} {...h} /></g>}
      </g>
    </g>
  );
};
export const You: React.FC<Partial<PP>> = (p) => <Pers f={{}} {...YOU} {...p} />;
export const Emir: React.FC<Partial<PP>> = (p) => <Pers f={{}} {...EMIR} {...p} />;
export const Ruler: React.FC<Partial<PP>> = (p) => <Pers f={{}} {...RULER} {...p} />;
const GR = ["#7A4A22", "#5B3A4A", "#4A5A34", "#7A3A26", "#3E4F63"];
export const Guard: React.FC<Partial<PP> & { v?: number; spear?: boolean }> = ({ v = 0, spear, ...p }) => (
  <Pers f={{}} robe={GR[v % 5]} coat={null} sash={["#8E1F2B", "#B5792E", "#5B2A1C"][v % 3]} trim="#B98A3E" hair={["#2B1A12", "#4a2c18", "#1D1412", "#6b4a30"][v % 4]} beard={(["full", "mous", "short", "long"] as Beard[])[v % 4]} skin={v % 2 ? SKIN2 : SKIN} hR={spear ? [196, -600] : [120, -500]} kR={spear ? "grip" : "rest"} pR={spear ? <Spear /> : undefined} {...p} />
);
export const Spear: React.FC = () => (
  <g><Vol d={rr(-8, -640, 16, 1230, 5)} c={C.wood} pat="grain" po={0.9} dp={3} /><path d="M0,-800 C24,-750 24,-700 9,-636 L-9,-636 C-24,-700 -24,-750 0,-800 Z" fill="url(#steelG)" stroke="#23282c" strokeWidth={3} /><Tufts pts={[[-10, -634], [10, -634]]} w={14} c="#A81E2C" n={30} len={50} seed={4} /></g>
);

/* you from behind; hands empty, or holding the sacks at the shoulders */
export const YouBack: React.FC<{ t: number; load?: boolean; bob?: number; k?: HandK }> = ({ t, load, bob = 0, k = "flat" }) => {
  const c = YOU.robe, b = 2 * Math.sin(t * 1.8) + bob;
  return (
    <g><g>{[-1, 1].map((s) => <Vol key={s} d={`M${s * 26},-60 L${s * 104},-60 C${s * 108},-40 ${s * 130},-20 ${s * 134},-4 L${s * 34},2 Z`} c="#5A2A18" dp={6} />)}</g><g transform={`translate(0 ${b})`}>
      <Vol d="M-90,-846 C-196,-836 -214,-780 -206,-690 L-146,-540 L-236,-50 C-120,-22 120,-22 236,-50 L146,-540 L206,-690 C214,-780 196,-836 90,-846 Z" c={c} pat="eslimi" po={0.16} dp={16}>
        {[-150, -80, 70, 150].map((x) => <path key={x} d={`M${x * 0.6},-540 C${x},-400 ${x * 1.2},-200 ${x * 1.4},-20`} stroke="#000" strokeWidth={11} fill="none" opacity={0.28} />)}
        <path d="M-238,-60 C-120,-32 120,-32 238,-60" stroke={YOU.trim} strokeWidth={15} fill="none" /></Vol>
      <Vol d="M-150,-572 C-60,-552 60,-552 150,-572 L156,-496 C60,-472 -60,-472 -156,-496 Z" c={YOU.sash} pat="brocade" po={0.3} dp={6} />
      <Vol d={rr(-46, -896, 92, 70, 18)} c={shade(SKIN, -0.14)} dp={6} />
      <Vol d="M-86,-1040 C-92,-900 -60,-872 0,-868 C60,-872 92,-900 86,-1040 Z" c={YOU.hair} dp={7} /><Tufts pts={[[-70, -950], [0, -930], [70, -950]]} w={40} c={YOU.hair} n={70} len={46} seed={9} />
      <g transform="translate(0 -966)"><Headgear hat="taj" wrap={YOU.wrap} /></g>
      {[-1, 1].map((s) => load ? null : <g key={s} transform={`translate(${s * 190} -770) rotate(${-s * 13 + 2 * s * Math.sin(t * 7)})`}><Vol d={limb(178, 54, 66, 50)} c={c} pat="eslimi" po={0.16} dp={11} /><g transform={`translate(0 170) rotate(${s * 7})`}><Vol d={limb(150, 44, 47, 32)} c={shade(c, 0.05)} dp={8} /><Vol d={rr(-37, 120, 74, 27, 8)} c="#8C7A55" dp={3} /><g transform="translate(0 150)"><Hand k={k} s={-s} c={SKIN} /></g></g></g>)}
    </g></g>
  );
};
/* the executioner: bald, long moustache, dark leather */
export const Headsman: React.FC<Partial<PP>> = (p) => <Pers f={{}} robe="#2B1E20" sash="#8E1F2B" trim="#5b4636" hair="#120c0a" beard="mous" hat="none" skin="#B57A54" pat="weave" {...p} />;

void lerp; void cl; void rnd; export type { HandK };
