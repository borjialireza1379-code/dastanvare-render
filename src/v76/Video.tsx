// v76 · dr.hamid.china · «دانشگاه‌هایی به اندازه‌ی یه شهر» — 1080×1920, 30 fps, look B (satellite + navy/cream/gold).
import React from "react";
import { AbsoluteFill, Audio, Img, staticFile, useCurrentFrame } from "remotion";
import { C, F, Header, Rich, useBrandFonts } from "./brand";
import { campusBox, kFor } from "./CityMap";
import geoData from "./geo.json";
import { DURATION_S, FPS } from "./script";
import {
  Cam, Captions, Chip, Footprint, Grade, Key, Look, People, Photo, Pin, Sat, SatImg, TitleBlock,
  boxOf, camAt, clamp01, ease, fmt, lerp, pop, prog, progOut, ringsOn, scr, win,
} from "./kit";

export const V76_FPS = FPS;
export const V76_FRAMES = Math.round(DURATION_S * FPS);

type City = { sat: Sat; at: Record<string, [number, number]>; lake?: string; lakeAt?: [number, number] };
const G = geoData as unknown as { mashhad: City; guangzhou: City; beijing: City; asia: { src: string; W: number; H: number; iran: string; pts: Record<string, [number, number]> } };
const ASIA: Sat = { src: G.asia.src, x: 0, y: 0, w: G.asia.W, h: G.asia.H };
const P = G.asia.pts;

// ---------- Mashhad side-by-side layout for a dropped campus ----------
const UNIT: Cam = { cx: 0, cy: 0, s: 1, ox: 0, oy: 0 };
const sideBySide = (key: string, ha: number) => {
  const k = kFor(key, ha);
  const FB = campusBox(UNIT, "ferdowsi", 0, 0), S0 = campusBox(UNIT, key, 0, 0, k);
  const at: [number, number] = [FB.r + 320 - S0.l, (FB.t + FB.b) / 2 - (S0.t + S0.b) / 2 + 120];
  const U = { l: FB.l, r: at[0] + S0.r, t: Math.min(FB.t, at[1] + S0.t), b: Math.max(FB.b, at[1] + S0.b) };
  const view: Cam = { cx: (U.l + U.r) / 2, cy: (U.t + U.b) / 2, s: Math.min(0.16, 930 / (U.r - U.l), 420 / (U.b - U.t)), ox: 535, oy: 980 };
  return { k, at, view };
};
const MH1 = sideBySide("scau", 550), MH2 = sideBySide("tsinghua", 483);

// ---------- shared pieces ----------
const Badge: React.FC<{ x: number; y: number; s: number; top: string; big: string; bottom: string }> = ({ x, y, s, top, big, bottom }) => s <= 0 ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: 184, height: 184, borderRadius: 92, background: C.gold, color: C.navy, direction: "rtl", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.text, boxShadow: "0 12px 30px rgba(0,0,0,.35)", transform: `rotate(-8deg) scale(${s})` }}>
    <div style={{ fontWeight: 800, fontSize: 24, lineHeight: 1 }}>{top}</div>
    <div style={{ fontWeight: 900, fontSize: 70, lineHeight: 1, margin: "10px 0 4px" }}>{big}</div>
    <div style={{ fontWeight: 800, fontSize: 28, lineHeight: 1 }}>{bottom}</div>
  </div>
);
const ScaleBar: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: o, direction: "rtl", fontFamily: F.text, fontWeight: 700, fontSize: 22, color: C.cream }}>
    <div style={{ width: 1000 * s, height: 10, borderLeft: `3px solid ${C.cream}`, borderRight: `3px solid ${C.cream}`, borderBottom: `3px solid ${C.cream}` }} />
    <div style={{ marginTop: 4, textAlign: "center", width: 1000 * s }}>۱ کیلومتر</div>
  </div>
);
const BigTitle: React.FC<{ t: number; a: number; b: number; kicker: string; title: string }> = ({ t, a, b, kicker, title }) => {
  const o = win(t, a, b, 0.3, 0.35);
  if (o <= 0) return null;
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 32% at 50% 47%, rgba(15,34,54,.82) 0%, rgba(15,34,54,0) 100%)", opacity: o }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 760, direction: "rtl", textAlign: "center", opacity: o }}>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 46, color: C.gold, transform: `scale(${pop(t, a, 0.45)})` }}>{kicker}</div>
        <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 104, color: C.cream, lineHeight: 1.35, transform: `scale(${pop(t, a + 0.15, 0.5)})`, textShadow: "0 6px 30px rgba(0,0,0,.6)" }}>{title}</div>
      </div>
    </>
  );
};

