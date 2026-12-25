// «Das Stressglas», version A in the paper look of v78 (folded card, torn edges, one warm sun). Same story, times and words as PaperVideo.tsx.
// New: the green frame follows the stress. Calm = clean edge, stress = sharp messy tears. Water and drops stay blue.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Freeze, Img, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { K, dropPath, rng, rr } from "./base";
import { Layer, Piece, Plane, Pt, renderRelief } from "./relief";
import { E, FPS, FRAMES, W, clamp, ei, eo, hourAt, io, lp, mix, pictureTilt, restless, sm, win } from "./time";

type C = CanvasRenderingContext2D;
const FONT = "Fraunces77Soft", INK = K.navy, OR = "#d2652a", OR2 = "#c0551d";
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cmix = (a: string, b: string, k: number) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(mix(v, y[i], clamp(k))).toString(16).padStart(2, "0")).join(""); };

let fontP: Promise<unknown> | null = null;
/** the font of all motion reels: Fraunces, soft cut (a canvas cannot set the axes itself) */
const loadFont = () => (fontP ??= (async () => { const f = new FontFace(FONT, `url(${staticFile("v77/fonts/Fraunces-Soft640.ttf")})`, { weight: "640" }); await f.load(); (document.fonts as unknown as { add: (f: FontFace) => void }).add(f); })());
const useFont = () => {
  const [h] = useState(() => delayRender("font v77")), [ok, set] = useState(false);
  useEffect(() => { loadFont().then(() => set(true)).catch((e) => cancelRender(e)); }, []);
  useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  return ok;
};

// ---------- placing things ----------
/** move, turn, scale; dz lifts, zs scales the height */
type M = { x: number; y: number; a: number; s: number; dz: number; zs: number };
const M0: M = { x: 0, y: 0, a: 0, s: 1, dz: 0, zs: 1 };
const at = (x: number, y: number, s = 1, a = 0, dz = 0, zs = s): M => ({ x, y, a, s, dz, zs });
const pt = (m: M, [x, y]: Pt): Pt => { const c = Math.cos(m.a) * m.s, s = Math.sin(m.a) * m.s; return [m.x + x * c - y * s, m.y + x * s + y * c]; };
/** outer after inner */
const join = (o: M, i: M): M => { const [x, y] = pt(o, [i.x, i.y]); return { x, y, a: o.a + i.a, s: o.s * i.s, dz: o.dz + o.zs * i.dz, zs: o.zs * i.zs }; };
const put = (m: M, list: Piece[]): Piece[] => list.map((q) => {
  const l = q.at ?? { o: [0, 0] as Pt, a: 0, s: 1 }, c = Math.cos(m.a), s = Math.sin(m.a), k = m.zs / m.s;
  return { ...q, poly: q.poly.map((v) => pt(m, v)), z: q.z * m.zs + m.dz, at: { o: pt(m, l.o), a: l.a + m.a, s: l.s * m.s }, rise: q.rise ? [q.rise[0] * k, q.rise[1] * m.zs] : undefined,
    planes: q.planes?.map(([a, b, d]): Plane => { const A = (a * c - b * s) * k, B = (a * s + b * c) * k; return [A, B, d * m.zs + m.dz - A * m.x - B * m.y]; }) };
});
/** words and numbers printed on the paper, in the order of the pieces */
type Print = { m: M; poly: Pt[]; draw: (c: C) => void };

// ---------- shapes ----------
const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const soft = (x: number, y: number, w: number, h: number, r: number | number[], n = 4): Pt[] => {
  const [a, b, c, d] = typeof r === "number" ? [r, r, r, r] : r, o: Pt[] = [];
  for (const [cx, cy, q, a0] of [[x + w - b, y + b, b, -90], [x + w - c, y + h - c, c, 0], [x + d, y + h - d, d, 90], [x + a, y + a, a, 180]]) for (let k = 0; k <= n; k++) { const u = ((a0 + (k * 90) / n) * Math.PI) / 180; o.push([cx + Math.cos(u) * q, cy + Math.sin(u) * q]); }
  return o;
};
const disc = (r: number, x = 0, y = 0, n = 40): Pt[] => Array.from({ length: n }, (_, i): Pt => [x + r * Math.cos((i / n) * 6.28319), y + r * Math.sin((i / n) * 6.28319)]);
const strip = (y: (x: number) => number, x0: number, x1: number, bot: number, n = 60): Pt[] => [[x0, bot], ...Array.from({ length: n + 1 }, (_, i): Pt => { const x = x0 + ((x1 - x0) * i) / n; return [x, y(x)]; }), [x1, bot]];
const cut = (w: number, h: number, c: number): Pt[] => [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]];
/** a ridge along x = cx: the card falls off to both sides */
const ridge = (z: number, cx: number, k: number, k2 = k): Plane[] => [[k, 0, z - k * cx], [-k2, 0, z + k2 * cx]];
const ridgeY = (z: number, cy: number, k: number, k2 = k): Plane[] => [[0, k, z - k * cy], [0, -k2, z + k2 * cy]];

