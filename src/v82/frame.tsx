import React from "react";
import WORDS from "./words.json";
import { C, Defs, FY, Floor, Gobo, Pl, Pool, R, SH, SW, Shadow, Shafts, Stage, Vol, cl, ell, io, kf, lerp, outC, rnd, rr, sm, type Cam } from "./art";
import { Henry, HenryHead, HenrySeat, Man, Queen, live, type F } from "./cast";
import { Book, Bust, Candle, Corridor, Axe, Curtain, Doors, Frame, Hedge, Palace, Pillar, PovHands, Ribbon, Tapestry, WALL, WIN, WIVES, Wall, Warrant, Window } from "./sets";

// v82: the whole film as a pure function of time (so it can be looked at without a render). Every cut and move hangs on a spoken word.
export type Wd = { si: number; wi: number; w: string; s: number; e: number };
export const WS = WORDS as Wd[];
const nm = (s: string) => s.replace(/[^ء-ی]/g, "");
const W = (si: number, w: string, nth = 1) => { const q = WS.filter((x) => x.si === si && nm(x.w) === nm(w))[nth - 1]; if (!q) throw new Error(`v82: word «${w}» #${nth} not in line ${si}`); return q; };
const L = (si: number) => { const q = WS.filter((x) => x.si === si); return { s: q[0].s, e: q[q.length - 1].e }; };

const T = {
  zade: W(0, "زده").s - 0.14, c1: W(0, "تو").s + 0.24, esm: W(0, "اسم").s,
  c2: W(1, "نوشته").s - 0.06, c3: W(1, "پایینش").s - 0.08, c4: W(1, "هنری").s - 0.06,
  c5: L(2).s - 0.08, faqat: W(2, "فقط").s, c6: W(2, "وگرنه").s - 0.05, sevom: W(2, "سوم").s,
  c7: L(3).s + 0.02, khoda: W(3, "خدا").s, bordi: W(3, "بردی").s, hich: W(3, "هیچ‌کس").s, bahush: W(3, "باهوش‌تر").s,
  c8: L(4).s, azizam: W(4, "عزیزم").s, dobare: W(4, "دوباره").s, tale: W(4, "می‌دونی").s, migi: W(4, "میگی").s,
  l5: L(5).s, pas: W(5, "پس").s, l5e: L(5).e,
  l6: L(6).s, paye: W(6, "پای").s, faq6: W(6, "فقط").s, dard: W(6, "درد").s,
  l7: L(7).s, boos: W(7, "می‌بوستت").s, vali: W(7, "ولی").s, negah: W(7, "نگهبانا").s, l7e: L(7).e,
  l8: L(8).s, chehel: W(8, "چهل").s, henri8: W(8, "هنری").s, fohsh: W(8, "فحش").s, birun: W(8, "بیرونشون").s, l8e: L(8).e,
  l9: L(9).s, shish: W(9, "شیش").s, talaq: W(9, "طلاق").s, gardan: W(9, "گردن").s, mord: W(9, "مُرد").s, faq9: W(9, "فقط").s, khodesh: W(9, "خودش").s, to: W(9, "تو").s, katrin: W(9, "کاترین").s,
};
export const TOTAL = 47.14 + 0.55;

const At: React.FC<{ x: number; y?: number; s?: number; flip?: boolean; sh?: number; children: React.ReactNode }> = ({ x, y = FY, s = 1, flip, sh = 330, children }) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{sh > 0 && <Shadow x={0} y={4} rx={sh * 1.35} ry={56} />}{children}</g>;
const talk = (t: number, a: number, b: number) => (t < a || t > b ? 0 : 0.1 + 0.3 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)));
const cam = (t: number, k: [number, number, number, number][], e = io): Cam => ({ x: kf(t, k.map((q) => [q[0], q[1]]), e), y: kf(t, k.map((q) => [q[0], q[2]]), e), z: kf(t, k.map((q) => [q[0], q[3]]), e) });
export const Tint: React.FC<{ c?: string; o: number }> = ({ c = "#0a1026", o }) => <rect width={SW} height={SH} fill={c} opacity={o} />;
const Rays: React.FC<{ x: number; o?: number }> = ({ x, o = 0.1 }) => <path d={`M${x},-200 L${x + 420},-200 L${x - 260},1900 L${x - 980},1900 Z`} fill="#FFE3A4" opacity={o} />;

