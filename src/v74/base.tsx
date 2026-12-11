import React from "react";
import { Easing, Img, continueRender, delayRender, staticFile } from "remotion";
import VO from "./vo.json";

// v74 «گنج جیحون» shared pieces: the Agarlogy look (v62–v67: Blue Marble map, brown/gold cards, padded gold text)
// turned 16:9, plus the crime-file language of the treasure series (case file, suspects, stamps, typed records).
// Motion rule (user): calm and purposeful — eased moves, hard cuts, slow camera; no shake, no springs, no whips.
export const FPS = 30;
export const SW = 1920, SH = 1080;
export const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch", TYPE = "Courier Prime", OLD = "IM Fell English";
if (typeof window !== "undefined") {
  const h = delayRender("v74 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
      [TAG, "fonts/ChakraPetch-SemiBold.ttf", { weight: "600" }],
      [TYPE, "fonts/CourierPrime-Regular.ttf", { weight: "400" }],
      [TYPE, "fonts/CourierPrime-Bold.ttf", { weight: "700" }],
      [OLD, "fonts/IMFellEnglishSC.ttf", { weight: "400" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) => new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff))),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- palette ---------- */
export const GOLD = "#F2B860", INK = "#FBEBCB", BG = "#0B0705", BRICK = "#FF9C78", BLOOD = "#D8362B", PAPER = "#E9DDC2";
// padded so background-clip:text does not cut «گ» / «ق» (v64 lesson); one block only
export const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE7B0 0%,#F2B860 52%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 14px rgba(0,0,0,.65))", padding: "0.34em 0.16em", margin: "-0.34em -0.16em",
};
export const PILL: React.CSSProperties = { background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", color: "#1A0F06" };
export const BPILL: React.CSSProperties = { background: "linear-gradient(180deg,#E8584A 0%,#C0302A 60%,#8A1A16 100%)", color: "#FFF4EA" };
export const CARD_BG = "linear-gradient(180deg, rgba(40,25,12,.97), rgba(16,10,6,.97))";
export const CARD_EDGE = "1.5px solid rgba(242,184,96,.55)";
export const CARD_SHADOW = "0 24px 60px rgba(0,0,0,.65), 0 0 44px rgba(255,186,84,.10)";

/* ---------- time ---------- */
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const OUT = Easing.bezier(0.22, 0.75, 0.25, 1);
export const IO = Easing.bezier(0.6, 0, 0.35, 1);
export const SOFT = Easing.bezier(0.4, 0, 0.2, 1);
export const LIN = (x: number) => x;
export const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
export const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.3) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b, IO));
export const FA = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
export const FAN = (n: number) => FA(Math.round(n).toLocaleString("en-US").replace(/,/g, "٬"));
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/* ---------- narration times (src/v74/vo.json from videos/74/align.mjs; Whisper on GitHub) ---------- */
type Wt = { w: string; s: number; e: number };
export const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Wt[] }[];
export const TOTAL = VO.total;
export const S = (n: number) => LINES[n].s;
export const E = (n: number) => LINES[n].e;
const nrm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌‌]/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک");
/** onset of a word in line n (prefix match; nth occurrence) */
export const W = (n: number, w: string, nth = 0) => {
  const hits = LINES[n].words.filter((x) => nrm(x.w) === nrm(w));
  const h = hits[nth] ?? LINES[n].words.filter((x) => nrm(x.w).startsWith(nrm(w)))[nth];
  if (!h) throw new Error(`word «${w}» not in line ${n}: ${LINES[n].text}`);
  return h.s;
};
export const WE = (n: number, w: string, nth = 0) => {
  const hits = LINES[n].words.filter((x) => nrm(x.w) === nrm(w) || nrm(x.w).startsWith(nrm(w)));
  return (hits[nth] ?? hits[0]).e;
};

/* ---------- pictures ---------- */
export const img = (f: string) => staticFile(`v74/img/${f}`);

/** grain + vignette over everything (cheap: a noise tile shifted per frame) */
export const Grain: React.FC<{ f: number; a?: number }> = ({ f, a = 0.07 }) => (
  <>
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(5,3,2,.55) 100%)" }} />
    <div style={{
      position: "absolute", inset: -64, pointerEvents: "none", opacity: a, mixBlendMode: "overlay",
      backgroundImage: `url(${staticFile("v74/grain.png")})`, backgroundSize: "256px 256px",
      transform: `translate(${Math.floor(rnd(f) * 64) - 32}px, ${Math.floor(rnd(f + 7) * 64) - 32}px)`,
    }} />
  </>
);

