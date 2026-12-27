import React from "react";
import WORDS from "./words.json";
import { C, Defs, FY, Floor, Gobo, Pl, Poly, Pool, R, SH, SW, Shadow, Shafts, Stage, Vol, cl, ell, io, kf, lerp, limb, outC, rnd, rr, sm, type Cam, type Light } from "./art";
import { Guard, Hand, Headgear, Horse, KHAN, Khan, KhanBack, Kid, Pers, SHAH, SKIN2, Shah, Toy, hilt, live } from "./cast";
import { AliQapu, Arcade, Arch, Bed, Bridge, Carpet, City, Cloak, Column, Cypress, Defs85, Dome, Farman, LWindow, Lamp, Moon, Mosque, Niche, PDoors, PWall, PovHands, Quilt, Roofs, STONE, Sky, Throne, Tree } from "./sets";

// v85: the whole film as a pure function of time. Every cut and move hangs on a spoken word.
export type Wd = { si: number; wi: number; w: string; s: number; e: number };
export const WS = WORDS as Wd[];
const nm = (s: string) => s.replace(/[^ء-ی]/g, "");
const W = (si: number, w: string, nth = 1) => { const q = WS.filter((x) => x.si === si && nm(x.w) === nm(w))[nth - 1]; if (!q) throw new Error(`v85: word «${w}» #${nth} not in line ${si}`); return q; };
const L = (si: number) => { const q = WS.filter((x) => x.si === si); return { s: q[0].s, e: q[q.length - 1].e }; };

const T = {
  bokoshi: W(0, "بکشی").s, dastur: W(0, "دستور").s, l0e: L(0).e,
  l1: L(1).s, baradar: W(1, "برادرزاده‌ی").s, shah1: W(1, "و").s, harki: W(1, "هرکی").s, betune: W(1, "بتونه").s, mikoshe: W(1, "می‌کشه").s,
  l2: L(2).s, baradara: W(2, "برادرای").s, rahm: W(2, "رحم").s, pas: W(2, "پس").s, nafar: W(2, "نفر").s, khodeti: W(2, "خودتی").s,
  l3: L(3).s, dar: W(3, "در").s, baz: W(3, "باز").s, bidar: W(3, "بیداره").s, negat: W(3, "نگات").s, l3e: L(3).e,
  l4: L(4).s, khanjar: W(4, "خنجر").s, yeho: W(4, "یهو").s, emshab: W(4, "امشب").s, qadr: W(4, "قدره").s, l4e: L(4).e,
  l5: L(5).s, in5: W(5, "این").s, ramezun: W(5, "رمضون").s, unam: W(5, "اونم").s, bokosham: W(5, "بکشمش").s, bezarin: W(5, "بذارین").s, l5e: L(5).e,
  l6: L(6).s, jorat: W(6, "جرئت").s, na: W(6, "نه").s, vali6: W(6, "ولی").s, vaqt: W(6, "وقت").s,
  l7: L(7).s, tamum: W(7, "تموم").s, dige: W(7, "دیگه").s, ke: W(7, "که").s, peyk: W(7, "پیک").s, mirese: W(7, "می‌رسه").s, motma: W(7, "مطمئنی").s, chera: W(7, "چرا").s, zende: W(7, "زنده‌ست").s, l7e: L(7).e,
  l8: L(8).s, shah8: W(8, "شاه").s, morde8: W(8, "مرده").s, l8e: L(8).e,
  l9: L(9).s, khoshk: W(9, "خشکت").s, unshab: W(9, "اون").s, bala: W(9, "بالای").s, shah9: W(9, "شاه").s, morde9: W(9, "مرده").s, l9e: L(9).e,
  l10: L(10).s, toee: W(10, "تویی").s, khodet: W(10, "خودت").s, bozorg: W(10, "بزرگش").s, chahar: W(10, "چهار").s, bad: W(10, "بعد").s, khodet2: W(10, "خودت", 2).s, sedash: W(10, "صداش").s, l10e: L(10).e,
  l11: L(11).s, dast: W(11, "دست").s, emruz: W(11, "امروز").s, meydun: W(11, "میدون").s, bud11: W(11, "بود").s, na2: W(11, "نه", 2).s, l11e: L(11).e,
  l12: L(12).s, shah12: W(12, "شاه").s, abbas: W(12, "عباس").s, l12e: L(12).e,
};
export const TOTAL = Math.round((T.l12e + 1.5) * 30) / 30;

/* ---------- helpers ---------- */
const At: React.FC<{ x: number; y?: number; s?: number; flip?: boolean; sh?: number; children: React.ReactNode }> = ({ x, y = FY, s = 1, flip, sh = 300, children }) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{sh > 0 && <Shadow x={0} y={4} rx={sh * 1.35} ry={54} />}{children}</g>;
const talk = (t: number, a: number, b: number) => (t < a || t > b ? 0 : 0.1 + 0.3 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)));
const cam = (t: number, k: [number, number, number, number][], e = io): Cam => ({ x: kf(t, k.map((q) => [q[0], q[1]]), e), y: kf(t, k.map((q) => [q[0], q[2]]), e), z: kf(t, k.map((q) => [q[0], q[3]]), e) });
const fl = (t: number) => 0.93 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 17);
/* the king's shadow on a wall, head centre at (0,0) */
const Loom: React.FC<{ x: number; y: number; s: number; o: number; taj?: boolean }> = ({ x, y, s, o, taj }) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-460,1100 C-450,440 -350,262 -120,190 L-106,110 C-130,60 -130,-40 -130,-60 C-250,-90 -240,-230 -165,-268 C-120,-296 -60,-306 -34,-308 L-20,-470 C-14,-500 14,-500 20,-470 L34,-308 C70,-306 120,-296 165,-268 C240,-230 250,-90 130,-60 C130,-40 130,60 106,110 L120,190 C350,262 450,440 460,1100 Z" fill="#0a0305" />{!taj && <path d="M0,-150 C4,-260 60,-390 130,-420 C120,-330 60,-220 14,-150 Z" fill="#0a0305" />}</g>;

const DAY: Light = { x: 0.08, y: 0.2, k: 1.1, shade: "#1E0C10", pool: [0.4, 0.5, 0.62], amb: 0.72 };
const NIGHT = (t: number, x = 0.1): Light => ({ x, y: 0.62, key: "#FFB65C", rim: "#86ADEB", shade: "#0B0B1D", pool: [0.5, 0.54, 0.6], amb: 0.8, k: 1.1, fl: fl(t) });

/* ---------- the boy's room (same in every shot): window left, niches right, carpet, lamp ---------- */
const WX = 130;
const Room: React.FC<{ t: number; night: number; moon?: number; children?: React.ReactNode }> = ({ t, night, moon = 0.66, children }) => (
  <><PWall off={0.6}><LWindow x={WX} y={900} w={560} h={1000} night={night} moon={moon} t={t} />{[640, 1010, 1380].map((x, i) => <Niche key={x} x={x} y={880} k={i} />)}<Niche x={-460} y={880} k={1} />{children}</PWall>
    <Floor a={STONE.a} b={STONE.b} /><Carpet x0={-330} x1={1410} o0={-0.45} o1={0.46} /><Pool /></>
);

