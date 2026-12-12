import React from "react";
import { Img, staticFile } from "remotion";
import MG from "./mapgeo.json";
import BD from "./borders.json";
import { FA_T, FA_UI, GOLD, INK, SH, SW, cl, lerp, ramp, IO, SOFT } from "./base";

// One spherical-Mercator space (tools/v74-map.mjs): Blue Marble wide map + the sharp Sentinel-2 patch over
// Afghanistan/Tajikistan/Pakistan, borders and rivers (Natural Earth) as non-scaling strokes.
export const MAP_W = MG.W, MAP_H = MG.H;
export type LL = [number, number];
export type Pt = { x: number; y: number };
export const proj = (lon: number, lat: number): Pt => ({ x: (lon - MG.LON0) * MG.PPD, y: MG.YTOP - MG.R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) });
export const pl = (ll: LL) => proj(ll[0], ll[1]);

export const C: Record<string, LL> = {
  london: [-0.13, 51.51], bukhara: [64.42, 39.77], karshi: [65.79, 38.86], termez: [67.28, 37.22], find: [68.26, 37.06], temple: [68.31, 37.12],
  balkh: [66.9, 36.76], kholm: [67.7, 36.7], aybak: [68.02, 36.26], pulkhumri: [68.71, 35.94], charikar: [69.17, 35.01], kabul: [69.17, 34.53],
  butkhak: [69.35, 34.48], sehbaba: [69.47, 34.43], spot: [69.66, 34.42], jagdalak: [69.8, 34.42], gandamak: [70.03, 34.3], jalalabad: [70.45, 34.43],
  dakka: [71.03, 34.23], khyber: [71.14, 34.1], jamrud: [71.38, 34.0], peshawar: [71.58, 34.01], attock: [72.36, 33.89], rawalpindi: [73.05, 33.6],
  dushanbe: [68.77, 38.56], cave: [69.6, 34.33],
};
// the treasure's road (waypoints along the 1880 caravan route; straight in Mercator between them)
export const ROUTE = {
  hands: ["find", "termez", "karshi", "bukhara"],
  south: ["bukhara", "karshi", "termez", "balkh", "kholm", "aybak", "pulkhumri", "charikar", "kabul", "butkhak", "sehbaba", "spot"],
  east: ["spot", "jagdalak", "gandamak", "jalalabad", "dakka", "khyber", "jamrud", "peshawar", "attock", "rawalpindi"],
};

export type Cam = { lon: number; lat: number; s: number };
export type Key = Cam & { t: number; e?: (u: number) => number };
const SMIN = Math.max(SW / MAP_W, SH / MAP_H);
/** camera from keys: map-px position eased, zoom in log space */
export const camAt = (keys: Key[], t: number): Cam => {
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  if (t <= a.t || a === b) return a;
  const u = (b.e ?? IO)(cl((t - a.t) / (b.t - a.t)));
  const pa = proj(a.lon, a.lat), pb = proj(b.lon, b.lat);
  const s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), u));
  // keep the zoom-out/in feeling natural: the point under the screen centre moves with the zoom
  const x = lerp(pa.x, pb.x, u), y = lerp(pa.y, pb.y, u);
  const lon = x / MG.PPD + MG.LON0;
  const lat = ((2 * Math.atan(Math.exp((MG.YTOP - y) / MG.R)) - Math.PI / 2) * 180) / Math.PI;
  return { lon, lat, s };
};
/** screen projector for a camera (clamped so the map edge never shows) */
export const viewOf = (cam: Cam) => {
  const s = Math.max(SMIN, cam.s);
  const c = proj(cam.lon, cam.lat);
  const hw = SW / 2 / s, hh = SH / 2 / s;
  const cx = cl(c.x, hw, MAP_W - hw), cy = cl(c.y, hh, MAP_H - hh);
  const P = (ll: LL | Pt): Pt => {
    const p = Array.isArray(ll) ? pl(ll) : ll;
    return { x: SW / 2 + (p.x - cx) * s, y: SH / 2 + (p.y - cy) * s };
  };
  return { s, cx, cy, P };
};

