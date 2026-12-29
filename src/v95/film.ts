// v95 «عشقه» · the film as a pure function of time: paint(g, t). Symbols only, no people.
// Everything that does not move is drawn once and kept (still); only what grows, falls or glows is drawn per frame.
import { W, H, V, Ctx, Mat, M, Tube, Branch, Coil, rng, n1, clamp, lerp, ss, css, ramp, mixMat, mat, tube, outline, drawTube, grow, dress, leaf, coil, free, tip, drawCoil, tendril, bg, shafts, motes, finish, soil, layer } from "./plant";
import { PH, TOTAL } from "./lines";

type SC = { u: number; d: number; c: (i: number) => number }; // seconds into the scene, its length, start of phrase i
const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
const store = new Map<string, HTMLCanvasElement>();
const still = (key: string, draw: (q: Ctx) => void) => {
  let c = store.get(key);
  if (c) store.delete(key); else { c = mk(); draw(c.getContext("2d")!); }
  store.set(key, c); if (store.size > 20) store.delete(store.keys().next().value!);
  return c;
};
const put = (g: Ctx, c: HTMLCanvasElement, a = 1) => { if (a <= 0.003) return; g.save(); g.globalAlpha *= clamp(a); g.drawImage(c, 0, 0); g.restore(); };
// slow camera: never shows past the edge of the picture
const cam = (g: Ctx, s: number, x: number, y: number, f: () => void) => { const mx = 540 * (1 - 1 / s), my = 960 * (1 - 1 / s); g.save(); g.translate(540, 960); g.scale(s, s); g.translate(-clamp(x, 540 - mx, 540 + mx), -clamp(y, 960 - my, 960 + my)); f(); g.restore(); };
const glow = (g: Ctx, x: number, y: number, r: number, c: string, a: number) => { if (a <= 0) return; g.save(); g.globalCompositeOperation = "screen"; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.4, `rgba(${c},${a * 0.32})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
const ctext = (g: Ctx, tx: string, x: number, y: number, font: string, fill: string) => { g.font = font; g.direction = "rtl"; g.textAlign = "center"; g.fillStyle = fill; const m = g.measureText(tx); g.fillText(tx, x - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); };
// a layer seen through a soft circle that opens from (x, y)
const reveal = (g: Ctx, c: HTMLCanvasElement, x: number, y: number, r: number, shadow?: [string, number, number, number]) => { if (r <= 1) return; layer(g, (q) => { q.drawImage(c, 0, 0); q.globalCompositeOperation = "destination-in"; const k = q.createRadialGradient(x, y, r * 0.8, x, y, r); k.addColorStop(0, "#000"); k.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = k; q.fillRect(0, 0, W, H); }, { shadow }); };
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const n2 = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
const G = M.vineG, LG = M.leafG, Rd = M.vineR, LR = M.leafR;
const CLAY = mat("#24150c", "#86643f", "#d8c096", "#fff3d6"), IRON = mat("#0e0b09", "#443c35", "#978a7a", "#f4e6cc"), DEER = mat("#150a05", "#573418", "#c08a4e", "#ffe2a8");

// letters lit from a height field (blurred glyph + bark noise)
const carve = (tx: string, size: number, bx: number, by: number, font = "Nastaliq", m = M.gold) => still(`carve ${tx} ${size} ${by}`, (g) => {
  g.save(); ctext(g, tx, bx, by, `400 ${size}px ${font}`, "#fff"); g.restore();
  const A = g.getImageData(0, 0, W, H), h = new Float32Array(W * H), z0 = size / 560;
  for (const [b, k] of [[3, 0.5], [9, 1.2], [20, 1.9]]) { const d = mk(), q = d.getContext("2d", { willReadFrequently: true })!; q.filter = `blur(${b * z0}px)`; q.drawImage(g.canvas, 0, 0); const D = q.getImageData(0, 0, W, H).data; for (let i = 0; i < h.length; i++) h[i] += (D[i * 4 + 3] / 255) * k * b * z0; }
  const o = g.createImageData(W, H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, al = A.data[i * 4 + 3]; if (!al) continue;
    const along = x * 0.72 - y * 0.32, across = x * 0.3 + y * 0.72, bark = n1(across * 0.16 + n1(along * 0.02, 3) * 2.4, 5) * 0.55 + n1(across * 0.42 + n1(along * 0.03, 8) * 2, 6) * 0.4;
    const dx = (h[i + 1] - h[i - 1]) * 0.5 + bark * 0.18, dy = (h[i + W] - h[i - W]) * 0.5 + bark * 0.3, z = 1 / Math.hypot(dx, dy, 1), s = clamp((dx * 0.52 + dy * 0.62 + 0.62) * z * 0.82 + bark * 0.07 + ss(0.5, 1.6, -dx) * 0.1), q = ramp(m, s * 0.92 + 0.06);
    o.data[i * 4] = q[0]; o.data[i * 4 + 1] = q[1]; o.data[i * 4 + 2] = q[2]; o.data[i * 4 + 3] = al;
  }
  g.putImageData(o, 0, 0);
});
const DROP: [string, number, number, number] = ["rgba(4,1,0,.7)", 14, 7, 11];
const wood = (g: Ctx, c: HTMLCanvasElement) => { g.save(); [g.shadowColor, g.shadowBlur, g.shadowOffsetX, g.shadowOffsetY] = ["rgba(4,1,0,.85)", 46, 16, 26]; g.drawImage(c, 0, 0); g.restore(); };

// ── the whole tree ───────────────────────────────────────────────────────
let tree: { mains: Tube[]; br: Branch[]; tips: V[] } | null = null;
const theTree = () => {
  if (tree) return tree;
  const mains = [
    tube([[548, 1480, 118], [540, 1420, 82], [532, 1300, 64], [548, 1150, 57], [530, 1010, 53], [540, 900, 50]], 2, 9, 0.05),
    tube([[538, 930, 40], [470, 810, 34], [372, 740, 28], [300, 640, 22], [268, 530, 16]], 3), tube([[542, 930, 42], [600, 800, 35], [712, 716, 29], [770, 600, 22], [838, 520, 16]], 4), tube([[540, 920, 40], [548, 780, 31], [520, 640, 25], [556, 500, 19], [540, 400, 13]], 5),
  ], br: Branch[] = [], tips: V[] = [];
  dress(br, tips, mains[1], 11, 0.32, 6, 118); dress(br, tips, mains[2], 23, 0.32, 6, 118); dress(br, tips, mains[3], 37, 0.35, 6, 104);
  return (tree = { mains, br: br.sort((a, b) => b.d - a.d), tips });
};
const treeAt = (g: Ctx, o: { dead: number; vine: number; shed: number; fall: number; t: number; stem?: Mat; lf?: Mat }) => {
  const { mains, br, tips } = theTree(), [T, A, B, D] = mains, stem = o.stem ?? G, lf = o.lf ?? LG, gv = (a: number, b: number) => clamp((o.vine - a) / (b - a), 0.001, 1);
  const LB = (d: 0 | 1) => still(`tree b${d}`, (q) => br.forEach((b) => drawTube(q, b.T, d ? M.dead : M.bark))), LM = (d: 0 | 1) => still(`tree m${d}`, (q) => [...mains].reverse().forEach((b) => drawTube(q, b, d ? M.dead : M.bark)));
  const cs: [Coil, Tube][] = o.vine <= 0 ? [] : [
    [coil(T, { turns: 4.2, ph: 0.4, r: 13, g: gv(0, 0.5), seed: 41, gap: 26, size: 44, s0: 0.06 }), T], [coil(T, { turns: 3.4, ph: 3.1, r: 9, g: gv(0.04, 0.55), seed: 42, gap: 28, size: 38, s0: 0.05 }), T],
    [coil(A, { turns: 4.4, ph: 1, r: 8, g: gv(0.45, 0.95), seed: 43, gap: 26, size: 36 }), A], [coil(B, { turns: 4.4, ph: 2, r: 8, g: gv(0.45, 1), seed: 44, gap: 26, size: 36 }), B], [coil(D, { turns: 4.8, ph: 5, r: 7, g: gv(0.45, 1), seed: 45, gap: 26, size: 34 }), D],
  ];
  put(g, LB(0), o.dead < 1 ? 1 : 0); put(g, LB(1), o.dead);
  // the tree's own gold leaves let go one by one as `shed` passes each leaf's own moment
  const rnd = rng(66);
  tips.forEach((p, i) => { for (let k = 0; k < 2; k++) {
    const h = rnd(), sk = (i * 7 + k * 3) % 5 < 2, x0 = p.x + (rnd() - 0.5) * 34, y0 = p.y + (rnd() - 0.5) * 34, L = 10 + rnd() * 13, a = rnd() * 6.3, q = (o.shed - h) * o.fall; if (sk) continue;
    if (q <= 0) { leaf(g, x0, y0, L, a + Math.sin(o.t * 1.6 + i) * 0.12, M.gold, 900 + i * 3 + k, 0.92); continue; }
    const y = y0 + q * 95 + q * q * 26, x = x0 + Math.sin(q * 2.1 + i) * 30 - q * 9; if (y < 1478) leaf(g, x, y, L, a + Math.sin(q * 2.6 + i) * 1.3, M.gold, 900 + i * 3 + k, 0.8);
    else if (i % 3 === 0) leaf(g, x0 - 20, 1482 + (i % 7) * 5, L * 0.9, 1.4 + (i % 5) * 0.1, M.gold, 900 + i, 0.5);
  } });
  cs.forEach(([c]) => drawCoil(g, c, false, stem, lf, { t: o.t }));
  put(g, LM(0), o.dead < 1 ? 1 : 0); put(g, LM(1), o.dead);
  cs.forEach(([c, on]) => drawCoil(g, c, true, stem, lf, { on, t: o.t }));
};
const treeView = (g: Ctx, f: () => void) => { g.save(); g.translate(540, 1414); g.scale(0.93, 0.95); g.translate(-540, -1480); f(); g.restore(); };
const lip = (key: string, y: number, seed: number) => still(key, (q) => soil(q, y, seed));
const sceneBg = (key: string, x: number, y: number, k: number, seed: number, sh: number) => still(`bg ${key}`, (q) => { bg(q, x, y, k, seed); shafts(q, sh, 0.13); });

// ── scenes ───────────────────────────────────────────────────────────────
const word = (g: Ctx, { u, c }: SC) => {
  const T1 = c(2) - 0.15, m = ss(T1, T1 + 0.75, u);
  put(g, sceneBg("word", 520, 760, 1.15, 3, 40));
  if (m > 0) { g.save(); g.globalAlpha = m; const v = ss(T1 - 0.2, c(4), u); layer(g, (q) => cam(q, lerp(1.1, 1.02, v), 540, 900, () => { treeView(q, () => treeAt(q, { dead: ss(c(3) - 0.2, c(3) + 1, u), vine: 0.3 + v * 0.62, shed: ss(c(3) - 0.5, c(3) + 1.6, u) * 0.9, fall: 5, t: u })); }), { alpha: m }); g.restore(); }
  if (m < 1) layer(g, (q) => cam(q, 0.92 + u * 0.012 + m * 0.05, 540, 860, () => {
    const pen = tube([[74, 960, 40], [84, 1080, 48], [142, 1160, 50], [228, 1186, 46], [310, 1140, 36], [388, 1055, 28], [438, 960, 24], [476, 870, 26], [560, 800, 24], [660, 752, 24], [760, 712, 26], [850, 668, 28], [838, 590, 30], [870, 520, 24]], 17, 9, 0), k = clamp(0.5 + u * 0.2);
    const vs = [coil(pen, { turns: 8.4, ph: 2.6, r: 11, s0: 0.1, s1: 1, seed: 21, gap: 52, size: 44, lift: 1.1, g: k }), free([[322, 1510, 1], [352, 1440, 1], [362, 1360, 1], [310, 1286, 1], [214, 1262, 1], [120, 1232, 1], [70, 1150, 1]], 14, 43, { gap: 52, size: 54 })];
    vs.forEach((v) => drawCoil(q, v, false, G, LG, { t: u })); wood(q, carve("عشق", 560, 540, 800)); vs.forEach((v) => layer(q, (z) => drawCoil(z, v, true, G, LG, { t: u }), { shadow: DROP }));
  }), { alpha: 1 - m });
  put(g, lip("lip word", 1386, 4));
};
const name = (g: Ctx, { u, d }: SC) => {
  put(g, sceneBg("name", 540, 700, 1.25, 9, 120));
  cam(g, 1.02 + 0.05 * (u / d), 540, 860, () => {
    const c = carve("عَشَقه", 400, 540, 520); g.save(); g.globalAlpha = ss(0, 0.35, u); wood(g, c); g.restore();
    const k = ss(0.05, 1.5, u), v = free([[620, 1420, 1], [590, 1320, 1], [470, 1240, 1], [430, 1130, 1], [540, 1050, 1], [660, 980, 1], [640, 880, 1], [540, 830, 1]], 17, 210, { gap: 92, size: 128, g: 0.16 + k * 0.84 });
    layer(g, (q) => { drawCoil(q, v, true, G, LG, { t: u }); const e = tip(v); if (k > 0.3) tendril(q, e.x, e.y, e.a, 150 * k, G, 1); }, { shadow: DROP });
  });
  put(g, lip("lip name", 1400, 61));
};
const root = (g: Ctx, { u, d }: SC) => {
  const under = (q: Ctx) => { q.beginPath(); q.rect(0, 722, W, H); q.clip(); }, sx = 268, sy = 742;
  const R = [tube([[720, 560, 120], [676, 710, 112], [600, 860, 74], [470, 960, 52], [360, 1100, 38], [300, 1270, 26], [180, 1400, 13], [90, 1460, 5]], 5), tube([[772, 560, 120], [770, 720, 112], [780, 900, 82], [740, 1090, 58], [770, 1290, 40], [710, 1480, 24], [730, 1640, 10]], 6), tube([[800, 560, 110], [846, 715, 98], [930, 850, 62], [1010, 980, 44], [1110, 1090, 30]], 7), tube([[600, 850, 40], [570, 960, 34], [566, 1080, 28], [500, 1230, 19], [530, 1400, 11], [480, 1540, 4]], 8)];
  const back = still("root back", (q) => { bg(q, 420, 420, 1.1, 8); shafts(q, -60, 0.15); drawTube(q, tube([[760, -40, 122], [752, 300, 126], [750, 480, 134], [746, 600, 154], [742, 690, 190], [740, 770, 236]], 3, 9, 0.04), M.bark); soil(q, 720, 11); under(q); [2, 1].forEach((i) => drawTube(q, R[i], M.bark, { dim: 0.74 })); });
  const mid = still("root mid", (q) => { under(q); [3, 0].forEach((i) => drawTube(q, R[i], M.bark, { dim: 0.8 })); });
  const net = still("root net", (q) => { const n: Branch[] = [], r = rng(19); for (const [a, l, w] of [[1.95, 150, 9], [1.6, 175, 11], [1.22, 160, 10], [2.4, 130, 7], [0.8, 140, 8]]) grow(n, [], sx, sy, a, l, w, 3, r, -0.07, 7); n.sort((a, b) => b.d - a.d).forEach((b) => drawTube(q, b.T, M.root, { fib: 0.4 })); });
  const k = clamp(u / (d * 0.9)), w = ss(0.3, 1, k), c1 = coil(R[0], { turns: 5, ph: 0.6, r: 8, s0: 0.3, s1: 0.86, seed: 5, gap: 9999, g: Math.max(0.01, w) }), c2 = coil(R[3], { turns: 4, ph: 2, r: 5.5, s0: 0.12, s1: 0.8, seed: 6, gap: 9999, g: Math.max(0.01, w * 0.95) });
  cam(g, 1.12 - 0.08 * k, 480, 930, () => {
    put(g, back); glow(g, 300, 1000, 460, "255,206,120", 0.26 * k);
    [c1, c2].forEach((c) => drawCoil(g, c, false, M.root, LG, { leaves: 0 })); put(g, mid);
    reveal(g, net, sx, sy, 90 + ss(0, 0.85, k) * 760, ["rgba(255,206,120,.55)", 14, 0, 0]);
    layer(g, (q) => [c1, c2].forEach((c) => drawCoil(q, c, true, M.root, LG, { leaves: 0 })), { shadow: ["rgba(255,206,120,.55)", 14, 0, 0] });
    const z = ss(0.35, 1, k), sp = free([[sx, sy + 34, 1], [262, 660, 1], [286, 580, 1], [350, 510, 1], [430, 470, 1], [505, 420, 1]], 11, 71, { gap: 9999, g: 0.25 + 0.75 * z });
    drawCoil(g, sp, true, G, LG); [[270, 640, 62, 1.1], [276, 610, 70, -1.2], [330, 530, 78, 0.45], [372, 498, 64, -2.1], [430, 470, 58, 0.2], [470, 446, 42, -2.4]].forEach(([x, y, L, a], i) => leaf(g, x, y, L * ss(i * 0.13, i * 0.13 + 0.35, z), a + Math.sin(u * 1.4 + i) * 0.05, LG, 300 + i));
    if (z > 0.95) tendril(g, 505, 420, -0.7, 170, G, 1);
  });
};
const TRUNK = () => tube([[560, 1990, 226], [548, 1560, 196], [566, 1100, 178], [542, 640, 168], [560, 200, 160], [572, -60, 158]], 33, 9, 0.035);
const trunkLayer = (m: "bark" | "dead") => still(`trunk ${m}`, (q) => drawTube(q, TRUNK(), M[m]));
const climbBg = () => still("bg climb", (q) => { bg(q, 330, 700, 1.2, 14); shafts(q, -40, 0.16); layer(q, (z) => [[130, 34], [985, 46], [890, 20]].forEach(([x, r], i) => drawTube(z, tube([[x, 1960, r * 1.2], [x + 14, 1000, r], [x - 10, -40, r * 0.8]], 60 + i, 40), M.bark, { dim: 0.4, fib: 0 })), { blur: 9, alpha: 0.5 }); });
const climbCoils = (g1: number, g2: number): [Tube, Coil[]] => { const T = TRUNK(); return [T, [coil(T, { turns: 3.3, ph: 4.2, r: 22, s0: 0.02, s1: 0.98, g: g1, seed: 12, gap: 70, size: 92 }), coil(T, { turns: 2.5, ph: 1.4, r: 14, s0: 0, s1: 0.98, g: g2, seed: 27, gap: 84, size: 72 })]]; };
const climb = (g: Ctx, { u, d }: SC) => {
  const k = clamp(u / d), e = 1 - Math.pow(1 - k, 1.5), [T, cs] = climbCoils(0.2 + 0.68 * e, 0.05 + 0.6 * e);
  put(g, climbBg());
  cam(g, 1.16, 540, lerp(1120, 830, ss(0, 1, k)), () => { cs.forEach((c) => drawCoil(g, c, false, G, LG, { t: u })); put(g, trunkLayer("bark")); cs.forEach((c) => drawCoil(g, c, true, G, LG, { on: T, t: u })); const q = tip(cs[0]); if (q.z > 0) tendril(g, q.x, q.y, q.a, 190, G, -1); });
};
const whole = (g: Ctx, { u, d }: SC) => {
  const k = clamp(u / d); put(g, sceneBg("whole", 540, 720, 1.25, 21, 60)); glow(g, 540, 700, 700, "255,190,104", 0.2 * (1 - k * 0.6));
  cam(g, lerp(1.16, 1.0, ss(0, 1, k)), 540, 1000, () => { treeView(g, () => treeAt(g, { dead: k * 0.6, vine: 0.12 + 0.88 * ss(0, 0.92, k), shed: k * 0.82, fall: 6, t: u })); put(g, lip("lip whole", 1376, 31)); });
};
const sap = (g: Ctx, { u, d }: SC) => {
  const k = clamp(u / d), [T, cs] = climbCoils(1, 1); put(g, climbBg());
  cam(g, 1.3 + 0.05 * k, 560, 900, () => {
    cs.forEach((c) => drawCoil(g, c, false, G, LG, { t: u })); put(g, trunkLayer("bark")); put(g, trunkLayer("dead"), ss(0.15, 0.95, k));
    // the tree's sap: gold veins in the bark that empty into the vine
    const veins = still("sap veins", (q) => { outline(q, T, 0.96); q.clip(); const n: Branch[] = [], r = rng(88); cs[0].q.forEach((p, i) => { if (p.z > 0.3 && i % 9 === 0) for (const s of [-1, 1]) grow(n, [], p.x, p.y, s * (1.3 + r() * 0.5), 95, 5.5, 4, r, 0.02, 7); }); n.forEach((b) => drawTube(q, b.T, M.root, { fib: 0 })); });
    const a = Math.sin(Math.PI * clamp(k * 0.95 + 0.12)); g.save(); g.globalCompositeOperation = "screen"; layer(g, (q) => q.drawImage(veins, 0, 0), { blur: 7, alpha: a }); put(g, veins, a * 0.9); g.restore();
    cs.forEach((c) => drawCoil(g, c, true, G, LG, { on: T, t: u }));
    for (const c of cs) for (let j = 0; j < 15; j++) { const f = (j / 15 + u * 0.09) % 1, q = c.q[Math.floor(f * (c.q.length - 1))]; if (q.z > 0) glow(g, q.x, q.y, c.r * 3.4, "255,214,120", 0.95 * Math.min(1, q.z * 2) * a); }
  });
};
const hole = (g: Ctx, cx: number, cy: number, rx: number, ry: number, k: number, sd: number, ox = 1) => { g.beginPath(); for (let i = 0; i <= 140; i++) { const a = (i / 140) * Math.PI * 2, j = 1 + n1((i % 140) * 0.55, sd) * 0.07 + n1((i % 140) * 0.16, sd + 1) * 0.1; g.lineTo(cx + Math.sin(a) * rx * k * j * ox * (1 - 0.18 * Math.cos(a) * Math.cos(a)), cy - Math.cos(a) * ry * (k * 0.5 + 0.5) * j * (0.55 + 0.45 * ox)); } g.closePath(); };
const hollow = (g: Ctx, { u, d, c }: SC) => {
  const T = tube([[556, 1990, 330], [548, 1560, 290], [556, 1050, 268], [544, 560, 262], [552, 160, 266], [560, -60, 276]], 81, 9, 0.03), cy = 830, o = ss(c(14) - 0.15, c(14) + 0.95, u), at = (q: Ctx, k: number, sd: number) => hole(q, 552, cy, 158, 440, k, sd, o);
  const cs = [coil(T, { turns: 2.1, ph: 3.9, r: 25, seed: 90, gap: 62, size: 92 }), coil(T, { turns: 1.7, ph: 0.4, r: 16, seed: 95, gap: 66, size: 74 })];
  put(g, sceneBg("hollow", 250, 640, 0.95, 26, -80));
  cam(g, 1.03 + 0.1 * (u / d), 552, 880, () => {
    cs.forEach((q) => drawCoil(g, q, false, G, LG, { t: u })); put(g, still("hollow trunk", (q) => drawTube(q, T, M.dead)));
    if (o > 0.01) {
      [[1.2, "#2a1f17"], [1.13, "#8d7a5e"], [1.08, "#4a3a2a"], [1.03, "#c0a67c"], [0.98, "#3c2c1d"], [0.93, "#94794f"], [0.88, "#22160d"]].forEach(([k, q], i) => { at(g, k as number, 7 + (i >> 1)); g.fillStyle = q as string; g.fill(); });
      g.save(); at(g, 0.86, 10); g.clip();
      put(g, still("hollow in", (q) => { const l = q.createLinearGradient(380, 380, 720, 1300); l.addColorStop(0, "#1f130b"); l.addColorStop(0.45, "#080402"); l.addColorStop(1, "#150b05"); q.fillStyle = l; q.fillRect(300, 300, 520, 1100); const r = rng(12); for (let i = 0; i < 90; i++) { const x = 390 + r() * 330, y = 380 + r() * 700; q.strokeStyle = `rgba(${150 + r() * 50},${112 + r() * 30},70,${0.05 + r() * 0.13})`; q.lineWidth = 1 + r() * 4; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + (r() - 0.5) * 30, y + 100, x + (r() - 0.5) * 24, y + 120 + r() * 260); q.stroke(); } q.globalCompositeOperation = "screen"; q.filter = "blur(16px)"; const b = q.createLinearGradient(400, 420, 640, 1240); b.addColorStop(0, "rgba(255,206,130,.4)"); b.addColorStop(1, "rgba(255,190,110,.03)"); q.fillStyle = b; q.beginPath(); q.moveTo(380, 420); q.lineTo(470, 380); q.lineTo(730, 1260); q.lineTo(560, 1300); q.fill(); }));
      const r = rng(13); for (let i = 0; i < 150; i++) { const f = (r() + u * (0.05 + r() * 0.09)) % 1, x = lerp(430, 640, f) + (r() - 0.5) * 110 + Math.sin(u + i) * 5, y = lerp(410, 1240, f); g.fillStyle = `rgba(255,220,160,${(0.2 + r() * 0.6) * Math.sin(Math.PI * f)})`; g.beginPath(); g.arc(x, y, 0.8 + r() * 2.2, 0, 7); g.fill(); }
      g.restore(); at(g, 1.21, 7); g.strokeStyle = "rgba(6,2,0,.6)"; g.lineWidth = 7; g.stroke();
    }
    cs.forEach((q) => drawCoil(g, q, true, G, LG, { on: T, t: u, skip: (p) => Math.abs(p.x - 552) < 175 && Math.abs(p.y - cy) < 430 }));
  });
};
export const QUOTE = ["عشق را از عشقه گرفته‌اند", "و عشقه آن گیاهی است", "که در باغ پدید آید", "در بن درخت"];
const planks = (q: Ctx, y0: number, seed: number) => { const n = 5; for (let i = 0; i < n; i++) { const y = lerp(y0, H + 40, i / (n - 1)), h = (H - y0) / n; drawTube(q, tube([[-60, y, h * 0.62], [540, y + 6, h * 0.62], [1140, y, h * 0.62]], seed + i, 20, 0.02), M.bark, { dim: 0.5 - i * 0.05 }); } };
const book = (g: Ctx, { u, d, c }: SC) => {
  const fl = 0.85 + 0.09 * Math.sin(u * 7.3) + 0.06 * Math.sin(u * 12.1 + 1), P = (q: Ctx, s: number) => { q.beginPath(); q.moveTo(540, 640); q.bezierCurveTo(540 + s * 90, 572, 540 + s * 300, 584, 540 + s * 440, 622); q.lineTo(540 + s * 470, 1212); q.bezierCurveTo(540 + s * 320, 1172, 540 + s * 100, 1160, 540, 1236); q.closePath(); };
  cam(g, 1.03 + 0.1 * (u / d), 620, 900, () => {
    put(g, still("book", (q) => {
      bg(q, 850, 470, 1.15, 70); planks(q, 1180, 700);
      q.save(); q.filter = "blur(26px)"; q.fillStyle = "rgba(4,1,0,.75)"; q.fillRect(80, 1130, 930, 140); q.restore();
      for (const s of [-1, 1]) {
        for (let i = 9; i >= 0; i--) { q.save(); q.translate(s * i * 2.4, i * 4.2); P(q, s); q.fillStyle = i % 2 ? "#6d4b2a" : "#d3b27d"; if (i === 9) q.fillStyle = "#3a1c10"; q.fill(); q.restore(); }
        const l = q.createLinearGradient(540, 0, 540 + s * 470, 0); l.addColorStop(0, "#6f4a27"); l.addColorStop(0.16, "#cfa970"); l.addColorStop(0.5, s > 0 ? "#f3dcae" : "#dfc190"); l.addColorStop(1, s > 0 ? "#dcb97f" : "#a9824f"); P(q, s); q.fillStyle = l; q.fill();
        q.save(); P(q, s); q.clip(); const r = rng(s + 9); for (let i = 0; i < 420; i++) { q.fillStyle = `rgba(110,66,28,${r() * 0.12})`; q.beginPath(); q.ellipse(540 + s * r() * 480, 580 + r() * 660, r() * 13, r() * 5, r() * 3, 0, 7); q.fill(); } q.restore();
        q.strokeStyle = "#a5702a"; q.lineWidth = 3; const X = (a: number) => 540 + s * a; q.beginPath(); q.moveTo(X(62), 690); q.quadraticCurveTo(X(240), 646, X(404), 672); q.lineTo(X(424), 1142); q.quadraticCurveTo(X(250), 1116, X(62), 1160); q.closePath(); q.stroke(); q.strokeStyle = "#7c2418"; q.lineWidth = 1.4; q.stroke();
      }
      const gl = tube([[905, 640, 44], [905, 540, 42], [905, 400, 40], [903, 330, 37]], 71, 9, 0.03); drawTube(q, gl, CLAY, { fib: 0.2 }); q.strokeStyle = "#1c0f08"; q.lineWidth = 5; q.beginPath(); q.moveTo(903, 336); q.lineTo(905, 302); q.stroke();
    }));
    // the line writes itself, right to left
    QUOTE.forEach((s, i) => { const a = i === 0 ? ss(0.3, c(16) + 0.4, u) : ss(c(16) + (i - 1) * 0.8, c(16) + 0.9 + (i - 1) * 0.8, u), y = 762 + i * 104; if (a <= 0) return; g.save(); g.beginPath(); g.rect(lerp(960, 580, a), y - 90, 400, 180); g.clip(); g.translate(782, y); g.rotate(0.035); ctext(g, s, 0, 0, `400 ${i === 0 ? 39 : 37}px Nastaliq`, i === 0 ? "#7c1c10" : "#2a1609"); g.restore(); });
    // left page: the plant itself, as an old plate
    const z = ss(0.2, d * 0.8, u), st = tube([[318, 1100, 17], [312, 960, 13], [322, 830, 11], [316, 730, 7]], 72, 6), v = coil(st, { turns: 4, ph: 1, r: 5.5, seed: 73, gap: 30, size: 32, g: Math.max(0.02, z) });
    drawCoil(g, v, false, G, LG, { t: u }); put(g, still("book plate", (q) => { const n: Branch[] = [], r = rng(7); for (const a of [-2.3, -1.6, -0.9]) grow(n, [], 316, 735, a, 46, 5, 4, r, 0.05, 7); for (const a of [2.2, 1.57, 0.9]) grow(n, [], 318, 1092, a, 26, 7, 5, r, -0.05, 7); n.forEach((b) => drawTube(q, b.T, M.bark)); drawTube(q, st, M.bark); })); drawCoil(g, v, true, G, LG, { on: st, t: u });
    // candle flame
    glow(g, 905, 262, 520, "255,176,84", 0.5 * fl); g.save(); g.translate(905, 306); g.scale(1, 0.94 + fl * 0.1); const f = g.createLinearGradient(0, 0, 0, -100); f.addColorStop(0, "rgba(255,150,50,.5)"); f.addColorStop(0.35, "#ffd98a"); f.addColorStop(0.7, "#fff6d8"); f.addColorStop(1, "rgba(255,190,90,.2)"); g.fillStyle = f; g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(-27, -14, -18, -56, Math.sin(u * 4) * 5, -104); g.bezierCurveTo(18, -56, 27, -14, 0, 4); g.fill(); g.restore();
  });
};
const heart = (g: Ctx, { u, d, c }: SC) => {
  const body = tube([[440, 566, 40], [450, 620, 122], [470, 730, 205], [510, 850, 240], [566, 980, 212], [622, 1100, 146], [662, 1190, 74], [684, 1240, 18]], 7, 9, 0.02), aorta = tube([[530, 740, 78], [520, 610, 72], [540, 500, 66], [612, 440, 62], [690, 474, 58], [722, 570, 54], [712, 700, 52], [660, 830, 48]], 8, 8, 0.02), cava = tube([[356, 800, 60], [342, 660, 54], [352, 520, 44], [330, 420, 28]], 10, 8, 0.02);
  const A = still("heart a", (q) => { const br: Branch[] = [], r = rng(52); for (const [x, y, a, l, w] of [[566, 462, -1.75, 118, 25], [622, 436, -1.45, 124, 23], [680, 462, -1, 118, 21], [330, 420, -1.8, 112, 27], [286, 520, -2.7, 112, 24]]) grow(br, [], x, y, a, l, w, 3, r, 0.12, 8); br.sort((a, b) => b.d - a.d).forEach((b) => drawTube(q, b.T, M.bark)); drawTube(q, cava, M.bark, { dim: 0.85 }); drawTube(q, aorta, M.bark); });
  const B = still("heart b", (q) => { drawTube(q, tube([[700, 760, 40], [735, 830, 72], [716, 920, 66], [676, 980, 30]], 11, 8, 0.03), M.bark, { dim: 0.86 }); drawTube(q, body, M.bark); q.save(); outline(q, body); q.clip(); q.filter = "blur(16px)"; q.strokeStyle = "rgba(6,2,0,.5)"; q.lineWidth = 46; q.beginPath(); q.moveTo(640, 800); q.quadraticCurveTo(520, 690, 330, 690); q.stroke(); q.restore(); drawTube(q, tube([[610, 760, 74], [560, 660, 66], [452, 590, 56], [350, 566, 46], [286, 520, 34]], 9, 8, 0.02), M.bark); const cor: Branch[] = [], r = rng(53); for (const [x, y, a, l, w] of [[600, 800, 1.5, 120, 11], [470, 780, 1.9, 120, 10], [560, 790, 1.75, 90, 7]]) grow(cor, [], x, y, a, l, w, 4, r, -0.02, 7); outline(q, body, 0.97); q.clip(); cor.forEach((b) => drawTube(q, b.T, M.bark)); });
  const k = ss(0, c(19) + 0.9, u), red = ss(c(18) + 0.55, c(19) + 0.5, u), S = mixMat(G, Rd, red), F = mixMat(LG, LR, red), v = 0.35 + 0.65 * k;
  const c1 = coil(body, { turns: 2.7, ph: 5.4, r: 19, s0: 0.1, s1: 0.93, seed: 61, gap: 52, size: 72, g: v }), c2 = coil(body, { turns: 2.1, ph: 2.2, r: 12, s0: 0.16, s1: 0.9, seed: 66, gap: 62, size: 56, g: v }), c3 = coil(aorta, { turns: 2.3, ph: 1, r: 11, s0: 0.12, s1: 0.8, seed: 69, gap: 50, size: 48, g: v }), c4 = coil(cava, { turns: 2, r: 9, s0: 0.2, seed: 73, gap: 50, size: 42, g: v });
  const b = (u * 1.05) % 1, beat = Math.exp(-Math.pow((b - 0.12) / 0.06, 2)) + 0.6 * Math.exp(-Math.pow((b - 0.34) / 0.07, 2)); // a quiet heartbeat
  put(g, sceneBg("heart", 520, 800, 1.2, 33, 40)); glow(g, 540, 860, 640, "255,120,70", (0.08 + 0.1 * beat) * (0.4 + red));
  cam(g, 1.0 + 0.07 * (u / d), 540, 900, () => { g.save(); g.translate(560, 900); g.scale(1 + beat * 0.012, 1 + beat * 0.012); g.translate(-560, -900);
    [c4, c3].forEach((q) => drawCoil(g, q, false, S, F, { t: u })); put(g, A); drawCoil(g, c4, true, S, F, { on: cava, t: u }); [c1, c2].forEach((q) => drawCoil(g, q, false, S, F, { t: u })); put(g, B);
    drawCoil(g, c3, true, S, F, { on: aorta, t: u }); [c1, c2].forEach((q) => drawCoil(g, q, true, S, F, { on: body, t: u })); g.restore();
    const r = rng(54); for (let i = 0; i < 12; i++) { const q = u - c(19) - r() * 2, x = 330 + r() * 430, y0 = 900 + r() * 260; if (q > 0) leaf(g, x + Math.sin(q * 2 + i) * 26, y0 + q * 120, 18 + r() * 14, i + Math.sin(q * 2.4 + i), LR, 2100 + i, 0.8); } });
};
const bed = (g: Ctx, { u, d }: SC) => {
  const k = clamp(u / d);
  cam(g, 1.03 + 0.07 * k, 560, 880, () => {
    put(g, still("bed", (q) => {
      bg(q, 420, 520, 0.8, 80);
      const wx = 210, wy = 170, ww = 420, wh = 540, l = q.createLinearGradient(0, wy, 0, wy + wh); l.addColorStop(0, "#2b1a0f"); l.addColorStop(1, "#6b4322"); q.fillStyle = l; q.beginPath(); q.moveTo(wx, wy + wh); q.lineTo(wx, wy + 180); q.quadraticCurveTo(wx + 20, wy + 40, wx + ww / 2, wy); q.quadraticCurveTo(wx + ww - 20, wy + 40, wx + ww, wy + 180); q.lineTo(wx + ww, wy + wh); q.closePath(); q.fill();
      q.save(); q.clip(); const r = rng(81); for (let i = 0; i < 40; i++) { q.fillStyle = `rgba(255,232,180,${0.2 + r() * 0.6})`; q.beginPath(); q.arc(wx + r() * ww, wy + r() * wh * 0.8, 0.8 + r() * 1.8, 0, 7); q.fill(); }
      glow(q, 450, 400, 330, "255,214,150", 0.8); const m = q.createRadialGradient(425, 375, 10, 450, 400, 84); m.addColorStop(0, "#fff6dc"); m.addColorStop(0.7, "#f3d9a4"); m.addColorStop(1, "#d3a868"); q.fillStyle = m; q.beginPath(); q.arc(450, 400, 80, 0, 7); q.fill(); q.fillStyle = "rgba(170,120,66,.28)"; [[430, 380, 16], [476, 420, 22], [440, 436, 11], [482, 372, 9]].forEach(([x, y, a]) => { q.beginPath(); q.arc(x, y, a, 0, 7); q.fill(); }); q.restore();
      [[[wx, wy + wh + 10], [wx, wy + 180], [wx + 40, wy + 66], [wx + ww / 2, wy]], [[wx + ww, wy + wh + 10], [wx + ww, wy + 180], [wx + ww - 40, wy + 66], [wx + ww / 2, wy]], [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], [[wx, wy + 330], [wx + ww, wy + 330]], [[wx - 40, wy + wh], [wx + ww + 40, wy + wh]]].forEach((p, i) => drawTube(q, tube(p.map(([x, y]) => [x, y, i === 4 ? 20 : i > 1 ? 8 : 15]), 82 + i, 9, 0.02), M.bark, { dim: 0.8 }));
      // bed: carved headboard, two pillows (one never slept on), heavy blanket
      for (let i = 0; i < 7; i++) drawTube(q, tube([[220 + i * 110, 1130, 26], [220 + i * 110, 960, 22], [220 + i * 110, 850 - 44 * Math.sin((i / 6) * Math.PI), 24]], 90 + i, 9, 0.03), M.bark, { dim: 0.72 });
      drawTube(q, tube([[150, 880, 30], [340, 822, 28], [550, 790, 30], [760, 822, 28], [950, 880, 30]], 98, 9, 0.02), M.bark); [150, 950].forEach((x, i) => drawTube(q, tube([[x, 1420, 34], [x, 1100, 32], [x, 860, 34], [x, 826, 14]], 100 + i, 9, 0.03), M.bark));
      const pil = (x: number, y: number, w: number, h: number, a: number) => { q.save(); q.translate(x, y); q.rotate(a); q.shadowColor = "rgba(4,1,0,.7)"; q.shadowBlur = 30; q.shadowOffsetY = 16; const f = q.createLinearGradient(-w, -h, w * 0.7, h); f.addColorStop(0, "#fff0d2"); f.addColorStop(0.5, "#d9b987"); f.addColorStop(1, "#6d4a2a"); q.fillStyle = f; q.beginPath(); q.moveTo(-w, -h); q.quadraticCurveTo(0, -h * 0.74, w, -h); q.quadraticCurveTo(w * 0.9, 0, w, h); q.quadraticCurveTo(0, h * 0.8, -w, h); q.quadraticCurveTo(-w * 0.9, 0, -w, -h); q.fill(); q.shadowColor = "transparent"; q.lineCap = "round"; for (const [a1, b1, a2, b2] of [[-0.9, -0.85, -0.5, -0.3], [0.9, -0.85, 0.55, -0.35], [-0.9, 0.85, -0.55, 0.35], [0.9, 0.85, 0.5, 0.4], [-0.2, -0.6, 0.1, -0.15]]) { q.strokeStyle = "rgba(90,54,26,.35)"; q.lineWidth = 7; q.beginPath(); q.moveTo(a1 * w, b1 * h); q.quadraticCurveTo(a1 * w * 0.8, b2 * h, a2 * w, b2 * h); q.stroke(); } q.restore(); };
      pil(390, 1020, 170, 88, -0.05); pil(726, 1024, 168, 86, 0.05);
      const top = (x: number) => 1104 + n1(x * 0.006, 110) * 16 + n1(x * 0.02, 111) * 5, sheet = (dy: number, a: string, b: string) => { q.beginPath(); q.moveTo(118, H); for (let x = 118; x <= 982; x += 8) q.lineTo(x, top(x) + dy); q.lineTo(982, H); q.closePath(); const l = q.createLinearGradient(0, 1090 + dy, 0, 1560); l.addColorStop(0, a); l.addColorStop(1, b); q.fillStyle = l; q.fill(); };
      q.save(); q.shadowColor = "rgba(4,1,0,.7)"; q.shadowBlur = 26; q.shadowOffsetY = -6; sheet(0, "#f0d9ae", "#a87c4a"); q.shadowOffsetY = 8; sheet(62, "#8d5630", "#1b0e07"); q.restore();
      layer(q, (z) => { z.beginPath(); z.moveTo(118, H); for (let x = 118; x <= 982; x += 8) z.lineTo(x, top(x) + 64); z.lineTo(982, H); z.clip(); const r = rng(112); z.filter = "blur(17px)"; z.lineCap = "round"; for (let k = 0; k < 30; k++) { const x = 90 + r() * 900, y = 1150 + r() * 330, dx = (r() - 0.5) * 760, w = 18 + r() * 40; for (const [o, c] of [[0, "rgba(20,8,2,.3)"], [-w * 0.8, "rgba(236,172,104,.12)"]] as [number, string][]) { z.strokeStyle = c; z.lineWidth = w; z.beginPath(); z.moveTo(x, y + o); z.quadraticCurveTo(x + dx * 0.4, y + 40 + o, x + dx, y + 130 + r() * 60 + o); z.stroke(); } } });
      layer(q, (z) => { z.beginPath(); for (let x = 118; x <= 982; x += 8) z.lineTo(x, top(x)); for (let x = 982; x >= 118; x -= 8) z.lineTo(x, top(x) + 62); z.clip(); z.filter = "blur(5px)"; const r = rng(113); for (let k = 0; k < 26; k++) { const x = 118 + r() * 860; z.strokeStyle = r() < 0.6 ? "rgba(110,66,30,.3)" : "rgba(255,248,226,.5)"; z.lineWidth = 4 + r() * 9; z.beginPath(); z.moveTo(x, 1080); z.quadraticCurveTo(x + 26 * (r() - 0.5), 1130, x + 70 * (r() - 0.5), 1190); z.stroke(); } });
    }));
    g.save(); g.globalCompositeOperation = "screen"; g.filter = "blur(20px)"; const b = g.createLinearGradient(420, 420, 720, 1200); b.addColorStop(0, "rgba(255,220,160,.3)"); b.addColorStop(1, "rgba(255,210,140,.05)"); g.fillStyle = b; g.beginPath(); g.moveTo(250, 420); g.lineTo(590, 420); g.lineTo(930, 1210); g.lineTo(470, 1230); g.fill(); g.restore();
    const cx = 830, cy = 400, R = 104; put(g, still("clock", (q) => { q.shadowColor = "rgba(4,1,0,.8)"; q.shadowBlur = 30; q.shadowOffsetY = 14; const f = q.createRadialGradient(cx - 40, cy - 40, 10, cx, cy, R); f.addColorStop(0, "#f8e2b6"); f.addColorStop(1, "#b08950"); q.fillStyle = "#4a2a14"; q.beginPath(); q.arc(cx, cy, R + 17, 0, 7); q.fill(); q.shadowColor = "transparent"; q.fillStyle = f; q.beginPath(); q.arc(cx, cy, R, 0, 7); q.fill(); q.strokeStyle = "#e6ab52"; q.lineWidth = 4; q.beginPath(); q.arc(cx, cy, R + 9, 0, 7); q.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; q.strokeStyle = "#2a1609"; q.lineWidth = i % 3 ? 4 : 8; q.beginPath(); q.moveTo(cx + Math.sin(a) * 82, cy - Math.cos(a) * 82); q.lineTo(cx + Math.sin(a) * 95, cy - Math.cos(a) * 95); q.stroke(); } }));
    const hr = 2 + ss(0, 1, k) * 2.4; g.lineCap = "round"; g.strokeStyle = "#2a1609"; for (const [a, L, w] of [[hr / 12, 50, 9], [hr % 1, 76, 6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a * Math.PI * 2) * L, cy - Math.cos(a * Math.PI * 2) * L); g.stroke(); }
    const v = free([[960, 1420, 1], [985, 1200, 1], [930, 1010, 1], [968, 880, 1], [860, 850, 1], [760, 905, 1], [640, 960, 1], [520, 930, 1], [430, 1000, 1]], 12, 130, { gap: 46, size: 56, g: 0.45 + 0.5 * ss(0, 1, k) }); layer(g, (q) => drawCoil(q, v, true, Rd, LR, { t: u }), { shadow: DROP });
  });
};
const plate = (g: Ctx, { u, d }: SC) => {
  const k = clamp(u / d), X = 470, Y = 820;
  cam(g, 1.04 + 0.06 * k, 540, 880, () => {
    put(g, still("plate", (q) => {
      q.fillStyle = "#1c100a"; q.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) drawTube(q, tube([[70 + i * 140, 2000, 96], [66 + i * 140, 900, 96], [70 + i * 140, -80, 96]], 140 + i, 20, 0.01), M.bark, { dim: 0.52, fib: 0.7 }); glow(q, 380, 640, 900, "255,190,110", 0.3);
      q.save(); q.filter = "blur(30px)"; q.fillStyle = "rgba(4,1,0,.7)"; q.beginPath(); q.arc(X + 26, Y + 38, 352, 0, 7); q.fill(); q.restore();
      const ring = (r: number, a: string, b: string) => { const f = q.createLinearGradient(X - r, Y - r, X + r, Y + r); f.addColorStop(0, a); f.addColorStop(1, b); q.fillStyle = f; q.beginPath(); q.arc(X, Y, r, 0, 7); q.fill(); };
      ring(350, "#fff3d8", "#8a6238"); ring(340, "#ead0a0", "#b98f5a"); ring(300, "#a87c48", "#f0d8ac"); ring(286, "#e2c596", "#cfa872"); q.strokeStyle = "#8f2a1b"; q.lineWidth = 5; q.beginPath(); q.arc(X, Y, 321, 0, 7); q.stroke();
      const r = rng(150); q.lineCap = "round"; const gr: number[][] = []; for (let i = 0; i < 2300; i++) { const a = r() * 6.283, z = Math.sqrt(r()) * 208 * (0.96 + 0.04 * Math.sin(a * 5)); gr.push([z, a, r(), r()]); } gr.sort((a, b) => b[0] - a[0]);
      q.save(); q.filter = "blur(12px)"; q.fillStyle = "rgba(70,38,14,.6)"; q.beginPath(); q.arc(X + 12, Y + 16, 214, 0, 7); q.fill(); q.restore();
      for (const [z, a, e, f] of gr) { const x = X + Math.cos(a) * z, y = Y + Math.sin(a) * z - (1 - (z / 214) ** 2) * 22, n = z / 214, s = clamp(0.62 - (Math.cos(a) * 0.55 + Math.sin(a) * 0.5) * n * 0.55 + (f - 0.5) * 0.3), saf = n < 0.5 && e > 0.35, c = ramp(saf ? mat("#7a3d08", "#d58a1c", "#ffc648", "#ffe9a0") : mat("#6d4a26", "#c9a673", "#f3e2bd", "#fffaf0"), s); q.strokeStyle = "rgba(60,30,10,.25)"; q.lineWidth = 9; const o = e * 3.14, dx = Math.cos(o) * 8, dy = Math.sin(o) * 6; q.beginPath(); q.moveTo(x - dx + 2, y - dy + 3); q.lineTo(x + dx + 2, y + dy + 3); q.stroke(); q.strokeStyle = css(c); q.lineWidth = 6.5; q.beginPath(); q.moveTo(x - dx, y - dy); q.lineTo(x + dx, y + dy); q.stroke(); }
    }));
    // the last steam leaves the untouched plate
    layer(g, (q) => { q.lineCap = "round"; for (let i = 0; i < 4; i++) { q.strokeStyle = `rgba(255,236,204,${0.2 * (1 - k)})`; q.lineWidth = 26; q.beginPath(); for (let j = 0; j <= 20; j++) q.lineTo(400 + i * 52 + Math.sin(j * 0.32 + u * 1.1 + i * 2) * (8 + j * 1.5), 760 - j * 17 - u * 12); q.stroke(); } }, { blur: 14 });
    const S = tube([[918, 1290, 17], [914, 1140, 13], [910, 960, 11], [906, 800, 12]], 160, 8, 0.01), v = coil(S, { turns: 5.5, ph: 0.5, r: 9, seed: 161, gap: 44, size: 46, g: 0.25 + 0.75 * ss(0, 0.9, k), lift: 1 });
    layer(g, (q) => { drawCoil(q, v, false, Rd, LR, { t: u }); drawTube(q, S, IRON, { fib: 0.1 }); const f = q.createRadialGradient(884, 670, 8, 906, 710, 120); f.addColorStop(0, "#fff0d4"); f.addColorStop(0.45, "#a3937f"); f.addColorStop(1, "#332c26"); q.fillStyle = f; q.beginPath(); q.ellipse(906, 700, 60, 104, 0, 0, 7); q.fill(); q.strokeStyle = "rgba(255,240,214,.6)"; q.lineWidth = 4; q.stroke(); drawCoil(q, v, true, Rd, LR, { t: u }); }, { shadow: ["rgba(4,1,0,.75)", 22, 12, 18] });
  });
};
const anar = (g: Ctx, { u, d, c }: SC) => {
  const o = ss(c(24) - 0.1, c(24) + 0.8, u), X = 540, Y = 850, R = 318;
  cam(g, 1.02 + 0.09 * (u / d), 540, 870, () => {
    put(g, still("anar", (q) => {
      bg(q, 400, 640, 1.2, 170); shafts(q, 0, 0.12); planks(q, 1230, 171); q.save(); q.filter = "blur(30px)"; q.fillStyle = "rgba(4,1,0,.85)"; q.beginPath(); q.ellipse(X + 40, Y + R - 6, 330, 52, 0, 0, 7); q.fill(); q.restore();
      const body = (z: Ctx) => { z.beginPath(); for (let i = 0; i <= 120; i++) { const a = (i / 120) * 6.2832, r = R * (1 + 0.022 * Math.cos(a * 6 + 0.5) - 0.05 * Math.pow(Math.max(0, -Math.sin(a)), 6)); z.lineTo(X + Math.cos(a) * r * 1.03, Y + Math.sin(a) * r * 0.97); } z.closePath(); };
      const SK = mat("#3a0906", "#9c2a17", "#dd6a3c", "#ffd19a"); for (let i = 0; i < 9; i++) { const a = -1.57 + (i - 4) * 0.2; q.fillStyle = css(ramp(SK, 0.75 - Math.abs(i - 3) * 0.1)); q.beginPath(); q.moveTo(X + (i - 4) * 17 - 16, Y - R + 34); q.quadraticCurveTo(X + (i - 4) * 14, Y - R - 40, X + Math.cos(a) * 150 * (i % 2 ? 1 : 0.86), Y - R + 50 + Math.sin(a) * 150 * (i % 2 ? 1 : 0.86)); q.quadraticCurveTo(X + (i - 4) * 22 + 6, Y - R - 24, X + (i - 4) * 17 + 18, Y - R + 34); q.fill(); }
      const f = q.createRadialGradient(X - 120, Y - 130, 10, X - 30, Y - 30, R * 1.18); f.addColorStop(0, "#ffc48e"); f.addColorStop(0.16, "#e0663a"); f.addColorStop(0.5, "#a92c18"); f.addColorStop(0.82, "#5a120b"); f.addColorStop(1, "#2a0705"); body(q); q.fillStyle = f; q.fill();
      q.save(); body(q); q.clip(); const r = rng(172); for (let i = 0; i < 1500; i++) { const a = r() * 6.28, z = Math.sqrt(r()) * R; q.fillStyle = r() < 0.6 ? `rgba(255,200,140,${r() * 0.16})` : `rgba(50,8,4,${r() * 0.25})`; q.beginPath(); q.arc(X + Math.cos(a) * z, Y + Math.sin(a) * z, 1 + r() * 4, 0, 7); q.fill(); } for (let i = 0; i < 26; i++) { const a = r() * 6.28; q.strokeStyle = `rgba(255,190,130,${0.05 + r() * 0.1})`; q.lineWidth = 2 + r() * 8; q.beginPath(); q.moveTo(X + Math.cos(a) * 40, Y - R + 30); q.quadraticCurveTo(X + Math.cos(a) * R, Y - 60, X + Math.cos(a) * 130, Y + R); q.stroke(); } const s = q.createLinearGradient(X + R * 0.6, 0, X + R * 1.05, 0); s.addColorStop(0, "rgba(255,170,90,0)"); s.addColorStop(1, "rgba(255,180,100,.4)"); q.fillStyle = s; q.fillRect(X, Y - R, R * 1.2, R * 2); q.restore();
    }));
    if (o > 0.01) {
      const at = (k: number, sd: number) => hole(g, X + 24, Y + 6, 148, 232, k, sd, o);
      [[1.12, "#4a0f08"], [1.04, "#e9c48c"], [0.95, "#8f6236"], [0.89, "#1b0a05"]].forEach(([k, q], i) => { at(k as number, 174 + (i >> 1)); g.fillStyle = q as string; g.fill(); });
      g.save(); at(0.87, 175); g.clip(); g.fillStyle = "#0a0402"; g.fillRect(200, 400, 700, 900); const r = rng(176); for (let i = 0; i < 8; i++) { const x = 440 + i * 32; g.strokeStyle = `rgba(214,170,112,${0.16 + r() * 0.24})`; g.lineWidth = 3 + r() * 7; g.beginPath(); g.moveTo(x, 600); g.bezierCurveTo(x + r() * 60 - 30, 760, x + r() * 80 - 40, 900, x + r() * 40 - 20, 1100); g.stroke(); } for (let i = 0; i < 9; i++) { const x = 470 + r() * 190, y = 990 + r() * 80, f = g.createRadialGradient(x - 4, y - 5, 1, x, y, 15); f.addColorStop(0, "#a05a3a"); f.addColorStop(1, "#250a06"); g.fillStyle = f; g.beginPath(); g.ellipse(x, y, 13, 9, r() * 3, 0, 7); g.fill(); } g.restore(); glow(g, X - 10, Y - 90, 180, "255,200,130", 0.12 * o);
      const q = rng(177); for (let i = 0; i < 46; i++) { const z = u - c(24) - q() * 1.2, x = X + 24 + (q() - 0.5) * 200, y = Y + (q() - 0.3) * 260; if (z > 0) { g.fillStyle = `rgba(236,196,140,${0.5 * clamp(1 - z / 2.2)})`; g.beginPath(); g.arc(x + Math.sin(z * 2 + i) * 12, y + z * 90, 1 + q() * 3, 0, 7); g.fill(); } }
    }
    const v = free([[130, 1420, 1], [190, 1300, 1], [170, 1190, 1], [270, 1150, 1], [380, 1190, 1], [520, 1205, 1], [660, 1190, 1], [800, 1120, 1], [880, 980, 1]], 13, 178, { gap: 50, size: 58, g: 0.55 + 0.4 * ss(0, d, u) }); layer(g, (z) => drawCoil(z, v, true, Rd, LR, { t: u }), { shadow: DROP });
  });
};
const jars = (g: Ctx, { u, d, c }: SC) => {
  const jar = (q: Ctx, x: number, y: number, R: number, hh: number, tx: string, s: number, seed: number, fs: number) => {
    drawTube(q, tube([[x, y, R * 0.94], [x, y - hh * 0.12, R], [x, y - hh * 0.45, R * 0.88], [x, y - hh * 0.78, R], [x, y - hh * 0.9, R * 0.74], [x, y - hh * 0.96, R * 0.72], [x, y - hh, R * 0.86]], seed, 5, 0.004), CLAY, { fib: 0.06, dim: s });
    for (const [f, w, col] of [[0.14, 5, "#7c2418"], [0.19, 2, "#a5702a"], [0.74, 5, "#7c2418"], [0.69, 2, "#a5702a"], [0.97, 4, "#a5702a"]] as [number, number, string][]) { const rr = R * (f > 0.9 ? 0.78 : f > 0.6 ? 0.97 : 0.98); q.strokeStyle = col; q.globalAlpha = 0.8; q.lineWidth = w; q.beginPath(); q.ellipse(x, y - hh * f, rr, rr * 0.1, 0, 0.06, Math.PI - 0.06); q.stroke(); q.globalAlpha = 1; }
    const w = R * 1.42, h = hh * 0.36; q.save(); q.translate(x, y - hh * 0.44); q.shadowColor = "rgba(20,8,2,.6)"; q.shadowBlur = 9; q.shadowOffsetY = 4; const l = q.createLinearGradient(-w / 2, 0, w / 2, 0); l.addColorStop(0, "#f6e2b8"); l.addColorStop(1, "#c79f66"); q.fillStyle = l; q.fillRect(-w / 2, -h / 2, w, h); q.shadowColor = "transparent"; q.strokeStyle = "#7c2418"; q.lineWidth = 2.5; q.strokeRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14); ctext(q, tx, 0, 0, `400 ${fs}px Nastaliq`, "#2a1609"); q.restore();
  };
  const shelf = (q: Ctx, y: number, s: number) => { q.save(); q.filter = "blur(18px)"; q.fillStyle = "rgba(4,1,0,.6)"; q.fillRect(0, y + 30, W, 70); q.restore(); drawTube(q, tube([[-40, y + 24, 27], [540, y + 24, 27], [1120, y + 24, 27]], s, 20, 0.02), M.bark, { dim: 0.95 }); };
  const f = ss(c(26) - 0.3, c(26) + 0.6, u);
  cam(g, lerp(1.04, 1.24, ss(0, d, u)), lerp(540, 556, f), lerp(860, 1010, f), () => {
    put(g, still("jars", (q) => { bg(q, 540, 860, 1.05, 180); for (let i = 0; i < 9; i++) drawTube(q, tube([[60 + i * 122, 2000, 66], [60 + i * 122, -60, 66]], 181 + i, 30, 0.01), M.bark, { dim: 0.26, fib: 0.6 }); glow(q, 540, 900, 760, "255,186,100", 0.28); shelf(q, 660, 191); shelf(q, 1250, 192); jar(q, 215, 660, 118, 340, "صرع", 0.9, 193, 54); jar(q, 540, 660, 134, 400, "مالیخولیا", 0.95, 194, 42); jar(q, 868, 660, 118, 330, "سهر", 0.9, 195, 54); jar(q, 196, 1250, 112, 350, "سرسام", 0.86, 196, 46); jar(q, 900, 1250, 112, 340, "مانیا", 0.86, 197, 48); }));
    glow(g, 552, 1040, 420, "255,140,80", 0.34 * f);
    const v1 = free([[556, 850, -1], [548, 770, 1], [470, 730, 1], [380, 800, 1], [350, 930, 1], [380, 1060, 1], [330, 1180, 1], [360, 1290, 1], [300, 1380, 1]], 13, 200, { gap: 44, size: 58, g: 0.2 + 0.8 * ss(0.1, d * 0.9, u) }), v2 = free([[560, 850, -1], [580, 762, 1], [660, 740, 1], [740, 820, 1], [752, 950, 1], [716, 1080, 1], [770, 1200, 1], [740, 1310, 1]], 11, 207, { gap: 46, size: 54, g: 0.12 + 0.85 * ss(0.3, d, u) });
    put(g, still("jar love", (q) => jar(q, 556, 1250, 156, 420, "عشق", 1.05, 198, 88)));
    layer(g, (q) => [v1, v2].forEach((v) => { drawCoil(q, v, true, Rd, LR, { t: u }); }), { shadow: DROP });
  });
};
const gazelle = (q: Ctx, x: number, y: number, s: number, flip: number, graze: number, seed: number) => {
  q.save(); q.translate(x, y); q.scale(s * flip, s); const T = (c: [number, number, number][], k: number, dim = 1) => drawTube(q, tube(c, seed + k, 4, 0.02), DEER, { fib: 0.4, dim }), L = (p: [number, number, number][], k: number, dim: number) => T(p, k, dim);
  L([[-40, 10, 9], [-34, 60, 5.5], [-40, 98, 4], [-34, 134, 4]], 1, 0.55); L([[50, 6, 13], [48, 52, 7], [38, 90, 4.4], [46, 134, 4]], 2, 0.55);
  T([[86, -18, 5], [98, -4, 4], [100, 12, 2]], 3); T([[82, -8, 20], [58, -10, 32], [16, -4, 30], [-28, -4, 31], [-60, -10, 26], [-74, -18, 14]], 4);
  L([[-56, 8, 10], [-60, 60, 5.5], [-56, 98, 4], [-60, 136, 4]], 5, 1); L([[66, 4, 17], [80, 50, 8], [66, 90, 4.6], [73, 136, 4]], 6, 1);
  const n = (a: V, b: V): V => ({ x: lerp(a.x, b.x, graze), y: lerp(a.y, b.y, graze) }), N1 = n({ x: -90, y: -60 }, { x: -104, y: 6 }), N2 = n({ x: -100, y: -102 }, { x: -128, y: 52 });
  T([[-62, -14, 21], [N1.x, N1.y, 13], [N2.x, N2.y, 11]], 7); q.translate(N2.x, N2.y); q.rotate(-graze * 0.95);
  T([[2, -10, 3.6], [14, -46, 3.2], [4, -82, 2.4], [14, -106, 1.2]], 9, 0.8); T([[6, 2, 9], [-6, -2, 14], [-26, 3, 11], [-46, 12, 7], [-54, 16, 4]], 8); T([[-4, -12, 4], [4, -50, 3.4], [-8, -86, 2.6], [0, -112, 1.2]], 10); leaf(q, 6, -8, 34, -1.9, DEER, seed + 11, 0.9); q.fillStyle = "#0d0502"; q.beginPath(); q.arc(-14, -3, 2.8, 0, 7); q.fill(); q.restore();
};
const desert = (g: Ctx, { u, d, c }: SC) => {
  const dune = (q: Ctx, y0: number, amp: number, fr: number, sd: number, a: string, b: string, lit: number) => { const Y = (x: number) => y0 + n1(x * fr, sd) * amp + n1(x * fr * 2.7, sd + 3) * amp * 0.22; q.save(); q.beginPath(); q.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 6) q.lineTo(x, Y(x)); q.lineTo(W + 10, H); q.closePath(); const l = q.createLinearGradient(0, y0 - amp, 0, y0 + 420); l.addColorStop(0, a); l.addColorStop(1, b); q.fillStyle = l; q.fill(); q.clip(); const r = rng(sd * 7); for (let i = 0; i < 210; i++) { const x = r() * W, k = r(), y = Y(x) + 14 + k * 380; q.strokeStyle = `rgba(255,206,130,${0.12 * (1 - k) * lit + 0.015})`; q.lineWidth = 1 + k * 3; q.beginPath(); q.moveTo(x - 90, y + 8 + n1(x, 2) * 8); q.quadraticCurveTo(x, y - 8, x + 90, y + 7); q.stroke(); } q.restore(); q.strokeStyle = `rgba(255,216,146,${0.75 * lit})`; q.lineWidth = 3; q.beginPath(); for (let x = -10; x <= W + 10; x += 6) q.lineTo(x, Y(x)); q.stroke(); return Y; };
  const k = clamp(u / d);
  cam(g, 1.14 - 0.1 * ss(0, 1, k), lerp(480, 600, k), 900, () => {
    put(g, still("desert", (q) => { bg(q, 700, 470, 1.35, 210); const r = rng(211); for (let i = 0; i < 130; i++) { q.fillStyle = `rgba(255,232,184,${0.1 + r() * 0.6})`; q.beginPath(); q.arc(r() * W, r() * 760, 0.7 + r() * 1.7, 0, 7); q.fill(); } glow(q, 716, 420, 560, "255,206,130", 0.75); const m = q.createRadialGradient(676, 380, 10, 716, 420, 146); m.addColorStop(0, "#fff8e2"); m.addColorStop(0.7, "#f6dba4"); m.addColorStop(1, "#d8a964"); q.fillStyle = m; q.beginPath(); q.arc(716, 420, 142, 0, 7); q.fill(); q.fillStyle = "rgba(170,116,58,.24)"; [[680, 390, 28], [760, 460, 38], [700, 486, 18], [770, 370, 15]].forEach(([x, y, a]) => { q.beginPath(); q.arc(x, y, a, 0, 7); q.fill(); }); dune(q, 800, 60, 0.0032, 212, "#6b4322", "#2c190d", 0.5); dune(q, 920, 74, 0.0028, 215, "#8a5a2e", "#2e1a0d", 0.8); }));
    const a = ss(c(29) - 0.35, c(29) + 0.5, u); if (a > 0) { put(g, still("deer 1", (q) => { gazelle(q, 640, 838, 1.06, 1, 0, 230); gazelle(q, 870, 862, 0.92, -1, 1, 250); gazelle(q, 392, 884, 0.74, -1, 0, 270); }), a); }
    put(g, still("desert 2", (q) => { dune(q, 1120, 86, 0.0021, 218, "#a06c38", "#2a170b", 1); dune(q, 1390, 60, 0.0026, 222, "#6d4220", "#150a05", 0.7); }));
    // one line of footprints walks away from us
    const n = 13, f = ss(0, c(29) + 0.3, u) * n, C = (p: number): V => ({ x: 150 + 400 * Math.sin(p * 2), y: lerp(1400, 1080, Math.pow(p, 0.72)) });
    for (let i = 0; i < n; i++) { const p = i / n, w = clamp(f - i); if (!w) continue; const a = C(p), b = C(p + 0.03), z = lerp(1.15, 0.34, p), an = Math.atan2((b.y - a.y) / 0.5, b.x - a.x), sd = i % 2 ? 21 : -21; g.save(); g.translate(a.x, a.y); g.scale(z, z * 0.5); g.rotate(an + Math.PI / 2); g.translate(sd, 0); g.globalAlpha = w * 0.92; g.fillStyle = "rgba(28,12,4,.82)"; g.beginPath(); g.ellipse(0, -12, 12, 20, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, 19, 9, 12, 0, 0, 7); g.fill(); g.strokeStyle = "rgba(255,218,150,.5)"; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, -11, 14, 23, 0, -0.7, 1.4); g.stroke(); g.restore(); }
  });
};
const mount = (g: Ctx, { u, d }: SC) => {
  const hit = Math.min(d * 0.55, 1.15), PX = 520, PY = 800, a = u < hit ? lerp(0.36, 0, Math.pow(clamp((u - hit + 0.55) / 0.55), 2.6)) : 0.05 * Math.exp(-(u - hit) * 5) * Math.sin((u - hit) * 14), q0 = u - hit;
  const ridge = (x: number) => 250 + Math.abs(x - 560) * 0.62 + n1(x * 0.011, 300) * 74 + n1(x * 0.045, 301) * 22;
  cam(g, 1.04 + 0.06 * (u / d), 540, 860, () => {
    put(g, still("mount", (q) => {
      bg(q, 800, 330, 1.35, 302); shafts(q, 120, 0.14); const w = 540, h = 960, o = q.createImageData(w, h), F = (x0: number, y0: number) => { let s = 0, m = 1, f = 0.0052; let x = x0 + (n2(x0 * 0.006, y0 * 0.006) - 0.5) * 210, y = y0 + (n2(x0 * 0.006 + 40, y0 * 0.006 + 7) - 0.5) * 210; for (let i = 0; i < 6; i++) { s += (1 - Math.abs(n2(x * f + i * 9.3, y * f * 0.8 + i * 5.7) - 0.5) * 2) * m; m *= 0.5; f *= 1.93; const q = x * 0.8 - y * 0.6; y = x * 0.6 + y * 0.8; x = q; } return s; }, hh = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) hh[y * w + x] = F(x * 2, y * 2) * 46;
      for (let y = 1; y < h; y++) for (let x = 1; x < w; x++) { if (y * 2 < ridge(x * 2)) continue; const i = y * w + x, dx = hh[i] - hh[i - 1], dy = hh[i] - hh[i - w], z = 1 / Math.hypot(dx, dy, 1), dep = (y * 2 - ridge(x * 2)) / 1400, s = clamp((dx * 0.6 + dy * 0.55 + 0.52) * z * 0.86 - dep * 0.3 + (1 - ss(0, 0.05, dep)) * 0.22), k = ramp(mixMat(M.bark, M.dead, 0.42), s); o.data.set([k[0], k[1], k[2], 255], i * 4); }
      const t = document.createElement("canvas"); t.width = w; t.height = h; t.getContext("2d")!.putImageData(o, 0, 0); q.imageSmoothingQuality = "high"; q.drawImage(t, 0, 0, W, H);
    }));
    if (q0 > 0) { // the crack that the axe opens
      const r = rng(310), L = ss(0, 0.8, q0); g.save(); g.lineCap = "round"; g.lineJoin = "round"; for (const [a0, n, w0] of [[1.5, 14, 30], [2.5, 10, 19], [0.5, 10, 18], [-1.2, 10, 18], [3.6, 8, 14]]) { let x = PX, y = PY, an = a0; const p: V[] = [{ x, y }]; for (let i = 0; i < n; i++) { an += (r() - 0.5) * 1.1; an = lerp(an, a0, 0.4); x += Math.cos(an) * 46; y += Math.sin(an) * 46; p.push({ x, y }); } const m = Math.max(1, Math.floor(n * L)); for (const [w, col] of [[1, "#080301"], [0.34, `rgba(255,150,70,${0.95 * Math.exp(-q0 * 0.3)})`]] as [number, string][]) for (let i = 0; i < m; i++) { g.strokeStyle = col; g.lineWidth = w0 * w * (1 - i / n); g.beginPath(); g.moveTo(p[i].x, p[i].y); g.lineTo(p[i + 1].x, p[i + 1].y); g.stroke(); } } g.restore();
      glow(g, PX, PY, 420, "255,190,100", 0.95 * Math.exp(-q0 * 4)); const s = rng(311); for (let i = 0; i < 70; i++) { const an = s() * 6.28, v = 140 + s() * 520, z = Math.min(q0, 1.3), x = PX + Math.cos(an) * v * z * 0.8, y = PY + Math.sin(an) * v * z * 0.6 + 420 * z * z, l = clamp(1 - q0 / (0.5 + s() * 0.8)); if (l > 0) { g.fillStyle = `rgba(255,${190 + s() * 60},120,${l})`; g.beginPath(); g.arc(x, y, 1.5 + s() * 3.5, 0, 7); g.fill(); } }
    }
    // Farhad's axe, with the vine already up its handle
    g.save(); g.translate(1010, 1400); g.rotate(a); g.translate(-1010, -1400);
    layer(g, (q) => { const HD = tube([[1010, 1400, 27], [880, 1210, 23], [750, 1010, 21], [640, 800, 22], [604, 726, 20]], 312, 8, 0.02), v = coil(HD, { turns: 5, ph: 0.8, r: 11, s0: 0.05, s1: 0.78, seed: 313, gap: 42, size: 52, lift: 0.9 }); drawCoil(q, v, false, Rd, LR, { t: u }); drawTube(q, HD, M.bark); drawTube(q, tube([[522, 804, 4], [560, 776, 20], [622, 758, 36], [690, 740, 34], [756, 742, 22], [806, 770, 8]], 314, 6, 0.01), IRON, { fib: 0.5 }); drawCoil(q, v, true, Rd, LR, { on: HD, t: u }); }, { shadow: ["rgba(4,1,0,.8)", 30, 18, 30] });
    g.restore();
  });
};
const origin = (g: Ctx, { u, d, c }: SC) => {
  const k = ss(0.2, c(32) + 1, u);
  cam(g, 1.12, 540, lerp(800, 1090, ss(c(32) - 0.7, c(32) + 0.6, u)), () => {
    put(g, sceneBg("origin", 540, 520, 1.2, 320, 60)); wood(g, carve("عشق", 330, 560, 520)); put(g, lip("lip origin", 850, 321));
    glow(g, 540, 1180, 420, "255,206,120", 0.4 * k);
    reveal(g, still("origin net", (q) => { const n: Branch[] = [], r = rng(322); for (const [a, l, w] of [[1.57, 150, 15], [1.95, 150, 13], [1.2, 150, 13], [2.4, 150, 10], [0.75, 150, 10]]) grow(n, [], 540, 846, a, l, w, 3, r, -0.05, 8); n.sort((a, b) => b.d - a.d).forEach((b) => drawTube(q, b.T, M.root, { fib: 0.4 })); }), 540, 850, 20 + k * 900, ["rgba(255,206,120,.5)", 14, 0, 0]);
    const z = ss(c(32) + 0.1, c(32) + 0.8, u); if (z > 0) { g.save(); g.globalAlpha = z; g.fillStyle = "rgba(14,7,3,.72)"; g.filter = "blur(26px)"; g.beginPath(); g.ellipse(540, 1240, 250, 120, 0, 0, 7); g.fill(); g.filter = "none"; g.shadowColor = "rgba(255,196,100,.9)"; g.shadowBlur = 40; g.font = "italic 500 210px EBGaramond"; g.direction = "ltr"; g.textAlign = "center"; g.fillStyle = "#ffe6ae"; g.fillText("iš", 540, 1296); g.restore(); }
  });
};
const lights = (g: Ctx, { u, d }: SC) => {
  put(g, still("bg lights", (q) => { bg(q, 540, 860, 0.42, 330); layer(q, (z) => [[90, 60], [330, 26], [820, 34], [1000, 70]].forEach(([x, r], i) => drawTube(z, tube([[x, 1960, r * 1.2], [x + 20, 900, r], [x - 14, -40, r * 0.8]], 331 + i, 30), M.bark, { dim: 0.32, fib: 0.5 })), { blur: 5, alpha: 0.8 }); }));
  const E = d * 0.8, P = (s: number, t: number): V => { const k = clamp(t / E), m = ss(0, 1, k), w = (1 - m) * 150; return { x: 540 + s * (400 * (1 - m) + 13) + Math.sin(t * 2.1 + s) * w, y: 860 + s * 330 * (1 - m) + Math.cos(t * 1.7 + s * 2) * w * 0.9 }; };
  for (const s of [-1, 1]) { const col = s < 0 ? "255,122,70" : "255,190,104"; for (let i = 44; i >= 0; i--) { const t = u - i * 0.035; if (t < -0.6) continue; const p = P(s, t), a = 1 - i / 45; glow(g, p.x, p.y, 16 + a * 30, col, a * 0.4); } const p = P(s, u); glow(g, p.x, p.y, 250, col, 0.55); glow(g, p.x, p.y, 40, "255,246,220", 1); }
  const b = ss(E * 0.9, d, u); glow(g, 540, 860, 300 + 620 * b, "255,158,78", 0.66 * b);
};
const scales = (g: Ctx, { u, d }: SC) => {
  const a = 0.13 * Math.sin(u * 1.35 + 0.5), PX = 540, PY = 520, L = 312;
  cam(g, 1.02 + 0.05 * (u / d), 540, 880, () => {
    put(g, still("scales", (q) => { bg(q, 540, 640, 1.25, 340); shafts(q, 60, 0.12); planks(q, 1300, 341); drawTube(q, tube([[540, 1300, 150], [540, 1280, 120], [540, 1252, 40], [540, 1200, 26], [540, 900, 20], [540, 600, 17], [540, 500, 24], [540, 440, 8]], 342, 6, 0.004), M.gold, { fib: 0.25 }); }));
    layer(g, (q) => {
      const E = (s: number): V => ({ x: PX + Math.cos(a) * L * s, y: PY + Math.sin(a) * L * s }), l = E(-1), r = E(1); drawTube(q, tube([[l.x, l.y, 7], [lerp(l.x, PX, 0.5), lerp(l.y, PY, 0.5) - 26, 12], [PX, PY - 14, 18], [lerp(r.x, PX, 0.5), lerp(r.y, PY, 0.5) - 26, 12], [r.x, r.y, 7]], 343, 6, 0.004), M.gold, { fib: 0.2 });
      [l, r].forEach((p, i) => { const y = p.y + 400, w = 158; q.strokeStyle = "#c9913f"; q.lineWidth = 3; q.setLineDash([9, 5]); for (const f of [-1, -0.25, 1]) { q.beginPath(); q.moveTo(p.x, p.y); q.lineTo(p.x + f * w, y); q.stroke(); } q.setLineDash([]);
        const f = q.createLinearGradient(p.x - w, 0, p.x + w, 0); f.addColorStop(0, "#ffe6ac"); f.addColorStop(0.45, "#c98d3c"); f.addColorStop(1, "#5a3312"); q.fillStyle = "#4a2a10"; q.beginPath(); q.ellipse(p.x, y, w, 24, 0, 0, 7); q.fill();
        if (i === 0) { const v = free([[p.x - 90, y - 4, 1], [p.x - 30, y - 70, 1], [p.x + 60, y - 60, 1], [p.x + 70, y - 140, 1], [p.x - 10, y - 170, 1], [p.x - 50, y - 110, 1], [p.x + 20, y - 30, 1], [p.x + 100, y - 20, 1]], 11, 344, { gap: 26, size: 62 }); drawCoil(q, v, true, Rd, LR, { t: u }); }
        else { glow(q, p.x, y - 92, 250, "255,206,120", 0.7); glow(q, p.x, y - 92, 84, "255,248,226", 1); }
        q.fillStyle = f; q.beginPath(); q.ellipse(p.x, y, w, 24, 0, 0, Math.PI); q.bezierCurveTo(p.x - w * 0.8, y + 84, p.x + w * 0.8, y + 84, p.x + w, y); q.fill();
        if (i === 0) ctext(q, "عَشَقه", p.x, y + 160, "400 104px Nastaliq", "#ffb08c"); else { q.font = "italic 500 128px EBGaramond"; q.direction = "ltr"; q.textAlign = "center"; q.fillStyle = "#ffe0a0"; q.fillText("iš", p.x, y + 182); } });
    }, { shadow: ["rgba(4,1,0,.6)", 22, 12, 20] });
  });
};
const pill = (g: Ctx, x: number, y: number, w: number, h: number, a: string, b: string, c: string) => { g.save(); g.shadowColor = "rgba(4,1,0,.8)"; g.shadowBlur = 40; g.shadowOffsetY = 20; const l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, a); l.addColorStop(0.5, b); l.addColorStop(1, c); g.fillStyle = l; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); g.restore(); };
const comment = (g: Ctx, { u, d }: SC) => {
  put(g, sceneBg("cta", 540, 820, 1.2, 41, 80)); put(g, lip("lip cta", 1500, 51));
  cam(g, 1.02 + 0.03 * (u / d), 540, 900, () => {
    pill(g, 110, 800, 860, 170, "#3c2413", "#2a180c", "#1c0f07"); g.strokeStyle = "rgba(255,206,120,.8)"; g.lineWidth = 4; g.beginPath(); g.roundRect(112, 802, 856, 166, 83); g.stroke();
    const s = "به نظر من…", n = Math.floor(clamp((u - 0.15) / 1) * s.length); g.font = "900 62px Estedad"; g.direction = "rtl"; g.textAlign = "right"; g.fillStyle = "#fbebcb"; g.fillText(s.slice(0, n), 900, 906); if (u % 0.9 < 0.55) { g.fillStyle = "#ffc766"; g.fillRect(900 - g.measureText(s.slice(0, n)).width - 14, 846, 5, 78); }
    const v = free([[120, 1530, 1], [92, 1420, 1], [150, 1310, 1], [98, 1190, 1], [134, 1080, 1], [120, 980, 1], [230, 962, 1], [330, 985, 1]], 14, 101, { gap: 54, size: 62, g: 0.35 + 0.65 * ss(0, d, u) }); layer(g, (q) => drawCoil(q, v, true, Rd, LR, { t: u }), { shadow: DROP });
  });
};
const cta = (g: Ctx, { u, d }: SC) => {
  put(g, sceneBg("cta", 540, 820, 1.2, 41, 80)); put(g, still("cta tree", (q) => layer(q, (z) => { const { mains, br } = theTree(); br.forEach((b) => drawTube(z, b.T, M.dead)); [...mains].reverse().forEach((b) => drawTube(z, b, M.dead)); }, { blur: 5, alpha: 0.42, dy: 40 }))); put(g, lip("lip cta", 1500, 51));
  const p = ss(1.75, 1.95, u) * (1 - ss(1.95, 2.25, u)), done = u > 1.95, y = 980; glow(g, 540, 980, 560, "255,196,110", 0.26 + 0.3 * p);
  g.save(); g.globalAlpha = ss(0, 0.4, u); g.shadowColor = "#080301"; g.shadowBlur = 40; g.shadowOffsetY = 8; g.font = "900 128px Estedad"; g.direction = "rtl"; g.textAlign = "center"; g.fillStyle = "#fbebcb"; g.fillText("اگرلوژی", 540, 772); g.restore();
  const B = tube([[205, y, 78], [540, y, 78], [875, y, 78]], 4, 9, 0), k = ss(0.6, 2.2, u), v = free([[330, 1520, 1], [300, 1420, 1], [352, 1310, 1], [286, 1190, 1], [212, 1085, 1]], 15, 101, { gap: 56, size: 62, g: 0.4 + 0.6 * ss(0, 0.9, u) }), cs = [coil(B, { turns: 1.6, ph: 0.9, r: 14, s0: 0, s1: 0.2, seed: 105, gap: 34, size: 58, g: Math.max(0.02, k) }), coil(B, { turns: 1.6, ph: 2.4, r: 12, s0: 0.88, s1: 1, seed: 117, gap: 30, size: 58, g: Math.max(0.02, k) })];
  g.save(); g.translate(540, y); g.scale(1 - p * 0.04, 1 - p * 0.04); g.translate(-540, -y); cs.forEach((c) => drawCoil(g, c, false, Rd, LR, { t: u }));
  pill(g, 150, y - 80, 780, 160, "#ffe2a4", "#eab257", "#b57a2f"); g.strokeStyle = "rgba(255,246,214,.75)"; g.lineWidth = 3; g.beginPath(); g.roundRect(154, y - 76, 772, 152, 76); g.stroke(); g.fillStyle = "#241207"; g.font = "900 84px Estedad"; g.direction = "rtl"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(done ? "دنبال شد" : "دنبال کن", 540, y + 4); g.textBaseline = "alphabetic";
  layer(g, (q) => { drawCoil(q, v, true, Rd, LR, { t: u }); cs.forEach((c) => drawCoil(q, c, true, Rd, LR, { t: u })); }, { shadow: ["rgba(4,1,0,.6)", 12, 5, 9] }); g.restore(); void d;
};

// ── cutting list: scene, first phrase, dissolve into it (seconds; 0 = hard cut) ──
const CUT: [string, (g: Ctx, s: SC) => void, number, number][] = [
  ["word", word, 0, 0], ["name", name, 4, 0.3], ["root", root, 6, 0], ["climb", climb, 8, 0.25], ["whole", whole, 10, 0.3], ["sap", sap, 12, 0], ["hollow", hollow, 13, 0.4], ["book", book, 15, 0.4], ["heart", heart, 18, 0.4], ["bed", bed, 21, 0.35], ["plate", plate, 22, 0], ["anar", anar, 23, 0], ["jars", jars, 25, 0.3], ["desert", desert, 27, 0.4], ["mount", mount, 30, 0], ["origin", origin, 31, 0.4], ["lights", lights, 33, 0.35], ["scales", scales, 35, 0.4], ["comment", comment, 38, 0.3], ["cta", cta, 39, 0.35],
];
const startOf = (i: number) => (i === 0 ? 0 : i >= CUT.length ? TOTAL : CUT[i][2] >= PH.length ? PH[PH.length - 1].e + 0.3 : PH[CUT[i][2]].s - 0.14);
export const SCENES = CUT.map(([id], i) => ({ id, s: startOf(i), e: startOf(i + 1) }));
const run = (g: Ctx, i: number, t: number) => { const { s, e } = SCENES[i]; g.save(); CUT[i][1](g, { u: t - s, d: e - s, c: (k) => (PH[k] ? PH[k].s : e) - s }); g.restore(); };

const caption = (g: Ctx, t: number) => {
  const i = PH.findIndex((p, k) => t >= p.s - 0.06 && t < Math.min(p.e + 0.3, (PH[k + 1]?.s ?? 1e9) - 0.06)); if (i < 0) return;
  const p = PH[i]; let gold = false; const ws = p.tx.split(" ").map((w) => { const on = gold || w.startsWith("*"); if ((w.match(/\*/g) ?? []).length === 1) gold = !gold; return { w: w.replace(/\*/g, ""), on }; });
  g.save(); g.direction = "rtl"; g.textAlign = "right"; let fs = 72; const wd = () => { g.font = `900 ${fs}px Estedad`; return ws.reduce((a, q) => a + g.measureText(q.w).width, 0) + (ws.length - 1) * fs * 0.27; }; while (wd() > 930) fs -= 2;
  let x = 540 + wd() / 2; const n = p.tx.length; let seen = 0;
  for (const [j, q] of ws.entries()) { const at = (p.w?.[j] ?? p.s + ((p.e - p.s) * 0.8 * seen) / n) - 0.06, a = ss(at, at + 0.16, t); seen += q.w.length + 1; g.globalAlpha = a; g.fillStyle = q.on ? "#ffc766" : "#fbebcb"; for (const [c, b, y] of [["#080301", 26, 4], ["#080301", 6, 2]] as [string, number, number][]) { g.shadowColor = c; g.shadowBlur = b; g.shadowOffsetY = y; g.fillText(q.w, x, 1490 + (1 - a) * 10); } x -= g.measureText(q.w).width + fs * 0.27; }
  g.restore();
};
export { TOTAL };
export const paint = (g: Ctx, t: number) => {
  let i = SCENES.length - 1; while (i > 0 && t < SCENES[i].s) i--;
  g.fillStyle = "#1c100a"; g.fillRect(0, 0, W, H);
  const x = CUT[i][3], a = x ? ss(0, x, t - SCENES[i].s) : 1;
  if (a < 1 && i > 0) { run(g, i - 1, t); layer(g, (q) => run(q, i, t), { alpha: a }); } else run(g, i, t);
  motes(g, t + 3, 70); finish(g); caption(g, t);
  const o = ss(TOTAL - 0.35, TOTAL, t); if (o > 0) { g.fillStyle = `rgba(14,8,5,${o})`; g.fillRect(0, 0, W, H); }
};