/** Mashhad scene: Ferdowsi where it is + a Chinese campus dropped beside it at the narrated area */
const MashhadCompare: React.FC<{ t: number; t0: number; key2: string; L: ReturnType<typeof sideBySide>; dropAt: number; badgeAt: number; badgeTop: string; name: string; dimAt: number }> = ({ t, t0, key2, L, dropAt, badgeAt, badgeTop, name, dimAt }) => {
  const v = camAt(t, [[t0, { ...L.view, s: L.view.s * 1.1 }], [t0 + 6.5, L.view]]);
  const fer = ringsOn(v, "ferdowsi", [0, 0]);
  const dp = progOut(t, dropAt, 0.6);
  const cn = ringsOn(v, key2, L.at, L.k, lerp(1.35, 1, dp));
  const FBX = boxOf(fer), BX = boxOf(ringsOn(v, key2, L.at, L.k));
  const lab = prog(t, t0 + 0.6, 0.4);
  return (
    <>
      <SatImg sat={G.mashhad.sat} v={v} filter="saturate(.85) brightness(1.02) contrast(1.08)" />
      <Grade dim={0.74 * prog(t, dimAt, 0.5)} />
      <div style={{ opacity: 1 - 0.85 * prog(t, dimAt, 0.5) }}>
        <Footprint id={`fer${t0}`} rings={fer} look="cream" draw={prog(t, t0 + 0.3, 0.6)} />
        <div style={{ position: "absolute", left: (FBX.l + FBX.r) / 2 - 150, top: FBX.b + 16, width: 300, direction: "rtl", textAlign: "center", fontFamily: F.text, fontWeight: 900, fontSize: 28, lineHeight: 1.3, color: C.cream, textShadow: "0 2px 10px rgba(0,0,0,.6)", opacity: lab }}>پردیس دانشگاه<br />فردوسی مشهد</div>
        <ScaleBar x={70} y={FBX.b + 110} s={v.s} o={lab} />
        <Chip x={70} y={FBX.t - 74} anchor="left" bg="rgba(15,34,54,.85)" fg={C.cream} size={26} s={pop(t, t0 + 0.5, 0.45)}>مشهد، ایران</Chip>
        {t >= dropAt && <Footprint id={`cn${t0}`} rings={cn} look="gold" draw={1} fill={dp} opacity={clamp01(dp * 1.6)} />}
        {BX.b + 90 < 1290
          ? <Chip x={BX.r} y={BX.b + 22} bg={C.gold} fg={C.navy} size={30} s={pop(t, dropAt + 0.5, 0.45)}>{name}</Chip>
          : <Chip x={BX.l} y={BX.t - 78} anchor="left" bg={C.gold} fg={C.navy} size={30} s={pop(t, dropAt + 0.5, 0.45)}>{name}</Chip>}
        <Badge x={BX.r - 150} y={BX.t - 20} s={pop(t, badgeAt, 0.5)} top={badgeTop} big="2" bottom="برابر" />
      </div>
    </>
  );
};

/** students: Chinese campus (gold) vs University of Tehran (cream), one figure = 1000 students */
const Students: React.FC<{ t: number; a: number; b: number; photo: string; pos?: string; name: string; n: number; num: string; utAt: number; sign: string; signAt: number; extraAt?: number }> = ({ t, a, b, photo, pos, name, n, num, utAt, sign, signAt, extraAt }) => {
  const o = win(t, a, b, 0.4, 0.4);
  if (o <= 0) return null;
  const col = (x: number, ph: string, phPos: string | undefined, title: string, big: string, at: number, people: React.ReactNode) => (
    <div style={{ position: "absolute", left: x - 210, top: 400, width: 420, direction: "rtl", textAlign: "center", opacity: prog(t, at, 0.35) }}>
      <div style={{ position: "relative", height: 210 }}><Photo src={ph} pos={phPos} x={110} y={0} dia={200} s={pop(t, at, 0.5)} /></div>
      <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 30, color: C.cream, marginTop: 18 }}>{title}</div>
      <div style={{ fontFamily: F.text, fontWeight: 900, fontSize: 64, color: C.gold, lineHeight: 1.25 }}>{big}</div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>{people}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {col(790, photo, pos, name, num, a + 0.1, <People n={n} t={t} at={a + 0.5} color={C.gold} hiFrom={extraAt ? 50 : undefined} hiAt={extraAt} cols={8} size={30} />)}
      {col(290, "ut-gate", "50% 60%", "دانشگاه تهران", "حدود ۵۰ هزار", utAt, <People n={50} t={t} at={utAt + 0.3} color={C.cream} cols={8} size={30} />)}
      <div style={{ position: "absolute", left: 490, top: 560, width: 100, textAlign: "center", fontFamily: F.text, fontWeight: 900, fontSize: 90, color: C.gold, transform: `scale(${pop(t, signAt, 0.5)})` }}>{sign}</div>
      {extraAt !== undefined && <Chip x={790} y={1210} anchor="center" bg={C.gold} fg={C.navy} size={30} s={pop(t, extraAt + 0.2, 0.45)}>۱۳ هزار نفر بیشتر</Chip>}
      <div style={{ position: "absolute", left: 0, width: 1080, top: 1262, textAlign: "center", direction: "rtl", fontFamily: F.text, fontWeight: 700, fontSize: 22, color: "rgba(247,245,239,.7)", opacity: prog(t, a + 1, 0.4) * (extraAt !== undefined ? 1 - prog(t, extraAt, 0.3) : 1) }}>هر آدمک = ۱۰۰۰ دانشجو</div>
    </div>
  );
};

