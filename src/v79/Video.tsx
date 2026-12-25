// v79 «Vertrauen ist ein Glas Murmeln» (KiJu Home): nine lines on one paper stage, driven by times.json and words.json.
// A promise is a speech bubble. Kept, it folds into a marble and drops into the jar. Broken, it takes a corner of the jar with it.
// The apology brings the corner back beside the jar; only the kept promises after it close the gap.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame } from "remotion";
import { K, useReady } from "./base";
import { BACK, BASE, KEPT, LOST, NEW, TOP } from "./fill";
import { Marble } from "./jar";
import { Layer, Piece, Pt, renderRelief } from "./relief";
import { JX, JY, KIND, LABEL, Move, PLANKS, corner as arc, gardenPieces, jarBack, jarFront, labelPieces, marblePieces, move, rect, ring, strip, tablePieces } from "./scene";
import { woodGrain } from "./wood";
import E from "./times.json";
import WORDS from "./words.json";

type C = CanvasRenderingContext2D;
export const V79_FPS = 30;
export const V79_FRAMES = Math.round(E.total * V79_FPS);
const W = WORDS as [number, number][];

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lp = (t: number, a: number, d: number) => cl((t - a) / d);
/** soft at both ends */
const io = (t: number, a: number, d: number) => { const x = lp(t, a, d); return x * x * x * (x * (6 * x - 15) + 10); };
const eo = (t: number, a: number, d: number) => 1 - (1 - lp(t, a, d)) ** 3;
const ei = (t: number, a: number, d: number) => lp(t, a, d) ** 2;
const sm = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const cmix = (a: string, b: string, k: number) => "#" + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("");

/** version B (user, 2026-12-25): words on a small sheet at the bottom, slimmer green frame, the jar higher and a little larger */
let LOW = false;
const BIG = 1.1, BASE_Y = 1285;

// ---------- placing ----------
type P4 = { x: number; y: number; s: number; a: number };
/** moves, turns and scales finished pieces; their heights stay */
const put = (q: P4, list: Piece[]): Piece[] => {
  const c = Math.cos(q.a) * q.s, s = Math.sin(q.a) * q.s, f = ([x, y]: Pt): Pt => [q.x + x * c - y * s, q.y + x * s + y * c];
  return list.map((p): Piece => {
    const at = p.at ?? { o: [0, 0] as Pt, a: 0, s: 1 }, out: Piece = { ...p, poly: p.poly.map(f), at: { o: f(at.o), a: at.a + q.a, s: at.s * q.s } };
    if (p.dome) { const [x, y] = f([p.dome[0], p.dome[1]]); out.dome = [x, y, p.dome[2] * q.s, p.dome[3]]; }
    if (p.planes) out.planes = p.planes.map(([nx, ny, d]) => { const k = 1 / (q.s * q.s), ax = (nx * c - ny * s) * k, ay = (nx * s + ny * c) * k; return [ax, ay, d - ax * q.x - ay * q.y]; });
    return out;
  });
};

// ---------- camera: z, the point of the stage it looks at, and where that point stands on screen ----------
type Cam = { z: number; fx: number; fy: number; sy: number };
const camAt = (t: number): Cam => {
  let c: Cam = LOW ? { z: 1.45, fx: 508, fy: 1262, sy: 1187 } : { z: 1.62, fx: 508, fy: 1262, sy: 1150 };
  const to = (a: number, d: number, n: Partial<Cam>) => { const k = io(t, a, d), q = { ...c, ...n }; c = { z: mix(c.z, q.z, k), fx: mix(c.fx, q.fx, k), fy: mix(c.fy, q.fy, k), sy: mix(c.sy, q.sy, k) }; };
  to(E.openPull[0], E.openPull[1], { z: 1, fx: 540, fy: 1000, sy: 1000 });
  to(4.2, 11, { z: 1.035 });
  to(18.75, 1.5, LOW ? { z: 1.32, fx: 700, fy: 1010, sy: 937 } : { z: 1.5, fx: 716, fy: 1010, sy: 1060 });
  to(21.1, 2.3, { z: 1, fx: 540, fy: 1000, sy: 1000 });
  to(24, 4, { z: 1.03 }); to(31.3, 3, { z: 1.1, fx: 572 }); to(35.6, 2, { z: 1.0, fx: 540 });
  to(41.6, 1.9, { z: 1.1, fx: 580 }); to(43.6, 1.9, { z: 1, fx: 540 }); to(48.4, 5, { z: 1.03 });
  return c;
};
const stageOf = (c: Cam, d = 1): P4 => { const s = 1 + (c.z - 1) * d, m = (v: number, w: number) => mix(v, w, d); const q = { x: 540 - m(540, c.fx) * s, y: m(1000, c.sy) - m(1000, c.fy) * s, s, a: 0 }; return LOW ? { x: 540 + (q.x - 540) * BIG, y: BASE_Y + (q.y - 1520) * BIG, s: s * BIG, a: 0 } : q; };