/** a big centred gold word/line; reveals right→left (Persian reading order) */
export const GoldLine: React.FC<{ t: number; at: number; text: string; fs: number; y?: number; x?: number; out?: number; sub?: string; subAt?: number; align?: "c" | "r" }> =
  ({ t, at, text, fs, y = SH / 2, x = SW / 2, out = 1e9, sub, subAt, align = "c" }) => {
    const k = ramp(t, at - 0.05, at + 0.55, SOFT), ko = ramp(t, out - 0.3, out, IO);
    if (k <= 0 || ko >= 1) return null;
    const sk = sub ? ramp(t, subAt ?? at + 0.4, (subAt ?? at + 0.4) + 0.5) : 0;
    return (
      <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: `translate(${align === "c" ? "-50%" : "-100%"},-50%)`, textAlign: "center", opacity: 1 - ko, whiteSpace: "nowrap" }}>
        <div style={{ clipPath: `inset(-40% -4% -40% ${(1 - k) * 100}%)`, transform: `translateY(${(1 - k) * 10}px)` }}>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.25, ...goldText }}>{text}</div>
        </div>
        {sub && <div style={{ marginTop: fs * 0.08, fontFamily: FA_UI, fontWeight: 700, fontSize: fs * 0.32, color: INK, opacity: sk, transform: `translateY(${(1 - sk) * 8}px)`, textShadow: "0 3px 12px rgba(0,0,0,.8)" }}>{sub}</div>}
      </div>
    );
  };

