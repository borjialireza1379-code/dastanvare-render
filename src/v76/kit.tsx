// v76 building blocks: timing helpers, cameras, satellite layers, footprints, captions, title block, people grids.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F, Rich } from "./brand";
import { CAMPUS } from "./CityMap";
import { CUES } from "./script";

// ---------- time ----------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const prog = (t: number, a: number, d: number) => ease(clamp01((t - a) / d));
export const progOut = (t: number, a: number, d: number) => easeOut(clamp01((t - a) / d));
export const backOut = (x: number) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const pop = (t: number, a: number, d = 0.5) => (t < a ? 0 : backOut(clamp01((t - a) / d)));
/** visible window with soft edges */
export const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.35) => Math.min(prog(t, a, fi), 1 - prog(t, b - fo, fo));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- camera ----------
export type Cam = { cx: number; cy: number; s: number; ox?: number; oy?: number };
export type Key = [number, Cam];
/** Eased camera between keys; scale interpolates in log space so zooms feel even. */
export const camAt = (t: number, keys: Key[]): Cam => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, A] = keys[i], [tb, B] = keys[i + 1];
    if (t <= tb) {
      const p = ease(clamp01((t - ta) / (tb - ta)));
      const s = Math.exp(lerp(Math.log(A.s), Math.log(B.s), p));
      // keep the zoom target steady: blend centres weighted by scale change
      const w = Math.abs(B.s - A.s) > 1e-6 ? (s - A.s) / (B.s - A.s) : p;
      return { cx: lerp(A.cx, B.cx, w), cy: lerp(A.cy, B.cy, w), s, ox: lerp(A.ox ?? 540, B.ox ?? 540, p), oy: lerp(A.oy ?? 960, B.oy ?? 960, p) };
    }
  }
  return keys[keys.length - 1][1];
};
export const scr = (v: Cam, x: number, y: number): [number, number] => [(v.ox ?? 540) + (x - v.cx) * v.s, (v.oy ?? 960) + (y - v.cy) * v.s];

// ---------- satellite ----------
export type Sat = { src: string; x: number; y: number; w: number; h: number };
export const SatImg: React.FC<{ sat: Sat; v: Cam; filter?: string }> = ({ sat, v, filter }) => {
  const [x, y] = scr(v, sat.x, sat.y);
  return <Img src={staticFile(sat.src)} style={{ position: "absolute", left: 0, top: 0, width: sat.w * v.s, height: sat.h * v.s, maxWidth: "none", transformOrigin: "0 0", transform: `translate(${x}px, ${y}px)`, filter }} />;
};
/** brand grade over a satellite: navy multiply, dark top for the header, dark bottom, vignette */
export const Grade: React.FC<{ top?: number; dim?: number }> = ({ top = 1, dim = 0 }) => (
  <>
    <AbsoluteFill style={{ background: "rgba(25,51,77,.2)", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(15,34,54,${0.96 * top}) 0%, rgba(15,34,54,${0.88 * top}) 20%, rgba(15,34,54,0) 38%, rgba(15,34,54,0) 62%, rgba(15,34,54,.78) 100%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)" }} />
    {dim > 0 && <AbsoluteFill style={{ background: `rgba(15,34,54,${dim})` }} />}
  </>
);

// ---------- footprints (drawn in screen space so stroke dashes can draw them on) ----------
export const ringsOn = (v: Cam, key: string, at: [number, number], k = 1, grow = 1) => {
  const c = CAMPUS[key];
  const pts = c.outer.map((r) => r.map(([a, b]) => scr(v, at[0] + a * k, at[1] - b * k)));
  if (grow === 1) return pts;
  const all = pts.flat(), mx = all.reduce((s, p) => s + p[0], 0) / all.length, my = all.reduce((s, p) => s + p[1], 0) / all.length;
  return pts.map((r) => r.map(([x, y]) => [mx + (x - mx) * grow, my + (y - my) * grow] as [number, number]));
};
export const boxOf = (rings: [number, number][][]) => {
  const all = rings.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
};
const d = (r: [number, number][]) => "M" + r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";

export type Look = "gold" | "cream" | "ice";
const LOOK: Record<Look, { stroke: string; fill: string; dash?: string; glow?: boolean }> = {
  gold: { stroke: C.gold, fill: "rgba(197,166,117,.36)", glow: true },
  cream: { stroke: C.cream, fill: "rgba(247,245,239,.16)", dash: "14 10" },
  ice: { stroke: "#EAF3F8", fill: "rgba(205,228,240,.42)", glow: true },
};
export const Footprint: React.FC<{ rings: [number, number][][]; look: Look; draw?: number; fill?: number; opacity?: number; id: string; children?: React.ReactNode }> = ({ rings, look, draw = 1, fill = 1, opacity = 1, id, children }) => {
  const L = LOOK[look];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity }}>
      <defs>
        <filter id={`g-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <clipPath id={`c-${id}`}>{rings.map((r, i) => <path key={i} d={d(r)} />)}</clipPath>
      </defs>
      <path d={rings.map(d).join("")} fill={L.fill} fillRule="evenodd" opacity={fill} />
      <g clipPath={`url(#c-${id})`}>{children}</g>
      {rings.map((r, i) => <path key={"u" + i} d={d(r)} fill="none" stroke="rgba(10,25,40,.55)" strokeWidth={10} pathLength={1} strokeDasharray={`${draw} 1`} strokeLinejoin="round" />)}
      {rings.map((r, i) => (
        <path key={"s" + i} d={d(r)} fill="none" stroke={L.stroke} strokeWidth={look === "cream" ? 4 : 6} strokeLinejoin="round"
          {...(L.dash ? { strokeDasharray: L.dash, opacity: draw } : { pathLength: 1, strokeDasharray: `${draw} 1` })}
          filter={L.glow ? `url(#g-${id})` : undefined} />
      ))}
    </svg>
  );
};

