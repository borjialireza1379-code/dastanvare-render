// v17 · The Napoleonic Wars: Every Week with Army Sizes. One canvas, everything a function of time.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { useFonts } from "../warmap/fonts";
import { W, H, P, useGeo, type Geo } from "../warmap/geo";
import { camMatrix, drawArmy, drawArrow, drawCities, drawFx, drawMap, drawRegionLabels, toScreen, type Cam, type RegionLabel } from "../warmap/draw";
import { drawBoard, type BCam } from "../warmap/battle";
import { drawCard, drawCTA, drawHud, drawTitle } from "../warmap/ui";
import { LOOKS, type Faction } from "../warmap/style";
import { liveAt } from "../warmap/territory";
import { clamp, day, easeInOut, fmtDate, interpKeys, invLinear, lerp, num, smooth, window01, yearFrac, type Key } from "../warmap/time";
import { HIST } from "./territory";
import { CITIES } from "./places";
import { AUSTERLITZ } from "./austerlitz";
import { AUERSTEDT, JENA, WATERLOO } from "./boards";
import * as S2 from "./script2";
import { drawEndScreen, drawGlobe, drawGuerrilla, drawLeipzigRing, drawMapPuffs, drawMinard, drawSnow, drawTemps, drawWagram, minardTotal } from "./scenes";
import type { Battle } from "../warmap/battle";

const BOARDS: Record<string, Battle> = { austerlitz: AUSTERLITZ, jena: JENA, auerstedt: AUERSTEDT, waterloo: WATERLOO };
let off2: HTMLCanvasElement | null = null;
const spacedTxt = (c: CanvasRenderingContext2D, s: string, x: number, y: number) => { c.letterSpacing = "8px"; c.fillText(s, x + 4, y); c.letterSpacing = "0px"; };
const SPAIN_KEYS: [string, number][] = [["1808-05-01", 165103], ["1808-11-01", 244125], ["1809-02-01", 288551], ["1810-01-01", 324996]];
import * as S from "./script";

export const V17_FPS = S.FPS;
export const V17_FRAMES = Math.round(S.TOTAL * S.FPS);
export const V17_LOOK = [184, 210, 228, 245, 258, 268, 284, 300, 312, 322, 336, 360, 392, 412, 428, 442, 470, 494, 512, 538, 552, 575, 594, 616, 637, 655, 667, 690, 700, 713, 726, 738, 750, 765, 772, 788, 800].map((s) => Math.round(s * S.FPS));

const L = LOOKS.table;
const D1803 = day("1803-05-18"), D_END = day("1815-06-18");
const KM = 3000 / 6371; // world px per km
const mixCam = (a: Cam, b: Cam, u: number): Cam => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)), r: lerp(a.r ?? 0, b.r ?? 0, u) });
const mixB = (a: BCam, b: BCam, u: number): BCam => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)), r: lerp(a.r ?? 0, b.r ?? 0, u) });
export const CAM_MUL = { k: 1 };
const camAt = (t: number): Cam => {
  const c0 = interpKeys(S.CAM_KEYS, t, mixCam), c = { ...c0, k: c0.k * CAM_MUL.k };
  // slow living drift so the map is never frozen
  return { ...c, x: c.x + Math.sin(t * 0.21) * 6 / c.k, y: c.y + Math.cos(t * 0.17) * 4 / c.k, r: (c.r ?? 0) + Math.sin(t * 0.11) * 0.15 };
};
const dayAt = (t: number) => {
  if (t < S.REWIND[0]) return S.HOOK_DAY;
  if (t < S.REWIND[1]) return lerp(S.HOOK_DAY, D1803, easeInOut((t - S.REWIND[0]) / (S.REWIND[1] - S.REWIND[0])));
  return num(S.DATE_KEYS, t);
};
const tOfDay = (d: number) => invLinear(S.DATE_KEYS, d);
const weekOf = (d: number) => Math.max(1, Math.floor((d - D1803) / 7) + 1);
const WEEKS = weekOf(D_END);

let off: HTMLCanvasElement | null = null, blurBuf: HTMLCanvasElement | null = null;
const mk = () => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; return cv; };