// ---------- stress: tears the frame, takes a little light ----------
export const stressAt = (t: number) => {
  let k = 0; const to = (a: number, d: number, v: number) => { k = mix(k, v, io(t, a, d)); };
  to(E.tear - 0.1, 0.8, 0.45); to(E.break - 0.2, 0.7, 0.82); to(26.8, 2.6, 0.5); to(E.lift[0], 3, 0.24); to(39.6, 2, 0.12); to(42.6, 1.4, 0);
  return k;
};
/** the frame opens like a curtain and comes back: 0 there … 1 gone */
const frameGone = (t: number, i: number) => Math.max(io(t, E.frameOut[0] + (2 - i) * 0.09, E.frameOut[1]) * (1 - io(t, E.frameIn[0] + i * 0.09, E.frameIn[1])), 1 - io(t, E.openFrame[0] + i * 0.12, E.openFrame[1]));
const RINGS = [[ring(76, 100, 1004, 1700, 0.4), 26, "#bfd49b", "#b2c98b", "#e9f0d3", 84.1, 1, 96], [ring(48, 68, 1032, 1746, 0.75), 40, "#a2c36f", "#95b760", "#d8e6b8", 86.9, 0.9, 96], [ring(20, 34, 1060, 1794, 1.1), 54, "#8bae58", "#7ea04b", "#c8dca2", 88.4, 0.8, 1e5]] as [Pt[], number, string, string, string, number, number, number][];
const SLIM = [ring(54, 70, 1026, 1742, 0.4), ring(35, 47, 1045, 1780, 0.75), ring(15, 24, 1065, 1820, 1.1)];
const framePieces = (t: number, k: number): Piece[] => RINGS.flatMap(([wide, z, col, col2, core, seed, f, cover], i): Piece[] => {
  const poly = LOW ? SLIM[i] : wide;
  const g = frameGone(t, i), s = 1 + 0.4 * g; if (g > 0.995) return [];
  return [{ poly, sdf: `ring${i}${LOW ? "b" : ""}`, at: { o: [540 * (1 - s), 900 * (1 - s)], a: 0, s }, tear: 0.72 * k * f, cover: g > 0.001 ? 1e5 : cover, inv: true, z, col, col2, core: cmix(core, "#f8f8ec", 0.6 * k), rag: mix(1.1, 1.7, k), torn: mix(2.8, 3.6, k), crumple: 2.2, facet: 130, seed }];
});

// ---------- promises ----------
const ZIG: Pt[] = [[34, -96], [14, -46], [36, -10], [16, 32], [38, 96]];
type Shape = { w: number; h: number; c: number; tail: number };
const TALK: Shape = { w: 270, h: 80, c: 58, tail: 100 }, CARD: Shape = { w: 172, h: 122, c: 62, tail: 34 };
const along = (a: Pt, b: Pt, n: number): Pt[] => Array.from({ length: n - 1 }, (_, i): Pt => [mix(a[0], b[0], (i + 1) / n), mix(a[1], b[1], (i + 1) / n)]);
const talk = ({ w, h, c, tail }: Shape) => {
  const left: Pt[] = [...arc(-w + c, -h + c, c, -Math.PI / 2, -Math.PI), ...along([-w, -h + c], [-w, h - c], 3), ...arc(-w + c, h - c, c, Math.PI, Math.PI / 2)];
  const right: Pt[] = [...arc(w - c, -h + c, c, -Math.PI / 2, 0), ...along([w, -h + c], [w, h - c], 3), ...arc(w - c, h - c, c, 0, Math.PI / 2), [tail + 36, h], [tail + 14, h + 32], [tail - 24, h + 58], [tail - 14, h + 28], [tail - 36, h]];
  return { left, right };
};
/** the whole outline, counter-clockwise from the top */
const outline = (q: Shape): Pt[] => { const { left, right } = talk(q), r = [...right].reverse(), a = left[left.length - 1], b = r[0], c = r[r.length - 1], d = left[0]; return [...left, ...along(a, b, 5), ...r, ...along(c, d, 7)]; };
type Print = { m: P4; clip: Pt[]; draw: (c: C) => void };
const INK = "#c9541a";
const say = (rows: string[], size = 60, col = INK, on: (i: number) => number = () => 1) => (c: C) => {
  c.font = `640 ${size}px Fraunces79`; spaced(c, -size * 0.01); c.fillStyle = col; c.textAlign = "left";
  let n = 0; rows.forEach((l, j) => { let x = -c.measureText(l).width / 2; for (const w of l.split(" ")) { c.globalAlpha = on(n++); c.fillText(w, x, 2 + (j - (rows.length - 1) / 2) * size * 1.08); x += c.measureText(`${w} `).width; } }); c.globalAlpha = 1;
};
/** a speech bubble that folds itself into marble m: k = 0 bubble … 1 marble */
const bubble = (at: P4, shape: Shape, prints: Print[], o: { draw?: (c: C) => void; pale?: number; k?: number; m?: Marble; z?: number; seed?: number } = {}): Piece[] => {
  const k = o.k ?? 0, z = o.z ?? 44, pale = o.pale ?? 0, full = outline(shape), a = at.a;
  if (at.s < 0.02) return [];
  const [c1, c2] = [cmix("#f2ece2", "#e9e3da", pale), cmix("#eae3d7", "#e2dbd0", pale)];
  if (!k || !o.m) {
    if (o.draw) prints.push({ m: at, clip: full, draw: o.draw });
    return put(at, [{ poly: full, z, col: c1, col2: c2, core: "#fffdf8", print: true, rag: 1.6, torn: 4.4, crumple: 1.7, facet: 90, seed: o.seed ?? 61.3 }]);
  }
  const m = o.m, R = m.r / at.s, q = sm(0, 0.8, k), poly = full.map(([x, y]): Pt => { const u = Math.atan2(y / shape.h, x / shape.w); return [mix(x, R * Math.cos(u), q), mix(y, R * Math.sin(u), q)]; });
  if (o.draw && k < 0.5) prints.push({ m: { ...at, s: at.s * (1 - 0.6 * k) }, clip: full, draw: (c) => { c.globalAlpha = 1; o.draw!(c); } });
  const body = put(at, [{ poly, z, dome: [0, 0, mix(shape.w, R + 1.5, q), 0.1 + 27 * q], col: cmix(c1, KIND[m.kind][0], sm(0.15, 0.75, k)), col2: cmix(c2, KIND[m.kind][1], sm(0.15, 0.75, k)), core: "#fff6ea", print: k < 0.5, rag: mix(1.6, 0.9, q), torn: mix(4.4, 1.5, q), crumple: mix(1.7, 1.1, q), facet: mix(90, 24, q), seed: o.seed ?? 61.3 }]);
  if (k < 0.62) return body;
  const rib = sm(0.62, 1, k); return [...body, ...marblePieces({ ...m, x: at.x, y: at.y, rot: a + m.rot - 1.1 }, z, 700 + m.rot, 0, rib).slice(1)];
};
/** falls from a to its place, touches down, comes up a finger's width and lies still */
const FALL = 0.44;
const fallTo = (m: Marble, from: Pt, s: number, T = FALL): Marble => {
  const X = JX + m.x, Y = JY + m.y, u = cl(s / T), q = s - T, hop = q > 0 ? 13 * Math.sin(Math.PI * cl(q / 0.24)) + 3 * Math.sin(Math.PI * cl((q - 0.24) / 0.14)) : 0;
  return { ...m, x: mix(from[0], X, u ** 0.9), y: mix(from[1], Y, u * u) - hop, rot: m.rot - 1.1 * (1 - eo(s, 0, T + 0.3)) };
};