/* ---------- 1. the gallery: the king with golden shears, two queens lose their painted heads ---------- */
const Gallery: React.FC<{ t: number }> = ({ t }) => {
  const z = T.zade, lift = R(t, z - 0.5, z - 0.08) * (1 - R(t, z - 0.04, z + 0.1, (x) => x * x));
  const c = cam(t, [[0, 560, 700, 1.7], [0.12, 560, 700, 1.68], [z - 0.45, 540, 880, 1.0], [z + 0.1, 540, 880, 1.02], [T.c1 + 0.2, 545, 850, 1.13]]);
  return (
    <Stage cam={c} light={{ x: 0.95, y: 0.12, k: 1.1, pool: [0.52, 0.36, 0.56] }}>
      <Wall off={0.5}>
        <Gobo x={-60} y={-240} s={1.35} o={0.34} />
        {[0, 1].map((k) => <Frame key={k} id={`g${k}`} x={k ? 1085 : -5} y={215} w={360} h={480} bg={k ? "#3A2A22" : "#26352E"}><Bust i={k ? 4 : 1} h={480} drop={1} /></Frame>)}
      </Wall>
      <Floor /><Pool />
      <Pl lit><At x={540}><Henry f={{ ...live(t, 2), look: [0.15 * Math.sin(t * 1.4), 0], smile: 0.45, brow: 0.2, frown: 0.45 }} bob={3 * Math.sin(t * 2)} hR={[262, -545 - 70 * lift]} kR="grip" hL={[-150, -510]} pR={<Axe gl={Math.sin(Math.PI * R(t, z + 0.02, z + 0.42, (x) => x))} />} /></At></Pl>
      <Pl off={-0.42} blur={7}><Candle t={t} h={200} /></Pl>
      <Shafts t={t} o={0.34} />
    </Stage>
  );
};
/* ---------- 2. first person: your hands, the warrant, your own name; then the king's signature and seal ---------- */
const Paper: React.FC<{ t: number; c: Cam; open?: number }> = ({ t, c, open = 1 }) => (
  <Stage cam={c} light={{ x: 0.06, y: 0.35, shade: "#160A12", pool: [0.2, 0.45, 0.5], amb: 0.95, fl: 0.94 + 0.06 * Math.sin(t * 9) }}>
    <Wall off={1.4} blur={7} /><g filter="url(#b7)"><Floor y={1500} /></g><Pool />
    <Pl off={0.5} blur={7}><g transform="translate(60 1500)"><Candle t={t} h={200} /></g></Pl>
    <Pl lit><g transform={`translate(540 ${960 + 8 * Math.sin(t * 1.7)}) rotate(${-1.2 + 0.8 * Math.sin(t * 1.3)}) scale(1.62)`}>
      <ellipse cx={20} cy={60} rx={330} ry={360} fill="url(#softSh)" opacity={0.8} />
      <PovHands spread={215}><g transform={`scale(1 ${lerp(0.42, 1, open)})`}><Warrant t={t} /><path d="M-210,-290 H210 V-95 H-210 Z" fill="#000" opacity={0.32 * (1 - open)} /></g></PovHands>
    </g></Pl>
  </Stage>
);
const Eyes: React.FC<{ t: number }> = ({ t }) => {
  const a = T.c2, b = T.c3, down = R(t, a, a + 0.42, io) * (1 - R(t, b - 0.3, b, io));
  return (
    <g>
      <Stage cam={cam(t, [[a, 540, 760, 1.75], [b, 540, 725, 2.25]], sm)} light={{ x: 0.04, y: 0.3, rim: "#9DB8D8", shade: "#170A14", pool: [0.3, 0.4, 0.45], amb: 0.92 }}>
        <Wall off={0.7} blur={3}><Gobo x={700} y={-100} s={1.2} o={0.2} c="#A9C2E0" /></Wall>
        <Pl lit><At x={540} sh={0}><Queen f={{ ...live(t, 1), blink: t > a + 0.75 && t < a + 0.9 ? 1 : 0, wide: 0.95, brow: 1, look: [kf(t, [[a + 0.3, 0], [a + 0.7, -0.75], [a + 1.0, 0.75], [a + 1.3, 0]]), 0.2], open: 0.22, smile: -0.3 }} bob={3 * Math.sin(t * 4)} /></At></Pl>
      </Stage>
      <g transform={`translate(540 ${960 + 1750 * down}) rotate(${-3 * down}) scale(3.6)`}><Warrant back /></g>
    </g>
  );
};
const Paper1: React.FC<{ t: number }> = ({ t }) => <Paper t={t} open={R(t, T.c1, T.c1 + 0.55, io)} c={cam(t, [[T.c1, 540, 990, 0.86], [T.c1 + 0.7, 540, 960, 0.98], [T.esm - 0.35, 540, 930, 1.06], [T.esm + 0.35, 540, 838, 1.62], [T.c2, 540, 835, 1.72]])} />;
const Sign: React.FC<{ t: number }> = ({ t }) => <Paper t={t} c={cam(t, [[T.c3, 470, 1180, 1.35], [T.c4 - 0.62, 455, 1285, 1.9], [T.c4 - 0.3, 700, 1282, 2.1], [T.c4, 746, 1278, 13]])} />;

/* ---------- 3. match cut from the red seal to the ruby on his chest: Henry VIII ---------- */
const King: React.FC<{ t: number }> = ({ t }) => {
  const a = T.c4;
  return (
    <Stage cam={cam(t, [[a, 540, 934, 13], [a + 0.6, 540, 760, 1.5], [T.c5 + 0.25, 540, 720, 1.72]], outC)} light={{ x: 0.97, y: 0.1, k: 1.15, shade: "#14060E", pool: [0.6, 0.3, 0.5], amb: 0.92 }}>
      <Wall off={0.55} c="#4A2030"><rect x={140} y={-500} width={800} height={2200} fill="#6E1C28" /><rect x={140} y={-500} width={800} height={2200} fill="url(#damask)" opacity={0.3} /><path d="M140,-500 V1700 M940,-500 V1700" stroke="url(#goldG)" strokeWidth={26} /><Gobo x={420} y={-330} s={1.3} o={0.36} /></Wall>
      <Floor /><Pool />
      <Pl lit><At x={540}><Henry f={{ ...live(t, 3), look: [0, 0.05], brow: 0.25, frown: 0.35, smile: 0.2 }} bob={3 * Math.sin(t * 2)} hL={[-170, -520]} hR={[170, -520]} /></At></Pl><Shafts t={t} o={0.4} />
    </Stage>
  );
};

