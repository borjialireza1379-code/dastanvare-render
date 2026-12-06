// v17 Shorts (1080×1920): the long video's map/board engine re-framed for vertical, with its own text.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useFonts } from "../warmap/fonts";
import { W, H, ART, useGeo } from "../warmap/geo";
import { LOOKS } from "../warmap/style";
import { drawFlagChip, FACTION_FLAG } from "../warmap/flags";
import { fmtN, rr, spaced } from "../warmap/draw";
import { fmtDate, smooth, window01 } from "../warmap/time";
import { CAM_MUL, drawFrame } from "./Video";

export type ShortSpec = { id: string; s0: number; s1: number; dur: number; title: string; sub: string; zoom: number; cards: [number, number, string, string?][] };
export const SHORTS17: ShortSpec[] = [
  {
    id: "V17-Short-Russia", s0: 386, s1: 520, dur: 58, zoom: 0.62, title: "NAPOLEON'S MARCH\nON RUSSIA", sub: "1812 · in 60 seconds",
    cards: [[1.2, 7.5, "24 June 1812", "422,000 men cross the Niemen (Minard)."], [16.4, 22, "Borodino · 7 September", "About 70,000 casualties in one day."], [23.4, 28.4, "Moscow · 14 September", "The city burns. No peace offer comes."], [28.8, 34, "19 October", "The retreat begins."], [34.6, 42, "Winter", "Down to −30 °Réaumur on Minard's chart."], [45, 51, "The Berezina · 26–29 November", "Tens of thousands lost at the crossing."], [52, 57.8, "14 December 1812", "About 10,000 come back (Minard)."]],
  },
  {
    id: "V17-Short-Austerlitz", s0: 106, s1: 158, dur: 52, zoom: 0.8, title: "AUSTERLITZ", sub: "Napoleon's perfect battle · 2 December 1805",
    cards: [],
  },
  {
    id: "V17-Short-Waterloo", s0: 683, s1: 756, dur: 59, zoom: 0.8, title: "WATERLOO", sub: "Hour by hour · 18 June 1815",
    cards: [[1.2, 8.5, "Rain delays the attack", "Blücher's Prussians are marching."], [11.3, 17, "11:30 · Hougoumont", "The battle opens on Wellington's right."], [22.6, 28.4, "13:30 · d'Erlon attacks", "British cavalry throws it back."], [32.3, 37, "16:00 · Ney's cavalry", "Charge after charge against the squares."], [37.4, 42.5, "16:30 · Prussians arrive", "Blücher hits Plancenoit."], [46.9, 51.4, "19:30 · The Guard attacks", "and is thrown back."], [51.8, 58.5, "20:00 · The army breaks", "Napoleon's last battle is over."]],
  },
];

const L = LOOKS.table;
void L;
// vertical text card: big title + wrapped line, above the Shorts UI zone
const vCard = (c: CanvasRenderingContext2D, title: string, sub: string | undefined, a: number) => {
  if (a <= 0) return;
  c.save(); c.globalAlpha = smooth(a); c.textAlign = "center";
  const y = 1560 + (1 - smooth(a)) * 20;
  c.font = `600 46px "Cinzel"`; c.fillStyle = "#F4DFA6"; c.shadowColor = "rgba(0,0,0,0.95)"; c.shadowBlur = 16;
  spaced(c, title.toUpperCase(), VW / 2 + 2, y, 2);
  c.fillStyle = "#D9A845"; c.fillRect(VW / 2 - 160, y + 22, 320, 2);
  if (sub) { c.font = `500 38px "Cormorant Garamond"`; c.fillStyle = "#F1E2BE"; const words = sub.split(" "); let line = "", yy = y + 76;
    for (const w of words) { const test = line ? line + " " + w : w; if (c.measureText(test).width > 960 && line) { c.fillText(line, VW / 2, yy); line = w; yy += 46; } else line = test; }
    if (line) c.fillText(line, VW / 2, yy); }
  c.restore();
};
const VW = 1080, VH = 1920, MAP_Y = 430;
let off: HTMLCanvasElement | null = null;

