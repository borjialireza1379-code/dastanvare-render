import React from "react";
import { Img, staticFile } from "remotion";
import WORDS from "./words.json";
import FR from "./france.json";
import { C, Defs, FY, Floor, Pl, Pool, R, SH, SW, Shafts, Stage, Vol, cl, ell, io, kf, lerp, limb, outC, proj, rr, shade, sm, type Cam, type Light } from "./art";
import { Man } from "./cast82";
import { Book, Candle, Frame, Wall, Window } from "./sets82";
import { Hand, live, type F } from "./puppet";
import { Doc, DocBack, Hourglass, LINEN, MarquisHead, Plume, Quill, Shirt, Arms, WifeHead } from "./cast";
import { Above, DAY, Feet, G, Her, Him, Master, NIGHT, Pillow, RED, Report, flat } from "./bed";
import { Bouquet, Chair, CoinStack, Decree, Fan, Finery, Kid, Lady, Magnifier, Point } from "./extra";

// v94 «مارکی دو لانژه»: the whole film as a pure function of time. Every cut and move hangs on a spoken word.
// The joke is deadpan: everybody is perfectly serious. In the bed nothing happens at all.
type Wd = { si: number; wi: number; w: string; s: number; e: number };
const WS = WORDS as Wd[];
const nm = (s: string) => s.replace(/[^ء-ی۰-۹]/g, "");
const W = (si: number, w: string, nth = 1) => { const q = WS.filter((x) => x.si === si && nm(x.w) === nm(w))[nth - 1]; if (!q) throw new Error(`v94: word «${w}» #${nth} not in line ${si}`); return q.s; };
const L = (si: number) => WS.find((x) => x.si === si)!.s;
const T = {
  zanet: W(0, "زنت"), migoft: W(0, "می‌گفت"), dadgah0: W(0, "دادگاه"), nemituni: W(0, "نمی‌تونی"), bayad: W(0, "باید"), sabet: W(0, "ثابت"), mituni: W(0, "می‌تونی"),
  l1: L(1), katbi: W(1, "کتبی"), nabud: W(1, "نبود"), l2: L(2), mirafti: W(2, "می‌رفتی"), l3: L(3), doktor: W(3, "دکتر"), adam: W(3, "آدم"), montazer3: W(3, "منتظر"), natije3: W(3, "نتیجه"),
  l4: L(4), sal4: W(4, "۱۶۵۹"), marki4: W(4, "مارکی"), ashraf: W(4, "اشراف‌زاده‌ای"), khanuma: W(4, "خانومای"), ghash: W(4, "غش"), l5: L(5), moayene: W(5, "معاینه‌ش"), va5: W(5, "و"), salem: W(5, "سالمی"),
  l6: L(6), goft: W(6, "گفت"), emtehan6: W(6, "امتحان"), l7: L(7), pichid: W(7, "پیچید"), va7: W(7, "و"), shart: W(7, "شرط"),
  l8: L(8), takht8: W(8, "تخت"), l9: L(9), mundan9: W(9, "موندن"), l10: L(10), mundan10: W(10, "موندن"), l11: L(11), boland: W(11, "بلند"), sedaye: W(11, "صدای"), bud: W(11, "بود"), didin: W(11, "دیدین"), goftam: W(11, "گفتم"),
  l12: L(12), ezdevaj: W(12, "ازدواجشون"), batel: W(12, "باطل"), l13: L(13), dad: W(13, "داد"), hagh: W(13, "حق"), nadari: W(13, "نداری"), l14: L(14), khund: W(14, "خوند"), va14: W(14, "و"),
  l15: L(15), saheb: W(15, "صاحب"), bache: W(15, "بچه"), l16: L(16), mitunest: W(16, "می‌تونست"), l17: L(17), mamura: W(17, "مأمورای"), nemitunest: W(17, "نمی‌تونست"),
  l18: L(18), sal18: W(18, "۱۶۷۷"), dadgah18: W(18, "دادگاه"), kollan: W(18, "کلاً"), basat: W(18, "بساط"), jam: W(18, "جمع"), l19: L(19), pejamo: W(19, "پیجمو"), donbal: W(19, "دنبال"), end: WS[WS.length - 1].e,
};
export const TOTAL = Math.round((T.end + 1.6) * 30) / 30;
// silent beats of the waiting scene
const HIM0 = T.mundan9 + 0.52, REP0 = T.mundan10 + 0.62, NIGHT0 = REP0 + 0.62, HER0 = T.didin - 0.05, REP1 = T.goftam + 0.62;

/* ---------- helpers ---------- */
const cam = (t: number, k: [number, number, number, number][], e = io): Cam => ({ x: kf(t, k.map((q) => [q[0], q[1]]), e), y: kf(t, k.map((q) => [q[0], q[2]]), e), z: kf(t, k.map((q) => [q[0], q[3]]), e) });
const lin = (x: number) => cl(x);
const talk = (t: number, a: number, b: number) => (t < a || t > b ? 0 : 0.12 + 0.34 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)));
const fl = (t: number) => 0.95 + 0.04 * Math.sin(t * 9) + 0.02 * Math.sin(t * 17);
const lit = (l: Light, t: number): Light => ({ ...l, fl: fl(t) });
type S = { t: number };

/* ---------- the satellite map (crop of the v93 map; france.json is in the same pixels) ---------- */
const MW = 2000, MH = 2400;
const pl = (lon: number, lat: number): [number, number] => [(lon + 11) * 50, 3772.8064645108425 - 2864.7889756541163 * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360))];
const SSR = typeof window === "undefined";
const Pic: React.FC<{ src: string; style: React.CSSProperties }> = ({ src, style }) => (SSR ? <img src={`${(globalThis as unknown as { __pub: string }).__pub}${src}`} style={style} /> : <Img src={staticFile(src)} style={style} />);
type MC = { x: number; y: number; s: number };
const FRC = pl(2.4, 46.6), PARIS = pl(2.35, 48.86);
/* camera that puts map point p at screen height y */
const at = (p: [number, number], s: number, y: number, x = 540): MC => ({ x: p[0] + (540 - x) / s, y: p[1] + (960 - y) / s, s });
const mcam = (t: number, a: number, b: number, p: MC, q: MC, e = sm): MC => { const u = e(cl((t - a) / (b - a))); return { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), s: Math.exp(lerp(Math.log(p.s), Math.log(q.s), u)) }; };
const toS = (c: MC, p: [number, number]): [number, number] => [540 + (p[0] - c.x) * c.s, 960 + (p[1] - c.y) * c.s];
const MapBox: React.FC<{ c: MC; box?: [number, number, number, number]; glow?: number; rim?: number }> = ({ c, box = [0, 0, SW, SH], glow = 1, rim = 0 }) => {
  const [l, tp, w, h] = box;
  return (
    <div style={{ position: "absolute", left: l, top: tp, width: w, height: h, overflow: "hidden", background: "#0E0805" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, transformOrigin: "0 0", transform: `translate(${w / 2 - c.x * c.s}px, ${h / 2 - c.y * c.s}px) scale(${c.s})`, filter: "sepia(.24) saturate(.95) brightness(.84) contrast(1.05)" }}>
        <Pic src="v94/map.jpg" style={{ position: "absolute", left: 0, top: 0, width: MW, height: MH, maxWidth: "none" }} />
        <svg width={MW} height={MH} viewBox={`0 0 ${MW} ${MH}`} style={{ position: "absolute", left: 0, top: 0 }}>
          <g strokeLinejoin="round" fill="none"><path d={FR.d} stroke="#FFC25E" strokeWidth={26} opacity={0.12 * glow} /><path d={FR.d} stroke="#FFC25E" strokeWidth={13} opacity={0.22 * glow} /><path d={FR.d} fill="#FABA54" fillOpacity={0.56 * glow} stroke="#FFE9BC" strokeWidth={3} strokeOpacity={glow} /></g>
        </svg>
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 42%, rgba(14,8,5,.62) 100%)", boxShadow: rim > 0 ? `inset 0 0 0 ${8 * rim}px #5a3a12` : undefined }} />
    </div>
  );
};
const Pin: React.FC<{ p: [number, number]; t: number; k?: number; big?: boolean }> = ({ p, t, k = 1, big }) => k <= 0 ? null : <g transform={`translate(${p[0]} ${p[1]})`} opacity={cl(k)}>{[0, 0.5].map((q) => { const u = (t * 0.7 + q) % 1; return <circle key={q} r={10 + (big ? 90 : 46) * u} fill="none" stroke="#FFD68C" strokeWidth={4} opacity={1 - u} />; })}<circle r={big ? 13 : 8} fill="#FFF4D6" stroke="#7a4610" strokeWidth={3} /></g>;
/* gold arched card with a figure inside; origin = centre */
const Card: React.FC<{ id: string; x: number; y: number; w: number; h: number; k?: number; plate?: string; children: React.ReactNode }> = ({ id, x, y, w, h, k = 1, plate, children }) => {
  if (k <= 0) return null;
  const d = `M${-w / 2},${h / 2} V${-h / 2 + w / 2} A${w / 2},${w / 2} 0 0 1 ${w / 2},${-h / 2 + w / 2} V${h / 2} Z`;
  return (
    <g transform={`translate(${x} ${y + (1 - k) * 60}) scale(${lerp(0.9, 1, k)})`} opacity={cl(k * 1.6)}>
      <path d={d} fill="#000" opacity={0.5} transform="translate(10 18)" /><clipPath id={`card-${id}`}><path d={d} /></clipPath>
      <g clipPath={`url(#card-${id})`}><path d={d} fill="#4A2E1E" /><path d={d} fill="url(#damask)" opacity={0.14} /><circle cx={-w * 0.2} cy={-h * 0.25} r={w * 0.8} fill="url(#glow)" opacity={0.4} />{children}</g>
      <path d={d} fill="none" stroke="#3d2408" strokeWidth={22} /><path d={d} fill="none" stroke="url(#goldG)" strokeWidth={15} />
      {plate && <g transform={`translate(0 ${h / 2 + 6})`}><rect x={-w / 2 - 20} y={-42} width={w + 40} height={84} rx={14} fill="#1A0F06" stroke="url(#goldG)" strokeWidth={6} /><text y={17} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={46} fill="#FFE2A6">{plate}</text></g>}
    </g>
  );
};
const Year: React.FC<{ y: number; k: number; children: string }> = ({ y, k, children }) => k <= 0 ? null : <text x={540} y={y + (1 - k) * 40} textAnchor="middle" fontFamily="Estedad" fontWeight={900} fontSize={230} fill="url(#goldG)" stroke="#1A0F06" strokeWidth={12} paintOrder="stroke" opacity={k}>{children}</text>;

