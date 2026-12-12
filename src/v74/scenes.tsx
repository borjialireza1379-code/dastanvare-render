import React from "react";
import { Easing, Freeze, Img, OffthreadVideo, Sequence } from "remotion";
import ASSETS from "./assets.json";
import {
  CardShell, Desk, Dust, FA, FAN, FA_T, FA_UI, FPS, G, GOLD, INK, IO, LIN, MuseumShot, OUT, Pill, Rd, Row, SH, SOFT, SW, Sparkle, Stamp, TYPE, OLD,
  cl, goldText, img, lerp, ramp, rnd,
} from "./base";

/* ---------- reconstruction slots: the user's Flow clips / stills, or a code-drawn fallback ---------- */
type Asset = { kind: "video" | "still"; file: string; dur?: number; still?: string | null } | null;
export const hasRecon = (name: string) => !!(ASSETS as Record<string, Asset>)[name];
/** file of a still / portrait the user made (undefined if it is not there yet → the card keeps its «؟» silhouette) */
export const assetFile = (name: string) => (ASSETS as Record<string, Asset>)[name]?.file;
/** plays the clip slowed to fill the slot (≤ 1×), holds its last frame; stills get a slow push */
// per-shot crop: 02 has a film-frame border, 05 a tiny mark in the top-right corner
const CROP: Record<string, number> = { "02-riverbank": 1.06, "05-officer": 1.08 };
export const Recon: React.FC<{ name: string; t: number; a: number; b: number; rate?: number; push?: number; pos?: string; offset?: number; children?: React.ReactNode }> = ({ name, t, a, b, rate, push = 0.03, pos = "50% 50%", offset = 0, children }) => {
  const as = (ASSETS as Record<string, Asset>)[name];
  if (!as) return <>{children}</>;
  const len = b - a;
  const grade: React.CSSProperties = { filter: "sepia(.12) contrast(1.05) saturate(.92)", transform: `scale(${CROP[name] ?? 1})`, transformOrigin: pos };
  if (as.kind === "video" && as.dur) {
    const rest = Math.max(0.5, as.dur - offset);
    const r = rate ?? cl(rest / Math.max(0.5, len), 0.6, 1);
    const from = Math.round(a * FPS);
    const playable = Math.floor((rest / r) * FPS) - 2;
    const local = Math.round((t - a) * FPS);
    const sf = Math.round(offset * FPS);
    return (
      <div style={{ position: "absolute", inset: 0, background: "#000", overflow: "hidden" }}>
        <Sequence from={from} layout="none">
          {local < playable ? (
            <OffthreadVideo src={img(as.file)} muted playbackRate={r} startFrom={sf} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, ...grade }} />
          ) : (
            <Freeze frame={playable - 1}><OffthreadVideo src={img(as.file)} muted playbackRate={r} startFrom={sf} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, ...grade }} /></Freeze>
          )}
        </Sequence>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(5,3,2,.6) 100%)" }} />
      </div>
    );
  }
  const u = SOFT(cl((t - a) / Math.max(0.5, len)));
  return (
    <div style={{ position: "absolute", inset: 0, background: "#000", overflow: "hidden" }}>
      <Img src={img(as.file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, ...grade, transform: `scale(${(CROP[name] ?? 1) * (1 + push * u)})` }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(5,3,2,.6) 100%)" }} />
    </div>
  );
};