/* ---------- 1. hook: a small boy offers you his toy horse; your dagger is behind your back ---------- */
const Hook: React.FC<{ t: number }> = ({ t }) => {
  const gl = Math.sin(Math.PI * R(t, T.bokoshi - 0.02, T.bokoshi + 0.5, (x) => x));
  const c = cam(t, [[0, 520, 985, 1.0], [T.bokoshi - 0.5, 535, 975, 1.04], [T.bokoshi + 0.4, 580, 1000, 1.17], [T.dastur, 585, 1005, 1.2]], sm);
  return (
    <Stage cam={c} light={DAY}>
      <Room t={t} night={0}><Gobo x={700} y={300} s={1.2} o={0.26} /></Room>
      <Pl off={0.12} lit><At x={185} s={1.08} sh={150}><Kid f={{ ...live(t, 2), look: [0.62, -0.62], smile: 0.75, brow: 0.7, wide: 0.25, tilt: 4 }} hL={[-24, -262 - 6 * Math.sin(t * 3)]} kL="flat" hR={[74, -262 - 6 * Math.sin(t * 3)]} kR="grip" pR={<g transform="translate(-50 -8) rotate(-7) scale(1.22)"><Toy /></g>} bob={2 * Math.sin(t * 2.4)} /></At></Pl>
      <Shafts t={t} x={560} o={0.3} />
      <Pl off={-0.3} lit><At x={745} y={1690} s={0.84} sh={0}><KhanBack t={t} gl={gl} grip={R(t, T.bokoshi - 0.3, T.bokoshi)} /></At></Pl>
    </Stage>
  );
};
/* ---------- 2. the king's decree in your own hands; it sinks and the boy is behind it ---------- */
const Decree: React.FC<{ t: number }> = ({ t }) => {
  const a = T.dastur - 0.1, open = R(t, a, a + 0.4, io);
  return (
    <Stage cam={cam(t, [[a, 540, 985, 0.9], [a + 0.55, 540, 930, 1.04], [T.l1, 505, 985, 1.24]])} light={{ x: 0.06, y: 0.32, shade: "#160A12", pool: [0.45, 0.45, 0.5], amb: 0.92 }}>
      <PWall off={1.4} blur={7} /><Floor a={STONE.a} b={STONE.b} o0={-0.7} o1={1.4} /><Pool />
      <Pl lit><g transform={`translate(540 ${960 + 7 * Math.sin(t * 1.7)}) rotate(${-1 + 0.8 * Math.sin(t * 1.3)}) scale(1.6)`}><ellipse cx={20} cy={60} rx={340} ry={380} fill="url(#softSh)" opacity={0.8} />
        <PovHands><g transform={`scale(1 ${lerp(0.35, 1, open)})`}><Farman /></g></PovHands></g></Pl>
    </Stage>
  );
};
/* ---------- 3. he has done nothing; then the king's shadow climbs the wall ---------- */
const Play: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l1, down = R(t, a - 0.12, a + 0.34, io), dark = R(t, T.baradar - 0.12, T.baradar + 0.75), roll = 120 * Math.sin((t - a) * 2.6) * (1 - R(t, T.baradar, T.baradar + 0.35));
  return (
    <g>
      <Stage cam={cam(t, [[a - 0.12, 560, 1270, 1.7], [T.baradar - 0.1, 560, 1250, 1.82], [T.baradar + 0.85, 570, 900, 0.98], [T.shah1 + 0.1, 570, 880, 1.0]])} light={{ ...DAY, pool: [0.5, lerp(0.55, 0.6, dark), lerp(0.62, 0.56, dark)], amb: lerp(0.65, 0.78, dark), k: lerp(1.1, 0.95, dark) }}>
        <Room t={t} night={0.25 * dark}><Loom x={610} y={lerp(1500, 420, dark)} s={1.5} o={0.72 * dark} /></Room>
        <Pl lit><At x={560} s={1.1} sh={190}><Kid pose="sit" f={{ ...live(t, 3), look: [lerp(roll / 200, 0, dark), lerp(0.75, -0.8, dark)], smile: lerp(0.8, -0.25, dark), brow: lerp(0.3, 1, dark), wide: 0.7 * dark, tilt: lerp(roll / 40, 0, dark) }} hL={[-78, -190]} hR={[62 + roll * 0.5, -196]} kR="grip" /></At>
          <g transform={`translate(${640 + roll * 0.55} ${FY + 26}) scale(1.05)`}><Shadow x={0} y={0} rx={110} ry={20} /><Toy r={roll * 3.4} /></g></Pl>
        <Shafts t={t} x={560} o={0.26 * (1 - dark)} />
      </Stage>
      {down < 1 && <g transform={`translate(${540 - 60 * down} ${985 + 1800 * down}) rotate(${-5 * down}) scale(2.2)`}><Farman /></g>}
    </g>
  );
};

/* ---------- 4. a row of arches, a candle for everyone who could sit on the throne; the king's hand puts them out one by one ---------- */
const GAP = 660, PX = (i: number) => 540 + i * GAP;
const LAMPS = [T.harki + 0.1, T.betune + 0.02, T.mikoshe + 0.05, T.baradara + 0.25, T.rahm + 0.12];
export const SNUFF = LAMPS;
const KingArm: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <g transform="translate(52 -300) rotate(207)"><Vol d={limb(1500, 70, 120, 230)} c={SHAH.robe} pat="eslimi" po={0.18} dp={16} /><Vol d={rr(-84, 26, 168, 64, 14)} c="#B98235" pat="brocade" po={0.5} dp={7} /></g>
    <Vol d="M-7,-230 L7,-230 L6,-60 L-6,-60 Z" c="#B98235" dp={2} />
    <Vol d="M-30,2 C-26,-34 -14,-62 -7,-72 L7,-72 C14,-62 26,-34 30,2 C16,10 -16,10 -30,2 Z" c="#C99A45" dp={5} />
    <g transform="translate(46 -318) rotate(24) scale(1.55)"><Hand k="fist" s={1} c="#DDAA82" /></g>
  </g>
);
const Heirs: React.FC<{ t: number }> = ({ t }) => {
  const a = T.shah1, who = [
    { robe: "#3E5A6A", beard: "short" as const, hair: "#3a2418", s: 0.84 }, { robe: "#7A5A2A", beard: "none" as const, hair: "#2B1A12", s: 0.74 }, { robe: "#4A5A34", beard: "mous" as const, hair: "#2B1A12", s: 0.84 },
    { robe: "#7A2A3A", beard: "full" as const, hair: "#1D1412", s: 0.9 }, { robe: "#5B3A5E", beard: "short" as const, hair: "#241610", s: 0.88 },
  ];
  const last = R(t, T.nafar - 0.25, T.nafar + 0.25), ly = FY - 600, tip = ly - 262;
  const hx: [number, number][] = [[a, 0]], hy: [number, number][] = [[a, tip - 420]];
  LAMPS.forEach((q, i) => { hx.push([q - 0.16, PX(i) + 262], [q + 0.12, PX(i) + 262]); hy.push([q - 0.2, tip - 200], [q, tip + 78], [q + 0.1, tip + 78], [q + 0.24, tip - 200]); });
  hx[0][1] = PX(0) - 160;
  hx.push([T.nafar + 0.1, PX(5) + 262], [T.l3, PX(5) + 262]); hy.push([T.nafar - 0.1, tip - 330], [T.nafar + 0.35, tip - 150], [T.khodeti + 0.3, tip - 60], [T.l3 + 0.1, tip - 30]);
  const c = cam(t, [[a - 0.1, -190, 720, 1.55], [a + 0.32, -170, 730, 1.5], [LAMPS[0] - 0.05, PX(0) + 100, 890, 0.98], [LAMPS[0] + 0.18, PX(0) + 130, 890, 0.98], [LAMPS[1], PX(1) + 100, 890, 0.98], [LAMPS[1] + 0.15, PX(1) + 130, 890, 0.98], [LAMPS[2], PX(2) + 100, 890, 1.0], [LAMPS[2] + 0.3, PX(2) + 150, 890, 1.0], [LAMPS[3] - 0.05, PX(3) + 100, 880, 1.02], [LAMPS[3] + 0.2, PX(3) + 130, 880, 1.02], [LAMPS[4] + 0.1, PX(4) + 110, 880, 1.02], [T.pas + 0.1, PX(4) + 190, 870, 1.04], [T.nafar + 0.2, PX(5) + 90, 860, 1.12], [T.khodeti, PX(5) + 60, 760, 1.5], [T.l3 + 0.1, PX(5) + 40, 730, 1.75]]);
  return (
    <Stage cam={c} light={{ x: 0.92, y: 0.4, key: "#FFB65C", shade: "#12060C", pool: [0.55, 0.48, 0.56], amb: 0.82, fl: fl(t) }}>
      <PWall off={0} dado={0} x0={-1500} x1={5200} top={-900} c="#6E4126">
        <rect x={-560} y={-240} width={760} height={1900} fill="#5A1420" /><rect x={-560} y={-240} width={760} height={1900} fill="url(#eslimi)" opacity={0.25} /><path d="M-560,-240 V1660 M200,-240 V1660" stroke="url(#goldG)" strokeWidth={22} />
        {[...who, null].map((p, i) => {
          const off = i < 5 ? R(t, LAMPS[i], LAMPS[i] + 0.3) : 0, x = PX(i), near = t > (LAMPS[i] ?? T.nafar) - 1.6 && t < (LAMPS[i] ?? 99) + 1.6;
          return (
            <g key={i}>
              <Arch x={x} y={FY} w={430} h={1290} b={24} tile fill="#5A3520"><rect x={x - 215} y={FY - 1290} width={430} height={1290} fill="url(#khatai)" opacity={0.3} />
                {near && (p ? <g transform={`translate(${x} ${FY - 6}) scale(${p.s})`}><Pers f={{ ...live(t, i), look: [kf(t, [[LAMPS[i] - 0.5, -0.6], [LAMPS[i] - 0.15, 0.8]]), -0.35], blink: Math.max(live(t, i).blink ?? 0, off), wide: 0.6 * (1 - off), brow: 1 }} robe={p.robe} hair={p.hair} beard={p.beard} coat={i > 2 ? "#3a141c" : null} hat={i > 2 ? "royal" : "taj"} /></g>
                  : <g transform={`translate(${x} ${FY - 6}) scale(0.9)`}><Khan f={{ ...live(t, 4), blink: t > T.khodeti - 0.4 ? 0 : live(t, 4).blink, look: [kf(t, [[T.nafar + 0.1, -0.7], [T.nafar + 0.35, 0.8], [T.khodeti - 0.05, 0.8], [T.khodeti + 0.15, 0]]), kf(t, [[T.nafar + 0.1, 0], [T.nafar + 0.35, -0.4], [T.khodeti, 0]])], wide: 0.75 * last, brow: 0.9 * last, frown: 0.25, smile: -0.35 }} /></g>)}
                <rect x={x - 215} y={FY - 1290} width={430} height={1290} fill="#070206" opacity={0.86 * off} /></Arch>
              <g transform={`translate(${x + 262} ${ly})`}><Vol d="M-20,0 L20,0 L30,560 L56,606 L-56,606 L-30,560 Z" c={C.wood} pat="grain" po={0.9} dp={6} /><Vol d={rr(-70, -12, 140, 26, 8)} c="#B98235" dp={4} /><g transform="translate(0 -14)"><Lamp t={t * (i === 5 ? 1.6 : 1) + i} on={1 - R(t, (LAMPS[i] ?? 999) - 0.03, (LAMPS[i] ?? 999) + 0.05)} smoke={i < 5 && t > LAMPS[i] + 0.08 ? cl((t - LAMPS[i]) / 1.6, 0.02, 1) : 0} /></g></g>
            </g>
          );
        })}
      </PWall>
      <Floor a={STONE.a} b={STONE.b} x0={-1500} x1={5200} step={220} o0={-0.6} o1={0} /><Pool />
      <Pl lit><At x={-190}><Shah f={{ ...live(t, 1), look: [0.75, 0.1], frown: 0.75, smile: -0.2 }} hR={[150, -600]} kR="fist" hL={[-120, -505]} /></At></Pl>
      <Pl off={-0.06}><KingArm x={kf(t, hx)} y={kf(t, hy)} /></Pl>
    </Stage>
  );
};