// ---------- things that stand for a promise ----------
const disc = (r: number, x = 0, y = 0, n = 30): Pt[] => Array.from({ length: n }, (_, i): Pt => [x + r * Math.cos((i / n) * 6.2832), y + r * Math.sin((i / n) * 6.2832)]);
const bookPieces = (t: number): Piece[] => {
  const page = (d: 1 | -1): Pt[] => ([[3, -66], [24, -74], [60, -78], [112, -70], [112, 62], [60, 54], [24, 58], [3, 68]] as Pt[]).map(([x, y]) => [x * d, y]);
  const paper = { col: "#fbf6ec", col2: "#f2ebde", core: "#fffefa", rag: 0.7, torn: 1.6, crumple: 0.9, facet: 60, grain: 0.7 };
  const out: Piece[] = [{ poly: rect(-122, -76, 244, 156), z: 56, col: "#7d9f4c", col2: "#6f913f", core: "#dfe9c6", rag: 1, torn: 2.2, crumple: 1.4, facet: 60, seed: 301 }];
  for (const d of [-1, 1] as const) out.push({ poly: page(d), z: 66, planes: [[-0.09 * d, 0, 68]], ...paper, seed: 303 + d });
  const line = (x: number, y: number, w: number, col = "#b9ac98"): Piece => ({ poly: rect(x, y, w, 6), z: 68, col, rag: 0.4, crumple: 0, grain: 0.5, cast: false, seed: 310 + y + x });
  for (let i = 0; i < 4; i++) out.push(line(24, -46 + i * 25, i === 3 ? 44 : 70));
  out.push({ poly: rect(-98, -50, 74, 58), z: 69, col: "#e58a4c", col2: "#d97a3a", core: "#fbe0cc", rag: 0.8, torn: 1.6, crumple: 1, facet: 40, seed: 321 }, { poly: strip((x) => -14 + 7 * Math.sin(x / 15), -98, -24, 8, 12), z: 72, col: "#86a953", col2: "#789b46", core: "#e3ecca", rag: 0.6, torn: 1.4, crumple: 0.8, facet: 40, seed: 322 }, line(-94, 26, 66));
  for (const a of E.flip) { const k = io(t, a, 0.75); if (k <= 0 || k >= 1) continue; const u = Math.PI * k, c = Math.cos(u), s = Math.sin(u), x = 112 * c; if (Math.abs(x) < 4) continue; out.push({ poly: [[0, -68], [x * 0.5, -76 - 30 * s], [x, -70 - 40 * s], [x, 62 - 34 * s], [x * 0.5, 56 - 22 * s], [0, 68]], z: 74 + 26 * s, ...paper, seed: 330 }); }
  return out;
};
const clockPieces = (t: number): Piece[] => {
  const h = mix(2.35, 4, io(t, E.hands[0], E.hands[1])), hand = (a: number, l: number, w: number): Pt[] => move([[-w * 0.8, 12], [-w, 0], [-w * 0.55, -l], [0, -l - 7], [w * 0.55, -l], [w, 0], [w * 0.8, 12]], { x: 0, y: 0, a });
  const out: Piece[] = [{ poly: disc(98, 0, 0, 40), z: 58, rise: [0.6, 8], col: "#dd7836", col2: "#cf6829", core: "#fbdcc4", rag: 1, torn: 2.4, crumple: 1.4, facet: 50, seed: 341 }, { poly: disc(77, 0, 0, 36), z: 62, col: "#fbf6ec", col2: "#f3ecdf", core: "#fffefa", rag: 0.8, torn: 1.8, crumple: 1.1, facet: 60, seed: 343 }];
  for (let i = 0; i < 12; i++) { const four = i === 4, l = i % 3 ? 9 : 15; out.push({ poly: move(rect(-(four ? 4 : 2.6), -68, four ? 8 : 5.2, four ? 18 : l), { x: 0, y: 0, a: (i / 12) * Math.PI * 2 }), z: 64, col: four ? "#d4611f" : "#7c9f4a", rag: 0.3, crumple: 0, grain: 0.5, cast: false, seed: 350 + i }); }
  out.push({ poly: hand((h % 1) * Math.PI * 2, 54, 4.5), z: 72, col: "#5c8434", col2: "#51782b", core: "#cfe0ae", rag: 0.4, torn: 0.8, crumple: 0.5, seed: 361 }, { poly: hand((h / 12) * Math.PI * 2, 34, 6), z: 76, col: "#cf6322", col2: "#c2571a", core: "#f7d3ba", rag: 0.4, torn: 0.8, crumple: 0.5, seed: 362 }, { poly: disc(8, 0, 0, 14), z: 80, rise: [0.8, 4], col: "#fbf6ec", rag: 0.3, crumple: 0.2, seed: 363 });
  return out;
};