export const V17Short: React.FC<{ spec: ShortSpec }> = ({ spec }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const g = useGeo("v17");
  const fontsOk = useFonts();
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !g || !fontsOk) return;
    const c = cv.getContext("2d")!;
    const t = frame / 30, ts = spec.s0 + (t / spec.dur) * (spec.s1 - spec.s0);
    off ??= Object.assign(document.createElement("canvas"), { width: W, height: H });
    const o = off.getContext("2d")!;
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over";
    CAM_MUL.k = spec.zoom;
    const info = drawFrame(o, g, ts, frame, false);
    CAM_MUL.k = 1;
    // background
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (ART.wood) c.drawImage(ART.wood, -420, 0, VW * 1.8, VH); else { c.fillStyle = "#2A1A0E"; c.fillRect(0, 0, VW, VH); }
    c.fillStyle = "rgba(10,5,2,0.45)"; c.fillRect(0, 0, VW, VH);
    // map window (centre square of the 16:9 frame)
    c.save(); c.shadowColor = "rgba(0,0,0,0.7)"; c.shadowBlur = 40; c.shadowOffsetY = 14;
    c.fillStyle = "#000"; rr(c, 30, MAP_Y, VW - 60, VW - 60, 12); c.fill(); c.restore();
    c.save(); rr(c, 30, MAP_Y, VW - 60, VW - 60, 12); c.clip();
    c.drawImage(off, (W - (VW - 60)) / 2, 0, VW - 60, H, 30, MAP_Y - (H - (VW - 60)) / 2 + 0, VW - 60, H);
    c.restore();
    c.strokeStyle = "#B8913F"; c.lineWidth = 3; rr(c, 30, MAP_Y, VW - 60, VW - 60, 12); c.stroke();
    // title
    c.textAlign = "center"; c.fillStyle = "#F4DFA6"; c.shadowColor = "rgba(0,0,0,0.9)"; c.shadowBlur = 18;
    const lines = spec.title.split("\n");
    c.font = `700 ${lines.length > 1 ? 74 : 96}px "Cinzel"`;
    lines.forEach((ln, i) => spaced(c, ln, VW / 2 + 3, 150 + i * 86, 6));
    c.shadowBlur = 0; c.font = `italic 500 36px "Cormorant Garamond Italic"`; c.fillStyle = "#E9D8B0";
    c.fillText(spec.sub, VW / 2, lines.length > 1 ? 300 : 222);
    if (!info) return;
    // date chip inside the map window
    c.fillStyle = "rgba(20,12,6,0.85)"; rr(c, 54, MAP_Y + 24, 430, 74, 8); c.fill(); c.strokeStyle = "#B8913F"; c.lineWidth = 1.5; c.stroke();
    c.textAlign = "left"; c.fillStyle = "#F4DFA6"; c.font = `600 36px "Cinzel"`;
    const clock = info.battle && info.boardA > 0.5 ? ` · ${String(Math.floor(info.hour)).padStart(2, "0")}:${String(Math.floor(((info.hour % 1) * 60) / 5) * 5).padStart(2, "0")}` : "";
    c.fillText((fmtDate(info.d) + clock).toUpperCase(), 76, MAP_Y + 74);
    // counters (under the title)
    if (info.cset) {
      const rows = info.cset.rows.slice(0, 2), a = window01(ts, info.cset.t0, info.cset.t1, 0.6);
      c.globalAlpha = smooth(a);
      rows.forEach((r, i) => {
        const x = rows.length === 1 ? VW / 2 - 230 : 60 + i * 500, y = 340;
        const fl = r.flags?.[0] ?? FACTION_FLAG[r.f];
        if (fl) drawFlagChip(c, fl, x, y - 4, 48);
        c.textAlign = "left"; c.fillStyle = "#F4DFA6"; c.font = `700 46px "Cinzel"`; c.fillText(fmtN(r.n), x + 60, y + 30);
        c.font = `500 24px "Cormorant Garamond"`; c.fillStyle = "#E9D8B0"; c.fillText(r.label + (r.range ? " · est." : " (est.)"), x + 62, y + 62);
      });
      c.globalAlpha = 1;
    }
    // cards (own list for sped-up shorts; the long video's cards in real time)
    if (spec.cards.length) for (const [a0, a1, ti, su] of spec.cards) vCard(c, ti, su, window01(t, a0, a1, 0.4));
    else for (const cd of SRC_CARDS()) vCard(c, cd.title, cd.sub, window01(ts, cd.t0, cd.t1, 0.45));
  }, [frame, g, fontsOk, spec]);
  return (
    <AbsoluteFill style={{ background: "#140C06" }}>
      <canvas ref={ref} width={VW} height={VH} style={{ width: VW, height: VH }} />
    </AbsoluteFill>
  );
};
import { CARDS } from "./script";
const SRC_CARDS = () => CARDS;

// Thumbnail 1280×720: the 1812 map, Napoleon on horseback, Minard's numbers.
export const V17Thumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const g = useGeo("v17");
  const fontsOk = useFonts();
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !g || !fontsOk) return;
    const c = cv.getContext("2d")!;
    off ??= Object.assign(document.createElement("canvas"), { width: W, height: H });
    const o = off.getContext("2d")!;
    CAM_MUL.k = 1.25; drawFrame(o, g, 1.0, 30, false); CAM_MUL.k = 1;
    c.drawImage(off, 0, 0, 1280, 720);
    const sh = c.createLinearGradient(0, 0, 1280, 0);
    sh.addColorStop(0, "rgba(12,7,3,0.2)"); sh.addColorStop(0.45, "rgba(12,7,3,0.35)"); sh.addColorStop(1, "rgba(12,7,3,0.82)");
    c.fillStyle = sh; c.fillRect(0, 0, 1280, 720);
    const nap = ART["fig/napoleon"];
    if (nap) { c.save(); c.shadowColor = "rgba(0,0,0,0.8)"; c.shadowBlur = 30; c.drawImage(nap, -10, 90, 420, 630); c.restore(); }
    c.textAlign = "center"; c.shadowColor = "rgba(0,0,0,0.95)"; c.shadowBlur = 20;
    c.font = `700 118px "Cinzel"`; c.fillStyle = "#F4DFA6"; c.fillText("422,000", 870, 250);
    c.fillStyle = "#E8D9B5"; c.beginPath(); c.moveTo(870, 300); c.lineTo(840, 300); c.lineTo(840, 360); c.lineTo(805, 360); c.lineTo(870, 430); c.lineTo(935, 360); c.lineTo(900, 360); c.lineTo(900, 300); c.closePath(); c.fill();
    c.font = `700 150px "Cinzel"`; c.fillStyle = "#E0453E"; c.fillText("10,000", 870, 580);
    c.font = `600 34px "Cinzel"`; c.fillStyle = "#F4DFA6"; c.letterSpacing = "6px"; c.fillText("EVERY WEEK · 1803–1815", 870, 660); c.letterSpacing = "0px";
  }, [g, fontsOk]);
  return (<AbsoluteFill><canvas ref={ref} width={1280} height={720} style={{ width: 1280, height: 720 }} /></AbsoluteFill>);
};
