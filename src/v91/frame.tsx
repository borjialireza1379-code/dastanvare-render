import React from "react";
import WORDS from "./words.json";
import { C, Defs, FY, Floor, Gobo, Pl, Poly, Pool, R, SH, SW, Shadow, Shafts, Stage, Vol, cl, io, kf, lerp, limb, outC, rnd, rr, sm, type Cam, type Light } from "./art";
import { EMIR, Emir, Guard, Hand, Headsman, Pers, RULER, Ruler, SKIN, SKIN2, YOU, You, YouBack, live, type F } from "./cast";
import { Arch, Carpet, Cloak, Column, Defs85, Lamp, LWindow, Moon, Niche, PDoors, PWall, STONE, Sky, Throne } from "./sets";
import { Bread, Chest, Coin, Coins, Gate, Grains, Line, Phone, Reed, Sack, Salt, SaltBowl, Sheet, Spread, Star, Sword, Tongue, Town, Verse, penAt } from "./props";

// v91 «نمکِ خزانه»: the whole film as a pure function of time. Every cut and move hangs on a spoken word.
// The salt crystal is the thread: licked in the dark, shown to the ruler, and at the end its grains become today's Persian.
export type Wd = { si: number; wi: number; w: string; s: number; e: number };
export const WS = WORDS as Wd[];
const nm = (s: string) => s.replace(/[^ء-ی]/g, "");
const W = (si: number, w: string, nth = 1) => { const q = WS.filter((x) => x.si === si && nm(x.w) === nm(w))[nth - 1]; if (!q) throw new Error(`v91: word «${w}» #${nth} not in line ${si}`); return q.s; };
const L = (si: number) => { const q = WS.filter((x) => x.si === si); return { s: q[0].s, e: q[q.length - 1].e }; };

const T = {
  khali: W(0, "خالی"), dari: W(0, "داری"), ke: W(0, "که"), namak: W(0, "نمک"),
  l1: L(1).s, bargh: W(1, "برق"), fekr: W(1, "فکر"), javaher: W(1, "جواهره"), va1: W(1, "و"), zadi: W(1, "زدی"), chie: W(1, "چیه"),
  l2: L(2).s, baze: W(2, "بازه"), vali2: W(2, "ولی"), jolo: W(2, "جلو"), nemire: W(2, "نمیره"),
  l3: L(3).s, dozdi: W(3, "دزدی"), nashnas: W(3, "نمک‌نشناس"), na: W(3, "نه"), namak3: W(3, "نمک"), bokhori: W(3, "بخوری"), mehmuneshi: W(3, "مهمونشی"), va3: W(3, "و"), saheb: W(3, "صاحب‌خونه"), nemidozde: W(3, "نمی‌دزده"),
  l4: L(4).s, zamin: W(4, "زمین"), va4: W(4, "و"), khali4: W(4, "خالی"),
  l5: L(5).s, tarse: W(5, "می‌ترسه"), va5: W(5, "و"), kesi: W(5, "کسی"),
  l6: L(6).s, tahvil: W(6, "تحویل"), man: W(6, "من"), l6e: L(6).e,
  l7: L(7).s, pas: W(7, "پس"), nabordi: W(7, "نبردی"), l7e: L(7).e,
  l8: L(8).s, namaket: W(8, "نمکت"), khordam: W(8, "خوردم"), l8e: L(8).e,
  l9: L(9).s, shamshir: W(9, "شمشیر"), miad: W(9, "میاد"), vali9: W(9, "ولی"), daste: W(9, "دسته‌ش"), toee: W(9, "توئه"), hakem9: W(9, "حاکم"), az9: W(9, "از"), sarbaz: W(9, "سرباز"), l9e: L(9).e,
  l10: L(10).s, amiri: W(10, "امیری"), shaera: W(10, "شاعرا"), arabi: W(10, "عربی"), tarif: W(10, "تعریف"),
  l11: L(11).s, chera: W(11, "چرا"), nemifahmam: W(11, "نمی‌فهمم"), sher11: W(11, "شعر"), l11e: L(11).e,
  l12: L(12).s, monshi: W(12, "منشیت"), barat: W(12, "برات"), farsi12: W(12, "فارسی"),
  l13: L(13).s, khord: W(13, "خورد"), komak: W(13, "کمک"), hamin: W(13, "همین"), farsi: W(13, "فارسی‌ای"), harf: W(13, "حرف"), dobare: W(13, "دوباره"), sher13: W(13, "شعر"), darbar: W(13, "دربار"),
  l14: L(14).s, dozd: W(14, "دزد"), yaghub: W(14, "یعقوب"), leys: W(14, "لیث"), l14e: L(14).e,
  l15: L(15).s, pejamo: W(15, "پیجمو"), donbal: W(15, "دنبال"), l15e: L(15).e,
};
export const TOTAL = Math.round((T.l15e + 1.6) * 30) / 30;

/* ---------- helpers ---------- */
const At: React.FC<{ x: number; y?: number; s?: number; flip?: boolean; sh?: number; children: React.ReactNode }> = ({ x, y = FY, s = 1, flip, sh = 300, children }) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>{sh > 0 && <Shadow x={0} y={4} rx={sh * 1.35} ry={54} />}{children}</g>;
const talk = (t: number, a: number, b: number) => (t < a || t > b ? 0 : 0.1 + 0.3 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)));
const cam = (t: number, k: [number, number, number, number][], e = io): Cam => ({ x: kf(t, k.map((q) => [q[0], q[1]]), e), y: kf(t, k.map((q) => [q[0], q[2]]), e), z: kf(t, k.map((q) => [q[0], q[3]]), e) });
const fl = (t: number) => 0.93 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 17);
const pulse = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)));
const NIGHT = (t: number, x = 0.1): Light => ({ x, y: 0.6, key: "#FFB65C", rim: "#9DBBF2", shade: "#0B0B1D", pool: [0.5, 0.5, 0.62], amb: 0.78, k: 1.12, fl: fl(t) });
const DAY: Light = { x: 0.9, y: 0.16, k: 1.1, shade: "#1E0C10", pool: [0.5, 0.48, 0.62], amb: 0.7 };
const HALL: Light = { x: 0.1, y: 0.12, k: 1.08, shade: "#1A0B10", pool: [0.5, 0.45, 0.62], amb: 0.72 };

