import React from "react";
import { Scene, Char, Couch, Phone, Tx, C, FT, MOOD, Mood, ramp, lerp, clamp, wob, hash, cue, LS, LE, IO, OUT, BACK, SINE, LIN, walkPose, walkBob, Face, Pose } from "./kit";

type Shot = { a: number; R: React.FC<{ t: number }> };

/* living room: TV left, couch centre (seat top ≈ 716), coffee table hides the legs, window + floor lamp right */
export const LivingRoom: React.FC<{ mood?: Mood; t: number; tv?: number; lamp?: number; children?: React.ReactNode }> = ({ mood = "night", t, tv = 0, lamp = 0, children }) => {
  const M = MOOD[mood];
  const fl = tv * (0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 3.3));
  return (
    <g>
      <defs><linearGradient id={`lr-sky-${mood}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={M.sky[0]} /><stop offset="1" stopColor={M.sky[1]} /></linearGradient></defs>
      <rect x={-2000} y={-1000} width={6000} height={1860} fill={M.wall} />
      <rect x={-2000} y={700} width={6000} height={160} fill={M.wall2} />
      <rect x={-2000} y={860} width={6000} height={1400} fill={M.floor} />
      <line x1={-2000} y1={860} x2={4000} y2={860} stroke={M.line} strokeWidth={3} />
      <rect x={1500} y={250} width={240} height={250} rx={6} fill={`url(#lr-sky-${mood})`} />
      {M.body === "moon" && <circle cx={1660} cy={320} r={20} fill={C.moon} />}
      <rect x={1500} y={250} width={240} height={250} rx={6} fill="none" stroke={M.line} strokeWidth={8} />
      <line x1={1620} y1={250} x2={1620} y2={500} stroke={M.line} strokeWidth={6} />
      {lamp > 0 && <circle cx={1400} cy={430} r={330} fill="url(#r-warm)" opacity={lamp} />}
      <rect x={1395} y={450} width={10} height={410} fill={M.line} />
      <path d="M1360 452 L1440 452 L1424 396 L1376 396 Z" fill={lamp > 0.2 ? "#f3c98d" : "#26272e"} stroke={M.line} strokeWidth={2} />
      {/* TV */}
      <radialGradient id="lr-tv"><stop offset="0" stopColor="#8fb0ff" stopOpacity="0.5" /><stop offset="1" stopColor="#8fb0ff" stopOpacity="0" /></radialGradient>
      {fl > 0 && <circle cx={370} cy={620} r={420} fill="url(#lr-tv)" opacity={0.5 * fl} />}
      <rect x={230} y={780} width={280} height={80} rx={6} fill="#1a1b21" stroke={M.line} strokeWidth={3} />
      <rect x={200} y={520} width={340} height={210} rx={10} fill="#0b0c10" stroke={M.line} strokeWidth={6} />
      {fl > 0 && <rect x={212} y={532} width={316} height={186} rx={4} fill="#9db7ff" opacity={0.25 + 0.2 * fl} />}
      <rect x={350} y={730} width={40} height={50} fill={M.line} />
      {/* couch back, then the sitters (hips sink behind the cushion), then the cushion, arms and skirt in front */}
      <rect x={640} y={600} width={640} height={170} rx={30} fill="#2a2c36" stroke="#3a3d48" strokeWidth={3} />
      <clipPath id="lr-seat"><rect x={-3000} y={-3000} width={9000} height={3790} /></clipPath>
      <g clipPath="url(#lr-seat)">{children}</g>
      <rect x={656} y={740} width={608} height={62} rx={18} fill="#30333e" stroke="#3a3d48" strokeWidth={3} />
      <rect x={640} y={790} width={640} height={50} rx={10} fill="#262832" stroke="#3a3d48" strokeWidth={3} />
      <rect x={604} y={680} width={74} height={160} rx={26} fill="#2a2c36" stroke="#3a3d48" strokeWidth={3} />
      <rect x={1242} y={680} width={74} height={160} rx={26} fill="#2a2c36" stroke="#3a3d48" strokeWidth={3} />
      <rect x={650} y={840} width={12} height={20} fill={M.line} /><rect x={1258} y={840} width={12} height={20} fill={M.line} />
      {/* coffee table */}
      <rect x={780} y={828} width={360} height={18} rx={6} fill="#1d1e25" stroke={M.line} strokeWidth={3} />
      <rect x={800} y={846} width={12} height={14} fill={M.line} /><rect x={1108} y={846} width={12} height={14} fill={M.line} />
    </g>
  );
};
const SIT: Pose = { la: 14, le: 46, ra: 16, re: 50, lt: -2, rt: 2 };

/* ===================== DAY 10 · the voice starts to bargain ===================== */
const A10 = LS(13) - 0.5, D10_B = cue(13, "اما") - 0.1, D10_C = LS(14) - 0.05, D10_D = LS(15) - 0.05;

/* s10a · 23:48, the phone on the table, quieter now */
const D10Phone: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, A10, D10_B, SINE);
  const pulse = 0.75 + 0.15 * Math.sin(t * 2.2);
  return (
    <Scene>
      <rect x={0} y={0} width={1920} height={1080} fill="#121218" />
      {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={0} y1={160 + i * 170} x2={1920} y2={130 + i * 170} stroke="#1a1a22" strokeWidth={3} />)}
      <circle cx={960} cy={560} r={640} fill="url(#r-warm)" opacity={pulse * 0.8} />
      <g transform={`translate(960 ${880 + 10 * k}) rotate(${-8 + 2 * k}) scale(${lerp(1, 1.08, k)})`}>
        <Phone w={300} on={pulse} glow={0} time="23:48" />
      </g>
    </Scene>
  );
};

