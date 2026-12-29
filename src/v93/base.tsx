import React from "react";
import { Easing, Img, continueRender, delayRender, staticFile } from "remotion";
// Outside the browser (videos/93/peek.mjs) pictures are plain <img> tags with file URLs.
const SSR = typeof window === "undefined";
export const sf = (p: string) => (SSR ? `${(globalThis as unknown as { __pub: string }).__pub}${p}` : staticFile(p));
export const Pic: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (SSR ? <img src={sf(src)} style={style} /> : <Img src={staticFile(src)} style={style} />);
import MG from "./mapgeo.json";

// v93 shared pieces, copied from src/v67/base.tsx (no logo): the v66 Agarlogy look (fonts, palette, easing, map projection, chips, stamps, prints, cards, medals,
// panels, faces and full-body people), extended with period outfits, hats and heeled shoes for the high-heel story.
export const FPS = 30;
export const SW = 1080, SH = 1920;
export const FA_T = "Estedad", FA_UI = "Vazirmatn", TAG = "Chakra Petch";
if (typeof window !== "undefined") {
  const h = delayRender("v93 fonts");
  Promise.all(
    ([
      [FA_UI, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA_UI, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [FA_T, "fonts/Estedad-Black.woff2", { weight: "900" }],
      [TAG, "fonts/ChakraPetch-SemiBold.ttf", { weight: "600" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) =>
      new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff)),
    ),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

/* ---------- palette ---------- */
export const GOLD = "#F2B860", INK = "#FBEBCB", BG = "#0E0805", BRICK = "#FF9C78";
export const OL = "#2a1a0e";
// padded so background-clip:text does not cut «گ» / «ق» (v64 lesson)
export const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 55%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 12px rgba(0,0,0,.6))", padding: "0.32em 0.14em", margin: "-0.32em -0.14em",
};
export const PILL: React.CSSProperties = { background: "linear-gradient(180deg,#FFE2A6 0%,#F2B860 60%,#C98A3F 100%)", color: "#1A0F06" };
export const BPILL: React.CSSProperties = { background: "linear-gradient(180deg,#F59A74 0%,#D0643F 60%,#9E4226 100%)", color: "#FFF4EA" };

/* ---------- time ---------- */
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const OUT = Easing.bezier(0.2, 0.8, 0.2, 1);
export const IO = Easing.bezier(0.65, 0, 0.35, 1);
export const WHIP = Easing.bezier(0.8, 0, 0.2, 1);
export const LIN = (x: number) => x;
export const BACK = Easing.out(Easing.back(1.8));
export const ramp = (t: number, a: number, b: number, e: (x: number) => number = OUT) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
export const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.25) => Math.min(ramp(t, a, a + fi), 1 - ramp(t, b - fo, b, IO));
export const pop = (t: number, a: number, d = 0.35) => ramp(t, a - 0.05, a - 0.05 + d, BACK);
export const FA = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);
export const norm = (s: string) => s.replace(/[ً-ْ«»!؟?،؛.,:…‌]/g, "");
export const wob = (t: number, seed: number) => 0.6 * Math.sin(t * 0.9 + seed) + 0.4 * Math.sin(t * 0.53 + seed * 2.1);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const mix = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * cl(u))).join(",")})`;

/* ---------- map ---------- */
export const MAP_W = MG.W, MAP_H = MG.H;
export type LL = [number, number];
export type Pt = { x: number; y: number };
export type MCam = { x: number; y: number; s: number };
export const proj = (lon: number, lat: number): Pt => ({ x: (lon - MG.LON0) * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) });
export const pl = (ll: LL) => proj(ll[0], ll[1]);

export const MapLayer: React.FC<{ cam: MCam; h: number; top: number; blur: number; sep: number; night: number; children?: React.ReactNode }> = ({ cam, h, top, blur, sep, night, children }) => {
  const fl = [
    blur > 0.6 ? `blur(${blur.toFixed(1)}px)` : "",
    sep > 0.01 ? `sepia(${sep.toFixed(2)}) contrast(${(1 + 0.08 * sep).toFixed(2)})` : "",
    night > 0.01 ? `brightness(${(1 - 0.45 * night).toFixed(2)}) saturate(${(1 - 0.35 * night).toFixed(2)})` : "",
  ].filter(Boolean).join(" ");
  // the map melts into the soft backdrop instead of ending in a hard line behind the captions
  const y0 = h / 2 - cam.y * cam.s, y1 = Math.min(h, y0 + MAP_H * cam.s), a = Math.max(0, y0), up = top + a > 1, dn = top + y1 < SH - 1;
  const edge = up || dn ? `linear-gradient(180deg, ${up ? `transparent ${a}px, #000 ${a + 110}px` : "#000 0px"}, ${dn ? `#000 ${y1 - 230}px, transparent ${y1}px` : `#000 ${h}px`})` : undefined;
  return (
    <div style={{ position: "absolute", left: 0, top, width: SW, height: h, overflow: "hidden", WebkitMaskImage: edge, maskImage: edge }}>
      <div style={{
        position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: "0 0",
        transform: `translate(${SW / 2 - cam.x * cam.s}px, ${h / 2 - cam.y * cam.s}px) scale(${cam.s})`,
        filter: fl || undefined,
      }}>
        <Pic src="v93/map.jpg" style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
        {children}
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(14,8,5,.5) 100%)" }} />
    </div>
  );
};
export type An = "u" | "d" | "l" | "r";
export const Dot: React.FC<{ p: Pt; k: number; pulse: number; tone?: "brick" }> = ({ p, k, pulse, tone }) => {
  if (k <= 0.01) return null;
  const ring = tone === "brick" ? "255,150,110" : "255,214,140";
  return (
    <g opacity={Math.min(1, k)}>
      {pulse > 0 && pulse < 1 && <circle cx={p.x} cy={p.y} r={8 + 46 * pulse} fill="none" stroke={`rgba(${ring},${1 - pulse})`} strokeWidth={2.5} />}
      <circle cx={p.x} cy={p.y} r={7} fill="#fff4d6" stroke="rgba(120,70,10,.6)" strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 6px rgba(${ring},.95))` }} />
    </g>
  );
};
export const Leader: React.FC<{ p: Pt; an: An; k: number }> = ({ p, an, k }) => {
  const d = 24 * Math.min(1, k);
  const [dx, dy] = an === "u" ? [0, -d] : an === "d" ? [0, d] : an === "l" ? [-d, 0] : [d, 0];
  return <line x1={p.x + dx * 0.3} y1={p.y + dy * 0.3} x2={p.x + dx} y2={p.y + dy} stroke="rgba(255,226,160,.9)" strokeWidth={1.8} opacity={Math.min(1, k)} />;
};
export const quad = (a: Pt, c: Pt, b: Pt, v: number): Pt => ({ x: (1 - v) ** 2 * a.x + 2 * (1 - v) * v * c.x + v * v * b.x, y: (1 - v) ** 2 * a.y + 2 * (1 - v) * v * c.y + v * v * b.y });
export const Chip: React.FC<{ x: number; y: number; text: string; an: An | "c"; k: number; big: number; t: number; tone?: "brick" }> = ({ x, y, text, an, k, big, t, tone }) => {
  const fs = big ? 46 : 34;
  const off = an === "c" ? 0 : 24;
  const [tx, ty, ox, oy] = an === "u" ? ["-50%", "-100%", 0, -off] : an === "d" ? ["-50%", "0%", 0, off] : an === "l" ? ["-100%", "-50%", -off, 0] : an === "r" ? ["0%", "-50%", off, 0] : ["-50%", "-50%", 0, 0];
  const edgeC = tone === "brick" ? "rgba(255,150,110," : "rgba(242,184,96,";
  const w = text.length * fs * 0.5 + fs * 0.9;
  const cx = an === "u" || an === "d" || an === "c" ? cl(x, 34 + w / 2, SW - 34 - w / 2) : an === "l" ? Math.max(x, 34 + w + off) : Math.min(x, SW - 34 - w - off);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: cx + ox, top: y + oy + 3 * Math.sin(t * 1.7 + x * 0.01),
      transform: `translate(${tx}, ${ty}) translateY(${(1 - Math.min(1, k)) * 14}px) scale(${0.7 + 0.3 * k})`,
      transformOrigin: an === "u" ? "50% 100%" : an === "d" ? "50% 0%" : "50% 50%",
      opacity: Math.min(1, k), whiteSpace: "nowrap", padding: `${fs * 0.12}px ${fs * 0.45}px ${fs * 0.2}px`, borderRadius: fs * 0.38,
      background: tone === "brick" ? "rgba(40,12,6,.88)" : "rgba(20,12,6,.86)", border: `1.5px solid ${edgeC}${big ? 0.9 : 0.6})`,
      boxShadow: `0 0 ${big ? 26 : 12}px ${edgeC}${big ? 0.35 : 0.15}), 0 8px 20px rgba(0,0,0,.55)`,
      fontFamily: big ? FA_T : FA_UI, fontWeight: big ? 900 : 700, fontSize: fs, lineHeight: 1.2, color: tone === "brick" ? "#FFB79A" : big ? GOLD : INK,
    }}>{text}</div>
  );
};
export const Stamp: React.FC<{ x: number; y: number; text: string; k: number; tone?: "brick" | "gold"; fs?: number; rot?: number }> = ({ x, y, text, k, tone = "brick", fs = 66, rot = -6 }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.55 + fs * 0.9;
  return (
    <div dir="rtl" style={{
      position: "absolute", left: cl(x, 40 + w / 2, SW - 40 - w / 2), top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.7 - 0.7 * k})`, opacity: Math.min(1, k * 1.5),
      ...(tone === "brick" ? BPILL : PILL), fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.25, padding: `0 ${fs * 0.42}px ${fs * 0.14}px`, borderRadius: fs * 0.3,
      whiteSpace: "nowrap", boxShadow: "0 12px 34px rgba(0,0,0,.6)", border: "3px solid rgba(255,244,234,.85)",
    }}>{text}</div>
  );
};
/** a framed archive picture pinned over the map */
export const Print: React.FC<{ src: string; pos?: string; x: number; y: number; w: number; h: number; rot: number; k: number; caption: string; t: number; zoom?: number }> = ({ src, pos = "50% 50%", x, y, w, h, rot, k, caption, t, zoom = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h + 46, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - Math.min(1, k)) * 60}px) rotate(${rot + 1.2 * Math.sin(t * 1.3)}deg) scale(${0.75 + 0.25 * k})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h + 46, borderRadius: 10, background: "linear-gradient(180deg,#2a1a0c,#160d06)", boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 40px rgba(0,0,0,.65)" }} />
      <div style={{ position: "absolute", left: 10, top: 10, width: w - 20, height: h - 14, overflow: "hidden", borderRadius: 4 }}>
        <Pic src={`v93/footage/${src}`} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${zoom * (1.04 + 0.05 * Math.min(1, k))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: -20, right: -20, top: h + 2, textAlign: "center", fontFamily: FA_UI, fontWeight: 900, fontSize: 26, color: INK, whiteSpace: "nowrap" }}>{caption}</div>
    </div>
  );
};
export const HudTag: React.FC<{ x: number; y: number; k: number; text: string; big?: boolean; warn?: boolean }> = ({ x, y, k, text, big, warn }) =>
  k <= 0.01 ? null : (
    <div dir="rtl" style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * Math.min(1.1, k)})`, opacity: Math.min(1, k),
      ...(big ? PILL : {}), background: big ? PILL.background : warn ? "rgba(40,12,6,.92)" : "rgba(20,12,6,.9)", color: big ? "#1A0F06" : warn ? "#FFB79A" : INK,
      border: big ? "2.5px solid rgba(255,244,234,.8)" : `1.5px solid ${warn ? "rgba(255,150,110,.85)" : "rgba(242,184,96,.75)"}`,
      fontFamily: big ? FA_T : FA_UI, fontWeight: 900, fontSize: big ? 46 : 32, padding: big ? "0 26px 6px" : "2px 18px 6px", borderRadius: 18, whiteSpace: "nowrap", boxShadow: "0 10px 26px rgba(0,0,0,.55)",
    }}>{text}</div>
  );
