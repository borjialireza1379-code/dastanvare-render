// The room of v78 in real paper relief: an ordinary living room, few big pale shapes, out of focus behind the hand.
// No window (user, 2026-12-25). In front: the wavy white panel and the green tunnel frame.
import { Piece, Plane, Pt } from "./relief";

const W = 1080, H = 1920;
const ring = (l: number, t: number, r: number, b: number, seed: number): Pt[] => {
  const cx = (l + r) / 2, cy = (t + b) / 2, a = (r - l) / 2, d = (b - t) / 2, n = 120, q = 2 / 6.2;
  return Array.from({ length: n }, (_, i): Pt => {
    const u = (i / n) * Math.PI * 2, co = Math.cos(u), si = Math.sin(u), w = 1 + 0.010 * Math.sin(u * 3 + seed) + 0.007 * Math.sin(u * 5 + seed * 1.4) + 0.003 * Math.sin(u * 9 + seed * 2);
    return [cx + Math.sign(co) * Math.abs(co) ** q * a * w, cy + Math.sign(si) * Math.abs(si) ** q * d * w];
  });
};
const strip = (y: (x: number) => number, x0: number, x1: number, bot: number, n = 60): Pt[] => [[x0, bot], ...Array.from({ length: n + 1 }, (_, i): Pt => { const x = x0 + ((x1 - x0) * i) / n; return [x, y(x)]; }), [x1, bot]];
const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** rectangle with round corners, 5 points each */
const soft = (x: number, y: number, w: number, h: number, r: number, low = r): Pt[] => {
  const o: Pt[] = [], C: [number, number, number, number][] = [[x + w - r, y + r, r, -90], [x + w - low, y + h - low, low, 0], [x + low, y + h - low, low, 90], [x + r, y + r, r, 180]];
  for (const [cx, cy, q, a0] of C) for (let k = 0; k <= 4; k++) { const a = ((a0 + k * 22.5) * Math.PI) / 180; o.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  return o;
};
/** two or three folds across x */
const folds = (z: number, x0: number, x1: number, k: number): Plane[] => [[0, 0, z], [k, 0, z - k * x0], [-k, 0, z + k * x1]];

export const roomPieces = (): Piece[] => {
  const p: Piece[] = [];
  // wall and skirting
  p.push({ poly: rect(-20, -20, W + 40, H + 40), z: -94, col: "#efe9da", col2: "#e8e0ce", crumple: 2.4, facet: 260, grain: 0.7, seed: 1.2 });
  // picture: torn paper hills, tone on tone
  p.push({ poly: rect(116, 566, 190, 236), z: -84, planes: [[0, 0, -84], [0.6, 0, -90 - 0.6 * 116], [-0.6, 0, -90 + 0.6 * 306]], col: "#f7f0e5", col2: "#efe6d8", core: "#fffaf2", rag: 0.9, torn: 1.6, crumple: 1.4, facet: 90, seed: 3.3 });
  p.push({ poly: rect(138, 590, 146, 188), z: -82, col: "#eee6d6", col2: "#e8dfcd", rag: 0.6, crumple: 1, facet: 90, seed: 4.1 });
  p.push({ poly: strip((x) => 700 + 12 * Math.sin(x / 24 + 0.6), 138, 284, 778, 14), z: -80, col: "#dcdcc6", col2: "#d3d4ba", core: "#f4f3e4", rag: 1, torn: 3, crumple: 1.2, facet: 60, seed: 5.2 });
  p.push({ poly: strip((x) => 736 + 9 * Math.sin(x / 19 + 3), 138, 284, 778, 14), z: -78, col: "#cbd0b2", col2: "#c1c7a6", core: "#f1f1de", rag: 1, torn: 3, crumple: 1.2, facet: 60, seed: 6.4 });
  // floor lamp
  p.push({ poly: rect(892, 690, 13, 640), z: -78, planes: folds(-78, 896, 901, 0.8), col: "#d9c6b2", col2: "#ccb7a1", rag: 0.6, crumple: 0.6, seed: 7.3 });
  p.push({ poly: [[836, 548], [962, 548], [1000, 712], [796, 712]], z: -68, planes: folds(-68, 858, 936, 0.34), col: "#f6ebdd", col2: "#eddfce", core: "#fffaf2", rag: 1, torn: 2.4, crumple: 2, facet: 80, seed: 8.6 });
  // sofa in the dusty pink the user chose for the curtains
  const S1 = "#e2c9c2", S2 = "#d9bdb6", c = "#f0ddd7";
  p.push({ poly: soft(150, 868, 780, 520, 62, 8), z: -80, planes: [[0, 0, -80], [0, 0.4, -80 - 0.4 * 900]], col: S1, col2: S2, core: c, rag: 1.6, torn: 3.5, crumple: 3, facet: 130, seed: 10.4 });
  p.push({ poly: soft(176, 900, 362, 420, 44, 8), z: -70, rise: [0.4, 14], col: "#e6cfc8", col2: "#ddc3bc", core: c, rag: 1.4, torn: 2.6, crumple: 3, facet: 110, seed: 11.8 });
  p.push({ poly: soft(542, 900, 362, 420, 44, 8), z: -70, rise: [0.4, 14], col: "#e4ccc5", col2: "#dbc0b9", core: c, rag: 1.4, torn: 2.6, crumple: 3, facet: 110, seed: 12.9 });
  p.push({ poly: soft(66, 1018, 150, 380, 58, 8), z: -52, rise: [0.5, 16], col: S1, col2: S2, core: c, rag: 1.6, torn: 3.2, crumple: 2.6, facet: 90, seed: 14.1 });
  p.push({ poly: soft(864, 1018, 150, 380, 58, 8), z: -52, rise: [0.5, 16], col: S1, col2: S2, core: c, rag: 1.6, torn: 3.2, crumple: 2.6, facet: 90, seed: 15.7 });
  // one cushion
  p.push({ poly: [[742, 1000], [888, 1022], [872, 1172], [722, 1150]], z: -50, rise: [0.5, 16], col: "#ecdccf", col2: "#e4d2c4", core: "#f3e6da", rag: 1.6, torn: 2.8, crumple: 2.6, facet: 70, seed: 17.2 });
  return p;
};

/** the two wavy sheets that carry the words; dy lifts them (opening question) */
export const wavePieces = (dy = 0, dy2 = dy): Piece[] => [
  { poly: strip((x) => dy2 + 1286 + 22 * Math.sin(x / 118 + 2.5), -20, W + 20, H + 20), at: { o: [0, dy2], a: 0, s: 1 }, z: 4, col: "#dcbcb8", col2: "#cda6a3", core: "#fbeee9", rag: 2.4, torn: 7, crumple: 2.4, facet: 110, seed: 80.2 },
  { poly: strip((x) => dy + 1328 + 24 * Math.sin(x / 132 + 0.3), -20, W + 20, H + 20), at: { o: [0, dy], a: 0, s: 1 }, z: 14, col: "#f4efe8", col2: "#eee8df", core: "#fffefb", print: true, rag: 2.4, torn: 8, crumple: 1.7, facet: 150, grain: 0.8, seed: 81.7 },
];
/** the green paper tunnel */
export const framePieces = (): Piece[] => [
  { poly: ring(76, 100, 1004, 1700, 0.4), inv: true, z: 26, col: "#bfd49b", col2: "#b2c98b", core: "#e9f0d3", rag: 1.4, torn: 3.2, crumple: 2.2, facet: 130, seed: 84.1 },
  { poly: ring(48, 68, 1032, 1746, 0.75), inv: true, z: 40, col: "#a2c36f", col2: "#95b760", core: "#d8e6b8", rag: 1.4, torn: 3.2, crumple: 2.2, facet: 130, seed: 86.9 },
  { poly: ring(20, 34, 1060, 1794, 1.1), inv: true, z: 54, col: "#8bae58", col2: "#7ea04b", core: "#c8dca2", rag: 1.4, torn: 3.2, crumple: 2.4, facet: 130, seed: 88.4 },
];
export const frontPieces = (): Piece[] => [...wavePieces(), ...framePieces()];