/* ---------- the treasury: brick walls, niches with vessels, chests, one gate with the town outside ---------- */
const Vault: React.FC<{ t: number; night: number; gate: number; children?: React.ReactNode }> = ({ t, night, gate, children }) => (
  <><PWall off={0.6} c="#6B452C"><rect x={-1800} y={-230} width={4700} height={FY - 230} fill="url(#brick)" opacity={0.55} />
    <Gate x={gate} t={t} night={night} />{[-1560, -1120, -680, 680, 1120].map((d, i) => <Niche key={d} x={gate + d} y={930} w={270} h={500} k={i} />)}</PWall>
    <Floor a={STONE.a} b={STONE.b} />
    <Poly p={[[gate - 280, FY, 0.6], [gate + 280, FY, 0.6], [gate + 120, FY, -0.5], [gate - 620, FY, -0.5]]} f={night > 0.5 ? "#A9C2F0" : "#FFE2A0"} o={night > 0.5 ? 0.26 : 0.42} /><Pool />{children}</>
);
const Loaded: React.FC<{ f: F; bob?: number; sag?: number }> = ({ f, bob = 0, sag = 0 }) => (
  <g>{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 122} ${-780 + bob}) rotate(${s * (-72 + sag)})`}><Sack tear={s > 0} /></g>)}
    <You f={f} bob={bob} hL={[-116, -748]} hR={[116, -748]} kL="fist" kR="fist" /></g>
);

/* 1. hook: the ruler's treasury on your back, coins dropping behind you */
const Escape: React.FC<{ t: number }> = ({ t }) => {
  const X = (q: number) => lerp(400, 690, R(q, T.dari - 0.25, T.ke + 0.4, (x) => x * x)), walk = R(t, T.dari - 0.2, T.dari), bob = -14 * Math.abs(Math.sin(t * 8.5)) * walk;
  return (
    <Stage cam={cam(t, [[0, 470, 800, 1.36], [T.khali + 0.2, 470, 900, 1.12], [T.dari + 0.1, 540, 960, 0.98], [T.ke, 720, 950, 1.06]], sm)} light={NIGHT(t, 0.08)}>
      <Vault t={t} night={1} gate={1120} />
      <Pl off={0.22} lit><At x={-40} sh={200}><Chest open /></At><At x={-420} sh={200}><Chest open gold={0.2} /></At><g transform={`translate(205 ${FY - 4})`}><Lamp t={t} s={0.95} /></g></Pl>
      <Pl><g transform={`translate(${X(t) - 210} ${FY + 6})`}><Coins n={22} w={190} h={16} seed={5} /></g></Pl><Pl lit><At x={X(t)}><Loaded bob={bob} f={{ ...live(t, 2), blink: 0, look: [kf(t, [[T.khali + 0.3, 0], [T.dari, 0.85]]), kf(t, [[0, 0.05], [T.dari, 0]])], wide: 0.5, brow: 0.8, smile: 0.35 }} /></At></Pl><Pl>
        {Array.from({ length: 9 }, (_, i) => { const a = 0.15 + i * 0.24, q = t - a; if (q < 0) return null; const x0 = X(a) + 250, y = FY - 660 + 1500 * q * q, land = Math.sqrt(660 / 1500); return <Coin key={i} x={x0 + (q < land ? 40 * q : 40 * land) + 12 * i % 30} y={q < land ? y : FY + 14 + (i % 3) * 12} k={q < land ? Math.abs(Math.cos(q * 16)) * 0.8 + 0.1 : 0.42} a={q * 60} />; })}</Pl>
      <g filter="url(#b3)">{[[90, 8], [1010, 21]].map(([x, s]) => <g key={x} transform={`translate(${x - 60 * t} ${1905 + 26 * t})`}><Coins n={64} w={360} h={330} seed={s} r={42} /></g>)}</g>
    </Stage>
  );
};
/* 2 and 20. the tongue meets the salt in the dark */
const Lick: React.FC<{ t: number; a: number; b: number; hit: number; warm?: boolean }> = ({ t, a, b, hit, warm }) => {
  const near = R(t, hit - 0.75, hit - 0.12), out = R(t, hit - 0.6, hit - 0.12) * (1 - R(t, hit + 0.26, hit + 0.46)), w = R(t, hit, hit + 0.14), y = lerp(-748, -806, near);
  return (
    <Stage cam={cam(t, [[a, 555, FY - 890, 2.35], [hit, 540, FY - 882, 2.9], [b, 540, FY - 895, 3.25]], sm)} light={{ x: 0.14, y: 0.74, key: warm ? "#FFC46A" : "#FFC98A", rim: "#9DBBF2", shade: "#06061a", pool: [0.5, 0.5, 0.42], amb: 0.95, k: 1.1, fl: fl(t) }}>
      <PWall off={1.2} blur={7} dado={0} c="#4A2E20" /><Pool />
      <Pl lit><At x={540} sh={0}><You f={{ blink: 0.3 * (1 - w), look: [0, lerp(0.85, 0.1, w)], wide: w, brow: lerp(0.2, 1, w), open: Math.max(0.42 * out, 0.1 * w), smile: -0.15 * w, tilt: 3 * (1 - w) }} hL={[-86, y + 40]} kL="fist" hR={[72, y + 34]} kR="grip" />
        <g transform={`translate(-2 ${y})`}><Salt s={0.92} r={-8 + 6 * near} gem={0.75 * (1 - w)} spark={pulse(t, hit - 0.04, hit + 0.5)} t={t} /></g>
        <g transform={`translate(0 -966) rotate(${3 * (1 - w)} 0 60)`}><Tongue k={out} /></g></At></Pl>
      {Array.from({ length: 14 }, (_, i) => { const q = t - hit - rnd(i) * 0.12; return q < 0 ? null : <rect key={i} x={560 + (rnd(i + 2) - 0.5) * 760 * Math.min(1, q * 2)} y={1010 + (rnd(i + 5) - 0.75) * 340 * Math.min(1, q * 2) + 700 * q * q} width={12} height={11} fill="#fff" opacity={cl(1 - q)} transform={`rotate(${i * 30} 540 1000)`} />; })}
    </Stage>
  );
};
const Lick1: React.FC<{ t: number }> = ({ t }) => <Lick t={t} a={T.ke - 0.04} b={T.l1} hit={T.namak - 0.02} />;
const Lick2: React.FC<{ t: number }> = ({ t }) => <Lick t={t} a={T.l13 - 0.05} b={T.komak + 0.2} hit={T.khord} warm />;

/* 3. a moment earlier: something glints on the floor */
const Glint: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l1, X = lerp(120, 470, R(t, a - 0.1, T.bargh + 0.1, outC)), go = 1 - R(t, T.bargh - 0.1, T.bargh + 0.1);
  return (
    <Stage cam={cam(t, [[a - 0.05, 600, FY - 239, 1.45], [T.bargh, 620, FY - 221, 1.6], [T.fekr, 625, FY - 213, 1.68]], sm)} light={{ ...NIGHT(t, 0.86), key: "#BFD2FF", rim: "#FFB65C", k: 0.95 }}>
      <Vault t={t} night={1} gate={1240} />
      <Pl off={0.42} lit><At x={X}><Loaded bob={-14 * Math.abs(Math.sin(t * 8.5)) * go} f={{ ...live(t, 1), blink: 0, look: [lerp(0.8, 0.45, 1 - go), lerp(0, 0.95, 1 - go)], wide: 0.7 * (1 - go), brow: 0.8 }} /></At></Pl>
      <Pl><g transform={`translate(700 ${FY + 6})`}><Shadow x={0} y={10} rx={120} ry={22} /><Grains n={26} w={120} h={14} /><g transform="translate(0 -46)"><Salt gem={0.9} spark={0.35 + 0.65 * pulse(t, T.bargh - 0.1, T.bargh + 0.7)} t={t} /></g></g></Pl>
    </Stage>
  );
};
/* 4. you take it for a jewel, then you taste it */
const Gem2: React.FC<{ t: number }> = ({ t }) => {
  const a = T.fekr - 0.04, up = R(t, a, a + 0.3), to = R(t, T.va1, T.zadi - 0.02), out = R(t, T.va1 + 0.12, T.zadi) * (1 - R(t, T.zadi + 0.2, T.zadi + 0.42)), th = R(t, T.zadi + 0.25, T.chie);
  const hx = lerp(lerp(230, 168, up), 76, to), hy = lerp(lerp(-640, -884, up), -768, to);
  const gem = <g transform={`translate(${lerp(66, -70, to)} ${lerp(-30, -40, to)})`}><Salt s={0.92} r={t * 20} gem={1 - 0.7 * to} spark={(0.4 + 0.6 * pulse(t, T.javaher - 0.1, T.javaher + 0.6)) * (1 - to)} t={t} /></g>;
  return (
    <Stage cam={cam(t, [[a, 600, FY - 880, 1.75], [T.javaher + 0.25, 600, FY - 905, 2.05], [T.zadi, 548, FY - 885, 2.75], [T.l2, 545, FY - 900, 2.95]], sm)} light={{ ...NIGHT(t, 0.88), amb: 0.9 }}>
      <Vault t={t} night={1} gate={1240} />
      <Pl lit><At x={540} sh={0}>{[-1].map((s) => <g key={s} transform={`translate(${s * 122} -780) rotate(${-s * 72})`}><Sack /></g>)}<You f={{ blink: 0.12 * to, look: [lerp(lerp(0.9, 0.95, up), kf(t, [[T.zadi, 0], [T.chie, -0.7], [T.chie + 0.3, 0]]), to), lerp(lerp(0.5, -0.25, up), kf(t, [[T.zadi, 0.8], [T.chie, -0.6]]), to)], wide: lerp(0.7, 0.35, to), brow: 0.9, smile: lerp(0.9, -0.1, th), open: Math.max(0.4 * out, 0.16 * up * (1 - to)), tilt: lerp(-5, 3, to) - 6 * th }} hL={[-116, -748]} kL="fist" hR={[hx, hy]} kR="grip" pR={to > 0.35 ? null : gem} />{to > 0.35 && <g transform={`translate(${hx} ${hy})`}>{gem}</g>}
        <g transform={`translate(0 -966) rotate(${lerp(-5, 3, to) - 6 * th} 0 60)`}><Tongue k={out} /></g></At></Pl>
    </Stage>
  );
};
/* 5. the gate swings open: the way out is free */
const Open: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l2 - 0.05, k = 1 - R(t, a + 0.1, T.baze + 0.1, io);
  return (
    <g>
      <Stage cam={cam(t, [[a, 520, 960, 0.98], [T.vali2, 590, 980, 1.12]], sm)} light={{ x: 0.7, y: 0.4, key: "#C6D6FF", rim: "#C6D6FF", shade: "#0B0B1D", pool: [0.5, 0.5, 0.6], amb: 0.8, k: 0.95 }}>
        <Vault t={t} night={1} gate={840} /><Pl off={0.25} lit><At x={-40} sh={200}><Chest open /></At></Pl>
        <Pl off={0.1} lit><At x={270}><YouBack t={t} load bob={-9 * Math.abs(Math.sin(t * 7)) * R(t, a, a + 0.2) * (1 - R(t, T.baze, T.baze + 0.2))} />{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 150} -770) rotate(${-s * 16})`}><Sack tear={s > 0} /><g transform={`translate(0 34) rotate(${s * 180})`}><Hand k="fist" s={s} c={SKIN} /></g></g>)}</At></Pl>
      </Stage>
      <PDoors k={k} />{k > 0.01 && <rect x={534 - 20 * (1 - k)} width={12 + 40 * (1 - k)} height={SH} fill="#C6D6FF" opacity={0.6 * k} filter="url(#b7)" />}
    </g>
  );
};
/* 6. and your foot will not go over the threshold */
const Feet: React.FC<{ t: number }> = ({ t }) => {
  const a = T.vali2, tr = pulse(t, a + 0.1, T.jolo + 0.12) + 0.75 * pulse(t, T.jolo + 0.14, T.nemire + 0.45), shake = Math.sin(t * 46) * 5 * tr;
  const boot = (s: number, dx: number, dy: number) => <g transform={`translate(${540 + s * 128 + dx} ${FY + dy})`}><Shadow x={20} y={6 - dy} rx={170} ry={30} /><Vol d="M-66,-250 L62,-250 C64,-150 70,-112 128,-84 C186,-60 208,-36 206,-6 C206,8 196,12 180,12 L-60,12 C-78,12 -80,-20 -72,-80 Z" c="#6A3820" pat="weave" po={0.4} dp={13}><path d="M-70,-176 L64,-190 M-72,-140 L70,-150" stroke="#C99A45" strokeWidth={9} /></Vol><path d="M-72,6 H204" stroke="#1c0d06" strokeWidth={12} /></g>;
  return (
    <Stage cam={cam(t, [[a - 0.04, 600, FY - 140, 1.45], [T.l3, 620, FY - 118, 1.7]], sm)} light={{ x: 0.95, y: 0.3, key: "#C6D6FF", rim: "#FFB65C", shade: "#0B0B1D", pool: [0.55, 0.52, 0.55], amb: 0.8, k: 1 }}>
      <PWall off={0.9} c="#6B452C" dado={0}><rect x={-1800} y={-230} width={4700} height={FY - 230} fill="url(#brick)" opacity={0.55} /></PWall><Floor a={STONE.a} b={STONE.b} /><Poly p={[[760, FY, 0.9], [2300, FY, 0.9], [1900, FY, -0.6], [420, FY, -0.6]]} f="#A9C2F0" o={0.3} /><Pool />
      <Pl off={0.05} lit><Vol d={`M800,${FY - 46} H2400 V${FY + 6} H800 Z`} c="#8a6a48" pat="brick" po={0.6} dp={9} /></Pl>
      <Pl lit>{boot(-1, 0, -14)}<g transform={`rotate(${-7 * tr} 600 ${FY})`}>{boot(1, 92 * tr + shake, -34 * tr)}</g>
        <Vol d={`M300,${FY - 1500} L800,${FY - 1500} L770,${FY - 760} C800,${FY - 520} 830,${FY - 330} ${846 + 30 * tr},${FY - 190} C720,${FY - 150} 380,${FY - 150} 246,${FY - 190} C262,${FY - 330} 300,${FY - 520} 330,${FY - 760} Z`} c={YOU.robe} pat="eslimi" po={0.16} dp={20}>{[380, 470, 570, 660, 740].map((x) => <path key={x} d={`M${x},${FY - 1500} L${x},${FY - 760} L${x * 1.25 - 135},${FY - 160}`} stroke="#000" fill="none" strokeWidth={13} opacity={0.26} />)}<path d={`M240,${FY - 206} C380,${FY - 166} 720,${FY - 166} ${850 + 30 * tr},${FY - 206}`} stroke={YOU.trim} strokeWidth={22} fill="none" /></Vol></Pl>
      <Pl off={-0.06}><g transform={`translate(560 ${FY + 60})`}><Grains n={60} w={330} h={34} seed={3} /></g><g transform={`translate(330 ${FY + 50}) scale(0.7)`}><Salt t={t} spark={0.4 * pulse(t, a, T.nemire + 0.3)} /></g></Pl>
    </Stage>
  );
};
/* 7. a thief, yes; ungrateful, no */
const Torn: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l3, no = R(t, T.na - 0.06, T.na + 0.1), sh = Math.sin((t - T.na) * 17) * (1 - R(t, T.na + 0.15, T.na + 0.6)) * no;
  return (
    <Stage cam={cam(t, [[a - 0.04, 640, FY - 850, 1.35], [T.nashnas - 0.1, 590, FY - 880, 1.6], [T.na, 540, FY - 905, 2.15], [T.namak3, 540, FY - 905, 2.3]], sm)} light={{ x: 0.94, y: 0.36, key: "#C6D6FF", rim: "#FFB65C", shade: "#0B0B1D", pool: [0.5, 0.5, 0.55], amb: 0.85, k: 1 }}>
      <Vault t={t} night={1} gate={1500} />
      <Pl off={0.3} lit><g transform={`translate(80 ${FY - 4})`}><Lamp t={t} /></g></Pl>
      <Pl lit><At x={540}><Loaded sag={6 * no} f={{ ...live(t, 4), blink: t > T.nashnas + 0.1 && t < T.nashnas + 0.55 ? 1 : 0, look: [kf(t, [[a + 0.1, 0.9], [T.nashnas - 0.2, 0.9], [T.nashnas, 0], [T.na, 0]]) + 0.3 * sh, kf(t, [[a, 0.2], [T.nashnas, 0.5], [T.na, 0]])], tilt: 7 * sh, frown: lerp(0.2, 0.75, no), brow: 0.4 * (1 - no), smile: lerp(0.3, -0.4, no) }} /></At></Pl>
    </Stage>
  );
};
/* 8. what salt means: his spread, his bread and salt; a guest does not steal from the host */
const Feast: React.FC<{ t: number }> = ({ t }) => {
  const a = T.namak3, eat = kf(t, [[a, 0], [a + 0.32, 0.4], [T.bokhori - 0.05, 0.5], [T.bokhori + 0.28, 1], [T.va3 - 0.2, 1], [T.va3, 0]]), steal = R(t, T.va3 + 0.05, T.saheb), shame = R(t, T.nemidozde - 0.05, T.nemidozde + 0.35);
  const hx = eat < 0.5 ? lerp(120, 300, eat * 2) : lerp(300, 40, (eat - 0.5) * 2), hy = eat < 0.5 ? lerp(-500, -470, eat * 2) : lerp(-470, -850, (eat - 0.5) * 2);
  return (
    <Stage cam={cam(t, [[a - 0.05, 560, FY - 210, 1.75], [T.bokhori - 0.1, 470, FY - 330, 1.35], [T.mehmuneshi, 560, FY - 380, 1.02], [T.va3, 520, FY - 380, 1.04], [T.saheb - 0.1, 250, FY - 270, 1.35], [T.nemidozde + 0.1, 380, FY - 430, 1.2], [T.l4, 400, FY - 440, 1.28]])} light={{ x: 0.5, y: 0.74, key: "#FFC46A", shade: "#1E0A08", pool: [0.5, 0.55, 0.62], amb: 0.65, k: 1.25, fl: fl(t) }}>
      <PWall off={0.8} c="#8A4A30"><Arch x={540} y={1210} w={820} h={1300} b={34} tile fill="#6A2A24"><rect x={0} y={-300} width={1100} height={1600} fill="url(#eslimi)" opacity={0.2} /></Arch>{[-260, 1340].map((x, i) => <Niche key={x} x={x} y={880} k={i} />)}</PWall>
      <Floor a={STONE.a} b={STONE.b} /><Carpet x0={-420} x1={1500} o0={-0.5} o1={0.6} /><Pool />
      <Pl off={0.2} lit>{[-60, 1130].map((x, i) => <g key={x} transform={`translate(${x} ${FY - 10})`}><Vol d="M-20,-460 L20,-460 L30,-40 L60,0 L-60,0 L-30,-40 Z" c="#B98235" dp={6} /><g transform="translate(0 -466)"><Lamp t={t + i} /></g></g>)}</Pl>
      <Pl off={0.12} lit><At x={210} y={FY + 330} s={0.9} sh={0}><You seated f={{ ...live(t, 2), look: [kf(t, [[a, 0.8], [T.bokhori + 0.1, 0.8], [T.va3, 0.4], [T.saheb, -0.7], [T.nemidozde, 0.2]]), lerp(kf(t, [[a, 0.8], [T.bokhori, 0.2]]), 0.9, shame)], smile: lerp(0.6, -0.6, steal), brow: lerp(0.3, 1, shame), open: eat > 0.85 && t < T.bokhori + 0.45 ? 0.3 : 0, tilt: 9 * shame }} hL={[-120, -470]} hR={[hx, hy]} kR="grip" /></At>
        <At x={900} y={FY + 330} s={0.9} sh={0}><Ruler seated f={{ ...live(t, 5), look: [-0.8, lerp(0.1, 0.7, steal)], smile: lerp(0.75, -0.5, steal), brow: lerp(0.4, 0.9, steal), frown: 0.4 * shame }} hL={[lerp(-150, -300, R(t, T.mehmuneshi - 0.15, T.mehmuneshi + 0.2)), lerp(-480, -600, R(t, T.mehmuneshi - 0.15, T.mehmuneshi + 0.2))]} kL="flat" hR={[120, -470]} /></At></Pl>
      <Spread x0={120} x1={1000} o0={-0.32} o1={0.1} />
      <Pl off={-0.1} lit><Bread x={330} y={FY - 30} /><Bread x={350} y={FY - 62} s={0.94} /><Bread x={800} y={FY - 30} /><g transform={`translate(570 ${FY - 8}) scale(1.02)`}><SaltBowl t={t} /></g></Pl>
      {steal > 0 && <Pl off={-0.14} lit><g transform={`translate(20 ${FY + 60 - 420 + lerp(-900, 0, R(t, T.va3 + 0.05, T.va3 + 0.36, (x) => x * x))})`}><Sack open /></g><g transform={`translate(270 ${FY + 90 - 340 + lerp(-900, 0, R(t, T.va3 + 0.2, T.va3 + 0.5, (x) => x * x))}) scale(0.86)`}><Sack tear /></g></Pl>}
    </Stage>
  );
};
/* 9. everything goes back on the floor */
const Drop: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l4, f1 = R(t, a + 0.02, a + 0.3, (x) => x * x), f2 = R(t, a + 0.22, T.zamin, (x) => x * x), sq = (f: number, at: number) => 1 - 0.08 * pulse(t, at, at + 0.22) * (f >= 1 ? 1 : 0);
  return (
    <Stage cam={cam(t, [[a - 0.05, 560, FY - 420, 1.15], [T.zamin + 0.1, 560, FY - 330, 1.35], [T.va4, 560, FY - 330, 1.4]], sm)} light={NIGHT(t, 0.1)}>
      <Vault t={t} night={1} gate={1100} />
      <Pl off={0.15} lit><At x={560}><You f={{ ...live(t, 3), look: [0, 0.95], brow: 0.5, smile: -0.1 }} hL={[-200, lerp(-560, -440, f1)]} hR={[200, lerp(-560, -440, f2)]} kL="flat" kR="flat" /></At></Pl>
      <Pl lit>{[[250, f1, a + 0.3], [850, f2, T.zamin]].map(([x, f, at], i) => <g key={x} transform={`translate(${x} ${FY + 30}) scale(${2 - sq(f, at)} ${sq(f, at)}) translate(0 ${-372 - 520 * (1 - f)})`}><Sack open={!!i} tear={!i} /></g>)}
        {Array.from({ length: 16 }, (_, i) => { const at = i % 2 ? T.zamin : a + 0.3, q = t - at; if (q < 0) return null; const s = rnd(i) - 0.5, y = -520 * q * (0.6 + rnd(i + 3)) + 1500 * q * q; return <Coin key={i} x={(i % 2 ? 850 : 250) + s * 700 * Math.min(q, 0.5)} y={FY + 40 + Math.min(20 * rnd(i + 7), y)} k={y < 0 ? Math.abs(Math.cos(q * 18)) * 0.8 + 0.1 : 0.42} />; })}</Pl>
    </Stage>
  );
};
/* 10. and you leave with empty hands */
const Leave: React.FC<{ t: number }> = ({ t }) => {
  const a = T.va4 - 0.05, q = R(t, a, T.l5 + 0.1, (x) => x);
  return (
    <Stage cam={cam(t, [[a, 540, 1010, 1.12], [T.l5, 540, 1060, 0.92]], sm)} light={{ x: 0.54, y: 0.4, key: "#C6D6FF", rim: "#C6D6FF", shade: "#0B0B1D", pool: [0.5, 0.5, 0.58], amb: 0.8, k: 1 }}>
      <Vault t={t} night={1} gate={540} />
      <Pl off={lerp(0.05, 0.5, q)} lit><At x={540}><YouBack t={t} bob={-13 * Math.abs(Math.sin(t * 8))} /></At></Pl>
      <Pl off={-0.12} lit>{[[110, 0], [960, 1]].map(([x, i]) => <g key={x} transform={`translate(${x} ${FY + 20 - 372})`}><Shadow x={0} y={380} rx={280} ry={40} /><Sack open={!!i} tear={!i} /></g>)}</Pl>
    </Stage>
  );
};
/* 11. morning: nothing is missing, and that is what frightens him */
const Thief: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-430,1200 C-420,520 -330,262 -120,190 L-100,110 C-130,60 -128,-40 -118,-50 C-190,-70 -190,-190 -110,-226 C-40,-262 50,-262 116,-226 C196,-186 190,-70 118,-50 C128,-40 130,60 100,110 L120,190 C330,262 420,520 430,1200 Z" fill="#0a0305" /></g>;
const Morning: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l5 - 0.06, fr = R(t, T.tarse - 0.15, T.tarse + 0.25);
  return (
    <Stage cam={cam(t, [[a, 540, 960, 0.98], [T.tarse, 520, 860, 1.25], [T.va5 + 0.05, 520, 800, 1.6]], sm)} light={DAY}>
      <Vault t={t} night={0} gate={1010}><Pl off={0.58}><Thief x={110} y={lerp(1300, 250, fr)} s={1.75} o={0.62 * fr} /></Pl></Vault>
      <Pl off={0.12} lit>{[[-60, 0], [1080, 1]].map(([x, i]) => <g key={x} transform={`translate(${x} ${FY + 10 - 372})`}><Shadow x={0} y={380} rx={280} ry={40} /><Sack open={!!i} tear={!i} /></g>)}</Pl>
      <Pl lit><At x={510}><Ruler f={{ ...live(t, 1), blink: 0, look: [kf(t, [[a, 0.8], [a + 0.25, -0.7], [T.tarse, 0]]), lerp(0.7, 0, fr)], wide: 0.4 + 0.6 * fr, brow: 0.7 + 0.3 * fr, open: 0.28 * fr, smile: -0.5 * fr }} hL={[lerp(-180, -130, fr), lerp(-480, -820, fr)]} kL="flat" hR={[lerp(170, 130, fr), lerp(-480, -640, fr)]} kR="flat" bob={3 * Math.sin(t * 30) * fr} /></At></Pl>
      <Shafts t={t} x={1100} o={0.3} />
    </Stage>
  );
};
/* 12. the whole town is turned over */
const Search: React.FC<{ t: number }> = ({ t }) => {
  const a = T.va5 - 0.05, run = (t - a) * 620, cut = R(t, T.kesi - 0.15, T.kesi + 0.1);
  return (
    <Stage cam={cam(t, [[a, 300, 900, 1.45], [T.kesi - 0.15, 330, 900, 1.5], [T.kesi + 0.25, 640, 980, 0.92], [T.l6, 720, 980, 0.98]])} light={{ ...DAY, x: 0.8, y: 0.22, amb: 0.35 }}>
      <Sky t={t} night={0} dawn /><circle cx={820} cy={520} r={460} fill="url(#glow)" />
      <Pl off={1.7}><g transform="translate(560 1560) scale(1.35)"><Town t={t} /></g><rect x={-4000} y={1560} width={9000} height={1800} fill="#B98C5A" /></Pl>
      <Pl off={0.5}><rect x={-3000} y={FY - 60} width={7000} height={1800} fill="#A8764A" /></Pl><Floor a="#B98A58" b="#A97A4A" o0={-0.6} o1={0.5} />
      <Pl off={0.12} lit>{[0, 1, 2, 3].map((i) => { const x = 330 + i * 330 + run * cut * 0.9 - 260 * cut; return <At key={i} x={x}><Guard v={i} spear f={{ look: [0.85, 0], frown: 0.7, open: 0.1 }} bob={-16 * Math.abs(Math.sin(t * 10 + i))} /></At>; })}</Pl>
      <Pl lit><At x={150}><Ruler f={{ ...live(t, 1), blink: 0, look: [0.8, 0], frown: 0.8, wide: 0.3, open: talk(t, a, T.kesi + 0.4) + 0.1 }} hR={[lerp(200, 440, R(t, a, a + 0.25, outC)), lerp(-560, -800, R(t, a, a + 0.25, outC))]} kR="flat" hL={[-130, -500]} /></At></Pl>
    </Stage>
  );
};

