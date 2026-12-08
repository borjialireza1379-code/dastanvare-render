import React from "react";
import { AbsoluteFill } from "remotion";
import { K, Ink, Fill, Part, FinishDefs, FinishTop } from "./ink";
import type { Pt } from "./ink";
import { FPS, SW, SH, FA_UI, cl, lerp, ramp, OUT, IO, SOFT, LIN, LINES, S, E, Wn, C, scr, FA_SEP } from "./base";
import type { Cam, LL } from "./base";
import { Babak, Caliph, Court, Bedroom, Blanket, Blade, Shot3, SMEAR_LOCAL, T_MALID0, spring, blink } from "./Hook";
import type { Ex } from "./Hook";
import { Afshin, Sahl, Soldier, Villager, Executioner, Elephant, Arm } from "./cast";
import type { ArmPose } from "./cast";
import { ThroneRoom, Throne, Fortress, MountainTop, Hall, Valley, Prison, BarsFront, ScrollT, CoinPile, Wanted, AltarT, Candle } from "./sets";
import { BloodSmear } from "./parts";

// v70 inked scenes for lines 4–30 + the toon figures that stand on the map. Every time hangs on a narration word.

/* ---------- word times ---------- */
const W = Wn;
const T_BABAK4 = W(4, "بابک"), T_MARDOM = W(4, "مردم"), T_JAM = W(4, "جمع"), T_SORKH = W(4, "سرخ"), T_SJ = W(5, "سرخ‌جامگان");
const T_GHALE = W(6, "قلعه"), T_SAKHRE = W(6, "صخره"), T_BAZ = W(6, "بذ"), T_RAH = W(6, "راه");
const T_MAMUN7 = W(7, "مأمون"), T_LASH7 = W(7, "لشکر");
const T_MORD10 = W(10, "مرد"), T_VASIAT = W(10, "وصیتش"), T_MOTASEM10 = W(10, "معتصم"), T_KAR = W(10, "کار");
const T_837 = W(14, "۸۳۷"), T_SOGHUT = W(14, "سقوط");
const T_BOLAND = W(16, "بلند"), T_KHOSH = W(16, "خوش‌آمد"), T_SOFRE = W(16, "سفره"), T_SHAB17 = W(17, "شب"), T_PEYK = W(17, "پیک");
const T_ZENDE = W(18, "زنده"), T_DO = W(18, "دو"), T_DERHAM = W(18, "درهم");
const T_SHEKAR = W(19, "شکار"), T_SARBAZ = W(19, "سربازای"), T_MONT = W(19, "منتظرش");
const T_MANO = W(20, "منو"), T_FOROKHTI = W(20, "فروختی"), T_AGE = W(20, "اگه"), T_BISH = W(20, "بیشتر");
const T_FIL = W(22, "فیل"), T_HAME = W(22, "همه");
const T_CHESHM = W(23, "چشم"), T_JALLAD = W(23, "جلاد"), T_BORID = W(23, "برید");
const T_MALID24 = W(24, "مالید");
const T_KHOON25 = W(25, "خون"), T_ZARD = W(25, "زرد"), T_NEMI = W(25, "نمی‌خوام"), T_KHALIFE25 = W(25, "خلیفه"), T_TARS = W(25, "ترس");
const T_DOSAL = W(28, "دو"), T_HAMOONI = W(28, "همونی"), T_KHODESH = W(28, "خودش"), T_ZENDAN = W(28, "زندان");
const T_PENHOONI = W(29, "پنهونی"), T_AYIN = W(29, "آیین");
const T_GHAZA = W(30, "غذا"), T_MORD30 = W(30, "مرد");

/* ---------- helpers ---------- */
// put a full-body figure by its feet (local feet ≈ (500, 1890))
const feet = (x: number, y: number, s: number, rot = 0, flip = false) => `translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s}) translate(-500 -1890)`;
const face = (x: number, y: number, s: number, rot = 0) => `translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-500 -480)`;
const cam = (s: number, x = 540, y = 960) => `translate(${x} ${y}) scale(${s}) translate(-540 -960)`;
const wave = (t: number, k = 0) => Math.sin(t * 7 + k);
const BX = (o: Partial<Ex> = {}): Ex => ({ brow: 0.3, open: 1, look: [0, 0], mouth: "line", ...o });
const Tag: React.FC<{ x: number; y: number; k: number; name: string; sub?: string; red?: boolean }> = ({ x, y, k, name, sub, red }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k} transform={`translate(${x} ${y}) rotate(-1.5) scale(${0.9 + 0.1 * k})`}>
      <Part p={[[-300, -70], [300, -74], [306, sub ? 92 : 56], [-296, sub ? 96 : 60]]} c={K.cream} s={4001} w={6} />
      <text x={0} y={sub ? 6 : 22} textAnchor="middle" direction="rtl" fontFamily="Estedad" fontWeight={900} fontSize={68} fill={red ? K.red : K.ink}>{name}</text>
      {sub && <text x={0} y={66} textAnchor="middle" direction="rtl" fontFamily={FA_UI} fontWeight={700} fontSize={34} fill={K.fine}>{sub}</text>}
    </g>
  );
};
const tagK = (t: number, a: number, b: number) => Math.min(ramp(t, a, a + 0.25, OUT), 1 - ramp(t, b - 0.2, b, IO));