// ---------- the jar breaks ----------
const JAR: Move = { x: JX, y: JY, a: 0 };
/** the corner turns around its own middle, (190, -570) in jar space */
const cornerAt = (x: number, y: number, a: number): Move => ({ x: x - (190 * Math.cos(a) + 570 * Math.sin(a)), y: y - (190 * Math.sin(a) - 570 * Math.cos(a)), a });
const FIT: Pt = [JX + 190, JY - 570], LIE: Pt = [862, 1496], LIE_LOW: Pt = [856, 1462];
/** how far the corner still stands off: the apology does not change it, every kept promise does */
const gapAt = (t: number) => { let g = 1; const land = (q: { morph: number; dur: number }) => q.morph + q.dur + FALL; g = mix(g, 0.56, io(t, land(E.small), 0.9)); g = mix(g, 0.24, io(t, land(E.again), 0.75)); return mix(g, 0, io(t, land(E.third) - 0.04, 0.55)); };
const corner = (t: number): Move => {
  const lie = LOW ? LIE_LOW : LIE;
  if (t < E.lift[0]) {
    const a = io(t, E.break, 0.26), T = E.cornerLand - E.break - 0.16, u = lp(t, E.break + 0.16, T), q = t - E.cornerLand, hop = q > 0 ? 16 * Math.sin(Math.PI * cl(q / 0.26)) : 0;
    return cornerAt(mix(FIT[0], lie[0], u * 0.85) + a * 22 * (1 - u) + (lie[0] - FIT[0]) * 0.15 * eo(t, E.cornerLand - 0.05, 0.5), mix(FIT[1] - a * 10, lie[1], u * u) - hop, 0.06 * a + 1.05 * u + 0.17 * eo(t, E.cornerLand, 0.4));
  }
  const k = io(t, E.lift[0], E.lift[1]), g = gapAt(t), hover = 4 * Math.sin((t - E.lift[0]) * 1.7) * k * g;
  const to: Pt = [FIT[0] + 84 * g, FIT[1] - 40 * g + hover];
  return cornerAt(mix(lie[0], to[0], k) + (LOW ? 0 : 34) * Math.sin(Math.PI * k), mix(lie[1], to[1], k), mix(1.28, 0.2 * g + 0.012 * Math.sin(t * 1.3) * g, k));
};
/** a dark line that runs along the break: p = how far, w = how wide */
const CRACK: Pt[] = [[112, -602], [132, -584], [124, -548], [178, -512], [186, -470], [232, -452], [262, -444]];
const crackPiece = (p: number, w: number): Piece[] => {
  if (p <= 0.02 || w <= 0.05) return [];
  const L = CRACK.map((q, i) => (i ? Math.hypot(q[0] - CRACK[i - 1][0], q[1] - CRACK[i - 1][1]) : 0)), T = L.reduce((a, b) => a + b, 0) * p, line: Pt[] = [CRACK[0]]; let s = 0;
  for (let i = 1; i < CRACK.length; i++) { const k = cl((T - s) / L[i]); line.push([mix(CRACK[i - 1][0], CRACK[i][0], k), mix(CRACK[i - 1][1], CRACK[i][1], k)]); s += L[i]; if (k < 1) break; }
  const n = line.length, up: Pt[] = [], lo: Pt[] = [];
  line.forEach((q, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ww = w * (i === n - 1 ? 0.25 : 1), nx = (-(b[1] - a[1]) / l) * ww, ny = ((b[0] - a[0]) / l) * ww; up.push([q[0] + nx, q[1] + ny]); lo.push([q[0] - nx, q[1] - ny]); });
  return [{ poly: move([...up, ...lo.reverse()], JAR), z: 71, col: "#5c6f3a", rag: 0.35, crumple: 0, cast: false, seed: 51, at: { o: [JX, JY], a: 0, s: 1 } }];
};
/** a lost marble: over the broken rim, down to the table, one low bounce, out of the picture to the right */
const lostAt = (i: number, t: number): { m: Marble; z: number } | null => {
  const m = LOST[i], s = t - E.lost[i], x0 = JX + m.x, y0 = JY + m.y, ex = JX + 258, ey = JY - 498, A = 0.42; if (s <= 0) return null;
  const vx = 250 + 22 * i, g = 2300, floor = (LOW ? 1556 : 1604) + (LOW ? 14 : 26) * ((i * 2) % 3);
  let x: number, y: number;
  if (s < A) { const u = s / A, k = u * u * (2 - u) * 1; x = mix(x0, ex, k); y = mix(y0, ey, u) - 26 * Math.sin(Math.PI * u) * (y0 > ey ? 1 : 0.2); }
  else {
    const q = s - A, T = Math.sqrt((2 * (floor - ey)) / g), T2 = 0.4; x = ex + vx * Math.min(q, T) + Math.max(0, q - T) * (vx + 90);
    y = q < T ? ey + 0.5 * g * q * q : floor - (q < T + T2 ? 4 * 46 * ((q - T) / T2) * (1 - (q - T) / T2) : 0);
  }
  if (x > 1190) return null;
  return { m: { ...m, x, y, rot: m.rot + (x - x0) / m.r }, z: mix(46, 24, sm(JY - 460, 1560, y)) };
};