/* ---------- 4. the corridor: he is far away and suspects nothing; you hide the paper ---------- */
const Hall: React.FC<{ t: number }> = ({ t }) => {
  const a = T.c5, inn = R(t, a + 0.05, a + 0.75, outC), w = t - a;
  return (
    <Stage cam={cam(t, [[a, 540, 930, 1.0], [a + 0.8, 540, 930, 1.06], [T.faqat - 0.15, 560, 900, 1.12], [T.faqat + 0.75, 660, 765, 1.85], [T.c6 + 0.25, 655, 745, 2.1]])} light={{ x: 0.98, y: 0.25, shade: "#150913", pool: [0.55, 0.45, 0.62], amb: 0.75 }}>
      <Corridor />
      <Pl off={2.0}><At x={390 - w * 26}><Henry f={{ ...live(t, 1), look: [-0.7, 0], smile: 0.4 }} bob={-12 * Math.abs(Math.sin(t * 5))} /></At></Pl>
      <Pl lit><At x={lerp(1500, 690, inn)}><Queen f={{ ...live(t, 4), look: [kf(t, [[a + 0.7, 0], [a + 1.0, -0.9], [T.faqat, -0.9], [T.faqat + 0.35, 0]]), 0], brow: 0.8, wide: 0.4 * (1 - R(t, T.faqat + 0.8, T.c6)), frown: 0.55 * R(t, T.faqat + 0.7, T.c6 - 0.3), smile: 0.25 * R(t, T.faqat + 0.8, T.c6 - 0.2) }} bob={-10 * Math.abs(Math.sin(t * 6)) * (1 - inn)}
        hR={[70, -640]} hL={[-60, -640]} kR="grip" kL="grip" pR={<g transform="translate(-40 -50) rotate(-8) scale(0.36)"><Warrant back /></g>} /></At></Pl>
      <Shafts t={t} o={0.3} />
    </Stage>
  );
};

/* ---------- 5. three frames: two empty necks, and the third is you ---------- */
const Third: React.FC<{ t: number }> = ({ t }) => {
  const a = T.c6, k = R(t, T.sevom, T.sevom + 0.45);
  return (
    <Stage cam={cam(t, [[a - 0.2, -140, 640, 1.0], [a + 0.2, 60, 640, 1.02], [T.sevom + 0.1, 1240, 640, 1.18], [T.c7 - 0.3, 1240, 610, 1.42], [T.c7 + 0.2, 1390, 470, 7]])} light={{ x: 0.1, y: 0.75, shade: "#12070E", pool: [0.5, 0.42, 0.52], amb: 0.88, fl: 0.93 + 0.07 * Math.sin(t * 9) }}>
      <Wall off={0}>
        {[1, 4, 5].map((i, n) => <Frame key={n} id={`t${n}`} x={-60 + n * 650} y={620} w={430} h={600} bg={["#26352E", "#3A2A22", "#20262F"][n]}><Bust i={i} h={600} drop={n < 2 ? 1 : 0} f={{ ...live(t, 2), wide: 0.85, brow: 1, look: [kf(t, [[T.sevom, -0.8], [T.sevom + 0.4, 0]]), 0], open: 0.15 }} />
          {n === 2 && <path d={ell(0, -52, 98, 122)} fill="none" stroke="#F3DFAF" strokeWidth={6} strokeDasharray="15 10" pathLength={undefined} opacity={k} />}</Frame>)}
      </Wall>
      <Pl off={-0.3} blur={7}><g transform="translate(200 1500)"><Candle t={t} h={200} /></g><g transform="translate(1500 1500)"><Candle t={t + 3} h={220} /></g></Pl>
    </Stage>
  );
};

/* ---------- 6. the debate by day; the camera leaves through the window and night falls in it ---------- */
const Room: React.FC<{ t: number; night: number; children?: React.ReactNode }> = ({ t, night, children }) => (
  <Wall off={0.6} c={WALL} x0={-2200} x1={3400}><Window night={night} /><Tapestry x={-900} y={-420} w={940} h={1240} /><g transform="translate(300 560)"><Candle t={t} h={90} /></g>{children}</Wall>
);
const Debate: React.FC<{ t: number }> = ({ t }) => {
  const a = T.c7, ang = R(t, T.bordi, T.bordi + 0.5), nt = R(t, T.bahush + 0.35, T.c8 - 0.05);
  return (
    <Stage cam={cam(t, [[a - 0.2, 540, 960, 0.78], [a + 0.55, 560, 930, 1.0], [T.khoda - 0.4, 800, 780, 1.55], [T.bordi - 0.05, 800, 770, 1.68], [T.bordi + 0.45, 270, 690, 1.75], [T.bahush - 0.05, 262, 670, 2.15], [T.bahush + 0.6, 840, -210, 1.35], [T.c8 + 0.15, 880, -190, 1.45]])} light={nt > 0.5 ? { ...NIGHT(t), k: 1.1 * (2 * nt - 1) } : { x: 0.93, y: 0.1, k: 1 - nt, shade: "#170A12", pool: [0.6, 0.3, 0.62], amb: 0.8 * (1 - nt) + 0.4 * nt }}>
      <Room t={t} night={nt}><Gobo x={1500} y={-60} s={1.25} o={0.2 * nt} c="#8FB0E8" /></Room>
      <Floor /><Pool />
      <Pl off={0.28} lit><At x={575} s={0.95}><Man kind="lord" f={{ ...live(t, 5), look: [ang > 0.5 ? -0.7 : 0.7, 0], brow: 0.8, wide: 0.4 }} /></At></Pl>
      <Pl lit><At x={235}><Henry f={{ ...live(t, 6), look: [lerp(0.7, 0.05, ang), 0], frown: ang, brow: 0.3 * (1 - ang), smile: lerp(0.3, -0.7, ang) }} hR={[60, -600 - 60 * ang]} hL={[-190, -500]} /></At>
        <At x={835}><Queen f={{ ...live(t, 7), look: [-0.6, 0.1], smile: 0.6 * R(t, T.bordi - 0.4, T.bordi), brow: 0.6, open: talk(t, a + 0.4, T.bordi - 0.25) }} hL={[-215, -640 + 16 * Math.sin(t * 5)]} kL="flat" hR={[70, -560]} /></At></Pl>
      <Pl off={-0.16}><g transform="translate(540 1430)"><Vol d={rr(-620, 0, 1240, 330, 10)} c="#6E1C22" pat="damask" po={0.22} dp={12} /><Vol d="M-560,-86 L560,-86 L640,14 L-640,14 Z" c={C.wood} pat="grain" po={0.9} dp={7} /><g transform="translate(30 -94) scale(0.92)"><Book /></g><g transform="translate(-440 -150)"><Candle t={t} h={110} /></g></g></Pl>
      <Shafts t={t} x={1000} o={0.36 * (1 - nt)} />
    </Stage>
  );
};