/* ======================================================================================= */
/* L4–L5: Babak on the rock gathers the villages; their clothes turn red                    */
/* ======================================================================================= */
const VIL = Array.from({ length: 12 }, (_, i) => ({ side: i % 2 ? 1 : -1, x0: i % 2 ? 1250 + (i % 3) * 80 : -170 - (i % 3) * 80, x1: (i % 2 ? 660 : 420) + (i % 2 ? 1 : -1) * (Math.floor(i / 2) * 70), y: 1560 + (i % 4) * 70, d: (i % 6) * 0.12 }));
const Gather: React.FC<{ t: number }> = ({ t }) => {
  const shout = t > T_JAM - 0.1 && t < T_JAM + 0.5;
  const beckon = ramp(t, T_MARDOM - 0.15, T_MARDOM + 0.15);
  const armR: ArmPose = beckon > 0 ? [lerp(12, 150, beckon) + 12 * Math.sin(t * 9) * beckon, lerp(-8, 30, beckon), "open"] : [12, -8];
  const pull = ramp(t, S(5) - 0.1, S(5) + 0.9, IO);
  return (
    <g transform={cam(lerp(1.06, 0.9, pull), 540, lerp(980, 1000, pull))}>
      <MountainTop t={t} />
      {VIL.map((v, i) => {
        const u = ramp(t, T_MARDOM - 0.2 + v.d, T_JAM + 0.9 + v.d, SOFT);
        const red = t > T_SORKH - 0.1 + i * 0.05;
        const x = lerp(v.x0, v.x1, u);
        return (
          <g key={i} transform={feet(x, v.y, 0.2, 0, v.side > 0)}>
            <Villager s={5001 + i * 37} coat={red ? K.red : ["#c9b48a", "#8a6a4a", "#a8946a"][i % 3]} coatD={red ? K.redD : "#5e4a30"} capC={red ? K.red : "#6b5a40"} walk={u < 1 ? t * 1.6 : 0}
              armR={t > T_SJ ? [150 + 10 * wave(t, i), 10, "fist"] : [16, -6]} />
          </g>
        );
      })}
      <g transform={feet(540, 1420, 0.43)}>
        <Babak ex={BX({ brow: shout ? 1 : 0.4, mouth: shout ? "grin" : "line", look: [0, 0.2], open: blink(t, [T_BABAK4 + 0.6]) })} t={t} hat="cap" armR={armR} armL={[-14, 8]} />
      </g>
      {t > T_SJ - 0.2 && [[180, 1520], [900, 1540], [330, 1640], [760, 1650]].map(([x, y], i) => (
        <g key={`b${i}`} transform={`translate(${x} ${y - 900 * ramp(t, T_SJ - 0.2 + i * 0.08, T_SJ + 0.3 + i * 0.08) + 900}) `}>
          <Ink p={[[0, 0], [0, -420]]} w={10} s={5501 + i} c="#5a3a1e" taper={0.02} />
          <Part p={[[0, -420], [190 + 20 * wave(t, i), -400], [170 + 16 * wave(t, i + 1), -320], [200 + 20 * wave(t, i + 2), -240], [0, -260]]} c={K.red} s={5503 + i} w={4} />
        </g>
      ))}
      <Tag x={540} y={360} k={tagK(t, T_BABAK4 - 0.05, S(5) - 0.1)} name="بابک خرمدین" sub="کوه‌های آذربایجان" red />
      <Tag x={540} y={360} k={tagK(t, T_SJ - 0.05, S(6) + 0.3)} name="سرخ‌جامگان" sub="لباس سرخ، پرچم سرخ" red />
    </g>
  );
};

/* L6: the fortress on its rock, the narrow path */
const Badh: React.FC<{ t: number }> = ({ t }) => {
  const up = ramp(t, S(6) - 0.05, T_SAKHRE + 0.35, IO), down = ramp(t, T_RAH - 0.15, T_RAH + 0.55, IO);
  const ty = lerp(-1180, 40, up) + lerp(0, -900, down);
  return (
    <g transform={`translate(0 ${ty})`}>
      <Fortress t={t} climb={ramp(t, T_RAH, E(6) + 0.2, LIN)} />
      <Tag x={560} y={330} k={tagK(t, T_BAZ - 0.1, T_RAH)} name="قلعه‌ی بَذ" sub="بالای صخره" />
    </g>
  );
};

/* L7: Ma'mun sends an army */
const CaliphSeat: React.FC<{ t: number; ma: boolean; armR?: ArmPose; armL?: ArmPose; open?: number; shock?: number; mouth?: "o" | "smirk" | "shout"; grey?: number }> = ({ t, ma, armR = [20, -20], armL = [-20, 20], open = 1, shock = 0, mouth = "o", grey }) => (
  <g>
    <Part p={[[230, 1000], [210, 1400], [300, 1500], [700, 1500], [790, 1400], [770, 1000]]} c={K.black} s={4101} w={5} />
    <Part p={[[330, 1500], [320, 1560], [460, 1570], [460, 1500]]} c={K.gold} s={4103} w={4} />
    <Part p={[[540, 1500], [540, 1570], [680, 1560], [670, 1500]]} c={K.gold} s={4105} w={4} />
    <Caliph open={open} bags={ma ? 2 : 1} beard={ma ? 0.45 : 0.7} grey={grey ?? (ma ? 0.12 : 0)} shock={shock} t={t} noHands mouth={mouth} />
    <Arm sh={[320, 700]} pose={armL} c={K.black} s={4111} l1={200} l2={190} w={86} />
    <Arm sh={[680, 700]} pose={armR} c={K.black} s={4121} l1={200} l2={190} w={86} />
  </g>
);
const Mamun: React.FC<{ t: number }> = ({ t }) => {
  const point = ramp(t, T_LASH7 - 0.15, T_LASH7 + 0.1);
  return (
    <g transform={cam(lerp(1, 1.06, ramp(t, S(7) - 0.05, T_LASH7 + 0.3, LIN)))}>
      <ThroneRoom t={t} />
      <g transform="translate(540 1500) scale(0.95) translate(-500 -1500)"><Throne /></g>
      <g transform="translate(540 1500) scale(0.85) translate(-500 -1500)">
        <CaliphSeat t={t} ma armR={point > 0 ? [lerp(20, 120, point), lerp(-20, -30, point), "point"] : [20, -20]} mouth={point > 0.5 ? "shout" : "o"} shock={0.3} />
      </g>
      {[0, 1, 2].map((i) => <g key={i} transform={feet(lerp(-200, 1300, ramp(t, S(7) + i * 0.2, S(7) + 1.4 + i * 0.2, LIN)), 1860, 0.34)}><Soldier s={4201 + i * 97} t={t} walk={t * 1.8 + i * 0.3} banner={i === 1} /></g>)}
      <Tag x={540} y={330} k={tagK(t, T_MAMUN7 - 0.2, T_LASH7 + 0.4)} name="مأمون" sub="خلیفه‌ی عباسی" />
    </g>
  );
};

/* L10: Ma'mun dies; the will to Mu'tasim */
const Will: React.FC<{ t: number }> = ({ t }) => {
  const dead = ramp(t, T_MORD10 - 0.05, T_MORD10 + 0.4);
  const mo = ramp(t, T_MOTASEM10 - 0.2, T_MOTASEM10 + 0.2);
  const angry = t > T_KAR + 0.3;
  return (
    <g transform={cam(lerp(1, 1.08, ramp(t, S(10), E(10), LIN)))}>
      <Bedroom t={t} years={0.25} px={0} />
      <g transform="translate(400 1180) scale(0.72) translate(-500 -560)"><Caliph open={lerp(0.6, 0, dead)} bags={3} beard={0.5} grey={lerp(0.15, 0.5, dead)} shock={0} t={t} /></g>
      <Blanket />
      <g transform={`translate(${lerp(1240, 880, mo)} 1230) scale(0.66) translate(-500 -560)`} opacity={mo}>
        <CaliphSeat t={t} ma={false} armR={angry ? [160, 10, "fist"] : [20, -20]} armL={[-60, 40, "open"]} shock={t < T_KAR ? 0.9 : 0} mouth={angry ? "shout" : "o"} />
      </g>
      <g transform={`translate(600 ${lerp(1100, 860, ramp(t, T_VASIAT - 0.1, T_VASIAT + 0.5))}) scale(0.9)`} opacity={ramp(t, T_VASIAT - 0.15, T_VASIAT + 0.15)}>
        <ScrollT open={ramp(t, T_VASIAT, T_VASIAT + 0.6, IO)} write={ramp(t, T_KAR - 0.05, E(10) - 0.1, LIN)} line="کار بابک رو تموم کن!" />
      </g>
      <Tag x={540} y={330} k={tagK(t, S(10) - 0.05, T_MOTASEM10 - 0.1)} name="مأمون" sub="مرگ: ۸۳۳" />
      <Tag x={540} y={330} k={tagK(t, T_MOTASEM10 - 0.05, E(10) + 0.3)} name="معتصم" sub="برادر مأمون، خلیفه‌ی بعدی" />
    </g>
  );
};