/* ---------- 0: the rule ---------- */
/* a candle that slowly goes limp: a = total bend in radians, on = flame 1..0; origin = foot of the candle */
const Wilt: React.FC<{ t: number; a: number; on: number; h?: number }> = ({ t, a, on, h = 190 }) => {
  const N = 24, P = Array.from({ length: N + 1 }, (_, i) => { const q = i / N, th = a * q; return a < 0.01 ? [0, -h * q] : [(h / a) * (1 - Math.cos(th)), -(h / a) * Math.sin(th)]; });
  const d = "M" + P.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" L"), [x, y] = P[N], fx = x + 14 * Math.sin(a), fy = y - 14 * Math.cos(a), sw = 2.5 * Math.sin(t * 6);
  return (
    <g>
      <circle cx={fx} cy={fy - 30} r={210} fill="url(#glow)" opacity={0.75 * on} />
      <path d={d} fill="none" stroke="#2A160D" strokeWidth={30} strokeLinejoin="round" /><path d={d} fill="none" stroke="#EFE3C2" strokeWidth={25} strokeLinejoin="round" /><path d={d} fill="none" stroke="#C9B48A" strokeWidth={6} opacity={0.6} transform="translate(-7 1)" />{[[4, -1, 15], [9, 1, 22], [15, -1, 18]].map(([i, sd, l]) => { const p = P[i], th = (a * i) / N, nx = p[0] + sd * 12 * Math.cos(th), ny = p[1] + sd * 12 * Math.sin(th); return <path key={i} d={`M${nx},${ny} v${l}`} stroke="#FBF3DA" strokeWidth={9} strokeLinecap="round" />; })}
      <path d={`M${x},${y} L${fx + 12 * Math.sin(a)},${fy - 12 * Math.cos(a)}`} stroke="#1c0f08" strokeWidth={5} strokeLinecap="round" />
      {on > 0.02 && <g transform={`translate(${fx} ${fy - 8}) scale(${on})`}><path d={`M-17,0 C-23,-30 ${sw},-52 ${sw * 1.6},-88 C${sw + 8},-52 23,-30 17,0 Q0,16 -17,0 Z`} fill="#FFAE3B" /><path d={`M-8,0 C-10,-18 ${sw * 0.6},-30 ${sw},-50 C10,-26 10,-16 8,0 Q0,8 -8,0 Z`} fill="#FFF3C0" /></g>}
      {on < 0.6 && <path d={`M${fx},${fy - 14} c-16,-26 18,-44 2,-72 c-12,-22 14,-36 4,-58`} fill="none" stroke="#D8CDBB" strokeWidth={6} strokeLinecap="round" opacity={0.5 * (1 - on)} />}
      <Vol d={rr(-42, -12, 84, 22, 9)} c="#B98235" dp={4} /><Vol d={limb(34, 11, 18, 14)} c="#B98235" dp={3} /><Vol d={ell(0, 44, 60, 15)} c="#B98235" dp={5} />
    </g>
  );
};
const BedCard: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <Card id="bed" x={540} y={476} w={470} h={500} k={k}>
    <rect x={-240} y={176} width={480} height={90} fill="#24120a" />
    <g transform="translate(10 26) scale(0.86)"><Vol d="M-112,150 V-62 C-60,-66 -40,-122 60,-130 C160,-122 180,-66 232,-62 V150 Z" c={C.wood} pat="grain" po={0.9} dp={8} />
    <Pillow x={-24} y={6} w={146} h={96} /><Pillow x={144} y={6} w={146} h={96} />
    <Vol d="M-118,52 H238 V200 H-118 Z" c={RED} pat="damask" po={0.2} dp={10}><path d="M60,52 V200" stroke="#3a0a10" strokeWidth={4} opacity={0.5} /></Vol>
    <Vol d={rr(-122, 38, 364, 34, 12)} c="#EFE3C8" dp={5} /><Vol d={rr(-128, 188, 372, 40, 8)} c={C.wood} pat="grain" po={0.9} dp={5} /></g>
    <G x={-160} y={186}><Wilt t={t} a={2.45 * R(t, T.nemituni - 0.02, T.nemituni + 0.62, io)} on={1 - R(t, T.nemituni + 0.3, T.nemituni + 0.6)} /></G>
  </Card>
);
const cOpen = (t: number) => mcam(t, 0, T.bayad, at(FRC, 1.08, 560), at(FRC, 1.2, 590), lin);
const OpenUnder: React.FC<S> = ({ t }) => <MapBox c={cOpen(t)} />;
const Open: React.FC<S> = ({ t }) => {
  const out = 1 - R(t, T.bayad - 0.18, T.bayad), hit = R(t, T.nemituni - 0.05, T.nemituni + 0.15, outC);
  return (
    <g>
      <BedCard t={t} k={out * R(t, T.zanet + 0.02, T.zanet + 0.4, outC)} />
      <Card id="zan" x={800} y={1030} w={390} h={540} k={out}><G x={0} y={-10} s={1.05}><g transform="scale(0.9 1)"><Shirt shawl /></g><WifeHead f={{ ...live(t, 1), look: [-0.9, 0], frown: 0.7, brow: 0.2, smile: -0.35, open: talk(t, T.nemituni, T.nemituni + 0.7) }} /></G></Card>
      <Card id="shohar" x={280} y={1030} w={390} h={540} k={out}><G x={-14} y={962 * 0.92 + 44 - 8 * hit} s={0.92}><g transform="translate(46 -1082)"><Plume k={1 - R(t, T.nemituni - 0.02, T.nemituni + 0.62, io)} L={178} /></g><Man kind="clerk" v={2} simple f={{ ...live(t, 2), look: [0.85 * hit, 0], wide: 0.8 * hit, brow: hit, smile: lerp(0.45, -0.4, hit) }} /></G></Card>
    </g>
  );
};
/* the map turns out to hang in a courtroom */
const MF: [number, number, number, number] = [178, -76, 724, 560];
const cCourt = (t: number) => cam(t, [[T.bayad, 540, 960, 1.0], [T.l1, 540, 940, 1.07]], sm);
const CourtOver: React.FC<S> = ({ t }) => {
  const u = io(cl((t - T.bayad + 0.05) / 0.75)), c = cCourt(t), [x0, y0] = proj(c, MF[0], MF[1], 0.45), [x1, y1] = proj(c, MF[0] + MF[2], MF[1] + MF[3], 0.45), z = cOpen(T.bayad), k = ((y1 - y0) / 700) * 0.98;
  return <MapBox rim={u} box={[lerp(0, x0, u), lerp(0, y0, u), lerp(SW, x1 - x0, u), lerp(SH, y1 - y0, u)]} c={{ x: lerp(z.x, FRC[0], u), y: lerp(z.y, FRC[1] - 20, u), s: Math.exp(lerp(Math.log(z.s), Math.log(k), u)) }} />;
};
const Bench: React.FC<{ y?: number }> = ({ y = 1130 }) => (
  <g><Vol d={`M-300,${y} H1380 V1900 H-300 Z`} c={C.wood} pat="grain" po={0.9} dp={12} />{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={-130 + i * 280} y={y + 90} width={236} height={420} fill="#24120a" opacity={0.6} /><rect x={-114 + i * 280} y={y + 106} width={204} height={388} fill="#6B4226" /><rect x={-114 + i * 280} y={y + 106} width={204} height={388} fill="url(#grain)" /></g>)}<Vol d={rr(-300, y - 34, 1680, 64, 12)} c="#7A4A28" pat="grain" po={0.9} dp={6} /></g>
);
const RR = "#7A1F27";
const Complaint: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <g transform="translate(0 -34)"><clipPath id="unroll"><rect x={120} y={1080} width={840} height={34 + 226 * k} /></clipPath>
    <g clipPath="url(#unroll)"><rect x={168} y={1122} width={760} height={236} fill="#000" opacity={0.4} /><Vol d="M156,1108 L540,1104 L924,1108 L928,1230 L922,1344 L540,1348 L158,1344 L152,1226 Z" c={C.paper} dp={10} sh={0.05} />
      <g direction="rtl" textAnchor="middle" fontFamily="Vazirmatn" fontWeight={900}><text x={540} y={1172} fontSize={44} fill="#6b4a22">شکایت</text><text x={540} y={1278} fontSize={84} fill="#8E1F2B">ناتوانی در زناشویی</text></g></g>
    <Vol d={rr(140, 1096 + 226 * k, 800, 30, 15)} c="#D9C08C" dp={5} /></g>
);
const Court: React.FC<S> = ({ t }) => {
  const up = R(t, T.sabet - 0.1, T.sabet + 0.25), y = lerp(1990, 1590, R(t, T.bayad + 0.45, T.bayad + 1.05, outC));
  return (
    <Stage cam={cCourt(t)} light={{ ...DAY, x: 0.06, pool: [0.5, 0.42, 0.56] }}>
      <Wall off={0.45} c="#4A2A20"><Vol d={rr(MF[0] - 44, MF[1] - 44, MF[2] + 88, MF[3] + 88, 10)} c="#B98235" dp={10} /><rect x={MF[0] - 20} y={MF[1] - 20} width={MF[2] + 40} height={MF[3] + 40} fill="none" stroke="#F3D58F" strokeWidth={6} /></Wall><Floor /><Pool />
      {([[196, 1, 3], [884, 1, 4], [540, 2, 5]] as const).map(([x, v, sd]) => <Pl key={x} lit><G x={x} y={x === 540 ? 850 : 880} s={x === 540 ? 0.9 : 0.84}><Doc robe={RR} v={v} f={{ ...live(t, sd), look: [0, 0.45], brow: x === 540 ? up : 0.2, frown: 0.4 * (1 - up), smile: -0.25 }} hL={[-90, 330]} hR={[90, 330]} kL="rest" kR="rest" /></G></Pl>)}
      <Pl lit><Bench y={1150} /></Pl>
      <Pl lit><Complaint k={R(t, T.dadgah0 - 0.12, T.dadgah0 + 0.4, outC)} /></Pl>
      <Pl lit off={-0.05}><G x={540} y={y} s={0.98}><DocBack you v={1} tilt={2 * Math.sin(t * 1.6)} /></G></Pl>
      <Shafts t={t} x={700} o={0.2} />
    </Stage>
  );
};
/* ---------- 1: not a written exam ---------- */
const ExamSheet: React.FC = () => (
  <g transform="rotate(-3 540 900)"><rect x={92} y={130} width={920} height={1560} fill="#000" opacity={0.45} /><Vol d="M70,104 L520,96 L992,108 L1000,900 L990,1660 L540,1668 L66,1656 L60,860 Z" c={C.paper} dp={16} sh={0.05}><path d="M60,620 L1000,612 M60,1150 L1000,1142" stroke="#8d6f3c" strokeWidth={7} opacity={0.26} /></Vol>
    <g fontFamily="Nastaliq" fill="#23120a" direction="rtl"><text x={530} y={330} textAnchor="middle" fontSize={150}>امتحان</text>{["۱", "۲", "۳"].map((n, i) => <g key={n}><text x={900} y={590 + i * 260} textAnchor="start" fontFamily="Vazirmatn" fontWeight={900} fontSize={70}>{n}</text><path d={`M810,${566 + i * 260} H${[250, 330, 290][i]} M810,${640 + i * 260} H${[420, 520, 380][i]}`} stroke="#23120a" strokeWidth={7} opacity={0.55} strokeDasharray="70 16 120 18 40 14" strokeLinecap="round" /></g>)}</g>
    <path d="M260,410 H800" stroke="#23120a" strokeWidth={5} opacity={0.6} /></g>
);
const Exam: React.FC<S> = ({ t }) => (
  <Stage cam={cam(t, [[T.l1, 540, 900, 0.98], [T.l2 + 0.4, 540, 900, 1.06]], lin)} light={{ ...DAY, x: 0.1, y: 0.2, pool: [0.5, 0.42, 0.6], amb: 0.7 }}>
    <Pl><rect x={-200} y={-200} width={1480} height={2320} fill={C.wood} /><g transform="translate(-100 -200) scale(1.7)"><rect width={900} height={1500} fill="url(#grain)" /></g></Pl><Pool />
    <Pl lit><ExamSheet /></Pl><Pl lit><G x={820} y={1330} s={1.5} r={4 + 3 * R(t, T.nabud - 0.1, T.nabud + 0.2)}><Quill /></G></Pl>
  </Stage>
);
/* ---------- 2-3: with the same wife, and an audience ---------- */
const folded = { hL: [70, 400] as [number, number], hR: [-70, 372] as [number, number], kL: "none" as const, kR: "none" as const };
const BedYou: React.FC<S> = ({ t }) => {
  const e = (a: number) => lerp(560, 0, R(t, a - 0.15, a + 0.45, outC));
  return (
    <g>
      <Master t={t} day cam={cam(t, [[T.l2, 560, 830, 1.42], [T.l3 - 0.2, 560, 840, 1.6], [T.l3 + 0.75, 520, 960, 1.0], [T.montazer3, 520, 960, 1.03]])} light={DAY} candle={260}
        w={{ f: { ...live(t, 1), look: [lerp(-0.1, -0.75, R(t, T.mirafti - 0.1, T.mirafti + 0.2) - R(t, T.mirafti + 0.6, T.mirafti + 0.9)), 0.05], brow: 0.35, frown: 0.25, smile: -0.35 }, arms: folded }}
        docs={[{ v: 2, x: 140, y: e(T.doktor) }, { v: 1, x: 512, y: e(T.doktor + 0.28) }, { v: 0, x: 890, y: e(T.adam) }]} />
      {t < T.l2 + 0.5 && <g transform={`translate(${-1250 * sm((t - T.l2 + 0.05) / 0.5)} 0)`}><g transform="translate(540 960) scale(1.06) translate(-540 -900)"><ExamSheet /></g></g>}
    </g>
  );
};
/* the panel, close: pens ready */
const Panel: React.FC<S> = ({ t }) => (
  <Stage cam={cam(t, [[T.montazer3, 540, 960, 1.0], [T.l4, 540, 930, 1.08]], lin)} light={lit({ x: 0.5, y: 0.8, shade: "#150A12", pool: [0.5, 0.44, 0.54], amb: 0.8 }, t)}>
    <Wall off={0.5} c="#4E3322" blur={3} /><Pool />
    <Pl off={0.12} blur={3} lit><G x={540} y={560} s={0.95}><Doc v={2} f={{ ...live(t, 9), look: [0, 0.2], brow: 0.4 }} /></G></Pl>
    <Pl lit><G x={250} y={760} s={1.2}><Doc v={0} f={{ ...live(t, 4), look: [lerp(0, 0.8, R(t, T.natije3 - 0.1, T.natije3 + 0.2)), 0.1], frown: 0.6, smile: -0.3 }} hL={[-60, 420]} hR={[110, 400]} kL="flat" kR="grip" pR={<Quill s={0.8} />} /></G></Pl>
    <Pl lit><G x={830} y={790} s={1.2}><Doc v={1} specs f={{ ...live(t, 6), look: [lerp(0, -0.8, R(t, T.natije3, T.natije3 + 0.3)), 0.15], brow: 0.8, wide: 0.2 }} hL={[-110, 400]} hR={[70, 420]} kL="grip" kR="flat" pL={<Quill s={0.8} />} /></G></Pl>
    <Pl lit><Vol d="M-100,1300 H1200 V2000 H-100 Z" c={C.wood} pat="grain" po={0.9} dp={12} /></Pl>
    <Pl><g transform="translate(540 1160)"><Hourglass k={0.12 + 0.1 * R(t, T.montazer3, T.l4, lin)} /></g><g transform="translate(130 1210)"><Candle t={t} h={150} stick={false} /></g></Pl>
  </Stage>
);
/* ---------- 4: 1659, the marquis ---------- */
const cM1 = (t: number) => mcam(t, T.l4 - 0.05, T.l4 + 1.3, at(FRC, 1.08, 640), at(PARIS, 1.65, 620));
const YearUnder: React.FC<S> = ({ t }) => <MapBox c={cM1(t)} />;
const YearMap: React.FC<S> = ({ t }) => {
  const c = cM1(t), p = toS(c, PARIS), k = R(t, T.marki4 - 0.12, T.marki4 + 0.3, outC);
  return (
    <g>
      <Pin p={p} t={t} big k={R(t, T.l4 + 0.5, T.l4 + 0.9)} />
      <text x={p[0]} y={p[1] - 44} textAnchor="middle" fontFamily="Vazirmatn" fontWeight={900} fontSize={58} fill="#FFF4D6" stroke="#140903" strokeWidth={12} paintOrder="stroke" opacity={R(t, T.l4 + 0.6, T.l4 + 0.9)}>پاریس</text>
      <Year y={330} k={R(t, T.sal4 - 0.05, T.sal4 + 0.3, outC)}>۱۶۵۹</Year>
      <Card id="marki" x={540} y={1010} w={430} h={560} k={k} plate="مارکی دو لانژه"><G x={-6} y={44} s={0.84}><Finery f={{ ...live(t, 3), smile: 0.6, brow: 0.35, look: [0.15, 0] }} /></G></Card>
    </g>
  );
};
const Salon: React.FC<S> = ({ t }) => {
  const u = R(t, T.ashraf - 0.1, T.l5, lin), s = lerp(0.8, 0.94, u), fz = 1 + 1.6 * R(t, T.khanuma, T.ghash);
  const fall = (a: number) => { const q = cl((t - a) / 0.75); return q * q * (3 - 2 * q); };
  const f1 = fall(T.ghash), f2 = fall(T.ghash + 0.3), f3 = fall(T.ghash + 0.52);
  const lady = (x: number, sc: number, look: number, fallR: number, q: number, sd: number, gown: string, hair: string, fan: string) => (
    <G x={x} y={FY + 30} s={sc} r={fallR * q}><Lady gown={gown} hair={hair} under={C.gold} f={{ ...live(t, sd), look: [look, -0.1], blink: q > 0.05 ? 1 : 0, brow: 0.8, wide: 0.4, smile: 0.7, tilt: 4 * Math.sign(look) }} hL={[-60, -540]} hR={[96, -660]} kR="grip" pR={<g transform={`translate(0 30) rotate(${9 * Math.sin(t * 7 * fz + sd)}) scale(0.8)`}><Fan c={fan} /></g>} /></G>
  );
  return (
    <Stage cam={cam(t, [[T.ashraf, 540, 980, 1.0], [T.l5, 540, 940, 1.1]], lin)} light={{ ...DAY, x: 0.96, pool: [0.5, 0.42, 0.62], amb: 0.6 }}>
      <Wall off={0.6} c="#5E4A2C" wains={420}><Window night={0} /></Wall><Floor a="#8A5E38" b="#3A2214" /><Pool />
      <Pl off={0.16} lit>{lady(330, 0.88, 0.5, -84, f3, 6, "#46523A", "#8a5a34", "#8E1F2B")}</Pl>
      <Pl lit><G x={lerp(620, 560, u)} y={FY - 1100 * s + 14 * Math.abs(Math.sin(t * 5.2))} s={s} r={1.2 * Math.sin(t * 5.2)}><Finery legs f={{ ...live(t, 2), smile: 0.7, brow: 0.4, look: [lerp(-0.6, 0.6, R(t, T.khanuma, T.ghash)), 0] }} hL={[-236, 440]} hR={[210, 470]} kL="rest" kR="rest" /></G></Pl>
      <Pl off={-0.05} lit>{lady(120, 0.94, 0.8, -86, f1, 1, "#8A6430", "#6b3f22", "#5A2338")}</Pl>
      <Pl off={-0.05} lit>{lady(960, 0.94, -0.8, 86, f2, 4, "#7A2A2E", "#a5702f", "#46523A")}</Pl>
      <Shafts t={t} o={0.32} />
    </Stage>
  );
};
/* ---------- 5: certified healthy ---------- */
const Check: React.FC<S> = ({ t }) => {
  const op = 0.85 * R(t, T.moayene - 0.15, T.moayene + 0.12);
  return (
    <Stage cam={cam(t, [[T.l5, 540, 930, 1.06], [T.va5 + 0.1, 540, 900, 1.16]], lin)} light={{ ...DAY, x: 0.92, pool: [0.5, 0.4, 0.55], amb: 0.7 }}>
      <Wall off={0.5} c="#4B3A22" blur={3} /><Pool />
      <Pl lit><G x={540} y={760} s={1.22}><Shirt /><MarquisHead top="hair" f={{ look: [-0.75 + 1.5 * R(t, T.moayene + 0.25, T.moayene + 0.5), 0], open: op, brow: 0.9, wide: 0.5, smile: -0.1 }} /></G></Pl>
      <Pl lit><G x={120} y={690} s={1.12} r={8}><Doc v={2} f={{ ...live(t, 1), look: [0.95, 0.15], frown: 0.6, smile: -0.2 }} hL={[-90, 430]} hR={[196, 360]} kR="grip" /></G></Pl>
      <Pl lit><G x={985} y={700} s={1.12} r={-8}><Doc v={1} specs f={{ ...live(t, 5), look: [-0.95, 0.1], brow: 0.8, wide: 0.3 }} hL={[-268, 150]} hR={[80, 430]} kL="grip" bL={1} pL={<g transform="translate(-10 -150) rotate(-6)"><Magnifier /></g>} /></G></Pl>
      <Pl lit><Vol d="M-100,1330 H1200 V2000 H-100 Z" c={C.wood} pat="grain" po={0.9} dp={12} /></Pl>
    </Stage>
  );
};
/* a certificate and one rubber-stamp blow: «سالم» first, «باطل» later, same picture */
const Cert: React.FC<{ t: number; a: number; b: number; hit: number; title: string; lines: string[]; stamp: string; c: string; night?: boolean }> = ({ t, a, b, hit, title, lines, stamp, c, night }) => {
  const k = R(t, hit - 0.09, hit + 0.02, (x) => x * x), shk = t > hit ? 7 * Math.exp(-(t - hit) * 16) : 0;
  return (
    <Stage cam={{ ...cam(t, [[a, 540, 940, 1.0], [b, 540, 920, 1.09]], lin), r: -1 }} light={lit({ ...(night ? NIGHT : DAY), x: 0.88, y: 0.2, pool: [0.5, 0.42, 0.55], amb: 0.78 }, t)}>
      <Pl><rect x={-200} y={-200} width={1480} height={2320} fill={C.wood} /><g transform="translate(-100 -200) scale(1.7)"><rect width={900} height={1500} fill="url(#grain)" /></g></Pl><Pool />
      <Pl lit><g transform={`translate(0 ${shk})`}><rect x={150} y={330} width={800} height={1010} fill="#000" opacity={0.42} /><Vol d="M132,306 L520,300 L934,310 L940,820 L930,1306 L520,1312 L128,1302 L124,800 Z" c={C.paper} dp={14} sh={0.05}><path d="M124,640 L940,634 M124,970 L940,964" stroke="#8d6f3c" strokeWidth={6} opacity={0.26} /></Vol><path d="M172,350 H892 V1262 H172 Z" fill="none" stroke="#8C6A35" strokeWidth={7} /><path d="M188,366 H876 V1246 H188 Z" fill="none" stroke="#8C6A35" strokeWidth={3} />
        <g fontFamily="Nastaliq" fill="#23120a" direction="rtl" textAnchor="middle"><text x={532} y={530} fontSize={92}>{title}</text>{lines.map((l, i) => <text key={l} x={532} y={720 + i * 135} fontSize={62} opacity={0.9}>{l}</text>)}</g><path d="M330,592 H734" stroke="#23120a" strokeWidth={4} opacity={0.6} />
        {k > 0 && <g transform={`translate(532 1010) rotate(-11) scale(${lerp(1.7, 1, k)})`} opacity={k}><rect x={-270} y={-118} width={540} height={236} rx={26} fill="none" stroke={c} strokeWidth={17} opacity={0.88} /><rect x={-244} y={-92} width={488} height={184} rx={16} fill="none" stroke={c} strokeWidth={5} opacity={0.88} /><text y={52} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={156} fill={c} opacity={0.9}>{stamp}</text></g>}
      </g></Pl>
      {night && <Pl><g transform="translate(1000 210)"><Candle t={t} h={70} /></g></Pl>}
    </Stage>
  );
};
const CertOK: React.FC<S> = ({ t }) => <Cert t={t} a={T.va5} b={T.l6} hit={T.salem + 0.05} title="گواهی پزشکی" lines={["مارکی دو لانژه"]} stamp="سالم" c="#3F6B3A" />;
const Annul: React.FC<S> = ({ t }) => <Cert night t={t} a={T.ezdevaj} b={T.l13} hit={T.batel + 0.05} title="سند ازدواج" lines={["مارکی دو لانژه و همسرش"]} stamp="باطل" c="#A11D2A" />;
/* ---------- 6: go ahead, examine me ---------- */
const Boast: React.FC<S> = ({ t }) => {
  const k = R(t, T.goft, T.emtehan6 + 0.1, outC), q = R(t, T.emtehan6 - 0.1, T.emtehan6 + 0.35, outC);
  return (
    <Stage cam={cam(t, [[T.l6, 540, 900, 1.0], [T.l7, 540, 850, 1.16]], sm)} light={{ ...DAY, x: 0.94, pool: [0.52, 0.38, 0.55], amb: 0.72 }}>
      <Wall off={0.5} c="#4A2A20" blur={3} /><Pool />
      <Pl off={0.22} blur={3} lit>{[90, 540, 990].map((x, i) => <G key={x} x={x} y={730} s={0.86}><Doc robe={RR} v={i === 1 ? 2 : 1} f={{ look: [0, 0.1], brow: 0.5 }} /></G>)}<Bench y={1080} /></Pl>
      <Pl lit><G x={540} y={740} s={1.3}><Finery plume={lerp(0.6, 1, R(t, T.emtehan6 - 0.1, T.emtehan6 + 0.4))} f={{ ...live(t, 7), look: [0.1, -0.05], smile: 0.85, brow: 0.3 + 0.5 * k, open: talk(t, T.emtehan6, T.l7 - 0.3) * 0.8, tilt: -4 + 2 * k }} hL={[-250, 470]} hR={[lerp(150, 262, q), lerp(500, 330, q)]} kL="fist" kR={q > 0.3 ? "flat" : "rest"} bR={-1} rR={-40 * q} legs /></G></Pl>
      <Shafts t={t} o={0.26} />
    </Stage>
  );
};
/* ---------- 7: the news travels, the bets pile up ---------- */
const CITY: [number, number][] = [[3.06, 50.63], [1.1, 49.44], [-1.68, 48.11], [-1.55, 47.22], [-0.58, 44.84], [1.44, 43.6], [5.37, 43.3], [4.83, 45.76], [5.04, 47.32], [4.03, 49.26], [3.09, 45.78]].map(([a, b]) => pl(a, b));
const cBet = (t: number) => mcam(t, T.l7 - 0.05, T.l8, at(FRC, 1.12, 560), at(FRC, 1.2, 550), lin);
const BetsUnder: React.FC<S> = ({ t }) => <MapBox c={cBet(t)} />;
const Bets: React.FC<S> = ({ t }) => {
  const c = cBet(t), p = toS(c, PARIS), pk = R(t, T.va7 - 0.05, T.va7 + 0.35, outC);
  const n = (j: number, max: number) => max * R(t, T.va7 + 0.35 + j * 0.12, T.l8 - 0.15, lin);
  return (
    <g>
      {CITY.map((q, i) => { const e = toS(c, q), k = R(t, T.pichid - 0.12 + i * 0.045, T.pichid + 0.35 + i * 0.045), mx = (p[0] + e[0]) / 2 + (e[1] - p[1]) * 0.18, my = (p[1] + e[1]) / 2 - (e[0] - p[0]) * 0.18; return k <= 0 ? null : <g key={i}><path d={`M${p[0]},${p[1]} Q${mx},${my} ${e[0]},${e[1]}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} fill="none" stroke="#FFC25E" strokeWidth={16} opacity={0.24} /><path d={`M${p[0]},${p[1]} Q${mx},${my} ${e[0]},${e[1]}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} fill="none" stroke="#FFF1CC" strokeWidth={5} /><circle cx={e[0]} cy={e[1]} r={11 * R(t, T.pichid + 0.3 + i * 0.045, T.pichid + 0.5 + i * 0.045)} fill="#FFF4D6" stroke="#7a4610" strokeWidth={3} /></g>; })}
      <Pin p={p} t={t} big />
      <g transform={`translate(540 ${1110 + (1 - pk) * 80})`} opacity={pk}>
        <rect x={-440} y={-230} width={880} height={470} rx={26} fill="#160C06" opacity={0.94} /><rect x={-440} y={-230} width={880} height={470} rx={26} fill="none" stroke="url(#goldG)" strokeWidth={6} /><path d="M0,-200 V210" stroke="#C99A45" strokeWidth={4} opacity={0.7} />
        {([[220, "می‌تونه", 1, 3], [-220, "نمی‌تونه", 0, 5]] as const).map(([x, w, j, sd]) => <g key={w} transform={`translate(${x} 0)`}><text y={204} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={60} fill={j ? "#FFE2A6" : "#F5A582"}>{w}</text>{[-118, 0, 118].map((dx, i) => <g key={dx} transform={`translate(${dx} ${108 + (i === 1 ? 10 : 0)})`}><CoinStack n={n(i, (j ? [9, 13, 10] : [11, 8, 12])[i])} seed={sd + i} /></g>)}</g>)}
      </g>
    </g>
  );
};
/* ---------- 8-11: the bed ---------- */
const hf = (t: number): F => ({ ...live(t, 3), look: [0, 0.25], brow: 0.7, wide: 0.5, smile: 0.1 });
const BedIn: React.FC<S> = ({ t }) => {
  const u = R(t, T.l8 - 0.1, T.takht8 - 0.02, (x) => x * x);
  return <Master t={t} day cam={cam(t, [[T.l8, 520, 960, 1.0], [T.l9, 512, 900, 1.12]], lin)} light={DAY} candle={250} m={{ dy: lerp(-210, 0, u) + 12 * Math.exp(-Math.max(0, t - T.takht8) * 9) * (u >= 1 ? 1 : 0), f: { ...hf(t), smile: lerp(0.7, 0.1, R(t, T.takht8 + 0.1, T.takht8 + 0.35)) }, arms: { ...flat } }} w={{ f: { ...live(t, 1), look: [-0.7 * (1 - R(t, T.takht8 + 0.15, T.takht8 + 0.4)), 0.1], blink: 0.25, smile: -0.3 }, arms: flat }} />;
};
const FeetS: React.FC<S> = ({ t }) => <Feet t={t} cam={cam(t, [[T.l9, 540, 960, 1.0], [HIM0, 540, 930, 1.07]], lin)} />;
const HimS: React.FC<S> = ({ t }) => <Him t={t} cam={cam(t, [[HIM0, 520, 950, 1.0], [T.l10, 510, 930, 1.05]], lin)} look={kf(t, [[HIM0 + 0.12, -0.85], [HIM0 + 0.24, 0.85], [HIM0 + 0.44, 0.85], [HIM0 + 0.56, -0.85]])} />;
const AboveS: React.FC<S> = ({ t }) => <Above t={t} cam={{ ...cam(t, [[T.l10, 540, 960, 1.12], [REP0, 540, 960, 1.0]], lin), r: kf(t, [[T.l10, -1.5], [REP0, 1]]) }} />;
const Rep0: React.FC<S> = ({ t }) => <Report t={t} cam={cam(t, [[REP0, 540, 960, 1.0], [NIGHT0, 540, 985, 1.06]], lin)} k={0} sand={lerp(0.8, 0.86, R(t, REP0, NIGHT0, lin))} candle={95} night />;
const Rep1: React.FC<S> = ({ t }) => <Report t={t} cam={cam(t, [[REP1, 540, 985, 1.04], [T.ezdevaj + 0.1, 520, 1010, 1.12]], lin)} k={1} ink={R(t, REP1 + 0.02, REP1 + 0.5, lin)} away={R(t, REP1 + 0.5, REP1 + 0.85)} seal={R(t, REP1 + 0.66, REP1 + 0.8, outC)} sand={1} candle={40} night />;
const NightBed: React.FC<S> = ({ t }) => {
  const up = R(t, T.boland - 0.06, T.boland + 0.42, outC), hid = t > T.boland + 0.12, z = cam(t, [[NIGHT0, 520, 960, 1.0], [T.boland - 0.1, 516, 930, 1.05], [T.boland + 0.5, 500, 840, 1.24], [HER0, 500, 825, 1.3]]);
  return (
    <Master t={t} hide={hid} cam={z} light={lit({ ...NIGHT, pool: [lerp(0.6, 0.62, up), lerp(0.46, 0.38, up), 0.44], amb: lerp(0.95, 0.86, up) }, t)} candle={lerp(62, 48, up)}
      docs={[{ v: 2, x: 132, y: 34, tilt: lerp(-25, 4, R(t, T.boland + 0.08, T.boland + 0.3)) }, { v: 1, x: 512, y: 90 * up }, { v: 0, x: 896, y: 26, tilt: lerp(21, -6, R(t, T.boland + 0.14, T.boland + 0.36)) }]}
      m={{ dy: hid ? 84 : 84 * R(t, T.boland - 0.02, T.boland + 0.12), f: { ...live(t, 4), look: [0.8 * up, lerp(0.25, -0.3, up)], brow: lerp(0.5, 0.9, up), wide: lerp(0.3, 0.8, up), smile: -0.1 }, arms: flat }}
      w={up > 0.02 ? { dy: -176 * up, f: { look: [0, 0.15], open: t > T.sedaye - 0.05 ? 0.35 + 1.2 * talk(t, T.sedaye - 0.05, T.didin) : 0.12, brow: 0.9, wide: 0.35, tilt: -4 }, arms: { hL: [lerp(-120, -330, up), lerp(400, 300, up)], hR: [lerp(120, 300, up), lerp(400, 250, up)], kL: "flat", kR: "flat", rL: 40, rR: -40, bL: -1, bR: 1 } }
        : { f: { ...live(t, 2), look: [0.35 * Math.sin(t * 3), 0.9], blink: 0.4, smile: 0.05, tilt: 3 }, arms: { hL: [-118, 372], hR: [118, 372], kL: "none", kR: "none" }, over: <g transform="translate(0 344) scale(0.74 0.8)"><Book />{[-1, 1].map((s) => <g key={s} transform={`translate(${s * 236} 66) rotate(${s * 160}) scale(1.35)`}><Hand k="fist" s={s} /></g>)}</g> }} />
  );
};
const HerS: React.FC<S> = ({ t }) => <Her t={t} open={0.9 * talk(t, T.didin, T.goftam + 0.36)} cam={cam(t, [[HER0, 560, 900, 1.0], [REP1, 575, 850, 1.1]], lin)} />;
/* ---------- 13: the sentence ---------- */
const Sentence: React.FC<S> = ({ t }) => {
  const g = R(t, T.dad - 0.1, T.dad + 0.6, outC), wag = R(t, T.hagh - 0.35, T.hagh - 0.05, outC), w = wag * Math.sin((t - T.hagh) * 11) * 11;
  return (
    <Stage cam={cam(t, [[T.l13, 540, 930, 1.0], [T.l14, 540, 880, 1.1]], sm)} light={{ ...DAY, x: 0.08, pool: [0.5, 0.36, 0.55], amb: 0.74 }}>
      <Wall off={0.5} c="#4A2A20" /><Pool />
      <Pl off={0.12} lit>{[110, 970].map((x, i) => <G key={x} x={x} y={720} s={0.92}><Doc robe={RR} v={1} f={{ ...live(t, i + 2), look: [0, 0.4], frown: 0.4, smile: -0.3 }} /></G>)}</Pl>
      <Pl lit><G x={540} y={600} s={1.22}><Doc robe={RR} v={2} f={{ ...live(t, 5), look: [0, 0.35], frown: 0.8, brow: 0.2, smile: -0.4, open: 0.8 * talk(t, T.hagh - 0.4, T.l14 - 0.1) }} hL={[lerp(-90, -236, wag), lerp(400, 118, wag)]} hR={[150, 420]} kL="none" pL={<g transform={`rotate(${w})`}><Point /></g>} /></G></Pl>
      <Pl lit><Bench y={1090} /></Pl>
      <Pl lit off={-0.03}><G x={lerp(720, 610, g)} y={lerp(980, 1090, g)} s={lerp(0.35, 1.02, g)} r={lerp(14, 3, g)}><Decree /></G></Pl>
    </Stage>
  );
};
/* ---------- 14: he takes it, reads it, and marries ---------- */
const Reads: React.FC<S> = ({ t }) => {
  const up = R(t, T.khund + 0.3, T.khund + 0.45), sc = ((t - T.l14) * 1.7) % 1, take = R(t, T.l14 - 0.05, T.l14 + 0.5, outC);
  return (
    <Stage cam={cam(t, [[T.l14, 540, 900, 1.0], [T.va14, 540, 880, 1.07]], lin)} light={{ ...DAY, x: 0.08, pool: [0.5, 0.38, 0.56], amb: 0.72 }}>
      <Wall off={0.5} c="#4A2A20" blur={3} /><Floor /><Pool />
      <Pl lit><G x={540} y={740} s={1.22}><Finery legs plume={0.12} f={{ ...live(t, 5), blink: t > T.khund + 0.72 && t < T.khund + 0.84 ? 1 : 0, look: [lerp(lerp(0.75, -0.75, sc), 0, up), lerp(0.85, 0.02, up)], brow: 0.25, smile: 0, tilt: 0 }} hL={[-134, 500]} hR={[134, 500]} kL="fist" kR="fist" front={<G x={0} y={lerp(700, 452, take)} s={0.76}><Vol d="M-190,-250 L-40,-254 L110,-248 L190,-251 L193,-40 L188,130 L191,250 L30,253 L-120,248 L-190,251 L-193,60 L-188,-110 Z" c={C.paper} dp={10} sh={0.06}><path d="M-190,-84 L190,-80 M-190,88 L190,84" stroke="#8d6f3c" strokeWidth={5} opacity={0.3} /></Vol></G>} /></G></Pl>
    </Stage>
  );
};
const Wedding: React.FC<S> = ({ t }) => (
  <Stage cam={cam(t, [[T.va14, 540, 880, 1.07], [T.l15, 540, 880, 1.12]], lin)} light={{ ...DAY, x: 0.9, y: 0.12, key: "#FFDC96", pool: [0.5, 0.4, 0.66], amb: 0.45 }}>
    <Wall off={0.5} c="#8A744A" wains={0}><path d="M120,1640 V-60 C120,-520 960,-520 960,-60 V1640 Z" fill="#5d4a2a" /><path d="M170,1640 V-50 C170,-450 910,-450 910,-50 V1640 Z" fill="url(#skyD)" /><path d="M170,1640 V-50 C170,-450 910,-450 910,-50 V1640 Z" fill="url(#lead)" opacity={0.7} /><path d="M540,-350 V1640" stroke="#7d6740" strokeWidth={30} /></Wall><Floor a="#8A5E38" b="#3A2214" /><Pool />
    <Pl lit><G x={738} y={790 + 930 * 1.12} s={1.12}><Lady wreath gown="#E3D6B4" hair="#A9742F" under="#F1E3C0" iris="#5F7E8C" f={{ ...live(t, 8), look: [-0.5, 0], smile: 0.8, brow: 0.5 }} hL={[-40, -560]} hR={[44, -560]} kL="fist" kR="fist" pR={<g transform="translate(-40 -40)"><Bouquet /></g>} /></G></Pl>
    <Pl lit><G x={352} y={740} s={1.16}><Finery legs plume={lerp(0.12, 1, R(t, T.va14 + 0.1, T.va14 + 0.7))} f={{ blink: 0, look: [0, 0.02], brow: 0.25, smile: 0.35 * R(t, T.va14 + 0.45, T.va14 + 0.7), tilt: 0 }} hL={[-150, 500]} hR={[180, 470]} kL="rest" kR="rest" /></G></Pl>
    <Shafts t={t} o={0.4} />
  </Stage>
);
/* ---------- 15-17: seven children; and then the examiners walk in ---------- */
const KIDS: [number, number, number][] = [[-238, 60, 0.5], [6, 74, 0.47], [240, 56, 0.5], [-280, 236, 0.5], [-94, 250, 0.52], [96, 246, 0.5], [282, 240, 0.52]];
const Family: React.FC<S> = ({ t }) => {
  const kt = (i: number) => lerp(T.saheb - 0.05, T.bache + 0.12, i / 6), n = KIDS.filter((_, i) => t > kt(i)).length;
  const inn = R(t, T.l17 - 0.05, T.mamura + 0.1, outC), scared = R(t, T.mamura - 0.05, T.mamura + 0.25), sink = R(t, T.nemitunest, T.nemitunest + 0.45);
  const c = cam(t, [[T.l15, 540, 930, 1.0], [T.bache + 0.2, 540, 920, 1.05], [T.l16 - 0.05, 540, 910, 1.06], [T.l16 + 0.5, 420, 640, 1.75], [T.l17 - 0.1, 420, 636, 1.82], [T.l17 + 0.45, 540, 950, 1.0], [T.nemitunest - 0.12, 540, 945, 1.02], [T.nemitunest + 0.4, 440, 760, 1.5], [T.l18, 440, 750, 1.56]]);
  return (
    <Stage cam={c} light={{ ...DAY, x: 0.08, pool: [0.5, 0.4, 0.6], amb: 0.66 }}>
      <Floor o1={0.02} /><Wall off={0} c="#4B3A22" /><Pool />
      <Pl><Frame x={540} y={712} w={780} h={940} id="fam" bg="#4A3326" plate={<g transform="translate(0 536)"><rect x={-86} y={-46} width={172} height={92} rx={12} fill="url(#goldG)" stroke="#3d2408" strokeWidth={5} /><text y={27} textAnchor="middle" fontFamily="Vazirmatn" fontWeight={900} fontSize={76} fill="#2b1608">{"۰۱۲۳۴۵۶۷"[n]}</text></g>}>
        <G x={160} y={-236 + 930 * 0.68} s={0.68}><Lady gown="#8A6430" hair="#A9742F" iris="#5F7E8C" f={{ ...live(t, 2), look: [0, 0.05], smile: 0.7, brow: 0.3 }} /></G>
        <G x={-158} y={-176 + 70 * sink} s={0.76}><Finery plume={kf(t, [[T.l16, 0.7], [T.mitunest + 0.35, 1], [T.nemitunest - 0.02, 1], [T.nemitunest + 0.5, 0]])} sweat={scared} f={{ ...live(t, 5), look: [0, lerp(0, 0.35, scared)], smile: lerp(kf(t, [[T.l16, 0.4], [T.mitunest + 0.2, 0.95]]), -0.55, scared), brow: lerp(0.25, 1, scared), wide: 0.8 * scared, tilt: 0 }} /></G>
        {KIDS.map(([x, y, s], i) => { const k = R(t, kt(i), kt(i) + 0.16, outC); return k <= 0 ? null : <g key={i} opacity={cl(k * 2)}><G x={x} y={y + (1 - k) * 90} s={s}><Kid i={i} f={{ ...live(t, i * 1.3 + 2), look: [0, 0.05], smile: 0.35, brow: 0.2 }} /></G></g>; })}
      </Frame></Pl>
      {inn > 0 && ([[150, 2, 0], [530, 1, 0.12], [910, 0, 0.24]] as const).map(([x, v, d]) => <Pl key={x} lit off={-0.05}><G x={x} y={lerp(2100, 1590, R(t, T.l17 - 0.05 + d, T.l17 + 0.55 + d, outC))} s={0.95}><DocBack v={v} tilt={2 * Math.sin(t * 1.5 + x)} /></G></Pl>)}
    </Stage>
  );
};
/* ---------- 18: 1677, the end of the exam ---------- */
const cM2 = (t: number) => mcam(t, T.l18 - 0.05, T.kollan + 0.4, at(PARIS, 1.3, 760), at(PARIS, 1.62, 780));
const EndUnder: React.FC<S> = ({ t }) => <MapBox c={cM2(t)} />;
const EndMap: React.FC<S> = ({ t }) => {
  const p = toS(cM2(t), PARIS), k = R(t, T.dadgah18 - 0.1, T.dadgah18 + 0.25, outC);
  return (
    <g><Pin p={p} t={t} big /><Year y={420} k={R(t, T.sal18 - 0.05, T.sal18 + 0.3, outC)}>۱۶۷۷</Year>
      {k > 0 && <g transform={`translate(${p[0]} ${p[1] + 130 + (1 - k) * 40})`} opacity={k}><path d="M0,-52 V-96" stroke="#FFE2A6" strokeWidth={6} /><rect x={-226} y={-54} width={452} height={112} rx={18} fill="#1A0F06" stroke="url(#goldG)" strokeWidth={6} /><text y={22} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={60} fill="#FFE2A6">دادگاه پاریس</text></g>}</g>
  );
};
const EndBed: React.FC<S> = ({ t }) => {
  const k = R(t, T.basat, T.jam + 0.25, io), dark = R(t, T.jam + 0.2, T.l19 + 0.05);
  return <g><Master t={t} cam={cam(t, [[T.kollan, 520, 950, 1.06], [T.l19, 520, 960, 1.0]], lin)} light={lit({ ...NIGHT, k: 1 - 0.5 * dark }, t)} candle={34} shut={Math.max(0.001, k)} docs={[]}
    front={<Pl lit off={-0.04}>{[150, 520, 890].map((x, i) => <G key={x} x={x} y={1400} s={0.94} r={[-3, 2, 0][i]}><Chair /></G>)}</Pl>} /><rect width={SW} height={SH} fill="#0A0402" opacity={0.55 * dark} /></g>;
};
/* ---------- 19: follow ---------- */
const cM3 = (t: number) => mcam(t, T.l19 - 0.05, TOTAL, at(FRC, 1.32, 600), at(FRC, 1.12, 570), sm);
const CtaUnder: React.FC<S> = ({ t }) => <MapBox c={cM3(t)} />;
const Cta: React.FC<S> = ({ t }) => {
  const k = R(t, T.l19 + 0.05, T.l19 + 0.45, outC), b = R(t, T.pejamo - 0.25, T.pejamo + 0.1, outC), tap = t > T.donbal && t < T.donbal + 0.3 ? Math.sin(((t - T.donbal) / 0.3) * Math.PI) : 0, done = t > T.donbal + 0.16, h = R(t, T.pejamo, T.donbal - 0.02);
  return (
    <g>
      <Card id="cta" x={540} y={760} w={470} h={620} k={k}><G x={-6} y={44} s={0.92}><Finery plume={lerp(0.55, 1, R(t, T.donbal + 0.1, T.donbal + 0.5))} f={{ ...live(t, 3), look: [0, done ? 0.25 : 0], smile: done ? 0.95 : 0.55, brow: done ? 0.8 : 0.3 }} hL={[-200, 480]} hR={[200, 480]} /></G></Card>
      {b > 0 && <g opacity={b} transform={`translate(540 1222) scale(${lerp(0.84, 1.1, b) * (1 - 0.07 * tap)})`}><Vol d={rr(-215, -58, 430, 116, 58)} c={done ? "#F4EBD4" : "#C9862E"} dp={6} sh={0.06} /><text x={0} y={20} textAnchor="middle" direction="rtl" fontFamily="Vazirmatn" fontWeight={900} fontSize={56} fill="#231008">{done ? "دنبال شد ✓" : "دنبال کن"}</text></g>}
      {b > 0 && t < T.donbal + 0.95 && <g transform={`translate(${lerp(900, 706, h)} ${lerp(1340, 1262, h) - 10 * tap}) rotate(-64)`} opacity={b * (1 - R(t, T.donbal + 0.55, T.donbal + 0.9))}><Vol d={limb(190, 25, 26, 34)} c={C.skin} dp={5} sh={0.07} /><path d="M-13,-14 Q0,-28 13,-14 L12,8 Q0,16 -12,8 Z" fill="#F3D3BC" stroke={shade(C.skin, -0.4)} strokeWidth={2} /></g>}
    </g>
  );
};

