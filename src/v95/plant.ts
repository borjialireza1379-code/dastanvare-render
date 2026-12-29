// v95 «عشقه» · drawing kit: lit bark tubes, a recursive tree, a vine that coils in front of and behind a limb, heart-shaped leaves.
// Pure canvas 2D and a pure function of its inputs, so the same code serves the stills (videos/95/peek.mjs) and Remotion.
export const W = 1080, H = 1920;
export type V = { x: number; y: number };
export type Ctx = CanvasRenderingContext2D;
type C = [number, number, number];
export type Mat = [C, C, C, C]; // dark, mid, light, highlight

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const rng = (s: number) => {
  let a = s >>> 0 || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const n1 = (x: number, seed = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h1(i + seed * 57.3), h1(i + 1 + seed * 57.3), u) * 2 - 1; };

const hex = (h: string): C => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as C;
export const mat = (...h: string[]) => h.map(hex) as unknown as Mat;
export const css = (c: C, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mixC = (a: C, b: C, t: number): C => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const mixMat = (a: Mat, b: Mat, t: number) => a.map((c, i) => mixC(c, b[i], t)) as unknown as Mat;
export const ramp = (m: Mat, s: number): C => { const k = clamp(s) * 3, i = Math.min(2, Math.floor(k)); return mixC(m[i], m[i + 1], k - i); };

export const M = {
  bark: mat("#1a0d06", "#5f3a19", "#b77e3c", "#f7cf8a"),
  dead: mat("#14100d", "#4b4037", "#93866f", "#d9ccb2"),
  vineG: mat("#121a0a", "#46592a", "#8d9c4d", "#dbe09a"),
  vineR: mat("#260605", "#7d1b13", "#cf4630", "#ffab80"),
  leafG: mat("#16220d", "#41592a", "#7f9445", "#cbd488"),
  leafR: mat("#3a0908", "#93201a", "#d94c35", "#ffb48c"),
  gold: mat("#3a200b", "#9a6526", "#e6ab52", "#fff0c4"),
  root: mat("#3b2a14", "#8d7440", "#d9c078", "#fff6cf"),
};

// ── tubes ────────────────────────────────────────────────────────────────
export type Tube = { p: V[]; r: number[]; n: V[]; s: number[]; L: number; seed: number };
export const fromPts = (p: V[], r: number[], seed: number): Tube => {
  const n: V[] = [], s = [0];
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    n.push({ x: -(b.y - a.y) / d, y: (b.x - a.x) / d });
    if (i) s.push(s[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
  }
  return { p, r, n, s, L: s[s.length - 1], seed };
};
export const tube = (c: [number, number, number][], seed: number, step = 9, wob = 0.05): Tube => {
  const p: V[] = [], r: number[] = [], at = (i: number) => c[clamp(i, 0, c.length - 1)];
  for (let i = 0; i < c.length - 1; i++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], k = Math.max(2, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / step));
    for (let j = 0; j < k + (i === c.length - 2 ? 1 : 0); j++) {
      const t = j / k, cr = (q: number) => 0.5 * (2 * b[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * t * t * t);
      const R = Math.max(0.4, cr(2)), z = p.length;
      p.push({ x: cr(0) + n1(z * 0.13, seed) * R * wob * 2, y: cr(1) }); r.push(R * (1 + n1(z * 0.21, seed + 9) * wob));
    }
  }
  return fromPts(p, r, seed);
};
const LX = -0.58, LY = -0.42, LZ = 0.7; // key light: upper left, towards us
const shade = (T: Tube, i: number, u: number) => {
  const n = T.n[i], z = Math.sqrt(Math.max(0, 1 - u * u)), k = u * (n.x * LX + n.y * LY) + z * LZ;
  const rim = ss(0.78, 1, u * (n.x * 0.95 - n.y * 0.2)) * 0.34; // warm back light on the right edge
  return clamp(k * 0.74 + 0.05 + rim);
};
export const outline = (g: Ctx, T: Tube, k = 1) => {
  g.beginPath();
  T.p.forEach((q, i) => g.lineTo(q.x + T.n[i].x * T.r[i] * k, q.y + T.n[i].y * T.r[i] * k));
  for (let i = T.p.length - 1; i >= 0; i--) g.lineTo(T.p[i].x - T.n[i].x * T.r[i] * k, T.p[i].y - T.n[i].y * T.r[i] * k);
  g.closePath();
};
export const drawTube = (g: Ctx, T: Tube, m: Mat, o: { fib?: number; dim?: number } = {}) => {
  const { fib = 1, dim = 1 } = o, N = T.p.length, R = Math.max(...T.r), rnd = rng(T.seed * 7919 + 3);
  g.lineCap = "round"; g.lineJoin = "round";
  const line = (u: number, a: number, b: number, w: (i: number) => number, col: string, wig = 0) => {
    g.beginPath();
    for (let i = a; i <= b; i++) { const v = clamp(u + (wig ? n1(i * 0.12 + u * 31, T.seed) * wig : 0), -1, 1), q = T.p[i], n = T.n[i]; g.lineTo(q.x + n.x * v * T.r[i], q.y + n.y * v * T.r[i]); }
    g.lineWidth = w((a + b) >> 1); g.strokeStyle = col; g.stroke();
  };
  if (R < 3.2) {
    for (let i = 0; i < N - 1; i += 2) line(0, i, Math.min(N - 1, i + 2), (j) => T.r[j] * 2, css(ramp(m, (0.3 + 0.32 * Math.abs(T.n[i].x * LX + T.n[i].y * LY)) * dim)));
    return;
  }
  const nS = Math.max(5, Math.ceil(R / 1.9)), st = 3;
  for (let k = 0; k < nS; k++) {
    const u = Math.sin((((k + 0.5) / nS) * 2 - 1) * Math.PI * 0.5) * 0.97;
    for (let i = 0; i < N - 1; i += st) line(u, i, Math.min(N - 1, i + st), (j) => ((T.r[j] * Math.PI) / nS) * 0.9 + 1.2, css(ramp(m, shade(T, i, u) * dim)));
  }
  const nF = Math.round(R * 2.6 * fib * clamp(N / 40, 0.4, 3));
  for (let k = 0; k < nF; k++) {
    const u = Math.sin((rnd() * 2 - 1) * Math.PI * 0.5) * 0.96, a = Math.floor(rnd() * N * 0.97), len = 6 + Math.floor(rnd() * 26), dk = rnd() < 0.62, e = Math.min(N - 1, a + len), wd = 0.7 + rnd() * rnd() * R * 0.05;
    for (let i = a; i < e; i += 5) {
      const j = Math.min(e, i + 5), s = shade(T, i, u), taper = Math.sin(Math.PI * clamp((i - a + 2.5) / (e - a + 0.01), 0.08, 0.92));
      line(u, i, j, () => wd * (0.4 + taper), css(ramp(m, (dk ? s * 0.38 : s * 1.12 + 0.13) * dim), dk ? 0.62 : 0.5), 0.07);
    }
  }
};

// ── tree ─────────────────────────────────────────────────────────────────
export type Branch = { T: Tube; d: number };
export const grow = (out: Branch[], tips: V[], x: number, y: number, a: number, len: number, r: number, d: number, rnd: () => number, up = 0.1, max = 7) => {
  const k = Math.max(3, Math.round(len / 26)), c: [number, number, number][] = [[x, y, r]];
  let ang = a;
  for (let i = 1; i <= k; i++) { ang += (rnd() - 0.5) * 0.52; ang += Math.sin(-Math.PI / 2 - ang) * up; x += Math.cos(ang) * (len / k); y += Math.sin(ang) * (len / k); c.push([x, y, lerp(r, r * 0.62, i / k)]); }
  out.push({ T: tube(c, Math.floor(rnd() * 1e6), 7), d });
  if (d >= max || r < 0.9) { tips.push({ x, y }); return; }
  const sp = 0.28 + rnd() * 0.4;
  grow(out, tips, x, y, ang - sp, len * (0.68 + rnd() * 0.18), r * 0.62, d + 1, rnd, up, max);
  grow(out, tips, x, y, ang + sp * (0.7 + rnd() * 0.6), len * (0.62 + rnd() * 0.2), r * 0.56, d + 1, rnd, up, max);
  if (rnd() < 0.55) { const q = c[Math.floor(c.length * 0.55)]; grow(out, tips, q[0], q[1], ang + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.5), len * 0.55, r * 0.38, d + 2, rnd, up, max); }
};
// side branches off a hand-placed limb
export const dress = (out: Branch[], tips: V[], T: Tube, seed: number, from: number, n: number, len: number) => {
  const rnd = rng(seed);
  for (let k = 0; k < n; k++) {
    const i = Math.floor(lerp(from, 0.97, (k + rnd() * 0.6) / n) * (T.p.length - 1)), a = Math.atan2(-T.n[i].x, T.n[i].y), sd = k % 2 ? 1 : -1;
    grow(out, tips, T.p[i].x, T.p[i].y, a + sd * (0.5 + rnd() * 0.55), len * (0.7 + rnd() * 0.5), T.r[i] * (0.42 + rnd() * 0.16), 3, rnd);
  }
  const e = T.p.length - 1, a = Math.atan2(-T.n[e].x, T.n[e].y);
  grow(out, tips, T.p[e].x, T.p[e].y, a - 0.3, len, T.r[e] * 0.82, 3, rnd); grow(out, tips, T.p[e].x, T.p[e].y, a + 0.36, len * 0.9, T.r[e] * 0.72, 3, rnd);
};