/* L14: Badh falls (night): Afshin's men climb, the red flags go black, fire */
const Fall: React.FC<{ t: number }> = ({ t }) => {
  const fall = ramp(t, T_SOGHUT - 0.1, T_SOGHUT + 0.4);
  return (
    <g>
      <g transform={`translate(0 ${lerp(-500, -120, ramp(t, S(14) - 0.1, E(14), SOFT))}) ${cam(1.05)}`}>
        <Fortress t={t} night={1} fall={fall} climb={ramp(t, S(14), T_SOGHUT, LIN)} climbC={K.black} flags={fall > 0.5 ? "black" : "red"} />
      </g>
      <g transform={feet(860, 1960, 0.5)}><Afshin ex={{ brow: fall > 0.5 ? -0.3 : 0.6, open: 0.9, look: [-0.6, -0.5], mouth: fall > 0.5 ? "grin" : "smirk", browUp: 0.5 }} armL={[-150, -10, "point"]} /></g>
    </g>
  );
};

/* L16–L17: Sahl's welcome, the spread, then the messenger in the night */
const Welcome: React.FC<{ t: number }> = ({ t }) => {
  const rise = ramp(t, T_BOLAND - 0.1, T_BOLAND + 0.25, OUT) + spring(t, T_BOLAND + 0.25, 0.03);
  const open = ramp(t, T_KHOSH - 0.1, T_KHOSH + 0.2);
  const night = ramp(t, T_SHAB17 - 0.2, T_SHAB17 + 0.25, LIN);
  const pan = ramp(t, T_SHAB17 - 0.1, T_PEYK + 0.1, IO);
  const bx = lerp(1250, 780, ramp(t, S(16) - 0.1, T_BOLAND + 0.4, SOFT));
  const run = ramp(t, T_PEYK + 0.15, E(17) + 0.1, LIN);
  return (
    <g transform={`translate(${-260 * pan} 0)`}>
      <Hall t={t} night={night} food={ramp(t, T_SOFRE - 0.1, T_SOFRE + 0.7, LIN)} />
      {night < 0.5 && <g transform={feet(bx, 1560, 0.4, 0, true)}><Babak ex={BX({ mouth: open > 0.5 ? "smirk" : "line", look: [0.6, 0] })} t={t} hat="cap" walk={bx > 790 ? t * 1.6 : 0} armL={[-12, 8]} armR={[12, -8]} /></g>}
      <g transform={feet(lerp(400, 600, pan), lerp(1680, 1580, rise), 0.42)}>
        <Sahl ex={night > 0.5 ? { brow: -0.4, open: 0.6, look: [0.8, 0], mouth: "smirk", browUp: 0.8 } : { brow: -0.2, open: 0.9, look: [0.6, 0], mouth: open > 0.3 ? "grin" : "line" }}
          armL={night > 0.5 ? [-20, 10] : [lerp(-14, -120, open), lerp(8, -20, open), "open"]} armR={night > 0.5 ? [120, 60, "point"] : [lerp(14, 120, open), lerp(-8, 20, open), "open"]} />
      </g>
      {night > 0.3 && <g transform={feet(lerp(860, 1300, run), 1560, 0.34, 0, false)} opacity={night}><Villager s={4301} coat="#3a3a5a" coatD="#22223a" capC="#22223a" walk={run > 0 ? t * 2.4 : 0} /></g>}
      <Tag x={500} y={330} k={tagK(t, S(16) - 0.05, T_SOFRE + 0.3)} name="سهل بن سنباط" sub="شاهزاده‌ی ارمنی" />
      <Tag x={500} y={330} k={tagK(t, T_PEYK - 0.05, E(17) + 0.3)} name="پیک، به سمت افشین" />
    </g>
  );
};

/* L18: the caliph's reward: a wanted sheet, the silver piling up */
const Reward: React.FC<{ t: number }> = ({ t }) => {
  const coins = ramp(t, T_DO - 0.1, T_DERHAM + 0.6, SOFT);
  return (
    <g transform={cam(lerp(1, 1.05, ramp(t, S(18), E(18), LIN)))}>
      <ThroneRoom t={t} />
      <g transform="translate(540 1500) scale(0.6) translate(-500 -1500)"><Throne /><CaliphSeat t={t} ma={false} armR={[120, 20, "open"]} mouth="smirk" /></g>
      <g transform={`translate(540 ${lerp(1300, 760, ramp(t, S(18) - 0.1, S(18) + 0.4, OUT))})`}>
        <Wanted k={1} face={<Babak ex={BX({ brow: 0.8, look: [0, 0] })} t={t} hat="cap" />} />
        {t > T_ZENDE - 0.1 && <g transform={`translate(0 230) rotate(-8) scale(${lerp(1.6, 1, ramp(t, T_ZENDE - 0.1, T_ZENDE + 0.15))})`}><Part p={[[-170, -60], [170, -60], [170, 60], [-170, 60]]} c="none" s={4401} w={10} line={K.red} /><text x={0} y={30} textAnchor="middle" fontFamily="Estedad" fontWeight={900} fontSize={84} fill={K.red}>زنده</text></g>}
      </g>
      <g transform="translate(540 1720)"><CoinPile n={coins * 70} s={4411} /></g>
      {coins > 0.01 && <text x={540} y={1300} textAnchor="middle" direction="rtl" fontFamily="Estedad" fontWeight={900} fontSize={96} fill={K.cream} stroke={K.ink} strokeWidth={10} paintOrder="stroke">{FA_SEP(2000000 * coins)} درهم</text>}
    </g>
  );
};

