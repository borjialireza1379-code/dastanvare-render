import React from "react";
import { C, Gem, Tufts, Vol, cl, ell, lerp, limb, rnd, rr, shade } from "./art";
import { Arm, Face, Hand, type F, type HandK, type Hd } from "./puppet";
export { live, Hand, type F, type Hd } from "./puppet";

// v85 cast: Safavid cut-out puppets, 1577. Figure units: feet at (0,0), up is negative.
// Ali-Qoli Khan (the viewer, «تو») is always in turquoise, the boy in cream and saffron, the king Esmail II in crimson.
// Every Qizilbash wears the red baton (taj-e heydari) wound in a white turban. The grown king follows the 1618 portrait by Bishndas:
// shaved chin, very long drooping moustache, wide flat turban.
export type Beard = "full" | "short" | "long" | "mous" | "shah" | "none";
export type Hat = "taj" | "royal" | "shah" | "felt" | "none";
export const SKIN = "#DDAA82", SKIN2 = "#C98F66";
export const KHAN = { robe: "#1C6F72", coat: "#12474E", trim: C.gold, sash: "#C9862E", hair: "#2B1A12", beard: "short" as Beard, skin: SKIN, wrap: "#F0E6CF", baton: "#A81E2C" };
export const SHAH = { robe: "#9A2230", coat: "#4E0F1B", trim: "#E3B34C", sash: "#D9A33E", hair: "#1D1412", beard: "full" as Beard, skin: SKIN, wrap: "#F6EFDD", baton: "#C21F2E", hat: "royal" as Hat, iris: "#6d7a55" };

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
const Baton: React.FC<{ c: string; h?: number }> = ({ c, h = 1 }) => (
  <g transform="translate(0 -150)"><Vol d={`M-31,24 C-27,${-60 * h} -21,${-110 * h} -16,${-150 * h} C-12,${-172 * h} 12,${-172 * h} 16,${-150 * h} C21,${-110 * h} 27,${-60 * h} 31,24 Z`} c={c} dp={5}>{[-15, -5, 5, 15].map((x) => <path key={x} d={`M${x * 1.5},24 L${x * 0.7},${-160 * h}`} stroke="#3d070c" strokeWidth={3} opacity={0.6} />)}</Vol><Vol d={ell(0, -166 * h, 11, 11)} c="#B98235" dp={2} /></g>
);
const Plume: React.FC<{ x?: number; c?: string; s?: number }> = ({ x = 0, c = "#1b1512", s = 1 }) => (
  <g transform={`translate(${x} -104) scale(${s})`}><Tufts pts={[[0, -40], [10, -110], [34, -172]]} w={24} c={c} n={90} len={42} dir={[0.5, -0.75]} seed={5} sw={3.4} /><path d="M0,0 C2,-60 10,-120 40,-186" stroke="url(#goldG)" strokeWidth={5} fill="none" /><Vol d="M0,-52 C20,-30 22,-4 0,20 C-22,-4 -20,-30 0,-52 Z" c="#B98235" dp={3} /><Gem x={0} y={-10} r={9} /></g>
);
export const Headgear: React.FC<{ hat: Hat; wrap?: string; baton?: string }> = ({ hat, wrap = "#F0E6CF", baton = "#A81E2C" }) =>
  hat === "none" ? null : hat === "felt" ? (
    <g><Vol d="M-92,-56 C-100,-150 -56,-214 6,-216 C70,-212 104,-150 92,-56 C50,-80 -50,-80 -92,-56 Z" c="#6E4A2E" pat="weave" po={0.8} dp={9} /><Vol d="M-100,-46 C-108,-74 -60,-92 0,-92 C60,-92 108,-74 100,-46 C60,-70 -60,-70 -100,-46 Z" c={C.fur} dp={5} /><Tufts pts={[[-98, -62], [0, -82], [98, -62]]} w={26} c={C.fur} n={90} len={22} dir={[0, 1]} seed={6} /></g>
  ) : hat === "shah" ? (
    <g><Wrap c="#F1E2B8" stripe="#A9762F" w={1.22} h={0.98} /><Plume x={0} s={0.95} /><Plume x={92} s={0.7} c="#3a2a20" /></g>
  ) : (
    <g><Baton c={baton} h={hat === "royal" ? 1.12 : 1} /><Wrap c={wrap} w={hat === "royal" ? 1.14 : 1} h={hat === "royal" ? 1.06 : 1} />{hat === "royal" && <><Plume s={0.95} /><path d="M-138,-92 C-70,-60 70,-60 138,-92" stroke="url(#goldG)" strokeWidth={8} fill="none" /><Gem x={-62} y={-72} r={7} c="#1E8E86" /><Gem x={62} y={-72} r={7} c="#1E8E86" /></>}</g>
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
        <Tufts pts={[[-fw + 3, 34], [-44, 84], [0, 100], [44, 84], [fw - 3, 34]]} w={40} c={hair} n={80} len={beard === "long" ? 66 : beard === "full" ? 44 : 28} seed={3} />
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
export type PP = Hd & Omit<HeadP, "f"> & { robe?: string; coat?: string | null; trim?: string; sash?: string; dagger?: number | null; seated?: boolean; noHead?: boolean; pat?: string; armUp?: boolean };
export const Pers: React.FC<PP> = ({ f, hL = [-120, -500], hR = [120, -500], kL = "rest", kR = "rest", pL, pR, bob = 0, robe = "#7C3F1E", coat = null, trim = C.gold, sash = "#8E1F2B", dagger = null, seated, noHead, pat = "eslimi", ...h }) => {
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
        <Arm S={[174, -770]} T={hR} L={[168, 156]} bend={-1} {...A} hand={kR} hs={1} prop={pR} skin={h.skin ?? SKIN} />
        {!noHead && <g transform="translate(0 -966)"><ManHead f={f} {...h} /></g>}
      </g>
    </g>
  );
};
export const Khan: React.FC<Partial<PP>> = (p) => <Pers f={{}} {...KHAN} dagger={0} {...p} />;
export const Shah: React.FC<Partial<PP>> = (p) => <Pers f={{}} {...SHAH} {...p} />;
const GR = ["#7A4A22", "#5B3A4A", "#4A5A34", "#7A3A26", "#3E4F63"];
export const Guard: React.FC<Partial<PP> & { v?: number; spear?: boolean }> = ({ v = 0, spear, ...p }) => (
  <Pers f={{}} robe={GR[v % 5]} coat={null} sash={["#8E1F2B", "#B5792E", "#1C5F62"][v % 3]} trim="#B98A3E" hair={["#2B1A12", "#4a2c18", "#1D1412", "#6b4a30"][v % 4]} beard={(["full", "mous", "short", "long"] as Beard[])[v % 4]} skin={v % 2 ? SKIN2 : SKIN} hR={spear ? [196, -600] : [120, -500]} kR={spear ? "grip" : "rest"} pR={spear ? <Spear /> : undefined} {...p} />
);
export const Spear: React.FC = () => (
  <g><Vol d={rr(-8, -640, 16, 1230, 5)} c={C.wood} pat="grain" po={0.9} dp={3} /><path d="M0,-800 C24,-750 24,-700 9,-636 L-9,-636 C-24,-700 -24,-750 0,-800 Z" fill="url(#steelG)" stroke="#23282c" strokeWidth={3} /><Tufts pts={[[-10, -634], [10, -634]]} w={14} c="#A81E2C" n={30} len={50} seed={4} /></g>
);