// ---------- the hallway ----------
const D = { x: 168, y: 470, w: 250, h: 640 };
const CREAM = { col: "#f1ebdf", col2: "#e9e1d2", core: "#fffdf7" };
const roomPieces = (door: boolean): Piece[] => {
  const p: Piece[] = [{ poly: rect(-20, -20, 1120, 1960), z: -98, col: "#dbe2c4", col2: "#d2dab8", crumple: 2.2, facet: 250, grain: 0.7, seed: 1.2 }];
  for (let i = 0; i < 9; i++) p.push({ poly: rect(i * 122 + 4, -20, 63, 1140), z: -94, col: "#eaeeda", col2: "#e2e8cf", core: "#fbfcf3", rag: 0.9, torn: 1.8, crumple: 1.8, facet: 190, seed: 2.3 + i * 1.7 });
  // floor: four long sheets, each a little nearer
  [1112, 1192, 1286, 1410].forEach((y, i) => p.push({ poly: rect(-20, y, 1120, 560), z: -88 + i * 6, col: ["#b9cb90", "#aec384", "#b5c88b", "#abc080"][i], col2: ["#afc285", "#a4ba79", "#abc081", "#a1b776"][i], core: "#e6eecf", rag: 1.6, torn: 4, crumple: 2.2, facet: 170, seed: 14.5 + i * 2.1 }));
  p.push({ poly: rect(-20, 1086, 1120, 48), z: -78, planes: ridgeY(-78, 1102, 0.1, 0.35), ...CREAM, rag: 1, torn: 2.4, crumple: 1.6, facet: 150, seed: 22.4 });
  if (door) {
    p.push({ poly: soft(D.x - 30, D.y - 32, D.w + 60, D.h + 38, [18, 18, 2, 2]), z: -72, rise: [0.6, 9], ...CREAM, rag: 1.1, torn: 2.8, crumple: 1.8, facet: 120, seed: 25.1 });
    p.push({ poly: rect(D.x - 4, D.y - 4, D.w + 8, D.h + 14), z: -92, col: "#c9b7a4", col2: "#bda992", rag: 0.6, crumple: 1, seed: 26.6 });
  }
  return p;
};
/** window light that wanders over the wall with the hour */
const windowLight = (m: M, h: number, wide: boolean): Piece[] => {
  const eve = sm(14, 17.5, h), v = wide ? 0.42 : mix(0.5, 0.3, eve), o = wide ? at(480, 620, 0.95) : at(520 + (h - 12.5) * 26, 190 + Math.abs(h - 12.5) * 9, 0.95);
  return put(join(m, o), [[0, 0], [176, 0], [0, 236], [176, 236]].map(([x, y]): Piece => ({ poly: rect(x, y, 158, 216).map(([a, b]): Pt => [a - 0.1 * b, b + 0.34 * a]), z: 0, veil: v, soft: 7, rag: 0.3, col: "#fffaf0", seed: 30 })));
};
/** open 0 shut … 0.52 open; rage = orange line of light under the shut door */
const doorPieces = (m: M, open: number, rage: number): Piece[] => {
  const { x, y, w, h } = D, H = h - 6, a = open * 1.12, W2 = w * Math.cos(a), far = 1 - 0.17 * Math.sin(a), lit = Math.max(0.4 + rage * 0.6, clamp(open * 1.8)), glow = cmix("#ffe6d3", "#e8742f", rage);
  const P = (px: number, py: number): Pt => { const u = px / w, s = mix(1, far, u); return [x + u * W2, y + H * (1 - s) * 0.42 + py * s]; };
  const q = (px: number, py: number, pw: number, ph: number): Pt[] => [P(px, py), P(px + pw / 2, py), P(px + pw, py), P(px + pw, py + ph / 2), P(px + pw, py + ph), P(px + pw / 2, py + ph), P(px, py + ph), P(px, py + ph / 2)];
  const sl = -0.26 * Math.sin(a), pl = (z: number): Plane[] => [[sl, 0, z - sl * x]], tone = (c: string) => cmix(c, "#dcb79f", 0.55 * open), at0 = { o: [x, y] as Pt, a: 0, s: 1 };
  const out: Piece[] = [];
  // light on the floor: a thin line when shut, a warm carpet when open
  const len = mix(70 + rage * 40, 330, clamp(open * 1.15)), sp = mix(46, 150, open), y0 = y + h;
  out.push({ poly: [[x, y0 - 6], [x + mix(w, w * 0.96, open), y0 - 6], [x + w + sp * 1.5, y0 + len], [x - sp * 0.4, y0 + len]], z: 0, veil: 0.92 * lit, soft: 16, fade: [pt(m, [0, y0])[1], pt(m, [0, y0 + len])[1]], rag: 0.3, col: glow, seed: 31 });
  if (open > 0.003) {
    out.push({ poly: rect(x, y, w, h), z: -90, planes: [[0.05, 0, -90 - 0.05 * x]], col: "#fbdac3", col2: "#f8cbad", rag: 0.4, crumple: 1.2, facet: 160, seed: 32.2 });
    out.push({ poly: rect(x + 120, y, 130, h), z: 0, veil: 0.55, soft: 60, rag: 0.3, col: "#fff4ea", seed: 33 });
  } else out.push({ poly: rect(x, y + h - 12, w, 12), z: -88, col: cmix("#e9cdb6", "#f0772c", rage), rag: 0.3, crumple: 0.4, seed: 33.5 });
  out.push({ poly: q(0, 0, w, H - 6), z: -74, planes: pl(-74), col: tone("#f3ede2"), col2: tone("#ebe3d5"), core: "#fffdf7", rag: 0.9, torn: 1.8, crumple: 1.6, facet: 130, seed: 34.1, at: at0 });
  for (const [i, [py, ph]] of [[38, 250], [330, H - 330 - 48]].entries()) {
    out.push({ poly: q(32, py, w - 64, ph), z: -83, planes: pl(-83), col: tone("#ddd8c5"), col2: tone("#d5cfba"), rag: 0.7, crumple: 1, facet: 90, seed: 35.3 + i, at: at0 });
    out.push({ poly: q(50, py + 18, w - 100, ph - 36), z: -75, planes: pl(-75), col: tone("#f1ebdf"), col2: tone("#e8e0d1"), core: "#fffdf7", rag: 0.8, torn: 1.6, crumple: 1.5, facet: 100, seed: 37.7 + i, at: at0 });
  }
  const k = P(w - 24, 316); out.push({ poly: disc(14, k[0], k[1], 18), z: -58, rise: [1.1, 9], col: OR, col2: OR2, rag: 0.4, crumple: 0.4, grain: 0.6, seed: 39.4 });
  return put(m, out);
};
const pictureBase: Piece[] = [
  { poly: rect(-98, -82, 196, 164), z: 0, rise: [0.7, 8], col: "#dd8450", col2: "#d2743c", core: "#fbdcc6", rag: 1, torn: 2.4, crumple: 1.6, facet: 70, seed: 41.2 },
  { poly: rect(-78, -62, 156, 124), z: -7, col: "#f3ede1", col2: "#ebe3d4", rag: 0.6, crumple: 1, facet: 70, seed: 42.5 },
  { poly: strip((x) => 14 + 14 * Math.sin(x / 34 + 0.8), -78, 78, 62, 16), z: -5, col: "#b9cd8c", col2: "#adc37e", core: "#eef4dd", rag: 0.8, torn: 2.4, crumple: 1, facet: 50, seed: 43.7 },
  { poly: rect(-22, -4, 50, 46), z: -2, planes: ridge(-2, 12, 0.12), ...CREAM, rag: 0.6, torn: 1.4, crumple: 0.8, facet: 40, seed: 44.4 },
  { poly: [[-34, 2], [4, -34], [40, 2]], z: 2, planes: ridge(2, 6, 0.2), col: OR, col2: OR2, core: "#fbdcc6", rag: 0.6, torn: 1.4, crumple: 0.8, facet: 40, seed: 45.9 },
  { poly: strip((x) => 40 + 7 * Math.sin(x / 30 + 3), -78, 78, 62, 16), z: 0, col: "#8fae58", col2: "#83a34c", core: "#e3edcb", rag: 0.8, torn: 2.2, crumple: 1, facet: 50, seed: 46.8 },
];
const bagBase: Piece[] = (() => {
  const o = { core: "#fbdcc6", rag: 1, torn: 2.2, crumple: 1.8, facet: 60 }, A = { col: "#dc8c5c", col2: "#d07c4b" }, B2 = { col: "#d27845", col2: "#c46a38" }, L = { col: "#e6a67c", col2: "#dd976a" };
  const strap: Pt[] = [...Array.from({ length: 13 }, (_, i): Pt => { const u = Math.PI * (1 + i / 12); return [36 * Math.cos(u), -200 + 40 * Math.sin(u)]; }), ...Array.from({ length: 13 }, (_, i): Pt => { const u = Math.PI * (2 - i / 12); return [21 * Math.cos(u), -200 + 24 * Math.sin(u)]; })];
  const flap: Pt[] = [...soft(-91, -203, 182, 90, [64, 64, 0, 0]).filter(([, y]) => y < -115), [92, -136], [84, -110], [58, -92], [20, -84], [-20, -84], [-58, -92], [-84, -110], [-92, -136]];
  return [
    { poly: strap, z: -6, rise: [0.8, 6], ...B2, ...o, torn: 1.4, seed: 51.1 },
    { poly: soft(-114, -94, 46, 90, [20, 6, 10, 20]), z: 0, rise: [0.6, 12], ...B2, ...o, seed: 52.4 },
    { poly: soft(68, -94, 46, 90, [6, 20, 20, 10]), z: 0, rise: [0.6, 12], ...B2, ...o, seed: 53.6 },
    { poly: soft(-90, -203, 180, 203, [64, 64, 26, 26]), z: 12, planes: [...ridge(12, 0, 0.09), [0, 0.8, 12 + 0.8 * 170], [0, -0.7, 12 - 0.7 * 24]], ...A, ...o, seed: 54.9 },
    { poly: soft(-64, -90, 128, 74, 16), z: 20, planes: ridge(20, 0, 0.1), rise: [0.6, 7], ...L, ...o, seed: 55.3 },
    { poly: flap.sort((p, q) => Math.atan2(p[1] + 144, p[0]) - Math.atan2(q[1] + 144, q[0])), z: 26, planes: [...ridge(26, 0, 0.1), [0, 0.7, 26 + 0.7 * 165]], ...B2, ...o, seed: 56.7 },
    { poly: soft(-13, -104, 26, 42, 8), z: 33, rise: [0.6, 5], ...CREAM, rag: 0.7, torn: 1.4, crumple: 0.8, facet: 30, seed: 57.2 },
  ];
})();

