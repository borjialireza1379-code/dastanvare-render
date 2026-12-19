// A city in metres (x east, y south) drawn as SVG, with university footprints dropped on it at true scale.
import React from "react";
import { staticFile } from "remotion";
import campusData from "./campus.json";

type Ring = [number, number][];
type Campus = { name: string; areaHa: number; outer: Ring[]; inner: Ring[] };
export const CAMPUS = campusData as unknown as Record<string, Campus>;

export type City = {
  layers: Record<"major" | "mid" | "minor" | "green" | "water" | "river", string>;
  sat: { src: string; x: number; y: number; w: number; h: number };
};
export type View = { cx: number; cy: number; s: number; ox?: number; oy?: number }; // metres at screen (ox, oy), px per metre

/** Footprint path of a campus at (x, y) city metres; k scales lengths (area × k²). */
export const campusPath = (key: string, x: number, y: number, k = 1) => {
  const c = CAMPUS[key];
  const ring = (r: Ring) => "M" + r.map(([a, b]) => `${(x + a * k).toFixed(1)} ${(y - b * k).toFixed(1)}`).join("L") + "Z";
  return [...c.outer, ...c.inner].map(ring).join("");
};
/** Centre (east, north metres) of a campus's largest ring: drop it with at = [-e*k, n*k] to centre that ring on (0, 0). */
export const mainCenter = (key: string): [number, number] => {
  const area = (r: Ring) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const big = [...CAMPUS[key].outer].sort((a, b) => area(b) - area(a))[0];
  const xs = big.map((p) => p[0]), ys = big.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};
/** Screen bbox of a placed campus. */
export const campusBox = (v: View, key: string, x: number, y: number, k = 1) => {
  const pts = CAMPUS[key].outer.flat().map(([a, b]) => toScreen(v, x + a * k, y - b * k));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) };
};
/** Scale factor so a campus outline covers `ha` hectares. */
export const kFor = (key: string, ha: number) => Math.sqrt(ha / CAMPUS[key].areaHa);
export const toScreen = (v: View, x: number, y: number): [number, number] => [(v.ox ?? 540) + (x - v.cx) * v.s, (v.oy ?? 960) + (y - v.cy) * v.s];

export type MapLook = {
  sat?: { filter?: string; opacity?: number };
  bg?: string;
  green?: string; water?: string;
  minor?: [string, number]; mid?: [string, number]; major?: [string, number]; casing?: [string, number];
};

export type Footprint = { d: string; fill: string; stroke: string; width: number; dash?: string; glow?: string; pattern?: string };

export const CityMap: React.FC<{ city: City; view: View; look: MapLook; prints?: Footprint[]; children?: React.ReactNode }> = ({ city, view, look, prints = [], children }) => {
  const { ox = 540, oy = 960, s, cx, cy } = view;
  const L = city.layers;
  const line = (d: string, c?: [string, number]) => c && <path d={d} fill="none" stroke={c[0]} strokeWidth={c[1]} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        {/* hatch patterns live in the map's metre space: size them by 1/s so they stay 16 px on screen */}
        {[["hatch-red", "rgba(179,58,58,.10)", "rgba(179,58,58,.45)"], ["hatch-gold", "rgba(197,166,117,.14)", "rgba(197,166,117,.55)"], ["hatch-navy", "rgba(25,51,77,.08)", "rgba(25,51,77,.35)"]].map(([id, bg, fg]) => (
          <pattern key={id} id={id} width={16 / s} height={16 / s} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={16 / s} height={16 / s} fill={bg} />
            <line x1="0" y1="0" x2="0" y2={16 / s} stroke={fg} strokeWidth={5 / s} />
          </pattern>
        ))}
        <filter id="glow-gold" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {look.bg && <rect width={1080} height={1920} fill={look.bg} />}
      <g transform={`translate(${ox} ${oy}) scale(${s}) translate(${-cx} ${-cy})`}>
        {look.sat && <image href={staticFile(city.sat.src)} x={city.sat.x} y={city.sat.y} width={city.sat.w} height={city.sat.h} preserveAspectRatio="none" opacity={look.sat.opacity ?? 1} style={{ filter: look.sat.filter }} />}
        {look.green && <path d={L.green} fill={look.green} />}
        {look.water && <path d={L.water} fill={look.water} />}
        {look.water && line(L.river, [look.water, 3])}
        {line(L.minor, look.minor)}
        {line(L.mid, look.mid)}
        {line(L.major, look.casing)}
        {line(L.major, look.major)}
        {prints.map((p, i) => (
          <g key={i}>
            <path d={p.d} fill={p.pattern ? `url(#${p.pattern})` : p.fill} fillRule="evenodd" />
            {p.pattern && p.fill !== "none" && <path d={p.d} fill={p.fill} fillRule="evenodd" />}
            <path d={p.d} fill="none" stroke={p.stroke} strokeWidth={p.width} strokeDasharray={p.dash} vectorEffect="non-scaling-stroke" strokeLinejoin="round" filter={p.glow ? `url(#${p.glow})` : undefined} />
          </g>
        ))}
      </g>
      {children}
    </svg>
  );
};