/* ---------- captions: one-line phrases, the spoken word in yellow ---------- */
type Chunk = { s: number; e: number; words: Wd[] };
const bare = (w: string) => w.replace(/[«»!؟?،؛.,:…\u064B-\u0652]/g, "");
const LEAD = new Set(["از", "که", "به", "تا", "یه", "تو", "و", "پس", "با", "سر", "این", "اگه", "باید", "دیگه", "حق", "نوبت", "سال", "هفت", "براش", "صاحب", "زن", "جلوی", "منتظر", "تنها", "شما", "مأمورای", "فکتای", "اون"].map(bare));
const TAIL = new Set(["رو", "بود", "کن", "کرد", "کرده", "شد", "بودن", "دو", "لانژه", "هم", "کنن", "داری", "گرفت", "می‌کردن", "بچه", "دستش", "ازدواجشون"].map(bare));
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (let si = 0; si <= 19; si++) {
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
  out.forEach((c, i) => { const n = out[i + 1]; c.e = n ? Math.min(n.s - 0.03, c.e + 0.35) : c.e + 0.6; for (const q of [HIM0, REP0, REP1]) if (c.s < q && c.e > q - 0.02) c.e = q - 0.02; });
  return out;
})();
const EDGE = "0 0 22px rgba(0,0,0,.75), 0 5px 0 #140903, 4px 0 0 #140903, -4px 0 0 #140903, 0 -4px 0 #140903, 3px 3px 0 #140903, -3px 3px 0 #140903, 3px -3px 0 #140903, -3px -3px 0 #140903";
const Captions: React.FC<S> = ({ t }) => {
  const c = CHUNKS.find((x) => t >= x.s - 0.05 && t < x.e);
  if (!c) return null;
  const k = c.s < 0.1 ? 1 : R(t, c.s - 0.05, c.s + 0.08), n = c.words.reduce((q, x) => q + bare(x.w).length + 1, -1), size = n > 17 ? Math.round((84 * 17) / n) : 84;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 30, right: 30, top: 1398, textAlign: "center", fontFamily: "Vazirmatn", fontWeight: 900, fontSize: size, lineHeight: 1.4, whiteSpace: "nowrap", transform: `scale(${lerp(0.94, 1, k)})`, opacity: k }}>
      {c.words.map((w, j) => { const on = t >= w.s - 0.03 && (j === c.words.length - 1 || t < c.words[j + 1].s - 0.03); return <React.Fragment key={j}>{j > 0 && " "}<span style={{ color: on ? "#FFD23F" : "#fff", textShadow: EDGE }}>{w.w.replace(/[«»؛:]/g, "").replace(/[،.…]+$/, "")}</span></React.Fragment>; })}
    </div>
  );
};

