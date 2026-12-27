// v88 hand shapes: every print has its own skeleton (age, finger length, thickness, spread). No hand is ever shown; paint.ts turns
// the skeleton into the paint print. Local space: x across, y towards the fingertips (wrist 0, longest fingertip 1).

export type V3 = [number, number, number];
export type Seg = { a: V3; b: V3; ra: number; rb: number; finger: number };
export type Joint = { x: number; y: number; dx: number; dy: number; r: number; finger: number };
export type Tip = { x: number; y: number; z: number; dx: number; dy: number; r: number };
export type Skel = { segs: Seg[]; palm: Seg[]; joints: Joint[]; tips: Tip[]; fat: number };

export const rng = (seed: number) => {
  let a = (seed * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const D = Math.PI / 180;

/** age 0 = toddler … 1 = grown-up */
export function skeleton(seed: number, age: number): Skel {
  const r = rng(seed), j = (k: number) => (r() * 2 - 1) * k;
  const fat = 1.24 - age * 0.3 + j(0.06), len = 0.84 + age * 0.17 + j(0.04), spread = 1.15 - age * 0.15 + j(0.35), wide = 1.1 - age * 0.08 + j(0.05);
  const base: [number, number, number, number, number][] = [ // knuckle x, y, length, angle, radius
    [0.142, 0.485, 0.385, -11, 0.052], [0.05, 0.515, 0.435, -2, 0.054], [-0.045, 0.5, 0.4, 6, 0.051], [-0.132, 0.445, 0.31, 18, 0.045]];
  const segs: Seg[] = [], palm: Seg[] = [], joints: Joint[] = [], tips: Tip[] = [];
  const root: [number, number][] = [[0.092, 0.135], [0.034, 0.088], [-0.038, 0.086], [-0.104, 0.128]];
  base.forEach(([kx, ky, l, ang, rad], i) => {
    kx *= wide;
    palm.push({ a: [root[i][0] * wide, root[i][1], 0.062], b: [kx, ky, 0.058], ra: 0.088 * (0.9 + fat * 0.1), rb: 0.064 * fat ** 0.6, finger: -1 });
    let a = ang * spread * D + j(3.5) * D, x = kx, y = ky; const L = l * len * (1 + j(0.05)), R = rad * fat;
    const bend = j(3.5) * D - Math.sign(ang) * 2 * D;
    [0.47, 0.29, 0.24].forEach((f, k) => {
      const nx = x - Math.sin(a) * L * f, ny = y + Math.cos(a) * L * f, r0 = R * (1.04 - k * 0.075), r1 = R * (0.98 - k * 0.075);
      segs.push({ a: [x, y, r0 * 0.86], b: [nx, ny, r1 * 0.84], ra: r0, rb: r1, finger: i + 1 });
      if (k < 2) joints.push({ x: nx, y: ny, dx: -Math.sin(a), dy: Math.cos(a), r: r1, finger: i + 1 });
      else tips.push({ x: nx, y: ny, z: r1 * 0.84, dx: -Math.sin(a), dy: Math.cos(a), r: r1 });
      x = nx; y = ny; a += bend;
    });
    joints.push({ x: kx - Math.sin(ang * D) * 0.03, y: ky + 0.03, dx: 0, dy: 1, r: R * 1.05, finger: i + 1 });
  });
  // thumb
  let a = (-57 + j(9)) * D, x = 0.13 * wide, y = 0.185; const R = 0.063 * fat;
  palm.push({ a: [0.075 * wide, 0.13, 0.066], b: [x + 0.025, y + 0.035, 0.066], ra: 0.082 * fat ** 0.5, rb: 0.074 * fat ** 0.6, finger: -1 });
  [0.165, 0.125, 0.085].forEach((l, k) => {
    l *= len; const nx = x - Math.sin(a) * l, ny = y + Math.cos(a) * l, r0 = R * (1.08 - k * 0.09), r1 = R * (1 - k * 0.09);
    segs.push({ a: [x, y, r0 * 0.9], b: [nx, ny, r1 * 0.86], ra: r0, rb: r1, finger: 5 });
    if (k < 2) joints.push({ x: nx, y: ny, dx: -Math.sin(a), dy: Math.cos(a), r: r1, finger: 5 });
    else tips.push({ x: nx, y: ny, z: r1 * 0.86, dx: -Math.sin(a), dy: Math.cos(a), r: r1 });
    x = nx; y = ny; a += (11 + j(5)) * D;
  });
  // normalise: the longest fingertip sits at y = 1
  const top = Math.max(...tips.map((t) => t.y + t.r)), k = 1 / top, sc = (v: V3): V3 => [v[0] * k, v[1] * k, v[2] * k];
  const S = (l: Seg[]) => l.map((s) => ({ ...s, a: sc(s.a), b: sc(s.b), ra: s.ra * k, rb: s.rb * k }));
  return { segs: S(segs), palm: S(palm), fat,
    joints: joints.map((q) => ({ ...q, x: q.x * k, y: q.y * k, r: q.r * k })), tips: tips.map((q) => ({ ...q, x: q.x * k, y: q.y * k, z: q.z * k, r: q.r * k })) };
}