/* L19: the hunt; soldiers rise from behind the rocks */
const Hunt: React.FC<{ t: number }> = ({ t }) => {
  const walkU = ramp(t, S(19), T_MONT, SOFT);
  const jump = ramp(t, T_MONT + 0.25, T_MONT + 0.55, OUT);
  const point = t > T_SHEKAR - 0.1 && t < T_SHEKAR + 0.8;
  return (
    <g transform={cam(lerp(1, 1.08, ramp(t, S(19), E(19), LIN)))}>
      <Valley t={t} peek={ramp(t, T_SARBAZ - 0.1, T_SARBAZ + 0.3)} jump={jump} />
      <g transform={feet(lerp(-100, 420, walkU), 1420, 0.24)}><Sahl ex={{ brow: -0.2, open: 0.8, look: [0.6, 0], mouth: jump > 0.5 ? "smirk" : "grin" }} walk={walkU < 1 ? t * 1.6 : 0} armR={point ? [110, 10, "point"] : [14, -8]} /></g>
      <g transform={feet(lerp(-260, 600, walkU), 1440, 0.26)}><Babak ex={jump > 0.3 ? BX({ shock: true, open: 1, brow: -0.5, mouth: "clench" }) : BX({ mouth: "smirk", look: [0.6, 0] })} t={t} hat="cap" walk={walkU < 1 ? t * 1.6 : 0} armL={[-12, 8]} armR={jump > 0.3 ? [90, 60, "open"] : [12, -8]} /></g>
    </g>
  );
};

/* L20: «you sold me cheap»: Babak held by two soldiers, Sahl looks away */
const Cheap: React.FC<{ t: number }> = ({ t }) => {
  const onSahl = ramp(t, T_FOROKHTI + 0.2, T_FOROKHTI + 0.5, IO) * (1 - ramp(t, T_AGE - 0.1, T_AGE + 0.2, IO));
  const ex: Ex = t < T_FOROKHTI + 0.3 ? BX({ brow: 1.2, mouth: "clench", open: 0.9 }) : t < T_BISH - 0.1 ? BX({ brow: 0.6, mouth: "smirk", browUp: 0.6 }) : BX({ brow: 0.2, mouth: "grin", look: [0.5, 0] });
  return (
    <g transform={`translate(${-420 * onSahl} 0)`}>
      <ThroneRoom t={t} dark={0.25} />
      {[200, 760].map((x, i) => <g key={i} transform={feet(x, 2050, 0.62, 0, i === 1)}><Soldier s={4501 + i * 97} t={t} spear={false} /></g>)}
      <g transform={face(500, 940 + spring(t, T_MANO, 8), 0.95, lerp(0, -4, onSahl))}><Babak ex={ex} t={t} hat="cap" /></g>
      <g transform={feet(1280, 2000, 0.62)}><Sahl ex={{ brow: 0.6, open: 0.6, look: [0.9, 0.4], mouth: "frown" }} armL={[-30, 60]} /></g>
      <g transform="translate(1260 1830) scale(0.7)"><CoinPile n={26} s={4521} /></g>
    </g>
  );
};

/* L22: through Samarra on the elephant */
const Parade: React.FC<{ t: number }> = ({ t }) => {
  const x = lerp(-420, 160, ramp(t, S(22) - 0.2, E(22) + 0.3, LIN));
  return (
    <g transform={cam(lerp(1.02, 1.1, ramp(t, S(22), E(22), LIN)))}>
      <Court t={t} blur={2} react={0.5 + 0.5 * Math.max(0, Math.sin(t * 5))} />
      <g transform={`translate(${x} 780) scale(0.92)`}>
        <Elephant t={t} walk={t * 0.9} />
        <g transform={feet(520, 330, 0.26)}><Babak ex={BX({ brow: 0.8, mouth: "line", look: [0.4, 0.3] })} t={t} armL={[-10, 5]} armR={[10, -5]} /></g>
      </g>
      {Array.from({ length: 7 }, (_, i) => <g key={i} transform={feet(-40 + i * 180, 1960 + (i % 2) * 40, 0.3, 0, i % 2 === 1)}><Villager s={4601 + i * 41} coat={[K.cobalt, K.cream, K.goldD, K.violet][i % 4]} coatD={K.cobaltD} capC={[K.cream, K.black, K.red][i % 3]} armR={[140 + 20 * wave(t, i), 20, "fist"]} armL={[-140 - 20 * wave(t, i + 1), -20, "open"]} /></g>)}
      <Tag x={540} y={330} k={tagK(t, T_FIL - 0.2, T_HAME + 0.5)} name="سامرا" sub="ژانویه‌ی ۸۳۸" />
    </g>
  );
};

/* L23: before Mu'tasim's eyes; the executioner */
const Execution: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_JALLAD - 0.1) {
    return (
      <g transform={cam(lerp(1, 1.5, ramp(t, T_CHESHM - 0.1, T_JALLAD - 0.1, IO)), 540, 820)}>
        <ThroneRoom t={t} />
        <g transform="translate(540 1500) scale(0.9) translate(-500 -1500)"><Throne /><CaliphSeat t={t} ma={false} mouth="smirk" open={0.75} armR={[30, -60]} armL={[-30, 60]} /></g>
      </g>
    );
  }
  const raise = ramp(t, T_JALLAD, T_BORID - 0.2, IO);
  return (
    <g>
      <ThroneRoom t={t} dark={0.55} />
      <g transform={feet(540, 2200, 0.95)}><Executioner raise={raise} /></g>
      <Blade u={ramp(t, T_BORID - 0.2, T_BORID + 0.1, LIN)} />
    </g>
  );
};

/* L24: the smear again (the hook's shot, replayed on this line's words) */
const Smear24: React.FC<{ t: number }> = ({ t }) => <Shot3 t={t - (T_MALID24 - T_MALID0)} />;

/* L25: the colour drains to yellow, the caliph leans in, the red brings it back */
const Pale: React.FC<{ t: number }> = ({ t }) => {
  const pale = ramp(t, T_KHOON25 + 0.1, T_ZARD + 0.45, SOFT) * (1 - ramp(t, T_TARS - 0.1, T_TARS + 0.4, SOFT));
  const onCaliph = t > T_KHALIFE25 - 0.1 && t < T_TARS - 0.15;
  const f = `saturate(${(1 - 0.85 * pale).toFixed(3)}) sepia(${(0.6 * pale).toFixed(3)}) brightness(${(1 + 0.08 * pale).toFixed(3)})`;
  if (onCaliph) {
    return (
      <g transform={cam(1.25, 540, 860)}>
        <ThroneRoom t={t} />
        <g transform="translate(540 1500) scale(0.9) translate(-500 -1500)"><Throne /><CaliphSeat t={t} ma={false} mouth="smirk" open={0.7} shock={0.2} armR={[60, 60, "open"]} /></g>
      </g>
    );
  }
  const grin = t > T_TARS;
  return (
    <g style={{ filter: f }} transform={cam(lerp(1, 1.12, ramp(t, S(25), E(25), LIN)), 540, 900)}>
      <Court t={t} blur={7} react={0} />
      <g transform={face(540, 900, 1.15, grin ? -5 : 0)}>
        <Babak ex={BX({ brow: grin ? 0.1 : 0.7, mouth: grin ? "grin" : "line", look: grin ? [0, 0.1] : [-0.4, 0], open: blink(t, [T_ZARD + 0.5]) * 0.85, browUp: grin ? 0.5 : 0 })} t={t} />
        <g transform={SMEAR_LOCAL}><BloodSmear t={t + 30} t0={0} id="p25" /></g>
      </g>
    </g>
  );
};