/* ---------- the audience hall ---------- */
const Hall: React.FC<{ t: number; wx?: number; night?: number; aisle?: boolean }> = ({ t, wx = 540, night = 0, aisle = true }) => (
  <><PWall off={0.8} c="#8A5636"><Arch x={wx} y={1250} w={940} h={1480} b={34} tile fill="#7A3A2A"><rect x={wx - 600} y={-300} width={1200} height={1600} fill="url(#eslimi)" opacity={0.2} /></Arch>{[-980, 980].map((d) => <LWindow key={d} x={wx + d} y={900} w={520} h={960} night={night} t={t} />)}{[-620, 620].map((d, i) => <Niche key={d} x={wx + d} y={880} k={i} />)}</PWall>
    <Floor a={STONE.a} b={STONE.b} />{aisle && <Carpet x0={wx - 380} x1={wx + 380} o0={-0.6} o1={0.7} />}<Pool /></>
);
const Seat: React.FC<{ x?: number; off?: number; children: React.ReactNode }> = ({ x = 540, off = 0.14, children }) => <Pl off={off} lit><g transform={`translate(${x} ${FY})`}><Throne /></g><g transform={`translate(${x} ${FY + 66})`}>{children}</g><g transform={`translate(${x} ${FY})`}><Throne front /></g></Pl>;