/* ---------- 5. night falls on Herat ---------- */
const Nightfall: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l3 - 0.2, n = R(t, a + 0.1, T.dar - 0.05), c = cam(t, [[a, 540, 1000, 1.0], [T.dar + 0.2, 560, 960, 1.16]], sm);
  return (
    <Stage cam={c} light={{ x: 0.5, y: 0.7, key: "#FF9A4C", shade: "#0B0B1D", k: 1 - 0.45 * n, amb: 0.3 }}>
      <Sky t={t} night={n} /><circle cx={420} cy={lerp(980, 1500, n)} r={130} fill="#FFE1A0" opacity={1 - n} /><g opacity={n}><Moon x={790} y={lerp(620, 470, n)} r={74} lit={0.62} /></g>
      <Pl off={2.6}><path d="M-3000,1700 C-2200,1100 -1600,1300 -900,1150 C-200,900 500,1240 1200,1060 C1900,900 2700,1250 4000,1100 L4000,2600 L-3000,2600 Z" fill="#3A2A3E" /></Pl>
      <Pl off={0.55}><g transform="translate(470 1540) scale(1.45)"><City lit={n} t={t} /></g><rect x={-3000} y={1540} width={7000} height={1800} fill="#3a2216" /></Pl><Pl off={0.1}><Roofs lit={n} t={t} c="#54311f" /></Pl>
      <rect width={SW} height={SH} fill="#0A1030" opacity={0.12 * n} />
    </Stage>
  );
};

/* ---------- 6. the door opens; the boy is awake ---------- */
const BedKid: React.FC<{ t: number; x?: number; f: React.ComponentProps<typeof Kid>["f"] }> = ({ t, x = 600, f }) => (
  <g transform={`translate(${x} ${FY})`}><Shadow x={0} y={6} rx={470} ry={60} /><Bed /><g transform="translate(0 -66)"><Kid pose="sit" f={f} hL={[-70, -196]} hR={[70, -196]} hat="cap" bob={2 * Math.sin(t * 2)} /></g><Quilt /></g>
);
const Awake: React.FC<{ t: number }> = ({ t }) => {
  const a = T.dar - 0.12, k = 1 - R(t, T.baz - 0.18, T.baz + 0.85, io), near = R(t, T.bidar - 0.2, T.l3e);
  return (
    <g>
      <Stage cam={cam(t, [[a, 560, 1000, 0.86], [T.baz, 560, 1010, 0.9], [T.bidar, 590, 1130, 1.25], [T.negat + 0.1, 600, 1150, 1.95], [T.l4 + 0.1, 600, 1145, 2.2]], sm)} light={NIGHT(t, 0.85)}>
        <Room t={t} night={1}><Gobo x={560} y={330} s={1.1} o={0.16} c="#8FB0E8" /><Loom x={760} y={lerp(900, 560, near)} s={1.15} o={0.55 * near} taj /></Room>
        <Pl lit><g transform={`translate(1010 ${FY - 10})`}><Lamp t={t} s={0.9} /></g><BedKid t={t} f={{ ...live(t, 2), blink: t > T.negat + 0.45 && t < T.negat + 0.6 ? 1 : 0, look: [0, -0.12], wide: 0.45, brow: 0.7, smile: -0.05, tilt: 2.5 }} /></Pl>
      </Stage>
      <PDoors k={k} />{k > 0.01 && <rect x={540 - 6 - 20 * (1 - k)} width={12 + 40 * (1 - k)} height={SH} fill="#FFC46A" opacity={0.7 * R(t, a, T.baz) * k} filter="url(#b7)" />}
    </g>
  );
};

/* ---------- 7. your hand on the dagger; then you remember which night this is ---------- */
const KX = 940;
const Dagger: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l4, reach = R(t, a + 0.05, T.khanjar - 0.05, io), draw = 0.62 * R(t, T.khanjar, T.khanjar + 0.55) * (1 - R(t, T.emshab - 0.2, T.emshab + 0.25)), h = hilt(draw), mem = R(t, T.yeho - 0.05, T.yeho + 0.3);
  return (
    <Stage cam={cam(t, [[a, KX + 30, 1060, 1.9], [T.khanjar + 0.5, KX + 50, 1010, 2.25], [T.yeho - 0.12, KX + 50, 1000, 2.3], [T.yeho + 0.4, KX, 690, 1.95], [T.emshab - 0.12, KX - 10, 690, 2.05], [T.qadr - 0.3, WX + 60, 560, 2.2], [T.qadr, WX + 40, 590, 2.7]])} light={NIGHT(t, 0.06)}>
      <Room t={t} night={1} moon={0.62} />
      <Pl lit><g transform={`translate(330 ${FY - 10})`}><Lamp t={t} s={0.9} /></g>
        <At x={KX}><Khan dagger={draw} f={{ ...live(t, 6), blink: 0, look: [lerp(-0.35, -0.85, R(t, T.emshab - 0.3, T.emshab)), lerp(0.5, -0.3, mem)], frown: 0.6 * (1 - mem), wide: 0.8 * mem, brow: mem, open: 0.16 * mem, smile: -0.3 }} hL={[-150, -510]} hR={[lerp(205, h[0] + 24, reach), lerp(-470, h[1] - 22, reach)]} kR={reach > 0.75 ? "grip" : "flat"} bob={2 * Math.sin(t * 2)} />
          {draw > 0.05 && <g transform={`translate(${lerp(40, 80, draw)} -640)`} opacity={Math.sin(Math.PI * R(t, T.khanjar + 0.2, T.khanjar + 0.75, (x) => x))}><circle r={120} fill="url(#glow)" /><path d="M0,-90 L7,-7 L80,0 L7,7 L0,90 L-7,7 L-80,0 L-7,-7 Z" fill="#fff" /></g>}</At></Pl>
    </Stage>
  );
};

/* the holy night: every lamp in Herat is burning */
const Qadr: React.FC<{ t: number }> = ({ t }) => {
  const a = T.qadr - 0.4;
  return (
    <Stage cam={cam(t, [[a, 545, 1060, 1.0], [T.l5 + 0.3, 545, 960, 1.32]], sm)} light={{ x: 0.5, y: 0.62, key: "#FFC46A", shade: "#0B0B1D", k: 1.25, amb: 0.3 }}>
      <Sky t={t} night={1} /><Moon x={820} y={430} r={80} lit={0.62} />
      <Pl off={2.6}><path d="M-3000,1700 C-2200,1100 -1600,1300 -900,1150 C-200,900 500,1240 1200,1060 C1900,900 2700,1250 4000,1100 L4000,2600 L-3000,2600 Z" fill="#26243c" /></Pl>
      <Pl off={0.55}><circle cx={560} cy={1200} r={1150} fill="url(#glow)" opacity={0.75} /><g transform="translate(430 1540) scale(1.7)"><City lit={1} t={t} /></g><rect x={-3000} y={1540} width={7000} height={1800} fill="#3a2114" /></Pl>
      <Pl off={0.1}>{Array.from({ length: 46 }, (_, i) => { const x = -420 + rnd(i) * 1950, y = 1600 + rnd(i + 11) * 520, s = 0.6 + (y - 1600) / 900, k = 0.75 + 0.25 * Math.sin(t * 7 + i * 2); return <g key={i} transform={`translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})`}><circle r={120} cy={-20} fill="url(#glow)" opacity={0.75 * k} /><path d="M-16,8 C-18,-2 18,-2 16,8 L10,18 L-10,18 Z" fill="#B98235" /><path d={`M-7,0 C-9,-14 0,-20 1,${-34 * k} C6,-20 9,-12 7,0 Z`} fill="#FFE7A6" /></g>; })}</Pl>
      {Array.from({ length: 40 }, (_, i) => { const q = (t * (0.12 + 0.1 * rnd(i)) + rnd(i + 5)) % 1; return <circle key={i} cx={rnd(i + 9) * SW + 30 * Math.sin(t + i)} cy={1700 - q * 1500} r={2 + 3.4 * rnd(i + 2)} fill="#FFD58A" opacity={(1 - q) * 0.8} />; })}
    </Stage>
  );
};