// ---------- shots ----------
type Shot = { a: number; b: number; render: (t: number) => React.ReactNode };

const Hook = (t: number) => {
  const v = camAt(t, [[0, { cx: 0, cy: 100, s: 0.3, oy: 1060 }], [3.9, { cx: -500, cy: 350, s: 0.12, oy: 1060 }], [4.4, { cx: -520, cy: 360, s: 0.115, oy: 1060 }]]);
  const r = ringsOn(v, "tsinghua", [0, 0]);
  return (
    <>
      <SatImg sat={G.beijing.sat} v={v} filter="saturate(.85) brightness(1.02) contrast(1.08)" />
      <Grade />
      <Footprint id="hook" rings={r} look="gold" draw={0.35 + 0.65 * prog(t, 0, 1.6)} fill={prog(t, 1.2, 0.8)} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 330, direction: "rtl", textAlign: "center" }}>
        <div style={{ fontFamily: F.text, fontWeight: 900, fontSize: 58, color: C.cream, lineHeight: 1.4, textShadow: "0 4px 20px rgba(0,0,0,.6)" }}>تو چین دانشگاه‌هایی وجود داره</div>
        <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 96, color: C.cream, lineHeight: 1.35, marginTop: 10, transform: `scale(${pop(t, 1.35, 0.5)})`, textShadow: "0 6px 26px rgba(0,0,0,.65)" }}>
          <Rich text="که {اندازه یه شهر} کاملن!" accent={C.gold} />
        </div>
      </div>
      <Pin x={scr(v, 0, 0)[0]} y={scr(v, 0, -1400)[1]} label="پکن" s={pop(t, 2.6, 0.45)} />
    </>
  );
};

/** flight glyph: a campus silhouette ~60 px tall at screen (x, y) */
const Glyph: React.FC<{ k: string; x: number; y: number; s: number }> = ({ k, x, y, s }) => {
  const r = ringsOn({ cx: 0, cy: 0, s: 0.045, ox: 0, oy: 0 }, k, [0, 0]);
  return (
    <svg width={160} height={160} style={{ position: "absolute", left: x - 80, top: y - 80, transform: `scale(${s})`, overflow: "visible" }}>
      <g transform="translate(80 80)">{r.map((q, i) => <path key={i} d={"M" + q.map((p) => p.join(" ")).join("L") + "Z"} fill="#EBD6AC" stroke={C.navy} strokeWidth={4} strokeLinejoin="round" />)}</g>
    </svg>
  );
};
const AsiaMap: React.FC<{ t: number; keys: Key[]; iranAt?: number; flights?: { from: string; k: string; a: number }[]; arc?: { from: string; to: string; a: number; d: number }; pins: [string, string, number, ("left" | "right")?][] }> = ({ t, keys, iranAt, flights = [], arc, pins }) => {
  const v = camAt(t, keys);
  const g = `translate(${(v.ox ?? 540) - v.cx * v.s} ${(v.oy ?? 960) - v.cy * v.s}) scale(${v.s})`;
  const bez = (A: [number, number], B: [number, number], p: number): [number, number] => {
    const M: [number, number] = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - Math.abs(A[0] - B[0]) * 0.28];
    return [(1 - p) ** 2 * A[0] + 2 * (1 - p) * p * M[0] + p * p * B[0], (1 - p) ** 2 * A[1] + 2 * (1 - p) * p * M[1] + p * p * B[1]];
  };
  const arcPath = (A: [number, number], B: [number, number], p: number) => {
    const n = 40, pts = Array.from({ length: n + 1 }, (_, i) => scr(v, ...bez(A, B, (p * i) / n)));
    return "M" + pts.map((q) => q.join(" ")).join("L");
  };
  return (
    <>
      <AbsoluteFill style={{ background: C.ink }} />
      <SatImg sat={ASIA} v={v} filter="saturate(.85) brightness(1.05) contrast(1.06)" />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs><filter id="ig" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
        {iranAt !== undefined && t >= iranAt && (
          <g transform={g} opacity={prog(t, iranAt, 0.7)}>
            <path d={"M-100000 -100000H100000V100000H-100000Z" + G.asia.iran} fill="rgba(8,18,32,.5)" fillRule="evenodd" />
            <path d={G.asia.iran} fill="rgba(233,211,168,.16)" stroke="rgba(10,25,40,.7)" strokeWidth={10} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            <path d={G.asia.iran} fill="none" stroke="#EBD6AC" strokeWidth={4.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter="url(#ig)" />
          </g>
        )}
        {flights.map((f, i) => t >= f.a && <path key={i} d={arcPath(P[f.from], P.mashhad, ease(clamp01((t - f.a) / 1.5)))} fill="none" stroke="#EBD6AC" strokeWidth={4} strokeDasharray="12 10" style={{ filter: "drop-shadow(0 0 3px rgba(10,25,40,.9))" }} />)}
        {arc && t >= arc.a && <path d={arcPath(P[arc.from], P[arc.to], ease(clamp01((t - arc.a) / arc.d)))} fill="none" stroke={C.gold} strokeWidth={4} strokeDasharray="12 10" />}
      </svg>
      {flights.map((f, i) => {
        if (t < f.a) return null;
        const p = ease(clamp01((t - f.a) / 1.5)), [x, y] = scr(v, ...bez(P[f.from], P.mashhad, p));
        return <Glyph key={i} k={f.k} x={x} y={y} s={pop(t, f.a, 0.4) * (1 - 0.4 * prog(t, f.a + 1.3, 0.3))} />;
      })}
      {pins.map(([k, label, at, side]) => { const [x, y] = scr(v, ...P[k]); return <Pin key={k} x={x} y={y} label={label} s={pop(t, at, 0.45)} side={side} />; })}
      <Grade />
    </>
  );
};