// ---------- the word sheet ----------
const sheetPieces = (dy: number): Piece[] => {
  if (LOW) return [
    { poly: strip((x) => 1372 + 13 * Math.sin(x / 118 + 2.5), -20, 1100, 1940), z: 8, col: "#ecc6a8", col2: "#e4b897", core: "#fdf1e6", rag: 2.4, torn: 7, crumple: 2.2, facet: 120, seed: 80.2 },
    { poly: strip((x) => 1408 + 15 * Math.sin(x / 132 + 0.3), -20, 1100, 1940), z: 18, col: "#fbf7f1", col2: "#f6f1e9", core: "#fffefb", rag: 2.4, torn: 8, crumple: 1.6, facet: 150, grain: 0.8, seed: 81.7 },
  ];
  const at = { o: [0, dy] as Pt, a: 0, s: 1 }; return [
  { poly: [[1100, -20], [-20, -20], ...strip((x) => dy + 490 + 20 * Math.sin(x / 122 + 2.2), -20, 1100, 0).slice(1, -1)], z: 2, at, col: "#ecc6a8", col2: "#e4b897", core: "#fdf1e6", rag: 2.4, torn: 7, crumple: 2.2, facet: 120, seed: 80.2 },
  { poly: [[1100, -20], [-20, -20], ...strip((x) => dy + 452 + 22 * Math.sin(x / 136 + 0.1), -20, 1100, 0).slice(1, -1)], z: 12, at, col: "#efeae3", col2: "#e8e2d9", core: "#fffefb", rag: 2.4, torn: 8, crumple: 1.6, facet: 150, grain: 0.8, seed: 81.7 },
]; };