/* ---------- 8. the king's men ---------- */
const HallN: React.FC<{ t: number; night: number; moon: number; wx?: number }> = ({ t, night, moon, wx = 860 }) => (
  <><PWall off={0.6} x1={4200}><LWindow x={wx} y={900} w={560} h={1000} night={night} moon={moon} t={t} open />{[60, -330, wx + 560, wx + 950, wx + 1340].map((x, i) => <Niche key={x} x={x} y={880} k={i} />)}</PWall><Floor a={STONE.a} b={STONE.b} x1={3400} /><Carpet x0={-600} x1={1700} o0={-0.45} o1={0.4} c="#1F4A52" /><Pool /></>
);
const Men: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l5, inn = R(t, a, T.in5 - 0.25, outC), sp = talk(t, T.in5, T.l5e - 0.05), up = R(t, T.unam - 0.1, T.unam + 0.35) * (1 - R(t, T.bokosham - 0.1, T.bokosham + 0.3));
  const G = [1240, 1640, 2040], look = (i: number) => R(t, T.l6 + 0.12 + i * 0.32, T.l6 + 0.5 + i * 0.32);
  const c = cam(t, [[a - 0.1, 560, 900, 0.86], [T.in5 - 0.3, 550, 870, 0.98], [T.in5 + 0.15, 540, 720, 1.6], [T.ramezun - 0.35, 540, 710, 1.7], [T.ramezun, 90, 760, 1.55], [T.unam - 0.15, 90, 755, 1.62], [T.unam + 0.25, 620, 640, 1.25], [T.bokosham - 0.1, 620, 640, 1.28], [T.bokosham + 0.2, 540, 690, 2.2], [T.bezarin - 0.1, 540, 690, 2.25], [T.bezarin + 0.4, 560, 780, 1.12], [T.l5e, 565, 770, 1.16], [T.l6 + 0.25, G[0], 760, 1.6], [T.l6 + 0.5, G[0] + 40, 760, 1.6], [T.na, G[2] - 40, 760, 1.7], [T.vali6 + 0.1, G[2], 755, 1.85]]);
  return (
    <Stage cam={c} light={{ ...NIGHT(t, 0.06), pool: [0.5, 0.46, 0.62] }}>
      <HallN t={t} night={1} moon={0.62} />
      <Pl off={0.3} lit>{[-330, 330, 1000].map((x, i) => <At key={x} x={x}><Guard v={i + 4} spear f={{ ...live(t, i + 5), look: [x < 540 ? 0.6 : -0.6, 0] }} /></At>)}</Pl>
      <Pl off={0.08} lit><At x={70}><Guard v={0} spear f={{ ...live(t, 2), look: [lerp(0.75, 0.1, R(t, T.ramezun, T.ramezun + 0.3)), lerp(0, 0.7, R(t, T.ramezun + 0.1, T.unam))], brow: 0.9, wide: 0.3, frown: 0.2 }} hL={[-60, -560]} pL={<g transform="translate(-10 10) rotate(-6) scale(0.42)"><Farman back /></g>} kL="grip" /></At>
        {G.map((x, i) => <At key={x} x={x}><Guard v={[1, 3, 2][i]} spear f={{ ...live(t, i + 1), look: [lerp(-0.8, i === 1 ? 0.75 : 0, look(i)), lerp(0, 0.95, look(i))], brow: 0.6 + 0.3 * look(i), smile: -0.45 * look(i), tilt: (i % 2 ? -4 : 5) * look(i), blink: i === 2 && t > T.na + 0.05 && t < T.na + 0.22 ? 1 : 0 }} /></At>)}</Pl>
      <Pl lit><At x={lerp(300, 540, inn)}><Khan f={{ ...live(t, 6), look: [kf(t, [[T.in5, 0], [T.ramezun, -0.7], [T.unam, 0.6], [T.bokosham, 0]]), -0.1 * up], open: sp, frown: 0.45 * R(t, T.bokosham - 0.1, T.bokosham + 0.2), brow: 0.5, wide: 0.3 * R(t, T.bokosham, T.bokosham + 0.2) }} bob={-10 * Math.abs(Math.sin(t * 7)) * (1 - inn)} hL={[kf(t, [[T.in5, -140], [T.in5 + 0.3, -250], [T.bokosham, -200], [T.bezarin, -250]]), kf(t, [[T.in5, -500], [T.in5 + 0.3, -620 + 14 * Math.sin(t * 5)], [T.bezarin, -600]])]} kL="flat" hR={[lerp(140, 330, up), lerp(-520, -880, up)]} kR={up > 0.3 ? "flat" : "rest"} /></At></Pl>
      <Pl off={-0.32} blur={7}><g transform="translate(120 1560)"><Lamp t={t} /></g><g transform="translate(1500 1560)"><Lamp t={t + 2} /></g></Pl>
    </Stage>
  );
};

/* ---------- 9. nights run past, the moon wears thin ---------- */
const Nights: React.FC<{ t: number }> = ({ t }) => {
  const a = T.vali6 - 0.05, b = T.dige - 0.05, N = 6, u = cl((t - a) / (b - a), 0, 0.9999) * N, i = Math.floor(u), q = u - i, lit = lerp(0.6, 0.07, i / (N - 1)), last = i === N - 1, p = last ? Math.min(q, 0.55) : q;
  const day = last ? 0 : Math.max(0, 1 - Math.min(q, 1 - q) / 0.14);
  return (
    <Stage cam={cam(t, [[a, 520, 990, 1.0], [b, 560, 950, 1.14]], sm)} light={{ x: 0.5, y: 0.34, key: "#E4E6FF", shade: "#0B0B1D", k: 0.95, amb: 0.2 }}>
      <Sky t={t + i * 7} night={1 - 0.75 * day} /><Moon x={lerp(150, 930, p)} y={lerp(900, 420, Math.sin(Math.PI * lerp(0.08, 0.92, p)))} r={92} lit={lit} o={1 - day} />
      <Pl off={2.6}><path d="M-3000,1700 C-2200,1100 -1600,1300 -900,1150 C-200,900 500,1240 1200,1060 C1900,900 2700,1250 4000,1100 L4000,2600 L-3000,2600 Z" fill="#26243c" /></Pl>
      <Pl off={0.55}><g transform="translate(470 1540) scale(1.45)"><City lit={1 - 0.8 * day} t={t} /></g><rect x={-3000} y={1540} width={7000} height={1800} fill="#2a1a14" /></Pl><Pl off={0.1}><Roofs lit={1 - 0.8 * day} t={t} c="#4a2c20" /></Pl>
      <rect width={SW} height={SH} fill="#0A1030" opacity={0.12 * (1 - day)} />
    </Stage>
  );
};
const Cornered: React.FC<{ t: number }> = ({ t }) => (
  <Stage cam={cam(t, [[T.dige - 0.05, 640, 720, 1.4], [T.ke + 0.1, 600, 700, 1.75]], sm)} light={NIGHT(t, 0.05)}>
    <HallN t={t} night={0.85} moon={0.07} /><Pl lit><At x={560}><Khan f={{ ...live(t, 6), look: [kf(t, [[T.dige, 0.8], [T.dige + 0.45, 0.8], [T.dige + 0.75, -0.2]]), kf(t, [[T.dige, -0.3], [T.dige + 0.75, 0.5]])], brow: 0.9, frown: 0.35, smile: -0.7 }} hR={[70, -730]} kR="fist" /></At></Pl>
  </Stage>
);

/* ---------- 10. a rider from the capital at sunrise ---------- */
const Rider: React.FC<{ t: number }> = ({ t }) => {
  const a = T.ke - 0.05, p = (t - a) * 17, run = (t - a) * 1500, bob = -26 * Math.abs(Math.sin(p / 2 + 0.4));
  return (
    <Stage cam={cam(t, [[a, 420, 1120, 1.05], [T.peyk + 0.2, 500, 1100, 0.96], [T.motma + 0.2, 600, 1060, 1.1]], sm)} light={{ x: 0.72, y: 0.5, key: "#FFC269", rim: "#FFD890", shade: "#2A1018", k: 1.25, amb: 0.35 }}>
      <Sky t={t} night={0} dawn /><circle cx={770} cy={900} r={420} fill="url(#glow)" /><circle cx={770} cy={900} r={150} fill="#FFF0BE" />
      <Pl off={3}><g transform={`translate(${-run * 0.12} 0)`}><path d="M-3000,1700 C-2200,1000 -1500,1300 -900,1100 C-200,850 500,1240 1200,1010 C1900,800 2700,1250 4500,1050 L4500,2600 L-3000,2600 Z" fill="#B9805A" /></g></Pl>
      <Pl off={1.6}><g transform={`translate(${1500 - run * 0.16} 1500) scale(0.9)`}><City /></g><rect x={-4000} y={1500} width={9000} height={1800} fill="#A8764A" /></Pl>
      <Pl><rect x={-3000} y={1590} width={7000} height={1500} fill="#8A5A34" />{Array.from({ length: 30 }, (_, i) => { const x = ((rnd(i) * 3000 - run) % 3000 + 3000) % 3000 - 900, y = 1610 + rnd(i + 5) * 330; return <path key={i} d={`M${x},${y} q30,-${16 + 20 * rnd(i)} 70,0 Z`} fill={i % 2 ? "#5E3A20" : "#B98552"} />; })}</Pl>
      <Pl lit><g transform="translate(500 1700)"><Shadow x={0} y={4} rx={520} ry={50} /><g transform={`translate(0 ${bob}) scale(1.42)`}><Horse p={p} />
        <g transform={`translate(-14 -176) rotate(${7 + 2 * Math.sin(p)}) scale(0.47)`}><path d={`M-90,-830 C-300,-820 -480,${-720 + 40 * Math.sin(p)} -640,${-560 + 60 * Math.sin(p + 1)} C-560,${-480 + 40 * Math.sin(p)} -380,-440 -150,-420 Z`} fill="#4E2A1C" stroke="#1a0c06" strokeWidth={4} />
          <Pers seated f={{ look: [0.7, 0], frown: 0.5, brow: 0.2 }} hat="felt" robe="#8A5A2E" sash="#5B2A1C" beard="short" skin={SKIN2} hL={[150, -520]} hR={[250, -540]} kL="fist" kR="fist" /><Vol d="M40,-440 C150,-430 200,-360 190,-250 L150,-120 L96,-130 L112,-260 C80,-330 40,-350 -20,-360 Z" c="#6E4420" dp={8} /><Vol d="M92,-140 L156,-130 L196,-86 L190,-66 L96,-72 Z" c="#2a160c" dp={4} /></g></g></g>
        {Array.from({ length: 16 }, (_, i) => { const q = ((t - a) * 1.7 + i / 16) % 1; return <ellipse key={i} cx={380 - q * 900 + 60 * rnd(i)} cy={1690 - q * 170 * rnd(i + 3)} rx={50 + 150 * q} ry={26 + 80 * q} fill="#E9BE86" opacity={0.42 * (1 - q)} />; })}</Pl>
    </Stage>
  );
};

