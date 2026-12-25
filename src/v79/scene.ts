// The scene of v79 in real paper relief: hills, folded leaves and a swing out of focus, wooden planks, jar and marbles of cut card.
import { rng } from "./base";
import { Marble } from "./jar";
import { Piece, Plane, Pt } from "./relief";

const W = 1080, H = 1920;
/** middle of the jar's base in the picture */
export const JX = 508, JY = 1520;
const JW = 268, JH = 640, RX = JW + 14, RY = 40, LIP = 44;

// ---------- shapes ----------
const pathPts = (d: string, n: number): Pt[] => {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d);
  const L = p.getTotalLength();
  return Array.from({ length: n }, (_, i): Pt => { const q = p.getPointAtLength((L * i) / n); return [q.x, q.y]; });
};
export const strip = (y: (x: number) => number, x0: number, x1: number, bot: number, n = 60): Pt[] => [[x0, bot], ...Array.from({ length: n + 1 }, (_, i): Pt => { const x = x0 + ((x1 - x0) * i) / n; return [x, y(x)]; }), [x1, bot]];
export const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const ring = (l: number, t: number, r: number, b: number, seed: number): Pt[] => {
  const cx = (l + r) / 2, cy = (t + b) / 2, a = (r - l) / 2, d = (b - t) / 2, n = 120, q = 2 / 6.2;
  return Array.from({ length: n }, (_, i): Pt => {
    const u = (i / n) * Math.PI * 2, co = Math.cos(u), si = Math.sin(u), w = 1 + 0.010 * Math.sin(u * 3 + seed) + 0.007 * Math.sin(u * 5 + seed * 1.4) + 0.003 * Math.sin(u * 9 + seed * 2);
    return [cx + Math.sign(co) * Math.abs(co) ** q * a * w, cy + Math.sign(si) * Math.abs(si) ** q * d * w];
  });
};
/** a sheet folded once along the line through o with direction a */
const fold = (z: number, o: Pt, a: number, k: number): Plane[] => {
  const nx = -Math.sin(a) * k, ny = Math.cos(a) * k, c = nx * o[0] + ny * o[1];
  return [[nx, ny, z - c], [-nx, -ny, z + c]];
};
export type Move = { x: number; y: number; a: number };
export const move = (pts: Pt[], m: Move): Pt[] => { const c = Math.cos(m.a), s = Math.sin(m.a); return pts.map(([x, y]) => [m.x + x * c - y * s, m.y + x * s + y * c]); };