const REG = MG.region;
export const MapBase: React.FC<{ cam: Cam; night?: number; hi?: { id: keyof typeof BD.countries; a: number; tone?: "gold" | "red" | "rose" }[]; rivers?: number; borders?: number; children?: React.ReactNode }> =
  ({ cam, night = 0, hi = [], rivers = 0, borders = 0.35, children }) => {
    const { s, cx, cy } = viewOf(cam);
    const regA = ramp(s, 0.75, 1.5, SOFT);
    const fl = [
      `brightness(${(0.97 - 0.62 * night).toFixed(3)})`, `saturate(${(0.98 - 0.55 * night).toFixed(3)})`, `contrast(${(1.03 + 0.06 * night).toFixed(3)})`,
    ].join(" ");
    const tone = (x?: string) => (x === "red" ? ["rgba(216,54,43,", "rgba(255,120,100,"] : x === "rose" ? ["rgba(230,110,120,", "rgba(255,170,170,"] : ["rgba(242,184,96,", "rgba(255,226,160,"]);
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0B0705" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, transformOrigin: "0 0", transform: `translate(${SW / 2 - cx * s}px, ${SH / 2 - cy * s}px) scale(${s})`, filter: fl }}>
          <Img src={staticFile("v74/map.jpg")} style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, maxWidth: "none" }} />
          {regA > 0.01 && (
            <Img src={staticFile("v74/region.jpg")} style={{
              // graded down to the Blue Marble tone and feathered wide so the patch edge does not show (QC 2026-12-12)
              position: "absolute", left: REG.x, top: REG.y, width: REG.w, height: REG.h, maxWidth: "none", opacity: regA, filter: "brightness(.84) saturate(.86) contrast(1.0)",
              WebkitMaskImage: "linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent), linear-gradient(180deg,transparent,#000 14%,#000 86%,transparent)",
              WebkitMaskComposite: "source-in", maskComposite: "intersect",
            }} />
          )}
          <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            {borders > 0 && <path d={BD.all} fill="none" stroke={`rgba(255,240,210,${0.5 * borders})`} strokeWidth={1.3} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />}
            {hi.filter((h) => h.a > 0.01).map((h) => {
              const [f, l] = tone(h.tone);
              return (
                <g key={h.id} opacity={h.a}>
                  <path d={BD.countries[h.id]} fill={`${f}.22)`} stroke={`${l}.95)`} strokeWidth={2.6} vectorEffect="non-scaling-stroke" strokeLinejoin="round" fillRule="evenodd" />
                </g>
              );
            })}
            {rivers > 0.01 && (
              <g opacity={rivers}>
                <path d={BD.rivers.amu} fill="none" stroke="rgba(90,200,255,.45)" strokeWidth={14} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "blur(4px)" }} />
                <path d={BD.rivers.amu} fill="none" stroke="rgba(170,235,255,.95)" strokeWidth={3.2} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </svg>
        </div>
        {night > 0.01 && <div style={{ position: "absolute", inset: 0, background: `rgba(8,16,40,${0.42 * night})`, mixBlendMode: "multiply" }} />}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 50%, rgba(11,7,5,.55) 100%)" }} />
        {children}
      </div>
    );
  };

/** gold route through named waypoints, drawn up to progress u (screen space, constant width) */
export const Route: React.FC<{ P: (ll: LL) => Pt; pts: string[]; u: number; a?: number; red?: number; dash?: boolean; head?: boolean }> = ({ P, pts, u, a = 1, red = 0, dash = true, head = true }) => {
  if (u <= 0.001 || a <= 0.01) return null;
  const xy = pts.map((k) => P(C[k]));
  const seg = xy.slice(1).map((p, i) => Math.hypot(p.x - xy[i].x, p.y - xy[i].y));
  const L = seg.reduce((q, v) => q + v, 0);
  let left = L * cl(u), d = `M${xy[0].x.toFixed(1)},${xy[0].y.toFixed(1)}`, hx = xy[0].x, hy = xy[0].y;
  for (let i = 0; i < seg.length && left > 0; i++) {
    const f = Math.min(1, left / seg[i]);
    hx = lerp(xy[i].x, xy[i + 1].x, f); hy = lerp(xy[i].y, xy[i + 1].y, f);
    d += `L${hx.toFixed(1)},${hy.toFixed(1)}`;
    left -= seg[i];
  }
  const col = red > 0 ? `rgb(${Math.round(lerp(255, 230, red))},${Math.round(lerp(214, 70, red))},${Math.round(lerp(140, 60, red))})` : "rgb(255,214,140)";
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, opacity: a, pointerEvents: "none" }}>
      <path d={d} fill="none" stroke="rgba(10,6,3,.55)" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={col} strokeOpacity={0.4} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "blur(6px)" }} />
      <path d={d} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? "18 11" : undefined} />
      {head && u < 0.999 && <circle cx={hx} cy={hy} r={10} fill="#FFF4D6" style={{ filter: `drop-shadow(0 0 10px ${col})` }} />}
    </svg>
  );
};