/* the khan seen from behind, waist up is what the camera shows; his right hand hides the dagger behind his back */
export const KhanBack: React.FC<{ t: number; gl?: number; grip?: number }> = ({ t, gl = 0, grip = 0 }) => {
  const c = KHAN.coat, b = 2 * Math.sin(t * 1.8);
  return (
    <g transform={`translate(0 ${b})`}>
      <Vol d="M-90,-846 C-210,-836 -252,-780 -252,-680 L-330,-20 C-160,20 160,20 330,-20 L252,-680 C252,-780 210,-836 90,-846 Z" c={c} pat="eslimi" po={0.18} dp={17}>
        {[-190, -110, 96, 180].map((x) => <path key={x} d={`M${x * 0.8},-700 C${x},-460 ${x * 1.2},-200 ${x * 1.4},20`} stroke="#000" strokeWidth={13} fill="none" opacity={0.28} />)}
        <path d="M-120,-850 C-60,-770 60,-770 120,-850" stroke={C.gold} strokeWidth={18} fill="none" />
      </Vol>
      <Vol d={rr(-46, -896, 92, 70, 18)} c={shade(SKIN, -0.14)} dp={6} />
      <Vol d="M-86,-1040 C-92,-900 -60,-872 0,-868 C60,-872 92,-900 86,-1040 Z" c={KHAN.hair} dp={7} /><Tufts pts={[[-70, -950], [0, -930], [70, -950]]} w={40} c={KHAN.hair} n={70} len={46} seed={9} />
      <g transform="translate(0 -966)"><Headgear hat="taj" wrap={KHAN.wrap} baton={KHAN.baton} /></g>
      {/* left arm hangs; right arm bends behind the back */}
      <g transform="translate(-206 -770) rotate(9)"><Vol d={limb(184, 58, 70, 54)} c={c} pat="eslimi" po={0.18} dp={11} /><g transform="translate(0 176) rotate(-6)"><Vol d={limb(158, 48, 52, 36)} c={KHAN.robe} pat="brocade" po={0.22} dp={8} /><Vol d={rr(-40, 130, 80, 28, 8)} c="#B98235" dp={3} /><g transform="translate(0 158)"><Hand k="fist" s={-1} c={SKIN} /></g></g></g>
      <g transform={`translate(214 -768) rotate(${-10 - 2 * grip})`}><Vol d={limb(196, 58, 72, 54)} c={c} pat="eslimi" po={0.18} dp={11} />
        <g transform={`translate(4 190) rotate(${84 + 3 * grip})`}><Vol d={limb(176, 50, 54, 37)} c={KHAN.robe} pat="brocade" po={0.22} dp={8} />
          <g transform="translate(0 176)"><g transform="translate(6 40) rotate(-242) scale(1.25)"><g transform="translate(0 46)"><Khanjar gl={gl} /></g></g><Hand k="grip" s={1} c={SKIN} /></g>
          <Vol d={rr(-41, 146, 82, 30, 8)} c="#B98235" dp={3} /></g></g>
    </g>
  );
};