/* s10b · the shadow on the couch changes tactics: from glare to a friendly smile */
const D10Couch: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, cue(13, "تاکتیکش") - 0.1, cue(13, "عوض") + 0.2, IO);
  return (
    <Scene cx={960} cy={600} z={lerp(1.15, 1.25, ramp(t, D10_B, D10_C, SINE))}>
      <LivingRoom mood="night" t={t} lamp={0.7}>
        <circle cx={1120} cy={540} r={300} fill="url(#r-red)" opacity={0.7} />
        <Char x={820} y={922} s={2.0} dir={1} pose={SIT} face={k > 0.5 ? "worried" : "neutral"} turn={0.45} look={[3, 0]} />
        <Char x={1120} y={922} s={2.0} dir={-1} v="shadow" pose={{ ...SIT, lean: 10 * k, head: 8 * k }} face={k > 0.5 ? "smile" : "determined"} turn={0.5} />
      </LivingRoom>
    </Scene>
  );
};

/* s10c · it stops shouting and starts negotiating, holding the phone out */
const D10Whisper: React.FC<{ t: number }> = ({ t }) => {
  const b = cue(14, "بلکه") - 0.05;
  const shout = 1 - ramp(t, cue(14, "نمی‌زنه") - 0.05, cue(14, "نمی‌زنه") + 0.3);
  const near = ramp(t, b, b + 0.7, IO);
  const sx = lerp(1120, 1040, near);
  const lines: [string, number, number][] = [["«کلی مسیر رفتی،", cue(14, "«کلی"), 300], ["حالا فقط یه بار", cue(14, "حالا"), 372], ["چیزی رو خراب نمی‌کنه»", cue(14, "خراب") - 0.25, 444]];
  if (t < b) {
    return (
      <Scene cx={1120} cy={560} z={1.9}>
        <LivingRoom mood="night" t={t} lamp={0.7}>
          <circle cx={1120} cy={540} r={300} fill="url(#r-red)" opacity={1} />
          <Char x={1120} y={922 + wob(t * 9, 1) * 2 * shout} s={2.0} dir={-1} v="shadow" pose={{ ...SIT, la: 60, le: 60, ra: 110 * shout + 20, re: 40 }} face={shout > 0.5 ? "grin" : "smirk"} mouth={shout} turn={0.5} />
          {[0, 1, 2, 3, 4].map((i) => { const a = -150 + i * 30; const r0 = 120, r1 = 150 + 20 * Math.sin(t * 14 + i); const cx = 1110, cy = 562; return <line key={i} x1={cx + Math.cos(a * Math.PI / 180) * r0} y1={cy + Math.sin(a * Math.PI / 180) * r0} x2={cx + Math.cos(a * Math.PI / 180) * r1} y2={cy + Math.sin(a * Math.PI / 180) * r1} stroke={C.red} strokeWidth={6} strokeLinecap="round" opacity={shout} />; })}
        </LivingRoom>
      </Scene>
    );
  }
  return (
    <Scene cx={960} cy={560} z={lerp(1.3, 1.42, ramp(t, b, D10_D, SINE))}>
      <LivingRoom mood="night" t={t} lamp={0.7}>
        <circle cx={sx} cy={540} r={300} fill="url(#r-red)" opacity={0.75} />
        <Char x={820} y={922} s={2.0} dir={1} pose={SIT} face="worried" turn={0.45} look={[3, 3]} />
        <Char x={sx} y={922} s={2.0} dir={-1} v="shadow" pose={{ lean: 12 * near, head: 10 * near, la: 14, le: 46, ra: lerp(16, 88, near), re: lerp(50, 8, near), lt: -2, rt: 2 }} face="smile" turn={0.55}
          hold={near > 0.6 ? <Phone w={20} rot={-10} on={near} glow={1} /> : undefined} />
      </LivingRoom>
      {lines.map(([s, at, y], i) => { const k = ramp(t, at, at + 0.35, OUT); return k > 0 ? <g key={i} opacity={k} transform={`translate(${1150 + (1 - k) * 20} ${y}) rotate(-3)`}><Tx x={0} y={0} size={44} w={600} c="#ff6a6a" anchor="middle">{s}</Tx></g> : null; })}
    </Scene>
  );
};