const Guangzhou = (t: number) => {
  const v = camAt(t, [[9.7, { cx: 0, cy: 0, s: 0.07, oy: 1010 }], [12.2, { cx: 0, cy: 120, s: 0.24, oy: 1010 }], [20.9, { cx: 0, cy: 150, s: 0.27, oy: 1010 }]]);
  const r = ringsOn(v, "scau", [0, 0]), B = boxOf(r);
  const go = prog(t, 16.3, 0.8);
  // hectare grid: 100 m lines inside the footprint
  const grid: React.ReactNode[] = [];
  if (go > 0) {
    for (let x = -2000; x <= 2000; x += 100) { const [sx] = scr(v, x, 0); grid.push(<line key={"x" + x} x1={sx} y1={B.t} x2={sx} y2={B.b} stroke="rgba(247,245,239,.55)" strokeWidth={1.4} />); }
    for (let y = -1200; y <= 1200; y += 100) { const [, sy] = scr(v, 0, y); grid.push(<line key={"y" + y} x1={B.l} y1={sy} x2={B.r} y2={sy} stroke="rgba(247,245,239,.55)" strokeWidth={1.4} />); }
  }
  return (
    <>
      <SatImg sat={G.guangzhou.sat} v={v} filter="saturate(1.05) brightness(.88) contrast(1.32)" />
      <Grade />
      <Footprint id="gz" rings={r} look="gold" draw={prog(t, 10.3, 1.5)} fill={prog(t, 11.4, 0.6)}><g opacity={go}>{grid}</g></Footprint>
      <Chip x={B.r} y={B.b + 22} bg={C.gold} fg={C.navy} size={30} s={pop(t, 11.6, 0.45)}>دانشگاه کشاورزی جنوب چین</Chip>
      <Chip x={70} y={B.b + 22} anchor="left" bg="rgba(15,34,54,.85)" fg={C.cream} size={26} s={pop(t, 17.2, 0.45)}>هر مربع = ۱ هکتار</Chip>
      <Chip x={70} y={B.t - 74} anchor="left" bg="rgba(15,34,54,.85)" fg={C.cream} size={26} s={pop(t, 10.6, 0.45)}>گوانگژو، چین</Chip>
    </>
  );
};

const FullPhoto: React.FC<{ t: number; a: number; b: number; src: string; pos?: string; filter?: string; children?: React.ReactNode }> = ({ t, a, b, src, pos = "50% 50%", filter, children }) => {
  const p = clamp01((t - a) / (b - a));
  return (
    <>
      <AbsoluteFill style={{ background: C.ink }} />
      <Img src={staticFile(`v76/img/${src}.jpg`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", objectPosition: pos, transform: `scale(${1.14 - 0.1 * p})`, filter }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,34,54,.95) 0%, rgba(15,34,54,.7) 22%, rgba(15,34,54,0) 42%, rgba(15,34,54,0) 60%, rgba(15,34,54,.85) 100%)" }} />
      {children}
    </>
  );
};

const Snow: React.FC<{ t: number; o: number }> = ({ t, o }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
    {Array.from({ length: 90 }, (_, i) => {
      const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 12345.678;
      const fx = r1 - Math.floor(r1), fy = r2 - Math.floor(r2);
      const sp = 60 + fx * 90, sz = 2 + fy * 4;
      const x = fx * 1080 + Math.sin(t * 0.8 + i) * 24, y = (fy * 1920 + t * sp) % 1920;
      return <circle key={i} cx={x} cy={y} r={sz} fill="#fff" opacity={0.35 + fy * 0.45} />;
    })}
  </svg>
);