// ---------- clock ----------
const clock = (m: M, h: number, seven: number, prints: Print[]): Piece[] => {
  const face = disc(238, 0, 0, 60), out = put(m, [
    { poly: disc(272, 0, 0, 70), z: 0, rise: [0.75, 15], col: "#da7238", col2: "#cc602a", core: "#fbdcc6", rag: 1.6, torn: 4, crumple: 1.8, facet: 80, seed: 61.4 },
    { poly: face, z: -9, col: "#f4eee3", col2: "#ece4d6", core: "#fffdf8", print: true, rag: 1, torn: 2.4, crumple: 1.7, facet: 110, seed: 62.8 },
  ]);
  prints.push({ m, poly: face, draw: (c) => { c.fillStyle = INK; c.font = `640 52px ${FONT}`; c.textAlign = "center"; for (let i = 1; i <= 12; i++) { const a = (i / 6) * Math.PI - Math.PI / 2; c.fillText(String(i), Math.cos(a) * 186, Math.sin(a) * 186 + 4); } } });
  if (seven > 0.02) {
    const a = (7 / 6) * Math.PI - Math.PI / 2, b = join(m, at(Math.cos(a) * 186, Math.sin(a) * 186, seven)), d = disc(45, 0, 0, 26);
    out.push(...put(b, [{ poly: d, z: 1, rise: [0.8, 7], col: OR, col2: OR2, core: "#fbdcc6", print: true, rag: 0.8, torn: 2, crumple: 1, facet: 40, seed: 63.1 }]));
    prints.push({ m: b, poly: d, draw: (c) => { c.fillStyle = "#fffaf2"; c.font = `640 58px ${FONT}`; c.textAlign = "center"; c.fillText("7", 0, 5); } });
  }
  const hand = (len: number, w: number, z: number, seed: number, col: string, col2: string): Piece => ({ poly: [[-w / 2, 26], [-w / 2, -len + 14], [0, -len], [w / 2, -len + 14], [w / 2, 26]], z, planes: ridge(z, 0, 0.7), col, col2, core: "#e3edcb", rag: 0.5, torn: 1.2, crumple: 0.7, facet: 40, seed });
  out.push(...put(join(m, at(0, 0, 1, ((h % 12) / 12) * Math.PI * 2)), [hand(116, 25, 4, 64.2, "#6b8f3c", "#5f8231")]));
  out.push(...put(join(m, at(0, 0, 1, (h % 1) * Math.PI * 2)), [hand(168, 17, 11, 65.7, "#86a94f", "#799c42")]));
  out.push(...put(m, [{ poly: disc(18, 0, 0, 20), z: 18, rise: [0.9, 8], col: OR, col2: OR2, rag: 0.4, crumple: 0.4, seed: 66.3 }]));
  return out;
};

// ---------- glass ----------
const B = [["#2b7cad", "#236f9e"], ["#3a90c0", "#3082b2"], ["#59a9d2", "#4d9cc6"], ["#86c3e0", "#78b7d6"]], FOAM = "#e9f5fa"; // deepest band first
const G = { x: 540, top: 800, bot: 1322, wt: 222, wb: 168 };
const half = (y: number) => G.wb + ((G.bot - Math.max(y, G.top)) / (G.bot - G.top)) * (G.wt - G.wb);
const cup = (inset: number, top: number, bot: number, r: number): Pt[] => {
  const a = half(top) - inset, b = half(bot - r) - inset, c = (cx: number, a0: number): Pt[] => Array.from({ length: 7 }, (_, i): Pt => { const u = a0 - (i / 6) * (Math.PI / 2); return [cx + r * Math.cos(u), bot - r + r * Math.sin(u)]; });
  return [[G.x - a, top], ...c(G.x - b + r, Math.PI), ...c(G.x + b - r, Math.PI / 2), [G.x + a, top]];
};
const glassBack = (): Piece[] => [
  { poly: cup(2, G.top, G.bot, 40), z: -16, veil: 0.62, rag: 1, col: "#dbe8e8", seed: 71.2 },
  { poly: cup(12, G.top + 2, G.bot - 24, 32), z: 0, veil: 0.5, soft: 46, rag: 0.4, col: "#f4f8f6", seed: 71.9 },
];
const glassFront = (): Piece[] => [
  { poly: [...cup(-3, G.top - 4, G.bot, 44), ...cup(16, G.top - 4, G.bot - 32, 28).reverse()], z: 22, rise: [0.85, 8], col: "#f6f1e8", col2: "#ede6d9", core: "#fffefa", rag: 1.5, torn: 3.6, crumple: 1.6, facet: 70, seed: 73.4 },
  { poly: [[G.x - 180, 846], [G.x - 136, 846], [G.x - 106, 1236], [G.x - 134, 1252]], z: 0, veil: 0.24, soft: 3, rag: 1, col: "#ffffff", seed: 74.1 },
];

const small = { rag: 0.6, torn: 1.4, crumple: 0.8, facet: 34, grain: 0.7 };
const line = (x: number, y: number, w: number, h: number, col: string, z: number, seed: number): Piece => ({ poly: rect(x, y, w, h), z, col, rag: 0.25, crumple: 0, grain: 0.3, cast: false, seed });
const ICONS: Piece[][] = [
  [ // badly slept
    { poly: [...Array.from({ length: 24 }, (_, i): Pt => { const u = 0.62 + (i / 23) * 3.68; return [40 * Math.cos(u), 40 * Math.sin(u)]; }), ...Array.from({ length: 12 }, (_, i): Pt => { const k = (i + 1) / 13, a: Pt = [-16, -36.6], b: Pt = [32.5, 23.2]; const c: Pt = [-26, 24], q = 1 - k; return [q * q * a[0] + 2 * q * k * c[0] + k * k * b[0], q * q * a[1] + 2 * q * k * c[1] + k * k * b[1]]; })], z: 7, rise: [0.6, 5], ...CREAM, ...small, seed: 81.1 },
    ...([[34, -22, 7], [12, -10, 4.6], [52, -2, 4.6]] as const).map(([x, y, r], i): Piece => ({ poly: disc(r, x, y, 12), z: 5, rise: [0.8, 3], col: "#eda878", col2: "#e59a66", rag: 0.3, crumple: 0.2, seed: 82.2 + i })),
  ],
  [ // the test
    { poly: rect(-33, -42, 66, 84), z: 7, planes: ridgeY(7, 2, 0.08), ...CREAM, ...small, seed: 83.3 },
    line(-22, -31, 30, 6, "#d2652a", 7.6, 84), ...[0, 1, 2, 3, 4].map((i) => line(-22, -15 + i * 10.6, i === 4 ? 26 : 44, 3.6, "#8fb6cb", 7.6, 85 + i)),
  ],
  [ // the friend is silent
    { poly: soft(-25, -44, 50, 88, 10), z: 8, rise: [0.7, 5], col: "#dd7a3f", col2: "#d06a30", core: "#fbdcc6", ...small, seed: 86.6 },
    { poly: soft(-18, -34, 36, 66, 4), z: 6, col: "#f8e3d5", col2: "#f3d8c6", rag: 0.4, crumple: 0.5, seed: 87.1 },
    { poly: soft(-13, -27, 23, 14, 6), z: 8.5, col: "#fffaf3", rag: 0.3, crumple: 0.2, seed: 87.6 }, { poly: soft(-9, -8, 23, 14, 6), z: 8.5, col: "#eda878", rag: 0.3, crumple: 0.2, seed: 88.2 },
  ],
  [ // nothing eaten
    { poly: disc(44, 0, 0, 34), z: 7, rise: [0.5, 5], ...CREAM, ...small, seed: 89.3 }, { poly: disc(28, 0, 0, 26), z: 3.5, col: "#eae4d8", col2: "#e2dbcc", rag: 0.4, crumple: 0.6, seed: 90.1 },
    { poly: soft(56, -40, 9, 80, 4), z: 5, ...CREAM, rag: 0.3, crumple: 0.3, seed: 91 },
    { poly: [[-71, -40], [-67, -40], [-66.5, -24], [-63.5, -24], [-63, -40], [-59, -40], [-58.5, -24], [-55.5, -24], [-55, -40], [-51, -40], [-51, -16], [-56, -9], [-56, 40], [-65, 40], [-65, -9], [-71, -16]], z: 5, ...CREAM, rag: 0.3, crumple: 0.3, seed: 92 },
  ],
];
const REST: [number, number, number][] = [[-50, 1222, 0], [74, 1104, -0.1], [-84, 984, 0.13], [58, 864, 0]];

