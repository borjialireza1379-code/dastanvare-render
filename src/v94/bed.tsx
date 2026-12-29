import React from "react";
import { C, Floor, Pl, Pool, Shafts, Stage, Vol, limb, rr, shade, type Cam, type Light } from "./art";
import { Man } from "./cast82";
import { Candle, Wall } from "./sets82";
import { Hand, live } from "./puppet";
import { Arms, Doc, DocBack, DocTop, Foot, Hourglass, LINEN, MarquisHead, Quill, ROBE, Shirt, WifeHead } from "./cast";

// v94, the bed scene as separate shots. The joke is only that nothing happens: two people lie apart under a flat blanket, fully dressed for the
// night, and a panel of examiners stares at them.
export const GREEN = "#474B2E", RED = "#8A2430";
export const DAY: Light = { x: 0.95, y: 0.3, shade: "#170A12", pool: [0.46, 0.38, 0.56], amb: 0.72 };
export const NIGHT: Light = { x: 0.92, y: 0.6, rim: "#8FA9D6", shade: "#0E0A1A", pool: [0.6, 0.46, 0.42], amb: 0.95 };
export const G: React.FC<{ x: number; y: number; s?: number; r?: number; children: React.ReactNode }> = ({ x, y, s = 1, r = 0, children }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>{children}</g>;
const Drape: React.FC<{ x: number; y: number; h: number; s?: number }> = ({ x, y, h, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s} 1)`}>
    <Vol d={`M-70,0 L112,0 C104,${h * 0.3} 40,${h * 0.48} 26,${h * 0.58} C40,${h * 0.72} 62,${h * 0.86} 66,${h} L-74,${h} C-60,${h * 0.7} -66,${h * 0.3} -70,0 Z`} c={GREEN} pat="damask" po={0.13} dp={12}>
      {[-46, -14, 20, 54, 86].map((q) => <path key={q} d={`M${q},0 C${q * 0.9},${h * 0.3} ${q * 0.3},${h * 0.5} ${q * 0.24},${h * 0.58} C${q * 0.4},${h * 0.74} ${q * 0.62},${h * 0.9} ${q * 0.66},${h}`} stroke="#0d0e05" strokeWidth={12} fill="none" opacity={0.42} />)}
    </Vol>
    <path d={`M-62,${h * 0.555} C-20,${h * 0.6} 10,${h * 0.6} 34,${h * 0.565}`} stroke="url(#goldG)" strokeWidth={17} fill="none" /><Vol d={limb(84, 9, 17, 22)} c="#B98235" dp={3} />
  </g>
);
const Post: React.FC<{ x: number; y0?: number; y1?: number; w?: number }> = ({ x, y0 = 150, y1 = 1480, w = 50 }) => (
  <g><Vol d={rr(x - w / 2, y0, w, y1 - y0, 10)} c={C.wood} pat="grain" po={0.9} dp={7} />{[0.22, 0.26, 0.62, 0.66, 0.7].map((q) => <Vol key={q} d={rr(x - w * 0.72, y0 + (y1 - y0) * q, w * 1.44, 30, 13)} c={shade(C.wood, 0.08)} dp={4} />)}</g>
);
export const Pillow: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 330, h = 230 }) => (
  <g transform={`translate(${x} ${y})`}><Vol d={`M${-w / 2},${-h / 2 + 24} C${-w / 4},${-h / 2 - 14} ${w / 4},${-h / 2 - 14} ${w / 2},${-h / 2 + 24} C${w / 2 + 18},${-h / 6} ${w / 2 + 14},${h / 5} ${w / 2},${h / 2} C${w / 4},${h / 2 + 18} ${-w / 4},${h / 2 + 18} ${-w / 2},${h / 2} C${-w / 2 - 14},${h / 5} ${-w / 2 - 18},${-h / 6} ${-w / 2},${-h / 2 + 24} Z`} c="#F2EAD8" pat="weave" po={0.3} dp={13} sh={0.09}><path d={`M${-w / 2 + 20},${-h / 2 + 50} C${-w / 3},${-h / 4} ${-w / 3},0 ${-w / 2 + 30},${h / 3} M${w / 2 - 20},${-h / 2 + 50} C${w / 3},${-h / 4} ${w / 3},0 ${w / 2 - 30},${h / 3}`} stroke="#a99a78" strokeWidth={4} fill="none" opacity={0.6} /></Vol></g>
);

/* ---------- the master shot, over the shoulders of the examiners ---------- */
type Who = { f: any; dy?: number; arms?: any; over?: React.ReactNode };
const MX = 292, WX = 668, HY = 700, PS = 0.76;
export const Master: React.FC<{ t?: number; cam: Cam; light: Light; candle: number; m?: Who; w?: Who; shut?: number; front?: React.ReactNode; docs?: { v: number; x: number; y?: number; tilt?: number }[]; hide?: boolean; day?: boolean }> = ({ t = 1, cam, light, candle, m, w, docs = [{ v: 2, x: 140 }, { v: 1, x: 512 }, { v: 0, x: 890 }], hide, day, shut = 0, front }) => (
  <Stage cam={cam} light={light}>
    <Wall off={0.45} c="#4E3322" /><Floor /><Pool />
    <Pl>
      <rect x={96} y={210} width={768} height={800} fill={shade(GREEN, -0.35)} /><rect x={96} y={210} width={768} height={800} fill="url(#damask)" opacity={0.1} />
      <Vol d="M120,1000 L120,520 C220,520 250,440 480,430 C710,440 740,520 840,520 L840,1000 Z" c={C.wood} pat="grain" po={0.9} dp={12}><path d="M170,1000 V576 C270,570 300,496 480,488 C660,496 690,570 790,576 V1000" fill="none" stroke="#2b160b" strokeWidth={12} opacity={0.7} /><path d="M480,500 V1000" stroke="#2b160b" strokeWidth={8} opacity={0.5} /></Vol>
      <Pillow x={MX} y={830} /><Pillow x={WX} y={830} />
    </Pl>
    {m && <Pl lit><G x={MX} y={HY + (m.dy ?? 0)} s={PS}><Shirt /><MarquisHead f={m.f} sweat={hide ? 1 : 0} /></G></Pl>}
    {w && <Pl lit><G x={WX} y={HY + (w.dy ?? 0)} s={PS}><g transform="scale(0.9 1)"><Shirt shawl /></g><WifeHead f={w.f} /></G></Pl>}
    <Pl lit>
      <Vol d="M118,972 C240,954 380,966 480,962 C580,966 720,954 842,972 L892,1330 L68,1330 Z" c={RED} pat="damask" po={0.2} dp={15}>
        <path d="M480,1010 V1330" stroke="#2c060c" strokeWidth={7} opacity={0.45} />{[210, 370, 590, 750].map((x) => <path key={x} d={`M${x},1040 C${x + (x - 480) * 0.06},1140 ${x + (x - 480) * 0.1},1240 ${x + (x - 480) * 0.16},1330`} stroke="#ffb7a0" strokeWidth={15} opacity={0.08} fill="none" />)}
      </Vol>
      <Vol d="M112,962 C240,940 380,954 480,950 C580,954 720,940 848,962 L854,1030 C720,1010 580,1022 480,1018 C380,1022 240,1010 106,1030 Z" c="#F2EAD8" pat="weave" po={0.3} dp={7} />
      {hide && <><Vol d={`M112,1030 C108,940 116,${HY + 128} 196,${HY + 88} C250,${HY + 74} 334,${HY + 74} 388,${HY + 88} C468,${HY + 128} 478,940 482,1030 Z`} c="#F2EAD8" pat="weave" po={0.3} dp={12}>{[170, 236, 300, 366, 420].map((x) => <path key={x} d={`M${292 + (x - 292) * 0.7},${HY + 104} C${x},${HY + 180} ${x},${HY + 240} ${292 + (x - 292) * 1.3},1030`} stroke="#a99a78" strokeWidth={5} fill="none" opacity={0.6} />)}</Vol>
        {[218, 366].map((x, i) => <g key={x} transform={`translate(${x} ${HY + 44}) scale(${PS * 0.95})`}><Hand k="fist" s={i ? 1 : -1} c={C.skin} /></g>)}</>}
      {!hide && m && <G x={MX} y={HY + (m.dy ?? 0)} s={PS}><Arms {...m.arms} /></G>}
      {w && <G x={WX} y={HY + (w.dy ?? 0)} s={PS}><g transform="scale(0.94 1)"><Arms {...w.arms} /></g>{w.over}</G>}
    </Pl>
    <Pl>
      <Vol d="M52,1322 C200,1296 330,1270 480,1266 C630,1270 760,1296 908,1322 L908,1560 L52,1560 Z" c={C.wood} pat="grain" po={0.9} dp={12}><path d="M110,1370 C240,1340 360,1322 480,1318 C600,1322 720,1340 850,1370 V1540 H110 Z" fill="none" stroke="#2b160b" strokeWidth={12} opacity={0.7} /></Vol>
      {shut > 0 ? [-1, 1].map((s) => { const w = 60 + 324 * shut, n = 8; return <g key={s} transform={`translate(${480 + s * 384} 200) scale(${-s} 1)`}><rect width={w} height={1130} fill={GREEN} /><rect width={w} height={1130} fill="url(#damask)" opacity={0.13} />{Array.from({ length: n }, (_, i) => <g key={i}><rect x={(i * w) / n} width={w / n / 2.2} height={1130} fill="#0d0e05" opacity={0.42} /><rect x={((i + 0.68) * w) / n} width={w / n / 6} height={1130} fill="#fff3c0" opacity={0.1} /></g>)}<rect x={w - 9} width={9} height={1130} fill="url(#goldG)" /></g>; }) : <><Drape x={128} y={200} h={1130} /><Drape x={832} y={200} h={1130} s={-1} /></>}<Post x={74} /><Post x={886} />
      <Vol d="M20,96 L940,96 L940,226 C900,262 866,262 826,226 C786,262 752,262 710,226 C670,262 636,262 596,226 C556,262 520,262 480,226 C440,262 404,262 364,226 C324,262 290,262 250,226 C208,262 174,262 134,226 C94,262 60,262 20,226 Z" c={GREEN} pat="damask" po={0.16} dp={12} /><path d="M20,226 C60,262 94,262 134,226 C174,262 208,262 250,226 C290,262 324,262 364,226 C404,262 440,262 480,226 C520,262 556,262 596,226 C636,262 670,262 710,226 C752,262 786,262 826,226 C866,262 900,262 940,226" stroke="url(#goldG)" strokeWidth={13} fill="none" /><Vol d={rr(4, 62, 952, 50, 12)} c={C.wood} pat="grain" po={0.9} dp={7} />
    </Pl>
    <Pl><g transform="translate(1000 1150)"><Vol d={rr(-13, 90, 26, 480, 8)} c="#7d5a26" dp={4} /><Candle t={t} h={candle} /></g></Pl>
    {docs.map((d, i) => <Pl key={i} lit off={-0.04}><G x={d.x} y={1560 + (d.y ?? 0)} s={0.94}><DocBack v={d.v} tilt={d.tilt} /></G></Pl>)}
    {front}{day && <Shafts t={t} o={0.26} />}
  </Stage>
);

/* ---------- the shots ---------- */
export const flat = { hL: [-164, 534] as [number, number], hR: [164, 534] as [number, number] };
/* what the two of them see from the pillow: four feet and the panel */
export const Feet: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => (
  <Stage cam={cam} light={{ x: 0.5, y: 0.86, shade: "#150A12", pool: [0.5, 0.45, 0.56], amb: 0.78 }}>
    <Wall off={0.5} c="#4E3322" blur={3} /><Pool />
    <Pl off={0.16} blur={3} lit>{[[70, 1470, "guard", 1], [372, 1490, "lord", 0], [716, 1480, "guard", 2], [1010, 1490, "lord", 3]].map(([x, y, k, v], i) => <G key={i} x={x as number} y={y as number} s={0.94}><Man kind={k as any} v={v as number} f={{ ...live(t, i + 7), look: [0, 0.25], brow: i % 2 ? 0.5 : 0 }} simple /></G>)}</Pl>
    {([[176, 2, { look: [0, 0.3], frown: 0.4, smile: -0.2 }, false], [540, 1, { look: [0, 0.35], brow: 0.7, wide: 0.2 }, true], [904, 0, { look: [0, 0.3], frown: 0.7, smile: -0.3 }, false]] as const).map(([x, v, f, sp], i) => <Pl key={i} lit><G x={x} y={790} s={0.92}><Doc v={v} f={{ ...live(t, i * 2 + 1), ...f, look: [f.look[0], f.look[1]] }} specs={sp} hL={[-70, 400]} hR={[86, 392]} kL="flat" kR="grip" pR={i === 1 ? undefined : <Quill s={0.8} />} /><g transform="translate(-10 440)"><Vol d={rr(-120, -42, 240, 90, 8)} c={C.paper} dp={6} /></g></G></Pl>)}
    <Pl><Vol d="M-60,1240 C200,1196 380,1180 540,1178 C700,1180 880,1196 1140,1240 L1140,1460 L-60,1460 Z" c={C.wood} pat="grain" po={0.9} dp={12}><path d="M-60,1290 C200,1246 380,1230 540,1228 C700,1230 880,1246 1140,1290" stroke="#2b160b" strokeWidth={12} fill="none" opacity={0.7} /></Vol></Pl>
    <Pl lit>{[[196, -7, -1], [318, 5, 1], [772, -3, -1], [880, 6, 1]].map(([x, r, s], i) => <G key={i} x={x} y={1356} s={i < 2 ? 1.16 : 0.96} r={r + (i < 2 ? 4 * Math.sin(t * 7 + i * 1.4) : 0)}><Foot s={s} c={i < 2 ? C.skin : "#F0CDB0"} /></G>)}</Pl>
    <Pl lit><Vol d="M-120,1960 L-60,1386 C60,1330 150,1322 256,1330 C360,1322 440,1372 540,1376 C640,1372 720,1336 826,1338 C930,1330 1040,1340 1140,1386 L1200,1960 Z" c={RED} pat="damask" po={0.2} dp={18}><path d="M540,1376 C538,1560 542,1760 540,1960" stroke="#2c060c" strokeWidth={14} opacity={0.4} fill="none" />{[230, 850].map((x) => <path key={x} d={`M${x},1370 C${x},1560 ${x + (x - 540) * 0.1},1760 ${x + (x - 540) * 0.2},1960`} stroke="#ffb7a0" strokeWidth={90} opacity={0.07} fill="none" />)}</Vol></Pl>
    <Pl off={-0.03}><Drape x={16} y={-40} h={2150} /><Drape x={1064} y={-40} h={2150} s={-1} /></Pl>
  </Stage>
);
/* straight down on the bed */
export const Above: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => (
  <Stage cam={cam} light={{ x: 0.9, y: 0.12, shade: "#150A12", pool: [0.5, 0.42, 0.6], amb: 0.7 }}>
    <Pl><rect x={-100} y={-100} width={1280} height={2120} fill="#5A3A22" /><rect x={-100} y={-100} width={1280} height={2120} fill="url(#grain)" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 140 - 20},-100 V2020`} stroke="#22120a" strokeWidth={6} />)}</Pl><Pool />
    <Pl><rect x={166} y={170} width={790} height={1590} rx={20} fill="#000" opacity={0.45} /><Vol d={rr(150, 150, 780, 1590, 16)} c="#F2EAD8" pat="weave" po={0.3} dp={10} /><Vol d={rr(120, 100, 840, 90, 20)} c={C.wood} pat="grain" po={0.9} dp={9} /><Pillow x={336} y={400} w={350} h={330} /><Pillow x={744} y={400} w={350} h={330} /></Pl>
    <Pl lit><G x={292} y={400} s={0.78} r={3}><Shirt /><MarquisHead f={{ ...live(t, 3), wide: 0.9, brow: 0.9, look: [0.6 * Math.sin(t * 2.1), 0], smile: -0.2, tilt: 0 }} /></G></Pl>
    <Pl lit><G x={792} y={400} s={0.78} r={-3}><g transform="scale(0.9 1)"><Shirt shawl /></g><WifeHead f={{ look: [0, -0.7], blink: 0.22, smile: -0.35 }} /></G></Pl>
    <Pl lit><Vol d="M140,744 C300,730 780,730 940,744 L946,1752 C780,1766 300,1766 134,1752 Z" c={RED} pat="damask" po={0.2} dp={16}><path d="M540,820 V1752" stroke="#2c060c" strokeWidth={9} opacity={0.45} />{[262, 330, 750, 818].map((x) => <path key={x} d={`M${x},860 V1660`} stroke="#ffb7a0" strokeWidth={40} opacity={0.07} />)}</Vol><Vol d="M134,716 C300,702 780,702 946,716 L948,810 C780,796 300,796 132,810 Z" c="#F2EAD8" pat="weave" po={0.3} dp={8} />
      <G x={292} y={400} s={0.78} r={3}><Arms hL={[-150, 540]} hR={[164, 540]} /></G><G x={792} y={400} s={0.78} r={-3}><g transform="scale(0.94 1)"><Arms hL={[-44, 418]} hR={[40, 446]} /></g></G></Pl>
    <Pl lit>{[[24, 700, 0, 88], [18, 1050, 1, 92], [28, 1400, 3, 86], [1062, 660, 1, -90], [1066, 1010, 0, -88], [1058, 1370, 2, -92], [330, 1836, 0, 2], [742, 1840, 1, -4]].map(([x, y, v, r], i) => <G key={i} x={x} y={y} s={0.98}><DocTop v={v} r={r} /></G>)}</Pl>
  </Stage>
);
/* him, close: looking anywhere but at her */
export const Him: React.FC<{ t: number; cam: Cam; look: number }> = ({ t, cam, look }) => (
  <Stage cam={cam} light={{ x: 0.04, y: 0.4, shade: "#140812", pool: [0.4, 0.42, 0.5], amb: 0.86 }}>
    <Pl blur={3}><rect x={-100} y={-100} width={1300} height={2100} fill={shade(GREEN, -0.35)} /><rect x={-100} y={-100} width={1300} height={2100} fill="url(#damask)" opacity={0.1} /><Vol d="M-100,1300 V330 H1200 V1300 Z" c={C.wood} pat="grain" po={0.9} dp={14} /></Pl><Pool />
    <Pl blur={3} lit><Pillow x={880} y={860} w={560} h={480} /><G x={862} y={690} s={1.16}><g transform="scale(0.9 1)"><Shirt shawl /></g><WifeHead f={{ look: [-0.95, 0.1], blink: 0.28, smile: -0.4, tilt: -5 }} /></G></Pl>
    <Pl lit><Pillow x={350} y={950} w={840} h={720} /><G x={356} y={850} s={2.05} r={-3}><Shirt /><MarquisHead f={{ ...live(t, 5), look: [look, 0.12], brow: 1, wide: 0.7, smile: -0.35 }} sweat={1} /></G></Pl>
    <Pl lit><Vol d="M-120,1190 C60,1120 200,1104 360,1106 C540,1104 680,1130 800,1170 C920,1190 1060,1180 1200,1190 L1200,2000 L-120,2000 Z" c={RED} pat="damask" po={0.2} dp={18} /><Vol d="M-120,1170 C60,1096 200,1078 360,1080 C540,1078 680,1106 800,1146 C920,1166 1060,1156 1200,1166 L1200,1300 C1060,1290 920,1300 800,1282 C680,1240 540,1214 360,1216 C200,1214 60,1230 -120,1304 Z" c="#F2EAD8" pat="weave" po={0.3} dp={12} />{[150, 566].map((x, i) => <g key={x} transform={`translate(${x} 1036) scale(2)`}><Hand k="fist" s={i ? 1 : -1} /></g>)}</Pl>
  </Stage>
);
/* the report: one line is still empty */
export const Report: React.FC<{ t: number; cam: Cam; k: number; sand: number; candle: number; night?: boolean; ink?: number; away?: number; seal?: number }> = ({ t, cam, k, sand, candle, night, ink = 0, away = 0, seal = 0 }) => (
  <Stage cam={cam} light={{ ...(night ? NIGHT : DAY), x: 0.86, y: 0.26, pool: [0.5, 0.44, 0.52], amb: 0.85 }}>
    <Pl><rect x={-100} y={-100} width={1280} height={2120} fill={C.wood} /><g transform="translate(0 -200) scale(1.6)"><rect x={-100} y={-100} width={900} height={1600} fill="url(#grain)" /></g>{[330, 960, 1560].map((y) => <path key={y} d={`M-100,${y} H1180`} stroke="#1d0f07" strokeWidth={8} />)}</Pl><Pool />
    <Pl><g transform="translate(860 560)"><Candle t={t} h={candle} /></g><ellipse cx={226} cy={606} rx={170} ry={44} fill="url(#softSh)" /><g transform="translate(222 440) scale(1.15)"><Hourglass k={sand} /></g></Pl>
    <Pl lit><g transform="rotate(-4 500 1130)"><rect x={128} y={738} width={800} height={900} fill="#000" opacity={0.4} /><Vol d="M112,716 L420,710 L908,718 L914,1100 L906,1610 L520,1616 L108,1606 L104,1180 Z" c={C.paper} dp={14} sh={0.05}><path d="M104,1010 L914,1004 M104,1320 L914,1316" stroke="#8d6f3c" strokeWidth={6} opacity={0.26} /></Vol>
      <g fontFamily="Nastaliq" fill="#23120a" direction="rtl"><text x={510} y={850} textAnchor="middle" fontSize={74}>گزارش امتحان</text><text x={836} y={1010} textAnchor="start" fontSize={50} opacity={0.85}>مارکی دو لانژه، پاریس، ۱۶۵۹</text><text x={836} y={1330} textAnchor="start" fontSize={84}>نتیجه:</text>{k > 0 && <><clipPath id="ink"><rect x={650 - 370 * ink} y={1180} width={400} height={240} /></clipPath><g clipPath="url(#ink)"><text x={600} y={1325} textAnchor="start" fontSize={100} fill="#7E1420">نتوانست</text></g></>}</g>
      <path d="M170,1384 H620" stroke="#23120a" strokeWidth={4} strokeDasharray="4 13" strokeLinecap="round" /><path d="M300,906 H720" stroke="#23120a" strokeWidth={3} opacity={0.6} />
      {k > 0 && seal > 0 && <g transform={`translate(262 1510) scale(${1.35 - 0.35 * seal})`} opacity={Math.min(1, seal * 2)}><Vol d="M-78,0 C-84,-50 -40,-82 4,-80 C54,-84 86,-44 80,4 C84,52 44,82 -2,78 C-50,82 -82,48 -78,0 Z" c="#A81E2C" dp={8} /><circle r={48} fill="none" stroke="#5d0c15" strokeWidth={6} /><path d="M0,-34 C10,-14 26,-10 26,6 C26,20 10,20 4,12 L10,32 H-10 L-4,12 C-10,20 -26,20 -26,6 C-26,-10 -10,-14 0,-34 Z" fill="#5d0c15" /></g>}
    </g></Pl>
    {<Pl lit><g transform={k > 0 ? `translate(${640 - 320 * ink + 420 * away} ${1318 + (ink > 0 && ink < 1 ? 9 * Math.sin(t * 46) : 0) + 330 * away})` : `translate(${560 + 5 * Math.sin(t * 3.1)} ${1340 - 7 * Math.abs(Math.sin(t * 5.2))})`}><g transform="rotate(4)"><Quill s={1.16} /></g><g transform="translate(120 34) rotate(136) scale(1.75)"><Hand k="fist" s={-1} c={C.skinM} /></g><g transform="translate(126 40) rotate(-34)"><Vol d={limb(760, 74, 118, 160)} c={ROBE} pat="weave" po={0.6} dp={16} /><Vol d={rr(-82, -26, 164, 66, 20)} c={LINEN} pat="weave" po={0.3} dp={7} /></g></g></Pl>}
  </Stage>
);
export const Her: React.FC<{ t: number; cam: Cam; open: number }> = ({ t, cam, open }) => (
  <Stage cam={cam} light={{ x: 0.95, y: 0.36, rim: "#8FA9D6", shade: "#0E0A1A", pool: [0.55, 0.4, 0.46], amb: 0.86 }}>
    <Pl blur={3}><rect x={-100} y={-100} width={1300} height={2100} fill={shade(GREEN, -0.3)} /><rect x={-100} y={-100} width={1300} height={2100} fill="url(#damask)" opacity={0.12} /><Vol d="M-100,1400 V760 C200,760 260,640 540,630 C820,640 900,760 1200,760 V1400 Z" c={C.wood} pat="grain" po={0.9} dp={14} /></Pl><Pool />
    <Pl blur={3} lit><Pillow x={110} y={1080} w={520} h={420} /><G x={96} y={1010} s={1.02}><MarquisHead f={{ look: [0.9, -0.3], wide: 0.7, brow: 0.9 }} sweat={1} /></G><Vol d="M-200,1040 C-60,1006 220,1006 330,1070 C380,1180 390,1300 400,1400 L-200,1400 Z" c="#F2EAD8" pat="weave" po={0.3} dp={14} /></Pl>
    <Pl lit><G x={600} y={680} s={1.72}><g transform="scale(0.9 1)"><Shirt shawl /></g><WifeHead f={{ look: [0, 0.05], blink: 0.12, brow: 0.8, smile: 0.75 * (1 - open), open, tilt: -4 + 1.5 * Math.sin(t * 2) }} /><g transform="scale(0.94 1)"><Arms hL={[70, 416]} hR={[-70, 384]} kL="none" kR="none" /></g></G></Pl>
    <Pl lit><Vol d="M-120,1560 C200,1510 800,1500 1200,1550 V2000 H-120 Z" c={RED} pat="damask" po={0.2} dp={18} /></Pl>
  </Stage>
);