const Beijing3 = (t: number) => {
  const pku = G.beijing.at.pku, lake = G.beijing.lakeAt!;
  const v = camAt(t, [[63.5, { cx: 0, cy: 150, s: 0.25, oy: 1010 }], [69.2, { cx: 0, cy: 150, s: 0.25, oy: 1010 }], [71.7, { cx: pku[0], cy: pku[1] + 260, s: 0.3, oy: 1010 }],
    [78.3, { cx: pku[0], cy: pku[1] + 260, s: 0.31, oy: 1010 }], [80.4, { cx: lake[0], cy: lake[1] + 200, s: 0.5, oy: 1010 }], [84.2, { cx: lake[0], cy: lake[1] + 200, s: 0.53, oy: 1010 }]]);
  const thu = ringsOn(v, "tsinghua", [0, 0]), pk = ringsOn(v, "pku", pku), PB = boxOf(pk), TB = boxOf(thu);
  const dim = 0.74 * win(t, 63.4, 69.5, 0.4, 0.5);
  const lakeO = prog(t, 80.1, 0.6);
  const lk = G.beijing.lake!.split("M").filter(Boolean).map((s) => s.split("L").map((q) => scr(v, ...(q.split(" ").map(Number) as [number, number]))));
  const LB = boxOf(lk);
  const stat = (x: number, num: number, label: string, at: number) => (
    <div style={{ position: "absolute", left: x - 200, top: 560, width: 400, direction: "rtl", textAlign: "center", opacity: prog(t, at - 0.2, 0.35) * win(t, 63.6, 69.4, 0.3, 0.4) }}>
      <div style={{ width: 300, height: 300, margin: "0 auto", borderRadius: 150, border: `7px solid ${C.gold}`, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,34,54,.6)", transform: `scale(${pop(t, at - 0.2, 0.5)})` }}>
        <span style={{ fontFamily: F.text, fontWeight: 900, fontSize: 150, color: C.gold, lineHeight: 1 }}>{Math.round(num * progOut(t, at, 0.8))}</span>
      </div>
      <div style={{ fontFamily: F.text, fontWeight: 900, fontSize: 44, color: C.cream, marginTop: 26 }}>{label}</div>
    </div>
  );
  return (
    <>
      <SatImg sat={G.beijing.sat} v={v} filter="saturate(.85) brightness(1.02) contrast(1.08)" />
      <Grade dim={dim} />
      <Footprint id="thu3" rings={thu} look={(t < 69.3 ? "gold" : "cream") as Look} draw={1} fill={t < 69.3 ? 1 : 0.6} opacity={1 - 0.8 * win(t, 63.4, 69.5, 0.4, 0.5)} />
      {t > 69.4 && <Chip x={(TB.l + TB.r) / 2} y={TB.b + 18} anchor="center" bg="rgba(15,34,54,.85)" fg={C.cream} size={26} s={pop(t, 70.4, 0.45) * (1 - prog(t, 78.2, 0.4))}>تسینگ‌هوا</Chip>}
      {t >= 72.2 && <Footprint id="pku" rings={pk} look="gold" draw={prog(t, 72.3, 1.3)} fill={prog(t, 73.2, 0.6) * (1 - 0.6 * lakeO)} />}
      {t >= 72.2 && <Chip x={PB.r + 40} y={PB.b + 22} bg={C.gold} fg={C.navy} size={30} s={pop(t, 72.9, 0.45) * (1 - prog(t, 78.2, 0.4))}>دانشگاه پکن</Chip>}
      {t >= 80 && <Footprint id="lake" rings={lk} look="ice" draw={prog(t, 80.1, 0.9)} fill={lakeO} />}
      {t >= 80 && <Chip x={(LB.l + LB.r) / 2} y={LB.t - 80} anchor="center" bg="#EAF3F8" fg={C.navy} size={32} s={pop(t, 80.6, 0.45)}>دریاچه ویمینگ</Chip>}
      {stat(760, 33, "دانشکده و مدرسه", 64.4)}
      {stat(320, 54, "گروه آموزشی", 66.6)}
      {t >= 81.2 && (
        <div style={{ position: "absolute", left: 140, top: 760 + (1 - progOut(t, 81.2, 0.6)) * 260, width: 800, height: 480, borderRadius: 30, overflow: "hidden", boxShadow: `0 0 0 7px ${C.gold}, 0 24px 60px rgba(0,0,0,.5)`, opacity: prog(t, 81.2, 0.35) }}>
          <Img src={staticFile("v76/img/weiming.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "60% 50%", transform: `scale(${1.08 - 0.06 * clamp01((t - 81.2) / 3)})` }} />
        </div>
      )}
    </>
  );
};

const Choice = (t: number) => {
  const cards: [string, string, string, string][] = [["scau-campus", "68% 50%", "کشاورزی", "جنوب چین"], ["thu-gate", "50% 40%", "دانشگاه", "تسینگ‌هوا"], ["weiming", "92% 30%", "دانشگاه", "پکن"]];
  const q1 = 1 - prog(t, 90.9, 0.3);
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% 45%, ${C.navy2} 0%, ${C.navy} 55%, ${C.ink} 100%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.25 }}>
        {[260, 380, 500, 620].map((r, i) => <circle key={i} cx={540} cy={790} r={r + 12 * Math.sin(t * 1.2 + i)} fill="none" stroke={C.gold} strokeWidth={1.5} strokeDasharray="4 12" />)}
      </svg>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 400, textAlign: "center", direction: "rtl" }}>
        {q1 > 0 && <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 96, color: C.cream, opacity: q1, transform: `scale(${pop(t, 89.75, 0.5)})` }}>صادقانه بگو</div>}
        {t > 90.9 && <div style={{ position: "absolute", left: 0, width: 1080, top: 0, fontFamily: F.display, fontWeight: 700, fontSize: 118, color: C.gold, transform: `scale(${pop(t, 91.0, 0.5)})` }}>کدوم یکی؟</div>}
      </div>
      {cards.map(([src, pos, l1, l2], i) => {
        const x = 790 - i * 300, at = 91.3 + i * 0.25, s = pop(t, at, 0.5);
        return (
          <div key={i} style={{ position: "absolute", left: x - 135, top: 620, width: 270, direction: "rtl", textAlign: "center" }}>
            <div style={{ position: "relative", height: 270 }}><Photo src={src} pos={pos} x={10} y={10} dia={250} s={s} /></div>
            <div style={{ position: "absolute", left: 190, top: -6, width: 74, height: 74, borderRadius: 37, background: C.gold, color: C.navy, fontFamily: F.text, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop(t, at + 0.2, 0.4)})` }}>{i + 1}</div>
            <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 34, color: C.cream, lineHeight: 1.3, marginTop: 22, opacity: prog(t, at + 0.2, 0.3) }}>{l1}<br />{l2}</div>
          </div>
        );
      })}
      <Chip x={540} y={1100} anchor="center" bg={C.gold} fg={C.navy} size={38} s={pop(t, 93.2, 0.5) * (1 + 0.04 * Math.sin((t - 93.2) * 6))}>۱، ۲ یا ۳؟ کامنت کن</Chip>
    </>
  );
};

const Cta = (t: number) => {
  const tap = 100.15, done = t >= tap + 0.12;
  const hx = lerp(860, 640, progOut(t, 99.4, 0.6)), hy = lerp(1320, 1125, progOut(t, 99.4, 0.6)) + (t > tap - 0.1 && t < tap + 0.15 ? 8 : 0);
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% 40%, ${C.navy2} 0%, ${C.navy} 55%, ${C.ink} 100%)` }} />
      <div style={{ position: "absolute", left: 350, top: 380, width: 380, height: 380 }}>
        <Photo src="hamid" pos="50% 20%" x={0} y={0} dia={380} s={pop(t, 95.9, 0.6)} />
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 820, textAlign: "center", direction: "rtl", opacity: prog(t, 96.2, 0.4) }}>
        <div style={{ fontFamily: F.text, fontWeight: 900, fontSize: 48, color: C.cream }}>دکتر حمیدرضا حاجی حسینی</div>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 34, color: C.gold, marginTop: 8 }}>پذیرش دانشجو در چین</div>
      </div>
      <div style={{ position: "absolute", left: 340, top: 1060, width: 400, height: 110, borderRadius: 55, background: done ? C.cream : C.gold, color: C.navy, direction: "rtl", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: F.text, fontWeight: 900, fontSize: 48,
        transform: `scale(${pop(t, 96.6, 0.5) * (t > tap - 0.05 && t < tap + 0.2 ? 0.94 : 1)})`, boxShadow: "0 16px 40px rgba(0,0,0,.4)" }}>
        {done ? "فالو شد ✓" : "+ فالو"}
      </div>
      {t > 99.3 && (
        <svg width={90} height={110} viewBox="0 0 90 110" style={{ position: "absolute", left: hx, top: hy, opacity: prog(t, 99.3, 0.3) * (1 - prog(t, 101.2, 0.4)) }}>
          <path d="M30 8 C30 2 40 2 40 8 L40 48 L44 48 L44 36 C44 30 54 30 54 36 L54 50 L58 50 L58 42 C58 36 68 36 68 42 L68 54 L72 54 L72 50 C72 44 82 44 82 50 L82 76 C82 96 70 106 54 106 L44 106 C34 106 28 100 22 92 L8 70 C4 64 12 58 18 63 L30 74 Z" fill={C.cream} stroke={C.navy} strokeWidth={4} strokeLinejoin="round" />
        </svg>
      )}
    </>
  );
};