// ---------------- hook armies (static, June 1812)
const HOOK_ARMIES = [
  { lon: 22.0, lat: 54.3, n: 450000, f: "FR" as Faction, name: "Grande Armée", sub: "Napoleon", at: 1.6 },
  { lon: 31.0, lat: 55.85, n: 200000, f: "RU" as Faction, name: "Russian armies", at: 2.3 },
  { lon: -4.0, lat: 40.6, n: 230000, f: "FR" as Faction, name: "French in Spain", at: 3.0 },
];

// ---------------- Trafalgar (21 Oct 1805): schematic fleets, km around 36.3N 6.3W
const TRAF = P(-6.3, 36.3);
const kmPt = (x: number, y: number): [number, number] => [TRAF[0] + x * KM, TRAF[1] + y * KM];
const CAPTURED = new Set([12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 31]); // 18 of 33 (17 taken + 1 destroyed, index 31)
const drawTrafalgar = (c: CanvasRenderingContext2D, cam: Cam, hr: number, a: number) => {
  if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  const ship = (x: number, y: number, ang: number, col: string, s: number, cap = 0) => {
    const [sx, sy] = toScreen(cam, ...kmPt(x, y));
    c.save(); c.translate(sx, sy); c.rotate(ang);
    c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 6; c.shadowOffsetY = 2;
    c.fillStyle = "#3A2614"; c.beginPath(); c.ellipse(0, 0, s, s * 0.32, 0, 0, 7); c.fill();
    c.shadowColor = "transparent";
    c.fillStyle = col; c.fillRect(-s * 0.55, -s * 0.5, s * 0.25, s); c.fillRect(-s * 0.05, -s * 0.6, s * 0.25, s * 1.2); c.fillRect(s * 0.42, -s * 0.42, s * 0.2, s * 0.84);
    if (cap > 0) { c.globalAlpha = a * cap; c.fillStyle = L.fill.GB; c.fillRect(-s * 0.05, -s * 0.6, s * 0.25, s * 1.2); c.globalAlpha = a; }
    c.restore();
  };
  const s = 13;
  // wavelets
  c.strokeStyle = "rgba(225,235,220,0.28)"; c.lineWidth = 1.4;
  for (let i = 0; i < 140; i++) { const wx = ((i * 137.5 + hr * 40) % (W + 80)) - 40, wy = (i * 61.7) % H, ww = 10 + (i % 5) * 4; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + ww / 2, wy - 3, wx + ww, wy); c.stroke(); }
  // Franco-Spanish line, roughly N–S, drifting north
  for (let i = 0; i < 33; i++) {
    const y0 = -6 + (12 * i) / 32, x0 = 2 + 0.05 * y0 * y0;
    let x = x0, y = y0 - clamp((hr - 8) / 8) * 1.2;
    const cap = CAPTURED.has(i) ? clamp((hr - (13 + (i % 7) * 0.5)) / 0.6) : 0;
    let alpha = 1;
    if (i === 31) alpha = 1 - clamp((hr - 17.5) / 0.4); // Achille blows up
    if (!CAPTURED.has(i) && hr > 15.5) { const u = clamp((hr - 15.5) / 4); x += u * 6; y -= u * 3; } // escape to Cádiz
    if (alpha <= 0) continue;
    c.globalAlpha = a * alpha;
    ship(x, y, -Math.PI / 2 - 0.1, i % 2 ? L.fill.ES : L.fill.FR, s, cap);
    c.globalAlpha = a;
  }
  // British columns (Nelson 12 to the north, Collingwood 15 to the south)
  const col = (n: number, from: [number, number], to: [number, number], start: number) => {
    for (let i = 0; i < n; i++) {
      const u = clamp((hr - 6 - i * 0.18) / (start - 6));
      const dx = to[0] - from[0], dy = to[1] - from[1], L0 = Math.hypot(dx, dy), ux = dx / L0, uy = dy / L0;
      let x = from[0] + dx * u - ux * i * 0.45, y = from[1] + dy * u - uy * i * 0.45;
      if (hr > start + i * 0.18) { const v = clamp((hr - start - i * 0.18) / 2.5); x += ux * v * 1.6 + Math.sin(i * 2.1) * v * 0.8; y += uy * v * 1.6 + Math.cos(i * 1.7) * v * 1.2; }
      ship(x, y, Math.atan2(uy, ux), L.fill.GB, s);
    }
  };
  col(12, [-13, -5.5], [1.3, -1.4], 12.6);
  col(15, [-13, 2.5], [2.6, 3.2], 12.0);
  // gunsmoke at the two breaks
  for (const [bx, by, h0] of [[1.6, 3.2, 12.0], [1.3, -1.4, 12.6]] as const) {
    const sa = clamp((hr - h0) / 0.5) * (1 - clamp((hr - 17.8) / 1.2));
    if (sa <= 0) continue;
    for (let j = 0; j < 7; j++) {
      const [sx, sy] = toScreen(cam, ...kmPt(bx + Math.sin(j * 2.3) * 1.2 + hr * 0.1, by + Math.cos(j * 1.9) * 1.4));
      const r = 40 + j * 9;
      const g = c.createRadialGradient(sx, sy, 0, sx, sy, r);
      g.addColorStop(0, `rgba(235,230,220,${0.45 * sa})`); g.addColorStop(1, "rgba(235,230,220,0)");
      c.fillStyle = g; c.fillRect(sx - r, sy - r, 2 * r, 2 * r);
    }
  }
  const [lx, ly] = toScreen(cam, ...P(-6.03, 36.18));
  c.font = `italic 600 26px "Cormorant Garamond Italic"`; c.fillStyle = L.ink; c.textAlign = "left"; c.fillText("Cape Trafalgar", lx + 12, ly + 6);
  c.restore();
};