type Water = { lev: number[]; dome: number; amp: number; t: number; sink: number[]; pulse?: number[]; still?: boolean };
/** paper water: the newest band is the sheet furthest back */
const water = (w: Water): Piece[] => {
  const out: Piece[] = [];
  for (let i = 3; i >= 0; i--) {
    const y = w.lev[i]; if (y >= G.bot - 36) continue;
    const top = i === 3 && w.dome > 0, am = 3 + w.amp * (top ? 7 : 11), a = half(y) - 11, n = 40, z = -9 + (3 - i) * 5, P: Pt[] = [];
    for (let k = 0; k <= n; k++) {
      const x = -a + (2 * a * k) / n, u = Math.abs(x) / a, calm = 9 * Math.sin(x / 62 + i * 2.1) + 4 * Math.sin(x / 27 + i), run = Math.sin(x / 48 - w.t * 5.2 + i * 1.7) * 0.6 + Math.cos(x / 31 + w.t * 6.4 + i) * 0.4;
      P.push([G.x + x, Math.min(G.bot - 40, y - (top ? w.dome * (1 - u ** 3.2) : 0) + calm * (top ? 1 - clamp(w.dome / 20) : 1) + run * am * (top ? 1 - u * u : 1))]);
    }
    const c = cup(11, y, G.bot - 24, 34); // sides and round bottom
    out.push({ poly: [...P, ...c.slice(1, -1).reverse()], z, col: B[i][0], col2: B[i][1], core: FOAM, rag: 1.5, torn: 4.5, crumple: 2.4, facet: 84, grain: 0.9, seed: 75.3 + i * 1.9, at: { o: [G.x, y], a: 0, s: 1 } });
    const sk = w.sink[i];
    if (sk > 0) { const [ix, iy, r] = REST[i], pu = w.pulse?.[i] ?? 0; out.push(...put(at(G.x + ix * sk, mix(y + 10, iy, sk) + 3 * Math.sin(w.t * 1.3 + i * 2), 1 + pu * 0.3, r * sk + 0.025 * Math.sin(w.t * 0.9 + i), z, 1), ICONS[i])); }
  }
  return out;
};

// ---------- drop and speech bubble (both star-shaped, so one can turn into the other) ----------
const N = 120, DX = 540, DY = 505;
const radial = (path: Path2D) => {
  const c = document.createElement("canvas").getContext("2d")!;
  return Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2; let lo = 0, hi = 900; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; c.isPointInPath(path, Math.cos(a) * m, Math.sin(a) * m) ? (lo = m) : (hi = m); } return lo; });
};
let shapes: { drop: number[]; bub: number[]; wide: number[] } | null = null;
const getShapes = () => (shapes ??= {
  drop: radial(dropPath(0, 0, 186, -291)),
  bub: radial((() => { const p = new Path2D(); p.addPath(rr(-222, -146, 444, 292, 118)); p.moveTo(20, 130); p.lineTo(120, 110); p.lineTo(104, 214); p.closePath(); return p; })()),
  wide: radial((() => { const p = new Path2D(); p.addPath(rr(-312, -168, 624, 336, 128)); p.moveTo(-190, 150); p.lineTo(-80, 150); p.lineTo(-196, 246); p.closePath(); return p; })()),
});
const star = (r: number[], inset: number): Pt[] => r.map((v, i): Pt => { const a = (i / N) * Math.PI * 2, q = Math.max(0, v - inset); return [Math.cos(a) * q, Math.sin(a) * q]; });
const drip = (n = 26): Pt[] => star(getShapes().drop, 0).filter((_, i) => i % Math.round(N / n) === 0);
type Say = { rows: string[]; size: number; lead: number; col: string; dy?: number; alpha?: number };
/** m: 0 bubble, 1 drop */
const blob = (q: M, m: number, prints: Print[], say?: Say, wide = false): Piece[] => {
  if (q.s <= 0.01) return [];
  const S = getShapes(), r = (wide ? S.wide : S.bub).map((v, i) => mix(v, S.drop[i], m)), inner = star(r, 15), k = 0.13 * m;
  const out: Piece[] = [
    { poly: star(r, 0), z: 0, col: cmix("#fbf4e9", "#9fd0e6", m), col2: cmix("#f3eadc", "#8fc5df", m), core: cmix("#fffdf8", FOAM, m), rag: 1.8, torn: 4.4, crumple: 1.8, facet: 80, seed: 101.3 },
    { poly: inner, z: 9, planes: m > 0.02 ? [...ridge(9 + 12 * m, -30 * m, k, k * 1.5), [0.02, -k * 1.2, 9 + 16 * m]] : undefined, rise: [0.6, mix(4, 9, m)], col: cmix("#fbf6ed", "#3d92c1", m), col2: cmix("#f4ecdf", "#3083b3", m), core: cmix("#fffdf8", FOAM, m), print: true, rag: 1.3, torn: 2.6, crumple: 1.8, facet: 90, seed: 102.7 },
  ];
  if (say) prints.push({ m: q, poly: inner, draw: (c) => { c.globalAlpha = say.alpha ?? 1; c.fillStyle = say.col; c.font = `640 ${say.size}px ${FONT}`; (c as unknown as { letterSpacing: string }).letterSpacing = `${-say.size * 0.015}px`; c.textAlign = "center"; say.rows.forEach((l, i) => c.fillText(l, 0, (i - (say.rows.length - 1) / 2) * say.lead + (say.dy ?? 0))); } });
  if (m > 0.6) { const h: Pt[] = [[-120, 58], [-112, 88], [-92, 116], [-64, 136], [-32, 145], [-62, 122], [-86, 96], [-104, 70]]; out.push({ poly: h, z: 13, col: "#a9d6ea", col2: "#9bcce3", rag: 0.6, crumple: 0.4, veil: 0.75 * ((m - 0.6) / 0.4), soft: 2, seed: 103.9 }); }
  return put(q, out);
};