export const Sparkle: React.FC<{ x: number; y: number; r: number; a: number; fill?: string }> = ({ x, y, r, a, fill = "#FFF3C8" }) =>
  a <= 0.01 ? null : <path d={`M${x},${y - r} Q${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`} fill={fill} opacity={a} />;

export const DEFS = (
  <defs>
    <linearGradient id="v67g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" />
    </linearGradient>
    <linearGradient id="v67red" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FF5A4E" /><stop offset=".45" stopColor="#D01E2A" /><stop offset="1" stopColor="#7A0A14" />
    </linearGradient>
    <linearGradient id="v67leather" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#5A2412" /><stop offset=".35" stopColor="#9A4424" /><stop offset=".6" stopColor="#B4562E" /><stop offset="1" stopColor="#5A2412" />
    </linearGradient>
    <linearGradient id="v67steel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#F2F4F6" /><stop offset=".5" stopColor="#A8AEB6" /><stop offset="1" stopColor="#5E646C" />
    </linearGradient>
    <linearGradient id="v67marble" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#9E978A" /><stop offset=".3" stopColor="#E9E4DA" /><stop offset=".55" stopColor="#F7F4EE" /><stop offset="1" stopColor="#8E877A" />
    </linearGradient>
    <linearGradient id="v67velvet" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8A1E2E" /><stop offset="1" stopColor="#3A0812" />
    </linearGradient>
    <radialGradient id="v67spot">
      <stop offset="0" stopColor="rgba(255,214,150,.34)" /><stop offset=".6" stopColor="rgba(255,190,110,.11)" /><stop offset="1" stopColor="rgba(255,190,110,0)" />
    </radialGradient>
    <radialGradient id="v67pink">
      <stop offset="0" stopColor="rgba(255,140,160,.5)" /><stop offset=".6" stopColor="rgba(255,120,150,.16)" /><stop offset="1" stopColor="rgba(255,120,150,0)" />
    </radialGradient>
  </defs>
);