// ---------------- frame
export type FrameInfo = { d: number; hour: number; battle?: string; boardA: number; cset?: S.CounterSet; coal: { title: string; members: { f: Faction; a: number }[] } };
export const drawFrame = (c: CanvasRenderingContext2D, g: Geo, t: number, frame: number, hud = true): FrameInfo | null => {
  const d = dayAt(t);
  const inRewind = t >= S.REWIND[0] && t < S.REWIND[1];
  const live = liveAt(HIST, d, t, t >= S.REWIND[1] ? tOfDay : null);
  const cam = camAt(t);
  const seg = S.BATTLES.find((b) => t >= b.t0 && t <= b.t1);
  const boardA = seg ? Math.min(smooth((t - seg.t0) / 1.4), 1 - smooth((t - (seg.t1 - 1.1)) / 1.1)) : 0;

  if (boardA < 1) {
    drawMap(c, L, g, cam, live, { t });
    // region names
    const labels: RegionLabel[] = S.LABELS.map((lb) => {
      const a = (lb.from ? smooth((d - day(lb.from)) / 20) : 1) * (lb.to ? smooth((day(lb.to) - d) / 20) : 1);
      const [x, y] = P(lb.lon, lb.lat);
      return { t: lb.t, x, y, s: lb.s, r: lb.r, a };
    }).filter((l) => (l.a ?? 1) > 0.01);
    drawRegionLabels(c, L, cam, labels, 1 - window01(t, S.TITLE[0], S.TITLE[1], 0.8) * 0.8);
    const show = [t > 28 && t < 62 ? "Boulogne" : "", t > 55 && t < 92 ? "Ulm" : "", t > 105 && t < 116 ? "Austerlitz" : "", t > 156 ? "Austerlitz" : ""];
    drawCities(c, L, cam, CITIES, show);

    // campaign arrows
    for (const ar of S.MAP_ARROWS) {
      const d0 = day(ar.d0), d1 = day(ar.d1), fd = day(ar.fade);
      if (d < d0 || d > fd + 12) continue;
      const p = clamp((d - d0) / (d1 - d0)), fa = 1 - clamp((d - fd) / 12);
      c.save(); c.globalAlpha = fa * 0.95;
      drawArrow(c, L, cam, ar.pts.map(([lo, la]) => P(lo, la)), L.fill[ar.f], Math.max(0.02, p), (ar.w ?? 9) * Math.min(1.4, Math.sqrt(cam.k)));
      c.restore();
    }
    // the net around Ulm
    const NET = S.ULM_NET;
    if (d > NET.d0 - 2 && d < NET.end) {
      const u = clamp((d - NET.d0) / (NET.d1 - NET.d0)), fa = Math.min(smooth((d - NET.d0 + 2) / 2), 1 - smooth((d - NET.end + 1.2) / 1.2));
      const [ux, uy] = P(NET.lon, NET.lat), [sx, sy] = toScreen(cam, ux, uy), r = lerp(NET.r0, NET.r1, easeInOut(u)) * KM * cam.k;
      c.save(); c.globalAlpha = fa;
      c.strokeStyle = L.fill.FR; c.lineWidth = 7; c.setLineDash([22, 12]); c.lineDashOffset = -t * 30;
      c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 8;
      c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]); c.globalAlpha = fa * 0.18; c.fillStyle = L.fill.FR; c.fill();
      c.restore();
    }
    // armies
    if (t < S.REWIND[0] + 0.6) {
      const fa = 1 - smooth((t - S.REWIND[0]) / 0.6);
      {
        const [kx, ky] = P(22, 54.3), [mx, my] = P(37.62, 55.75);
        const ap = clamp((t - 3.6) / 2.4);
        if (ap > 0) { c.save(); c.globalAlpha = fa; drawArrow(c, L, cam, [[kx + 60, ky - 10], [kx + 220, ky - 60], [mx - 150, my + 30], [mx - 20, my]], L.fill.FR, easeInOut(ap), 9); c.restore(); }
      }
      for (const a of HOOK_ARMIES) {
        const pop = clamp((t - a.at) / 0.5);
        if (pop <= 0) continue;
        const [x, y] = P(a.lon, a.lat);
        c.save(); c.globalAlpha = fa * smooth(pop);
        drawArmy(c, L, cam, { x, y, n: a.n, f: a.f, name: a.name, sub: a.sub }, 0.6 + 0.4 * easeOutBack(pop), t);
        c.restore();
      }
    } else if (!inRewind) {
      for (const tr of S.TRACKS) {
        const ds = day(tr.keys[0][0]), de = day(tr.end);
        if (d < ds || d > de + 3) continue;
        const k = tr.keys.map(([iso, lo, la, n]) => [day(iso), lo, la, n] as const);
        let pos = k[k.length - 1];
        for (let i = 1; i < k.length; i++) if (d <= k[i][0]) { const u = smooth((d - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); pos = [d, lerp(k[i - 1][1], k[i][1], u), lerp(k[i - 1][2], k[i][2], u), lerp(k[i - 1][3], k[i][3], u)]; break; }
        const pin = clamp((t - tOfDay(ds)) / 0.5), pout = 1 - clamp((d - de) / 3);
        const [x, y] = P(pos[1], pos[2]);
        c.save(); c.globalAlpha = smooth(pin) * pout;
        drawArmy(c, L, cam, { x, y, n: pos[3], f: tr.f, name: tr.name, sub: tr.sub, flags: tr.flags }, 0.6 + 0.4 * easeOutBack(pin), t);
        c.restore();
      }
    }
    // Trafalgar
    drawTrafalgar(c, cam, ((d % 1) + 1) % 1 * 24, window01(t, 90.5, 105.5, 1.0));
    // part-2 map scenes
    drawMinard(c, L, cam, d, t, S2.MINARD);
    drawGuerrilla(c, g, cam, t, window01(t, S2.GUERRILLA[0], S2.GUERRILLA[1], 1));
    drawMapPuffs(c, cam, 35.82, 55.52, t, window01(t, S2.BORODINO_SMOKE[0], S2.BORODINO_SMOKE[1], 1));
    drawMapPuffs(c, cam, 37.62, 55.75, t, window01(t, S2.MOSCOW_FIRE[0], S2.MOSCOW_FIRE[1], 1), true);
    drawMapPuffs(c, cam, 20.64, 54.39, t, window01(t, 255.5, 261, 0.8));
    drawMapPuffs(c, cam, 12.37, 51.34, t, window01(t, 570, 600, 1));
    drawLeipzigRing(c, L, cam, d, t);
  }

  // battle board (dive in / out); a duel shows two boards side by side
  if (seg && boardA > 0) {
    const hour = num(seg.hourKeys, t);
    const bc0 = interpKeys(seg.camKeys as Key<BCam>[], t, mixB), bcam = { ...bc0, k: bc0.k * (CAM_MUL.k < 1 ? 0.85 : 1) };
    off ??= mk();
    const o = off.getContext("2d")!;
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H);
    drawBoard(o, L, BOARDS[seg.board], hour, bcam, t);
    if (seg.kind === "duel" && seg.board2 && seg.cam2Keys) {
      off2 ??= mk();
      const o2 = off2.getContext("2d")!;
      o2.setTransform(1, 0, 0, 1, 0, 0); o2.clearRect(0, 0, W, H);
      drawBoard(o2, L, BOARDS[seg.board2], hour, interpKeys(seg.cam2Keys as Key<BCam>[], t, mixB), t);
      const split = W / 2 + (1 - easeOutBack(boardA)) * W * 0.5;
      o.drawImage(off2, W / 4, 0, W / 2, H, W / 2, 0, W / 2, H);
      o.drawImage(off, W / 4, 0, W / 2, H, 0, 0, W / 2, H);
      o.fillStyle = "#B8913F"; o.fillRect(split - 2, 0, 4, H);
      o.font = `700 44px "Cinzel"`; o.fillStyle = "#F4DFA6"; o.textAlign = "center"; o.shadowColor = "rgba(0,0,0,0.9)"; o.shadowBlur = 16;
      spacedTxt(o, seg.title.toUpperCase(), W / 4, 236); spacedTxt(o, (seg.title2 ?? "").toUpperCase(), (W * 3) / 4, 236);
      o.font = `500 24px "Cormorant Garamond"`; o.fillStyle = "#F1E2BE";
      o.fillText("Napoleon ~96,000 (40,000–54,000 engaged) vs ~53,000", W / 4, 272);
      o.fillText("Davout ~27,000 vs Brunswick ~50,000–64,000", (W * 3) / 4, 272);
      o.shadowBlur = 0;
    }
    c.save(); c.globalAlpha = boardA;
    const sc = 0.82 + 0.18 * easeOutBack(boardA);
    c.translate(W / 2, H / 2); c.scale(sc, sc); c.translate(-W / 2, -H / 2);
    c.drawImage(off, 0, 0);
    c.restore();
  }

  // camera whip → directional motion blur
  const prev = camAt(t - 1 / S.FPS), M0 = camMatrix(prev), M1 = camMatrix(cam);
  const p0 = M0.transformPoint({ x: cam.x, y: cam.y }), vx = W / 2 - p0.x, vy = H / 2 - p0.y;
  const zoomRate = Math.abs(Math.log(cam.k / prev.k)) * 60;
  if (!seg && (Math.hypot(vx, vy) > 14 || zoomRate > 1.2)) {
    blurBuf ??= mk();
    const b = blurBuf.getContext("2d")!;
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.drawImage(c.canvas, 0, 0);
    c.save();
    for (let i = 1; i <= 4; i++) {
      const f = i / 4;
      c.globalAlpha = 0.22;
      const zs = 1 + (cam.k > prev.k ? -1 : 1) * Math.min(0.06, zoomRate * 0.01) * f;
      c.setTransform(zs, 0, 0, zs, (W / 2) * (1 - zs) - vx * f * 0.6, (H / 2) * (1 - zs) - vy * f * 0.6);
      c.drawImage(blurBuf, 0, 0);
    }
    c.restore();
  }
  void M1;

  drawFx(c, L, frame);

  // ---------- HUD
  const battleNow = seg && boardA > 0.5;
  const hour = seg ? num(seg.hourKeys, t) : 0;
  const coal = (() => {
    if (t < S.REWIND[0]) return { title: S.HOOK_COALITION.title, members: S.HOOK_COALITION.members.map((f) => ({ f, a: 1 })) };
    let cur = S.COALITION[0][1], prevM: Faction[] = [], at = 0;
    for (const [iso, st] of S.COALITION) { if (day(iso) <= d) { prevM = cur.members; cur = st; at = tOfDay(day(iso)); } }
    return { title: cur.title, members: cur.members.map((f) => ({ f, a: prevM.includes(f) || inRewind ? 1 : clamp((t - at) / 0.7) })) };
  })();
  const spainN = (() => { const k = SPAIN_KEYS.map(([iso, n]) => [day(iso), n] as const); if (d <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (d <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (d - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; })();
  const dyn: S.CounterSet[] = [
    { t0: 296.8, t1: 318, title: "French troops in Spain (Clodfelter)", rows: [{ label: "French troops in Spain", n: Math.round(spainN / 100) * 100, f: "FR" }] },
    { t0: 404.4, t1: 424, title: "Grande Armée · Minard's main columns", rows: [{ label: "Men still in the ranks", n: Math.round(minardTotal(d) / 1000) * 1000, f: "FR" }] },
    { t0: 437.8, t1: 520, title: "Grande Armée · Minard's main columns", rows: [{ label: "Men still in the ranks", n: Math.round(minardTotal(d) / 1000) * 1000, f: "FR" }] },
  ];
  const cset = [...dyn, ...S.COUNTERS, ...S.LOSSES].filter((s) => t >= s.t0 - 0.6 && t <= s.t1 + 0.6).pop();
  const titleA = window01(t, S.TITLE[0], S.TITLE[1], 0.9);
  const endA = smooth((t - S2.ENDSCREEN[0]) / 1.2);
  const ctaA = Math.max(window01(t, S.CTA1[0], S.CTA1[1], 0.5), window01(t, S2.CTA2[0], S2.CTA2[1], 0.5));
  const src = S.SOURCE_LINES.find(([a, b]) => t >= a && t < b);
  if (!hud) return { d, hour, battle: seg?.id, boardA, cset, coal };
  drawHud(c, L, {
    date: fmtDate(d), week: Math.min(WEEKS, weekOf(d)), weeks: WEEKS, year: yearFrac(d),
    clock: battleNow ? `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.floor((hour % 1) * 60 / 5) * 5).padStart(2, "0")}` : undefined,
    dateA: (1 - titleA) * (1 - endA),
    coalition: { ...coal, a: (1 - titleA) * (1 - endA) * (battleNow ? 0 : 1) * (t < 1 ? smooth(t / 0.6) : 1) },
    counters: cset ? { title: cset.title, rows: cset.rows, a: window01(t, cset.t0, cset.t1, 0.6) } : undefined,
    legend: { items: [{ f: "FR" }, { f: "FS" }, { f: "AT", hatch: "FR", label: "Occupied / forced ally" }], a: (1 - titleA) * (1 - ctaA) * (1 - endA) * (battleNow ? 0 : 1) * (t > 1 ? 1 : 0) },
    source: src ? { text: src[2], a: window01(t, src[0], src[1], 0.5) * (1 - titleA) } : undefined,
    hook: { text: "How did one man get here?", a: window01(t, S.HOOK_TEXT[0], S.HOOK_TEXT[1], 0.7) },
  });
  for (const cd of S.CARDS) {
    const a = window01(t, cd.t0, cd.t1, 0.45);
    if (a > 0) drawCard(c, L, cd.title, cd.sub, a, seg?.id === "waterloo" && boardA > 0.5 ? 968 : 268, seg?.id === "waterloo" && boardA > 0.5 ? 760 : W / 2);
  }
  drawSnow(c, t, Math.max(...S2.SNOW.map(([a, b]) => window01(t, a, b, 1.2))));
  drawTemps(c, L, cam, d, t, [452, 520]);
  drawWagram(c, L, t, S2.WAGRAM);
  drawGlobe(c, L, t, S2.STHELENA);
  drawEndScreen(c, L, t, S2.ENDSCREEN);
  drawTitle(c, L, titleA, t - S.TITLE[0]);
  drawCTA(c, L, ctaA, t);
  // rewind: warm flash at the end
  const fl = window01(t, S.REWIND[1] - 0.25, S.REWIND[1] + 0.35, 0.25);
  if (fl > 0) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "screen"; c.fillStyle = `rgba(255,214,150,${0.35 * fl})`; c.fillRect(0, 0, W, H); c.restore(); }
  return null;
};
const easeOutBack = (t: number) => { t = clamp(t); const k = 1.6; return 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2); };

export const V17: React.FC<{ silent?: boolean; frames?: number[] }> = ({ silent, frames }) => {
  const f0 = useCurrentFrame();
  const frame = frames ? frames[f0] ?? 0 : f0;
  const ref = useRef<HTMLCanvasElement>(null);
  const g = useGeo("v17");
  const fontsOk = useFonts();
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !g || !fontsOk) return;
    const c = cv.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    drawFrame(c, g, frame / S.FPS, frame);
  }, [frame, g, fontsOk]);
  return (
    <AbsoluteFill style={{ background: "#140C06" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} />
      {!silent && !frames && <Audio src={staticFile("v17/mix.wav")} />}
    </AbsoluteFill>
  );
};