// ---------- small UI ----------
export const Chip: React.FC<{ x: number; y: number; bg: string; fg: string; size?: number; anchor?: "right" | "left" | "center"; s?: number; children: React.ReactNode }> = ({ x, y, bg, fg, size = 30, anchor = "right", s = 1, children }) => {
  const pos = anchor === "right" ? { right: 1080 - x } : anchor === "left" ? { left: x } : { left: x, transform: `translateX(-50%) scale(${s})` };
  return (
    <div style={{ position: "absolute", top: y, ...pos, transform: anchor === "center" ? `translateX(-50%) scale(${s})` : `scale(${s})`, transformOrigin: anchor === "right" ? "100% 50%" : anchor === "left" ? "0 50%" : "50% 50%", opacity: Math.min(1, s * 1.5),
      direction: "rtl", background: bg, color: fg, fontFamily: F.text, fontWeight: 800, fontSize: size, padding: "8px 22px 11px", borderRadius: 16, whiteSpace: "nowrap", boxShadow: "0 8px 22px rgba(0,0,0,.25)" }}>{children}</div>
  );
};

export const Pin: React.FC<{ x: number; y: number; label: string; color?: string; s?: number; side?: "left" | "right" }> = ({ x, y, label, color = C.gold, s = 1, side = "left" }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: clamp01(s * 2) }}>
    <div style={{ position: "absolute", left: -11, top: -11, width: 26, height: 26, borderRadius: 13, background: color, border: "4px solid #19334D", boxSizing: "border-box", boxShadow: `0 0 0 ${6 + 10 * (1 - clamp01(s))}px rgba(197,166,117,${0.35 * clamp01(s)})`, transform: `scale(${s})` }} />
    <div style={{ position: "absolute", top: -26, ...(side === "left" ? { right: 22 } : { left: 22 }), direction: "rtl", whiteSpace: "nowrap", fontFamily: F.text, fontWeight: 900, fontSize: 38, color: C.cream, textShadow: "0 2px 12px rgba(0,0,0,.8)", transform: `scale(${s})`, transformOrigin: side === "left" ? "100% 50%" : "0 50%" }}>{label}</div>
  </div>
);