/* s10d · the most dangerous voice sounds exactly like you: the shadow becomes his copy */
const D10Copy: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, cue(15, "دقیقاً") - 0.2, cue(15, "خودت") + 0.3, IO);
  const pulse = Math.max(0, Math.sin(Math.PI * ramp(t, cue(15, "خطرناک‌ترین"), cue(15, "خطرناک‌ترین") + 0.5, LIN)));
  const z = lerp(1, 1.08, ramp(t, D10_D, LS(16) - 0.8, SINE));
  return (
    <Scene cx={960} cy={560} z={z} bg="#0b0b0e">
      <circle cx={1220} cy={520} r={520} fill="url(#r-red)" opacity={(0.8 + 0.4 * pulse) * (1 - 0.65 * k)} />
      <Char x={700} y={1190} s={4.2} dir={1} face="worried" turn={0.85} look={[2, 0]} pose={{ la: 0, ra: 0 }} />
      <g opacity={1 - k}><Char x={1220} y={1190} s={4.2} dir={-1} v="shadow" face="smile" turn={0.85} pose={{ la: 0, ra: 0 }} /></g>
      <g opacity={k}><Char x={1220} y={1190} s={4.2} dir={-1} face="smirk" turn={0.85} pose={{ la: 0, ra: 0 }} /></g>
    </Scene>
  );
};

/* ===================== DAY 14 · the flatline ===================== */
const A14 = LS(17) - 0.5, D14_B = cue(17, "بدون") - 0.1, D14_C = LS(18) - 0.05, D14_D = LS(19) - 0.05, D14_E = cue(19, "همیشه") - 0.1;
const GRAY = "saturate(0.25)";