/* L27: Afshin celebrates */
const Toast: React.FC<{ t: number }> = ({ t }) => (
  <g transform={cam(lerp(1, 1.06, ramp(t, S(27), E(27), LIN)))}>
    <ThroneRoom t={t} />
    <g transform={feet(540, 1880, 0.62)}>
      <Afshin ex={{ brow: -0.4, open: 0.7, look: [0, 0], mouth: "grin", browUp: 0.7 }} armR={[160, 10, "hold"]} armL={[-20, 10]}
        propR={<g><Part p={[[-40, -10], [40, -10], [30, -90], [-30, -90]]} c={K.gold} s={4701} w={4} /><Fill p={[[-30, -86], [30, -86], [26, -74], [-26, -74]]} c={K.redD} s={4703} /></g>} />
    </g>
    <Tag x={540} y={330} k={tagK(t, S(27) - 0.05, E(27) + 0.3)} name="افشین" sub="سردار پیروز" />
  </g>
);

/* L28: two years later: the bars come down on Afshin */
const Jailed: React.FC<{ t: number }> = ({ t }) => {
  const shock = t > T_KHODESH - 0.1;
  const bars = ramp(t, T_ZENDAN - 0.15, T_ZENDAN + 0.12, Easing3);
  return (
    <g transform={cam(lerp(1, 1.08, ramp(t, S(28), E(28), LIN)) + spring(t, T_ZENDAN + 0.1, 0.02))}>
      <ThroneRoom t={t} dark={0.3 + 0.3 * bars} />
      <g transform={feet(540, 1880, 0.62)}>
        <Afshin ex={shock ? { brow: -0.6, open: 1, look: [0, -0.2], mouth: "open", shock: true } : { brow: -0.3, open: 0.75, look: [0.3, 0], mouth: "smirk", browUp: 0.5 }}
          armL={shock ? [-120, -30, "open"] : [-14, 8]} armR={shock ? [120, 30, "open"] : [14, -8]} />
      </g>
      <BarsFront k={bars} />
      <Tag x={540} y={330} k={tagK(t, S(28) - 0.05, T_HAMOONI + 0.6)} name="دو سال بعد" sub="۸۴۰ میلادی" />
    </g>
  );
};
const Easing3 = (x: number) => x * x;

/* L29: the hidden fire */
const Secret: React.FC<{ t: number }> = ({ t }) => {
  const part = ramp(t, T_PENHOONI - 0.1, T_PENHOONI + 0.5, SOFT);
  return (
    <g transform={cam(lerp(1, 1.08, ramp(t, S(29), E(29), LIN)))}>
      <rect x={-300} y={-300} width={SW + 600} height={SH + 600} fill={K.cobaltN} />
      <g transform="translate(330 1560) scale(1.1)"><AltarT t={t} /></g>
      <g transform={feet(760, 1880, 0.55, 14)}><Afshin ex={{ brow: 0.3, open: 0.15, look: [-0.5, 0.3], mouth: "line" }} armL={[-120, -50, "open"]} armR={[-100, -40, "open"]} /></g>
      <Fill p={[[-300, 1560], [SW + 300, 1560], [SW + 300, SH + 300], [-300, SH + 300]]} c="#20224e" s={4801} />
      {[[-1, -lerp(0, 340, part)], [1, lerp(0, 340, part)]].map(([d, off], i) => (
        <g key={i} transform={`translate(${off} 0)`}>
          <Part p={d < 0 ? [[-300, -300], [560, -300], [520, 800], [560, 2300], [-300, 2300]] : [[540, -300], [1400, -300], [1400, 2300], [520, 2300], [560, 800]]} c={K.redD} s={4811 + i * 3} w={6} />
          {[0, 1, 2, 3].map((k) => <Ink key={k} p={[[d < 0 ? 60 + k * 120 : 640 + k * 120, -280], [d < 0 ? 40 + k * 120 : 660 + k * 120, 900], [d < 0 ? 70 + k * 120 : 630 + k * 120, 2280]]} w={4} s={4820 + i * 9 + k} c="#4a0608" />)}
        </g>
      ))}
      <g transform={`translate(${lerp(1300, 1000, ramp(t, T_AYIN - 0.2, T_AYIN + 0.3, OUT))} 760)`}>
        <Part p={[[-60, -60], [60, -60], [70, 60], [-70, 60]]} c={K.skin} s={4831} w={4} />
        <Part p={[[-74, -40], [-64, -110], [0, -140], [64, -110], [74, -40], [0, -60]]} c="#1d1a1e" s={4833} w={4} />
        <circle cx={-22} cy={-6} r={9} fill={K.lilac} /><circle cx={-22} cy={-6} r={3} fill={K.ink} /><circle cx={22} cy={-6} r={9} fill={K.lilac} /><circle cx={22} cy={-6} r={3} fill={K.ink} />
      </g>
      <Tag x={540} y={330} k={tagK(t, T_AYIN - 0.1, E(29) + 0.3)} name="آیین ایران باستان" />
    </g>
  );
};

/* L30: starved in prison */
const Starve: React.FC<{ t: number }> = ({ t }) => {
  const days = ramp(t, T_GHAZA - 0.1, T_MORD30, LIN);
  const out = ramp(t, T_MORD30 - 0.05, T_MORD30 + 0.25, LIN);
  return (
    <g transform={cam(lerp(1, 1.1, ramp(t, S(30), E(30), LIN)))}>
      <Prison t={t} dim={out} />
      <g transform={feet(470, 1700, 0.55, lerp(0, 8, days))}><Afshin ex={{ brow: -0.6, open: lerp(0.6, 0.1, out), look: [0, 0.6], mouth: "frown" }} thin={days} armL={[-6, 4]} armR={[6, -4]} /></g>
      <g transform="translate(820 1700)">
        <Part p={[[-90, -10], [90, -10], [70, 40], [-70, 40]]} c="#8a5a3a" s={4901} w={4} />
        {days < 0.6 && <Fill p={[[-80, -10], [80, -10], [60, 0], [-60, 0]]} c="#c9a06a" s={4903} op={1 - days / 0.6} />}
      </g>
      <g transform="translate(220 1700)"><Candle t={t} h={lerp(180, 40, days)} out={out} /></g>
      <text x={540} y={380} textAnchor="middle" direction="rtl" fontFamily="Estedad" fontWeight={900} fontSize={70} fill={K.cream} stroke={K.ink} strokeWidth={8} paintOrder="stroke" opacity={ramp(t, T_GHAZA - 0.1, T_GHAZA + 0.2)}>{`روز ${FA_SEP(1 + Math.floor(days * 14.99))}`}</text>
    </g>
  );
};