/* 13. nobody caught you; you come yourself */
const Surrender: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l6 - 0.05, q = R(t, a, T.tahvil + 0.45, (x) => x), up = R(t, T.tahvil - 0.15, T.tahvil + 0.3);
  return (
    <Stage cam={cam(t, [[a, 540, 930, 0.92], [T.tahvil, 540, 900, 1.0], [T.man - 0.1, 540, 800, 1.3]], sm)} light={{ ...HALL, x: 0.88 }}>
      <Hall t={t} />
      <Pl off={0.3} lit>{[-20, 1100].map((x, i) => <At key={x} x={x}><Guard v={i + 1} spear f={{ ...live(t, i + 5), look: [x < 540 ? 0.8 : -0.8, 0], brow: 0.8, wide: 0.5 }} /></At>)}</Pl>
      <Pl off={lerp(0.62, 0.05, q)} lit><At x={540}><You f={{ ...live(t, 4), blink: 0, look: [0, -0.1], brow: 0.3, frown: 0.35, smile: -0.25 }} bob={-12 * Math.abs(Math.sin(t * 8)) * (1 - R(t, T.tahvil + 0.3, T.tahvil + 0.5))} hL={[lerp(-150, -250, up), lerp(-480, -690, up)]} hR={[lerp(150, 250, up), lerp(-480, -690, up)]} kL="flat" kR="flat" /></At></Pl>
      <Pl off={-0.22} lit><At x={900} y={FY + 170} s={0.95} sh={0}><Headsman f={{ ...live(t, 7), look: [-0.85, 0.1], frown: 0.8, smile: -0.5 }} hL={[-40, -560]} kL="grip" hR={[70, -540]} kR="grip" /><g transform="translate(8 -470)"><Sword L={600} w={40} plain gl={cl((t - a) / 1.1) || -1} /></g></At></Pl>
    </Stage>
  );
};
/* 14. «من بودم» with the blade already at your shoulder */
const Me: React.FC<{ t: number }> = ({ t }) => {
  const a = T.man - 0.04;
  return (
    <Stage cam={cam(t, [[a, 540, FY - 890, 1.9], [T.l7, 540, FY - 915, 2.35]], outC)} light={{ ...HALL, x: 0.88, amb: 0.9 }}>
      <Hall t={t} aisle={false} /><Pl off={0.5} lit>{[180, 930].map((x, i) => <At key={x} x={x}><Guard v={i + 1} spear f={{ look: [x < 540 ? 0.8 : -0.8, 0], wide: 0.7, brow: 1, open: 0.12 }} /></At>)}</Pl>
      <Pl lit><At x={540}><You f={{ blink: 0, look: [0, 0], brow: 0.2, frown: 0.5, open: talk(t, T.man, T.l6e - 0.06), smile: -0.2 }} hL={[-170, -520]} hR={[60, -700]} kR="flat" /></At></Pl>
      <Pl off={-0.14}><g transform={`translate(${lerp(1000, 812, R(t, a, a + 0.3, outC))} ${FY - 600}) rotate(118)`}><Sword L={330} w={34} plain gl={cl((t - a - 0.15) / 0.45) || -1} /></g></Pl>
    </Stage>
  );
};
/* 15. the ruler: then why did you take nothing? */
const Ask: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l7 - 0.05, ln = R(t, T.pas - 0.1, T.nabordi);
  return (
    <Stage cam={cam(t, [[a, 540, 960, 1.0], [T.pas, 540, 860, 1.3], [T.l8, 540, 800, 1.95]], sm)} light={HALL}>
      <Hall t={t} aisle={false} />
      <Seat><Ruler seated f={{ ...live(t, 1), look: [0, 0.2], frown: lerp(0.4, 0.75, ln), brow: 0.4 * ln, open: talk(t, T.pas, T.l7e - 0.05), tilt: 6 * ln }} hL={[-190, -460]} hR={[lerp(170, 250, ln), lerp(-460, -680, ln)]} kR="flat" bob={8 * ln} /></Seat>
      <Pl lit>{[-10, 1090].map((x, i) => <g key={x} transform={`translate(${x} ${FY - 60})`}><Vol d="M-20,-560 L20,-560 L30,-40 L60,0 L-60,0 L-30,-40 Z" c="#B98235" dp={6} /><g transform="translate(0 -566)"><Lamp t={t + i} /></g></g>)}</Pl>
    </Stage>
  );
};
/* 16. the answer lies in your open hand */
const Palm: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l8 - 0.05, up = R(t, a, T.namaket - 0.05, outC);
  return (
    <Stage cam={cam(t, [[a, 740, FY - 660, 1.5], [T.namaket, 730, FY - 770, 1.62], [T.khordam + 0.05, 640, FY - 850, 1.45], [T.l9, 635, FY - 855, 1.52]])} light={{ ...HALL, x: 0.88, amb: 0.88 }}>
      <Hall t={t} aisle={false} />
      <Pl lit><At x={540}><You f={{ ...live(t, 6), blink: 0, look: [kf(t, [[a, 0.5], [T.namaket + 0.2, 0.5], [T.khordam - 0.1, 0]]), kf(t, [[a, 0.7], [T.khordam - 0.1, 0]])], brow: 0.6, open: talk(t, T.namaket, T.l8e - 0.08), smile: 0.05 }} hL={[-160, -510]} hR={[330, lerp(-560, -690, up)]} bR={1} kR="none" />
        <g transform={`translate(330 ${lerp(-560, -690, up)}) rotate(-8)`}><Vol d="M-44,34 C-52,2 -40,-8 -16,-10 C30,-14 74,-10 100,-2 C122,4 122,20 100,26 C80,34 60,52 20,60 C-14,64 -36,56 -44,34 Z" c={SKIN} dp={6} sh={0.07} />{[0, 1, 2].map((i) => <path key={i} d={`M${62 + i * 4},${6 + i * 9} q24,-2 ${44 - i * 8},0`} stroke="#7a4a2c" strokeWidth={2.4} fill="none" opacity={0.7} />)}<g transform="translate(24 -52)"><Salt s={0.86} t={t} gem={0.25} spark={0.9 * pulse(t, T.namaket - 0.1, T.khordam)} /></g><g transform="translate(26 2)"><Grains n={16} w={44} h={7} /></g></g></At></Pl>
    </Stage>
  );
};
/* 17. steel comes at you with your eyes shut, and it is the grip that points your way */
const Hilt: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l9 - 0.05, come = R(t, T.shamshir, T.miad + 0.3, outC), sx = lerp(lerp(60, 330, come), 600, R(t, T.vali9 - 0.12, T.daste + 0.25)), op = R(t, T.toee - 0.15, T.toee + 0.15), take = R(t, T.hakem9 + 0.3, T.az9), lift = R(t, T.sarbaz - 0.05, T.sarbaz + 0.45), sy = FY - 640;
  const cx = kf(t, [[a, 880], [T.vali9 - 0.05, 865], [T.daste + 0.15, 700], [T.toee, 570], [T.hakem9 + 0.05, 330], [T.az9 + 0.1, 320], [T.sarbaz, 560], [T.l10, 640]], io), cy = kf(t, [[a, FY - 890], [T.vali9 - 0.05, FY - 870], [T.daste + 0.15, FY - 660], [T.toee, FY - 790], [T.hakem9 + 0.05, FY - 830], [T.az9 + 0.1, FY - 840], [T.sarbaz, FY - 760], [T.l10, FY - 780]], io), z = kf(t, [[a, 1.8], [T.vali9 - 0.05, 2.15], [T.daste + 0.15, 1.85], [T.toee, 1.14], [T.hakem9 + 0.05, 1.45], [T.az9 + 0.1, 1.55], [T.sarbaz, 1.02], [T.l10, 1.12]], io);
  const hand: [number, number] = [lerp(lerp(-150, -190, op), -196, take), lerp(-490, -632, take)];
  return (
    <Stage cam={{ x: cx, y: cy, z }} light={{ ...HALL, x: 0.12, amb: 0.78 }}>
      <Hall t={t} wx={500} aisle={false} />
      <Pl off={0.45} lit>{[380, 720].map((x, i) => <At key={x} x={x}><Guard v={i + 2} spear f={{ ...live(t, i), look: [x < 540 ? 0.5 : -0.5, 0.2], wide: 0.4, brow: 0.8 }} /></At>)}</Pl>
      <Pl lit><At x={130}><Ruler f={{ ...live(t, 2), look: [0.8, 0], frown: lerp(0.6, 0, op), smile: 0.55 * op, brow: 0.2, open: talk(t, T.az9, T.l9e - 0.08) }} hL={[lerp(-150, 150, 0.9 * (1 - lift) * come), lerp(-500, -640, come * (1 - lift))]} kL={lift > 0.5 ? "rest" : "grip"} hR={[lerp(250, 300, come), -640]} kR="flat" /></At>
        <At x={930}><You f={{ blink: t < a + 0.35 ? 0 : t < T.toee - 0.1 ? 1 : 0, look: [-0.75, lerp(0.7, 0, take)], brow: lerp(0.9, 0.7, op), wide: 0.85 * op * (1 - take), frown: 0.6 * (1 - op), smile: lerp(-0.6, 0.45, take), tilt: 5 * (1 - op) }} hL={[lerp(hand[0], -150, lift), lerp(hand[1], -760, lift)]} kL="none" hR={[150, -490]} /></At>
        <g transform={`translate(${lerp(sx + 120, 780, lift)} ${lerp(sy, FY - 760, lift)}) rotate(${lerp(90, 180, lift)})`}><Sword L={430} w={24} gl={cl((t - T.miad) / 0.6) || -1} /></g>
        <g transform={`translate(${930 + lerp(hand[0], -150, lift)} ${FY + lerp(hand[1], -760, lift)}) rotate(${lerp(lerp(8, 88, take), 180, lift)}) scale(1.08)`}><Hand k={take > 0.6 ? "grip" : "flat"} s={-1} c={SKIN} /></g></Pl>
      {t < T.vali9 + 0.1 && <g filter="url(#b7)"><g transform={`translate(${lerp(-420, 190, come) - 700 * R(t, T.vali9 - 0.2, T.vali9 + 0.1)} 1010) rotate(${lerp(-40, 16, come)})`}><g transform="rotate(90)"><rect x={-1200} y={-74} width={2400} height={148} fill="#8d949b" /><rect x={-1200} y={-74} width={2400} height={40} fill="#eef3f7" /><rect x={-1200} y={-6} width={2400} height={18} fill="#4a525a" /><rect x={-1200} y={52} width={2400} height={22} fill="#c9d1d8" /></g></g></g>}
    </Stage>
  );
};