/** stamp that lands (quick ease-in to the paper, no bounce) */
export const Stamp: React.FC<{ x: number; y: number; text: string; t: number; at: number; tone?: "red" | "gold"; fs?: number; rot?: number; out?: number }> =
  ({ x, y, text, t, at, tone = "red", fs = 64, rot = -8, out = 1e9 }) => {
    const k = ramp(t, at, at + 0.16, Easing.in(Easing.quad)), ko = ramp(t, out - 0.25, out, IO);
    if (k <= 0 || ko >= 1) return null;
    const c = tone === "red" ? "rgba(216,54,43," : "rgba(242,184,96,";
    return (
      <div dir="rtl" style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.35 - 0.35 * k})`, opacity: Math.min(1, k * 1.2) * (1 - ko),
        border: `5px solid ${c}.92)`, borderRadius: 14, padding: `${fs * 0.02}px ${fs * 0.4}px ${fs * 0.12}px`, whiteSpace: "nowrap",
        fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.25, color: `${c}.95)`, mixBlendMode: "normal",
        boxShadow: `inset 0 0 0 3px ${c}.25)`, textShadow: "0 0 1px rgba(0,0,0,.3)", background: "rgba(10,6,4,.25)",
      }}>{text}</div>
    );
  };

/** brown/gold card shell */
export const CardShell: React.FC<{ x: number; y: number; w: number; h: number; k: number; children?: React.ReactNode; sweep?: number; from?: "b" | "r" | "l" | "t"; style?: React.CSSProperties }> =
  ({ x, y, w, h, k, children, sweep = 0, from = "b", style }) => {
    if (k <= 0.004) return null;
    const d = (1 - k) * 60;
    const tr = from === "b" ? `translateY(${d}px)` : from === "t" ? `translateY(${-d}px)` : from === "r" ? `translateX(${d}px)` : `translateX(${-d}px)`;
    return (
      <div dir="rtl" style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 26, overflow: "hidden", opacity: k, transform: tr, background: CARD_BG, border: CARD_EDGE, boxShadow: CARD_SHADOW, ...style }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sweep * 140 - 30}%, rgba(255,226,160,.12) ${sweep * 140 - 15}%, transparent ${sweep * 140}%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", left: 14, right: 14, top: 12, bottom: 12, borderRadius: 18, border: "1px solid rgba(242,184,96,.16)", pointerEvents: "none" }} />
        {children}
      </div>
    );
  };

export const Pill: React.FC<{ text: string; fs?: number; red?: boolean; style?: React.CSSProperties }> = ({ text, fs = 30, red, style }) => (
  <div dir="rtl" style={{ display: "inline-block", ...(red ? BPILL : PILL), fontFamily: FA_UI, fontWeight: 900, fontSize: fs, lineHeight: 1.3, padding: `${fs * 0.06}px ${fs * 0.7}px ${fs * 0.18}px`, borderRadius: 999, whiteSpace: "nowrap", ...style }}>{text}</div>
);

/** typed row of a case file: gold label, value revealed right→left */
export const Row: React.FC<{ t: number; at: number; label: string; children: React.ReactNode; fs?: number; dur?: number }> = ({ t, at, label, children, fs = 40, dur = 0.7 }) => {
  const k = ramp(t, at - 0.05, at + 0.3), kv = ramp(t, at + 0.05, at + 0.05 + dur, LIN);
  if (k <= 0) return <div style={{ height: fs * 1.55 }} />;
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 18, fontFamily: FA_UI, lineHeight: 1.45, opacity: k, height: fs * 1.55, borderBottom: "1px dashed rgba(242,184,96,.18)" }}>
      <span style={{ fontWeight: 700, fontSize: fs * 0.72, color: GOLD, whiteSpace: "nowrap", minWidth: fs * 4.2 }}>{label}</span>
      <span style={{ fontWeight: 900, fontSize: fs, color: INK, whiteSpace: "nowrap", clipPath: `inset(-30% -2% -30% ${(1 - kv) * 100}%)` }}>{children}</span>
    </div>
  );
};

export const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
export const Rd: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF8A74" }}>{children}</span>;

/**
 * A real photo under museum light: black room, the object lit from above-left, a slow light sweep and a slow drift.
 * Sharpness rule: the photo is never shown above its source size (fit "contain" scaled to ≤ 1) — the drift stays ≤ 4 %.
 */
export const MuseumShot: React.FC<{
  t: number; a: number; b: number; src: string; pos?: string; fit?: "contain" | "cover"; box?: [number, number, number, number];
  drift?: [number, number, number]; light?: [number, number]; warm?: number; children?: React.ReactNode; bg?: string;
}> = ({ t, a, b, src, pos = "50% 50%", fit = "cover", box = [0, 0, SW, SH], drift = [0, 0, 0.035], light = [0.38, 0.3], warm = 0.15, children, bg = "#050302" }) => {
  const u = cl((t - a) / Math.max(0.1, b - a));
  const e = SOFT(u);
  const [x, y, w, h] = box;
  const sw = ramp(t, a + 0.2, a + 3.2, IO);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", background: bg }}>
      <Img src={img(src)} style={{
        position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: fit, objectPosition: pos,
        transform: `translate(${drift[0] * e}px, ${drift[1] * e}px) scale(${1 + drift[2] * e})`, transformOrigin: pos,
        filter: `sepia(${warm}) contrast(1.07) saturate(.95) brightness(.94)`,
      }} />
      {/* museum light: a pool of light, darkness around */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 62% 74% at ${light[0] * 100 + 12}% ${light[1] * 100 + 18}%, rgba(0,0,0,0) 38%, rgba(4,2,1,.55) 78%, rgba(4,2,1,.86) 100%)` }} />
      {/* a soft highlight passing once over the gold */}
      <div style={{ position: "absolute", inset: 0, mixBlendMode: "soft-light", background: `linear-gradient(115deg, transparent ${sw * 150 - 40}%, rgba(255,236,190,.55) ${sw * 150 - 22}%, transparent ${sw * 150 - 4}%)` }} />
      {children}
    </div>
  );
};

/** a framed archive print lying on the dark desk */
export const Print: React.FC<{ src: string; x: number; y: number; w: number; h: number; rot: number; k: number; pos?: string; caption?: string; sepia?: number; fit?: "cover" | "contain" }> =
  ({ src, x, y, w, h, rot, k, pos = "50% 50%", caption, sepia = 0.35, fit = "cover" }) => {
    if (k <= 0.004) return null;
    return (
      <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h + (caption ? 52 : 0), opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 50}px) rotate(${rot}deg)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h + (caption ? 52 : 0), borderRadius: 6, background: "#EDE3CC", boxShadow: "0 22px 48px rgba(0,0,0,.7), 0 0 0 1px rgba(0,0,0,.25)" }} />
        <div style={{ position: "absolute", left: 14, top: 14, width: w - 28, height: h - 28, overflow: "hidden", background: "#2a2018" }}>
          <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, filter: `sepia(${sepia}) contrast(1.05) brightness(.97)` }} />
        </div>
        {caption && <div dir="rtl" style={{ position: "absolute", left: 10, right: 10, top: h - 10, textAlign: "center", fontFamily: FA_UI, fontWeight: 700, fontSize: 26, color: "#3a2a18", whiteSpace: "nowrap" }}>{caption}</div>}
      </div>
    );
  };