/* ---------- 11. the messenger and the boy behind your back ---------- */
const Courier: React.FC<{ t: number }> = ({ t }) => {
  const a = T.motma, inn = R(t, a - 0.05, a + 0.5, outC), say = Math.max(talk(t, T.l8 + 0.1, T.shah8 - 0.02), t > T.shah8 - 0.1 ? 0.25 : 0);
  return (
    <Stage cam={cam(t, [[a - 0.05, 560, 900, 0.9], [a + 0.8, 530, 870, 0.98], [T.chera - 0.4, 780, 740, 1.45], [T.chera - 0.05, 810, 730, 1.6], [T.chera + 0.45, 1090, 1060, 1.65], [T.zende + 0.25, 1090, 1070, 1.8], [T.l8 + 0.2, 215, 730, 1.7], [T.shah8, 205, 720, 2.15]])} light={{ x: 0.94, y: 0.14, k: 1.05, shade: "#1A0B12", pool: [0.52, 0.45, 0.62], amb: 0.7 }}>
      <HallN t={t} night={0} moon={0} wx={540} /><Gob />
      <Pl off={0.1} lit><At x={1085} s={0.98} sh={150}><Kid f={{ ...live(t, 3), look: [-0.85, -0.25], brow: 0.9, wide: 0.5, smile: -0.2, tilt: -7 }} hL={[-96, -330]} kL="flat" hR={[60, -240]} /></At></Pl>
      <Pl lit><At x={lerp(-80, 205, inn)}><Pers f={{ ...live(t, 8), look: [lerp(0.8, 0.45, R(t, T.l8, T.shah8)), 0], brow: 0.6, open: say, smile: -0.3, frown: 0.25 }} hat="felt" robe="#8A5A2E" coat="#4E2A1C" sash="#5B2A1C" beard="short" skin={SKIN2} hR={[90, -600]} hL={[-110, -510]} kR="fist" bob={-9 * Math.abs(Math.sin(t * 8)) * (1 - inn) + 3 * Math.sin(t * 5)} /></At>
        <At x={810}><Khan f={{ ...live(t, 4), look: [-0.75, 0], frown: 0.6, brow: 0.35, smile: -0.6 }} hR={[240, -470]} kR="flat" hL={[-10, -585]} kL="grip" /></At></Pl>
      <Shafts t={t} x={1000} o={0.26} />
    </Stage>
  );
};
const Gob: React.FC = () => <Pl off={0.6}><Gobo x={-160} y={60} s={1.1} o={0.22} /></Pl>;

/* ---------- 12. the empty throne: his own candle is out ---------- */
const Empty: React.FC<{ t: number; a: number; b: number; late?: boolean }> = ({ t, a, b, late }) => {
  const on = late ? 0 : 1 - R(t, T.morde8 - 0.04, T.morde8 + 0.06), sm8 = late ? 0 : cl((t - T.morde8 - 0.05) / 2, 0, 1);
  return (
    <Stage cam={cam(t, late ? [[a, 420, 900, 0.95], [b, 560, 880, 1.2]] : [[a, 540, 880, 0.98], [T.morde8, 540, 900, 1.08], [b, 540, 960, 1.4]], sm)} light={{ x: 0.12, y: 0.15, key: on > 0.5 ? "#FFB65C" : "#8FB0E8", rim: "#9DB8E8", shade: "#070A18", pool: [0.5, 0.52, 0.5], amb: 0.95, k: lerp(0.75, 1, on), fl: on > 0.5 ? fl(t) : 1 }}>
      <PWall off={0.6} c="#4A2A30"><Arch x={540} y={1210} w={980} h={1420} b={34} tile fill="#2A1218"><rect x={0} y={-300} width={1100} height={1600} fill="url(#eslimi)" opacity={0.12} /></Arch>{[-420, 1500].map((x, i) => <Niche key={x} x={x} y={880} k={i} />)}<Gobo x={760} y={-60} s={1.25} o={0.3} c="#A9C2F0" /></PWall>
      <Floor a="#4A3440" b="#2A1A24" /><Carpet x0={-160} x1={1240} o0={-0.45} o1={0.2} /><Pool />
      <Pl off={0.12} lit><g transform={`translate(540 ${FY})`}><Throne /></g></Pl>
      <Pl off={0.02} lit><g transform={`translate(540 ${FY})`}><Throne front /></g>{late && <Shadow x={560} y={FY + 78} rx={230} ry={36} />}<g transform={`translate(${late ? 560 : 540} ${late ? FY + 28 : FY - 330}) rotate(${late ? -16 : -9}) scale(1.12)`}><g transform="translate(0 46)"><Headgear hat="royal" wrap={SHAH.wrap} baton={SHAH.baton} /></g></g>
        {late && [0, 1].map((i) => <g key={i} transform={i ? "translate(1080 0) scale(-1 1)" : undefined}><Vol c="#211a2a" pat="weave" po={0.5} dp={16} d={`M-260,-420 L430,-420 C400,-120 330,140 196,330 C150,400 128,470 140,560 L176,${FY - 60} C60,${FY - 30} -120,${FY - 40} -260,${FY - 20} Z`}>{[-120, -30, 50, 120].map((x, k) => <path key={x} d={`M${x + 210 - k * 14},-420 C${x + 180},-60 ${x + 60},260 ${x + 10},470 C${x - 10},700 ${x + 20},1100 ${x + 6},${FY - 30}`} stroke="#000" strokeWidth={16} fill="none" opacity={0.4} />)}</Vol><Vol d="M-200,520 L160,486 L170,560 L-200,600 Z" c="#8a6a35" pat="brocade" po={0.4} dp={5} /></g>)}
        {[late ? 800 : 880].map((x, i) => <g key={x} transform={`translate(${x} ${FY + 40})`}><Shadow x={0} y={2} rx={110} ry={20} /><Vol d="M-20,-560 L20,-560 L30,-40 L60,0 L-60,0 L-30,-40 Z" c="#B98235" dp={6} /><g transform="translate(0 -566)"><Lamp t={t + i} on={on} smoke={sm8} /></g></g>)}</Pl>
    </Stage>
  );
};
const Dead: React.FC<{ t: number }> = ({ t }) => <Empty t={t} a={T.shah8 - 0.06} b={T.l9} />;