// ---------- far away ----------
export const PLANKS = [1372, 1446, 1544, 1668, 1812];
export { KIND };
export const gardenPieces = (): Piece[] => {
  const p: Piece[] = [], r = rng(17);
  p.push({ poly: rect(-20, -20, W + 40, H + 40), z: -100, col: "#f4ebe0", col2: "#efe2d5", crumple: 2.2, facet: 280, grain: 0.7, seed: 1.2 });
  const h = (y: number, amp: number, len: number, q: number) => strip((x) => y + amp * Math.sin(x / len + q) + amp * 0.35 * Math.sin(x / (len * 0.43) + q * 2), -20, W + 20, 1500);
  p.push({ poly: h(800, 30, 260, 2.6), z: -94, col: "#f0d9c9", col2: "#ebcfbd", core: "#fcf1e8", rag: 2, torn: 6, crumple: 2, facet: 170, seed: 2.7 });
  p.push({ poly: h(916, 32, 240, 4.4), z: -86, col: "#e6ddc0", col2: "#dcd6b4", core: "#f8f3e2", rag: 2, torn: 6, crumple: 2, facet: 160, seed: 4.1 });
  p.push({ poly: h(1016, 38, 230, 1.2), z: -76, col: "#ccd6ab", col2: "#c1cd9c", core: "#f0f3dd", rag: 2.2, torn: 7, crumple: 2.4, facet: 150, seed: 5.8 });
  p.push({ poly: h(1130, 28, 270, 3.4), z: -64, col: "#b4c68a", col2: "#a8bc7b", core: "#e6edcd", rag: 2.2, torn: 7, crumple: 2.4, facet: 140, seed: 7.4 });
  // tree: folded trunk, plain swing, single folded leaves
  const X = 34, bark = "#a77c5e", bark2 = "#94694c", core = "#e7d2c0";
  for (const x of [-20, 20]) p.push({ poly: [[187 + X / 2 + x, 868], [191 + X / 2 + x, 868], [194 + X / 2 + x, 1140], [190 + X / 2 + x, 1140]], z: -50, col: "#efe4d4", rag: 0.3, crumple: 0, seed: 9 + x });
  p.push({ poly: rect(160 + X / 2, 1132, 66, 13), z: -46, col: bark, col2: bark2, core, rag: 0.8, torn: 1.4, crumple: 1, facet: 40, seed: 11.3 });
  const T = pathPts("M66 1330 C84 1200 86 1040 74 860 C68 780 50 720 22 660 L34 652 C62 700 80 744 90 790 C98 740 116 700 150 650 L160 658 C130 712 112 766 112 838 C140 850 180 862 232 850 L236 862 C186 880 142 876 114 868 C114 1040 116 1200 138 1330 Z", 90).map(([x, y]): Pt => [x + X, y]);
  p.push({ poly: T, z: -52, planes: fold(-50, [98 + X, 1100], Math.PI / 2 - 0.02, 0.4), col: bark, col2: bark2, core, rag: 1.4, torn: 2.6, crumple: 2.2, facet: 70, seed: 12.8 });
  p.push({ poly: h(1256, 16, 200, 0.6), z: -44, col: "#9bb26c", col2: "#8fa75f", core: "#dbe5bf", rag: 2.2, torn: 7, crumple: 2.4, facet: 130, seed: 9.6 });
  const clumps = [[40, 640, 88], [140, 612, 98], [96, 710, 92], [204, 700, 74], [30, 764, 72], [182, 786, 62], [246, 800, 40], [96, 800, 58]];
  const tones = [["#6f8d49", "#64813f"], ["#8aa75c", "#7f9c52"], ["#a9c079", "#9cb56b"]];
  tones.forEach((t, k) => {
    for (const [cx, cy, R] of clumps) for (let i = 0; i < R * [0.24, 0.17, 0.12][k]; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * R * (1 - k * 0.13), s = 1.15 + r() * 0.55, o: Pt = [cx + X + Math.cos(a) * d - k * 5, cy + Math.sin(a) * d * 0.84 - k * 8], w = r() * 6.283, z = -46 + k * 6 + r() * 5;
      const L: Pt[] = [[0, 0], [9, 5.5], [20, 8.5], [31, 6], [42, 0], [31, -6], [20, -8.5], [9, -5.5]];
      p.push({ poly: move(L.map(([x, y]) => [x * s, y * s]), { x: o[0], y: o[1], a: w }), z, planes: fold(z, o, w, 0.55), col: t[0], col2: t[1], core: "#e3ebcd", rag: 0.5, torn: 0.9, crumple: 0.5, facet: 30, grain: 0.7, seed: 20 + k * 200 + i + cx * 0.31 });
    }
  });
  return p;
};

/** wooden table: four brown cards, the grain is printed on them */
export const tablePieces = (): Piece[] => PLANKS.slice(0, 4).map((y, i): Piece => ({
  poly: rect(-20, y, W + 40, PLANKS[i + 1] - y + 6), z: -26 + i * 5, planes: [[0, 0, -26 + i * 5], [0, 0.5, -30 + i * 5 - 0.5 * y]],
  col: ["#a87650", "#9c6a46", "#ab7852", "#a06e49"][i], col2: ["#9b6a46", "#90603d", "#9e6c48", "#946340"][i], core: "#ecd3bd", print: true, rag: 1.3, torn: 3.4, crumple: 1.6, facet: 150, seed: 31.4 + i * 3.7,
}));