/* ---------- 7. the night chamber ---------- */
const HX = 420, QX = 1010;
const NIGHT = (t: number) => ({ x: 0.03, y: 0.6, key: "#FFB65C", rim: "#86ADEB", shade: "#0B0B1D", pool: [0.42, 0.46, 0.72] as [number, number, number], amb: 0.62, k: 1.1, fl: 0.93 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 17) });
const Night: React.FC<{ t: number }> = ({ t }) => {
  const a = T.c8, fade = R(t, T.l5, T.l5 + 0.7), hurt = R(t, T.faq6, T.dard), stare = R(t, T.l7, T.l7 + 0.35);
  const mild = R(t, T.migi - 0.1, T.migi + 0.4);
  const c = cam(t, [
    [a - 0.1, 880, -190, 1.45], [a + 0.75, 700, 830, 1.0], [T.dobare - 0.15, 690, 850, 1.04], [T.dobare + 0.5, HX + 20, 790, 1.55], [T.tale - 0.12, HX + 10, 780, 1.68],
    [T.tale + 0.42, 1660, 800, 1.62], [T.migi - 0.15, 1665, 790, 1.72], [T.migi + 0.3, QX, 760, 1.75], [T.l5 - 0.2, QX, 745, 1.95],
    [T.l5 + 0.2, HX, 720, 1.95], [T.l5e, HX, 712, 2.35], [T.l6 + 0.3, QX, 750, 1.9], [T.paye - 0.05, QX, 750, 1.92], [T.paye + 0.42, HX - 300, 1390, 1.7], [T.faq6 - 0.12, HX - 290, 1390, 1.82],
    [T.faq6 + 0.4, QX, 760, 1.75], [T.dard - 0.1, QX, 750, 1.9], [T.dard + 0.45, 700, 850, 1.05], [T.l7 - 0.05, 690, 850, 1.08], [T.l7 + 0.45, HX, 706, 2.35], [T.boos, HX, 700, 2.6],
  ]);
  return (
    <Stage cam={c} light={NIGHT(t)}>
      <Room t={t} night={1}><Gobo x={1500} y={-60} s={1.25} o={0.2} c="#8FB0E8" /><g><rect x={1990} y={330} width={520} height={FY - 330} fill="#140804" /><path d={`M1960,${FY} V300 H2540 V${FY}`} fill="none" stroke="#7A4A28" strokeWidth={60} /></g></Room>
      <Floor a="#5E3A24" b="#24140c" /><Pl><ellipse cx={680} cy={FY + 10} rx={820} ry={96} fill="url(#rug)" /></Pl><Pool />
      <Pl off={0.12} lit><At x={1722} s={0.98}><Man kind="lord" f={{ ...live(t, 9), look: [-0.85, 0.1], frown: 0.6, smile: 0.35, tilt: -7 }} hL={[-90, -800]} kL="flat" /></At>
        <Vol d={rr(1790, 330, 420, FY - 330, 8)} c={C.wood} pat="grain" po={0.9} dp={12} /><path d={`M1850,420 H2150 V900 H1850 Z M1850,1000 H2150 V1540 H1850 Z`} fill="none" stroke="#24120a" strokeWidth={14} /></Pl>
      <Pl lit>
        <g transform={`translate(190 ${FY - 40})`}><Candle t={t} h={0} stick={false} /></g>
        <At x={HX} sh={420}><HenrySeat f={{ ...live(t, 3), look: [kf(t, [[a, 0.6], [T.dobare, 0.4], [T.l5, 0.35], [T.l7, 0.5], [T.l7 + 0.3, 0]]), 0], smile: kf(t, [[a, 0.9], [T.l5, 0.9], [T.l5 + 0.7, -0.6], [T.dard, -0.5], [T.l7 + 0.4, -0.1], [T.boos, 0.5]]), frown: fade * (1 - R(t, T.dard, T.l7 + 0.5)), brow: lerp(0.6, 0, fade) + 0.5 * stare, wide: 0.25 * stare, open: Math.max(talk(t, a + 0.7, T.tale - 0.3), talk(t, T.pas, T.l5e)) }}
          hR={[kf(t, [[a + 0.4, 170], [a + 0.9, 300], [T.dobare, 260], [T.dobare + 0.4, 190], [T.l5, 180]]), kf(t, [[a + 0.4, -470], [a + 0.9, -640], [T.dobare + 0.4, -620], [T.l5, -480]])]} kR={t < T.l5 ? "flat" : "fist"} /></At>
        <At x={QX}><Queen f={{ ...live(t, 1), look: [kf(t, [[a, -0.7], [T.tale - 0.3, -0.7], [T.migi, -0.4], [T.l6, -0.5], [T.l6 + 0.35, -0.7], [T.faq6, -0.5]]), kf(t, [[T.l6 + 0.1, 0], [T.l6 + 0.4, 0.95], [T.faq6, 0.8], [T.faq6 + 0.4, 0.1]])], brow: 0.5 + 0.4 * hurt, smile: 0.45 * mild, wide: 0.35 * R(t, T.tale - 0.5, T.tale) * (1 - mild), tilt: -5 * mild, open: Math.max(talk(t, T.migi + 0.35, T.l5 - 0.25), talk(t, T.faq6, T.l7 - 0.25)) }}
          hL={[-60 - 60 * hurt, -540 - 70 * hurt]} hR={[60, -540]} kL={hurt > 0.1 ? "flat" : "rest"} /></At>
      </Pl>
      <Pl off={-0.05}><g transform="translate(-60 1350)"><Candle t={t} h={150} /></g><g transform="translate(1440 1400)"><Candle t={t + 4} h={130} /></g></Pl>
    </Stage>
  );
};
const Kiss: React.FC<{ t: number }> = ({ t }) => {
  const a = T.boos, k = R(t, a - 0.05, a + 0.4), f = live(t, 1);
  return (
    <Stage cam={cam(t, [[a, 560, 830, 1.5], [T.vali + 0.3, 575, 800, 1.85]], sm)} light={NIGHT(t)}>
      <Room t={t} night={1} />
      <Pl lit><At x={470} sh={0}><HenrySeat f={{ blink: k, smile: 0.35 * k, brow: 0.5, look: [0.5, 0.4], tilt: lerp(3, 12, k) }} hR={[250, -430]} hL={[-150, -470]} /></At>
        <At x={lerp(690, 632, k)} y={FY + 165} sh={0}><Queen f={{ ...f, blink: Math.max(0.9 * k, f.blink ?? 0), smile: 0.6, brow: 0.7, tilt: lerp(-3, -9, k) }} /></At></Pl>
      <Pl off={-0.1}><g transform="translate(130 1300)"><Candle t={t} h={150} /></g></Pl>
    </Stage>
  );
};