/* ---------- the boy ---------- */
export type KP = Hd & { hat?: "cap" | "royal" | "none"; pose?: "stand" | "sit" | "bed"; robe?: string; vest?: string; age?: number };
export const KidHead: React.FC<{ f: F; hat?: KP["hat"]; age?: number }> = ({ f, hat = "cap", age = 0 }) => {
  const hair = "#3A2112", ew = lerp(24, 22, age), eh = lerp(16.5, 13, age);
  return (
    <g transform={`rotate(${f.tilt ?? 0} 0 60)`}>
      {[-1, 1].map((s) => <Vol key={s} d={ell(s * 83, 8, 12, 19)} c={shade(SKIN, -0.08)} dp={3} />)}
      <Vol d="M-82,-30 C-86,-114 86,-114 82,-30 C86,34 58,94 0,96 C-58,94 -86,34 -82,-30 Z" c="#E7B791" dp={8} sh={0.055} line={2.2} />
      <Face f={f} skin="#E7B791" ex={37} ey={4} ew={ew} eh={eh} iris="#5a3a1e" brow={hair} bw={6} my={62} mw={14} lip="#C0605A" nose={30} nw={9} />
      <Vol d="M0,-104 C-62,-104 -96,-66 -92,2 C-88,16 -80,14 -78,2 C-76,-26 -66,-44 -50,-56 C-30,-40 -10,-44 0,-56 C10,-44 30,-40 50,-56 C66,-44 76,-26 78,2 C80,14 88,16 92,2 C96,-66 62,-104 0,-104 Z" c={hair} dp={5} line={2} />
      <Tufts pts={[[-60, -66], [0, -62], [60, -66]]} w={14} c={hair} n={34} len={20} dir={[0.1, 1]} seed={4} sw={2.4} />
      {hat === "cap" && <g><Vol d="M-90,-52 C-94,-128 -50,-160 0,-162 C50,-160 94,-128 90,-52 C50,-76 -50,-76 -90,-52 Z" c="#F1E6CC" pat="brocade" po={0.35} dp={7} /><path d="M-90,-58 C-50,-82 50,-82 90,-58" stroke="#C98A2B" strokeWidth={15} fill="none" /><path d="M-90,-58 C-50,-82 50,-82 90,-58" stroke="#1E8E86" strokeWidth={5} strokeDasharray="9 9" fill="none" /><circle cx={0} cy={-162} r={8} fill="#C98A2B" stroke="#5a3a12" strokeWidth={2} /></g>}
      {hat === "royal" && <g transform="translate(0 6) scale(0.95)"><Headgear hat="royal" /></g>}
    </g>
  );
};
export const Kid: React.FC<KP> = ({ f, hL = [-70, -210], hR = [70, -210], kL = "rest", kR = "rest", pL, pR, bob = 0, hat = "cap", pose = "stand", robe = "#EFE3C8", vest = "#C98A2B", age = 0 }) => {
  const A = { up: <Vol d={limb(84, 28, 34, 27)} c={robe} pat="weave" po={0.5} dp={6} />, fore: <Vol d={limb(76, 26, 28, 20)} c={robe} pat="weave" po={0.5} dp={5} />, cuff: <Vol d={rr(-23, 60, 46, 15, 6)} c={vest} dp={2} /> };
  return (
    <g>
      {pose === "stand" && <g>{[-1, 1].map((s) => <Vol key={s} d={`M${s * 14},-60 L${s * 58},-60 C${s * 60},-34 ${s * 84},-28 ${s * 96},-16 C${s * 94},2 ${s * 70},4 ${s * 20},2 Z`} c="#7A3320" dp={4} />)}
        <Vol d="M-78,-262 L78,-262 C104,-170 124,-100 128,-44 C60,-24 -60,-24 -128,-44 C-124,-100 -104,-170 -78,-262 Z" c={robe} pat="weave" po={0.45} dp={10}>{[-70, -26, 30, 74].map((x) => <path key={x} d={`M${x * 0.7},-262 L${x * 1.3},-20`} stroke="#6b5230" strokeWidth={5} opacity={0.3} />)}<path d="M-132,-56 C-60,-34 60,-34 132,-56" stroke={vest} strokeWidth={11} fill="none" /></Vol></g>}
      {pose === "sit" && <Vol d="M-78,-264 C-160,-250 -214,-206 -210,-160 C-130,-128 130,-128 210,-160 C214,-206 160,-250 78,-264 Z" c={robe} pat="weave" po={0.45} dp={9}><path d="M-190,-152 C-90,-200 20,-200 130,-154 M190,-152 C120,-190 60,-192 -10,-178" stroke="#6b5230" strokeWidth={6} fill="none" opacity={0.45} /></Vol>}
      <g transform={`translate(0 ${bob})`}>
        <Vol d="M-58,-410 C-106,-402 -118,-372 -112,-330 L-84,-246 C-40,-234 40,-234 84,-246 L112,-330 C118,-372 106,-402 58,-410 Z" c={robe} pat="weave" po={0.45} dp={8} />
        {[-1, 1].map((s) => <g key={s}><Vol d={`M${s * 40},-412 C${s * 108},-404 ${s * 120},-372 ${s * 114},-330 L${s * 88},-240 L${s * 26},-236 C${s * 34},-300 ${s * 40},-350 ${s * 40},-412 Z`} c={vest} pat="brocade" po={0.4} dp={7} /><path d={`M${s * 40},-412 C${s * 40},-350 ${s * 34},-300 ${s * 26},-236`} stroke="#F1CE83" strokeWidth={6} fill="none" /></g>)}
        <Vol d={rr(-24, -444, 48, 46, 12)} c={shade("#E7B791", -0.1)} dp={4} line={1.8} />
        <Arm S={[-94, -374]} T={hL} L={[84, 82]} bend={1} {...A} hand={kL} hs={-1} hsc={0.62} prop={pL} skin="#E7B791" />
        <Arm S={[94, -374]} T={hR} L={[84, 82]} bend={-1} {...A} hand={kR} hs={1} hsc={0.62} prop={pR} skin="#E7B791" />
        <g transform="translate(0 -520)"><KidHead f={f} hat={hat} age={age} /></g>
      </g>
    </g>
  );
};
/* his wooden horse, wheels on y = 0 */
export const Toy: React.FC<{ r?: number }> = ({ r = 0 }) => (
  <g>
    <Vol d={rr(-78, -26, 156, 14, 5)} c={C.wood} dp={3} />
    <Vol d="M-60,-84 C-40,-100 28,-100 46,-92 L58,-142 C64,-166 92,-168 102,-148 L118,-124 L98,-114 L86,-116 L82,-74 L76,-26 L58,-26 L54,-58 L-34,-58 L-40,-26 L-58,-26 L-62,-58 Z" c="#C77A34" pat="grain" po={0.8} dp={5} />
    <path d="M58,-148 C40,-140 36,-112 38,-92" stroke="#5a2a12" strokeWidth={11} fill="none" strokeLinecap="round" /><path d="M-60,-80 C-86,-76 -88,-50 -80,-36" stroke="#5a2a12" strokeWidth={10} fill="none" strokeLinecap="round" />
    <Vol d="M-30,-100 L24,-100 L30,-68 L-36,-68 Z" c="#A81E2C" dp={3} /><path d="M-36,-70 H30" stroke="#F1CE83" strokeWidth={5} /><circle cx={84} cy={-146} r={4} fill="#1c0f08" />
    {[-52, 52].map((x) => <g key={x} transform={`translate(${x} -14) rotate(${r})`}><circle r={17} fill="#1E6F6A" stroke="#0c2f2d" strokeWidth={3} /><path d="M-15,0 H15 M0,-15 V15" stroke="#F1CE83" strokeWidth={4} /><circle r={5} fill="#F1CE83" /></g>)}
  </g>
);