/* ======================================================================================= */
/* the stage: which inked scene is on, whips between them, the cel finish                  */
/* ======================================================================================= */
type Sc = { a: number; b: number; C: React.FC<{ t: number }> };
export const SCENES: Sc[] = [
  { a: T_BABAK4 - 0.3, b: S(6) - 0.05, C: Gather },
  { a: S(6) - 0.05, b: E(6) + 0.25, C: Badh },
  { a: S(7) - 0.05, b: T_LASH7 + 0.3, C: Mamun },
  { a: S(10) - 0.1, b: E(10) + 0.2, C: Will },
  { a: S(14) - 0.1, b: E(14) + 0.2, C: Fall },
  { a: S(16) - 0.1, b: E(17) + 0.2, C: Welcome },
  { a: E(17) + 0.2, b: E(18) + 0.2, C: Reward },
  { a: E(18) + 0.2, b: E(19) + 0.15, C: Hunt },
  { a: E(19) + 0.15, b: E(20) + 0.2, C: Cheap },
  { a: S(22) - 0.1, b: S(23), C: Parade },
  { a: S(23), b: T_BORID + 0.1, C: Execution },
  { a: S(24) + 0.1, b: E(24) + 0.2, C: Smear24 },
  { a: E(24) + 0.2, b: E(25) + 0.2, C: Pale },
  { a: E(26) + 0.2, b: E(27) + 0.2, C: Toast },
  { a: E(27) + 0.2, b: E(28) + 0.15, C: Jailed },
  { a: E(28) + 0.15, b: E(29) + 0.2, C: Secret },
  { a: E(29) + 0.2, b: E(30) + 0.2, C: Starve },
];
export const BLACK = { a: T_BORID + 0.1, b: S(24) + 0.1 };
const WH = 5 / FPS / 2;
// how much of the screen the inked layer covers (1 inside a scene, ramps across the whip at the map borders)
export const toonK = (t: number) => {
  if (t >= BLACK.a && t <= BLACK.b) return 1;
  for (const s of SCENES) {
    if (t >= s.a - WH && t <= s.b + WH) {
      const prevJoined = SCENES.some((q) => Math.abs(q.b - s.a) < 0.01), nextJoined = SCENES.some((q) => Math.abs(q.a - s.b) < 0.01);
      const kin = prevJoined ? 1 : ramp(t, s.a - WH, s.a + WH, LIN), kout = nextJoined ? 1 : 1 - ramp(t, s.b - WH, s.b + WH, LIN);
      return Math.min(kin, kout);
    }
  }
  return 0;
};
export const ToonStage: React.FC<{ t: number }> = ({ t }) => {
  if (t >= BLACK.a && t <= BLACK.b) return <AbsoluteFill style={{ background: "#000" }} />;
  const i = SCENES.findIndex((s) => t >= s.a - WH && t < s.b + WH);
  if (i < 0) return null;
  const s = SCENES[i];
  const whipIn = 1 - ramp(t, s.a - WH, s.a + WH, LIN), whipOut = ramp(t, s.b - WH, s.b + WH, LIN);
  const whip = Math.max(whipIn, whipOut), dir = whipOut > whipIn ? -1 : 1;
  const k = toonK(t);
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} style={{ position: "absolute", inset: 0, background: K.ink }}>
        <FinishDefs seed={Math.floor(t * FPS) % 9} />
        <g filter="url(#cel)">
          <g style={{ filter: whip > 0.02 ? `blur(${(whip * 22).toFixed(1)}px)` : undefined }} transform={`translate(540 960) scale(${1 + whip * 0.18}) translate(${-540 + dir * whip * 140} -960)`}>
            <s.C t={t} />
          </g>
        </g>
        <FinishTop t={t} w={SW} h={SH} />
      </svg>
    </AbsoluteFill>
  );
};
// a lighter finish over the map scenes so they share the inked film look (no blur/chroma, just mottling, vignette, grain)
export const MapFinish: React.FC<{ t: number }> = ({ t }) => (
  <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
    <FinishDefs seed={Math.floor(t * FPS) % 9} />
    <FinishTop t={t} w={SW} h={SH} />
  </svg>
);