/* s14a · slumped on the couch, nothing left */
const D14Slump: React.FC<{ t: number }> = ({ t }) => {
  const off = ramp(t, cue(17, "رکود"), cue(17, "رکود") + 0.4);
  const bl = (t - A14) % 2.6;
  return (
    <Scene cx={960} cy={620} z={lerp(1.15, 1.32, ramp(t, A14, D14_B, SINE))} filter={GRAY}>
      <LivingRoom mood="gray" t={t} tv={1} lamp={0.5 * (1 - off)}>
        <Char x={960} y={926} s={2.0} dir={1} pose={{ la: 6, le: 20, ra: 8, re: 22, lean: -12, head: 18, lt: -2, rt: 2 }} face="flat" turn={0.25} look={[-3, 1]} blink={Math.max(0, 1 - Math.abs(bl - 1.3) / 0.12)} />
      </LivingRoom>
    </Scene>
  );
};

/* s14b · no energy, no motivation, no cravings, no joy: four flat lines */
const D14Flat: React.FC<{ t: number }> = ({ t }) => {
  const rows: [string, number][] = [["انرژی", cue(17, "انرژی")], ["حوصله", cue(17, "حوصله")], ["وسوسه", cue(17, "وسوسه")], ["شادی", cue(17, "شادی")]];
  return (
    <Scene>
      {rows.map(([lab, at], i) => {
        const y = 300 + i * 150, k = ramp(t, at - 0.15, at + 0.15, OUT), d = ramp(t, at - 0.1, at + 0.9, LIN);
        const x1 = 360 + 1080 * d;
        const blip = (x: number) => (x > 430 && x < 520 ? -Math.sin(((x - 430) / 90) * Math.PI * 2) * 26 * Math.exp(-((x - 475) ** 2) / 900) : 0);
        const pts: string[] = [];
        for (let x = 360; x <= x1; x += 8) pts.push(`${x},${(y + blip(x)).toFixed(1)}`);
        return (
          <g key={i} opacity={k}>
            <Tx x={1600} y={y + 14} size={46} w={700} c="#c9c9cf">{lab}</Tx>
            <line x1={360} y1={y} x2={1440} y2={y} stroke="#24252c" strokeWidth={3} />
            {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke="#a7a9b0" strokeWidth={5} strokeLinejoin="round" />}
            <circle cx={x1} cy={y} r={8} fill="#e0e0e4" opacity={d < 1 ? 1 : 0.5} />
          </g>
        );
      })}
    </Scene>
  );
};

/* s14c · most people quit right here; he keeps walking (nothing is broken) */
const SIGN = 1150, V = 210;
const D14Quit: React.FC<{ t: number }> = ({ t }) => {
  const t0 = D14_C, ME = 5, N = 11;
  const walkers = Array.from({ length: N }, (_, i) => {
    const x0 = 700 - i * 95, quit = i !== ME && i !== 8;
    const tp = SIGN - 60 - 90 * hash(i + 2);
    const tArr = t0 + (tp - x0) / V;
    if (!quit || t < tArr) {
      const x = x0 + V * (t - t0);
      return { i, x, dir: 1, ph: (t - t0) * 7 + i, face: (i === ME ? "determined" : "flat") as Face };
    }
    return { i, x: tp - V * (t - tArr), dir: -1, ph: (t - t0) * 7 + i, face: "sad" as Face };
  });
  const me = walkers[ME];
  const cam = ramp(t, cue(18, "در") - 0.3, cue(18, "در") + 0.8, IO);
  const cx = lerp(960, Math.max(960, me.x + 120), cam);
  const ok = ramp(t, cue(18, "مشکلی") - 0.1, cue(18, "مشکلی") + 0.3, BACK);
  return (
    <Scene cx={cx} cy={600} z={0.95} filter="saturate(0.45)">
      <defs><linearGradient id="v65-graysky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d1e24" /><stop offset="1" stopColor="#3a3b42" /></linearGradient></defs>
      <rect x={-1500} y={-200} width={6000} height={1060} fill="url(#v65-graysky)" />
      <rect x={-1500} y={860} width={6000} height={500} fill="#121216" />
      <line x1={-1500} y1={860} x2={4500} y2={860} stroke="#30313a" strokeWidth={4} />
      <rect x={SIGN - 6} y={480} width={12} height={380} fill="#3a3b45" />
      <rect x={SIGN - 110} y={470} width={220} height={90} rx={10} fill="#e6dfcf" />
      <Tx x={SIGN} y={532} size={48} font={FT} w={400} c="#2a2620">روز ۱۴</Tx>
      {walkers.filter((w) => w.i !== ME).map((w) => <Char key={w.i} x={w.x} y={860 + walkBob(w.ph)} s={1.35} dir={w.dir} v="ghost" pose={walkPose(w.ph)} face={w.face} turn={0.6} />)}
      <Char x={me.x} y={860 + walkBob(me.ph)} s={1.35} dir={1} pose={walkPose(me.ph)} face={me.face} turn={0.6} glow={0.5} />
      <g transform={`translate(${me.x} ${860 - 330}) scale(${ok})`} opacity={ok}>
        <circle r={34} fill={C.green} />
        <path d="M-15 1 L-4 12 L17 -11" stroke="#10301c" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Scene>
  );
};