// ---------- spill ----------
const spray = (hit: number, t: number, y0: number, n: number, pow: number, seed: number): Piece[] => {
  const s = t - hit, out: Piece[] = []; if (s < 0 || s > 1.1) return out;
  const r = rng(seed), floor = pow > 1 ? G.bot - 20 : y0 + 30; // drops end on the water, or on the table
  for (let i = 0; i < n; i++) {
    const d = clamp((i / (n - 1) - 0.5) * 2 + (r() - 0.5) * 0.7, -1, 1), vx = d * (160 + r() * 420) * pow, vy = -(300 + r() ** 1.6 * 640) * pow * (1.15 - 0.35 * Math.abs(d)), z = (0.055 + r() ** 2.2 * 0.19) * (pow > 1 ? 1.13 : 0.6);
    const y = y0 + vy * s + 900 * s * s, lim = half(clamp(y, G.top, G.bot)) - 42, dx = d * 120 + vx * s, x = G.x + (pow > 1 ? dx : lim * Math.tanh((dx * 0.6) / lim)), a = Math.atan2(vy + 1800 * s, vx);
    const k = z * sm(0, 0.08, s) * (1 - sm(0.8, 1.1, s)) * (vy + 1800 * s > 0 ? 1 - sm(floor - 45, floor, y) : 1);
    if (k >= 0.008) out.push(...put(at(x, y, k, a + Math.PI * 1.5, 30, 1), [{ poly: drip(), z: 0, rise: [0.5, 60 * k + 3], col: B[i % 3 ? 2 : 3][0], col2: B[i % 3 ? 2 : 3][1], core: FOAM, rag: 2, torn: 8, crumple: 0.5, seed: 111 + i }]));
  }
  return out;
};
const STREAMS: [number, number, number, number][] = [[-1.0, 40, 0, 1], [1.0, 40, 0.1, 1], [-0.8, 32, 0.16, 0.9], [0.83, 38, 0.05, 1], [0.58, 24, 0.34, 0.3]];
const puddle = (k: number, t: number): Piece[] => k < 0.01 ? [] : [[1, 0], [0.72, 1]].map(([f, i]): Piece => ({
  poly: Array.from({ length: 80 }, (_, j): Pt => { const a = (j / 80) * Math.PI * 2, w = 1 + 0.07 * Math.sin(a * 3 + 0.7 + i) + 0.05 * Math.sin(a * 5 + 2.1) + 0.012 * Math.sin(a * 4 + t * 1.6), co = Math.cos(a), si = Math.sin(a); return [G.x + 18 + Math.sign(co) * Math.abs(co) ** 0.72 * 352 * k * f * w, G.bot - 8 + Math.sign(si) * Math.abs(si) ** 0.8 * 44 * k * f * w]; }),
  z: -19 + i * 3, col: B[2 + i][0], col2: B[2 + i][1], core: FOAM, rag: 1.4, torn: 4, crumple: 1.6, facet: 80, seed: 121.4 + i, at: { o: [G.x, G.bot], a: 0, s: 1 },
}));
const streams = (t: number): Piece[] => STREAMS.flatMap(([u, w, dl, len], i): Piece[] => {
  const head = eo(t, E.landLast + 0.12 + dl, 1.15) * len, tail = io(t, E.nein - 0.9 + dl * 2, 1.5);
  if (head <= 0.01 || tail >= 0.99) return [];
  const y0 = G.top - 8, y1 = mix(y0, G.bot - 6, head), yt = mix(y0, y1, tail), n = 34, L: Pt[] = [], R: Pt[] = [];
  const X = (y: number) => G.x + u * (half(y) + (Math.abs(u) > 0.9 ? 5 : 0)) + 5 * Math.sin(y / 52 + i * 2), e = y1 - 14;
  if (e - yt < 6) return [];
  for (let k = 0; k <= n; k++) { const y = mix(yt, e, k / n), ww = (w / 2) * (0.72 + 0.28 * Math.sin(y / 74 + i)) * (1 + 0.35 * sm(y1 - 50, y1 - 18, y)) * (k ? 1 : tail > 0 ? 0.3 : 1.4); L.push([X(y) - ww, y]); R.push([X(y) + ww, y]); }
  const we = R[n][0] - X(e), tip: Pt[] = [0.25, 0.5, 0.75].map((k): Pt => [X(e) + we * Math.cos(Math.PI * k), e + we * 1.1 * Math.sin(Math.PI * k)]);
  return [{ poly: [...L, ...tip.reverse(), ...R.reverse()], z: 32, rise: [0.6, 9], col: B[i % 2 ? 2 : 3][0], col2: B[i % 2 ? 2 : 3][1], core: FOAM, rag: 1.1, torn: 2.6, crumple: 1.4, facet: 60, seed: 131.2 + i, at: { o: [G.x, G.top], a: 0, s: 1 } }];
});

// ---------- in front ----------
/** the two wavy sheets that carry the words, as in v78 */
const wavePieces = (): Piece[] => [
  { poly: strip((x) => 1348 + 13 * Math.sin(x / 118 + 2.5), -20, 1100, 1940), z: 6, col: "#e6bfa6", col2: "#dcae93", core: "#fdf0e6", rag: 2.2, torn: 6, crumple: 2.4, facet: 110, seed: 80.2 },
  { poly: strip((x) => 1388 + 15 * Math.sin(x / 132 + 0.3), -20, 1100, 1940), z: 16, col: "#f4efe8", col2: "#eee8df", core: "#fffefb", rag: 2.4, torn: 8, crumple: 1.7, facet: 150, grain: 0.8, seed: 81.7 },
];
const ring = (l: number, t: number, r: number, b: number, seed: number): Pt[] => {
  const cx = (l + r) / 2, cy = (t + b) / 2, a = (r - l) / 2, d = (b - t) / 2, n = 120, q = 2 / 6.2;
  return Array.from({ length: n }, (_, i): Pt => { const u = (i / n) * Math.PI * 2, co = Math.cos(u), si = Math.sin(u), w = 1 + 0.010 * Math.sin(u * 3 + seed) + 0.007 * Math.sin(u * 5 + seed * 1.4) + 0.003 * Math.sin(u * 9 + seed * 2); return [cx + Math.sign(co) * Math.abs(co) ** q * a * w, cy + Math.sign(si) * Math.abs(si) ** q * d * w]; });
};
/** the green tunnel of the series; its edge follows the stress */
const framePieces = (m: M, k: number): Piece[] => ([
  [ring(76, 100, 1004, 1700, 0.4), 26, "#bfd49b", "#b2c98b", "#e9f0d3", 84.1, 1, 96],
  [ring(48, 68, 1032, 1746, 0.75), 40, "#a2c36f", "#95b760", "#d8e6b8", 86.9, 0.9, 96],
  [ring(20, 34, 1060, 1794, 1.1), 54, "#8bae58", "#7ea04b", "#c8dca2", 88.4, 0.8, 1e5],
] as [Pt[], number, string, string, string, number, number, number][]).map(([poly, z, col, col2, core, seed, f, cover], i) => ({ poly, sdf: `ring${i}`, at: { o: [m.x, m.y] as Pt, a: 0, s: m.s }, tear: 0.72 * k * f, cover, inv: true, z, col, col2, core: cmix(core, "#f8f8ec", 0.6 * k), rag: mix(0.8, 1.7, k), torn: mix(2.4, 3.6, k), crumple: 2.2, facet: 130, seed }));