export const Photo: React.FC<{ src: string; x: number; y: number; dia: number; pos?: string; s?: number; ring?: string }> = ({ src, x, y, dia, pos = "50% 50%", s = 1, ring = C.gold }) => (
  <div style={{ position: "absolute", left: x, top: y, width: dia, height: dia, borderRadius: dia / 2, overflow: "hidden", transform: `scale(${s})`, opacity: clamp01(s * 2), boxShadow: `0 0 0 7px ${ring}, 0 14px 40px rgba(0,0,0,.4)` }}>
    <Img src={staticFile(`v76/img/${src}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
  </div>
);

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US").replace(/,/g, "٬");

// ---------- title block of each university ----------
export const TitleBlock: React.FC<{ t: number; a: number; b: number; kicker: string; title: [string, string]; photo: string; pos?: string; num?: { at: number; to: number; unit: string }; sub?: { at: number; text: string } }> = ({ t, a, b, kicker, title, photo, pos, num, sub }) => {
  const o = win(t, a, b, 0.45, 0.4);
  if (o <= 0) return null;
  const sl = (dl: number) => ({ opacity: prog(t, a + dl, 0.4) * o, transform: `translateX(${(1 - progOut(t, a + dl, 0.5)) * 60}px)` });
  const n = num ? Math.round(num.to * progOut(t, num.at, 0.9)) : 0;
  return (
    <>
      <div style={{ position: "absolute", right: 60, top: 372, direction: "rtl", textAlign: "right" }}>
        <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 30, color: C.gold, ...sl(0) }}>{kicker}</div>
        <div style={{ fontFamily: F.display, fontWeight: 700, fontSize: 68, color: C.cream, lineHeight: 1.25, marginTop: 6, ...sl(0.08) }}>{title[0]}<br />{title[1]}</div>
        {num && t >= num.at && (
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 4, opacity: o, transform: `scale(${0.85 + 0.15 * pop(t, num.at, 0.45)})`, transformOrigin: "100% 50%" }}>
            <span style={{ fontFamily: F.text, fontWeight: 900, fontSize: 108, color: C.gold, lineHeight: 1 }}>{fmt(n)}</span>
            <span style={{ fontFamily: F.text, fontWeight: 800, fontSize: 44, color: C.gold }}>هکتار</span>
          </div>
        )}
        {sub && t >= sub.at && (
          <div style={{ fontFamily: F.text, fontWeight: 800, fontSize: 32, color: C.cream, marginTop: 8, opacity: o * prog(t, sub.at, 0.35), transform: `translateY(${(1 - progOut(t, sub.at, 0.45)) * 20}px)` }}>{sub.text}</div>
        )}
      </div>
      <Photo src={photo} pos={pos} x={70} y={392} dia={250} s={pop(t, a + 0.35, 0.55) * o} />
    </>
  );
};

// ---------- captions ----------
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const c = CUES.find((q) => t >= q.a - 0.12 && t < q.b + 0.25);
  if (!c || c.big) return null;
  const p = pop(t, c.a - 0.12, 0.4), out = 1 - prog(t, c.b + 0.05, 0.2);
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 1300, direction: "rtl", textAlign: "center", background: C.cream, borderRadius: 34, padding: "30px 40px 36px", boxShadow: "0 20px 60px rgba(0,0,0,.4)",
      fontFamily: F.text, fontWeight: 800, fontSize: c.text.length > 52 ? 44 : 50, lineHeight: 1.55, color: C.navy, opacity: Math.min(1, p * 1.4) * out, transform: `translateY(${(1 - p) * 26}px) scale(${0.96 + 0.04 * p})` }}>
      <Rich text={c.text} accent={C.red} />
    </div>
  );
};

// ---------- people grid (1 icon = 1000 students) ----------
export const People: React.FC<{ n: number; t: number; at: number; color: string; hiFrom?: number; hiAt?: number; cols?: number; size?: number }> = ({ n, t, at, color, hiFrom = 1e9, hiAt = 1e9, cols = 10, size = 30 }) => {
  const gap = 8;
  return (
    <div style={{ position: "relative", width: cols * (size + gap) - gap, height: Math.ceil(n / cols) * (size * 1.15 + gap) }}>
      {Array.from({ length: n }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const s = pop(t, at + i * 0.018, 0.35);
        const hi = i >= hiFrom && t >= hiAt;
        const col = hi ? C.gold : color;
        return (
          <svg key={i} width={size} height={size * 1.15} viewBox="0 0 30 34" style={{ position: "absolute", right: c * (size + gap), top: r * (size * 1.15 + gap), transform: `scale(${s * (hi ? 1 + 0.12 * Math.sin((t - hiAt) * 6) * (1 - prog(t, hiAt + 1, 0.6)) : 1)})`, opacity: clamp01(s * 2) }}>
            <circle cx={15} cy={8} r={7} fill={col} />
            <path d="M3 33 C3 22 8 17 15 17 C22 17 27 22 27 33 Z" fill={col} />
          </svg>
        );
      })}
    </div>
  );
};