// ---------- marbles ----------
const KIND: [string, string, string, string][] = [
  ["#83a94b", "#779d40", "#eef2d9", "#f8f9ea"], ["#de7c3a", "#d36e2c", "#fbeadb", "#fff7ee"], ["#f8f1e6", "#efe6d8", "#86ab4e", "#dfe9c4"],
  ["#5c8434", "#51782b", "#b9d289", "#e3edc9"], ["#cf6322", "#c2571a", "#f3c19d", "#fde6d5"], ["#f8f1e6", "#efe6d8", "#e08a4a", "#fbdcc4"],
];
/** one marble: a domed disc of card with three torn ribbons glued across it. z = its top */
export const marblePieces = (m: Marble, z: number, seed: number, pale = 0, ribbon = 1): Piece[] => {
  const { x, y, r, rot } = m, [a, b, c, cc] = KIND[m.kind], k = r / 42, dome: Piece["dome"] = [x, y, r + 1.5, 27 * k], at = { o: [x, y] as Pt, a: rot, s: 1 };
  const tone = (h: string) => { if (!pale) return h; const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), q = [236, 230, 216]; return "#" + v.map((n, i) => Math.round(n + (q[i] - n) * pale).toString(16).padStart(2, "0")).join(""); };
  const band = (f: (x: number) => number, w: number): Pt[] => {
    const up: Pt[] = [], lo: Pt[] = [];
    for (let i = 0; i <= 9; i++) { const u = -46 + (92 * i) / 9, v = f(u); up.push([u * k, (v - w / 2) * k]); lo.push([u * k, (v + w / 2) * k]); }
    return move([...up, ...lo.reverse()], { x, y, a: rot });
  };
  const wave = (u: number) => 11 * Math.sin(u / 17);
  return [
    { poly: Array.from({ length: 26 }, (_, i): Pt => [x + r * Math.cos((i / 26) * 6.2832), y + r * Math.sin((i / 26) * 6.2832)]), z, dome, at, col: tone(a), col2: tone(b), core: "#fff6ea", rag: 0.9, torn: 1.5, crumple: 1.1, facet: 24, grain: 0.9, seed },
    ...([[0, 15], [23, 6], [-22, 6]] as const).map(([o, w], i): Piece => ({ poly: band((u) => wave(u) + o, w * ribbon), z: z + 2, dome, clip: true, at, col: tone(c), col2: tone(c), core: tone(cc), rag: 0.7, torn: i ? 0.7 : 1.3, crumple: 0.5, facet: 24, grain: 0.8, seed: seed + 0.3 + i })),
  ];
};