/* ======================================================================================= */
/* toon figures standing on the map (figurines)                                             */
/* ======================================================================================= */
const MT = {
  armies: [
    { pts: [C.baghdad, [45.5, 35.8], [46.4, 37.6]] as LL[], t0: W(7, "لشکر") + 0.25, hit: W(7, "شکست") + 0.05 },
    { pts: [C.baghdad, C.hamadan, C.zanjan, [47.6, 38.1]] as LL[], t0: W(8, "فرستاد") - 0.25, hit: W(8, "شکست") + 0.08 },
  ],
};
const lerpLL = (pts: LL[], u: number): LL => {
  const n = pts.length - 1, f = cl(u) * n, k = Math.min(n - 1, Math.floor(f)), r = f - k;
  return [lerp(pts[k][0], pts[k + 1][0], r), lerp(pts[k][1], pts[k + 1][1], r)];
};
const Fig: React.FC<{ p: { x: number; y: number }; s: number; children: React.ReactNode; flip?: boolean; rot?: number; op?: number }> = ({ p, s, children, flip, rot = 0, op = 1 }) => (
  <g transform={feet(p.x, p.y, s, rot, flip)} opacity={op}>
    <ellipse cx={500} cy={1890} rx={300} ry={70} fill="rgba(0,0,0,.35)" />
    {children}
  </g>
);
export const MapToon: React.FC<{ t: number; cam: Cam; dim: number }> = ({ t, cam, dim }) => {
  const P = (ll: LL) => scr(cam, ll);
  const v = 1 - dim;
  const out: React.ReactNode[] = [];
  // L3: black banners of the caliphate rise over Iran
  const FLAGS: LL[] = [[44.36, 33.31], [48.51, 34.8], [51.67, 32.65], [51.43, 35.6], [58.79, 36.2], [61.8, 37.6], [46.29, 38.08], [52.5, 29.6], [56.3, 30.3]];
  if (t > S(3) && t < S(4) + 1.2) FLAGS.forEach((ll, i) => {
    const k = ramp(t, S(3) + 0.2 + i * 0.12, S(3) + 0.5 + i * 0.12, OUT) * (1 - ramp(t, S(4) + 0.6, S(4) + 1.1, LIN));
    if (k <= 0.01) return;
    const p = P(ll);
    out.push(<g key={`fl${i}`} transform={`translate(${p.x} ${p.y}) scale(${0.32 * k})`}><Ink p={[[0, 0], [0, -260]]} w={12} s={5101 + i} c="#3a2a1a" taper={0.02} /><Part p={[[0, -260], [150 + 14 * wave(t, i), -246], [136 + 12 * wave(t, i + 1), -186], [156 + 14 * wave(t, i + 2), -126], [0, -140]]} c={K.black} s={5103 + i} w={4} /></g>);
  });
  // L7–L8: the caliph's columns march, hit the red and break
  MT.armies.forEach((a, j) => {
    const k = Math.min(ramp(t, a.t0 - 0.1, a.t0 + 0.2), 1 - ramp(t, S(9) + 0.1, S(9) + 0.5, LIN));
    if (k <= 0.01) return;
    const u = ramp(t, a.t0, a.hit, SOFT), hit = ramp(t, a.hit, a.hit + 0.8, OUT);
    for (let i = 0; i < 5; i++) {
      const ui = u - i * 0.06;
      if (ui <= 0) continue;
      const p = P(lerpLL(a.pts, ui));
      const sx = Math.sin(i * 2.3 + j) * 90 * hit, sy = Math.cos(i * 1.7 + j) * 60 * hit;
      out.push(<Fig key={`a${j}${i}`} p={{ x: p.x + sx + (i % 2) * 20, y: p.y + sy }} s={0.07} rot={hit * (i % 2 ? 80 : -70)} op={k * (1 - hit * 0.7)}><Soldier s={5201 + i * 97 + j * 500} t={t} walk={hit > 0 ? 0 : t * 2} banner={i === 0} /></Fig>);
    }
  });
  // L7–L13: Babak's red men hold the mountains around Badh
  const redK = Math.min(ramp(t, S(7) + 0.3, S(7) + 0.8), 1 - ramp(t, S(14) - 0.3, S(14), LIN));
  if (redK > 0.01) for (let i = 0; i < 5; i++) {
    const sq = lerp(1, 0.4, ramp(t, W(13, "دور") - 0.15, W(13, "تنگ") + 0.6, SOFT));
    const ll: LL = [C.badh[0] + Math.cos(i * 1.26) * 0.55 * sq, C.badh[1] + Math.sin(i * 1.26) * 0.38 * sq];
    out.push(<Fig key={`r${i}`} p={P(ll)} s={cam.Z / 360 > 200 ? 0.1 : 0.06} op={redK} flip={i % 2 === 1}><Villager s={5301 + i * 41} coat={K.red} coatD={K.redD} capC={K.red} armR={[150 + 15 * wave(t, i), 20, "fist"]} /></Fig>);
  }
  // L9: army after army into the mountains, they never come back
  [[45.2, 37.7, 46.6, 38.6], [48.7, 38.0, 47.4, 38.6], [45.4, 39.6, 46.6, 39.0]].forEach(([a, b, c, d], j) => {
    const t0 = S(9) - 0.05 + j * 0.5, u = ramp(t, t0, t0 + 1.7, SOFT), lost = ramp(t, t0 + 1.0, t0 + 1.8, LIN);
    if (u <= 0 || lost >= 1) return;
    for (let i = 0; i < 4; i++) {
      const ui = u - i * 0.07;
      if (ui <= 0) continue;
      const p = P([lerp(a, c, ui), lerp(b, d, ui)]);
      out.push(<Fig key={`l${j}${i}`} p={{ x: p.x + i * 16, y: p.y }} s={0.08} op={1 - lost} flip={c < a}><Soldier s={5401 + i * 97 + j * 300} t={t} walk={t * 2} /></Fig>);
    }
  });
  // L11–L12: the figurines: Afshin at Ushrusana, Babak at Badh, the caliph's fallen black pieces
  const fig11 = Math.min(ramp(t, S(11) + 0.2, S(11) + 0.6), 1 - ramp(t, S(13) - 0.2, S(13) + 0.1, LIN));
  if (fig11 > 0.01) {
    MT.armies.forEach((a, j) => {
      const p = P(a.pts[a.pts.length - 1]), fall = ramp(t, W(11, "عرب") - 0.1 + j * 0.15, W(11, "عرب") + 0.35 + j * 0.15, OUT);
      out.push(<Fig key={`fb${j}`} p={{ x: p.x - 30 + j * 60, y: p.y }} s={0.1} rot={-85 * fall} op={fig11 * (1 - ramp(t, S(12), S(12) + 0.3))}><Soldier s={5501 + j * 97} t={t} banner /></Fig>);
    });
    const ka = ramp(t, W(11, "ایرانی") - 0.15, W(11, "ایرانی") + 0.2, OUT), kb = ramp(t, W(11, "ایرانی", 1) - 0.15, W(11, "ایرانی", 1) + 0.2, OUT);
    if (ka > 0.01) out.push(<Fig key="af" p={P(C.ush)} s={0.13 * (0.6 + 0.4 * ka)} op={fig11 * ka} flip><Afshin ex={{ brow: -0.3, open: 0.8, look: [0.6, 0], mouth: "smirk", browUp: 0.6 }} armR={[110, -10, "point"]} /></Fig>);
    if (kb > 0.01) out.push(<Fig key="bb" p={P(C.badh)} s={0.13 * (0.6 + 0.4 * kb)} op={fig11 * kb}><Babak ex={BX({ brow: 0.9, mouth: "clench", look: [0.6, 0] })} t={t} hat="cap" armR={[150, 20, "fist"]} /></Fig>);
  }
  // L12: Afshin, big, standing at Ushrusana
  const big = Math.min(ramp(t, S(12) + 0.3, S(12) + 0.8, OUT), 1 - ramp(t, W(12, "آسیای") - 0.1, W(12, "آسیای") + 0.3, LIN));
  if (big > 0.01) { const p = P(C.ush); out.push(<Fig key="afbig" p={{ x: p.x - 140, y: p.y + 380 }} s={0.36 * (0.8 + 0.2 * big)} op={big}><Afshin ex={{ brow: -0.3, open: blink(t, [S(12) + 1.6]) * 0.8, look: [-0.3, 0], mouth: "smirk", browUp: 0.6 }} armL={[-150, -20, "open"]} /></Fig>); }
  // L13: forts and the tightening ring of soldiers
  const ringK = Math.min(ramp(t, W(13, "دور") - 0.25, W(13, "دور") + 0.1), 1 - ramp(t, S(14) - 0.2, S(14) + 0.05, LIN));
  if (ringK > 0.01) {
    const r = lerp(1.35, 0.42, ramp(t, W(13, "دور") - 0.15, W(13, "تنگ") + 0.6, SOFT));
    for (let i = 0; i < 10; i++) {
      const g = (i / 10) * Math.PI * 2;
      const p = P([C.badh[0] + Math.cos(g) * r * 1.25, C.badh[1] + Math.sin(g) * r * 0.95]);
      out.push(<Fig key={`ring${i}`} p={p} s={0.075} op={ringK} flip={Math.cos(g) > 0}><Soldier s={5601 + i * 97} t={t} banner={i % 3 === 0} /></Fig>);
    }
  }
  // L15: the escape over the Aras, to Sahl's castle
  const escK = Math.min(ramp(t, W(15, "مخفی") - 0.2, W(15, "مخفی")), 1 - ramp(t, S(16) - 0.3, S(16), LIN));
  if (escK > 0.01) {
    const pts: LL[] = [C.badh, [46.86, 39.02], [46.95, 39.3], [46.93, 39.6], C.sahl];
    const u = ramp(t, W(15, "مخفی") - 0.15, W(15, "رفت") + 0.75, SOFT);
    const sp = P(C.sahl);
    out.push(<g key="castle" transform={`translate(${sp.x} ${sp.y}) scale(0.5)`} opacity={ramp(t, W(15, "رفت") - 0.2, W(15, "رفت") + 0.2)}><Part p={[[-120, 0], [-120, -150], [-80, -150], [-80, -200], [-40, -200], [-40, -150], [40, -150], [40, -220], [80, -220], [80, -150], [120, -150], [120, 0]]} c={K.cream} s={5701} w={6} /><Part p={[[40, -220], [60, -300], [80, -220]]} c={K.cobalt} s={5703} w={4} /></g>);
    for (let i = 0; i < 4; i++) {
      const p = P(lerpLL(pts, u - i * 0.03));
      out.push(<Fig key={`e${i}`} p={{ x: p.x + i * 14, y: p.y + (i % 2) * 8 }} s={i === 0 ? 0.1 : 0.08} op={escK} flip>{i === 0 ? <Babak ex={BX({ brow: 0.8, look: [0.6, 0] })} t={t} hat="cap" walk={t * 2.4} armR={[40, -20]} /> : <Villager s={5801 + i * 41} coat={K.red} coatD={K.redD} capC={K.red} walk={t * 2.4 + i * 0.2} />}</Fig>);
    }
    const ar = ramp(t, W(15, "ارس") - 0.15, W(15, "ارس") + 0.5, LIN);
    if (ar > 0 && ar < 1) { const p = P([46.95, 39.3]); out.push(<g key="spl" opacity={1 - ar}>{[0, 1, 2].map((k) => <ellipse key={k} cx={p.x} cy={p.y} rx={30 + 70 * ar + k * 18} ry={10 + 22 * ar + k * 6} fill="none" stroke="#dff4ff" strokeWidth={4} />)}</g>); }
  }
  // L21: the captive's caravan to Samarra
  const carK = Math.min(ramp(t, S(21) + 0.1, S(21) + 0.4), 1 - ramp(t, S(22) - 0.2, S(22), LIN));
  if (carK > 0.01) {
    const u = ramp(t, S(21) + 0.2, W(21, "پایتخت") + 0.3, SOFT);
    const p = P(lerpLL([C.badh, [45.9, 36.7], C.samarra], u));
    for (let i = 0; i < 4; i++) out.push(<Fig key={`c${i}`} p={{ x: p.x + (i - 1.5) * 34, y: p.y + (i % 2) * 14 }} s={0.08} op={carK} flip><Soldier s={5901 + i * 97} t={t} walk={t * 2} banner={i === 3} /></Fig>);
    out.push(<Fig key="cb" p={{ x: p.x, y: p.y + 30 }} s={0.1} op={carK} flip><Babak ex={BX({ brow: 0.9, look: [0.6, 0] })} t={t} walk={t * 2} armL={[-10, 5]} armR={[10, -5]} /></Fig>);
  }
  // L26: the head to Khorasan (a sealed box carried by a rider of the caliph)
  const khK = Math.min(ramp(t, W(26, "سرشو") - 0.15, W(26, "سرشو") + 0.1), 1 - ramp(t, E(26), E(26) + 0.3, LIN));
  if (khK > 0.01) {
    const p = P(lerpLL([C.samarra, C.nishapur], ramp(t, W(26, "سرشو"), W(26, "خراسان") + 0.4, SOFT)));
    out.push(<Fig key="kh" p={p} s={0.09} op={khK} flip><Soldier s={6001} t={t} walk={t * 2} spear={false} /></Fig>);
  }
  return <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, opacity: v }}>{out}</svg>;
};