const SHOTS: Shot[] = [
  { a: 0, b: 4.3, render: Hook },
  { a: 3.9, b: 10.25, render: (t) => (
    <AsiaMap t={t} keys={[[3.9, { cx: 3250, cy: 1718, s: 0.62 }], [4.6, { cx: 3200, cy: 1718, s: 0.62 }], [7.4, { cx: 950, cy: 1648, s: 0.62 }], [8.35, { cx: 960, cy: 1648, s: 0.62 }], [10.0, { cx: 3363, cy: 2246, s: 3.2 }]]}
      iranAt={5.4} flights={[{ from: "beijing", k: "tsinghua", a: 4.6 }, { from: "beijing", k: "pku", a: 4.85 }, { from: "guangzhou", k: "scau", a: 5.1 }]}
      pins={[["beijing", "پکن", 4.1], ["guangzhou", "گوانگژو", 4.25], ["mashhad", "مشهد", 6.4, "right"], ["tehran", "تهران", 6.6]]} />
  ) },
  { a: 9.7, b: 20.9, render: Guangzhou },
  { a: 20.3, b: 33.9, render: (t) => (
    <>
      <MashhadCompare t={t} t0={20.3} key2="scau" L={MH1} dropAt={22.1} badgeAt={23.6} badgeTop="بیش از" name="دانشگاه کشاورزی جنوب چین" dimAt={27.2} />
      <Students t={t} a={27.4} b={33.7} photo="scau-campus" pos="68% 50%" name="کشاورزی جنوب چین" n={50} num="بیش از ۵۰ هزار" utAt={30.2} sign="≈" signAt={29.9} />
    </>
  ) },
  { a: 33.5, b: 37.6, render: (t) => (
    <FullPhoto t={t} a={33.5} b={37.6} src="scau-campus" pos="62% 50%">
      <div style={{ position: "absolute", left: 0, width: 1080, top: 380, textAlign: "center", direction: "rtl" }}>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 40, color: C.gold, opacity: prog(t, 34.0, 0.4) }}>سال تأسیس دانشگاه کشاورزی جنوب چین</div>
        <div style={{ fontFamily: F.text, fontWeight: 900, fontSize: 220, color: C.cream, lineHeight: 1.1, transform: `scale(${pop(t, 34.2, 0.5)})`, textShadow: "0 8px 40px rgba(0,0,0,.6)" }}>{Math.round(lerp(1850, 1909, progOut(t, 34.3, 1.0)))}</div>
      </div>
    </FullPhoto>
  ) },
  { a: 37.2, b: 41.3, render: (t) => (
    <>
      <AsiaMap t={t} keys={[[37.2, { cx: 3363, cy: 2246, s: 1.3 }], [37.9, { cx: 3370, cy: 2218, s: 1.1 }], [39.9, { cx: 3505, cy: 1345, s: 1.1 }], [41.3, { cx: 3505, cy: 1345, s: 2.4 }]]}
        arc={{ from: "guangzhou", to: "beijing", a: 37.9, d: 2.0 }} pins={[["guangzhou", "گوانگژو", 37.3], ["beijing", "پکن", 39.4]]} />
      <BigTitle t={t} a={37.45} b={40.7} kicker="دانشگاه دوم" title="تسینگ‌هوا · پکن" />
    </>
  ) },
  { a: 40.9, b: 52.9, render: (t) => {
    const v = camAt(t, [[40.9, { cx: 0, cy: 0, s: 0.08, oy: 1010 }], [43.0, { cx: 0, cy: 150, s: 0.22, oy: 1010 }], [52.9, { cx: 0, cy: 180, s: 0.25, oy: 1010 }]]);
    const r = ringsOn(v, "tsinghua", [0, 0]), B = boxOf(r);
    const card = Math.min(pop(t, 44.75, 0.55), 1 - prog(t, 49.0, 0.4));
    return (
      <>
        <SatImg sat={G.beijing.sat} v={v} filter="saturate(.85) brightness(1.02) contrast(1.08)" />
        <Grade />
        <Footprint id="thu" rings={r} look="gold" draw={prog(t, 41.2, 1.5)} fill={prog(t, 42.3, 0.6)} />
        <Chip x={B.r} y={B.b + 22} bg={C.gold} fg={C.navy} size={30} s={pop(t, 41.9, 0.45)}>دانشگاه تسینگ‌هوا</Chip>
        <Chip x={70} y={B.b + 22} anchor="left" bg="rgba(15,34,54,.85)" fg={C.cream} size={28} s={pop(t, 42.5, 0.45) * (1 - prog(t, 44.6, 0.3))}>روی باغ‌های امپراتوری</Chip>
        {card > 0 && (
          <div style={{ position: "absolute", left: 90, top: 700, width: 900, height: 560, borderRadius: 30, overflow: "hidden", transform: `scale(${card})`, boxShadow: `0 0 0 7px ${C.gold}, 0 24px 60px rgba(0,0,0,.55)` }}>
            <Img src={staticFile("v76/img/thu-gate2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 45%", transform: `scale(${1.1 - 0.08 * clamp01((t - 44.75) / 4)})` }} />
            <div style={{ position: "absolute", left: 24, top: 24, direction: "rtl", background: C.gold, color: C.navy, fontFamily: F.text, fontWeight: 900, fontSize: 40, padding: "8px 24px 12px", borderRadius: 18, transform: `scale(${pop(t, 47.0, 0.45)})`, transformOrigin: "0 0" }}>دروازه‌ی تاریخی · ۱۹۰۹</div>
          </div>
        )}
      </>
    );
  } },
  { a: 52.4, b: 63.9, render: (t) => (
    <>
      <MashhadCompare t={t} t0={52.4} key2="tsinghua" L={MH2} dropAt={52.75} badgeAt={53.55} badgeTop="تقریباً" name="دانشگاه تسینگ‌هوا" dimAt={56.2} />
      <Students t={t} a={56.4} b={63.7} photo="thu-gate" pos="50% 40%" name="دانشگاه تسینگ‌هوا" n={63} num="بیش از ۶۳ هزار" utAt={59.3} sign=">" signAt={59.6} extraAt={60.1} />
    </>
  ) },
  { a: 63.5, b: 84.0, render: (t) => (
    <>
      {Beijing3(t)}
      <BigTitle t={t} a={69.55} b={71.9} kicker="دانشگاه سوم" title="دانشگاه پکن" />
    </>
  ) },
  { a: 83.6, b: 89.9, render: (t) => (
    <>
      <AbsoluteFill style={{ background: C.ink }} />
      <Img src={staticFile("v76/img/weiming-skate.jpg")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover", filter: "blur(28px) brightness(.55) saturate(.8)", transform: "scale(1.15)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,34,54,.92) 0%, rgba(15,34,54,.35) 30%, rgba(15,34,54,.35) 70%, rgba(15,34,54,.9) 100%)" }} />
      <div style={{ position: "absolute", left: 50, top: 470, width: 980, height: 735, borderRadius: 34, overflow: "hidden", boxShadow: "0 0 0 7px #EAF3F8, 0 30px 70px rgba(0,0,0,.55)", transform: `scale(${0.9 + 0.1 * progOut(t, 83.6, 0.6)})` }}>
        <Img src={staticFile("v76/img/weiming-skate.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 70%", transform: `scale(${1.16 - 0.12 * clamp01((t - 83.6) / 6.3)}) translateX(${(1 - clamp01((t - 83.6) / 6.3)) * 18}px)`, transformOrigin: "35% 80%", filter: "saturate(.92) brightness(1.04)" }} />
      </div>
      <Snow t={t} o={prog(t, 83.9, 0.6)} />
      <Chip x={1030} y={392} bg="#EAF3F8" fg={C.navy} size={32} s={pop(t, 84.2, 0.45)}>زمستون · دریاچه ویمینگ</Chip>
      <Chip x={540} y={1160} anchor="center" bg={C.gold} fg={C.navy} size={38} s={pop(t, 87.1, 0.45)}>اسکیت روی یخ</Chip>
    </>
  ) },
  { a: 89.5, b: 96.2, render: Choice },
  { a: 95.8, b: 200, render: Cta },
];