// ---------- state ----------
/** the door is thrown shut: it gathers speed until it hits the frame, and springs back a finger's width once */
const doorOpen = (t: number) => {
  const s = t - E.slam;
  if (s < 0) return 1 - lp(t, E.slam - 0.4, 0.4) ** 3.2;
  return 0.035 * Math.sin(clamp(s / 0.13) * Math.PI) + 0.52 * io(t, E.open, 1.25);
};
/** what hangs on the wall answers the blow, and settles */
const jolt = (t: number, late = 0) => { const s = t - E.slam - late; return s <= 0 ? 0 : Math.exp(-s * 6) * Math.sin(s * 21); };
/** 0 calm … 1 overwhelmed: follows the story, drives the tears of the frame and a little of the light */
export const stressAt = (t: number) => {
  let k = 0.06;
  const to = (a: number, d: number, v: number) => { k = mix(k, v, io(t, a, d)); };
  to(E.bubble1, 0.8, 0.2); to(E.slam - 0.03, 0.4, 0.8); to(E.rewind[0], E.rewind[1] - E.rewind[0], 0);
  to(E.land0, 1, 0.12); E.drops.forEach((d, i) => to(d.land - 0.05, 1, [0.32, 0.5, 0.68, 0.84][i]));
  to(E.landLast - 0.05, 0.8, 1); to(E.nein - 0.3, 2.2, 0.62); to(E.wait, 2.6, 0.22); to(E.open, 1.6, 0.05); to(E.still, 1.2, 0);
  return k;
};
const levels = (t: number): Water => {
  const base = 1300, rest = [1164, 1046, 926, 812], lev = [base, base, base, base];
  lev[0] = mix(base, 1246, eo(t, E.land0, 0.7));
  E.drops.forEach((d, i) => { const from = i ? lev[i - 1] : lev[0]; lev[i] = t < d.land ? (i ? from + 40 : lev[0]) : mix(i ? from + 24 : 1246, rest[i], eo(t, d.land, 0.85)); });
  const full = eo(t, E.drops[3].land + 0.15, 0.9);
  lev[3] = t >= E.drops[3].land ? mix(lev[3], G.top + 6, full) : lev[3];
  let dome = 38 * full; const s = t - E.landLast;
  if (s > 0) dome = mix(38 + 74 * Math.sin(Math.min(1, s / 0.5) * Math.PI) * Math.exp(-s * 0.6), 30, sm(0.4, 1.4, s));
  const calm = io(t, E.nein - 0.3, 1.6); dome *= 1 - calm; lev[3] = mix(lev[3], 822, calm);
  return { lev, dome, amp: restless(t), t, sink: E.drops.map((d) => eo(t, d.land + 0.02, 1)), pulse: [36.12, 36.4, 36.68, 37.0].map((a) => Math.sin(lp(t, a, 0.55) * Math.PI)) };
};
/** slow camera around the line where the table meets the words, so the words never move */
const camAt = (t: number) => {
  let z = 1.02, x = 540;
  const to = (a: number, d: number, Z: number, X: number) => { const k = io(t, a, d); z = mix(z, Z, k); x = mix(x, X, k); };
  to(0, 5, 1.06, 525); to(5.2, 2.6, 1.1, 470); to(7.9, 1.6, 1.0, 540); to(12.4, 12, 1.04, 540); to(E.brim - 0.1, 1.5, 1.09, 540); to(E.unseen - 0.1, 1.2, 1.05, 555); to(E.back, 1.1, 1.0, 540);
  to(E.landLast, 3.2, 1.06, 540); to(E.nein - 0.2, 1.4, 1.0, 540); to(E.wait, 1.8, 1.05, 510); to(E.knocks[0] - 0.5, 1.7, 1.09, 470); to(E.still - 0.1, 0.8, 1.11, 480);
  if (t >= E.wide) { z = mix(1.26, 1.0, io(t, E.wide + 0.02, 2.7)); x = 540; }
  return { z, x };
};
const camM = (m: { z: number; x: number }, d: number): M => { const s = 1 + (m.z - 1) * d, x = 540 + (m.x - 540) * d; return { ...M0, x: 540 - x * s, y: 1340 * (1 - s), s }; };
/** glasses of the last picture: x, base y, scale, how full (0..1) */
const MANY: [number, number, number, number][] = [[196, 1046, 0.4, 0.55], [425, 1040, 0.4, 0.95], [655, 1040, 0.4, 0.25], [884, 1046, 0.4, 0.8], [214, 1300, 0.55, 0.3], [866, 1300, 0.55, 1.0], [540, 1314, 0.62, 0.68]];
const fillOf = (f: number, t: number, i: number): Water => { const top = mix(1290, 806, f); return { lev: [0.25, 0.5, 0.75, 1].map((q) => mix(1290, top, q)), dome: f >= 1 ? 34 : 0, amp: 0.05, t: t * 0.6 + i * 3, sink: [0, 0, 0, 0] }; };
const neinAt = (t: number) => { const k = io(t, E.wait - 0.1, 0.9); return { s: eo(t, E.nein, 0.42) * mix(0.98, 0.62, k) * (1 - io(t, E.frage - 0.5, 0.45)), x: mix(540, 700, k), y: mix(505, 350, k) }; };
const frageAt = (t: number) => eo(t, E.frage, 0.45) * (1 - io(t, E.still + 0.05, 0.4));
const JN = ["„Jetzt", "nicht.“"];