/* ---------- captions: the hook's yellow style, whole video ---------- */
type Cap = { w: string; s: number; e: number };
const CAPS: Cap[] = (() => {
  const out: Cap[] = [];
  LINES.forEach((ln) => {
    const ws = ln.words;
    for (let i = 0; i < ws.length;) {
      let j = i + 1;
      while (j < ws.length && j - i < 3 && !/[.،؛؟:!…»]$/.test(ws[j - 1].w) && (ws[i].w + ws[j].w).length < 14) j++;
      if (ws.length - j === 1 && ws[j].w.length <= 3) j++;
      out.push({ w: ws.slice(i, j).map((q) => q.w.replace(/[«»:…!؛]/g, "").replace(/[،.]$/, "").replace(/[ً-ْ]/g, "")).join(" "), s: ws[i].s, e: ws[j - 1].e });
      i = j;
    }
  });
  return out;
})();
export const ToonCaption: React.FC<{ t: number; until: number }> = ({ t, until }) => {
  if (t > until) return null;
  const i = CAPS.findIndex((c, k) => t >= c.s - 0.05 && t < (CAPS[k + 1] ? Math.min(CAPS[k + 1].s - 0.05, c.e + 0.45) : c.e + 0.4));
  if (i < 0) return null;
  const c = CAPS[i];
  const dim = t < c.s - 0.05 + 3 / FPS, o = "#1a0b05";
  return (
    <div dir="rtl" style={{ position: "absolute", left: 40, right: 40, top: 1500, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 92, lineHeight: 1.25, color: "#ffe21a", opacity: dim ? 0.45 : 1,
      textShadow: `0 0 2px ${o}, 3px 3px 0 ${o}, -3px 3px 0 ${o}, 3px -3px 0 ${o}, -3px -3px 0 ${o}, 0 4px 0 ${o}, 0 -4px 0 ${o}, 4px 0 0 ${o}, -4px 0 0 ${o}, 0 8px 18px rgba(0,0,0,.55)` }}>{c.w}</div>
  );
};