/* ---------- 13. you count the nights back ---------- */
const Count: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l9, fz = R(t, T.khoshk - 0.05, T.khoshk + 0.25), n = 7, k = cl((t - a) / (T.khoshk - a - 0.1)) * n;
  return (
    <Stage cam={cam(t, [[a - 0.05, 540, 610, 1.08], [T.khoshk - 0.1, 540, 600, 1.16], [T.khoshk + 0.35, 540, 690, 2.0], [T.unshab, 540, 690, 2.2]])} light={{ x: 0.5, y: 0.12, key: "#CFDBFF", rim: "#9DB8E8", shade: "#070A18", pool: [0.5, 0.4, 0.5], amb: 0.95, k: 0.8 }}>
      <PWall off={0.7} c="#3A2A34" /><Floor a="#4A3440" b="#2A1A24" /><Pool />
      <Pl off={0.25}>{Array.from({ length: n }, (_, i) => { const an = Math.PI * (0.06 + (0.88 * i) / (n - 1)), o = cl(k - i); return <g key={i} opacity={o}><Moon x={540 + 490 * Math.cos(an)} y={520 - 440 * Math.sin(an)} r={58} lit={lerp(0.07, 0.72, i / (n - 1))} /></g>; })}</Pl>
      <Pl lit><At x={540}><Khan f={{ blink: fz > 0.2 ? 0 : live(t, 4).blink, look: [lerp(kf(t, [[a, 0.7], [T.khoshk - 0.1, -0.6]]), 0, fz), lerp(-0.6, 0, fz)], wide: 1 * fz, brow: lerp(0.4, 1, fz), open: lerp(0.05, 0.2, fz), smile: -0.3 }} hR={[170, -700]} kR="flat" hL={[60 + 14 * Math.sin(t * 9) * (1 - fz), -680]} kL="fist" bob={2 * Math.sin(t * 2) * (1 - fz)} /></At></Pl>
    </Stage>
  );
};
/* the same night again, from behind you */
const Again: React.FC<{ t: number }> = ({ t }) => (
  <Stage cam={cam(t, [[T.unshab - 0.05, 520, 985, 1.0], [T.shah9, 560, 985, 1.14]], sm)} light={NIGHT(t, 0.06)}>
    <Room t={t} night={1} moon={0.62} />
    <Pl off={0.12} lit><g transform="translate(-280 0)"><g transform={`translate(800 ${FY - 40})`}><Lamp t={t} s={0.8} /></g><BedKid t={t} x={500} f={{ ...live(t, 2), look: [0.55, -0.55], wide: 0.4, brow: 0.8 }} /></g></Pl>
    <Pl off={-0.3} lit><At x={760} y={1690} s={0.84} sh={0}><KhanBack t={t} gl={0.5 * Math.sin(Math.PI * R(t, T.bala - 0.3, T.bala + 0.4, (x) => x))} /></At></Pl>
    <rect width={SW} height={SH} fill="#1a2440" opacity={0.22} />
  </Stage>
);
const Late: React.FC<{ t: number }> = ({ t }) => <Empty t={t} a={T.shah9 - 0.1} b={T.l10} late />;

/* ---------- 14. four years in one walk ---------- */
const Garden: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l10, b = T.khodet2, go = R(t, T.toee, b + 0.1, (x) => x * x * (3 - 2 * x)), X = 540 + 6100 * go, age = R(t, T.khodet, T.bad + 0.2, (x) => x), S = 1700, walk = R(t, T.toee, T.toee + 0.3) * (1 - 0), step = (k: number) => -13 * Math.abs(Math.sin(t * 7.5 + k)) * walk, sea = cl((X - 540) / S, 0, 3.6);
  const W4 = [0, 1, 2, 3].map((i) => cl(1 - Math.abs(sea - i)));
  return (
    <Stage cam={cam(t, [[a - 0.05, X - 90, 1090, 1.75], [T.toee - 0.15, X - 80, 1080, 1.85], [T.toee + 0.5, X, 930, 1.02], [b + 0.1, X, 900, 1.08]])} light={{ x: 0.08, y: 0.12, key: "#FFD58C", shade: "#2A2030", k: 1.15, amb: 0.3 }}>
      <rect width={SW} height={SH} fill="url(#skyBlue)" /><rect width={SW} height={SH} fill="url(#skyWarm)" opacity={W4[2]} /><rect width={SW} height={SH} fill="#C7CFD6" opacity={0.75 * W4[3]} />
      <Pl off={2.2}><g transform={`translate(${X * 0.62 + 200} 1500) scale(1.2)`}><City /></g></Pl>
      <Pl off={0.9}><rect x={-3000} y={1180} width={14000} height={460} fill="#A8764A" /><rect x={-3000} y={1180} width={14000} height={460} fill="url(#brick)" /><rect x={-3000} y={1150} width={14000} height={40} fill="#1D7A80" />{Array.from({ length: 34 }, (_, i) => <path key={i} d={archD2(-1500 + i * 330)} fill="#7A4E30" stroke="#1D7A80" strokeWidth={7} />)}</Pl>
      {[0, 1, 2, 3].map((i) => { const x0 = i ? 540 + (i - 0.5) * S : -3000, x1 = 540 + (i + 0.5) * S + 30; return <Poly key={i} p={[[x0, FY - 26, -0.02], [i === 3 ? 11000 : x1, FY - 26, -0.02], [i === 3 ? 11000 : x1, FY - 26, 0.95], [x0, FY - 26, 0.95]]} f={["#93A95C", "#6A8C48", "#C58A45", "#E9EEF0"][i]} />; })}
      <Pl off={0.45}>{Array.from({ length: 13 }, (_, i) => { const x = -700 + i * 640; return Math.abs(x - X) < 1500 ? <React.Fragment key={i}><Tree x={x} s={Math.min(3, Math.max(0, Math.round((x - 540) / S)))} seed={i * 13 + 2} k={0.95} /><Cypress x={x + 320} h={1010} /></React.Fragment> : null; })}</Pl>
      <Pl><rect x={-3000} y={FY - 26} width={14000} height={1400} fill="#8E7B45" />{[0, 1, 2, 3].map((i) => <rect key={i} x={i === 0 ? -3000 : 540 + (i - 0.5) * S} y={FY - 26} width={i === 0 ? 3540 + S / 2 : S + 20} height={1400} fill={["#7E9A4E", "#55793C", "#B5793A", "#DDE4E8"][i]} />)}<path d={`M-3000,${FY + 10} H11000 V${FY + 110} H-3000 Z`} fill="#D9BC8A" /><path d={`M-3000,${FY + 130} H11000 V${FY + 250} H-3000 Z`} fill="#3C8C96" stroke="#D9BC8A" strokeWidth={16} /></Pl>
      <Pl lit><At x={X + 150} y={FY + 60}><Khan f={{ ...live(t, 6), look: [-0.65, 0.55], smile: 0.55, brow: 0.4 }} hL={[lerp(-215, -205, age), lerp(-430, -560, age)]} kL="flat" hR={[130, -505]} bob={step(0)} /></At>
        <At x={X - 150} y={FY + 64} s={lerp(1, 1.3, age)} sh={130}><Kid age={age} f={{ ...live(t, 3), look: [kf(t, [[a + 0.4, 0], [T.toee, 0.7], [T.khodet, 0.3]]), kf(t, [[a + 0.4, 0], [T.toee, -0.6], [T.khodet, -0.2]])], smile: 0.85, brow: 0.5 }} hL={[-72, -250]} kL="grip" hR={[88, -250]} pL={<g transform="translate(-10 14) scale(0.72)"><Toy r={t * 200} /></g>} vest={age > 0.5 ? "#1F6A70" : "#C98A2B"} bob={step(1.2)} /></At></Pl>
      <Pl off={-0.25}>{Array.from({ length: 40 }, (_, i) => { const x = X - 700 + ((rnd(i) * 1500 + t * 90 * (0.5 + rnd(i + 1))) % 1500), y = 250 + ((rnd(i + 7) * 1500 + t * (140 + 160 * rnd(i + 4))) % 1500), s = Math.round(sea); return s === 1 ? null : <ellipse key={i} cx={x} cy={y} rx={s === 3 ? 7 : 10} ry={s === 3 ? 7 : 5.5} transform={`rotate(${t * 120 + i * 50} ${x} ${y})`} fill={["#F7D3DA", "#fff", "#D9822E", "#fff"][s]} opacity={0.85} />; })}</Pl>
    </Stage>
  );
};
const archD2 = (x: number) => `M${x - 110},1640 V1400 C${x - 110},1320 ${x - 50},1290 ${x},1260 C${x + 50},1290 ${x + 110},1320 ${x + 110},1400 V1640 Z`;

/* ---------- 15. you call him king ---------- */
const Crown: React.FC<{ t: number }> = ({ t }) => {
  const a = T.khodet2, bow = R(t, T.sedash - 0.25, T.sedash + 0.3);
  return (
    <Stage cam={cam(t, [[a - 0.05, 540, 1010, 0.9], [T.sedash, 540, 960, 1.02], [T.l11 + 0.1, 540, 860, 1.5]])} light={{ x: 0.9, y: 0.1, k: 1.15, shade: "#1A0810", pool: [0.5, 0.45, 0.6], amb: 0.7 }}>
      <PWall off={0.6} c="#7A3A34"><Arch x={540} y={1210} w={980} h={1420} b={34} tile fill="#7A2A2E"><rect x={0} y={-300} width={1100} height={1600} fill="url(#eslimi)" opacity={0.2} /></Arch>{[-420, 1500].map((x, i) => <Niche key={x} x={x} y={880} k={i} />)}<Gobo x={-60} y={-60} s={1.25} o={0.3} /></PWall>
      <Floor a={STONE.a} b={STONE.b} /><Carpet x0={-160} x1={1240} o0={-0.45} o1={0.2} /><Pool />
      <Pl off={0.12} lit><g transform={`translate(540 ${FY})`}><Throne /></g></Pl>
      <Pl off={0.06} lit><g transform={`translate(540 ${FY - 210}) scale(1.36)`}><Kid pose="sit" hat="royal" vest="#9A2230" robe="#F1E2B8" age={1} f={{ ...live(t, 3), blink: 0, look: [0, 0.1], smile: 0.4, brow: 0.2 }} hL={[-64, -190]} hR={[64, -190]} /></g><g transform={`translate(540 ${FY})`}><Throne front /></g></Pl>
      <Pl lit>{[-10, 1090].map((x, i) => <g key={x} transform={`translate(${x} ${FY - 60})`}><Vol d="M-20,-560 L20,-560 L30,-40 L60,0 L-60,0 L-30,-40 Z" c="#B98235" dp={6} /><g transform="translate(0 -566)"><Lamp t={t + i} /></g></g>)}</Pl>
      <Pl off={-0.14} lit>{[[215, 0], [870, 1]].map(([x, i]) => <g key={x} transform={`translate(${x} ${FY + 250 + 60 * bow}) scale(0.78) rotate(${(i ? -1 : 1) * 5 * bow})`}>{i ? <Guard v={1} seated f={{ look: [-0.5, 0.8], blink: 0.75 * bow, tilt: -10 * bow }} hL={[-30, -640]} hR={[110, -470]} /> : <Khan seated f={{ look: [0.5, lerp(-0.3, 0.8, bow)], smile: 0.4, blink: 0.8 * bow, tilt: 11 * bow }} hR={[20, -660]} kR="flat" hL={[-110, -470]} />}</g>)}</Pl>
      <Shafts t={t} x={1000} o={0.3} />
    </Stage>
  );
};