/** key moments for checking: frame i of V76-Look shows second LOOK_T[i] */
export const LOOK_T = [0, 1.9, 5.2, 6.9, 9.3, 11.5, 14.2, 17.8, 24.2, 28.8, 31.5, 35.3, 38.6, 42.8, 46.5, 51.0, 54.2, 61.0, 65.5, 67.6, 70.6, 74.0, 76.2, 81.0, 82.6, 87.4, 90.3, 93.8, 97.5, 100.6];
export const V76Look: React.FC = () => <V76 tOverride={LOOK_T[useCurrentFrame()] ?? 0} silent />;

export const V76: React.FC<{ silent?: boolean; tOverride?: number }> = ({ silent, tOverride }) => {
  useBrandFonts();
  const frame = useCurrentFrame();
  const t = tOverride ?? frame / FPS;
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      {SHOTS.filter((s) => t >= s.a && t < s.b).map((s, i) => (
        <AbsoluteFill key={s.a} style={{ opacity: s.a === 0 ? 1 : prog(t, s.a, 0.4) }}>{s.render(t)}</AbsoluteFill>
      ))}
      <TitleBlock t={t} a={10.2} b={27.3} kicker="دانشگاه اول · گوانگژو" title={["دانشگاه کشاورزی", "جنوب چین"]} photo="scau-campus" pos="68% 50%" num={{ at: 13.15, to: 550, unit: "هکتار" }} sub={{ at: 16.5, text: `${fmt(5500000)} متر مربع` }} />
      <TitleBlock t={t} a={41.0} b={56.3} kicker="دانشگاه دوم · پکن" title={["دانشگاه", "تسینگ‌هوا"]} photo="thu-gate" pos="50% 40%" num={{ at: 50.2, to: 483, unit: "هکتار" }} />
      <TitleBlock t={t} a={72.1} b={80.3} kicker="دانشگاه سوم · پکن" title={["دانشگاه", "پکن"]} photo="weiming" pos="92% 30%" num={{ at: 73.3, to: 275, unit: "هکتار" }} sub={{ at: 75.6, text: "بیش از ۵۲ هزار دانشجو" }} />
      <Header dark top={110} />
      <Captions t={t} />
      {!silent && <Audio src={staticFile("v76/mix.wav")} />}
    </AbsoluteFill>
  );
};