// ---------- jar ----------
/** the break: one line cuts jar and corner, so they fit together again (jar space, y falls from top to bottom) */
export const JAG: Pt[] = [[92, -720], [104, -652], [86, -622], [132, -584], [124, -548], [178, -512], [186, -470], [232, -452], [330, -432]];
const jagX = (y: number) => {
  if (y <= -720) return 92; if (y >= -432) return 1e6;
  const i = JAG.findIndex((q) => q[1] >= y), [x0, y0] = JAG[i - 1], [x1, y1] = JAG[i];
  return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
};
/** the part of a closed outline left (jar) or right (corner) of the break; the outline crosses the line exactly twice */
const part = (poly: Pt[], corner: boolean): Pt[] => {
  const D: Pt[] = [];
  poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k < n; k++) D.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
  const inside = (q: Pt) => (q[0] > jagX(q[1])) === corner, n = D.length, s = D.findIndex((q, i) => inside(q) && !inside(D[(i + n - 1) % n]));
  if (s < 0) return poly;
  const run: Pt[] = []; for (let i = 0; i < n && inside(D[(s + i) % n]); i++) run.push(D[(s + i) % n]);
  const y0 = run[run.length - 1][1], y1 = run[0][1], J = JAG.filter(([, y]) => y > Math.min(y0, y1) && y < Math.max(y0, y1)); if (y0 > y1) J.reverse();
  // thin out, corners of the outline survive because they are far from the straight line
  const slim: Pt[] = []; run.forEach((q, i) => { const a = slim[slim.length - 1], b = run[i + 1]; if (!a || !b) { slim.push(q); return; } const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / l; if (d > 0.35 || Math.hypot(q[0] - a[0], q[1] - a[1]) > 60) slim.push(q); });
  return [...slim, ...J];
};
const ell = (rx: number, ry: number, cy: number, n = 44): Pt[] => Array.from({ length: n }, (_, i): Pt => [rx * Math.cos((i / n) * 6.2832), cy + ry * Math.sin((i / n) * 6.2832)]);
export const corner = (cx: number, cy: number, r: number, a0: number, a1: number): Pt[] => Array.from({ length: 9 }, (_, i): Pt => { const a = a0 + ((a1 - a0) * i) / 8; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const outline = (g: number): Pt[] => [[-JW + g, -JH + 24], ...corner(-JW + 100, -100, 100 - g, Math.PI, Math.PI / 2), ...corner(JW - 100, -100, 100 - g, Math.PI / 2, 0), [JW - g, -JH + 24]];
const lip = (): Pt[] => {
  const n = 22, a: Pt[] = [], b: Pt[] = [];
  for (let i = 0; i <= n; i++) { const u = Math.PI * (1 - i / n), x = RX * Math.cos(u), y = -JH + RY * Math.sin(u); a.push([x, y]); b.push([x * 0.985, y + LIP]); }
  return [...a, ...b.reverse()];
};
const CARD = { col: "#ebe7da", col2: "#e1e3cf", core: "#fffef8" };
type Sel = "jar" | "corner" | "whole";
export const at0 = (m: Move) => ({ o: [m.x, m.y] as Pt, a: m.a, s: 1 });
/** behind the marbles: pale back card, opening of the rim */
export const jarBack = (sel: Sel, m: Move, z = -4): Piece[] => {
  const P = (p: Pt[]) => move(sel === "whole" ? p : part(p, sel === "corner"), m), at = at0(m);
  return [
    { poly: P(outline(4)), z, at, col: "#e6ecd6", col2: "#dbe4c6", core: "#fbfcf2", rag: 1.3, torn: 4, crumple: 1.8, facet: 130, seed: 41.3 },
    { poly: P(ell(RX, RY, -JH)), z: z + 5, at, ...CARD, rag: 1.1, torn: 2.6, crumple: 1.2, facet: 90, seed: 42.9 },
    { poly: P(ell(RX - 25, RY - 14, -JH + 4)), z: z + 6, at, col: "#c6d4a8", col2: "#b7c897", core: "#e9efd6", rag: 0.9, torn: 1.4, crumple: 1.2, facet: 90, seed: 44.6 },
  ];
};
/** in front of the marbles: the wall as a bent strip, reflections, the thick rim */
export const jarFront = (sel: Sel, m: Move, z = 58, shine = true): Piece[] => {
  const P = (p: Pt[]) => move(sel === "whole" ? p : part(p, sel === "corner"), m), at = at0(m), out: Piece[] = [];
  out.push({ poly: P([...outline(0), ...outline(23).reverse()]), z, at, rise: [0.8, 6], ...CARD, rag: 1.4, torn: 3.6, crumple: 1.5, facet: 70, seed: 46.1 });
  if (sel !== "corner" && shine) {
    out.push({ poly: move([[-214, -566], [-160, -566], [-160, -120], [-196, -76], [-214, -104]], m), z, at, veil: 0.34, col: "#ffffff", rag: 0.8, crumple: 0, seed: 47.7 });
    out.push({ poly: move([[-144, -566], [-128, -566], [-128, -110], [-144, -92]], m), z, at, veil: 0.28, col: "#ffffff", rag: 0.6, crumple: 0, seed: 48.4 });
  }
  out.push({ poly: P(lip()), z: z + 11, at, rise: [0.7, 9], col: "#eeeadd", col2: "#e4e5d2", core: "#fffef9", rag: 1.3, torn: 3.4, crumple: 1.6, facet: 80, seed: 49.8 });
  // cracks that run on from the break
  if (sel === "jar") for (const [i, c] of ([[[134, -592], [96, -580], [72, -588], [30, -574], [71, -583], [97, -574], [132, -582]], [[262, -452], [254, -416], [261, -390], [254, -356], [257, -390], [249, -416], [253, -452]]] as Pt[][]).entries())
    out.push({ poly: move(c, m), z: z + (i ? 1 : 12), at, col: "#5c6f3a", rag: 0.4, crumple: 0, cast: false, seed: 51 + i });
  return out;
};
/** the name on the jar */
export const LABEL = { x: 0, y: -214, a: -0.018 };
export const labelPieces = (m: Move, z = 66): Piece[] => {
  const o = move([[LABEL.x, LABEL.y]], m)[0], q: Move = { x: o[0], y: o[1], a: m.a + LABEL.a }, at = at0(q);
  const card = (w: number, h: number, c: number): Pt[] => [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]];
  return [
    { poly: move(card(356, 118, 14), q), z, at, col: "#d9753a", col2: "#cd672c", core: "#fbdcc6", rag: 1.8, torn: 3.4, crumple: 1.6, facet: 70, seed: 53.2 },
    { poly: move(card(330, 94, 10), q), z: z + 7, at, col: "#eee7da", col2: "#e6ddce", core: "#fffdf8", print: true, rag: 1.3, torn: 2.4, crumple: 1.3, facet: 80, seed: 54.9 },
  ];
};

// ---------- promise bubble, torn in two ----------
const ZIG: Pt[] = [[34, -96], [14, -46], [36, -10], [16, 32], [38, 96]];
export const bubblePieces = (o: Pt, halves: [Move, Move], z = 44): Piece[] => {
  const w = 282, h = 80, c = 58, L: Pt[] = [...corner(-w + c, -h + c, c, -Math.PI / 2, -Math.PI), ...corner(-w + c, h - c, c, Math.PI, Math.PI / 2)], R: Pt[] = [[142, h], [120, h + 34], [82, h + 62], [92, h + 30], [70, h]];
  const right: Pt[] = [...corner(w - 24 - c, -h + c, c, -Math.PI / 2, 0), ...corner(w - 24 - c, h - c, c, 0, Math.PI / 2), ...R];
  const yz: Pt[] = ZIG.map(([x, y]) => [x, Math.max(-h, Math.min(h, y))]);
  return ([[...L, ...[...yz].reverse()], [...right, ...[...yz].reverse()]] as Pt[][]).map((p, i): Piece => { const m = { x: o[0] + halves[i].x, y: o[1] + halves[i].y, a: halves[i].a }; return { poly: move(p, m), z: z + i * 4, at: at0(m), col: "#f2ece2", col2: "#eae3d7", core: "#fffdf8", print: true, rag: 1.6, torn: 4.4, crumple: 1.7, facet: 90, seed: 61.3 + i * 2.1 }; });
};

// ---------- in front ----------
/** the white sheet that hangs from the top and carries the words */
export const captionPieces = (): Piece[] => [
  { poly: [[W + 20, -20], [-20, -20], ...strip((x) => 490 + 20 * Math.sin(x / 122 + 2.2), -20, W + 20, 0).slice(1, -1)], z: 2, col: "#ecc6a8", col2: "#e4b897", core: "#fdf1e6", rag: 2.4, torn: 7, crumple: 2.2, facet: 120, seed: 80.2 },
  { poly: [[W + 20, -20], [-20, -20], ...strip((x) => 452 + 22 * Math.sin(x / 136 + 0.1), -20, W + 20, 0).slice(1, -1)], z: 12, col: "#efeae3", col2: "#e8e2d9", core: "#fffefb", print: true, rag: 2.4, torn: 8, crumple: 1.6, facet: 150, grain: 0.8, seed: 81.7 },
];
/** the green paper tunnel of the series, same as in v78 */
export const framePieces = (): Piece[] => [
  { poly: ring(76, 100, 1004, 1700, 0.4), inv: true, z: 26, col: "#bfd49b", col2: "#b2c98b", core: "#e9f0d3", rag: 1.4, torn: 3.2, crumple: 2.2, facet: 130, seed: 84.1 },
  { poly: ring(48, 68, 1032, 1746, 0.75), inv: true, z: 40, col: "#a2c36f", col2: "#95b760", core: "#d8e6b8", rag: 1.4, torn: 3.2, crumple: 2.2, facet: 130, seed: 86.9 },
  { poly: ring(20, 34, 1060, 1794, 1.1), inv: true, z: 54, col: "#8bae58", col2: "#7ea04b", core: "#c8dca2", rag: 1.4, torn: 3.2, crumple: 2.4, facet: 130, seed: 88.4 },
];