/* ---------- 16. if your hand had not stopped ---------- */
const If: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l11, draw = lerp(0.1, 1, R(t, T.dast - 0.1, T.emruz - 0.12, (x) => x * x)), h = hilt(draw);
  return (
    <g><Stage cam={cam(t, [[a - 0.05, KX + 60, 1010, 1.8], [T.emruz, KX + 90, 950, 2.35]], sm)} light={NIGHT(t, 0.06)}>
      <Room t={t} night={1} moon={0.62} /><Pl lit><g transform={`translate(330 ${FY - 10})`}><Lamp t={t} s={0.9} /></g><At x={KX}><Khan dagger={draw} f={{ look: [-0.5, 0.4], frown: 0.8, smile: -0.4 }} hL={[-150, -510]} hR={[h[0] + 24, h[1] - 22]} kR="grip" /></At></Pl>
    </Stage><rect width={SW} height={SH} fill="#050206" opacity={R(t, T.emruz - 0.22, T.emruz - 0.06)} /></g>
  );
};

/* ---------- 17. Isfahan that would not exist ---------- */
const Desert: React.FC<{ dusk?: boolean }> = ({ dusk }) => <g><rect width={SW} height={SH} fill={dusk ? "url(#skyDusk)" : "url(#skyWarm)"} /><path d="M0,930 C160,880 260,915 420,872 C560,840 700,905 830,868 C930,845 1010,890 1080,872 V1000 H0 Z" fill={dusk ? "#5a3440" : "#B98C62"} /><path d="M0,960 H1080 V1920 H0 Z" fill={dusk ? "#8A5236" : "#D2A266"} />{[1060, 1230, 1480].map((y, i) => <path key={y} d={`M-50,${y} C200,${y - 60 - i * 20} 420,${y + 50} 620,${y - 10} C800,${y - 70} 950,${y + 30} 1140,${y - 30} V1980 H-50 Z`} fill={dusk ? ["#7A452E", "#693826", "#552c1e"][i] : ["#C99658", "#BC874A", "#A8743C"][i]} />)}</g>;
/* the picture is blown away as sand from left to right */
const Sand: React.FC<{ k: number; t: number; id: string; c: string; children: React.ReactNode }> = ({ k, t, id, c, children }) => {
  const X = lerp(-160, SW + 200, k); let e = "";
  for (let y = -20; y <= SH + 20; y += 40) e += ` L${(X + 70 * Math.sin(y * 0.011 + 1) + 46 * (rnd(y * 0.37) - 0.5) * 2).toFixed(0)},${y}`;
  return k >= 1 ? null : <g><clipPath id={id}><path d={`M${SW + 400},-20${e} L${SW + 400},${SH + 20} Z`} /></clipPath><g clipPath={k > 0 ? `url(#${id})` : undefined}>{children}</g>
    {k > 0 && Array.from({ length: 170 }, (_, i) => { const q = rnd(i + 3), y = rnd(i) * SH, d = 260 * q * (0.4 + rnd(i + 9)); return <circle key={i} cx={X + 70 * Math.sin(y * 0.011 + 1) - d} cy={y - d * 0.35 + 20 * Math.sin(t * 6 + i)} r={2 + 7 * (1 - q)} fill={c} opacity={0.85 * (1 - q)} />; })}</g>;
};
const Square: React.FC<{ c: Cam; t: number; warm?: boolean }> = ({ c, t, warm }) => (
  <Stage cam={c} light={{ x: 0.9, y: 0.12, key: "#FFD58C", shade: "#2A1C24", k: warm ? 1.2 : 1, amb: 0.2 }}>
    <rect width={SW} height={SH} fill={warm ? "url(#skyWarm)" : "url(#skyBlue)"} />{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={140 + i * 290 + t * 9} cy={300 + 130 * (i % 2)} rx={190} ry={30} fill="#fff" opacity={0.55} filter="url(#b14)" />)}
    <Pl off={3.05}><g transform={`translate(500 ${FY}) scale(2.45)`}><Mosque /></g></Pl>
    <Poly p={[[-520, FY, -0.7], [1600, FY, -0.7], [1600, FY, 3.05], [-520, FY, 3.05]]} f="#D8B27A" />
    {[0, 1, 2, 3, 4, 5].map((i) => <Poly key={i} p={[[-520, FY, -0.4 + i * 0.62], [1600, FY, -0.4 + i * 0.62], [1600, FY, -0.1 + i * 0.62], [-520, FY, -0.1 + i * 0.62]]} f="#C79C62" o={0.5} />)}
    {[[-300, 170], [910, 1380]].map(([p, q]) => <Poly key={p} p={[[p, FY, 0.1], [q, FY, 0.1], [q, FY, 2.7], [p, FY, 2.7]]} f="#7E9A4E" />)}<Poly p={[[290, FY, 0.4], [790, FY, 0.4], [790, FY, 2.4], [290, FY, 2.4]]} f="#EBD9A9" /><Poly p={[[330, FY, 0.48], [750, FY, 0.48], [750, FY, 2.32], [330, FY, 2.32]]} f="#2F8FA0" /><Poly p={[[400, FY, 0.48], [560, FY, 0.48], [600, FY, 2.32], [480, FY, 2.32]]} f="#9FD3D3" o={0.5} />
    <Pl off={1.9}><g transform={`translate(-560 ${FY - 480}) scale(1.35)`}><Dome x={0} y={0} r={230} cream /></g></Pl><Arcade X={-520} b={3.05} n={14} />
    <Pl off={1.9}><g transform={`translate(1700 ${FY}) scale(1.55)`}><AliQapu /></g></Pl><Arcade X={1600} b={3.05} n={14} />
    {warm && <rect width={SW} height={SH} fill="#FFC06A" opacity={0.12} />}
  </Stage>
);
const SquareGone: React.FC<{ t: number }> = ({ t }) => { const a = T.emruz - 0.06; return <g><Desert /><Sand k={R(t, T.bud11 - 0.12, T.na2 + 0.02, (x) => x)} t={t} id="sd1" c="#D9A65E"><Square t={t} c={cam(t, [[a, 540, 640, 0.8], [T.na2, 540, 420, 1.25]], outC)} /></Sand></g>; };
const BridgeGone: React.FC<{ t: number }> = ({ t }) => {
  const a = T.na2 - 0.02, c = cam(t, [[a, 300, 960, 0.92], [T.l12, 640, 960, 1.06]], sm);
  return <g><Desert dusk /><Sand k={R(t, T.l11e - 0.28, T.l12 - 0.04, (x) => x)} t={t} id="sd2" c="#E0954A">
    <Stage cam={c} light={{ x: 0.5, y: 0.42, key: "#FFB45C", shade: "#1A1430", k: 1, amb: 0.2 }}><rect width={SW} height={SH} fill="url(#skyDusk)" /><circle cx={330} cy={820} r={520} fill="url(#glow)" /><Stars2 t={t} />
      <Pl off={2.2}><path d="M-3000,1100 C-1600,700 -900,980 0,820 C900,640 1800,980 4000,760 V1400 H-3000 Z" fill="#4A2C44" /></Pl>
      <rect y={1020} width={SW} height={900} fill="url(#water)" />
      <Pl off={0.12}><g transform="translate(540 1050)"><Bridge /></g></Pl>
      <Pl off={0.12}><g transform="translate(540 1060) scale(1 -0.92)" opacity={0.4}><Bridge /></g></Pl>
      {Array.from({ length: 40 }, (_, i) => <rect key={i} x={rnd(i) * 1080 - 90 + 20 * Math.sin(t * 2 + i)} y={1080 + rnd(i + 8) * 760} width={60 + 160 * rnd(i + 2)} height={3.4} rx={2} fill="#FFD08A" opacity={0.18 + 0.25 * rnd(i + 4)} />)}
    </Stage></Sand></g>;
};
const Stars2: React.FC<{ t: number }> = ({ t }) => <g>{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={rnd(i) * SW} cy={rnd(i + 40) * 460} r={1.5 + rnd(i) * 2} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(t + i))} />)}</g>;