// ── leaves ───────────────────────────────────────────────────────────────
// Heart-shaped: the bindweed of the old texts, and the heart of the story. Origin = stalk, tip at +y before rotation.
export const leaf = (g: Ctx, x: number, y: number, L: number, a: number, m: Mat, seed: number, lit = 1) => {
  if (L < 2) return;
  const fx = 0.62 + h1(seed) * 0.42, curl = (h1(seed + 5) - 0.5) * 0.3;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(fx, 1);
  const half = (s: number) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.1 * L, -0.26 * L, s * 0.62 * L, -0.27 * L, s * 0.6 * L, 0.14 * L); g.bezierCurveTo(s * 0.57 * L, 0.52 * L, s * 0.2 * L, 0.7 * L, curl * L, 1.04 * L); g.quadraticCurveTo(curl * 0.5 * L, 0.5 * L, 0, 0); g.closePath(); };
  const lightLeft = Math.cos(a) > 0 ? -1 : 1;
  for (const s of [-1, 1]) {
    const on = s === lightLeft, gr = g.createLinearGradient(s * 0.6 * L, -0.2 * L, 0, 0.9 * L), b = (on ? 0.62 : 0.3) * lit + (h1(seed + 2) - 0.5) * 0.12;
    gr.addColorStop(0, css(ramp(m, b + 0.16))); gr.addColorStop(0.55, css(ramp(m, b))); gr.addColorStop(1, css(ramp(m, b - 0.16)));
    half(s); g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(0.6, L * 0.014); g.strokeStyle = css(ramp(m, b + (on ? 0.32 : 0.12)), 0.75); g.stroke();
  }
  g.lineCap = "round"; g.strokeStyle = css(ramp(m, 0.88 * lit), 0.6);
  g.lineWidth = Math.max(0.7, L * 0.026); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(curl * 0.5 * L, 0.5 * L, curl * L, L); g.stroke();
  if (L > 22) { g.lineWidth = Math.max(0.5, L * 0.013); for (const s of [-1, 1]) for (const [y0, ex, ey] of [[0.03, 0.4, -0.08], [0.1, 0.5, 0.2], [0.32, 0.36, 0.46], [0.52, 0.22, 0.66]]) { g.beginPath(); g.moveTo(curl * y0 * L * 0.5, y0 * L); g.quadraticCurveTo(s * ex * 0.55 * L, (y0 + (ey - y0) * 0.3) * L, s * ex * L, ey * L); g.stroke(); } }
  g.restore();
};