/** map pin: gold (or red) dot with one slow pulse at its arrival */
/** a dashed "somewhere here" ring (the find site has no exact spot) */
export const Ring: React.FC<{ p: Pt; t: number; at: number; r?: number }> = ({ p, t, at, r = 150 }) => {
  const k = ramp(t, at, at + 1, SOFT);
  if (k <= 0.01) return null;
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      <circle cx={p.x} cy={p.y} r={r * (0.45 + 0.55 * k)} fill="rgba(255,214,140,.10)" stroke="rgba(255,226,160,.85)" strokeWidth={3} strokeDasharray="12 10" strokeDashoffset={-t * 12} opacity={k} />
    </svg>
  );
};

export const Pin: React.FC<{ p: Pt; t: number; at: number; red?: boolean; out?: number; r?: number }> = ({ p, t, at, red, out = 1e9, r = 12 }) => {
  const k = ramp(t, at, at + 0.4) * (1 - ramp(t, out - 0.3, out, IO));
  if (k <= 0.01) return null;
  const pu = cl((t - at) / 1.6);
  const ring = red ? "255,110,90" : "255,214,140";
  return (
    <svg width={SW} height={SH} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: k }}>
      {pu < 1 && <circle cx={p.x} cy={p.y} r={r + 80 * SOFT(pu)} fill="none" stroke={`rgba(${ring},${0.9 * (1 - pu)})`} strokeWidth={3.5} />}
      <circle cx={p.x} cy={p.y} r={r * 2.2} fill={`rgba(${ring},.18)`} />
      <circle cx={p.x} cy={p.y} r={r} fill={red ? "#FF8A74" : "#FFF1D0"} stroke={red ? "rgba(120,20,10,.8)" : "rgba(120,70,10,.7)"} strokeWidth={2} style={{ filter: `drop-shadow(0 0 8px rgba(${ring},.95))` }} />
    </svg>
  );
};

/** map label chip */
export const Chip: React.FC<{ x: number; y: number; text: string; t: number; at: number; an?: "u" | "d" | "l" | "r" | "c"; big?: boolean; red?: boolean; out?: number; fs?: number }> =
  ({ x, y, text, t, at, an = "u", big, red, out = 1e9, fs: fs0 }) => {
    const k = ramp(t, at, at + 0.45) * (1 - ramp(t, out - 0.3, out, IO));
    if (k <= 0.01) return null;
    const fs = fs0 ?? (big ? 52 : 38), off = an === "c" ? 0 : 26;
    const [tx, ty, ox, oy] = an === "u" ? ["-50%", "-100%", 0, -off] : an === "d" ? ["-50%", "0%", 0, off] : an === "l" ? ["-100%", "-50%", -off, 0] : an === "r" ? ["0%", "-50%", off, 0] : ["-50%", "-50%", 0, 0];
    const edge = red ? "rgba(255,120,100," : "rgba(242,184,96,";
    return (
      <div dir="rtl" style={{
        position: "absolute", left: x + ox, top: y + oy, transform: `translate(${tx}, ${ty}) translateY(${(1 - k) * 10}px)`, opacity: k, whiteSpace: "nowrap",
        padding: `${fs * 0.1}px ${fs * 0.45}px ${fs * 0.2}px`, borderRadius: fs * 0.36, background: red ? "rgba(46,12,8,.9)" : "rgba(20,12,6,.88)",
        border: `1.5px solid ${edge}${big ? 0.95 : 0.65})`, boxShadow: `0 0 ${big ? 26 : 12}px ${edge}${big ? 0.3 : 0.14}), 0 8px 20px rgba(0,0,0,.55)`,
        fontFamily: big ? FA_T : FA_UI, fontWeight: 900, fontSize: fs, lineHeight: 1.25, color: red ? "#FFB09E" : big ? GOLD : INK,
      }}>{text}</div>
    );
  };

/** big gold place name written on the map (no box) */
export const MapWord: React.FC<{ x: number; y: number; text: string; t: number; at: number; fs?: number; out?: number; color?: string }> = ({ x, y, text, t, at, fs = 120, out = 1e9, color }) => {
  const k = ramp(t, at, at + 0.7, SOFT) * (1 - ramp(t, out - 0.35, out, IO));
  if (k <= 0.01) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) translateY(${(1 - k) * 12}px)`, opacity: k, whiteSpace: "nowrap", letterSpacing: 2 }}>
      <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.25, ...(color ? { color, textShadow: "0 4px 18px rgba(0,0,0,.75)" } : { background: "linear-gradient(180deg,#FFE7B0 0%,#F2B860 52%,#A8692A 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 4px 14px rgba(0,0,0,.75))", padding: "0.34em 0.16em", margin: "-0.34em -0.16em" }) }}>{text}</div>
    </div>
  );
};