/* ---------- the cut list ---------- */
type Cut = [number, React.FC<S>, string, { under?: React.FC<S>; over?: React.FC<S> }?];
const CUTS: Cut[] = [
  [0, Open, "Open", { under: OpenUnder }], [T.bayad - 0.05, Court, "Court", { over: CourtOver }], [T.l1 - 0.05, Exam, "Exam"], [T.l2 - 0.05, BedYou, "BedYou"], [T.montazer3 - 0.05, Panel, "Panel"],
  [T.l4 - 0.05, YearMap, "Year", { under: YearUnder }], [T.ashraf - 0.05, Salon, "Salon"], [T.l5 - 0.05, Check, "Check"], [T.va5 - 0.02, CertOK, "CertOK"], [T.l6 - 0.05, Boast, "Boast"], [T.l7 - 0.05, Bets, "Bets", { under: BetsUnder }],
  [T.l8 - 0.05, BedIn, "BedIn"], [T.l9 - 0.05, FeetS, "Feet"], [HIM0, HimS, "Him"], [T.l10 - 0.05, AboveS, "Above"], [REP0, Rep0, "Rep0"], [NIGHT0, NightBed, "Night"], [HER0, HerS, "Her"], [REP1, Rep1, "Rep1"],
  [T.ezdevaj + 0.1, Annul, "Annul"], [T.l13 - 0.05, Sentence, "Sentence"], [T.l14 - 0.05, Reads, "Reads"], [T.va14 - 0.04, Wedding, "Wedding"], [T.l15 - 0.04, Family, "Family"],
  [T.l18 - 0.05, EndMap, "EndMap", { under: EndUnder }], [T.kollan + 0.1, EndBed, "EndBed"], [T.l19 - 0.04, Cta, "Cta", { under: CtaUnder }],
];
export const CUT_TIMES = CUTS.map((c) => [c[2], +c[0].toFixed(2)]);
export const V94Frame: React.FC<S> = ({ t }) => {
  let i = CUTS.length - 1;
  while (i > 0 && t < CUTS[i][0]) i--;
  const [, Sc, , ex] = CUTS[i], U = ex?.under, O = ex?.over;
  return (
    <div style={{ position: "absolute", inset: 0, width: SW, height: SH, overflow: "hidden", background: "#0E0704" }}>
      {U && <U t={t} />}
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ position: "absolute", left: 0, top: 0, filter: "contrast(1.06) saturate(1.08) brightness(1.1)" }}><Defs /><Sc t={t} /></svg>
      {O && <O t={t} />}
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ position: "absolute", left: 0, top: 0 }}><defs><radialGradient id="vg2" cx="0.5" cy="0.46" r="0.78"><stop offset="0.42" stopColor="#0A0402" stopOpacity={0} /><stop offset="0.78" stopColor="#0A0402" stopOpacity={0.42} /><stop offset="1" stopColor="#0A0402" stopOpacity={0.86} /></radialGradient><linearGradient id="cs2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0402" stopOpacity={0} /><stop offset="0.5" stopColor="#0A0402" stopOpacity={0.45} /><stop offset="1" stopColor="#0A0402" stopOpacity={0} /></linearGradient></defs>
        <rect width={SW} height={SH} fill="url(#vg2)" opacity={0.5} /><rect y={1290} width={SW} height={360} fill="url(#cs2)" opacity={0.65} /></svg>
      <Captions t={t} />
    </div>
  );
};
void ell; void LINEN; void Arms;