/* ---------- fallback: real gold in the dark under a flickering lantern (the cut pieces are real: Nickmard Khoey photo) ---------- */
export const LanternGold: React.FC<{ t: number; a: number; b: number; src?: string; pos?: string; box?: [number, number, number, number] }> = ({ t, a, b, src = "real/chopped.jpg", pos = "50% 50%", box }) => {
  const fl = 0.86 + 0.14 * Math.sin(t * 8.3) * Math.sin(t * 2.9 + 0.7);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#030201" }}>
      <MuseumShot t={t} a={a} b={b} src={src} pos={pos} fit="contain" box={box ?? [SW / 2 - 520, 0, 1040, SH]} drift={[0, -12, 0.04]} light={[0.45, 0.35]} warm={0.3} bg="#030201" />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 46% 62% at 54% 46%, rgba(255,170,80,${0.1 * fl}) 0%, rgba(0,0,0,0) 60%), radial-gradient(ellipse 70% 80% at 50% 50%, rgba(0,0,0,0) 40%, rgba(2,1,1,${0.9 - 0.1 * fl}) 100%)` }} />
      <Dust t={t} n={36} box={[SW / 2 - 600, 0, 1200, SH]} a={0.45} seed={3} />
    </div>
  );
};

/* ---------- fallback: the riverbank cut-away (water eats the bank, a chunk falls, gold glints in the soil) ---------- */
export const BankCut: React.FC<{ t: number; fall: number; glint: number; many?: number }> = ({ t, fall, glint, many = 1e9 }) => {
  const f = ramp(t, fall, fall + 1.8, Easing.in(Easing.quad));
  const g = ramp(t, glint, glint + 0.8);
  const m = ramp(t, many, many + 1.2);
  const wave = (k: number) => Array.from({ length: 25 }, (_, i) => `${i === 0 ? "M" : "L"}${i * 80},${820 + k * 22 + 10 * Math.sin(i * 0.9 + t * 1.4 + k)}`).join("") + `L${SW},${SH}L0,${SH}Z`;
  const golds = Array.from({ length: 34 }, (_, i) => ({ x: 980 + rnd(i * 3) * 520, y: 560 + rnd(i * 7) * 230, r: 5 + rnd(i * 11) * 9, show: i < 3 ? g : m }));
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#1b2430 0%,#3a3328 46%,#20160d 100%)" }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b5236" /><stop offset=".5" stopColor="#4a3724" /><stop offset="1" stopColor="#2c2014" /></linearGradient>
          <linearGradient id="riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6d6a55" /><stop offset="1" stopColor="#2e2c22" /></linearGradient>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE7B0" /><stop offset=".6" stopColor="#F2B860" /><stop offset="1" stopColor="#9A5E22" /></linearGradient>
        </defs>
        {/* the bank (right) with soil layers */}
        <path d="M900,440 C960,430 1100,420 1920,410 L1920,1080 L900,1080 Z" fill="url(#soil)" />
        {[500, 600, 700].map((y, i) => <path key={i} d={`M920,${y} C1100,${y - 8} 1400,${y + 10} 1920,${y - 4}`} stroke="rgba(30,20,10,.35)" strokeWidth={3} fill="none" />)}
        {/* the chunk that falls */}
        <g transform={`translate(${-f * 160},${f * 360}) rotate(${-f * 24} 900 560)`} opacity={1 - f * 0.6}>
          <path d="M760,446 C800,440 860,438 905,440 L930,560 L900,700 L780,720 C760,640 740,540 760,446 Z" fill="#5a4430" stroke="rgba(20,12,6,.5)" strokeWidth={2} />
        </g>
        {/* gold in the freshly exposed face */}
        {golds.map((p, i) => p.show > 0.01 && (
          <g key={i} opacity={p.show}>
            <ellipse cx={p.x - 80 + (i < 3 ? -60 : 0)} cy={p.y} rx={p.r * 1.5} ry={p.r} fill="url(#bg2)" transform={`rotate(${rnd(i) * 60 - 30} ${p.x} ${p.y})`} />
          </g>
        ))}
        {[0, 1, 2].map((i) => <Sparkle key={i} x={900 + i * 70} y={600 + i * 40} r={18} a={g * Math.max(0, Math.sin(t * 2.2 + i * 2))} />)}
        {/* river */}
        <path d={wave(0)} fill="url(#riv)" opacity={0.95} />
        <path d={wave(1)} fill="rgba(40,38,30,.6)" />
        {f > 0 && f < 1 && <ellipse cx={760 - f * 40} cy={830} rx={120 * f} ry={18 * f} fill="none" stroke={`rgba(230,225,200,${0.6 * (1 - f)})`} strokeWidth={3} />}
      </svg>
      <Dust t={t} n={20} a={0.25} seed={9} />
    </div>
  );
};

/* ---------- fallback: the goldsmith's bench (hammer on a gold sheet, a copy taking shape) ---------- */
export const Bench: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  // one stroke every 1.4 s: quick fall (0–0.25 s), contact at 0.25 s (spark + the hit sound in make-audio.mjs), slow lift
  const ph = ((t - a) % 1.4 + 1.4) % 1.4;
  const up = ph < 0.25 ? Easing.in(Easing.quad)(ph / 0.25) : 1 - IO(cl((ph - 0.25) / 1.15));
  const hit = ph - 0.25;
  const lamp = 0.9 + 0.1 * Math.sin(t * 7.3) * Math.sin(t * 2.1);
  const prog = ramp(t, a, a + 8, LIN);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 70% at 45% 55%, #3a2410 0%, #150c05 60%, #050302 100%)" }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="sheet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE7B0" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#9A5E22" /></linearGradient>
          <radialGradient id="lmp"><stop offset="0" stopColor="rgba(255,190,100,.5)" /><stop offset="1" stopColor="rgba(255,190,100,0)" /></radialGradient>
        </defs>
        <circle cx={1450} cy={330} r={420 * lamp} fill="url(#lmp)" />
        {/* bench */}
        <path d="M0,700 L1920,640 L1920,1080 L0,1080 Z" fill="#2a1a0c" />
        <path d="M0,700 L1920,640" stroke="rgba(242,184,96,.35)" strokeWidth={3} />
        {/* anvil */}
        <path d="M760,640 L1120,630 L1100,690 L1000,700 L1010,800 L880,800 L890,700 L790,690 Z" fill="#2b2b2e" stroke="#6a6a70" strokeWidth={3} />
        {/* the copy (an armlet ring) taking shape on the sheet */}
        <rect x={840} y={600} width={220} height={34} rx={6} fill="url(#sheet)" />
        <ellipse cx={950} cy={585} rx={110 * (0.4 + 0.6 * prog)} ry={36 * (0.4 + 0.6 * prog)} fill="none" stroke="url(#sheet)" strokeWidth={12} opacity={0.3 + 0.7 * prog} />
        {/* hammer */}
        <g transform={`translate(1010,${420 + 150 * up}) rotate(${-24 + 24 * up})`}>
          <rect x={-10} y={-200} width={20} height={200} rx={6} fill="#5a3a1e" />
          <rect x={-46} y={-26} width={92} height={40} rx={6} fill="#4a4a50" stroke="#8a8a92" strokeWidth={2} />
        </g>
        {hit >= 0 && hit < 0.16 && Array.from({ length: 8 }, (_, i) => <Sparkle key={i} x={980 + (rnd(i + Math.floor((t - a) / 1.4)) - 0.5) * 120} y={590 - rnd(i * 3 + Math.floor((t - a) / 1.4)) * 50} r={6 + 6 * rnd(i)} a={1 - hit / 0.16} />)}
        {/* tools on the bench */}
        {[[300, 760, 18], [420, 790, -10], [1500, 740, 8]].map(([x, y, r], i) => <rect key={i} x={x} y={y} width={180} height={12} rx={6} fill="#6a6a70" transform={`rotate(${r} ${x} ${y})`} />)}
      </svg>
      <Dust t={t} n={30} a={0.35} seed={5} />
    </div>
  );
};

/* ---------- title card ---------- */
export const TitleCard: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  const k = ramp(t, a, a + 0.9, SOFT), ko = ramp(t, b - 0.5, b, IO);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#050302" }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.32 * k * (1 - ko) }}>
        <MuseumShot t={t} a={a} b={b + 2} src="real/armlet.jpg" fit="contain" box={[SW / 2 - 560, 0, 1120, SH]} drift={[0, 0, 0.03]} bg="#050302" />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: SH / 2 - 210, textAlign: "center", opacity: k * (1 - ko) }}>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 40, color: INK, letterSpacing: 1, opacity: 0.9 }}>عجیب‌ترین گنج‌های تاریخ</div>
        <div style={{ marginTop: 10 }}><Pill text="قسمت اول" fs={30} /></div>
        <div style={{ marginTop: 26, clipPath: `inset(-40% -2% -40% ${(1 - ramp(t, a + 0.3, a + 1.3, SOFT)) * 100}%)` }}>
          <div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: 190, lineHeight: 1.2, ...goldText }}>گنج جیحون</div>
        </div>
      </div>
    </div>
  );
};

/* ---------- case file (پرونده) ---------- */
export const CaseFile: React.FC<{ t: number; a: number; b: number; title: string; rows: { label: string; at: number; v: React.ReactNode }[]; stamps?: { text: string; at: number; x: number; y: number; tone?: "red" | "gold"; rot?: number; fs?: number }[]; x?: number; w?: number; h?: number; pill?: string }> =
  ({ t, a, b, title, rows, stamps = [], x = 980, w = 860, h = 640, pill = "پرونده‌ی شماره‌ی ۱" }) => {
    const k = ramp(t, a, a + 0.6) * (1 - ramp(t, b - 0.35, b, IO));
    const y = (SH - h) / 2;
    return (
      <CardShell x={x} y={y} w={w} h={h} k={k} sweep={ramp(t, a, a + 1.4, LIN)} from="r">
        <div style={{ position: "absolute", right: 46, left: 46, top: 40 }}>
          <Pill text={pill} fs={28} />
          <div style={{ marginTop: 10, height: 92 }}><div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: 64, lineHeight: 1.25, ...goldText }}>{title}</div></div>
          <div style={{ marginTop: 16 }}>{rows.map((r) => <Row key={r.label} t={t} at={r.at} label={r.label} fs={40}>{r.v}</Row>)}</div>
        </div>
        {stamps.map((s, i) => <Stamp key={i} x={s.x} y={s.y} text={s.text} t={t} at={s.at} tone={s.tone} rot={s.rot} fs={s.fs ?? 50} />)}
      </CardShell>
    );
  };

/* ---------- the ID card with no entries (شناسنامه) ---------- */
export const IdCard: React.FC<{ t: number; a: number; b: number; stamp: number }> = ({ t, a, b, stamp }) => {
  const k = ramp(t, a, a + 0.6) * (1 - ramp(t, b - 0.35, b, IO));
  if (k <= 0) return null;
  const fields = ["نام", "محل تولد", "تاریخ تولد", "صادره از", "نام پدر"];
  return (
    <div style={{ position: "absolute", left: SW / 2 - 380, top: SH / 2 - 300, width: 760, height: 600, opacity: k, transform: `translateY(${(1 - k) * 40}px) rotate(-2deg)` }}>
      <div dir="rtl" style={{ position: "absolute", inset: 0, borderRadius: 18, background: "linear-gradient(160deg,#e9dcc0,#d4c19a)", boxShadow: "0 30px 60px rgba(0,0,0,.7)", border: "2px solid #8a6a3a", padding: "34px 50px" }}>
        <div style={{ textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 64, color: "#4a2c10" }}>شناسنامه</div>
        <div style={{ textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 28, color: "#6a4a2a", marginTop: -4 }}>گنج جیحون</div>
        <div style={{ marginTop: 26 }}>
          {fields.map((f, i) => (
            <div key={f} style={{ display: "flex", alignItems: "baseline", gap: 18, height: 62, borderBottom: "2px dotted rgba(74,44,16,.45)", opacity: ramp(t, a + 0.3 + i * 0.25, a + 0.6 + i * 0.25) }}>
              <span style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: "#4a2c10", minWidth: 170 }}>{f}:</span>
              <span style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 40, color: "rgba(160,40,30,.85)" }}>{i === 0 ? "" : "؟"}</span>
            </div>
          ))}
        </div>
      </div>
      <Stamp x={380} y={330} text="بی‌شناسنامه" t={t} at={stamp} fs={84} rot={-12} />
    </div>
  );
};

/* ---------- scale of forces: «سپاه ✕ · گروه سرباز ✕ · ۱ + ۲» ---------- */
export const Forces: React.FC<{ t: number; a: number; b: number; x1: number; x2: number; one: number }> = ({ t, a, b, x1, x2, one }) => {
  const k = ramp(t, a, a + 0.5) * (1 - ramp(t, b - 0.3, b, IO));
  const Soldiers: React.FC<{ n: number; cols: number; s: number }> = ({ n, cols, s }) => (
    <svg width={cols * 34 * s} height={Math.ceil(n / cols) * 58 * s}>
      {Array.from({ length: n }, (_, i) => {
        const x = (i % cols) * 34 * s + 17 * s, y = Math.floor(i / cols) * 58 * s + 10 * s;
        return <g key={i} transform={`translate(${x},${y}) scale(${s})`}><circle cy={8} r={8} fill="#C9A06A" /><rect x={-10} y={18} width={20} height={30} rx={6} fill="#8a6a40" /><line x1={12} y1={2} x2={12} y2={48} stroke="#5a4a30" strokeWidth={3} /></g>;
      })}
    </svg>
  );
  const box = (title: string, crossAt: number, children: React.ReactNode, red = true) => {
    const c = ramp(t, crossAt, crossAt + 0.35);
    return (
      <div style={{ position: "relative", padding: 30, borderRadius: 24, background: "rgba(30,19,10,.9)", border: "1.5px solid rgba(242,184,96,.5)", minWidth: 420, textAlign: "center" }}>
        <div dir="rtl" style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 52, color: INK, marginBottom: 14 }}>{title}</div>
        <div style={{ opacity: 1 - 0.55 * c }}>{children}</div>
        {red && c > 0 && <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }} viewBox="0 0 100 100" preserveAspectRatio="none"><path d={`M8,8 L${8 + 84 * c},${8 + 84 * c} M92,8 L${92 - 84 * c},${8 + 84 * c}`} stroke="#E0483A" strokeWidth={2.2} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 9 }} /></svg>}
      </div>
    );
  };
  const ko = ramp(t, one, one + 0.6);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)", opacity: k }}>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center", gap: 70, opacity: 1 - 0.75 * ko, transform: "scale(1.45)", transformOrigin: "50% 0%" }}>
        <div style={{ opacity: ramp(t, a, a + 0.5) }}>{box("سپاه", x1, <Soldiers n={40} cols={10} s={0.8} />)}</div>
        <div style={{ opacity: ramp(t, x1 + 0.2, x1 + 0.7) }}>{box("گروه سرباز", x2, <Soldiers n={12} cols={6} s={0.9} />)}</div>
      </div>
      {ko > 0 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, bottom: 110, textAlign: "center", opacity: ko, transform: `translateY(${(1 - ko) * 20}px)` }}>
          <div style={{ display: "inline-flex", gap: 30, alignItems: "center", padding: "18px 50px", borderRadius: 30, background: "rgba(30,19,10,.92)", border: "2px solid rgba(242,184,96,.8)" }}>
            <svg width={250} height={120}>
              {[0, 1, 2].map((i) => <g key={i} transform={`translate(${45 + i * 80},${i === 0 ? 30 : 42}) scale(${i === 0 ? 1.25 : 1})`}><circle cy={8} r={13} fill={i === 0 ? GOLD : "#C98A3F"} /><rect x={-15} y={26} width={30} height={42} rx={9} fill={i === 0 ? "#D9A050" : "#9A6A30"} /></g>)}
            </svg>
            <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 70, color: GOLD }}>برتن + {FA(2)} گماشته</div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- Victorian receipt: 1884 · £1000 ---------- */
export const Receipt: React.FC<{ t: number; a: number; b: number; year: number; price: number }> = ({ t, a, b, year, price }) => {
  const k = ramp(t, a, a + 0.6) * (1 - ramp(t, b - 0.3, b, IO));
  const yk = ramp(t, a + 0.2, year, IO);
  const yr = Math.round(lerp(1880, 1884, yk));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k }}>
      <Desk />
      <div style={{ position: "absolute", left: 150, top: 300, width: 600 }}>
        <div dir="rtl" style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 34, color: INK, opacity: 0.8 }}>چهار سال بعد</div>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 200, lineHeight: 1.1, ...goldText, display: "inline-block" }}>{FA(yr)}</div>
        <svg width={560} height={60} style={{ display: "block", marginTop: 10 }}>
          <line x1={20} y1={30} x2={540} y2={30} stroke="rgba(242,184,96,.5)" strokeWidth={3} />
          {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={540 - i * 130} cy={30} r={i <= yk * 4 + 0.01 ? 11 : 7} fill={i <= yk * 4 + 0.01 ? GOLD : "rgba(242,184,96,.3)"} />)}
        </svg>
      </div>
      {/* the receipt */}
      <div style={{ position: "absolute", left: 980, top: 190, width: 700, height: 700, transform: `rotate(2.5deg) translateY(${(1 - ramp(t, year - 0.2, year + 0.6)) * 60}px)`, opacity: ramp(t, year - 0.2, year + 0.5) }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg,#efe4c9,#dccaa2)", boxShadow: "0 30px 60px rgba(0,0,0,.7)", borderRadius: 4, padding: "50px 56px", fontFamily: OLD, color: "#3a2614" }}>
          <div style={{ textAlign: "center", fontSize: 44, letterSpacing: 2 }}>South Kensington Museum</div>
          <div style={{ textAlign: "center", fontSize: 26, marginTop: 6, opacity: 0.8 }}>London · 1884</div>
          <div style={{ height: 2, background: "#3a2614", opacity: 0.4, margin: "26px 0" }} />
          <div style={{ fontFamily: TYPE, fontSize: 30, lineHeight: 1.6 }}>Purchased of Col. F. C. Burton:<br />One gold armlet, griffin terminals,<br />"from the Oxus find"</div>
          <div style={{ position: "absolute", right: 60, bottom: 70, fontFamily: OLD, fontSize: 96 }}>£{Math.round(lerp(0, 1000, ramp(t, price, price + 0.9, OUT)))}</div>
        </div>
        <Stamp x={170} y={560} text="۱۰۰۰ پوند" t={t} at={price + 0.7} tone="gold" fs={58} rot={-10} />
      </div>
    </div>
  );
};

/* ---------- a document page (Dalton 1905) with highlighted lines ---------- */
export type HL = { at: number; x: number; y: number; w: number; h: number; dur?: number };
export const Doc: React.FC<{ t: number; a: number; b: number; src: string; pw: number; ph: number; focus: [number, number, number]; focusAt: [number, number]; hl: HL[]; caption?: { at: number; text: React.ReactNode }; head?: string }> =
  ({ t, a, b, src, pw, ph, focus, focusAt, hl, caption, head }) => {
    const k = ramp(t, a, a + 0.6) * (1 - ramp(t, b - 0.35, b, IO));
    const s0 = (SH - 60) / ph, fk = ramp(t, focusAt[0], focusAt[1], SOFT);
    const [fx, fy, fs] = focus; // page px centre + scale
    const s = lerp(s0, fs, fk), cx = lerp(pw / 2, fx, fk), cy = lerp(ph / 2, fy, fk);
    const ck = caption ? ramp(t, caption.at, caption.at + 0.6) : 0;
    return (
      <div style={{ position: "absolute", inset: 0, opacity: k }}>
        <Desk />
        <div style={{ position: "absolute", left: SW / 2 - cx * s, top: SH / 2 - cy * s - 30 * ck, width: pw, height: ph, transform: `scale(${s})`, transformOrigin: "0 0", boxShadow: "0 40px 80px rgba(0,0,0,.8)" }}>
          <Img src={img(src)} style={{ width: pw, height: ph, filter: "sepia(.55) contrast(1.08) brightness(.92)" }} />
          {hl.map((h, i) => {
            const u = ramp(t, h.at, h.at + (h.dur ?? 0.9), LIN);
            return u > 0 ? <div key={i} style={{ position: "absolute", left: h.x, top: h.y, width: h.w * u, height: h.h, background: "rgba(242,170,60,.45)", mixBlendMode: "multiply", borderRadius: 6 }} /> : null;
          })}
        </div>
        {head && <div dir="rtl" style={{ position: "absolute", right: 60, top: 44 }}><Pill text={head} fs={30} /></div>}
        {caption && ck > 0 && (
          <div dir="rtl" style={{ position: "absolute", left: 160, right: 160, bottom: 70, textAlign: "center", opacity: ck, transform: `translateY(${(1 - ck) * 16}px)` }}>
            <div style={{ display: "inline-block", padding: "16px 44px 22px", borderRadius: 26, background: "rgba(16,10,6,.92)", border: "1.5px solid rgba(242,184,96,.7)", fontFamily: FA_T, fontWeight: 900, fontSize: 54, lineHeight: 1.4, color: INK }}>{caption.text}</div>
          </div>
        )}
      </div>
    );
  };

/* ---------- original vs copy (the copy: the same piece, flatter, yellower, softer) ---------- */
export const Compare: React.FC<{ t: number; a: number; b: number; src: string; loupe: number; verdict: number; leftAt?: number; labels?: [string, string] }> = ({ t, a, b, src, loupe, verdict, leftAt, labels = ["اصل", "بدل"] }) => {
  const k = ramp(t, a, a + 0.5) * (1 - ramp(t, b - 0.3, b, IO));
  const lk = ramp(t, loupe, loupe + 0.6);
  const lp = ramp(t, loupe, verdict, IO);
  // the loupe travels over the copy (left panel: x 100–860, y 150–910) showing it at 2×
  const lx = lerp(600, 380, lp) + 50 * Math.sin(lp * Math.PI * 2), ly = lerp(360, 600, lp);
  const panel = (x: number, copy: boolean) => (
    <div style={{ position: "absolute", left: x, top: 150, width: 760, height: 760, borderRadius: 26, overflow: "hidden", border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 24px 60px rgba(0,0,0,.65)", background: "#0b0805" }}>
      <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: copy ? "saturate(1.65) hue-rotate(6deg) contrast(.82) brightness(1.06) blur(1.1px)" : "sepia(.1) contrast(1.06)" }} />
      {copy && <div style={{ position: "absolute", inset: 0, background: "rgba(255,210,90,.10)", mixBlendMode: "overlay" }} />}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)" }} />
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <div style={{ opacity: ramp(t, leftAt ?? a, (leftAt ?? a) + 0.5) }}>{panel(1060, false)}</div>
      {panel(100, true)}
      <div dir="rtl" style={{ position: "absolute", left: 1060, width: 760, top: 70, textAlign: "center" }}><Pill text={labels[0]} fs={34} /></div>
      <div dir="rtl" style={{ position: "absolute", left: 100, width: 760, top: 70, textAlign: "center" }}><Pill text={labels[1]} fs={34} red /></div>
      {lk > 0 && (
        <div style={{ position: "absolute", left: lx - 130, top: ly - 130, width: 260, height: 260, borderRadius: "50%", overflow: "hidden", opacity: lk * (1 - ramp(t, verdict, verdict + 0.4)), border: "6px solid #C9A06A", boxShadow: "0 16px 40px rgba(0,0,0,.7)", background: "#0b0805" }}>
          <Img src={img(src)} style={{ position: "absolute", width: 1520, height: 1520, maxWidth: "none", left: 130 - (lx - 100) * 2, top: 130 - (ly - 150) * 2, objectFit: "cover", filter: "saturate(1.65) hue-rotate(6deg) contrast(.82) brightness(1.06) blur(2px)" }} />
        </div>
      )}
      <Stamp x={480} y={530} text={labels[1]} t={t} at={verdict} fs={130} rot={-12} />
    </div>
  );
};

/* ---------- a wall of the treasure's pieces; some of them may be copies ---------- */
export const Wall: React.FC<{ t: number; a: number; b: number; doubt: number; doubt2: number }> = ({ t, a, b, doubt, doubt2 }) => {
  const k = ramp(t, a, a + 0.6) * (1 - ramp(t, b - 0.35, b, IO));
  const tiles = ["real/heads.jpg", "real/hornedlion.jpg", "real/statuette.jpg", "real/dyn1.jpg", "real/chariot2.jpg", "real/bangle.jpg", "real/room1.jpg", "real/nemat2.jpg", "real/chariot.jpg", "real/dyn2.jpg", "real/room4.jpg", "real/chopped.jpg"];
  const pos = ["50% 40%", "50% 50%", "50% 30%", "50% 50%", "50% 50%", "50% 40%", "50% 50%", "50% 60%", "50% 25%", "50% 40%", "50% 50%", "50% 40%"];
  const sus = [2, 5, 9, 11], sus2 = [0, 3, 7];
  return (
    <div style={{ position: "absolute", inset: 0, background: "#070504", opacity: k }}>
      {tiles.map((s, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const ti = ramp(t, a + 0.1 + i * 0.08, a + 0.6 + i * 0.08);
        const d = sus.includes(i) ? ramp(t, doubt + sus.indexOf(i) * 0.35, doubt + 0.6 + sus.indexOf(i) * 0.35) : sus2.includes(i) ? ramp(t, doubt2 + sus2.indexOf(i) * 0.35, doubt2 + 0.6 + sus2.indexOf(i) * 0.35) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: 90 + col * 440, top: 70 + row * 320, width: 420, height: 300, borderRadius: 16, overflow: "hidden", opacity: ti, border: `2px solid ${d > 0.5 ? "rgba(224,72,58,.8)" : "rgba(242,184,96,.35)"}`, background: "#100a06" }}>
            <Img src={img(s)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos[i], filter: `sepia(${0.15 + 0.3 * d}) brightness(${1 - 0.35 * d}) contrast(1.05)` }} />
            {d > 0 && <div dir="rtl" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 130, color: `rgba(255,120,100,${0.9 * d})`, textShadow: "0 6px 24px rgba(0,0,0,.9)" }}>؟</div>}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- two opposite quote cards ---------- */
export const Duel: React.FC<{ t: number; a: number; b: number; left: number; leftQuote: number; right: number; open: number }> = ({ t, a, b, left, leftQuote, right, open }) => {
  const k = ramp(t, a, a + 0.5) * (1 - ramp(t, b - 0.3, b, IO));
  const card = (x: number, at: number, qAt: number, who: string, sub: string, year: string, quote: string, red: boolean) => {
    const kk = ramp(t, at, at + 0.6), kq = ramp(t, qAt, qAt + 0.8, LIN);
    return (
      <CardShell x={x} y={230} w={760} h={560} k={kk} from={red ? "r" : "l"} sweep={ramp(t, at, at + 1.4, LIN)}>
        <div dir="rtl" style={{ position: "absolute", left: 44, right: 44, top: 44 }}>
          <Pill text={year} fs={30} red={red} />
          <div style={{ marginTop: 14, fontFamily: FA_T, fontWeight: 900, fontSize: 60, lineHeight: 1.3, color: red ? "#FFB09E" : GOLD }}>{who}</div>
          <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 32, color: "rgba(251,235,203,.75)" }}>{sub}</div>
          <div style={{ marginTop: 26, fontFamily: FA_T, fontWeight: 900, fontSize: 52, lineHeight: 1.5, color: INK, clipPath: `inset(-20% -2% -20% ${(1 - kq) * 100}%)` }}>«{quote}»</div>
        </div>
      </CardShell>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k, background: "radial-gradient(ellipse at 50% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      {card(1060, left, leftQuote, "اسکار موسکارلا", "شکارچی عتیقه‌های جعلی", FA(2003), "بخش زیادی از گنج جیحون جعلیه", true)}
      {card(100, right, right + 0.3, "موزه‌ی بریتانیا", "جان کرتیس و همکارانش", "جواب", "بیشترش اصله", false)}
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0, opacity: ramp(t, right + 0.6, right + 1.2) }}>
        <path d="M960,200 L940,330 L985,420 L935,540 L980,640 L950,800" fill="none" stroke="rgba(242,184,96,.75)" strokeWidth={4} />
      </svg>
      <Stamp x={SW / 2} y={900} text="پرونده: باز" t={t} at={open} tone="gold" fs={64} rot={-4} />
    </div>
  );
};

/* ---------- coins: 200 kept, 1,300 lost ---------- */
export const Coins: React.FC<{ t: number; a: number; b: number; c200: number; c1500: number; lose: number }> = ({ t, a, b, c200, c1500, lose }) => {
  const k = ramp(t, a, a + 0.5) * (1 - ramp(t, b - 0.3, b, IO));
  const N = 1500, cols = 50;
  const k200 = ramp(t, c200, c200 + 1.2, LIN), k1500 = ramp(t, c1500, c1500 + 2.2, LIN), kl = ramp(t, lose, lose + 2.4, LIN);
  const shown = Math.round(200 * k200 + 1300 * k1500);
  const count = kl > 0 ? Math.round(1500 - 1300 * IO(kl)) : shown;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k, background: "radial-gradient(ellipse at 60% 50%, rgba(34,21,10,.62) 0%, rgba(11,7,5,.88) 75%)" }}>
      <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="cg" cx=".35" cy=".35"><stop offset="0" stopColor="#FFF0C0" /><stop offset=".6" stopColor="#E8A848" /><stop offset="1" stopColor="#8a5418" /></radialGradient>
          <radialGradient id="cs" cx=".35" cy=".35"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".6" stopColor="#B8BCC4" /><stop offset="1" stopColor="#6a6e76" /></radialGradient></defs>
        {Array.from({ length: N }, (_, i) => {
          const keep = i < 200;
          const vis = keep ? (i / 200 < k200 ? 1 : 0) : ((i - 200) / 1300 < k1500 ? 1 : 0);
          if (!vis) return null;
          const order = rnd(i * 3.1);
          const gone = keep ? 0 : ramp(kl, order * 0.7, order * 0.7 + 0.3, LIN);
          const x = 820 + (i % cols) * 21, y = 150 + Math.floor(i / cols) * 26;
          return <circle key={i} cx={x} cy={y} r={8.5} fill={keep ? "url(#cg)" : gone > 0 ? "none" : i % 3 ? "url(#cg)" : "url(#cs)"} stroke={gone > 0 ? `rgba(224,72,58,${0.8 * (1 - gone)})` : "rgba(80,50,20,.6)"} strokeWidth={1.2} opacity={keep ? 1 : 1 - 0.85 * gone} />;
        })}
      </svg>
      <div dir="rtl" style={{ position: "absolute", right: SW - 760, left: 80, top: 330, textAlign: "center" }}>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 190, lineHeight: 1.1, ...goldText, display: "inline-block" }}>{FAN(count)}</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 48, color: INK, marginTop: 10 }}>سکه</div>
        {kl > 0.4 && <div style={{ marginTop: 30, fontFamily: FA_T, fontWeight: 900, fontSize: 96, color: "#FF7A66", opacity: ramp(kl, 0.4, 0.8), textShadow: "0 6px 20px rgba(0,0,0,.8)" }}>{FAN(1300)}؟</div>}
      </div>
    </div>
  );
};

/* ---------- the like/subscribe stamp on the case file (after «یه کارگاه زرگری داشت.», no narration) ---------- */
export const LikeSub: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => {
  if (t < a || t >= b) return null;
  const kin = ramp(t, a, a + 0.6, OUT);
  const st = a + 0.95, sb = a + 2.15, bell = a + 2.75;
  const ks = ramp(t, st, st + 0.16, Easing.in(Easing.quad));
  const ink = ramp(t, st + 0.14, st + 0.6);
  const press = t >= sb && t < sb + 0.18 ? 0.95 : 1;
  const red = ramp(t, sb + 0.05, sb + 0.35);
  const sw = t > bell ? Math.exp(-(t - bell) * 3.2) * Math.sin((t - bell) * 11) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <div style={{ position: "absolute", left: SW / 2 - 520, top: 200 + (1 - kin) * 700, width: 1040, height: 680, transform: "rotate(-1.5deg)" }}>
        {/* the folder */}
        <div style={{ position: "absolute", left: 40, top: -40, width: 300, height: 70, borderRadius: "18px 18px 0 0", background: "#7a5428" }} />
        <div dir="rtl" style={{ position: "absolute", inset: 0, borderRadius: 18, background: "linear-gradient(170deg,#9a6c34,#6e4a22)", boxShadow: "0 40px 80px rgba(0,0,0,.75)", border: "2px solid rgba(255,214,140,.35)" }}>
          <div style={{ position: "absolute", right: 60, top: 50, fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: "rgba(30,18,8,.8)" }}>پرونده‌ی شماره‌ی ۱</div>
          <div style={{ position: "absolute", right: 60, top: 96, fontFamily: FA_T, fontWeight: 900, fontSize: 84, color: "#2a1808" }}>گنج جیحون</div>
          <div style={{ position: "absolute", right: 60, top: 220, left: 60, height: 2, background: "rgba(30,18,8,.35)" }} />
          <div style={{ position: "absolute", right: 60, top: 250, fontFamily: TYPE, fontSize: 28, color: "rgba(30,18,8,.7)", direction: "ltr" }}>CASE No. 1 · OXUS · 1880</div>
        </div>
        {/* the like stamp: gold ring with a thumb, lands, ink spreads */}
        <div style={{ position: "absolute", left: 120, top: 300, width: 300, height: 300, transform: `rotate(-10deg) scale(${1.4 - 0.4 * ks})`, opacity: ks }}>
          <svg width={300} height={300} viewBox="0 0 300 300">
            <circle cx={150} cy={150} r={130 + 6 * ink} fill="rgba(242,184,96,.12)" stroke="#E8B25C" strokeWidth={10} />
            <circle cx={150} cy={150} r={108} fill="none" stroke="#E8B25C" strokeWidth={3} strokeDasharray="6 8" />
            <path d="M108,172 L108,232 L84,232 L84,172 Z M118,232 L190,232 C206,232 214,222 216,208 L226,166 C228,150 218,140 204,140 L170,140 L176,108 C178,90 168,78 154,78 L118,150 Z" fill="#E8B25C" />
          </svg>
          <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, bottom: -26, textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 46, color: "#E8B25C", opacity: ink }}>لایک</div>
        </div>
        {/* subscribe label pressed on the file, brown → red */}
        <div dir="rtl" style={{
          position: "absolute", right: 70, top: 420, padding: "16px 58px 24px", borderRadius: 18, transform: `scale(${press * ramp(t, sb - 0.5, sb - 0.1)})`, transformOrigin: "50% 50%",
          background: `rgb(${Math.round(lerp(90, 200, red))},${Math.round(lerp(56, 28, red))},${Math.round(lerp(26, 24, red))})`,
          boxShadow: "0 10px 24px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.18)", fontFamily: FA_T, fontWeight: 900, fontSize: 62, color: "#FFF4EA", display: "flex", alignItems: "center", gap: 26,
        }}>
          سابسکرایب
          <svg width={64} height={64} viewBox="0 0 64 64" style={{ transform: `rotate(${18 * sw}deg)`, transformOrigin: "32px 6px", opacity: ramp(t, bell - 0.4, bell) }}>
            <path d="M32,6 C20,6 14,16 14,28 L14,40 L8,48 L56,48 L50,40 L50,28 C50,16 44,6 32,6 Z" fill="#F2C878" />
            <circle cx={32} cy={54} r={6} fill="#F2C878" />
          </svg>
        </div>
      </div>
    </div>
  );
};

/* ---------- gold comment icon (on «جوابتونو تو کامنتا بنویسید») ---------- */
export const CommentIcon: React.FC<{ t: number; at: number; x: number; y: number; out?: number }> = ({ t, at, x, y, out = 1e9 }) => {
  const k = ramp(t, at, at + 0.5) * (1 - ramp(t, out - 0.3, out, IO));
  if (k <= 0) return null;
  const dots = (i: number) => 0.35 + 0.65 * Math.max(0, Math.sin((t - at) * 5 - i * 0.9));
  return (
    <div style={{ position: "absolute", left: x - 120, top: y - 110, width: 240, height: 220, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
      <svg width={240} height={220} viewBox="0 0 240 220">
        <defs><linearGradient id="cmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7B0" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" /></linearGradient></defs>
        <path d="M40,20 L200,20 C215,20 225,30 225,45 L225,135 C225,150 215,160 200,160 L110,160 L60,200 L66,160 L40,160 C25,160 15,150 15,135 L15,45 C15,30 25,20 40,20 Z" fill="url(#cmg)" style={{ filter: "drop-shadow(0 10px 24px rgba(0,0,0,.6))" }} />
        {[0, 1, 2].map((i) => <circle key={i} cx={80 + i * 40} cy={90} r={13} fill="#2a1808" opacity={dots(i)} />)}
      </svg>
      <div dir="rtl" style={{ textAlign: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 40, color: GOLD, marginTop: -6 }}>کامنت</div>
    </div>
  );
};

/* ---------- the three open questions ---------- */
export const Questions: React.FC<{ t: number; a: number; b: number; q: [number, number, number]; owners: [number, number, number]; open: number }> = ({ t, a, b, q, owners, open }) => {
  const k = ramp(t, a, a + 0.6) * (1 - ramp(t, b - 0.4, b, IO));
  const Q = (i: number, text: React.ReactNode) => {
    const kk = ramp(t, q[i], q[i] + 0.5);
    return (
      <div dir="rtl" style={{ display: "flex", gap: 24, alignItems: "baseline", opacity: kk, transform: `translateX(${(1 - kk) * 30}px)`, marginBottom: 26 }}>
        <div style={{ flex: "none", width: 70, height: 70, borderRadius: 35, background: "linear-gradient(180deg,#FFE2A6,#F2B860 60%,#C98A3F)", color: "#1A0F06", fontFamily: FA_T, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 6 }}>{FA(i + 1)}</div>
        <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 52, lineHeight: 1.45, color: INK }}>{text}</div>
      </div>
    );
  };
  const own = (i: number, label: string) => {
    const kk = ramp(t, owners[i], owners[i] + 0.4);
    return <span style={{ display: "inline-block", opacity: 0.25 + 0.75 * kk, transform: `scale(${0.92 + 0.08 * kk})`, padding: "2px 22px 8px", margin: "0 8px", borderRadius: 999, border: `2px solid rgba(242,184,96,${0.3 + 0.6 * kk})`, color: kk > 0.5 ? GOLD : INK }}>{label}</span>;
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: k, background: "radial-gradient(ellipse at 40% 45%, rgba(34,21,10,.3) 0%, rgba(11,7,5,.72) 80%)" }}>
      <CardShell x={560} y={110} w={1270} h={860} k={1} sweep={ramp(t, a, a + 1.4, LIN)}>
        <div style={{ position: "absolute", left: 60, right: 60, top: 46 }}>
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}><Pill text="پرونده‌ی شماره‌ی ۱" fs={28} /><Pill text="وضعیت: باز" fs={28} red /></div>
          <div style={{ marginTop: 10, height: 100 }}><div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: 72, lineHeight: 1.25, ...goldText }}>گنج جیحون</div></div>
          <div style={{ marginTop: 26 }}>
            {Q(0, <>چند تیکه‌ش اصله، چند تیکه‌ش <Rd>بدل</Rd>؟</>)}
            {Q(1, <>{FAN(1300)} سکه کجا رفتن؟</>)}
            {Q(2, <>مال کیه؟ <span style={{ fontSize: 44 }}>{own(0, "تاجیکستان")}{own(1, "ایران")}{own(2, "موزه")}</span></>)}
          </div>
        </div>
      </CardShell>
      <Stamp x={1010} y={250} text="باز" t={t} at={open} fs={70} rot={8} />
    </div>
  );
};

export { G };