/** dark leather/wood desk for prints and documents */
export const Desk: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 70% at 50% 45%, #2c1d10 0%, #170e07 60%, #080503 100%)" }}>
    <div style={{ position: "absolute", inset: 0, opacity: 0.25, background: "repeating-linear-gradient(92deg, rgba(0,0,0,.0) 0px, rgba(0,0,0,.18) 3px, rgba(0,0,0,0) 9px, rgba(255,220,160,.03) 14px, rgba(0,0,0,0) 22px)" }} />
  </div>
);

/** a small label with a leader line pointing at (px,py) */
export const Leader: React.FC<{ t: number; at: number; px: number; py: number; tx: number; ty: number; text: string; fs?: number; out?: number }> = ({ t, at, px, py, tx, ty, text, fs = 38, out = 1e9 }) => {
  const k = ramp(t, at - 0.05, at + 0.45), ko = ramp(t, out - 0.3, out, IO);
  if (k <= 0 || ko >= 1) return null;
  const lx = lerp(px, tx, k), ly = lerp(py, ty, k);
  return (
    <>
      <svg style={{ position: "absolute", inset: 0, opacity: 1 - ko }} width={SW} height={SH}>
        <circle cx={px} cy={py} r={7} fill="none" stroke="rgba(255,226,160,.95)" strokeWidth={2.5} />
        <line x1={px} y1={py} x2={lx} y2={ly} stroke="rgba(255,226,160,.85)" strokeWidth={2} />
      </svg>
      <div dir="rtl" style={{
        position: "absolute", left: tx, top: ty, transform: `translate(${tx < px ? "-100%" : "0%"},-50%)`, opacity: k * (1 - ko), whiteSpace: "nowrap",
        padding: `${fs * 0.08}px ${fs * 0.45}px ${fs * 0.18}px`, borderRadius: fs * 0.35, background: "rgba(18,11,6,.9)", border: "1.5px solid rgba(242,184,96,.7)",
        fontFamily: FA_UI, fontWeight: 900, fontSize: fs, lineHeight: 1.25, color: INK, boxShadow: "0 10px 24px rgba(0,0,0,.5)",
      }}>{text}</div>
    </>
  );
};

/** arch portrait (the Agarlogy card picture), «؟» silhouette when there is no picture */
export const Arch: React.FC<{ w: number; h: number; src?: string; pos?: string; t: number; flipAt?: number; sepia?: number; silhouette?: boolean; fit?: "cover" | "contain" }> =
  ({ w, h, src, pos = "50% 30%", t, flipAt = -1, sepia = 0.25, silhouette, fit = "cover" }) => {
    const fl = ramp(t, flipAt - 0.2, flipAt + 0.2, IO);
    const sx = Math.max(0.03, Math.abs(Math.cos(fl * Math.PI)));
    const shown = fl >= 0.5;
    return (
      <div style={{ width: w, height: h, position: "relative", flex: "none", transform: `scaleX(${sx})` }}>
        <div style={{
          position: "absolute", inset: 0, borderRadius: `${w / 2}px ${w / 2}px 14px 14px`, overflow: "hidden", background: "radial-gradient(circle at 50% 35%, #3d2611 0%, #1c1209 70%)",
          boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 34px rgba(0,0,0,.6)",
        }}>
          {shown && src ? (
            <Img src={img(src)} style={{ width: "100%", height: "100%", objectFit: fit, objectPosition: pos, filter: `sepia(${sepia}) contrast(1.06) saturate(.9)` }} />
          ) : shown && silhouette ? (
            <svg viewBox="0 0 200 260" width={w} height={h} style={{ position: "absolute", inset: 0 }} preserveAspectRatio="xMidYMax slice">
              <defs><linearGradient id="sil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3018" /><stop offset="1" stopColor="#1a0f07" /></linearGradient></defs>
              <path d="M100,54 c22,0 34,17 34,38 c0,20 -12,38 -34,38 c-22,0 -34,-18 -34,-38 c0,-21 12,-38 34,-38 Z M30,260 c0,-62 30,-104 70,-104 c40,0 70,42 70,104 Z" fill="url(#sil)" stroke="rgba(242,184,96,.35)" strokeWidth={2} />
              <text x={100} y={112} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={52} fill="rgba(242,184,96,.75)">؟</text>
            </svg>
          ) : (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: h * 0.5, color: "rgba(242,184,96,.5)", paddingBottom: h * 0.08 }}>؟</div>
          )}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.5) 100%)" }} />
        </div>
      </div>
    );
  };