/* ---------- panels, medals, cards ---------- */
export const PW = 960, PH = 560;
export const Panel: React.FC<{ a: number; children: React.ReactNode; top?: number; height?: number; bg?: string }> = ({ a, children, top = 680, height = PH, bg }) => (
  <div dir="rtl" style={{
    position: "absolute", left: 60, right: 60, top, height, borderRadius: 28, overflow: "hidden",
    opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.96 + 0.04 * a})`,
    background: bg ?? "linear-gradient(180deg, rgba(36,22,10,.96), rgba(14,8,5,.96))",
    border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 20px 50px rgba(0,0,0,.6), 0 0 40px rgba(255,186,84,.12)",
  }}>{children}</div>
);
export const Medal: React.FC<{ x: number; y: number; size: number; k: number; t: number; label?: string; warn?: boolean; children: React.ReactNode }> = ({ x, y, size, k, t, label, warn, children }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: Math.min(1, k), transform: `scale(${0.6 + 0.4 * k})` }}>
    <svg viewBox="0 0 260 260" width={size} height={size} style={{ position: "absolute", inset: 0, transform: `rotate(${t * 9}deg)` }}>
      <circle cx={130} cy={130} r={126} fill="none" stroke="rgba(242,184,96,.5)" strokeWidth={1.5} strokeDasharray="3 9" />
    </svg>
    <div style={{
      position: "absolute", left: size * 0.054, top: size * 0.054, width: size * 0.892, height: size * 0.892, borderRadius: "50%", overflow: "hidden",
      background: "radial-gradient(circle at 36% 30%, #3d2611 0%, #1c1209 62%, #0e0805 100%)",
      boxShadow: "0 0 0 2.5px rgba(242,184,96,.9), 0 0 30px rgba(255,186,84,.3), 0 14px 30px rgba(0,0,0,.6), inset 0 0 34px rgba(0,0,0,.6)",
    }}>
      <svg viewBox="0 0 200 200" width={size * 0.892} height={size * 0.892} style={{ position: "absolute", inset: 0 }}>{DEFS}{children}</svg>
    </div>
    {label && (
      <div dir="rtl" style={{
        position: "absolute", left: "50%", top: size + 6, transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "4px 18px 8px", borderRadius: 16,
        background: warn ? "rgba(40,12,6,.92)" : "rgba(20,12,6,.9)", border: `1.5px solid ${warn ? "rgba(255,150,110,.85)" : "rgba(242,184,96,.7)"}`,
        fontFamily: FA_UI, fontWeight: 900, fontSize: 32, color: warn ? "#FFB79A" : INK,
      }}>{label}</div>
    )}
  </div>
);
export type RowD = { label: string; at: number; val: () => React.ReactNode };
// fit "contain" = the whole picture inside the arch (landscape objects like a shoe photo); default "cover".
// Sharpness rule: the source pixels on screen must be >= the screen pixels (cover scale × zoom ≤ 1); for a detail,
// cut a dedicated crop from the ORIGINAL file instead of zooming into a downscaled copy.
export type Slide = { img: string; pos: string; zoom?: number; at: number; fit?: "contain" };
export type CardD = { from: number; to: number; pill: string; name: string; fs: number; sub: string; img: string; pos: string; zoom?: number; fit?: "contain"; nameAt: number; rows: RowD[]; more?: Slide[] };
export const G: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: GOLD }}>{children}</span>;
export const R: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: BRICK }}>{children}</span>;
const Row: React.FC<{ t: number; at: number; label: string; children: React.ReactNode }> = ({ t, at, label, children }) => {
  const k = ramp(t, at - 0.05, at + 0.35, BACK);
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 14, fontFamily: FA_UI, lineHeight: 1.32, opacity: Math.min(1, k), transform: `translateX(${(1 - Math.min(1, k)) * 26}px)` }}>
      <span style={{ fontWeight: 700, fontSize: 30, color: GOLD, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ fontWeight: 900, fontSize: 40, color: INK, whiteSpace: "nowrap" }}>{children}</span>
    </div>
  );
};
export const Card: React.FC<{ d: CardD; t: number }> = ({ d, t }) => {
  const a0 = d.from - 0.3, a1 = d.to - 0.3;
  const kin = ramp(t, a0, a0 + 0.45, BACK), kout = ramp(t, a1 - 0.25, a1, IO);
  const a = Math.min(1, kin) * (1 - kout);
  if (a <= 0.005) return null;
  const sweep = ramp(t, a0 + 0.1, a0 + 0.9, LIN);
  const nk = ramp(t, d.nameAt - 0.08, d.nameAt + 0.35, LIN);
  return (
    <div dir="rtl" style={{
      position: "absolute", left: 50, right: 50, top: 232, height: 412, borderRadius: 30, overflow: "hidden",
      opacity: a, transform: `translateY(${(1 - Math.min(1, kin)) * -50 - kout * 40}px) scale(${0.94 + 0.06 * Math.min(1, kin)})`,
      background: "linear-gradient(180deg, rgba(36,22,10,.95), rgba(14,8,5,.93))",
      border: "1.5px solid rgba(242,184,96,.55)", boxShadow: "0 20px 50px rgba(0,0,0,.55), 0 0 40px rgba(255,186,84,.12)",
      display: "flex", alignItems: "center", padding: "0 34px 0 40px", gap: 28,
    }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sweep * 140 - 30}%, rgba(255,226,160,.13) ${sweep * 140 - 15}%, transparent ${sweep * 140}%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 18, right: 18, top: 16, bottom: 16, borderRadius: 22, border: "1px solid rgba(242,184,96,.16)", pointerEvents: "none" }} />
      <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
        <div style={{ display: "inline-block", ...PILL, fontFamily: FA_UI, fontWeight: 900, fontSize: 30, padding: "2px 22px 6px", borderRadius: 999 }}>{d.pill}</div>
        <div style={{ height: d.fs * 1.36, position: "relative", marginTop: 4 }}>
          {nk > 0 ? (
            <div style={{ clipPath: `inset(-20% -2% -20% ${(1 - nk) * 100}%)`, fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, whiteSpace: "nowrap", ...goldText }}>{d.name}</div>
          ) : (
            <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: d.fs, lineHeight: 1.14, color: "rgba(242,184,96,.3)", letterSpacing: 6 }}>؟؟؟</div>
          )}
        </div>
        <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, lineHeight: 1.3, color: "rgba(251,235,203,.85)", opacity: nk, whiteSpace: "nowrap" }}>{d.sub}</div>
        <div style={{ marginTop: 6 }}>{d.rows.map((r) => <Row key={r.label} t={t} at={r.at} label={r.label}>{r.val()}</Row>)}</div>
      </div>
      <Portrait slides={[{ img: d.img, pos: d.pos, zoom: d.zoom, at: d.nameAt, fit: d.fit }, ...(d.more ?? [])]} t={t} />
    </div>
  );
};
/** the arched picture: «؟» until the name, then flips to each slide in turn */
const Portrait: React.FC<{ slides: Slide[]; t: number }> = ({ slides, t }) => {
  const cur = slides.filter((s) => t >= s.at).length - 1;
  const sx = Math.max(0.02, Math.min(...slides.map((s) => Math.abs(Math.cos(ramp(t, s.at - 0.2, s.at + 0.2, IO) * Math.PI)))));
  const fl = cur >= 0 ? 1 : ramp(t, slides[0].at - 0.2, slides[0].at + 0.2, IO);
  const sl = slides[Math.max(0, cur)];
  const src = sl.img, pos = sl.pos, zoom = sl.zoom ?? 1, at = sl.at, contain = sl.fit === "contain";
  return (
    <div style={{ width: 238, height: 322, position: "relative", flex: "none", transform: `scaleX(${sx}) rotate(${0.8 * Math.sin(t * 1.3)}deg)` }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: "119px 119px 16px 16px", overflow: "hidden", background: "radial-gradient(circle at 50% 35%, #3d2611 0%, #1c1209 70%)",
        boxShadow: "0 0 0 3px rgba(242,184,96,.95), 0 0 0 9px rgba(20,12,6,.9), 0 0 0 10.5px rgba(242,184,96,.5), 0 18px 34px rgba(0,0,0,.6)",
      }}>
        {fl >= 0.5 ? (
          <Pic src={`v93/footage/${src}`} style={{ width: "100%", height: "100%", objectFit: contain ? "contain" : "cover", objectPosition: pos, ...(contain ? { padding: "0 8px", boxSizing: "border-box" } : {}), transform: `scale(${zoom * (1 + 0.04 * ramp(t, at, at + 4, LIN))})`, transformOrigin: pos, filter: "sepia(.18) contrast(1.06) saturate(.95)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: 190, color: "rgba(242,184,96,.55)", paddingBottom: 30 }}>؟</div>
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(14,8,5,.45) 100%)" }} />
      </div>
    </div>
  );
};

/* ---------- VHS rewind + glitch ---------- */
export const Rewind: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  if (a <= 0.01) return null;
  const fr = Math.floor(t * 30);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a, pointerEvents: "none" }}>
      {Array.from({ length: 7 }, (_, i) => {
        const y = rnd(fr * 7 + i) * SH, hh = 6 + rnd(fr * 3 + i) * 26;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: hh, background: `rgba(255,255,255,${0.06 + 0.1 * rnd(fr + i * 5)})`, transform: `translateX(${(rnd(fr * 11 + i) - 0.5) * 60}px)` }} />;
      })}
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0px, rgba(0,0,0,.18) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)" }} />
      <div style={{ position: "absolute", right: 60, top: 110, fontFamily: TAG, fontWeight: 600, fontSize: 52, color: "#fff", textShadow: "0 0 10px rgba(255,255,255,.7), 3px 0 0 rgba(255,60,60,.6), -3px 0 0 rgba(60,200,255,.6)" }}>◀◀ REW</div>
    </div>
  );
};
export const Glitch: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  if (a <= 0.01) return null;
  const fr = Math.floor(t * 30);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: a, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(150,20,10,.45) 100%)" }} />
      {Array.from({ length: 6 }, (_, i) => {
        const y = rnd(fr * 5 + i) * SH, hh = 4 + rnd(fr * 9 + i) * 34;
        return <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y, height: hh, background: i % 2 ? `rgba(255,60,40,${0.12 + 0.12 * rnd(fr + i)})` : `rgba(60,220,255,${0.08 + 0.1 * rnd(fr + i)})`, transform: `translateX(${(rnd(fr * 13 + i) - 0.5) * 90}px)` }} />;
      })}
    </div>
  );
};
/** a speech bubble (HTML), tail pointing down-left or down-right */
export const Bubble: React.FC<{ x: number; y: number; k: number; text: string; tail?: "l" | "r"; fs?: number; warn?: boolean }> = ({ x, y, k, text, tail = "l", fs = 40, warn }) => {
  if (k <= 0.01) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) scale(${0.6 + 0.4 * Math.min(1.08, k)})`, transformOrigin: tail === "l" ? "20% 100%" : "80% 100%", opacity: Math.min(1, k * 1.4) }}>
      <div style={{ background: warn ? "#FFE8DC" : "#FFF6E4", color: "#2a1606", fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.3, padding: "6px 26px 12px", borderRadius: 26, whiteSpace: "nowrap", border: `3px solid ${warn ? "#D0643F" : "#2a1a0e"}`, boxShadow: "0 10px 26px rgba(0,0,0,.5)" }}>{text}</div>
      <svg width={46} height={30} style={{ position: "absolute", top: "100%", marginTop: -4, left: tail === "l" ? "18%" : undefined, right: tail === "r" ? "18%" : undefined }}>
        <path d={tail === "l" ? "M4,0 L40,0 L6,28 Z" : "M6,0 L42,0 L40,28 Z"} fill={warn ? "#FFE8DC" : "#FFF6E4"} stroke={warn ? "#D0643F" : "#2a1a0e"} strokeWidth={3} strokeLinejoin="round" />
        <rect x={7} y={-3} width={32} height={6} fill={warn ? "#FFE8DC" : "#FFF6E4"} />
      </svg>
    </div>
  );
};