// ---------- the moment ----------
const scene = (t: number) => {
  const cam = camAt(t), S = stageOf(cam), G = stageOf(cam, 0.45), prints: Print[] = [], broken = t >= E.break && t < E.whole, k = stressAt(t);
  const behind: Piece[] = [], inside: Piece[] = [], front: Piece[] = [];
  // marbles that came with a promise
  const kept = (e: { in: number; morph: number; dur: number }, m: Marble, x: number, y: number, s: number, shape: Shape, o: { draw?: (c: C) => void; obj?: Piece[]; seed: number }) => {
    if (t < e.in) return; const f = t - e.morph - e.dur;
    const go: Pt = [mix(x, JX + m.x + (m.x < 0 ? 40 : -40), 0.8), y + 12];
    if (f >= 0) { inside.push(...marblePieces(fallTo(m, go, f), 44, 700 + m.rot)); return; }
    const c = eo(t, e.in, 0.6), q = io(t, e.morph, e.dur), drift = 4 * Math.sin((t - e.in) * 1.6) * (1 - q), at: P4 = { x: mix(x, go[0], q), y: mix(y + drift + (1 - c) * 60, go[1], q), s: mix(s * (0.35 + 0.65 * c) * Math.min(1, c * 2), 1, q), a: mix(-0.02 + (1 - c) * 0.12, 0, q) };
    inside.push(...bubble(at, shape, prints, { draw: o.draw, k: q, m, seed: o.seed }));
    if (o.obj) { const n = 1 - io(t, e.morph, e.dur * 0.6); if (n > 0.03) inside.push(...put({ ...at, s: at.s * n * 1.08 }, o.obj)); }
  };
  const V = say(["„Versprochen!“"]);
  kept(E.promise, KEPT[0], 560, 668, 1, TALK, { draw: V, seed: 61.3 });
  kept(E.book, KEPT[1], 560, 648, 1, CARD, { obj: bookPieces(t), seed: 63.1 });
  kept(E.clock, KEPT[2], 560, 648, 1, CARD, { obj: clockPieces(t), seed: 65.7 });
  // the promise that breaks
  if (t >= E.doubt && t < E.halvesFall + 1.6) {
    const c = eo(t, E.doubt, 0.6), at: P4 = { x: 600, y: 668 + (1 - c) * 60, s: 0.35 + 0.65 * c, a: 0.01 + (1 - c) * 0.1 };
    if (t < E.tear) behind.push(...bubble(at, TALK, prints, { draw: V }));
    else {
      const o = io(t, E.tear, 0.5), f = ei(t, E.halvesFall, 1.35), { left, right } = talk(TALK), zig = [...ZIG].reverse().map(([x, y]): Pt => [x, cl(y, -TALK.h, TALK.h)]);
      ([[...left, ...zig], [...right, ...zig]] as Pt[][]).forEach((poly, i) => {
        const d = i ? 1 : -1, m: P4 = { x: at.x + d * (17 * o + 330 * lp(t, E.halvesFall, 1.35) ** 1.3), y: at.y + i * 9 * o + 1250 * f, s: 1, a: 0.01 + d * (0.045 * o + 0.6 * f) };
        prints.push({ m, clip: poly, draw: V }); behind.push(...put(m, [{ poly, z: 44 + i * 4, col: "#f2ece2", col2: "#eae3d7", core: "#fffdf8", print: true, rag: 1.6, torn: 4.4, crumple: 1.7, facet: 90, seed: 61.3 }]));
      });
    }
  }
  // the next promise: pale, close to the jar, and it does not become a marble
  if (t >= E.pale[0] && t < E.pale[1] + 1.2) {
    const a = eo(t, E.pale[0], 1.0), b = io(t, E.pale[1], 1.1), near = io(t, 25.1, 1.3);
    inside.push(...bubble({ x: 560 + 7 * Math.sin(t * 1.5) + b * 60, y: mix(660, 700, near) + (1 - a) * 50 + 5 * Math.sin(t * 2.1) - b * (LOW ? 640 : 420), s: 0.92 * (0.4 + 0.6 * a), a: 0.035 * Math.sin(t * 1.7) + b * 0.1 }, TALK, prints, { pale: 1, draw: say(["„Versprochen …“"], 58, "#dcab8d") }));
  }
  // excuses fall away
  ([["Ja, aber …", 372, 640, -0.05, 208], ["Keine Zeit …", 716, 672, 0.045, 236]] as const).forEach(([w, x, y, r, half], i) => {
    const a = eo(t, E.excuses[i], 0.6), b = ei(t, E.excusesOut + i * 0.14, 1.25); if (a <= 0 || b >= 1) return;
    behind.push(...bubble({ x: x + (i ? 1 : -1) * 150 * b, y: y + (1 - a) * 50 + 3 * Math.sin(t * 1.6 + i * 2) + 1450 * b, s: 0.84 * (0.4 + 0.6 * a), a: r + (i ? 1 : -1) * 0.7 * b }, { w: half, h: 72, c: 54, tail: i ? 70 : -60 }, prints, { draw: say([w], 58, "#7d8a68"), pale: 0.6, seed: 67.2 + i * 3 }));
  });
  if (t >= E.sorry[0] && t < E.sorry[1] + 0.9) {
    const a = eo(t, E.sorry[0], 0.6), b = io(t, E.sorry[1], 0.8);
    behind.push(...bubble({ x: 516 - b * 40, y: 676 + (1 - a) * 50 + 3 * Math.sin(t * 1.5) - b * (LOW ? 640 : 420), s: 0.4 + 0.6 * a, a: -0.015 }, { ...TALK, w: 288 }, prints, { draw: say(["„Es tut mir leid.“"], 60, INK, (i) => eo(t, W[76 + i][0] - 0.12, 0.3)), seed: 69.9 }));
  }
  kept(E.small, NEW[0], 560, 700, 0.66, TALK, { draw: V, seed: 71.3 });
  kept(E.again, NEW[1], 570, 700, 0.66, TALK, { draw: V, seed: 73.3 });
  kept(E.third, NEW[2], 580, 700, 0.66, TALK, { draw: V, seed: 75.3 });
  // marble for marble, from above
  [NEW[3], ...TOP].forEach((m, i) => { const T = LOW ? 0.76 : 0.62, s = t - E.rain[i] + T; if (s > 0) inside.push(...marblePieces(fallTo(m, [JX + m.x * 0.9, LOW ? 200 : 400], s, T), 44, 760 + i * 5.3)); });
  // the four that get lost
  LOST.forEach((m, i) => { if (t < E.lost[i]) { inside.push(...marblePieces({ ...m, x: JX + m.x, y: JY + m.y }, 44, 660 + i * 5.3)); return; } const q = t < 30 ? lostAt(i, t) : null; if (q) front.push(...marblePieces(q.m, q.z, 660 + i * 5.3)); });
  // the corner
  if (broken) {
    const m = corner(t), home = t >= E.lift[0], z = home ? mix(30, -4, io(t, E.lift[0], E.lift[1])) : mix(-4, 30, io(t, E.break, 0.5)), back = jarBack("corner", m, z), f = jarFront("corner", m, home ? mix(48, 58, io(t, E.lift[0], E.lift[1])) : mix(58, 48, io(t, E.break, 0.5)));
    if (home) { behind.push(...back); front.unshift(...f); } else front.unshift(...back, ...f);
  }
  if (t < E.break) front.push(...crackPiece(io(t, E.crack[0], E.crack[1]), 2.6)); else if (t >= E.whole) front.push(...crackPiece(1, 2.2 * (1 - io(t, E.whole, 0.9))));
  // the big promise: it comes, and it leaves nothing behind
  if (t >= E.big[0] && t < E.big[1] + 1.2) { const a = eo(t, E.big[0], 0.9), b = ei(t, E.big[1], 1.05); front.push(...bubble({ x: 540 + b * 980, y: mix(LOW ? 210 : 420, 770, a) - 60 * b, s: 1.34, a: -0.015 + b * 0.16 }, TALK, prints, { draw: say(["„Für immer!“"], 74), z: mix(84, 16, sm(E.big[1] + 0.05, E.big[1] + 0.55, t)), seed: 77.7 })); }

  const dy = LOW ? 0 : 132 * io(t, E.sheetDown[0], E.sheetDown[1]), cam3 = (q: P4): [number, number, number] => [q.x, q.y, q.s], shine = jarFront("whole", JAR).filter((p) => p.veil), j = broken ? "jar" : "whole";
  const layers: Layer[] = [
    { key: "garden", pieces: gardenPieces(), cam: cam3(G) },
    { key: "table", pieces: [...tablePieces(), { poly: rect(-20, PLANKS[4], 1120, 300), z: -6, col: "#a87650", col2: "#9b6a46", core: "#ecd3bd", rag: 1.3, torn: 3.4, crumple: 1.6, facet: 150, seed: 49.1 }], cam: cam3(S) },
    put(S, behind),
    { key: `jar-${j}`, cam: cam3(S), pieces: [...jarBack(j, JAR), ...BACK.flatMap((m, i) => marblePieces({ ...m, x: JX + m.x * 0.95, y: JY + m.y - 14 }, 16, 200 + i * 5.3, 0.3)), ...BASE.flatMap((m, i) => marblePieces({ ...m, x: JX + m.x, y: JY + m.y }, 44, 500 + i * 5.3))] },
    put(S, [...inside, ...shine]),
    { key: `glass-${j}`, cam: cam3(S), pieces: [...jarFront(j, JAR, 58, false), ...labelPieces(JAR)] },
    put(S, front), sheetPieces(dy), framePieces(t, k),
  ];
  return { layers, prints, S, dy, mood: 0.42 * sm(0.3, 1, k) };
};