/* ---------- 18. the boy's eyes become the king's ---------- */
const Reveal: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l12, m = R(t, T.shah12 - 0.3, T.shah12 + 0.08), out = (v0: number, v1: number) => kf(t, [[T.shah12 - 0.1, v0], [T.abbas + 0.75, v1]], outC), z0 = kf(t, [[a - 0.05, 2.5], [T.shah12 - 0.1, 3.3]], sm), z = t < T.shah12 - 0.1 ? z0 : out(3.3, 1.3) + 0.07 * R(t, T.abbas + 0.75, TOTAL, (x) => x), plate = R(t, T.shah12 + 0.12, T.shah12 + 0.55);
  return (
    <g>
      {m < 1 && <Stage cam={{ x: 540, y: FY - 516, z }} light={NIGHT(t, 0.1)}><PWall off={0.8} blur={3} /><Pl lit><At x={540} sh={0}><Kid f={{ blink: 0, look: [0, 0], wide: 0.2, brow: 0.4, smile: 0.15 }} /></At></Pl></Stage>}
      {m > 0 && <g opacity={m}>
        <Square t={t} warm c={{ x: 540, y: 560, z: lerp(0.86, 1.0, R(t, T.shah12, TOTAL)) }} />
        <Stage2 cam={{ x: 540, y: t < T.shah12 - 0.1 ? FY - 984 : out(FY - 984, FY - 740), z }}>
          <At x={540}><Pers {...SHAH} hat="shah" beard="shah" robe="#B5622A" coat="#7E1E26" sash="#D9A33E" iris="#7a8a5a" f={{ blink: t > T.abbas + 0.75 && t < T.abbas + 0.92 ? 1 : 0, look: [0, 0], brow: 0.35, smile: 0.3 * R(t, T.abbas, T.abbas + 0.5) }} hL={[-130, -505]} hR={[60, -590]} kR="fist" dagger={0} /></At></Stage2>
      </g>}
      {plate > 0 && <g opacity={plate} transform={`translate(540 1475) scale(${lerp(0.8, 1, plate)})`}><rect x={-300} y={-82} width={600} height={180} rx={22} fill="#000" opacity={0.4} filter="url(#b7)" /><Vol d={rr(-292, -88, 584, 172, 20)} c="#FFDC8A" dp={8} sh={0.06} /><rect x={-272} y={-69} width={544} height={134} rx={12} fill="none" stroke="#5d3a10" strokeWidth={4} /><text x={0} y={36} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={104} fill="#2b1605">شاه عباس</text></g>}
    </g>
  );
};
/* a lit stage without its own dark background, for a figure over another stage */
const Stage2: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam: c, children }) => <Stage cam={c} dark="none" bare light={{ x: 0.9, y: 0.12, key: "#FFE2A8", shade: "#5A2418" }}><Pl lit>{children}</Pl></Stage>;

/* ---------- captions: 2–4 words, the spoken word in yellow ---------- */
type Chunk = { s: number; e: number; words: Wd[] };
const bare = (w: string) => w.replace(/[«»!؟?،؛.,:…\u064B-\u0652]/g, "");
const LEAD = new Set(["از", "که", "به", "تا", "یه", "تو", "و", "با", "هیچ‌کس", "هر", "پس", "سر", "ولی", "این", "اون", "نه", "خودت", "در", "داره", "فقط", "اگه", "چون", "امشب", "اونم", "بگه", "چند", "چهار", "بالای", "نفر", "چرا"].map((x) => bare(x)));
const TAIL = new Set(["رو", "میشه", "بود", "شاه", "می‌کنه", "نکرده"].map((x) => bare(x))); // words that belong to the one before them
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let si = 0; si <= 12; si++) {
    const phrases: Wd[][] = [[]];
    for (const w of WS.filter((q) => q.si === si && bare(q.w).length)) { phrases[phrases.length - 1].push(w); if (/[،.…:؟!؛»]$/.test(w.w)) phrases.push([]); }
    for (const p of phrases.filter((x) => x.length)) {
      const m = p.length, best = [0], from = [0];
      const cost = (i: number, j: number) => { const n = p.slice(i, j).reduce((q, x) => q + bare(x.w).length + 1, -1); return 10 + (n < 8 ? (8 - n) * 22 : 0) + (n > 17 ? (n - 17) * 45 : 0) + (j < m && LEAD.has(bare(p[j - 1].w)) ? 260 : 0) + (i > 0 && TAIL.has(bare(p[i].w)) ? 320 : 0); };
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
  if (!c || t > T.shah12 - 0.05) return null; // his name is on the gold plate
  const k = R(t, c.s - 0.05, c.s + 0.08), n = c.words.reduce((q, x) => q + bare(x.w).length + 1, -1), size = n > 17 ? Math.round((84 * 17) / n) : 84;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 30, right: 30, top: 1398, textAlign: "center", fontFamily: "Vazirmatn", fontWeight: 900, fontSize: size, lineHeight: 1.4, whiteSpace: "nowrap", transform: `scale(${lerp(0.94, 1, k)})`, opacity: k }}>
      {c.words.map((w, j) => { const on = t >= w.s - 0.03 && (j === c.words.length - 1 || t < c.words[j + 1].s - 0.03); return <React.Fragment key={j}>{j > 0 && " "}<span style={{ color: on ? "#FFD23F" : "#fff", textShadow: "0 0 22px rgba(0,0,0,.75), 0 5px 0 #140903, 4px 0 0 #140903, -4px 0 0 #140903, 0 -4px 0 #140903, 3px 3px 0 #140903, -3px 3px 0 #140903, 3px -3px 0 #140903, -3px -3px 0 #140903" }}>{w.w.replace(/[«»!؛:]/g, "").replace(/[،.…]+$/, "")}</span></React.Fragment>; })}
    </div>
  );
};

/* ---------- the cut list ---------- */
const CUTS: [number, React.FC<{ t: number }>, string][] = [
  [0, Hook, "Hook"], [T.dastur - 0.1, Decree, "Decree"], [T.l1 - 0.12, Play, "Play"], [T.shah1 - 0.04, Heirs, "Heirs"], [T.l3 - 0.2, Nightfall, "Nightfall"], [T.dar - 0.12, Awake, "Awake"], [T.l4 - 0.02, Dagger, "Dagger"], [T.qadr - 0.4, Qadr, "Qadr"], [T.l5 - 0.05, Men, "Men"],
  [T.vali6 - 0.05, Nights, "Nights"], [T.dige - 0.05, Cornered, "Cornered"], [T.ke - 0.05, Rider, "Rider"], [T.motma - 0.05, Courier, "Courier"], [T.shah8 - 0.06, Dead, "Dead"], [T.l9 - 0.05, Count, "Count"], [T.unshab - 0.05, Again, "Again"], [T.shah9 - 0.1, Late, "Late"],
  [T.l10 - 0.05, Garden, "Garden"], [T.khodet2 - 0.05, Crown, "Crown"], [T.l11 - 0.05, If, "If"], [T.emruz - 0.06, SquareGone, "SquareGone"], [T.na2 - 0.02, BridgeGone, "BridgeGone"], [T.l12 - 0.05, Reveal, "Reveal"],
];
export const CUT_TIMES = CUTS.map((c) => [c[2], +c[0].toFixed(2)]);
export const TT = T;
const slide = (t: number, c: number, d: number, dir = 1) => { const u = (t - (c - d / 2)) / d; return u <= 0 || u >= 1 ? null : dir > 0 ? lerp(1240, -1650, u) : lerp(-1650, 1240, u); };
export const V85Frame: React.FC<{ t: number }> = ({ t }) => {
  let i = CUTS.length - 1;
  while (i > 0 && t < CUTS[i][0]) i--;
  const S = CUTS[i][1];
  const w1 = slide(t, T.shah1 - 0.04, 0.62), w2 = slide(t, T.l10 - 0.05, 0.6, -1), p1 = slide(t, T.shah9 - 0.1, 0.62), p2 = slide(t, T.l5 - 0.05, 0.66);
  // soft joins: night into the moon runs, the garden into the throne room
  const X = (at: number, d: number, F: React.FC<{ t: number }>) => (t >= at && t < at + d ? <g opacity={1 - R(t, at, at + d)}><F t={t} /></g> : null);
  return (
    <div style={{ position: "absolute", inset: 0, width: SW, height: SH, overflow: "hidden", background: "#0E0704" }}>
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ position: "absolute", left: 0, top: 0, filter: "contrast(1.07) saturate(1.1) brightness(1.08)" }}>
        <Defs /><Defs85 />
        <S t={t} />
        {X(T.khodet2 - 0.05, 0.25, Garden)}{X(T.l3 - 0.2, 0.2, Heirs)}{X(T.qadr - 0.4, 0.35, Dagger)}
        {w1 != null && <Cloak x={w1} />}{w2 != null && <Cloak x={w2} c={KHAN.coat} />}{p1 != null && <Column x={p1} t={t} />}{p2 != null && <Column x={p2} t={t} />}
        <rect width={SW} height={SH} fill="url(#vig)" opacity={0.55} /><rect y={1290} width={SW} height={360} fill="url(#capSh)" opacity={t > T.shah12 ? 0 : 0.6} />
      </svg>
      <Captions t={t} />
    </div>
  );
};
void ell;