/* ---------- people ---------- */
export type Eyes = "dot" | "shock" | "dizzy" | "happy" | "squint" | "tired" | "wide" | "stars" | "angry";
export type Mouth = "line" | "o" | "smile" | "grin" | "sad" | "open" | "smug";
export type Hat = "none" | "feather" | "taj" | "wig" | "cap" | "bun";
/** a cartoon head (200×200 space, centre (100,112)): man (handlebar mustache), woman (bun), kid; hats for the story:
 *  feather = 17th-c. cavalier hat, taj = Safavid Qizilbash turban with the red baton, wig = Louis XIV's curls */
export const Face: React.FC<{ t: number; kind?: "man" | "woman" | "kid" | "modern"; eyes?: Eyes; mouth?: Mouth; hat?: Hat; hair?: number; red?: number; look?: number; plume?: string }> =
  ({ t, kind = "man", eyes = "dot", mouth = "line", hat = "none", hair = 0, red = 0, look = 0, plume = "#F4EEE2" }) => {
  const skin = mix(kind === "woman" ? [240, 196, 158] : [232, 185, 138], [236, 96, 70], red);
  const hc = kind === "woman" ? "#5A2E18" : kind === "kid" ? "#8A5226" : kind === "modern" ? "#3A2618" : "#2E1E14";
  const ex = 6 * look;
  const eye = (cx: number) => {
    if (eyes === "shock") return <g key={cx}><circle cx={cx} cy={104} r={11} fill="#FFF8EE" stroke={OL} strokeWidth={1.6} /><circle cx={cx + ex * 0.6} cy={104} r={3.4} fill="#1a0f06" /></g>;
    if (eyes === "wide") return <g key={cx}><circle cx={cx} cy={104} r={12} fill="#FFF8EE" stroke={OL} strokeWidth={1.6} /><circle cx={cx + ex * 0.6} cy={104} r={7.2} fill="#1a0f06" /><circle cx={cx + 2.5} cy={101} r={2} fill="#fff" /></g>;
    if (eyes === "stars") return <path key={cx} d={`M${cx},92 L${cx + 4},101 L${cx + 13},102 L${cx + 6},108 L${cx + 8},117 L${cx},112 L${cx - 8},117 L${cx - 6},108 L${cx - 13},102 L${cx - 4},101 Z`} fill="#FFD84A" stroke="#8a5a10" strokeWidth={1.4} transform={`rotate(${10 * Math.sin(t * 8)} ${cx} 105) scale(1)`} />;
    if (eyes === "dizzy") return <path key={cx} d={`M${cx},104 m-1,0 a1,1 0 1,1 2,0 a3,3 0 1,1 -6,0 a5,5 0 1,1 10,0 a7,7 0 1,1 -14,0`} fill="none" stroke={OL} strokeWidth={2} transform={`rotate(${t * 400} ${cx} 104)`} />;
    if (eyes === "happy") return <path key={cx} d={`M${cx - 7},106 Q${cx},97 ${cx + 7},106`} fill="none" stroke={OL} strokeWidth={3} strokeLinecap="round" />;
    if (eyes === "squint") return <path key={cx} d={`M${cx - 7},104 L${cx + 7},104`} stroke={OL} strokeWidth={3.4} strokeLinecap="round" />;
    if (eyes === "tired") return <g key={cx}><ellipse cx={cx} cy={106} rx={5} ry={4} fill="#1a0f06" /><path d={`M${cx - 9},103 Q${cx},99 ${cx + 9},103 L${cx + 9},105 L${cx - 9},105 Z`} fill={skin} stroke={OL} strokeWidth={2} /></g>;
    if (eyes === "angry") return <g key={cx}><ellipse cx={cx} cy={107} rx={4.6} ry={5} fill="#1a0f06" /><path d={cx < 100 ? `M${cx - 11},94 L${cx + 9},101` : `M${cx + 11},94 L${cx - 9},101`} stroke={OL} strokeWidth={4} strokeLinecap="round" /></g>;
    return <g key={cx}><ellipse cx={cx + ex} cy={105} rx={4.6} ry={5.6} fill="#1a0f06" /><circle cx={cx + ex + 1.4} cy={103} r={1.3} fill="#fff" /></g>;
  };
  const my = kind === "man" ? 0 : -4;
  const mo = mouth === "o" ? <ellipse cx={100} cy={146 + my} rx={8} ry={10} fill="#4a1010" stroke={OL} strokeWidth={1.6} />
    : mouth === "open" ? <path d={`M84,${140 + my} Q100,${138 + my} 116,${140 + my} Q112,${160 + my} 100,${160 + my} Q88,${160 + my} 84,${140 + my} Z`} fill="#4a1010" stroke={OL} strokeWidth={1.6} />
    : mouth === "grin" ? <g><path d={`M80,${138 + my} Q100,${164 + my} 120,${138 + my} Z`} fill="#4a1010" stroke={OL} strokeWidth={1.6} /><path d={`M84,${140 + my} L116,${140 + my} L114,${146 + my} L86,${146 + my} Z`} fill="#FFF8EE" /></g>
    : mouth === "smile" ? <path d={`M86,${142 + my} Q100,${154 + my} 114,${142 + my}`} fill="none" stroke={OL} strokeWidth={2.6} strokeLinecap="round" />
    : mouth === "smug" ? <path d={`M86,${146 + my} Q104,${152 + my} 116,${138 + my}`} fill="none" stroke={OL} strokeWidth={2.8} strokeLinecap="round" />
    : mouth === "sad" ? <path d={`M88,${150 + my} Q100,${140 + my} 112,${150 + my}`} fill="none" stroke={OL} strokeWidth={2.6} strokeLinecap="round" />
    : <path d={`M90,${146 + my} L110,${146 + my}`} stroke={OL} strokeWidth={2.4} strokeLinecap="round" />;
  const wigC = "#3A2414";
  return (
    <g>
      {hat === "wig" && [0, 1].map((s) => (
        <g key={s} transform={s ? "translate(200 0) scale(-1 1)" : undefined}>
          {[[56, 96, 17], [48, 124, 18], [46, 152, 18], [50, 180, 17], [60, 204, 15], [40, 196, 14], [36, 168, 15], [38, 138, 15]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y + 2 * Math.sin(t * 2 + i)} r={r} fill={wigC} stroke="#1e120a" strokeWidth={1.2} />
          ))}
        </g>
      ))}
      <rect x={86} y={150} width={28} height={20} fill={skin} />
      {(kind === "woman" || hat === "bun") && <ellipse cx={100} cy={54} rx={24} ry={18} fill={hc} stroke="#2a140a" strokeWidth={1.2} />}
      <ellipse cx={57} cy={116} rx={7} ry={11} fill={skin} stroke="#6a4424" strokeWidth={1.4} />
      <ellipse cx={143} cy={116} rx={7} ry={11} fill={skin} stroke="#6a4424" strokeWidth={1.4} />
      <ellipse cx={100} cy={114} rx={44} ry={52} fill={skin} stroke="#6a4424" strokeWidth={1.6} />
      {kind === "woman"
        ? <path d="M56,112 Q52,70 100,62 Q148,70 144,112 Q138,84 100,80 Q62,84 56,112 Z" fill={hc} />
        : hat === "wig" ? <path d="M56,104 Q50,58 100,52 Q150,58 144,104 Q136,76 100,74 Q64,76 56,104 Z" fill={wigC} />
        : <path d={`M58,96 Q56,${66 - 14 * hair} 100,${62 - 16 * hair} Q144,${66 - 14 * hair} 142,96 Q136,78 100,76 Q64,78 58,96 Z`} fill={hc} />}
      {hair > 0.3 && kind !== "woman" && [64, 80, 100, 120, 136].map((x, i) => <path key={i} d={`M${x},${70 - 10 * hair} l${(i - 2) * 3},${-18 * hair}`} stroke={hc} strokeWidth={4} strokeLinecap="round" />)}
      {eye(83)}{eye(117)}
      {eyes !== "dizzy" && eyes !== "angry" && eyes !== "stars" && <path d={kind === "woman" ? "M74,92 Q83,88 92,92 M108,92 Q117,88 126,92" : "M72,90 L92,92 M108,92 L128,90"} stroke={hc} strokeWidth={kind === "woman" ? 2.6 : 3.6} strokeLinecap="round" fill="none" transform={eyes === "shock" || eyes === "wide" ? "translate(0 -6)" : undefined} />}
      <path d="M100,108 Q108,124 97,127" fill="none" stroke="#8a5a2a" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={78} cy={128} r={6} fill={`rgba(230,110,80,${0.3 + 0.4 * red})`} /><circle cx={122} cy={128} r={6} fill={`rgba(230,110,80,${0.3 + 0.4 * red})`} />
      {kind === "woman" && <path d="M86,140 Q100,146 114,140" stroke="rgba(190,40,60,.0)" fill="none" />}
      {mo}
      {kind === "woman" && mouth !== "o" && mouth !== "open" && <path d="M90,138 Q100,134 110,138" stroke="#C0304A" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75} />}
      {(kind === "man" || kind === "modern") && <path d="M70,134 Q84,124 100,132 Q116,124 130,134 Q138,126 140,118 Q142,132 128,140 Q114,144 100,137 Q86,144 72,140 Q58,132 60,118 Q62,126 70,134 Z" fill={hc} />}
      {hat === "feather" && (
        <g transform="rotate(-8 100 62)">
          <path d={`M126,52 C160,${30 + 6 * Math.sin(t * 3)} 176,${4 + 6 * Math.sin(t * 3)} 150,${-14 + 5 * Math.sin(t * 3)} C150,8 132,34 112,48 Z`} fill={plume} stroke="rgba(0,0,0,.25)" strokeWidth={1.2} />
          <ellipse cx={100} cy={70} rx={74} ry={13} fill="#1E1A22" />
          <path d="M60,70 Q58,24 100,20 Q142,24 140,70 Z" fill="#2A2430" />
          <rect x={60} y={58} width={80} height={9} fill="#B8862E" />
        </g>
      )}
      {hat === "taj" && (
        <g>
          <path d="M92,44 L94,-6 Q100,-14 106,-6 L108,44 Z" fill="#C42A20" stroke="#6a0e08" strokeWidth={1.6} />
          <ellipse cx={100} cy={68} rx={58} ry={26} fill="#F4EEE2" stroke="#8a7a60" strokeWidth={1.6} />
          {[-34, -12, 12, 34].map((dx, i) => <path key={i} d={`M${100 + dx - 14},${50 + Math.abs(dx) * 0.2} Q${100 + dx},${74} ${100 + dx + 14},${86 - Math.abs(dx) * 0.2}`} stroke="#C9BDA2" strokeWidth={2.4} fill="none" />)}
          <ellipse cx={100} cy={84} rx={46} ry={8} fill="#E6DCC6" />
        </g>
      )}
      {hat === "cap" && (
        <g transform="rotate(-6 100 64)">
          <path d="M56,74 Q58,40 100,38 Q142,40 146,72 Q100,62 56,74 Z" fill="#2E4A7A" stroke="#1a2a48" strokeWidth={1.4} />
          <path d="M120,70 Q150,66 160,78 Q140,80 120,76 Z" fill="#24406E" stroke="#1a2a48" strokeWidth={1.2} />
        </g>
      )}
    </g>
  );
};

