// v17 special scenes: Minard ribbon + temperature line, guerrilla war, Wagram figure line-up, snow,
// fire/smoke on the map, Leipzig ring, Saint Helena globe, end screen.
import { geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import land110 from "world-atlas/land-110m.json";
import { W, H, P, ART, type Geo } from "../warmap/geo";
import { toScreen, spaced, rr, type Cam } from "../warmap/draw";
import type { Look } from "../warmap/style";
import { clamp, day, easeOut, lerp, smooth, window01 } from "../warmap/time";
import { drawFlagChip } from "../warmap/flags";

// ---------- Minard (HistData::Minard.troops; dates are approximate waypoints for animation)
type MP = [number, number, number, string]; // lon, lat, survivors, date
const G1: MP[] = [
  [24, 54.9, 340000, "1812-06-24"], [24.5, 55, 340000, "1812-06-25"], [25.5, 54.5, 340000, "1812-06-28"], [26, 54.7, 320000, "1812-07-04"],
  [27, 54.8, 300000, "1812-07-12"], [28, 54.9, 280000, "1812-07-18"], [28.5, 55, 240000, "1812-07-22"], [29, 55.1, 210000, "1812-07-25"],
  [30, 55.2, 180000, "1812-07-28"], [30.3, 55.3, 175000, "1812-08-05"], [32, 54.8, 145000, "1812-08-17"], [33.2, 54.9, 140000, "1812-08-24"],
  [34.4, 55.5, 127100, "1812-09-01"], [35.5, 55.4, 100000, "1812-09-07"], [36, 55.5, 100000, "1812-09-10"], [37.6, 55.8, 100000, "1812-09-14"],
  [37.7, 55.7, 100000, "1812-10-19"], [37.5, 55.7, 98000, "1812-10-20"], [37, 55, 97000, "1812-10-24"], [36.8, 55, 96000, "1812-10-26"],
  [35.4, 55.3, 87000, "1812-10-29"], [34.3, 55.2, 55000, "1812-11-03"], [33.3, 54.8, 37000, "1812-11-06"], [32, 54.6, 24000, "1812-11-09"],
  [30.4, 54.4, 20000, "1812-11-19"], [29.2, 54.3, 20000, "1812-11-23"], [28.5, 54.2, 20000, "1812-11-25"], [28.3, 54.3, 20000, "1812-11-27"],
  [27.5, 54.5, 20000, "1812-12-01"], [26.8, 54.3, 12000, "1812-12-03"], [26.4, 54.4, 14000, "1812-12-05"], [25, 54.4, 8000, "1812-12-09"],
  [24.4, 54.4, 4000, "1812-12-12"], [24.2, 54.4, 4000, "1812-12-13"], [24.1, 54.4, 4000, "1812-12-14"],
];
const G2: MP[] = [[24, 55.1, 60000, "1812-06-24"], [24.5, 55.2, 60000, "1812-06-26"], [25.5, 54.7, 60000, "1812-06-30"], [26.6, 55.7, 40000, "1812-07-15"], [27.4, 55.6, 33000, "1812-07-25"], [28.7, 55.5, 33000, "1812-08-10"], [28.7, 55.5, 33000, "1812-11-10"], [29.2, 54.2, 30000, "1812-11-23"], [28.5, 54.1, 30000, "1812-11-25"], [28.3, 54.2, 28000, "1812-11-27"]];
const G3: MP[] = [[24, 55.2, 22000, "1812-06-24"], [24.5, 55.3, 22000, "1812-06-26"], [24.6, 55.8, 6000, "1812-07-20"], [24.6, 55.8, 6000, "1812-12-10"], [24.2, 54.4, 6000, "1812-12-13"], [24.1, 54.4, 6000, "1812-12-14"]];
const TEMP: [number, number, string][] = [[37.6, 0, "Oct 18"], [36, 0, "Oct 24"], [33.2, -9, "Nov 9"], [32, -21, "Nov 14"], [29.2, -11, "Nov 24"], [28.5, -20, "Nov 28"], [27.2, -24, "Dec 1"], [26.7, -30, "Dec 6"], [25.3, -26, "Dec 7"]];
const prep = (g: MP[]) => g.map(([lo, la, n, d]) => ({ x: P(lo, la)[0], y: P(lo, la)[1], n, d: day(d), ret: false }));
const R1 = prep(G1), R2 = prep(G2), R3 = prep(G3);
R1.forEach((p, i) => (p.ret = i >= 16)); R2.forEach((p, i) => (p.ret = i >= 6)); R3.forEach((p, i) => (p.ret = i >= 3));

const strengthAt = (r: typeof R1, d: number) => {
  if (d < r[0].d) return 0;
  for (let i = 1; i < r.length; i++) if (d <= r[i].d) return lerp(r[i - 1].n, r[i].n, (d - r[i - 1].d) / Math.max(1e-6, r[i].d - r[i - 1].d));
  return r[r.length - 1].n;
};
// group 2 joins group 1 at the Berezina; group 3 rejoins at Kovno
export const minardTotal = (d: number) => strengthAt(R1, d) + (d < day("1812-11-27") ? strengthAt(R2, d) : 0) + strengthAt(R3, d);

const ribbon = (c: CanvasRenderingContext2D, L: Look, cam: Cam, r: typeof R1, d: number, a: number) => {
  if (d < r[0].d) return;
  c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = a;
  for (let i = 1; i < r.length; i++) {
    const p0 = r[i - 1], p1 = r[i];
    if (d <= p0.d) break;
    const u = clamp((d - p0.d) / Math.max(1e-6, p1.d - p0.d));
    const [x0, y0] = toScreen(cam, p0.x, p0.y), [x1, y1] = toScreen(cam, lerp(p0.x, p1.x, u), lerp(p0.y, p1.y, u));
    const wpx = Math.max(2, (p0.n / 422000) * 90 * Math.min(1.6, Math.sqrt(cam.k)));
    c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = wpx + 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = p1.ret ? "#1B1714" : L.fill.FR; c.lineWidth = wpx; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  }
  c.restore();
};

export const drawMinard = (c: CanvasRenderingContext2D, L: Look, cam: Cam, d: number, t: number, win: [number, number]) => {
  const a = window01(t, win[0], win[1] + 6, 1.2);
  if (a <= 0) return;
  ribbon(c, L, cam, R3, d, a); ribbon(c, L, cam, R2, d, a); ribbon(c, L, cam, R1, d, a);
  // head marker: live number
  const n = minardTotal(d);
  let head = R1[0];
  for (const p of R1) if (p.d <= d) head = p;
  const [hx, hy] = toScreen(cam, head.x, head.y);
  c.save(); c.globalAlpha = a * window01(t, win[0], win[1], 0.6);
  c.font = `700 30px "${L.num}"`; c.textAlign = "center"; c.lineWidth = 6; c.strokeStyle = "rgba(20,12,6,0.85)"; c.fillStyle = "#F4DFA6";
  const txt = Math.round(n / 1000) * 1000;
  c.strokeText(txt.toLocaleString("en-US"), hx, hy - 34); c.fillText(txt.toLocaleString("en-US"), hx, hy - 34);
  c.restore();
};

// Minard-style temperature line under the retreat, aligned to the map's longitudes.
export const drawTemps = (c: CanvasRenderingContext2D, L: Look, cam: Cam, d: number, t: number, win: [number, number]) => {
  const a = window01(t, win[0], win[1], 1.0);
  if (a <= 0) return;
  const y0 = 905, sc = 3.2; // px per degree Réaumur
  const pts = TEMP.map(([lo, tm, lbl]) => { const [x] = toScreen(cam, ...P(lo, 54.5)); return { x, y: y0 - tm * sc, tm, lbl }; });
  const shown = pts.filter((_, i) => d >= day(["1812-10-18", "1812-10-24", "1812-11-09", "1812-11-14", "1812-11-24", "1812-11-28", "1812-12-01", "1812-12-06", "1812-12-07"][i]));
  c.save(); c.globalAlpha = a;
  c.fillStyle = "rgba(20,12,6,0.55)"; rr(c, 380, y0 - 26, 940, 138, 6); c.fill();
  c.font = `600 17px "${L.body}"`; c.fillStyle = L.ui.dim; c.textAlign = "left"; spaced(c, "TEMPERATURE ON THE RETREAT (°RÉAUMUR, MINARD 1869)", 396, y0 - 6, 2);
  c.strokeStyle = "rgba(240,228,200,0.25)"; c.lineWidth = 1; c.beginPath(); c.moveTo(390, y0); c.lineTo(1310, y0); c.stroke();
  if (shown.length) {
    c.strokeStyle = "#CFE3F2"; c.lineWidth = 2.5; c.beginPath();
    shown.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
    for (const p of shown) {
      c.fillStyle = "#CFE3F2"; c.beginPath(); c.arc(p.x, p.y, 4, 0, 7); c.fill();
      c.font = `600 17px "${L.body}"`; c.textAlign = "center"; c.fillStyle = "#F1E2BE"; c.fillText(`${p.tm}° · ${p.lbl}`, p.x, p.y + 22);
    }
  }
  c.restore();
};

// ---------- snow
export const drawSnow = (c: CanvasRenderingContext2D, t: number, a: number) => {
  if (a <= 0) return;
  c.save(); c.fillStyle = "#FFFFFF";
  for (let i = 0; i < 260; i++) {
    const sp = 40 + (i % 7) * 18, x = (i * 97.3 + Math.sin(t * 0.7 + i) * 30 + t * 22) % W, y = (i * 53.1 + t * sp) % H;
    c.globalAlpha = a * (0.35 + (i % 5) * 0.12); c.beginPath(); c.arc((x + W) % W, y, 1.2 + (i % 4) * 0.7, 0, 7); c.fill();
  }
  c.globalAlpha = a * 0.12; c.fillRect(0, 0, W, H);
  c.restore();
};

// ---------- guerrilla flashes inside Spain
let gPts: [number, number][] | null = null;
export const drawGuerrilla = (c: CanvasRenderingContext2D, g: Geo, cam: Cam, t: number, a: number) => {
  if (a <= 0) return;
  if (!gPts) {
    gPts = [];
    const probe = document.createElement("canvas").getContext("2d")!;
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const units = ["SP_NE", "SP_CYL", "SP_C", "SP_AND", "SP_GAL", "SP_EXT", "SP_VAL", "SP_CAT"].map((u) => g.units[u]).filter(Boolean);
    const [x0, y0] = P(-9.5, 43.8), [x1, y1] = P(3.3, 36.0);
    while (gPts.length < 90) {
      const x = lerp(x0, x1, rnd()), y = lerp(y0, y1, rnd());
      if (units.some((p) => probe.isPointInPath(p, x, y))) gPts.push([x, y]);
    }
  }
  c.save();
  gPts.forEach(([x, y], i) => {
    const ph = (t * 0.9 + i * 0.37) % 2.2;
    if (ph > 0.9) return;
    const [sx, sy] = toScreen(cam, x, y), r = 4 + ph * 16;
    const gr = c.createRadialGradient(sx, sy, 0, sx, sy, r);
    gr.addColorStop(0, `rgba(255,190,90,${a * (1 - ph / 0.9)})`); gr.addColorStop(1, "rgba(255,120,40,0)");
    c.fillStyle = gr; c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
  });
  c.restore();
};

// ---------- smoke / fire puffs on the map (cannon smoke at a battle, Moscow burning)
export const drawMapPuffs = (c: CanvasRenderingContext2D, cam: Cam, lon: number, lat: number, t: number, a: number, fire = false) => {
  if (a <= 0) return;
  const [sx, sy] = toScreen(cam, ...P(lon, lat));
  c.save();
  if (fire) {
    const fl = 0.8 + Math.sin(t * 11) * 0.1 + Math.sin(t * 7.3) * 0.1;
    const gr = c.createRadialGradient(sx, sy, 0, sx, sy, 120 * fl);
    gr.addColorStop(0, `rgba(255,170,60,${0.75 * a})`); gr.addColorStop(0.4, `rgba(230,80,20,${0.35 * a})`); gr.addColorStop(1, "rgba(200,40,0,0)");
    c.globalCompositeOperation = "screen"; c.fillStyle = gr; c.fillRect(sx - 130, sy - 130, 260, 260); c.globalCompositeOperation = "source-over";
  }
  for (let i = 0; i < 10; i++) {
    const ph = (t * 0.25 + i * 0.1) % 1, x = sx + Math.sin(i * 2.1) * 30 + ph * 60, y = sy - ph * 90 + Math.cos(i) * 12, r = 24 + ph * 50;
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    const col = fire ? "60,40,30" : "235,230,220";
    gr.addColorStop(0, `rgba(${col},${0.45 * a * (1 - ph)})`); gr.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  c.restore();
};

// ---------- Leipzig: a closing ring in the four Allied colours
export const drawLeipzigRing = (c: CanvasRenderingContext2D, L: Look, cam: Cam, d: number, t: number) => {
  const d0 = day("1813-10-14"), d1 = day("1813-10-19");
  if (d < d0 - 1 || d > d1 + 1) return;
  const u = clamp((d - d0) / (d1 - d0)), a = Math.min(smooth((d - d0 + 1)), 1 - smooth(d - d1));
  const [sx, sy] = toScreen(cam, ...P(12.37, 51.34)), KM = 3000 / 6371, r = lerp(70, 14, smooth(u)) * KM * cam.k;
  const cols = [L.fill.AT, L.fill.PR, L.fill.RU, L.fill.SE];
  c.save(); c.globalAlpha = a; c.lineWidth = 9; c.lineCap = "round";
  cols.forEach((col, i) => {
    const s0 = (i / 4) * Math.PI * 2 + t * 0.15, s1 = s0 + Math.PI / 2 - 0.12;
    c.strokeStyle = col; c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 8;
    c.beginPath(); c.arc(sx, sy, r, s0, s1); c.stroke();
  });
  c.restore();
};

// ---------- Wagram: a line-up of painted figures, one per 10,000 men
export const drawWagram = (c: CanvasRenderingContext2D, L: Look, t: number, win: [number, number]) => {
  const a = window01(t, win[0], win[1], 0.8);
  if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  const band = c.createLinearGradient(0, 330, 0, 820);
  band.addColorStop(0, "rgba(14,8,4,0)"); band.addColorStop(0.15, "rgba(14,8,4,0.78)"); band.addColorStop(0.85, "rgba(14,8,4,0.78)"); band.addColorStop(1, "rgba(14,8,4,0)");
  c.fillStyle = band; c.fillRect(0, 330, W, 490);
  const rows: { k: string; n: number; label: string; range: string; y: number; flag: "FR" | "AT" }[] = [
    { k: "fig/fr", n: 17, label: "France", range: "est. 154,000–172,000", y: 560, flag: "FR" },
    { k: "fig/at", n: 14, label: "Austria", range: "est. 136,000", y: 790, flag: "AT" },
  ];
  const fh = 170, fw = fh * (360 / 540), gap = 62;
  for (const r of rows) {
    const im = ART[r.k];
    c.font = `600 32px "${L.title}"`; c.fillStyle = "#F4DFA6"; c.textAlign = "left";
    drawFlagChip(c, r.flag, 70, r.y - 118, 48);
    spaced(c, r.label.toUpperCase(), 132, r.y - 86, 3);
    c.font = `500 22px "${L.body}"`; c.fillStyle = "#E9D8B0"; c.fillText(r.range, 132, r.y - 58);
    for (let i = 0; i < r.n; i++) {
      const at = win[0] + 1.0 + i * 0.22 + (r.flag === "AT" ? 0.6 : 0), p = clamp((t - at) / 0.35);
      if (p <= 0 || !im) continue;
      const x = 330 + i * gap, yy = r.y - fh * (0.92 + 0.08 * easeOut(p));
      c.globalAlpha = a * p; c.drawImage(im, x - fw / 2, yy, fw, fh);
    }
    c.globalAlpha = a;
  }
  c.font = `italic 500 24px "Cormorant Garamond Italic"`; c.fillStyle = "#E9D8B0"; c.textAlign = "right";
  c.fillText("each figure ≈ 10,000 men", W - 70, 800);
  c.restore();
};

// ---------- Saint Helena: small globe inset
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const LAND = feature(land110 as any, (land110 as any).objects.land) as never;
export const drawGlobe = (c: CanvasRenderingContext2D, L: Look, t: number, win: [number, number]) => {
  const a = window01(t, win[0], win[1], 0.8);
  if (a <= 0) return;
  const R = 230, cx = W - 380, cy = 560, u = clamp((t - win[0]) / (win[1] - win[0]));
  const proj = geoOrthographic().rotate([lerp(-10, 2, u), lerp(-38, -12, easeOut(u))]).translate([cx, cy]).scale(R).clipAngle(90);
  const path = geoPath(proj, c);
  c.save(); c.globalAlpha = a;
  c.shadowColor = "rgba(0,0,0,0.7)"; c.shadowBlur = 40;
  c.fillStyle = L.sea; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.shadowBlur = 0;
  c.fillStyle = L.land; c.beginPath(); path(LAND); c.fill();
  c.strokeStyle = L.ink; c.globalAlpha = a * 0.6; c.lineWidth = 1; c.beginPath(); path(LAND); c.stroke(); c.globalAlpha = a;
  const g = c.createRadialGradient(cx - R * 0.4, cy - R * 0.4, 10, cx, cy, R);
  g.addColorStop(0, "rgba(255,230,180,0.25)"); g.addColorStop(1, "rgba(0,0,0,0.45)");
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  c.strokeStyle = "#B8913F"; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  const sh = proj([-5.7, -15.95]), pa = proj([2.35, 48.86]);
  if (sh && pa) {
    c.setLineDash([8, 7]); c.strokeStyle = "#F4DFA6"; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(pa[0], pa[1]); c.quadraticCurveTo(pa[0] - 120, (pa[1] + sh[1]) / 2, sh[0], sh[1]); c.stroke(); c.setLineDash([]);
    const pulse = 8 + Math.sin(t * 4) * 3;
    c.fillStyle = "#C8202E"; c.beginPath(); c.arc(sh[0], sh[1], pulse, 0, 7); c.fill();
    c.font = `600 26px "${L.title}"`; c.fillStyle = "#F4DFA6"; c.textAlign = "left"; c.fillText("Saint Helena", sh[0] + 16, sh[1] + 8);
    c.fillStyle = "#F4DFA6"; c.beginPath(); c.arc(pa[0], pa[1], 5, 0, 7); c.fill(); c.font = `600 20px "${L.body}"`; c.fillText("Paris", pa[0] + 10, pa[1] + 6);
  }
  c.restore();
};

// ---------- end screen: leave the middle free for YouTube's end-screen elements
export const drawEndScreen = (c: CanvasRenderingContext2D, L: Look, t: number, win: [number, number]) => {
  const a = smooth((t - win[0]) / 1.2);
  if (a <= 0) return;
  c.save(); c.globalAlpha = a * 0.55; c.fillStyle = "#0E0804"; c.fillRect(0, 0, W, H); c.globalAlpha = a;
  c.textAlign = "center"; c.font = `700 54px "Cinzel"`; c.fillStyle = "#F4DFA6"; spaced(c, "THE NAPOLEONIC WARS", W / 2 + 6, 150, 12);
  c.font = `italic 500 30px "Cormorant Garamond Italic"`; c.fillStyle = "#E9D8B0"; c.fillText("1803 — 1815 · every week, with army sizes", W / 2, 200);
  c.font = `500 20px "${L.body}"`; c.fillStyle = L.ui.dim; c.fillText("Sources in the description", W / 2, H - 60);
  c.restore();
};