/* ---------- 8. nobody told the guards ---------- */
const Waiting: React.FC<{ t: number }> = ({ t }) => (
  <Stage cam={cam(t, [[T.vali - 0.2, 430, 900, 1.0], [T.negah, 540, 860, 1.15], [T.l7e + 0.2, 560, 800, 1.42]], sm)} light={{ x: 0.3, y: 0.95, key: "#FFB65C", rim: "#7FA3DC", shade: "#0A0A1A", pool: [0.5, 0.55, 0.5], amb: 0.7, fl: 0.93 + 0.07 * Math.sin(t * 9) }}>
    <Corridor night={1} />
    {[0, 1, 2, 3].map((i) => <Pl key={i} off={1.5 - i * 0.18}>{[0, 1].map((s) => <At key={s} x={s ? 1000 : 100}><Man kind="guard" v={i * 2 + s} pole f={live(t, i + s * 3)} /></At>)}</Pl>)}
    <Pl off={0.5}><circle cx={550} cy={1150} r={760} fill="url(#glow)" opacity={0.6} /></Pl>
    <Pl lit><At x={262}><Man kind="guard" v={1} pole f={{ ...live(t, 2), look: [0.8, 0], brow: 0.8 }} /></At><At x={842}><Man kind="guard" v={3} pole f={{ ...live(t, 5), look: [-0.8, 0], brow: 0.5, smile: -0.4 }} /></At></Pl>
  </Stage>
);
const GuardDefs = () => <defs>{[0, 1, 2, 3, 4].map((v) => <g key={v} id={`gd${v}`}><Man kind="guard" v={v} simple f={{ look: [v % 2 ? -0.3 : 0.3, 0.2], frown: 0.4 }} pole /></g>)}</defs>;
/* 40 guards: five rows of eight behind the hedge */
const Army: React.FC<{ t: number; row: number }> = ({ t, row }) => {
  const go = R(t, T.birun - 0.1, T.birun + 0.75, (x) => x * x);
  return <g>{Array.from({ length: 8 }, (_, i) => {
    const at = T.l8 + 0.12 + (4 - row) * 0.17 + 0.035 * i, up = outC(R(t, at, at + 0.36, (x) => x));
    if (up <= 0) return null;
    return <use key={i} href={`#gd${(i * 2 + row) % 5}`} transform={`translate(${-560 + i * 315 + (row % 2) * 150 + go * (900 + 200 * rnd(i + row))} ${FY - 40 - row * 200 + (1 - up) * 1250 - (go > 0 ? 26 * Math.abs(Math.sin(t * 12 + i)) : 0)}) rotate(${6 * go})`} />;
  })}</g>;
};
const Scold: React.FC<{ t: number }> = ({ t }) => {
  const k = outC(R(t, T.fohsh - 0.12, T.fohsh + 0.2, (x) => x)) * (1 - R(t, T.birun + 0.25, T.birun + 0.5));
  if (k <= 0) return null;
  return <g transform={`translate(400 62) scale(${0.86 * k})`}><Vol d="M-210,-30 C-230,-150 -100,-190 0,-180 C120,-196 250,-140 236,-20 C240,80 120,120 20,110 L-120,190 L-86,100 C-170,80 -204,40 -210,-30 Z" c="#F1E4C4" dp={8} sh={0.05} line={5} /><g fill="none" stroke="#3a0d10" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round"><path d="M-150,-40 c10,-60 60,-60 56,-14 c-4,40 -50,34 -40,-4 c10,-40 60,-46 84,-10 M0,-100 L-14,30 M34,-104 L20,26 M-34,-62 H62 M-38,-10 H56" /><path d="M110,-104 L92,-6 M86,26 l1,2 M176,-108 L156,-8 M150,24 l1,2" stroke="#8E1F2B" strokeWidth={17} /></g></g>;
};
const Garden: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l8, mad = R(t, T.henri8 - 0.1, T.henri8 + 0.35), yell = t > T.fohsh - 0.1 && t < T.l8e ? 0.55 + 0.45 * Math.abs(Math.sin(t * 11)) : 0;
  const fly = R(t, T.birun + 0.12, T.l8e + 0.02, (x) => x * x * x);
  return (
    <g>
      <Stage cam={cam(t, [[a - 0.1, 560, 420, 0.74], [a + 0.55, 560, 500, 0.78], [T.henri8 - 0.12, 580, 700, 0.92], [T.henri8 + 0.4, 330, 700, 1.5], [T.birun - 0.05, 330, 680, 1.65], [T.birun + 0.45, 570, 640, 0.86], [T.l8e + 0.2, 570, 640, 0.86]])} dark="#D9D3B4" light={{ x: 0.04, y: 0.16, key: "#FFC873", shade: "#3A2233", k: 1.25 }}>
        <GuardDefs /><rect width={SW} height={SH} fill="url(#skyG)" /><Pl off={2.2}><g transform="translate(-300 -1250) scale(1.55)"><Palace /></g></Pl>
        <Pl off={1.5}><Hedge x0={-1500} x1={2600} y={FY} h={420} seed={4} /></Pl>
        {[4, 3, 2, 1, 0].map((r) => <Pl key={r} off={0.42 + r * 0.24}><Army t={t} row={r} /></Pl>)}
        <Pl off={0.3}><Hedge x0={-900} x1={2000} y={FY} h={330} seed={9} roses /><rect x={-1500} y={FY - 10} width={4100} height={900} fill="#C8AE78" /><rect x={-1500} y={FY - 10} width={4100} height={900} fill="url(#weave)" opacity={0.6} /></Pl>
        <Pl lit><At x={860}><Queen f={{ ...live(t, 3), look: [mad > 0.4 ? -0.7 : 0.5, 0], wide: 0.8 * (1 - R(t, T.birun, T.l8e)), brow: 0.9, smile: 0.7 * R(t, T.birun, T.l8e), open: 0.2 * (1 - mad) }} /></At>
          <At x={320}><Henry f={{ ...live(t, 5), look: [lerp(0, 0.6, mad), 0], frown: mad, smile: -0.5 * mad, open: yell, tilt: lerp(0, 3, mad) }} hR={[lerp(95, 420, mad), lerp(-520, -900 + 18 * Math.sin(t * 13), mad)]} kR={mad > 0.3 ? "flat" : "fist"} hL={[-190, -520]} bob={4 * Math.sin(t * 3)} /></At>
          <g transform="translate(0 240)"><Scold t={t} /></g></Pl>
        <Pl off={-0.45} blur={14}><Hedge x0={-600} x1={300} y={1980} h={300} seed={2} roses /><Hedge x0={860} x1={1700} y={1960} h={260} seed={6} roses /></Pl>
      </Stage>
      {fly > 0 && fly <= 1 && <g transform={`translate(${lerp(800, 540, fly)} ${lerp(700, 960, fly)}) rotate(${lerp(-300, 0, fly)}) scale(${lerp(0.12, 2.1, fly)})`}><Warrant t={t} /></g>}
    </g>
  );
};
const Burn: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l8e + 0.02, b = T.shish + 0.04, k = R(t, a, b, (x) => x);
  return (
    <Stage cam={cam(t, [[a, 540, 960, 1.0], [b, 540, 900, 1.12]], sm)} light={{ x: 0.45, y: lerp(0.75, 0.3, k), key: "#FF9A3C", shade: "#160606", k: 1.3, pool: [0.5, lerp(0.7, 0.3, k), 0.4], amb: 0.9 }}>
      <Wall off={1.0} c="#2A150C" blur={7} />
      <Pl><circle cx={540} cy={lerp(1500, 700, k)} r={900} fill="url(#glow)" /><g transform={`translate(540 960) scale(2.1)`}><Warrant t={t} burn={0.1 + 0.92 * k} /></g>
        {Array.from({ length: 26 }, (_, i) => { const q = (t * (0.5 + rnd(i)) + rnd(i + 5)) % 1; return <circle key={i} cx={140 + rnd(i + 9) * 800 + 40 * Math.sin(t * 3 + i)} cy={1500 - q * 1500} r={3 + 5 * rnd(i + 2)} fill="#FFB24A" opacity={(1 - q) * 0.9} />; })}</Pl>
    </Stage>
  );
};