/* s14d · used to a flood of dopamine, the brain relearns small pleasures */
const Icon: React.FC<{ k: string; t: number }> = ({ k, t }) => {
  const s = { stroke: C.me, strokeWidth: 5, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === "tea") return <g><path d="M-30 -20 L30 -20 L24 26 Q0 34 -24 26 Z" fill={C.me} /><path d="M30 -10 Q48 -8 44 8 Q40 18 26 16" {...s} />{[-12, 4].map((x, i) => <path key={i} d={`M${x} -32 q8 -12 0 -22 q-8 -10 0 -22`} {...s} strokeWidth={4} opacity={0.5 + 0.4 * Math.sin(t * 4 + i)} />)}</g>;
  if (k === "sun") return <g><circle r={26} fill={C.gold} />{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + t * 0.4; return <line key={i} x1={Math.cos(a) * 36} y1={Math.sin(a) * 36} x2={Math.cos(a) * 48} y2={Math.sin(a) * 48} stroke={C.gold} strokeWidth={5} strokeLinecap="round" />; })}</g>;
  if (k === "walk") return <g><ellipse cx={-14} cy={10} rx={13} ry={22} fill={C.me} transform="rotate(-12 -14 10)" /><ellipse cx={16} cy={-12} rx={13} ry={22} fill={C.me} transform="rotate(10 16 -12)" /></g>;
  return <g><ellipse cx={-12} cy={22} rx={16} ry={12} fill={C.me} transform="rotate(-20 -12 22)" /><path d="M2 20 L2 -34 Q18 -26 30 -38" {...s} strokeWidth={6} /></g>;
};
const D14Dopa: React.FC<{ t: number }> = ({ t }) => {
  const kd = ramp(t, cue(19, "دوپامین") - 0.2, cue(19, "دوپامین") + 0.5, OUT);
  const now = ramp(t, cue(19, "حالا") - 0.1, cue(19, "حالا") + 0.4);
  const items: [string, string][] = [["tea", "چای"], ["sun", "آفتاب"], ["walk", "قدم زدن"], ["note", "موسیقی"]];
  const g0 = cue(19, "ساده") - 0.3, g1 = cue(19, "لذت", 0, true) + 0.6;
  return (
    <Scene>
      <line x1={300} y1={800} x2={1640} y2={800} stroke={C.line2} strokeWidth={4} />
      <g opacity={lerp(1, 0.3, now)}>
        <rect x={380} y={800 - 520 * kd} width={130} height={520 * kd} rx={12} fill={C.red} />
        <g transform={`translate(445 ${760 - 520 * kd - 40})`} opacity={kd}><Phone w={44} on={1} glow={0.6} /></g>
        <Tx x={445} y={860} size={38} w={700} c={C.dim}>قبل</Tx>
      </g>
      {items.map(([k, lab], i) => {
        const x = 860 + i * 230, a = ramp(t, cue(19, "حالا") + 0.1 + i * 0.25, cue(19, "حالا") + 0.5 + i * 0.25, BACK);
        const h = 30 + (120 + 50 * hash(i + 5)) * ramp(t, g0 + i * 0.3, g1 + i * 0.3, IO);
        return (
          <g key={k} opacity={a}>
            <rect x={x - 45} y={800 - h} width={90} height={h} rx={10} fill={C.gold} />
            <g transform={`translate(${x} ${800 - h - 70}) scale(${a})`}><Icon k={k} t={t} /></g>
            <Tx x={x} y={860} size={34} w={700} c={C.me}>{lab}</Tx>
          </g>
        );
      })}
    </Scene>
  );
};