const scene = (t: number) => {
  const m = camAt(t), wide = t >= E.wide, h = hourAt(t), back = camM(m, 0.82), stage = camM(m, 1), prints: Print[] = [], a: Piece[] = [], sheets: Piece[] = [];
  const table = wide ? 1 : clamp(win(t, E.glassIn - 0.1, E.unseen, 0.9, 0.9) + io(t, E.back, 0.9) * (1 - io(t, E.wide - 0.4, 0.2))), up = eo(t, E.still, 0.7);
  a.push(...windowLight(back, h, wide));
  if (!wide) {
    a.push(...doorPieces(back, doorOpen(t), win(t, 5.7, 8.0, 0.7, 0.8) * 0.95 + 0.35 * win(t, E.landLast + 0.6, E.nein, 0.8, 1.4)));
    a.push(...put(join(back, at(832, 640, 1, 0.13 * pictureTilt(t), -68, 1)), pictureBase));
    a.push(...put(join(back, at(842, 1186 - 9 * Math.max(0, jolt(t, 0.01)), 1.12, 0.05 + 0.02 * jolt(t, 0.03), -66, 1)), bagBase));
    // the clock hangs above the door and steps forward to turn back the day
    const f = win(t, E.clockIn, E.glassIn - 0.15, 0.85, 0.8), c = join(f > 0 ? stage : back, at(mix(293, 540, f), mix(330, 690, f), mix(0.285, 1.16, f), 0.05 * jolt(t, 0.02), mix(-70, -2, f), mix(0.6, 1, f)));
    a.push(...clock(c, h, eo(t, E.rewind[1] - 0.12, 0.35) * (1 - io(t, E.glassIn + 0.1, 0.5)), prints));
  }
  // table: one warm card
  const topY = wide ? 985 : 1262;
  if (table > 0.002) a.push(...put(join(stage, at(0, (1 - table) * 260)), [{ poly: strip((x) => topY + 3 * Math.sin(x / 190 + 1), -120, 1200, 1480, 24), z: -24, planes: [[0, 0, -24], [0, 0.5, -30 - 0.5 * topY]], col: "#ecd9c6", col2: "#e4cdb7", core: "#fdf4ea", rag: 1.8, torn: 5, crumple: 2.2, facet: 150, seed: 28.8, at: { o: [0, topY], a: 0, s: 1 } }]));
  const low = -44 * up; // under the rising sheets of water everything sinks back
  if (wide) MANY.forEach(([x, y, s, f], i) => { a.push(...put(join(stage, at(x - G.x * s, y - G.bot * s, s, 0, i < 4 ? -8 : 0, 0.8)), [...glassBack(), ...water(fillOf(f, t, i)), ...glassFront()])); });
  else if (t > E.glassIn - 0.2) {
    // in the unseen moment the glass stands small on the floor, between door and school bag
    const u = win(t, E.unseen, E.back, 0.95, 0.95), rise = (1 - eo(t, E.glassIn, 1.05)) * 760, s = mix(1, 0.36, u), g = join(stage, at(mix(540, 610, u) - G.x * s, mix(G.bot, 1212, u) + rise - G.bot * s, s, 0, -52 * u + low, mix(1, 0.5, u)));
    const p: Piece[] = [...puddle(eo(t, E.landLast + 0.75, 2.1) * (1 - io(t, E.nein + 0.6, 2.8)), t), ...glassBack()], surf = (i: number) => (i < 0 ? 1270 : [1240, 1160, 1040, 920][i]);
    const inG: Print[] = [];
    // drops fall behind the water sheets
    const fallDrop = (inn: number, fall: number, land: number, r: number, i: number) => {
      if (t < inn || t > land + 0.1) return;
      const g0 = eo(t, inn, 0.55), k = ei(t, fall, land - fall), hang = 5 * Math.sin((t - inn) * 2.2) * (1 - k), y = mix(214 + 291 * r * g0, mix(DY, surf(i) + 40, k), k > 0 ? 1 : g0) + hang, dz = mix(26, -26, sm(0.55, 1, k)), s2 = r * g0 * mix(1, 0.46, k);
      const inCup = (l: Piece[]) => l.map((v): Piece => ({ ...v, poly: v.poly.map(([a1, b1]): Pt => [a1, Math.min(b1, G.bot - 38)]) })); // never through the bottom of the glass
      p.push(...inCup(blob(at(DX, y, s2, 0, dz, 1), 1, inG)));
      if (i >= 0) { const z = 2.15 * g0 * mix(1, 0.5, k); if (z > 0.02) p.push(...inCup(put(at(DX, y, z, REST[i][2], dz + 22, 1), ICONS[i]))); }
    };
    fallDrop(E.form0, E.fall0, E.land0, 0.72, -1);
    E.drops.forEach((d, i) => fallDrop(d.in, d.fall, d.land, 0.92, i));
    if (t > E.fallLast && t < E.landLast + 0.16) { const k = ei(t, E.fallLast, E.landLast - E.fallLast + 0.1); p.push(...blob(at(DX, mix(DY, 960, k), mix(1, 0.8, k), 0, mix(26, -26, sm(0.5, 1, k)), 1), 1, inG, { rows: JN, size: 92, lead: 92, col: "#fffaf2" })); }
    p.push(...water(levels(t)), ...glassFront(), ...streams(t), ...spray(E.land0, t, 1250, 4, 0.45, 3));
    E.drops.forEach((d, i) => p.push(...spray(d.land, t, [1240, 1160, 1040, 900][i], 5, 0.7, 10 + i)));
    p.push(...spray(E.landLast + 0.03, t, 770, 9, 1.12, 99));
    // the name of the glass: a tag like the ones in the hand reel
    const lab = win(t, E.label, 15.6, 0.45, 0.4);
    if (lab > 0.02) { const q = at(540, 1050, mix(0.7, 1, lab) * Math.min(1, lab * 1.6), -0.035), c = cut(372, 104, 10); p.push(...put(q, [{ poly: cut(396, 128, 14), z: 34, col: "#fbf3e8", col2: "#f1e5d6", core: "#fffdf8", rag: 2, torn: 4, crumple: 1.6, facet: 70, seed: 105.2 }, { poly: c, z: 41, col: "#6f9640", col2: "#5f8533", core: "#e6efcf", rag: 1.3, torn: 2.2, crumple: 1.8, facet: 60, print: true, seed: 110.4 }])); inG.push({ m: q, poly: c, draw: (x) => { x.fillStyle = "#fffaf2"; x.font = `640 66px ${FONT}`; x.textAlign = "center"; x.fillText("Stressglas", 0, 2); } }); }
    a.push(...put(g, p)); for (const q of inG) prints.push({ ...q, m: join(g, q.m) });
  }
  // speech bubbles stand in front of everything on the stage
  const say = (rows: string[], size: number, dy = -2): Say => ({ rows, size, lead: size * 0.98, col: "#cf5a1c", dy });
  if (t < 8.4) { const s = eo(t, E.bubble1, 0.42), k = io(t, 5.3, 1.0), out = 1 - io(t, 7.9, 0.45); a.push(...blob(join(stage, at(mix(560, 600, k), mix(600, 1010, k), s * mix(1.02, 0.54, k) * out, 0, 32, 1)), 0, prints, say(JN, 104))); }
  if (t >= E.bubble2 && t <= E.fallLast) { const s = eo(t, E.bubble2, 0.42), k = io(t, E.morph[0], E.morph[1] - E.morph[0]); a.push(...blob(join(stage, at(DX, DY + 4 * Math.sin((t - E.bubble2) * 2) * k, s, 0, 26, 1)), k, prints, { rows: JN, size: mix(104, 92, k), lead: mix(102, 92, k), col: cmix("#cf5a1c", "#fffaf2", sm(0.12, 0.42, k)), dy: -2 * (1 - k) })); }
  const nb = neinAt(t); if (nb.s > 0) a.push(...blob(join(stage, at(nb.x, nb.y, nb.s, 0, 32 + low, 1)), 0, prints, say(["„Nein.“"], 116, 0)));
  const fr = frageAt(t); if (fr > 0) a.push(...blob(join(stage, at(505, 385, fr * 0.96, 0, 32 + low, 1)), 0, prints, say(["„Was war", "heute zu viel?“"], 88, -4), true));
  // full sheets of still water carry the key sentence
  if (t > E.still && t < E.wide + 1.1) {
    const calm = 1 - 0.8 * io(t, E.still + 0.6, 1.6);
    [3, 2, 1, 0].forEach((b, i) => {
      const y = mix(2050, 14 + i * 124, eo(t, E.still + i * 0.05, 0.62)) + io(t, E.wide - 0.14 + (3 - i) * 0.05, 0.66) * 2150; if (y > 1900) return;
      sheets.push({ poly: strip((x) => y + calm * (30 * Math.sin(x / 170 + i * 1.8 + t * 0.9) + 11 * Math.sin(x / 66 - t * 1.4 + i)) + 9 * Math.sin(x / 210 + i * 2), -20, 1100, 1960, 56), z: 4 + i * 5, col: B[b][0], col2: B[b][1], core: FOAM, rag: 2.2, torn: 7, crumple: 2.6, facet: 150, seed: 141.6 + i * 2.3, at: { o: [0, y], a: 0, s: 1 } });
    });
  }
  const k = stressAt(t);
  const layers: Layer[] = [
    { key: wide ? "roomW" : "room", pieces: roomPieces(!wide), cam: [back.x, back.y, back.s] },
    a, { key: "wave", pieces: wavePieces() }, ...(sheets.length ? [sheets] : []), framePieces(camM(m, 0.35), k),
  ];
  const far = wide ? 6 : Math.max(mix(62, 10, io(t, E.glassIn - 0.3, 1.6)), 10 + 34 * win(t, E.unseen, E.back, 0.9, 0.9), 10 + 42 * io(t, E.knocks[0] - 0.6, 1.2));
  return { layers, prints, mood: 0.5 * sm(0.45, 1, k), far, h };
};

