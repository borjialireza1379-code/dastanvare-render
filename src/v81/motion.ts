// Per-frame acting for both mannequins, computed once: mouth, gestures, gaze, nods. Smooth, no springs, deterministic.
import { ENV, PHRASES } from "./data";
import { FPS, FRAMES, INTRO, SHOTS, shotAt, V3 } from "./shots";

export type Who = "A" | "S";
// one hand: wrist (body-local, +z = where the person faces, +x = their left), finger direction, back-of-hand direction, curl
type Hand = { p: V3; f: V3; u: V3; c: number };
type Pose = { L: Hand; R: Hand };
const h = (p: V3, f: V3, u: V3, c = 0.35): Hand => ({ p, f, u, c });
const m = (a: Hand): Hand => ({ p: [-a.p[0], a.p[1], a.p[2]], f: [-a.f[0], a.f[1], a.f[2]], u: [-a.u[0], a.u[1], a.u[2]], c: a.c });
const both = (L: Hand): Pose => ({ L, R: m(L) });
const restL = h([0.075, 0.785, 0.43], [-0.62, -0.03, 0.78], [0, 1, 0], 0.3);
const POSES: Record<string, Pose> = {
  rest: { L: restL, R: { ...m(restL), p: [-0.085, 0.788, 0.41] } },
  open: both(h([0.15, 0.92, 0.41], [0.1, 0.22, 1], [0.85, -0.45, 0.1], 0.25)),
  frame: both(h([0.115, 0.9, 0.43], [-0.05, 0.12, 1], [1, 0.05, 0], 0.18)),
  left: { L: h([0.17, 0.97, 0.39], [-0.1, 0.4, 0.9], [0.8, -0.4, 0.2], 0.3), R: { ...m(restL), p: [-0.085, 0.788, 0.41] } },
  right: { L: restL, R: m(h([0.16, 0.95, 0.4], [-0.15, 0.35, 0.95], [0.85, -0.35, 0.1], 0.3)) },
  count: { L: restL, R: m(h([0.1, 0.96, 0.4], [-0.1, 0.85, 0.5], [0.3, -0.4, 0.85], 0.55)) },
  low: both(h([0.12, 0.83, 0.43], [-0.2, 0.08, 1], [0.75, 0.6, 0], 0.3)),
  together: both(h([0.05, 0.8, 0.42], [-0.55, 0.05, 0.8], [0.5, 0.85, 0], 0.5)),
};
const LOOP: Record<Who, string[]> = {
  A: ["open", "low", "right", "frame", "together", "left", "low", "count"],
  S: ["frame", "low", "open", "right", "low", "together", "left"],
};
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// 18 numbers per hand pair + gaze channels, gaussian-smoothed so every move eases in and out
const DIM = 20;
const flat = (p: Pose) => [...p.L.p, ...p.L.f, ...p.L.u, p.L.c, ...p.R.p, ...p.R.f, ...p.R.u, p.R.c];
const smooth = (src: Float32Array, dim: number, sigma: number) => {
  const r = Math.ceil(sigma * 2.6), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const sum = k.reduce((a, b) => a + b, 0), n = src.length / dim, out = new Float32Array(src.length);
  for (let f = 0; f < n; f++) for (let j = -r; j <= r; j++) {
    const g = Math.max(0, Math.min(n - 1, f + j)), w = k[j + r] / sum;
    for (let d = 0; d < dim; d++) out[f * dim + d] += src[g * dim + d] * w;
  }
  return out;
};

export type Act = { hands: Float32Array; talk: Float32Array; mouth: Float32Array; nod: Float32Array };
const build = (who: Who): Act => {
  const mine = PHRASES.filter((p) => p[2] === who || p[2] === "B"), other = PHRASES.filter((p) => p[2] !== who && p[2] !== "B");
  const raw = new Float32Array(FRAMES * DIM), talk0 = new Float32Array(FRAMES), mouth = new Float32Array(FRAMES), nod = new Float32Array(FRAMES);
  const rest = flat(POSES.rest), name: string[] = new Array(FRAMES).fill("rest");
  let k = who === "A" ? 0 : 3;
  mine.forEach(([a, z], i) => {
    if (z - a < 0.9) return;
    const parts = z - a > 4 ? 2 : 1, next = mine[i + 1]?.[0] ?? 1e9, hold = next - z < 0.55 ? next : z - 0.05;
    for (let q = 0; q < parts; q++) {
      const t0 = a - 0.1 + ((hold - a) * q) / parts, t1 = a - 0.1 + ((hold - a) * (q + 1)) / parts;
      const pose = rnd(i * 3 + q + (who === "A" ? 0 : 50)) < 0.22 ? "rest" : LOOP[who][k++ % LOOP[who].length];
      for (let f = Math.round((t0 + INTRO) * FPS); f < Math.round((t1 + INTRO) * FPS); f++) if (f >= 0 && f < FRAMES) name[f] = pose;
    }
  });
  // the hand inserts always show a gesture, a new one about every 1.6 s
  const seq = ["low", "open", "count", "frame", "low", "right"];
  SHOTS.filter((s) => s.setup === `${who}5`).forEach((s, i) => {
    for (let f = s.from - 8; f < s.to + 8; f++) if (f >= 0 && f < FRAMES) name[f] = seq[(i + Math.floor(Math.max(0, f - s.from) / 40)) % seq.length];
  });
  for (let f = 0; f < FRAMES; f++) raw.set(name[f] === "rest" ? rest : flat(POSES[name[f]]), f * DIM);
  for (const [a, z] of mine) for (let f = Math.round((a + INTRO) * FPS); f <= Math.round((z + INTRO) * FPS); f++) if (f < FRAMES) {
    talk0[f] = 1;
    mouth[f] = Number(ENV[f - INTRO * FPS] ?? 0) / 9;
  }
  // listening: a slow nod in some of the partner's breaths
  other.forEach(([, z], i) => {
    if (rnd(i + (who === "A" ? 7 : 90)) < 0.45) return;
    const c = Math.round((z - 0.1 + INTRO) * FPS);
    for (let j = -8; j <= 14; j++) if (c + j >= 0 && c + j < FRAMES) nod[c + j] = Math.max(nod[c + j], Math.sin(((j + 8) / 22) * Math.PI) ** 2);
  });
  return { hands: smooth(raw, DIM, 5.5), talk: smooth(talk0, 1, 6), mouth, nod };
};

let cache: Record<Who, Act> | null = null;
export const acting = () => (cache ??= { A: build("A"), S: build("S") });
// people face the listener only in the frontal shots and the first/last wide
export const looksAtCamera = (who: Who, f: number) => { const s = shotAt(f).setup; return s === "T1" || s === `${who}3`; };
export { DIM };