/* 18. the same sword, years later */
const Row: React.FC<{ t: number }> = ({ t }) => <Pl off={0.32} lit>{[-150, 1230].map((x, i) => <At key={x} x={x}><Guard v={i + 3} spear f={{ ...live(t, i + 2), look: [x < 540 ? 0.5 : -0.5, 0] }} /></At>)}</Pl>;
const Lamps: React.FC<{ t: number }> = ({ t }) => <Pl lit>{[-10, 1090].map((x, i) => <g key={x} transform={`translate(${x} ${FY - 60})`}><Vol d="M-20,-560 L20,-560 L30,-40 L60,0 L-60,0 L-30,-40 Z" c="#B98235" dp={6} /><g transform="translate(0 -566)"><Lamp t={t + i} /></g></g>)}</Pl>;
const Throned: React.FC<{ t: number; f: F; hL?: [number, number]; kL?: "flat" | "grip" | "rest"; sword?: boolean }> = ({ f, hL = [-170, -470], kL = "rest", sword = true }) => (
  <Seat><Emir seated f={f} hL={hL} kL={kL} hR={[250, -600]} kR="none" />{sword && <g transform="translate(262 -560)"><Sword L={300} w={24} /><g transform="translate(0 -86) rotate(-96)"><g transform="translate(0 -34)"><Hand k="grip" s={1} c={SKIN} /></g></g></g>}</Seat>
);
const Amir: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l10 - 0.05;
  return (
    <Stage cam={cam(t, [[a, 760, FY - 560, 2.3], [T.amiri - 0.1, 560, 860, 1.12], [T.shaera, 540, 880, 1.04]])} light={{ ...HALL, x: 0.88, k: 1.2 }}>
      <Hall t={t} /><Row t={t} /><Throned t={t} f={{ ...live(t, 3), blink: 0, look: [0, 0.05], smile: 0.3, brow: 0.15 }} /><Lamps t={t} /><Shafts t={t} x={1080} o={0.28} />
    </Stage>
  );
};
/* 19. praise in Arabic (the opening half line quoted in the History of Sistan, without his name) */
const AR = ["قد أكرم اللهُ", "أهلَ المصرِ والبلدِ"];
const Poet: React.FC<{ v: number; t: number; sp: boolean; look: [number, number]; happy?: boolean }> = ({ v, t, sp, look, happy }) => <Pers f={{ ...live(t, v + 4), look, open: sp ? talk(t + v * 0.37, 0, 999) : 0, brow: 0.7, smile: happy ? 0.6 : 0.2 }} robe={["#6E5A2A", "#7A4A52", "#4F5A3A"][v]} sash={["#7E1E26", "#C9862E", "#5B2A1C"][v]} trim="#C99A45" hair={["#5b4a3c", "#1D1412", "#2B1A12"][v]} beard={(["long", "short", "full"] as const)[v]} wrap={["#E8DCC0", "#C9A97A", "#DCCBA4"][v]} skin={v === 1 ? SKIN2 : SKIN} hL={[-60, -590]} kL="grip" pL={<g transform="translate(10 -40) rotate(-5) scale(0.95)"><Sheet seed={v * 5 + 1} /></g>} hR={[lerp(170, 260, 0.5 + 0.5 * Math.sin(t * 2.4 + v * 2)), lerp(-600, -720, 0.5 + 0.5 * Math.sin(t * 2.4 + v * 2))]} kR="flat" />;
const Poets: React.FC<{ t: number }> = ({ t }) => {
  const a = T.shaera - 0.05;
  return (
    <Stage cam={cam(t, [[a, 380, 900, 1.12], [T.arabi, 480, 880, 1.0], [T.l11, 560, 850, 1.08]], sm)} light={{ ...HALL, x: 0.88, k: 1.15 }}>
      <Hall t={t} /><Row t={t} />
      <Throned t={t} f={{ ...live(t, 3), look: [kf(t, [[a, -0.7], [T.tarif - 0.1, -0.7], [T.tarif + 0.25, 0.7]]), 0.2], brow: 0.9, wide: 0.3, smile: -0.35, tilt: 8 * R(t, T.arabi, T.arabi + 0.3) }} />
      <Pl off={-0.04} lit>{[[110, 0], [970, 1]].map(([x, v]) => <At key={x} x={x} y={FY + 150} s={0.8} sh={0}><Poet v={v} t={t} sp look={[x < 540 ? 0.6 : -0.6, -0.4]} /></At>)}</Pl>
      {AR.map((s, i) => { const q = R(t, T.arabi - 0.25 + i * 0.5, T.arabi + 0.1 + i * 0.5); return <Line key={s} x={540 + (i ? -1 : 1) * 90 * (1 - q) + 10 * Math.sin(t * 2 + i)} y={330 + i * 112 + 8 * Math.sin(t * 2.6 + i)} s={82} o={q} a={i ? -2 : 2}>{s}</Line>; })}
    </Stage>
  );
};
/* 20. «چرا باید به زبونی که نمی‌فهمم شعر بگید؟» */
const Stop: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l11 - 0.05, up = R(t, T.chera - 0.1, T.chera + 0.25), fall = R(t, T.sher11 - 0.05, T.l11e + 0.25, (x) => x * x);
  return (
    <Stage cam={cam(t, [[a, 540, 800, 1.35], [T.nemifahmam - 0.05, 540, 780, 1.55], [T.nemifahmam + 0.3, 540, 750, 1.95], [T.l12, 540, 750, 2.05]], sm)} light={{ ...HALL, x: 0.88, k: 1.12 }}>
      <Hall t={t} aisle={false} />
      <Throned t={t} f={{ ...live(t, 3), look: [0, 0.05], brow: 0.75, frown: 0.45, open: talk(t, T.chera, T.l11e - 0.06), smile: -0.15, tilt: 5 * Math.sin(t * 2) }} hL={[lerp(-170, -270, up), lerp(-470, -760, up)]} kL="flat" />
      {AR.map((s, i) => <Line key={s} x={540 + (i ? -160 : 120) * fall} y={300 + i * 104 + 1700 * fall * (1 + 0.25 * i) + 6 * Math.sin(t * 2.6 + i)} s={74} a={(i ? -2 : 2) + (i ? -34 : 26) * fall} c="#E8D3A0">{s}</Line>)}
    </Stage>
  );
};
/* 21. the scribe writes in Persian */
const Scribe: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l12 - 0.05, sw = T.barat - 0.08;
  if (t < sw) {
    const pt = R(t, a, a + 0.3, outC);
    return (
      <Stage cam={cam(t, [[a, 600, 900, 1.02], [sw, 420, 900, 1.25]], sm)} light={{ ...HALL, x: 0.12, k: 1.15 }}>
        <Hall t={t} wx={760} /><Pl off={0.14} lit><At x={840}><Emir f={{ ...live(t, 3), look: [-0.8, 0.4], open: 0.12, brow: 0.3, smile: 0.3 }} hL={[lerp(-190, -330, pt), lerp(-520, -760, pt)]} kL="flat" hR={[150, -500]} /></At></Pl>
        <Pl lit><At x={270} y={FY + 330} s={0.98} sh={0}><Pers seated f={{ ...live(t, 6), look: [lerp(0.8, 0.1, R(t, T.monshi + 0.2, sw)), lerp(-0.6, 0.8, R(t, T.monshi + 0.2, sw))], brow: 0.8, smile: 0.3 }} robe="#5F6B45" sash="#C9862E" hair="#2B1A12" beard="short" wrap="#EFE3C8" hR={[90 + 10 * Math.sin(t * 9), -520]} kR="grip" pR={<g transform="translate(-6 34) scale(0.7)"><Reed /></g>} hL={[-110, -520]} kL="flat" /></At><g transform={`translate(255 ${FY - 118}) scale(0.9 0.42)`}><Sheet seed={3} /></g></Pl>
      </Stage>
    );
  }
  const k = R(t, sw + 0.1, T.l13 - 0.15, (x) => x), p = penAt(k);
  return (
    <Stage cam={cam(t, [[sw, 560, 820, 1.32], [T.l13, 530, 830, 1.5]], sm)} light={{ x: 0.12, y: 0.2, key: "#FFC46A", shade: "#1A0B08", pool: [0.5, 0.42, 0.5], amb: 0.7, k: 1.1 }}>
      <Pl off={0.35}><rect x={-2000} y={-1500} width={5000} height={5000} fill="#5E3820" /><rect x={-2000} y={-1500} width={5000} height={5000} fill="url(#grain)" /></Pl><Pool />
      <Pl><g transform="translate(540 800) rotate(-2)"><ellipse cx={20} cy={30} rx={330} ry={380} fill="url(#softSh)" /><Verse k={k} /><g transform={`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`}><Reed /><g transform="translate(150 -212) rotate(64) scale(2.3)"><g transform="translate(0 -44)"><Hand k="grip" s={-1} c={SKIN} /></g><g transform="translate(0 -46) rotate(180)"><Vol d={limb(200, 34, 46, 70)} c="#5F6B45" pat="brocade" po={0.2} dp={6} /></g></g></g></g>
        <g transform="translate(180 1120)"><Shadow x={0} y={20} rx={110} ry={30} /><Vol d="M-60,-40 L60,-40 C74,20 50,44 0,44 C-50,44 -74,20 -60,-40 Z" c="#B98235" pat="brocade" po={0.4} dp={6} /><ellipse cy={-40} rx={60} ry={17} fill="#120805" stroke="#C99A45" strokeWidth={5} /></g></Pl>
    </Stage>
  );
};
/* 22. the grains of that night become the language in your hand today */
const Today: React.FC<{ t: number }> = ({ t }) => {
  const a = T.komak - 0.05, k = R(t, T.hamin - 0.1, T.harf + 0.35, (x) => x), rise = R(t, a, T.hamin + 0.2, outC);
  return (
    <Stage cam={cam(t, [[a, 540, 1000, 1.0], [T.farsi, 540, 900, 1.12], [T.dobare, 540, 880, 1.24]], sm)} light={{ x: 0.12, y: 0.2, key: "#FFC46A", shade: "#1A0B08", pool: [0.5, 0.45, 0.55], amb: 0.85, k: 1.05 }}>
      <Pl off={0.6}><rect x={-2000} y={-1500} width={5000} height={5500} fill="#6B4226" /><rect x={-2000} y={-1500} width={5000} height={5500} fill="url(#khatai)" opacity={0.2} /></Pl><Pool />
      <Pl lit><g transform={`translate(540 ${lerp(1900, 860, rise)}) rotate(${lerp(-14, -3, rise)}) scale(1.02)`}><g transform="translate(250 300) rotate(-24)"><Vol d={limb(900, 86, 110, 150)} c="#7A4A2A" pat="weave" po={0.5} dp={12} /></g><Vol d="M170,120 C300,90 330,190 326,300 C322,420 260,480 170,470 Z" c={SKIN} dp={9} sh={0.07} /><Phone k={k} />{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(-272 ${70 + i * 78}) rotate(${-96 + i * 3})`}><Vol d={limb(66, 31, 31, 24)} c={SKIN} dp={6} sh={0.07} /></g>)}<g transform="translate(276 170) rotate(24)"><Vol d={limb(210, 40, 38, 28)} c={SKIN} dp={7} sh={0.07} /></g></g></Pl>
      {Array.from({ length: 130 }, (_, i) => { const d = rnd(i) * 0.5, q = cl((t - a - d) / 0.85), e = io(q), an = rnd(i + 3) * 6.283 + (1 - e) * 4, r = 460 * Math.sin(Math.PI * e) * (0.4 + 0.6 * rnd(i + 5)), tx = 540 + (rnd(i + 7) - 0.5) * 400, ty = 640 + rnd(i + 9) * 460; return <rect key={i} x={lerp(540, tx, e) + r * Math.cos(an)} y={lerp(1040, ty, e) + r * 0.7 * Math.sin(an)} width={7 + 8 * rnd(i + 1)} height={7 + 7 * rnd(i + 2)} fill={i % 4 ? "#FFF8F4" : "#FFD98C"} opacity={(q <= 0 ? 1 - R(t, a, a + 0.5) * 0.2 : 1) * (1 - R(t, a + d + 0.75, a + d + 1.15))} transform={`rotate(${i * 37 + t * 90} ${lerp(540, tx, e) + r * Math.cos(an)} ${lerp(1040, ty, e) + r * 0.7 * Math.sin(an)})`} />; })}
    </Stage>
  );
};
/* 23. and the language of court and verse again */
const FA = ["ای امیری که امیرانِ جهان", "خاصه و عام"];
const Court: React.FC<{ t: number }> = ({ t }) => {
  const a = T.dobare - 0.05;
  return (
    <Stage cam={cam(t, [[a, 640, 880, 1.12], [T.sher13, 560, 870, 1.0], [T.l14, 540, 840, 1.14]], sm)} light={{ ...HALL, x: 0.88, key: "#FFD27A", k: 1.35, amb: 0.6 }}>
      <Hall t={t} /><Row t={t} />
      <Throned t={t} f={{ ...live(t, 3), look: [0.1, -0.1], brow: 0.5, smile: 0.95 }} hL={[-230, -560 - 20 * Math.sin(t * 4)]} kL="flat" />
      <Pl off={-0.04} lit>{[[110, 0], [970, 1]].map(([x, v]) => <At key={x} x={x} y={FY + 150} s={0.8} sh={0}><Poet v={v} t={t} sp happy look={[x < 540 ? 0.6 : -0.6, -0.4]} /></At>)}</Pl>
      <ellipse cx={540} cy={380} rx={620} ry={230} fill="url(#glow)" opacity={0.6} />
      {FA.map((s, i) => { const q = R(t, a + 0.1 + i * 0.45, a + 0.5 + i * 0.45); return <Line key={s} x={540} y={330 + i * 116 + 7 * Math.sin(t * 2.6 + i)} s={i ? 88 : 80} o={q} c="#FFD76A">{s}</Line>; })}
      {Array.from({ length: 40 }, (_, i) => { const q = (t * (0.2 + 0.2 * rnd(i)) + rnd(i + 5)) % 1; return <circle key={i} cx={rnd(i + 9) * SW} cy={1200 - q * 1000} r={2 + 4 * rnd(i + 2)} fill="#FFE7B0" opacity={(1 - q) * 0.8} />; })}
    </Stage>
  );
};
/* 24. the thief's face becomes the emir's */
const Dusk: React.FC<{ t: number; cam: Cam }> = ({ t, cam: c }) => (
  <Stage cam={c} light={{ x: 0.9, y: 0.3, key: "#FFC46A", shade: "#2A1018", k: 1.2, amb: 0.2 }}><Sky t={t} night={0} dawn /><circle cx={830} cy={700} r={640} fill="url(#glow)" /><circle cx={830} cy={700} r={120} fill="#FFF0BE" />
    <Pl off={2.4}><path d="M-3000,1700 C-2200,1250 -1500,1400 -900,1300 C-200,1200 500,1400 1200,1280 C1900,1180 2700,1400 4500,1280 L4500,2600 L-3000,2600 Z" fill="#B9805A" /></Pl>
    <Pl off={1}><g transform="translate(540 1560) scale(1.5)"><Town t={t} lit={0.5} /></g><rect x={-4000} y={1560} width={9000} height={1800} fill="#A8764A" /></Pl></Stage>
);
const Bare: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam: c, children }) => <Stage cam={c} dark="none" bare light={{ x: 0.9, y: 0.12, key: "#FFE2A8", shade: "#4A2030" }}><Pl lit>{children}</Pl></Stage>;
const Reveal: React.FC<{ t: number }> = ({ t }) => {
  const a = T.l14, m = R(t, T.yaghub - 0.34, T.yaghub + 0.04), bk = R(t, T.l15 - 0.15, T.l15 + 0.45, io), z = lerp(kf(t, [[a - 0.05, 2.1], [T.yaghub - 0.1, 2.9], [T.leys + 0.5, 1.42], [T.l15, 1.4]], sm), 1.36, bk), fy = lerp(kf(t, [[T.yaghub - 0.1, FY - 940], [T.leys + 0.5, FY - 800]], sm), FY - 800, bk);
  const plate = R(t, T.yaghub + 0.06, T.yaghub + 0.42) * (1 - R(t, T.l15 - 0.12, T.l15 + 0.1)), btn = R(t, T.pejamo - 0.15, T.pejamo + 0.2), tap = pulse(t, T.donbal + 0.05, T.donbal + 0.4), done = R(t, T.donbal + 0.2, T.donbal + 0.32);
  return (
    <g>
      {m < 1 && <Stage cam={{ x: 540, y: fy, z }} light={{ ...NIGHT(t, 0.1), amb: 0.95 }}><PWall off={1.2} blur={7} dado={0} c="#4A2E20" /><Pool /><Pl lit><At x={540} sh={0}><You f={{ blink: 0, look: [0, 0], brow: 0.2, wide: 0.15, smile: 0.05 }} /></At></Pl></Stage>}
      {m > 0 && <g opacity={m}><Dusk t={t} cam={{ x: 540, y: 900, z: lerp(0.94, 1.04, R(t, T.yaghub, TOTAL)) }} />
        <Bare cam={{ x: 540, y: fy, z }}><At x={540}><Emir f={{ ...live(t, 2), blink: t > T.leys + 0.6 && t < T.leys + 0.76 ? 1 : 0, look: [0, 0.02], brow: 0.2, smile: lerp(0.15, 0.55, bk), wide: 0.05 }} hL={[-150, -520]} hR={bk > 0 ? [lerp(200, 285, bk), lerp(-480, -700, bk)] : [150, -510]} bR={bk > 0 ? 1 : -1} kR={bk > 0 ? "none" : "rest"} />
          <g opacity={bk > 0 ? 1 : 0} transform={`translate(${lerp(200, 285, bk)} ${lerp(-480, -700, bk)}) rotate(-8)`}><Vol d="M-44,34 C-52,2 -40,-8 -16,-10 C30,-14 74,-10 100,-2 C122,4 122,20 100,26 C80,34 60,52 20,60 C-14,64 -36,56 -44,34 Z" c={SKIN} dp={6} sh={0.07} /><g transform="translate(24 -52)"><Salt s={0.86} t={t} gem={0.35 * bk} spark={0.6 * pulse(t, T.l15 + 0.3, T.l15 + 1.2)} /></g></g></At></Bare></g>}
      {plate > 0 && <g opacity={plate} transform={`translate(540 1440) scale(${lerp(0.84, 1, plate)})`}><rect x={-330} y={-82} width={660} height={180} rx={22} fill="#000" opacity={0.4} filter="url(#b7)" /><Vol d={rr(-322, -88, 644, 172, 20)} c="#FFDC8A" dp={8} sh={0.06} /><rect x={-302} y={-69} width={604} height={134} rx={12} fill="none" stroke="#5d3a10" strokeWidth={4} /><text x={0} y={34} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={100} fill="#2b1605">یعقوب لیث</text></g>}
      {btn > 0 && <g opacity={btn} transform={`translate(540 1300) scale(${lerp(0.84, 1.15, btn) * (1 - 0.07 * tap)})`}><Vol d={rr(-215, -58, 430, 116, 58)} c={done > 0.5 ? "#F4EBD4" : "#C9862E"} dp={6} sh={0.06} /><text x={0} y={20} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={56} fill="#231008">{done > 0.5 ? "دنبال شد ✓" : "دنبال کن"}</text>
        {t < T.donbal + 1 && <g transform={`translate(${lerp(260, 130, R(t, T.pejamo, T.donbal + 0.1))} ${lerp(220, 62, R(t, T.pejamo, T.donbal + 0.1)) - 10 * tap}) rotate(-24)`} opacity={1 - R(t, T.donbal + 0.6, T.donbal + 0.95)}><Vol d={limb(190, 25, 26, 34)} c={SKIN} dp={5} sh={0.07} /><path d="M-13,-14 Q0,-28 13,-14 L12,8 Q0,16 -12,8 Z" fill="#EBC7A8" stroke="#8a5a3c" strokeWidth={2} /></g>}</g>}
    </g>
  );
};

/* ---------- captions: 2–4 words, the spoken word in yellow ---------- */
type Chunk = { s: number; e: number; words: Wd[] };
const bare = (w: string) => w.replace(/[«»!؟?،؛.,:…\u064B-\u0652]/g, "");
const LEAD = new Set(["از", "که", "به", "تا", "یه", "تو", "و", "پس", "ولی", "اون", "اما", "در", "داری", "چرا", "همین", "چند", "خودت", "باید", "دوباره", "زبون", "کسی", "حاکم", "دست"].map((x) => bare(x)));
const TAIL = new Set(["رو", "بود", "کن", "کردی", "می‌زد", "میده", "شده", "میدی", "بعد", "کنن", "بگن", "بگید", "می‌کنن", "نه"].map((x) => bare(x))); // words that belong to the one before them
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let si = 0; si <= 15; si++) {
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
  if (!c || (t > T.yaghub - 0.06 && t < T.l15 - 0.06)) return null; // his name is on the gold plate
  const k = c.s < 0.1 ? 1 : R(t, c.s - 0.05, c.s + 0.08), n = c.words.reduce((q, x) => q + bare(x.w).length + 1, -1), size = n > 17 ? Math.round((84 * 17) / n) : 84;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 30, right: 30, top: 1398, textAlign: "center", fontFamily: "Vazirmatn", fontWeight: 900, fontSize: size, lineHeight: 1.4, whiteSpace: "nowrap", transform: `scale(${lerp(0.94, 1, k)})`, opacity: k }}>
      {c.words.map((w, j) => { const on = t >= w.s - 0.03 && (j === c.words.length - 1 || t < c.words[j + 1].s - 0.03); return <React.Fragment key={j}>{j > 0 && " "}<span style={{ color: on ? "#FFD23F" : "#fff", textShadow: "0 0 22px rgba(0,0,0,.75), 0 5px 0 #140903, 4px 0 0 #140903, -4px 0 0 #140903, 0 -4px 0 #140903, 3px 3px 0 #140903, -3px 3px 0 #140903, 3px -3px 0 #140903, -3px -3px 0 #140903" }}>{w.w.replace(/[«»!؛:]/g, "").replace(/[،.…]+$/, "")}</span></React.Fragment>; })}
    </div>
  );
};

/* ---------- the cut list ---------- */
const CUTS: [number, React.FC<{ t: number }>, string][] = [
  [0, Escape, "Escape"], [T.ke - 0.04, Lick1, "Lick1"], [T.l1 - 0.05, Glint, "Glint"], [T.fekr - 0.04, Gem2, "Gem"], [T.l2 - 0.05, Open, "Open"], [T.vali2 - 0.04, Feet, "Feet"], [T.l3 - 0.04, Torn, "Torn"], [T.namak3 - 0.05, Feast, "Feast"],
  [T.l4 - 0.05, Drop, "Drop"], [T.va4 - 0.05, Leave, "Leave"], [T.l5 - 0.06, Morning, "Morning"], [T.va5 - 0.05, Search, "Search"], [T.l6 - 0.05, Surrender, "Surrender"], [T.man - 0.04, Me, "Me"], [T.l7 - 0.05, Ask, "Ask"], [T.l8 - 0.05, Palm, "Palm"], [T.l9 - 0.05, Hilt, "Hilt"],
  [T.l10 - 0.05, Amir, "Amir"], [T.shaera - 0.05, Poets, "Poets"], [T.l11 - 0.05, Stop, "Stop"], [T.l12 - 0.05, Scribe, "Scribe"], [T.l13 - 0.05, Lick2, "Lick2"], [T.komak - 0.05, Today, "Today"], [T.dobare - 0.05, Court, "Court"], [T.l14 - 0.05, Reveal, "Reveal"],
];
export const CUT_TIMES = CUTS.map((c) => [c[2], +c[0].toFixed(2)]);
export const TT = T;
const slide = (t: number, c: number, d: number, dir = 1) => { const u = (t - (c - d / 2)) / d; return u <= 0 || u >= 1 ? null : dir > 0 ? lerp(1240, -1650, u) : lerp(-1650, 1240, u); };
export const V91Frame: React.FC<{ t: number }> = ({ t }) => {
  let i = CUTS.length - 1;
  while (i > 0 && t < CUTS[i][0]) i--;
  const S = CUTS[i][1];
  const w1 = slide(t, T.l6 - 0.05, 0.6), w2 = slide(t, T.l10 - 0.05, 0.6, -1), p1 = slide(t, T.dobare - 0.05, 0.6);
  // soft joins: into the memory of the spread and out of it, and the night into the morning
  const X = (at: number, d: number, G: React.FC<{ t: number }>) => (t >= at && t < at + d ? <g opacity={1 - R(t, at, at + d)}><G t={t} /></g> : null);
  return (
    <div style={{ position: "absolute", inset: 0, width: SW, height: SH, overflow: "hidden", background: "#0E0704" }}>
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ position: "absolute", left: 0, top: 0, filter: "contrast(1.07) saturate(1.1) brightness(1.08)" }}>
        <Defs /><Defs85 />
        <S t={t} />
        {X(T.namak3 - 0.05, 0.25, Torn)}{X(T.l5 - 0.06, 0.28, Leave)}{X(T.komak - 0.05, 0.25, Lick2)}
        {w1 != null && <Cloak x={w1} c={RULER.robe} />}{w2 != null && <Cloak x={w2} c={EMIR.coat} />}{p1 != null && <Column x={p1} t={t} />}
        <rect width={SW} height={SH} fill="url(#vig)" opacity={0.55} /><rect y={1290} width={SW} height={360} fill="url(#capSh)" opacity={0.6} />
      </svg>
      <Captions t={t} />
    </div>
  );
};
void C; void Gobo; void Moon; void Star;