// ---------- words ----------
type Cap = { i: number; text: string; end: number };
const CAPS: Cap[] = [
  { i: 0, text: "Das Vertrauen|von Kindern", end: 1.74 }, { i: 4, text: "ist wie ein Glas|voller Murmeln.", end: 4.2 }, { i: 10, text: "Jedes Versprechen,|das wir halten,", end: 6.5 }, { i: 15, text: "ist eine|Murmel mehr.", end: 8.1 },
  { i: 19, text: "„Heute Abend|lesen wir.“", end: 10.06 }, { i: 23, text: "Und wir lesen.", end: 11.24 }, { i: 26, text: "Eine Murmel.", end: 12.45 }, { i: 28, text: "„Ich hole dich|um vier ab.“", end: 14.5 }, { i: 34, text: "Und wir sind da.", end: 15.9 }, { i: 38, text: "Noch eine.", end: 17.3 },
  { i: 40, text: "Bricht ein|Versprechen,", end: 19.04 }, { i: 43, text: "bricht auch ein|Stück vom Glas.", end: 20.88 }, { i: 49, text: "Ein paar Murmeln|fallen heraus.", end: 23.2 }, { i: 54, text: "Nicht alle.", end: 24.16 }, { i: 56, text: "Aber das nächste|Versprechen", end: 25.42 }, { i: 60, text: "ist schwerer|zu glauben.", end: 27.4 },
  { i: 64, text: "Was hilft?", end: 29.0 }, { i: 66, text: "Ehrlich sagen,|ohne Ausreden:", end: 31.56 }, { i: 70, text: "„Ich habe mein Versprechen|nicht gehalten.“", end: 35.75 }, { i: 80, text: "Dann ein kleines|Versprechen,", end: 37.54 }, { i: 84, text: "das wir|sicher schaffen.", end: 39.0 }, { i: 88, text: "Und es halten.", end: 40.26 }, { i: 91, text: "Jedes Mal.", end: 41.7 },
  { i: 93, text: "So wird das Glas|wieder ganz.", end: 43.76 }, { i: 99, text: "Murmel|für Murmel.", end: 45.7 }, { i: 102, text: "Vertrauen wächst|nicht durch große|Versprechen.", end: 48.6 }, { i: 108, text: "Sondern durch kleine,|die wir halten.", end: 99 },
];
const CAPS_LOW = CAPS.map((k) => (k.i === 102 ? { ...k, text: "Vertrauen wächst nicht|durch große Versprechen." } : k));
const spaced = (c: C, v: number) => { (c as unknown as { letterSpacing: string }).letterSpacing = `${v}px`; };
/** printed flat on the finished picture, so the navy stays exactly the KiJu navy in every light (as in v78) */
const words = (c: C, t: number, dy: number) => {
  c.save(); c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = K.navy;
  for (const k of LOW ? CAPS_LOW : CAPS) {
    if (t < (k.i ? W[k.i][0] - 0.14 : -1) || t > k.end) continue;
    const rows = k.text.split("|"), out = 1 - io(t, k.end - 0.2, 0.2), big = k.i ? 84 : 92, last = k.i === 108;
    c.font = `640 ${big}px Fraunces79`; spaced(c, -big * 0.02); const f = Math.min(1, 800 / Math.max(...rows.map((l) => c.measureText(l).width))), sz = big * f, lead = sz * 1.12; c.font = `640 ${sz}px Fraunces79`; spaced(c, -sz * 0.02);
    let n = k.i; const cy = LOW ? (last ? 1518 : 1552) : 302 + (last ? 0 : dy * 0.38);
    rows.forEach((l, j) => { let x = 540 - c.measureText(l).width / 2; const y = cy + (j - (rows.length - 1) / 2) * lead; for (const w of l.split(" ")) { const e = k.i ? eo(t, W[n][0] - 0.12, 0.34) : 1; n++; if (e > 0) { c.globalAlpha = Math.min(1, e * 1.5) * out; c.fillText(w, x, y + (1 - e) * 16); } x += c.measureText(`${w} `).width; } });
  }
  c.restore();
};
let sheetC: HTMLCanvasElement | null = null;
const decal = (prints: Print[], S: P4) => {
  const p = (sheetC ??= document.createElement("canvas")); if (p.width !== 2160) { p.width = 2160; p.height = 3840; }
  const c = p.getContext("2d")! as C; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 2160, 3840); c.textBaseline = "middle";
  const place = (q: P4) => { const co = Math.cos(q.a) * q.s, si = Math.sin(q.a) * q.s; c.transform(co, si, -si, co, q.x, q.y); };
  const stage = () => { c.setTransform(2 * S.s, 0, 0, 2 * S.s, 2 * S.x, 2 * S.y); };
  stage(); c.drawImage(woodGrain(), 0, PLANKS[0], 1080, PLANKS[4] - PLANKS[0]);
  for (const q of prints) {
    c.save(); stage(); place(q.m); c.beginPath(); q.clip.forEach(([x, y]) => c.lineTo(x, y)); c.closePath();
    c.globalCompositeOperation = "destination-out"; c.fill(); c.globalCompositeOperation = "source-over"; c.clip(); q.draw(c); c.restore();
  }
  // the label stands in front of whatever falls behind the jar
  stage(); c.globalAlpha = 1;
  c.save(); place({ x: JX + LABEL.x, y: JY + LABEL.y, s: 1, a: LABEL.a }); c.globalCompositeOperation = "destination-out"; c.fillRect(-165, -47, 330, 94); c.globalCompositeOperation = "source-over"; c.font = "640 56px Fraunces79"; spaced(c, -0.6); c.textAlign = "center"; c.fillStyle = K.navy; c.fillText("Vertrauen", 0, 2); c.restore();
  return p;
};