// ── vine ─────────────────────────────────────────────────────────────────
type P3 = V & { z: number };
export type Coil = { q: P3[]; r: number; g: number; seed: number; gap: number; size: number };
// A strand winding round limb T from s0 to s1 (fractions). g = how much of it has grown.
export const coil = (T: Tube, o: { turns: number; ph?: number; r: number; g?: number; s0?: number; s1?: number; seed: number; gap?: number; size?: number; lift?: number }): Coil => {
  const { turns, ph = 0, r, g = 1, s0 = 0, s1 = 1, seed, gap = 46, size = 46, lift = 0.75 } = o, K = Math.ceil(turns * 46) + 10, q: P3[] = [];
  for (let k = 0; k <= K; k++) {
    const f = k / K, i = clamp(lerp(s0, s1, f), 0, 1) * (T.p.length - 1), a = Math.floor(i), b = Math.min(T.p.length - 1, a + 1), t = i - a;
    const th = ph + f * turns * Math.PI * 2 + n1(f * turns * 1.7, seed) * 0.42 * clamp(100 / T.r[a], 0.25, 1), R = lerp(T.r[a], T.r[b], t) + r * lift, sn = Math.sin(th);
    q.push({ x: lerp(T.p[a].x, T.p[b].x, t) + T.n[a].x * R * sn, y: lerp(T.p[a].y, T.p[b].y, t) + T.n[a].y * R * sn + n1(f * turns * 3.1, seed + 4) * r * 0.9, z: Math.cos(th) });
  }
  return { q, r, g, seed, gap, size };
};
export const free = (c: [number, number, number][], r: number, seed: number, o: { g?: number; gap?: number; size?: number } = {}): Coil => {
  const T = tube(c.map(([x, y]) => [x, y, r]), seed, 9, 0.02);
  return { q: T.p.map((p, i) => ({ ...p, z: c[Math.round((i / (T.p.length - 1)) * (c.length - 1))][2] })), r, g: o.g ?? 1, seed, gap: o.gap ?? 46, size: o.size ?? 46 };
};
export const drawCoil = (g: Ctx, c: Coil, front: boolean, stem: Mat, lf: Mat, o: { on?: Tube; leaves?: number; dim?: number; t?: number; skip?: (p: V) => boolean } = {}) => {
  const { on, leaves = 1, dim = 1, t = 0 } = o, n = c.q.length, s = [0];
  for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(c.q[i].x - c.q[i - 1].x, c.q[i].y - c.q[i - 1].y));
  const L = s[n - 1] * c.g, rad = (i: number) => c.r * Math.pow(clamp((L - s[i]) / 260), 0.55) * lerp(1, 0.72, s[i] / (s[n - 1] || 1));
  const runs: number[][] = []; let cur: number[] = [];
  for (let i = 0; i < n && s[i] < L; i++) { if (c.q[i].z >= 0 === front) cur.push(i); else if (cur.length) { runs.push(cur); cur = []; } }
  if (cur.length) runs.push(cur);
  for (const R of runs) {
    if (R.length < 2) continue;
    const idx = [Math.max(0, R[0] - 1), ...R], p = idx.map((i) => ({ x: c.q[i].x, y: c.q[i].y })), r = idx.map(rad);
    if (front && on) { // contact shadow on the limb
      g.save(); outline(g, on); g.clip(); g.filter = `blur(${c.r * 0.5}px)`; g.strokeStyle = "rgba(6,2,0,.62)"; g.lineWidth = c.r * 2; g.lineCap = "round"; g.beginPath(); p.forEach((q) => g.lineTo(q.x + c.r * 0.7, q.y + c.r * 0.95)); g.stroke(); g.restore();
    }
    drawTube(g, fromPts(p, r, c.seed + R[0]), stem, { fib: 0.7, dim: front ? dim : dim * 0.45 });
  }
  const rnd = rng(c.seed * 31 + 7);
  for (let d = c.gap * 0.6, k = 0; d < s[n - 1]; d += c.gap * (0.55 + rnd() * 0.8), k++) {
    const a = rnd(), b = rnd(), sz = rnd(), e = rnd(), i = s.findIndex((v) => v >= d), q = c.q[i], fr = q.z >= -0.18;
    if (d > L || e > leaves || fr !== front || (o.skip && o.skip(q))) continue;
    const age = ss(0, 240, L - d), side = k % 2 ? 1 : -1, ang = side * (0.25 + a * 1.25) + (b - 0.5) * 0.4 + Math.sin(t * 1.3 + k * 1.7) * 0.055, st = c.r * 1.2 + sz * 22 * age, x = q.x - Math.sin(ang) * st, y = q.y + Math.cos(ang) * st * 0.5 - 6;
    const Z = c.size * (0.55 + sz * 0.8) * (0.25 + 0.75 * age), lit = (front ? 1 : 0.5) * dim;
    g.lineCap = "round"; g.lineWidth = Math.max(1.4, c.r * 0.22); g.strokeStyle = css(ramp(stem, 0.5 * lit)); g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x - Math.sin(ang) * st * 0.4, q.y - 10, x, y); g.stroke();
    if (front) { g.save(); g.globalAlpha = 0.34; g.translate(5, 9); leaf(g, x, y, Z, ang, [[4, 1, 0], [4, 1, 0], [4, 1, 0], [4, 1, 0]], c.seed + k); g.restore(); }
    leaf(g, x, y, Z, ang, lf, c.seed + k, lit);
  }
};
// where the growing end is right now, and which way it points
export const tip = (c: Coil) => {
  const s = [0]; for (let i = 1; i < c.q.length; i++) s.push(s[i - 1] + Math.hypot(c.q[i].x - c.q[i - 1].x, c.q[i].y - c.q[i - 1].y));
  const L = s[s.length - 1] * c.g, i = Math.max(3, s.findIndex((v) => v >= L) - 1), q = c.q[i], b = c.q[i - 3];
  return { x: q.x, y: q.y, z: q.z, a: Math.atan2(q.y - b.y, q.x - b.x) };
};
// curling tendril at a growing tip
export const tendril = (g: Ctx, x: number, y: number, a: number, L: number, m: Mat, dir = 1) => {
  g.lineCap = "round"; g.strokeStyle = css(ramp(m, 0.72)); g.lineWidth = 3; g.beginPath();
  for (let k = 0; k <= 60; k++) { const f = k / 60; g.lineTo(x, y); a += dir * (0.01 + f * f * 0.32); x += Math.cos(a) * (L / 60) * (1.3 - f); y += Math.sin(a) * (L / 60) * (1.3 - f); }
  g.stroke();
};