/* ---------- 9. six portraits ---------- */
const PX = [800, 280], PY = [210, 680, 1150];
const Six: React.FC<{ t: number }> = ({ t }) => {
  const f1 = R(t, T.talaq - 0.25, T.talaq + 0.2), f4 = R(t, T.talaq - 0.05, T.talaq + 0.42), d2 = R(t, T.gardan, T.gardan + 0.6, (x) => x), d5 = R(t, T.gardan + 0.15, T.gardan + 0.75, (x) => x);
  const g3 = R(t, T.mord - 0.1, T.mord + 0.3), gH = R(t, T.khodesh - 0.1, T.khodesh + 0.45), nameK = R(t, T.to + 0.1, T.katrin + 0.05), alive = R(t, T.faq9, T.faq9 + 0.5);
  const w = 290, h = 340;
  const c = cam(t, [[T.shish - 0.2, 540, -450, 1.5], [T.shish + 0.55, 540, 640, 0.92], [T.talaq - 0.3, 540, 650, 0.96], [T.gardan - 0.1, 540, 660, 1.0], [T.mord - 0.2, 540, 660, 1.02], [T.mord + 0.05, 620, 690, 1.1], [T.faq9 + 0.1, 600, 800, 1.1], [T.faq9 + 0.75, PX[1], PY[2] + 20, 1.75], [T.khodesh - 0.45, PX[1], PY[2] + 20, 1.85], [T.khodesh + 0.15, 540, 420, 0.76], [T.to - 0.25, 540, 430, 0.77], [T.katrin, PX[1], PY[2] + 45, 2.0], [TOTAL, PX[1], PY[2] + 45, 2.2]]);
  const spot = R(t, T.faq9, T.faq9 + 0.7) * (1 - R(t, T.khodesh - 0.5, T.khodesh)) + R(t, T.to - 0.1, T.katrin);
  const act: Record<number, { flip?: number; drop?: number; gray?: number }> = { 0: { flip: f1 }, 1: { drop: d2 }, 2: { gray: g3 }, 3: { flip: f4 }, 4: { drop: d5 } };
  return (
    <Stage cam={c} light={{ x: 0.9, y: 0.06, shade: "#12070E", pool: [0.5, 0.52, lerp(0.88, 0.62, spot)], amb: lerp(0.55, 0.76, spot), k: 1.05 }}>
      <Wall off={0} wains={0} x0={-1400} x1={2500} top={-2200}><rect x={-1400} y={1560} width={3900} height={1500} fill={C.wood} /><rect x={-1400} y={1560} width={3900} height={1500} fill="url(#grain)" /><rect x={-1400} y={1540} width={3900} height={34} fill="#8a5a30" />
        <Frame id="hk" x={540} y={-390} w={430} h={560} bg="#26352E"><g transform="translate(0 700) scale(0.72)"><Henry f={{ ...live(t, 4), blink: gH > 0.5 ? 1 : live(t, 4).blink, smile: 0.4 * (1 - gH) }} /></g>{gH > 0 && <rect x={-400} y={-400} width={800} height={800} fill="#171310" opacity={0.62 * gH} />}<Ribbon w={430} h={560} k={gH} /></Frame>
        {WIVES.map((_, i) => { const x = PX[i % 2], y = PY[Math.floor(i / 2)], q = act[i] ?? {}; return (
          <g key={i}>{i === 5 && <circle cx={x} cy={y} r={430} fill="url(#glow)" opacity={0.8 * alive} />}
            <Frame id={`s${i}`} x={x} y={y} w={w} h={h} hang={70} flip={q.flip} bg={["#33402F", "#26352E", "#3D3226", "#2A3440", "#3A2A22", "#20262F"][i]}
              plate={i === 5 ? <g opacity={nameK} transform={`translate(0 ${h / 2 + 74}) scale(${lerp(0.7, 1, nameK)})`}><Vol d={rr(-152, -36, 304, 76, 10)} c="#FFDC8A" dp={4} sh={0.06} /><rect x={-142} y={-27} width={284} height={58} rx={6} fill="none" stroke="#5d3a10" strokeWidth={2.4} /><text x={0} y={17} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={46} fill="#2b1605">کاترین پار</text></g> : undefined}>
              <Bust i={i} h={h} drop={q.drop} gray={q.gray} f={{ ...live(t, i), look: i === 5 ? [0, 0] : [Math.sin(t * 0.9 + i) * 0.5, 0], smile: i === 5 ? 0.35 + 0.55 * alive : 0.15, brow: i === 5 ? 0.5 * alive : 0.2 } as F} /><Ribbon w={w} h={h} k={q.gray ?? 0} />
            </Frame></g>); })}
      </Wall>
      <Pl off={-0.4} blur={7}><g transform="translate(150 1700)"><Candle t={t} h={200} /></g><g transform="translate(980 1720)"><Candle t={t + 2} h={220} /></g></Pl>
    </Stage>
  );
};