/* s14e · before it gets better there is always a dull stretch: walking through the dip */
const vx = (x: number) => (x < 0.4 ? 0.15 + 0.45 * (1 + Math.cos((Math.PI * x) / 0.4)) / 2 : 0.15 + 0.8 * (1 - Math.cos((Math.PI * (x - 0.4)) / 0.6)) / 2);
const JX = (x: number) => 380 + x * 1160, JY = (v: number) => 820 - v * 560;
const D14Dip: React.FC<{ t: number }> = ({ t }) => {
  const e = LS(20) - 0.8, p = ramp(t, D14_E + 0.2, e - 0.1, LIN);
  const full: string[] = [], done: string[] = [];
  for (let x = 0; x <= 1.0001; x += 0.01) { const s = `${JX(x).toFixed(1)},${JY(vx(x)).toFixed(1)}`; full.push(s); if (x <= p) done.push(s); }
  done.push(`${JX(p).toFixed(1)},${JY(vx(p)).toFixed(1)}`);
  const kb = ramp(t, cue(19, "بهتر") - 0.1, cue(19, "بهتر") + 0.3, BACK), kv = ramp(t, cue(19, "بی‌حوصلگی") - 0.1, cue(19, "بی‌حوصلگی") + 0.3, BACK);
  const face: Face = p < 0.25 ? "neutral" : p < 0.62 ? "tired" : "smile";
  const ph = t * 6;
  return (
    <Scene>
      <polyline points={full.join(" ")} fill="none" stroke="#2a2b33" strokeWidth={8} strokeLinecap="round" />
      <polyline points={done.join(" ")} fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
      <g transform={`translate(${JX(0.4)} ${JY(0.15) + 80}) scale(${kv})`} opacity={kv}><Tx x={0} y={0} size={48} font={FT} w={400} c="#a7a9b0">بی‌حوصلگی</Tx></g>
      <g transform={`translate(${JX(0.9)} ${JY(0.95) - 70}) scale(${kb})`} opacity={kb}><Tx x={0} y={0} size={48} font={FT} w={400} c={C.gold}>بهتر شدن</Tx></g>
      <Char x={JX(p)} y={JY(vx(p)) - 4 + walkBob(ph)} s={0.85} dir={1} pose={walkPose(ph)} face={face} turn={0.6} />
    </Scene>
  );
};

export const D10_SHOTS: Shot[] = [
  { a: A10, R: D10Phone }, { a: D10_B, R: D10Couch }, { a: D10_C, R: D10Whisper }, { a: D10_D, R: D10Copy },
  { a: A14, R: D14Slump }, { a: D14_B, R: D14Flat }, { a: D14_C, R: D14Quit }, { a: D14_D, R: D14Dopa }, { a: D14_E, R: D14Dip },
];
void clamp; void LE; void SINE; void Couch;