/** suspect / person card: arch picture, gold name, typed Latin record name, role */
export const Suspect: React.FC<{ t: number; at: number; x: number; y: number; w?: number; name: string; latin?: string; role?: string; src?: string; pos?: string; silhouette?: boolean; out?: number; nameFs?: number; children?: React.ReactNode }> =
  ({ t, at, x, y, w = 420, name, latin, role, src, pos, silhouette, out = 1e9, nameFs = 54, children }) => {
    const k = ramp(t, at - 0.1, at + 0.5) * (1 - ramp(t, out - 0.3, out, IO));
    if (k <= 0.004) return null;
    const ah = w * 0.86;
    const nk = ramp(t, at + 0.35, at + 0.95, LIN);
    return (
      <CardShell x={x} y={y} w={w} h={ah * 1.0 + 300} k={k} sweep={ramp(t, at, at + 1.2, LIN)}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 38, display: "flex", justifyContent: "center" }}>
          <Arch w={w * 0.6} h={ah * 0.78} src={src} pos={pos} t={t} flipAt={at + 0.25} silhouette={silhouette} />
        </div>
        <div style={{ position: "absolute", left: 16, right: 16, top: 38 + ah * 0.78 + 34, textAlign: "center" }}>
          <div style={{ height: nameFs * 1.4, clipPath: `inset(-40% -2% -40% ${(1 - nk) * 100}%)` }}>
            <div style={{ display: "inline-block", fontFamily: FA_T, fontWeight: 900, fontSize: nameFs, lineHeight: 1.2, whiteSpace: "nowrap", ...goldText }}>{name}</div>
          </div>
          {latin && <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 24, letterSpacing: 1.5, color: "rgba(251,235,203,.7)", marginTop: 2, opacity: nk, direction: "ltr" }}>{latin}</div>}
          {role && <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 28, color: "rgba(251,235,203,.88)", marginTop: 6, opacity: nk, whiteSpace: "nowrap" }}>{role}</div>}
        </div>
        {children}
      </CardShell>
    );
  };

/** gold sparkle (4-point) */
export const Sparkle: React.FC<{ x: number; y: number; r: number; a: number; fill?: string }> = ({ x, y, r, a, fill = "#FFF3C8" }) =>
  a <= 0.01 ? null : <path d={`M${x},${y - r} Q${x + r * 0.16},${y - r * 0.16} ${x + r},${y} Q${x + r * 0.16},${y + r * 0.16} ${x},${y + r} Q${x - r * 0.16},${y + r * 0.16} ${x - r},${y} Q${x - r * 0.16},${y - r * 0.16} ${x},${y - r} Z`} fill={fill} opacity={a} />;

/** floating dust in a light beam */
export const Dust: React.FC<{ t: number; n?: number; box?: [number, number, number, number]; a?: number; seed?: number }> = ({ t, n = 40, box = [0, 0, SW, SH], a = 0.5, seed = 1 }) => (
  <svg style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }} width={SW} height={SH}>
    {Array.from({ length: n }, (_, i) => {
      const r0 = rnd(i * 3 + seed), r1 = rnd(i * 7 + seed * 2), r2 = rnd(i * 11 + seed * 3);
      const x = box[0] + ((r0 * box[2] + t * (6 + 10 * r2)) % box[2]);
      const y = box[1] + ((r1 * box[3] - t * (4 + 8 * r0) + box[3] * 10) % box[3]);
      const tw = 0.5 + 0.5 * Math.sin(t * (0.8 + r2) + i);
      return <circle key={i} cx={x} cy={y} r={0.8 + 1.8 * r2} fill="#FFE2B0" opacity={a * tw * (0.3 + 0.7 * r1)} />;
    })}
  </svg>
);