// ---------- words ----------
let sheetC: HTMLCanvasElement | null = null;
const decal = (prints: Print[]) => {
  const p = (sheetC ??= document.createElement("canvas")); if (p.width !== 2160) { p.width = 2160; p.height = 3840; }
  const c = p.getContext("2d")! as C; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 2160, 3840); c.textBaseline = "middle";
  for (const q of prints) {
    const co = Math.cos(q.m.a) * q.m.s * 2, si = Math.sin(q.m.a) * q.m.s * 2;
    c.save(); c.setTransform(co, si, -si, co, q.m.x * 2, q.m.y * 2);
    c.globalCompositeOperation = "destination-out"; c.beginPath(); q.poly.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); c.fill(); c.globalCompositeOperation = "source-over"; q.draw(c); c.restore();
  }
  return p;
};
type Cap = { i: number; text: string; end: number; size?: number; cy?: number; col?: string; lead?: number; max?: number };
const CAPS: Cap[] = [
  { i: 0, text: "Du hast nur gesagt:", end: 2.6 }, { i: 6, text: "Und die Tür|knallt zu.", end: 5.2 }, { i: 11, text: "So viel Wut für|ein einziges Nein?", end: 8.75 }, { i: 18, text: "Das fing schon|heute Morgen an.", end: 11.05 },
  { i: 24, text: "Jedes Kind hat|ein Stressglas.", end: 13.7 }, { i: 29, text: "Und alles, was es belastet,|ist ein Tropfen.", end: 16.95 }, { i: 37, text: "Schlecht geschlafen.", end: 18.4 }, { i: 39, text: "In Mathe|keine gute Note.", end: 20.5 },
  { i: 44, text: "Der beste Freund redet|nicht mehr mit ihm.", end: 22.92 }, { i: 52, text: "Und seit heute Mittag|nichts gegessen.", end: 25.7 }, { i: 58, text: "Jetzt ist das Glas|randvoll.", end: 27.98 }, { i: 63, text: "Nur sieht das|keiner.", end: 30.15 },
  { i: 67, text: "Dann sagst du:", end: 32.8 }, { i: 72, text: "Der letzte Tropfen.", end: 34.5, size: 96 }, { i: 75, text: "Die Wut gilt nicht dir,|sondern dem ganzen Tag.", end: 37.8 }, { i: 84, text: "Dein Nein|darf bleiben.", end: 40.2 },
  { i: 88, text: "Warte, bis es|ruhiger wird.", end: 42 }, { i: 93, text: "Dann klopf an|und frag:", end: 45.55 },
  { i: 103, text: "Wut ist oft nur|Erschöpfung,|die laut wird.", end: 48.9, size: 134, lead: 146, cy: 850, col: "#fffaf2" },
  { i: 111, text: "Achten wir mehr|darauf, wie voll das|Glas beim anderen|schon ist.", end: 99, size: 94, lead: 103, cy: 500 },
];
/** printed flat on the finished picture, so the navy stays exactly the KiJu navy in every light (as in v78) */
const words = (c: C, t: number) => {
  c.save(); c.textBaseline = "middle"; c.textAlign = "left"; const sp = (v: number) => { (c as unknown as { letterSpacing: string }).letterSpacing = `${v}px`; };
  for (const k of CAPS) {
    const rows = k.text.split("|"); if (t < W[k.i][0] - 0.14 || t > k.end) continue;
    const size = k.size ?? 84, lead = k.lead ?? 94, out = 1 - io(t, k.end - 0.2, 0.2);
    c.font = `640 ${size}px ${FONT}`; sp(-size * 0.02); const f = Math.min(1, (k.max ?? 850) / Math.max(...rows.map((l) => c.measureText(l).width))), sz = size * f; c.font = `640 ${sz}px ${FONT}`; sp(-sz * 0.02); c.fillStyle = k.col ?? INK;
    let n = k.i; rows.forEach((l, j) => { let x = 540 - c.measureText(l).width / 2; const y = (k.cy ?? 1540) + (j - (rows.length - 1) / 2) * lead; for (const w of l.split(" ")) { const e = eo(t, W[n++][0] - 0.12, 0.34); if (e > 0) { c.globalAlpha = Math.min(1, e * 1.5) * out; c.fillText(w, x, y + (1 - e) * 16); } x += c.measureText(`${w} `).width; } });
  }
  c.restore();
};

const drawAt = (c: C, t: number, S: number) => {
  const { layers, prints, mood, far, h } = scene(t);
  // the sun wanders a little with the hour, so the shadows turn back with the clock
  c.globalAlpha = 1; c.drawImage(renderRelief(layers, decal(prints), 1080, 1920, S, { mood, far, sun: [mix(-0.74, -0.5, clamp((h - 7) / 10.5)), -0.56, 0.72] }), 0, 0);
  words(c, t);
};
const Stage: React.FC<{ t: number; ss?: number }> = ({ t, ss = 2 }) => {
  const ref = useRef<HTMLCanvasElement>(null), ok = useFont(), l = io(t, E.logo, 0.8);
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (c && ok) { const a = performance.now(); drawAt(c, t, ss); console.log(`relief ${t.toFixed(2)}: ${Math.round(performance.now() - a)} ms`); } }, [t, ok, ss]);
  return (
    <AbsoluteFill style={{ background: K.g2 }}>
      <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />
      {l > 0 && <Img src={staticFile("v77/logo.svg")} style={{ position: "absolute", left: 420, width: 240, top: 1486, opacity: l, transform: `translateY(${(1 - l) * 12}px)` }} />}
    </AbsoluteFill>
  );
};

/** always silent: voice and mix stay on this PC (finish.ps1 joins them) */
export const V77R_FPS = FPS, V77R_FRAMES = FRAMES;
export const V77R: React.FC<{ silent?: boolean }> = () => <Stage t={useCurrentFrame() / FPS} />;
export const V77RLook: React.FC<{ at?: number; ss?: number }> = ({ at = 0, ss = 2 }) => <Freeze frame={0}><Stage t={at} ss={ss} /></Freeze>;
/** many moments in one picture: at = "3.5_4_4.5" */
export const V77RSheet: React.FC<{ at?: string }> = ({ at = "" }) => {
  const ref = useRef<HTMLCanvasElement>(null), ok = useFont();
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d"); if (!c || !ok) return;
    const one = document.createElement("canvas"); one.width = 1080; one.height = 1920; const o = one.getContext("2d")!;
    String(at).split("_").filter(Boolean).forEach((v, i) => { drawAt(o, Number(v), 1); const x = (i % 6) * 360, y = Math.floor(i / 6) * 640; c.imageSmoothingQuality = "high"; c.drawImage(one, x, y, 360, 640); c.fillStyle = "#fff"; c.fillRect(x, y, 78, 28); c.fillStyle = "#000"; c.font = "22px sans-serif"; c.fillText(v, x + 6, y + 21); });
  }, [ok, at]);
  return <canvas ref={ref} width={2160} height={1920} />;
};