/** a full-body cartoon person: hips at (0,0); limb angles in degrees (0 = straight down, + = toward +x) */
export type Pose = { lean?: number; aL: [number, number]; aR: [number, number]; lL: [number, number]; lR: [number, number]; legLen?: [number, number] };
export const limb = (x: number, y: number, a1: number, a2: number, l1: number, l2: number) => {
  const r = Math.PI / 180;
  const x1 = x + Math.sin(a1 * r) * l1, y1 = y + Math.cos(a1 * r) * l1;
  const x2 = x1 + Math.sin(a2 * r) * l2, y2 = y1 + Math.cos(a2 * r) * l2;
  return { d: `M${x.toFixed(1)},${y.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`, x: x2, y: y2, kx: x1, ky: y1 };
};
/** 2-bone IK: angles (degrees, from straight down) that put the foot of a leg from `hip` at `foot`; the knee bends toward `dir` */
export const ik = (hip: Pt, foot: Pt, l1: number, l2: number, dir: 1 | -1): [number, number] => {
  const dx = foot.x - hip.x, dy = foot.y - hip.y;
  const d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, Math.hypot(dx, dy)));
  const base = Math.atan2(dx, dy);
  const a = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const t1 = base + dir * a;
  const kx = hip.x + Math.sin(t1) * l1, ky = hip.y + Math.cos(t1) * l1;
  const t2 = Math.atan2(foot.x - kx, foot.y - ky);
  return [(t1 * 180) / Math.PI, (t2 * 180) / Math.PI];
};
export type Outfit = "vest" | "dress" | "gown" | "noble" | "safavid" | "modern";
export type Shoe = "flat" | "heel" | "stiletto" | "boot";
/** shoe drawn in side view at the foot point, toe toward `dir` */
const ShoeAt: React.FC<{ p: { x: number; y: number; kx: number; ky: number }; kind: Shoe; dir: 1 | -1; heelC: string; bodyC: string; wobble?: number }> = ({ p, kind, dir: d, heelC, bodyC, wobble = 0 }) => {
  const x = p.x, y = p.y;
  if (kind === "flat") return <ellipse cx={x + 3 * d} cy={y + 4} rx={13} ry={7} fill={bodyC} />;
  if (kind === "boot") {
    return (
      <g>
        <path d={`M${p.kx},${p.ky} L${x},${y}`} stroke="url(#v67leather)" strokeWidth={22} strokeLinecap="round" />
        <path d={`M${x - 10 * d},${y - 6} L${x + 14 * d},${y} Q${x + 26 * d},${y + 2} ${x + 28 * d},${y - 6} Q${x + 26 * d},${y + 8} ${x + 14 * d},${y + 8} L${x - 10 * d},${y + 8} Z`} fill="#8A3A1E" stroke="#3a140a" strokeWidth={1.4} />
        <rect x={d > 0 ? x - 14 : x + 4} y={y + 6} width={10} height={12} fill={heelC} stroke="#2a1006" strokeWidth={1.2} />
      </g>
    );
  }
  if (kind === "heel") {
    // 17th-c. court shoe: square toe, a tall block heel (red for the court of Louis XIV)
    return (
      <g transform={`rotate(${wobble} ${x} ${y})`}>
        <path d={`M${x - 10 * d},${y - 2} L${x + 12 * d},${y + 2} Q${x + 18 * d},${y + 3} ${x + 18 * d},${y + 8} L${x - 4 * d},${y + 8} L${x - 10 * d},${y + 4} Z`} fill={bodyC} stroke="#1a0e08" strokeWidth={1.2} />
        <path d={`M${x - 12 * d},${y + 2} L${x - 4 * d},${y + 4} L${x - 5 * d},${y + 18} L${x - 11 * d},${y + 18} Z`} fill={heelC} stroke="#1a0e08" strokeWidth={1.2} />
        <path d={`M${x - 2 * d},${y - 1} l${3 * d},-5 l${3 * d},5 Z`} fill="#E8C070" />
      </g>
    );
  }
  // stiletto: arched red pump with a needle heel
  return (
    <g transform={`rotate(${wobble} ${x} ${y})`}>
      <path d={`M${x - 10 * d},${y - 2} Q${x},${y + 2} ${x + 8 * d},${y + 10} Q${x + 16 * d},${y + 14} ${x + 22 * d},${y + 16} L${x + 4 * d},${y + 17} Q${x - 4 * d},${y + 12} ${x - 11 * d},${y + 6} Z`} fill="url(#v67red)" stroke="#5a0610" strokeWidth={1.2} />
      <path d={`M${x - 11 * d},${y + 4} L${x - 8 * d},${y + 4} L${x - 9 * d},${y + 20} L${x - 10.5 * d},${y + 20} Z`} fill={heelC} />
    </g>
  );
};
export const Person: React.FC<{ t: number; pose: Pose; face: React.ReactNode; outfit?: Outfit; shoe?: Shoe; dir?: 1 | -1; heelC?: string; color?: string; hold?: React.ReactNode; holdL?: React.ReactNode; wobble?: number; chest?: number }> =
  ({ t, pose, face, outfit = "vest", shoe = "flat", dir = 1, heelC, color, hold, holdL, wobble = 0, chest = 0 }) => {
  const [l1, l2] = pose.legLen ?? [58, 56];
  const armL = limb(-34, -100, pose.aL[0], pose.aL[1], 50, 46), armR = limb(34, -100, pose.aR[0], pose.aR[1], 50, 46);
  const legL = limb(-14, -4, pose.lL[0], pose.lL[1], l1, l2), legR = limb(14, -4, pose.lR[0], pose.lR[1], l1, l2);
  const main = color ?? (outfit === "noble" ? "#2F4A78" : outfit === "safavid" ? "#B8452A" : outfit === "gown" ? "#C25A72" : outfit === "modern" ? "#E9E4DA" : outfit === "dress" ? "#8E4456" : "#5A2E22");
  const sleeve = outfit === "vest" ? "#EFE6D4" : main;
  const pants = outfit === "noble" ? "#F1EBDF" : outfit === "safavid" ? "#3A2A24" : outfit === "modern" ? "#3E5A86" : "#2C2A34";
  const hc = heelC ?? (outfit === "noble" ? "#D0202A" : outfit === "safavid" ? "#4a2410" : "#1a1210");
  const bodyC = outfit === "noble" ? "#2A1E18" : outfit === "gown" ? "#E8C070" : "#1a1210";
  const shoes = (<><ShoeAt p={legL} kind={shoe} dir={dir} heelC={hc} bodyC={bodyC} wobble={wobble} /><ShoeAt p={legR} kind={shoe} dir={dir} heelC={hc} bodyC={bodyC} wobble={-wobble} /></>);
  const legW = outfit === "gown" || outfit === "dress" ? 12 : outfit === "noble" ? 15 : 19;
  return (
    <g transform={`rotate(${pose.lean ?? 0})`}>
      <path d={armL.d} stroke={sleeve} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {outfit === "noble" && <circle cx={armL.kx * 0.2 + armL.x * 0.8} cy={armL.ky * 0.2 + armL.y * 0.8} r={9} fill="#F4EEE2" />}
      <circle cx={armL.x} cy={armL.y} r={9} fill="#E8B98A" />
      {holdL && <g transform={`translate(${armL.x} ${armL.y})`}>{holdL}</g>}
      <path d={legL.d} stroke={outfit === "gown" || outfit === "dress" ? "#E8D2C0" : pants} strokeWidth={legW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={legR.d} stroke={outfit === "gown" || outfit === "dress" ? "#E8D2C0" : pants} strokeWidth={legW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {outfit !== "gown" && shoes}
      {outfit === "noble" && <path d="M-34,-12 Q-44,10 -30,28 L30,28 Q44,10 34,-12 Z" fill="#22385E" stroke="rgba(0,0,0,.35)" strokeWidth={1.4} />}
      {outfit === "safavid" && <path d="M-38,-14 Q-52,30 -48,62 L48,62 Q52,30 38,-14 Z" fill={main} stroke="rgba(0,0,0,.35)" strokeWidth={1.6} />}
      {outfit === "dress" && <path d="M-40,-50 Q-58,30 -62,60 L62,60 Q58,30 40,-50 Z" fill={main} stroke="#4a1e28" strokeWidth={1.6} />}
      {outfit === "gown" && (
        <g>
          <path d="M-30,-60 Q-92,30 -104,104 Q0,118 104,104 Q92,30 30,-60 Z" fill={main} stroke="#5a1e2c" strokeWidth={1.8} />
          <path d="M-12,-56 Q-30,30 -36,108 M12,-56 Q30,30 36,108" stroke="rgba(255,230,230,.35)" strokeWidth={3} fill="none" />
          <path d="M-104,104 Q0,118 104,104" stroke="#F4E2C8" strokeWidth={5} fill="none" />
          {shoes}
        </g>
      )}
      <path d="M-36,-108 Q-41,-50 -30,0 L30,0 Q41,-50 36,-108 Q0,-118 -36,-108 Z" fill={main} stroke="rgba(0,0,0,.35)" strokeWidth={1.6} transform={chest ? `translate(0 -54) scale(${1 + 0.12 * chest} 1) translate(0 54)` : undefined} />
      {outfit === "vest" && <><path d="M-12,-110 L0,-70 L12,-110 Z" fill="#EFE6D4" />{[-84, -62, -40].map((y) => <circle key={y} cx={0} cy={y} r={2.6} fill="#E8C070" />)}</>}
      {outfit === "noble" && (
        <g>
          {[-90, -74, -58, -42, -26].map((y) => <circle key={y} cx={0} cy={y} r={2.8} fill="#E8C070" />)}
          <path d="M-30,-112 Q0,-86 30,-112 L26,-100 Q0,-80 -26,-100 Z" fill="#F7F2E8" stroke="#BDB2A0" strokeWidth={1.2} />
          <path d="M-36,-30 L36,-30" stroke="#B8862E" strokeWidth={6} />
        </g>
      )}
      {outfit === "safavid" && (
        <g>
          <path d="M-10,-112 L0,-60 L10,-112" fill="none" stroke="#E8C070" strokeWidth={3} />
          <rect x={-38} y={-34} width={76} height={12} rx={4} fill="#E8C070" stroke="#8a5a10" strokeWidth={1} />
          <path d="M-36,-108 Q-41,-50 -30,0" stroke="#E8C070" strokeWidth={2} fill="none" opacity={0.6} />
        </g>
      )}
      {outfit === "gown" && <path d="M-26,-104 Q0,-88 26,-104" stroke="#F4E2C8" strokeWidth={5} fill="none" />}
      <path d={armR.d} stroke={sleeve} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {outfit === "noble" && <circle cx={armR.kx * 0.2 + armR.x * 0.8} cy={armR.ky * 0.2 + armR.y * 0.8} r={9} fill="#F4EEE2" />}
      <circle cx={armR.x} cy={armR.y} r={9} fill="#E8B98A" />
      {hold && <g transform={`translate(${armR.x} ${armR.y})`}>{hold}</g>}
      <g transform="translate(-70 -238) scale(0.7)">{face}</g>
      {t < -1 && null}
    </g>
  );
};
