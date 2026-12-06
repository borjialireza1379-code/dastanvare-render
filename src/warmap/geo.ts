// v17 map data: historical units (projected world px), rivers, lakes, relief. Loaded once per tab.
import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { geoAzimuthalEqualArea } from "d3-geo";

export const W = 1920, H = 1080;
// Same projection as videos/17/data/scripts/proj.mjs
export const PROJ = geoAzimuthalEqualArea().rotate([-15, -50]).scale(3000).translate([0, 0]);
export const P = (lon: number, lat: number): [number, number] => PROJ([lon, lat]) as [number, number];

export type Geo = {
  units: Record<string, Path2D>;
  unitBox: Record<string, [number, number, number, number]>;
  land: Path2D;
  rivers: { n: string; r: number; path: Path2D }[];
  lakes: Path2D;
  relief: HTMLImageElement;
  reliefMeta: { x0: number; y0: number; s: number; w: number; h: number };
  extras: Record<string, HTMLImageElement>;
};
// art registry shared with the renderers (set once the map pack has loaded)
export const ART: Record<string, HTMLImageElement> = {};
const setArt = (a: Record<string, HTMLImageElement>) => Object.assign(ART, a);

// One map pack per video: public/<dir>/geo.json + relief.json + relief.jpg, built by videos/NN/data/scripts
// (build-geo.mjs, relief.mjs). The projection above must match the one used to build the pack.
const cache: Record<string, Geo> = {};
const pending: Record<string, Promise<Geo>> = {};

const ringPath = (path: Path2D, r: number[]) => {
  path.moveTo(r[0], r[1]);
  for (let i = 2; i < r.length; i += 2) path.lineTo(r[i], r[i + 1]);
  path.closePath();
};

const load = async (dir: string): Promise<Geo> => {
  const [raw, meta] = await Promise.all([
    fetch(staticFile(`${dir}/geo.json`)).then((r) => r.json()),
    fetch(staticFile(`${dir}/relief.json`)).then((r) => r.json()),
  ]);
  const relief = new Image();
  relief.src = staticFile(`${dir}/relief.jpg`);
  await relief.decode();
  const units: Geo["units"] = {}, unitBox: Geo["unitBox"] = {};
  const land = new Path2D();
  for (const [id, rings] of Object.entries(raw.units as Record<string, number[][]>)) {
    if (id === "?") continue;
    const p = new Path2D();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const r of rings) {
      ringPath(p, r);
      ringPath(land, r);
      for (let i = 0; i < r.length; i += 2) {
        x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]);
      }
    }
    units[id] = p;
    unitBox[id] = [x0, y0, x1, y1];
  }
  const rivers = (raw.rivers as { n: string; r: number; p: number[] }[]).map((rv) => {
    const path = new Path2D();
    path.moveTo(rv.p[0], rv.p[1]);
    for (let i = 2; i < rv.p.length; i += 2) path.lineTo(rv.p[i], rv.p[i + 1]);
    return { n: rv.n, r: rv.r, path };
  });
  const lakes = new Path2D();
  for (const r of raw.lakes as number[][]) ringPath(lakes, r);
  // optional art: textures (paper.jpg, wood.jpg) and painted figurines (fig/<id>.png)
  const extras: Record<string, HTMLImageElement> = {};
  await Promise.allSettled(
    ["paper.jpg", "wood.jpg", ...["fr", "gb", "ru", "at", "pr", "es", "napoleon"].map((f) => `fig/${f}.png`)].map(async (f) => {
      const im = new Image(); im.src = staticFile(`${dir}/${f}`); await im.decode(); extras[f.replace(/\.(png|jpg)$/, "")] = im;
    }),
  );
  setArt(extras);
  return { units, unitBox, land, rivers, lakes, relief, reliefMeta: meta, extras };
};

export const useGeo = (dir: string): Geo | null => {
  const [g, setG] = useState<Geo | null>(cache[dir] ?? null);
  const [handle] = useState(() => (cache[dir] ? null : delayRender(`warmap geo ${dir}`)));
  useEffect(() => {
    if (cache[dir]) return;
    pending[dir] ??= load(dir);
    pending[dir].then((v) => { cache[dir] = v; setG(v); if (handle !== null) continueRender(handle); })
      .catch((e) => { console.error(e); if (handle !== null) continueRender(handle); });
  }, [handle, dir]);
  return g;
};