/* ---------- captions: 2–4 words, the spoken word in yellow ---------- */
type Chunk = { s: number; e: number; words: Wd[] };
const bare = (w: string) => w.replace(/[«»!؟?،؛.,:…\u064B-\u0652]/g, "");
const LEAD = new Set(["از", "که", "به", "تا", "یه", "تو", "و", "با", "هیچ‌کس", "هر", "پس", "سر", "ولی", "وگرنه", "درباره‌ی", "شما", "یکی"].map((x) => bare(x)));
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let si = 0; si <= 9; si++) {
    const phrases: Wd[][] = [[]];
    for (const w of WS.filter((q) => q.si === si && bare(q.w).length)) { phrases[phrases.length - 1].push(w); if (/[،.…:؟!؛»]$/.test(w.w)) phrases.push([]); }
    for (const p of phrases.filter((x) => x.length)) {
      const m = p.length, best = [0], from = [0];
      const cost = (i: number, j: number) => { const n = p.slice(i, j).reduce((q, x) => q + bare(x.w).length + 1, -1); return 10 + (n < 8 ? (8 - n) * 22 : 0) + (n > 17 ? (n - 17) * 45 : 0) + (j < m && LEAD.has(bare(p[j - 1].w)) ? 260 : 0); };
      for (let j = 1; j <= m; j++) { best[j] = Infinity; for (let i = 0; i < j; i++) { const c = best[i] + cost(i, j); if (c < best[j]) { best[j] = c; from[j] = i; } } }
      const parts: Wd[][] = [];
      for (let j = m; j > 0; j = from[j]) parts.unshift(p.slice(from[j], j));
      for (const c of parts) out.push({ s: c[0].s, e: c[c.length - 1].e, words: c });
    }
  }
  out.forEach((c, i) => { const n = out[i + 1]; c.e = n ? Math.min(n.s - 0.03, c.e + 0.5) : c.e + 0.6; });
  return out;
})();
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.s - 0.05 && t < x.e);
  if (!c || t > T.katrin - 0.05) return null; // the last two words are on her gold name plate
  const k = R(t, c.s - 0.05, c.s + 0.08), n = c.words.reduce((q, x) => q + bare(x.w).length + 1, -1), size = n > 17 ? Math.round((84 * 17) / n) : 84;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 30, right: 30, top: 1398, textAlign: "center", fontFamily: "Vazirmatn", fontWeight: 900, fontSize: size, lineHeight: 1.4, whiteSpace: "nowrap", transform: `scale(${lerp(0.94, 1, k)})`, opacity: k }}>
      {c.words.map((w, j) => { const on = t >= w.s - 0.03 && (j === c.words.length - 1 || t < c.words[j + 1].s - 0.03); return <React.Fragment key={j}>{j > 0 && " "}<span style={{ color: on ? "#FFD23F" : "#fff", textShadow: "0 0 22px rgba(0,0,0,.75), 0 5px 0 #140903, 4px 0 0 #140903, -4px 0 0 #140903, 0 -4px 0 #140903, 3px 3px 0 #140903, -3px 3px 0 #140903, 3px -3px 0 #140903, -3px -3px 0 #140903" }}>{w.w.replace(/[«»!؛:]/g, "").replace(/[،.…]+$/, "")}</span></React.Fragment>; })}
    </div>
  );
};