/* a galloping horse, hooves around y = 0; p = phase in radians */
export const Horse: React.FC<{ p: number; c?: string }> = ({ p, c = "#4A2A18" }) => {
  const leg = (x: number, y: number, ph: number, hind: boolean, far: boolean) => {
    const a = 40 * Math.sin(p + ph), b = hind ? 26 + 40 * Math.max(0, Math.cos(p + ph)) : -8 - 58 * Math.max(0, Math.cos(p + ph)), k = far ? shade(c, -0.35) : c;
    return <g transform={`translate(${x} ${y}) rotate(${-a})`}><Vol d={limb(128, 38, 34, 17)} c={k} dp={6} /><g transform={`translate(0 124) rotate(${hind ? b : -b})`}><Vol d={limb(112, 16, 14, 13)} c={k} dp={4} /><Vol d="M-14,108 L16,108 L22,134 L-18,134 Z" c="#1a100a" dp={2} /></g></g>;
  };
  return (
    <g transform={`rotate(${3 * Math.sin(p + 0.6)} 0 -280)`}>
      {leg(146, -250, 0.7, false, true)}{leg(-150, -262, 3.5, true, true)}
      <Tufts pts={[[-196, -312], [-262, -300], [-330, -262]]} w={26} c="#1c100a" n={110} len={74} dir={[-0.8, 0.35]} seed={3} sw={4.4} />
      <Vol d="M-190,-322 C-150,-366 -60,-346 20,-346 C80,-348 118,-362 148,-392 L214,-500 C226,-534 254,-538 268,-516 L342,-440 C350,-420 332,-406 312,-410 L264,-424 C244,-372 226,-310 206,-268 C164,-214 60,-210 -20,-218 C-90,-216 -152,-222 -190,-256 C-210,-280 -208,-306 -190,-322 Z" c={c} dp={14} />
      <path d="M236,-520 L242,-556 L258,-522 Z" fill={c} stroke="#150b06" strokeWidth={2} /><circle cx={272} cy={-484} r={6} fill="#0c0603" /><path d="M326,-428 q8,-2 6,-10" stroke="#0c0603" strokeWidth={4} fill="none" />
      <Tufts pts={[[238, -528], [196, -458], [146, -382]]} w={24} c="#1c100a" n={100} len={64} dir={[-0.95, 0.2]} seed={6} sw={4} />
      <path d="M306,-412 C280,-450 270,-470 262,-506 M306,-412 C200,-380 140,-380 70,-392" stroke="#8E1F2B" strokeWidth={7} fill="none" />
      <Vol d="M-86,-358 C-40,-338 40,-338 84,-362 L98,-250 C40,-236 -50,-236 -98,-250 Z" c="#8E1F2B" pat="brocade" po={0.4} dp={7} /><path d="M-98,-252 C-50,-238 40,-238 98,-252" stroke="url(#goldG)" strokeWidth={9} fill="none" />
      {leg(168, -246, 0, false, false)}{leg(-136, -258, 2.8, true, false)}
    </g>
  );
};
void cl; void rnd; export type { HandK };
