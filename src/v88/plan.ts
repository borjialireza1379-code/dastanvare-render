// v88 plan: 2027 in ONE line, green and orange digits built from prints; below it, on its own, the big hand and the tiny hand in it; then the logo.
// Music: 120 bpm, drop at 4.0 s, downbeats every 2 s.
import { rng } from "./hand";

export const FPS = 30, SECONDS = 19.5, FRAMES = FPS * SECONDS, BEAT = 0.5;
export const COL = { orange: "#E9720C", amber: "#D65508", green: "#6FA53C", leaf: "#2F7A35", sun: "#FBB41C", sky: "#2E8FCC", red: "#C9252B" };
type C = keyof typeof COL;
export type Print = { x: number; y: number; rot: number; size: number; age: number; mirror: boolean; seed: number; col: C; t: number; dry: number; slow: boolean };

const path = (pts: [number, number][]) => {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const at = (s: number): [number, number] => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const k = (s - L[i - 1]) / (L[i] - L[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  return { len: L[L.length - 1], at, dir: (s: number) => { const a = at(Math.max(0, s - 1.2)), b = at(Math.min(L[L.length - 1], s + 1.2)); return Math.atan2(b[1] - a[1], b[0] - a[0]); } };
};
const HX = 6.9, HY = 20;
const two = () => { const p: [number, number][] = []; for (let i = 0; i <= 24; i++) { const a = (172 - (i / 24) * 205) * Math.PI / 180; p.push([Math.cos(a) * HX, 11.6 + Math.sin(a) * 8.4]); } p.push([-HX, -HY], [HX + 0.4, -HY]); return path(p); };
const zero = () => { const p: [number, number][] = [], q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.82; for (let i = 0; i <= 60; i++) { const a = (90 + (i / 60) * 360) * Math.PI / 180; p.push([q(Math.cos(a)) * HX, q(Math.sin(a)) * HY]); } return path(p); };
const seven = () => path([[-HX, HY], [HX + 0.2, HY], [3.6, 6], [0, -7], [-2.6, -HY]]);

/** contact times: grid of eighths and sixteenths with holes and doubles, so it swings and never ticks */
const run = (n: number, a: number, b: number, r: () => number) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), t = a + (b - a) * u, g = r() < 0.35 ? 0.125 : 0.25; return i === n - 1 ? b : i === 0 ? a : Math.min(b - 0.125, Math.round(t / g) * g) + (r() - 0.5) * 0.03; });

export const T_BIG = 12, T_TINY = 13.25;
export const PITCH = 23.2, NY = 31;
function build(): Print[] {
  const r = rng(2027), j = (k: number) => (r() * 2 - 1) * k, out: Print[] = [];
  const digits: { p: ReturnType<typeof path>; gap: number; cols: [C, C]; spice: Record<number, C>; a: number; b: number; loop?: boolean }[] = [
    { p: two(), gap: 5.0, cols: ["green", "leaf"], spice: { 4: "sky", 9: "sun" }, a: 4, b: 5.5 }, { p: zero(), gap: 5.0, cols: ["orange", "amber"], spice: { 3: "sun", 8: "sky", 13: "red" }, a: 5.25, b: 7.25, loop: true },
    { p: two(), gap: 5.0, cols: ["leaf", "green"], spice: { 3: "sun", 7: "red", 10: "sky" }, a: 7, b: 8.75 }, { p: seven(), gap: 4.9, cols: ["amber", "orange"], spice: { 5: "sun", 9: "sky" }, a: 8.5, b: 10 }];
  digits.forEach((d, di) => {
    const n = Math.round(d.p.len / d.gap) + (d.loop ? 0 : 1), cx = (di - 1.5) * PITCH + (di === 3 ? 0.4 : 0), list: Print[] = [];
    for (let i = 0; i < n; i++) {
      const s = d.loop ? (i / n) * d.p.len : (i / (n - 1)) * d.p.len, [px, py] = d.p.at(s), dir = d.p.dir(s);
      const age = [0.05, 0.5, 0.2, 0.8, 0.35, 0.0, 0.65, 0.95, 0.15][Math.floor(r() * 9)], size = 8.7 + age * 2.5 + j(0.3);
      // fingers roughly follow the stroke (clear edges), but every child reaches in at an own angle; most hands point upwards
      const flip = Math.sin(dir) < -0.25 || (Math.abs(Math.sin(dir)) <= 0.25 && r() < 0.5) ? Math.PI : 0;
      const rot = dir + flip - Math.PI / 2 + j(0.5);
      list.push({ x: cx + px + j(0.35), y: NY + py + j(0.35), rot, size, age, mirror: r() < 0.5, seed: 11 + (out.length + i) * 7, col: d.spice[i] ?? d.cols[(i + (r() < 0.16 ? 1 : 0)) % 2], t: 0, dry: r() * 0.8, slow: false });
    }
    // who comes when: the 0 closes from both sides, the others along the stroke with neighbours swapping places
    const order = list.map((p, i) => ({ p, k: (d.loop ? Math.min(i, n - i - 0.5) * 2 : i) + (di === 0 && i < 3 ? 0 : j(1.1)) })).sort((a, b) => a.k - b.k).map((q) => q.p);
    const first = di === 0 ? [-0.17, 1, 2, 2.5, 3, 3.5, 3.75] : [], times = [...first, ...run(n - first.length, d.a, d.b, r).sort((a, b) => a - b)];
    order.forEach((p, i) => { p.t = times[i]; p.slow = p.t < 3; });
    out.push(...list);
  });
  // on its own below the number: a grown-up hand, and a tiny one that finds its place in the middle
  out.push({ x: 0.4, y: -23.5, rot: 0.03, size: 41, age: 0.72, mirror: false, seed: 404, col: "green", t: T_BIG, dry: 0.15, slow: true },
    { x: 0.9, y: -27.6, rot: -0.07, size: 17.5, age: 0, mirror: true, seed: 505, col: "orange", t: T_TINY, dry: 0, slow: true });
  return out.sort((a, b) => a.t - b.t);
}
export const PRINTS = build();

// camera: time, centre x, y, half height of the picture, roll (deg)
export type Cam = [number, number, number, number, number];
export const CAM: Cam[] = [
  [-0.5, -30, 35, 33, -5], [3.4, -30.5, 32, 37.5, -2.8], [5.6, -17, 30.5, 41, -0.6], [7.6, 3, 31, 42, 0.8], [9.5, 23, 30.5, 43, 1.8],
  [11.05, 0, 4, 93, 0], [12.1, 0, -20, 58, -0.8], [13.6, 0, -23, 46, -1.6], [15, 0, 0, 95, 0], [16.2, 0, 0, 95, 0], [19.7, 0, -0.5, 91.5, 0]];