// Draw something on its own canvas, then lay it down once: blur and shadow are paid for once, not per stroke.
export const layer = (g: Ctx, draw: (q: Ctx) => void, o: { blur?: number; alpha?: number; dy?: number; shadow?: [string, number, number, number] } = {}) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; draw(c.getContext("2d")!);
  g.save(); g.globalAlpha = o.alpha ?? 1; if (o.blur) g.filter = `blur(${o.blur}px)`; if (o.shadow) [g.shadowColor, g.shadowBlur, g.shadowOffsetX, g.shadowOffsetY] = o.shadow; g.drawImage(c, 0, o.dy ?? 0); g.restore();
};

// ── air ──────────────────────────────────────────────────────────────────
export const bg = (g: Ctx, gx: number, gy: number, k = 1, seed = 1) => {
  g.fillStyle = "#1c100a"; g.fillRect(0, 0, W, H);
  const r = g.createRadialGradient(gx, gy, 30, gx, gy, 1180);
  r.addColorStop(0, `rgba(150,92,44,${0.72 * k})`); r.addColorStop(0.28, `rgba(98,57,27,${0.62 * k})`); r.addColorStop(0.62, "rgba(48,27,14,.6)"); r.addColorStop(1, "rgba(18,9,5,.9)");
  g.fillStyle = r; g.fillRect(0, 0, W, H);
  const rnd = rng(seed * 97);
  g.save(); g.filter = "blur(46px)"; // slow uneven wall of light, so the brown is never flat
  for (let i = 0; i < 16; i++) { g.fillStyle = rnd() < 0.5 ? "rgba(168,104,52,.1)" : "rgba(8,3,1,.2)"; g.beginPath(); g.ellipse(rnd() * W, rnd() * H, 120 + rnd() * 260, 60 + rnd() * 190, rnd() * 3, 0, 7); g.fill(); }
  g.restore();
};
export const shafts = (g: Ctx, x: number, a = 0.13) => {
  g.save(); g.globalCompositeOperation = "screen"; g.filter = "blur(22px)";
  for (const [dx, w, k] of [[0, 90, 1], [190, 50, 0.7], [330, 130, 0.55]]) { const l = g.createLinearGradient(x + dx, 0, x + dx + 420, 1500); l.addColorStop(0, `rgba(255,205,130,${a * k})`); l.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = l; g.beginPath(); g.moveTo(x + dx, -40); g.lineTo(x + dx + w, -40); g.lineTo(x + dx + w * 2.6 + 420, 1560); g.lineTo(x + dx + 420, 1560); g.fill(); }
  g.restore();
};
export const motes = (g: Ctx, t: number, n = 60, seed = 5) => {
  const rnd = rng(seed);
  g.save(); g.globalCompositeOperation = "screen";
  for (let i = 0; i < n; i++) {
    const z = rnd(), x = (rnd() * W + t * (6 + z * 14) + Math.sin(t * 0.5 + i) * 14) % W, y = (((rnd() * H - t * (8 + z * 16)) % H) + H) % H, r = 1 + z * z * 7, a = (0.5 - z * 0.34) * (0.6 + 0.4 * Math.sin(t * 1.3 + i * 2));
    const q = g.createRadialGradient(x, y, 0, x, y, r * 2); q.addColorStop(0, `rgba(255,214,148,${a})`); q.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = q; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  }
  g.restore();
};
let grainC: HTMLCanvasElement | null = null;
export const finish = (g: Ctx) => {
  const v = g.createRadialGradient(W / 2, H * 0.46, 480, W / 2, H * 0.5, 1240); v.addColorStop(0, "rgba(8,3,1,0)"); v.addColorStop(1, "rgba(8,3,1,.78)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  if (!grainC) { grainC = document.createElement("canvas"); grainC.width = grainC.height = 270; const c = grainC.getContext("2d")!, d = c.createImageData(270, 270), rnd = rng(77); for (let i = 0; i < d.data.length; i += 4) { const k = rnd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = k; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }
  g.save(); g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.09; g.fillStyle = g.createPattern(grainC, "repeat")!; g.fillRect(0, 0, W, H); g.restore();
};
export const soil = (g: Ctx, y0: number, seed: number, top = "#3a2412", deep = "#0f0704") => {
  const rnd = rng(seed), edge = (x: number) => y0 + n1(x * 0.006, seed) * 16 + n1(x * 0.04, seed + 2) * 5;
  g.save(); g.beginPath(); g.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 10) g.lineTo(x, edge(x)); g.lineTo(W + 10, H + 10); g.closePath(); g.clip();
  const l = g.createLinearGradient(0, y0 - 20, 0, H); l.addColorStop(0, top); l.addColorStop(0.2, "#29180c"); l.addColorStop(1, deep); g.fillStyle = l; g.fillRect(0, y0 - 40, W, H - y0 + 60);
  for (let i = 0; i < 2600; i++) { const x = rnd() * W, y = y0 - 10 + Math.pow(rnd(), 1.3) * (H - y0), r = 0.7 + rnd() * rnd() * 6, d = (y - y0) / (H - y0); g.fillStyle = rnd() < 0.5 ? `rgba(206,150,88,${0.17 * (1 - d * 0.75)})` : "rgba(5,2,0,.34)"; g.beginPath(); g.ellipse(x, y, r * 1.5, r, rnd() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = rnd() * W, y = y0 + 60 + rnd() * (H - y0 - 80), r = 9 + rnd() * 26, a = rnd() * 3, q = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r * 1.3), d = 1 - ((y - y0) / (H - y0)) * 0.65; q.addColorStop(0, `rgba(158,118,76,${0.75 * d})`); q.addColorStop(1, `rgba(38,22,12,${0.9 * d})`); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * 1.25, r * 0.85, a, 0, 7); g.fill(); }
  g.restore();
  g.lineCap = "round"; // dry grass on the lip
  for (let i = 0; i < 190; i++) { const x = rnd() * W, h = 10 + rnd() * 34, b = (rnd() - 0.5) * 26; g.strokeStyle = `rgba(${150 + rnd() * 60},${104 + rnd() * 40},58,${0.25 + rnd() * 0.45})`; g.lineWidth = 1 + rnd() * 1.6; g.beginPath(); g.moveTo(x, edge(x) + 4); g.quadraticCurveTo(x + b * 0.2, edge(x) - h * 0.6, x + b, edge(x) - h); g.stroke(); }
};