/* ---------- the cut list ---------- */
const CUTS: [number, React.FC<{ t: number }>][] = [[0, Gallery], [T.c1, Paper1], [T.c2, Eyes], [T.c3, Sign], [T.c4, King], [T.c5, Hall], [T.c6, Third], [T.c7, Debate], [T.c8, Night], [T.boos, Kiss], [T.vali, Waiting], [T.l8 - 0.02, Garden], [T.l8e + 0.02, Burn], [T.shish + 0.02, Six]];
export const CUT_TIMES = CUTS.map((c) => c[0]);
export const TT = T;
const slide = (t: number, c: number, d: number, dir = 1) => { const u = (t - (c - d / 2)) / d; return u <= 0 || u >= 1 ? null : dir > 0 ? lerp(1240, -1650, u) : lerp(-1650, 1240, u); };
export const V82Frame: React.FC<{ t: number }> = ({ t }) => {
  let i = CUTS.length - 1;
  while (i > 0 && t < CUTS[i][0]) i--;
  const S = CUTS[i][1];
  const w1 = slide(t, T.c1, 0.62), w2 = slide(t, T.c5, 0.6, -1), p1 = slide(t, T.c6, 0.62), p2 = slide(t, T.vali, 0.8);
  const thru = t >= T.c7 && t < T.c7 + 0.2 ? 1 - R(t, T.c7, T.c7 + 0.2) : 0, ash = t >= T.shish && t < T.shish + 0.3 ? 1 - R(t, T.shish, T.shish + 0.3) : 0;
  const dk = R(t, T.l7e - 0.02, T.l8 - 0.06, io) * (1 - R(t, T.l8 - 0.02, T.l8 + 0.42, io));
  return (
    <div style={{ position: "absolute", inset: 0, width: SW, height: SH, overflow: "hidden", background: "#0E0704" }}>
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ position: "absolute", left: 0, top: 0, filter: "contrast(1.07) saturate(1.1) brightness(1.06)" }}>
        <Defs />
        <S t={t} />
        {thru > 0 && <g opacity={thru}><Third t={t} /></g>}{ash > 0 && <g opacity={ash}><Burn t={t} /></g>}
        {w1 != null && <Curtain x={w1} />}{w2 != null && <Curtain x={w2} />}{p1 != null && <Pillar x={p1} t={t} />}{p2 != null && <Pillar x={p2} t={t} />}
        <Doors k={dk} />
        <rect width={SW} height={SH} fill="url(#vig)" opacity={0.6} /><rect y={1290} width={SW} height={360} fill="url(#capSh)" opacity={0.6} />
      </svg>
      <Captions t={t} />
    </div>
  );
};
void HenryHead; void WIN;