export const drawAt = (c: C, t: number, ss: number, low = false) => {
  LOW = low;
  const { layers, prints, S, dy, mood } = scene(t);
  c.globalAlpha = 1; c.drawImage(renderRelief(layers, decal(prints, S), 1080, 1920, ss, { mood }), 0, 0);
  words(c, t, dy);
};
const Stage: React.FC<{ t: number; ss?: number; low?: boolean }> = ({ t, ss = 2, low = false }) => {
  const ref = useRef<HTMLCanvasElement>(null), ok = useReady(), l = io(t, E.logo, 0.8);
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (c && ok) { const a = performance.now(); drawAt(c, t, ss, low); console.log(`relief ${t.toFixed(2)}: ${Math.round(performance.now() - a)} ms`); } }, [t, ok, ss, low]);
  return (
    <AbsoluteFill style={{ background: K.g2 }}>
      <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />
      {l > 0 && <Img src={staticFile("v79/logo.svg")} style={{ position: "absolute", left: low ? 440 : 430, width: low ? 200 : 220, top: low ? 1622 : 424, opacity: l, transform: `translateY(${(1 - l) * 12}px)` }} />}
    </AbsoluteFill>
  );
};

/** always silent: voice and mix stay on this PC (finish.ps1 joins them) */
export const V79: React.FC<{ silent?: boolean }> = () => <Stage t={useCurrentFrame() / V79_FPS} />;
/** version B: words at the bottom */
export const V79B_FPS = V79_FPS, V79B_FRAMES = V79_FRAMES;
export const V79B: React.FC<{ silent?: boolean }> = () => <Stage t={useCurrentFrame() / V79_FPS} low />;
export const V79Look: React.FC<{ at?: number; ss?: number; low?: boolean }> = ({ at = 0, ss = 2, low }) => <Freeze frame={0}><Stage t={at} ss={ss} low={low} /></Freeze>;
/** contact sheet for checks: 18 moments, 6 × 3 */
export const V79Sheet: React.FC<{ at?: string; low?: boolean }> = ({ at = "", low }) => {
  const ref = useRef<HTMLCanvasElement>(null), ok = useReady();
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d"); if (!c || !ok) return;
    const one = document.createElement("canvas"); one.width = 1080; one.height = 1920; const o = one.getContext("2d")!;
    String(at).split("_").filter(Boolean).forEach((v, i) => { drawAt(o, Number(v), 1, low); const x = (i % 6) * 360, y = Math.floor(i / 6) * 640; c.imageSmoothingQuality = "high"; c.drawImage(one, x, y, 360, 640); c.fillStyle = "#fff"; c.fillRect(x, y, 78, 28); c.fillStyle = "#000"; c.font = "22px sans-serif"; c.fillText(v, x + 6, y + 21); });
  }, [ok, at, low]);
  return <canvas ref={ref} width={2160} height={1920} />;
};
