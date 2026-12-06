// v17 style frames: the 1812 hook frame in each of the 4 channel looks (frame i = look i).
import { useFonts } from "../warmap/fonts";
import React, { useLayoutEffect, useRef } from "react";
import { CITIES, LABELS_1812 } from "./places";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { W, H, P, useGeo } from "../warmap/geo";
import { drawArmy, drawArrow, drawCities, drawFx, drawMap, drawRegionLabels, type Cam } from "../warmap/draw";
import { drawHud } from "../warmap/ui";
import { LOOKS, type LookId } from "../warmap/style";
import { SNAP_1812 } from "./territory";

export const STYLE_ORDER: LookId[] = ["parchment", "warroom", "atlas", "table"];
const T0 = Date.UTC(1803, 4, 18);
const weekOf = (y: number, m: number, d: number) => Math.floor((Date.UTC(y, m - 1, d) - T0) / (7 * 864e5)) + 1;

export const V17Styles: React.FC<{ zoom?: boolean }> = ({ zoom }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const g = useGeo("v17");
  const fontsOk = useFonts();
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !g || !fontsOk) return;
    const c = cv.getContext("2d")!;
    const L = LOOKS[STYLE_ORDER[frame % 4]];
    const cam: Cam = zoom ? { x: 420, y: -330, k: 2.1, r: -1.2 } : { x: -150, y: -40, k: 0.74, r: -0.6 };
    drawMap(c, L, g, cam, SNAP_1812, { t: frame });
    drawRegionLabels(c, L, cam, LABELS_1812);
    drawCities(c, L, cam, CITIES, zoom ? ["Borodino"] : []);
    const [kx, ky] = P(22.0, 54.3), [mx, my] = P(37.62, 55.75), [vx, vy] = P(31.0, 55.5), [sx, sy] = P(-4.0, 40.6);
    drawArrow(c, L, cam, [[kx + 60, ky - 10], [kx + 220, ky - 60], [mx - 150, my + 30], [mx - 20, my]], L.fill.FR, 1, 9);
    drawArmy(c, L, cam, { x: kx, y: ky, n: 450000, f: "FR", name: "Grande Armée", sub: "Napoleon" });
    drawArmy(c, L, cam, { x: vx, y: vy + 40, n: 200000, f: "RU", name: "Russian armies" });
    if (!zoom) drawArmy(c, L, cam, { x: sx, y: sy, n: 230000, f: "FR", name: "French in Spain" });
    drawFx(c, L, frame);
    drawHud(c, L, {
      date: "24 June 1812", week: weekOf(1812, 6, 24), weeks: weekOf(1815, 6, 18), year: 1812 + 175 / 365,
      coalition: { title: "At war with France", members: (["GB", "RU", "ES", "PT"] as const).map((f) => ({ f, a: 1 })), a: 1 },
      counters: { title: "Invasion of Russia · army sizes", a: 1, rows: [
        { label: "Grande Armée (first wave)", n: 450000, range: "400,000–450,000", f: "FR" },
        { label: "Russian armies (first line)", n: 200000, range: "180,000–220,000", f: "RU" },
      ] },
      legend: { a: 1, items: [{ f: "FR" }, { f: "FS" }, { f: "AT", hatch: "FR", label: "Forced allies of France" }, { f: "ES", hatch: "FR", label: "Occupied by France" }] },
      source: { text: "Borders approximate (base map: Natural Earth) · Army sizes est.: Riehn 1990; Lieven 2009; Clausewitz", a: 1 },
      hook: zoom ? undefined : { text: "How did one man get here?", a: 1 },
    });
  }, [frame, g, zoom, fontsOk]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};
