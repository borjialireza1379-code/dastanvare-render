// The hand of v78 as folded paper: every phalanx is its own torn piece of card with real fold planes (see relief.ts).
// Same pose model as before: curl 0 = finger up … 1 = folded over the thumb, thumb 0 = stretched out … 1 = lying in the palm.
import { Piece, Plane, Pt } from "./relief";
import { rng } from "./base";

export type Pose = { curl: [number, number, number, number]; thumb: number; orange: number; heat?: number };
export type Place = { x: number; y: number; s: number };
const rad = Math.PI / 180;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (v: number) => Math.min(1, Math.max(0, v));
const sm = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const cmix = (a: string, b: string, k: number) => { const x = hex(a), y = hex(b); return `#${x.map((v, i) => Math.round(mix(v, y[i], k)).toString(16).padStart(2, "0")).join("")}`; };

// skin card in five close tones, so neighbouring pieces separate without any outline
const SK = { a: "#f4cdb9", b: "#edbfa8", c: "#e5b098", d: "#d89c84", e: "#c98a73", core: "#fbeadf", nail: "#edc3b3" };
const OR = { a: "#ec8a4a", b: "#e17434", c: "#cf5f22", core: "#fbdcc6", nail: "#f6b48c" };
/** height of one unit of depth: the hand is a deep relief, not a full round */
const ZK = 0.42;

type Finger = { x: number; y: number; l: [number, number, number]; w: [number, number, number, number]; open: number; shut: number; tight: number; col: [string, string] };
const F: Finger[] = [
  { x: -108, y: -334, l: [176, 106, 66], w: [46, 43, 40, 36], open: -9, shut: -3, tight: 0.97, col: [SK.a, SK.b] },
  { x: -34, y: -350, l: [194, 122, 70], w: [47, 44, 41, 37], open: -2, shut: -0.4, tight: 0.99, col: [SK.b, SK.c] },
  { x: 41, y: -338, l: [180, 114, 68], w: [45, 42, 39, 35], open: 5.5, shut: 2.6, tight: 1.01, col: [SK.a, SK.b] },
  { x: 109, y: -306, l: [142, 82, 58], w: [39, 36.5, 34, 30], open: 15, shut: 6, tight: 1.04, col: [SK.b, SK.c] },
];

/** builds pieces in a local frame: o = origin, t runs along d, v runs to the side */
const local = (o: Pt, d: Pt) => {
  const n: Pt = [-d[1], d[0]];
  return {
    p: (t: number, v: number): Pt => [o[0] + d[0] * t + n[0] * v, o[1] + d[1] * t + n[1] * v],
    /** z = z0 + gt·t + gv·v */
    pl: (z0: number, gt: number, gv: number): Plane => { const a = gt * d[0] + gv * n[0], b = gt * d[1] + gv * n[1]; return [a, b, z0 - a * o[0] - b * o[1]]; },
  };
};

type Seg = { o: Pt; d: Pt; L: number; w0: number; w1: number; z0: number; z1: number; /** how round the two ends are: 0 = straight tear, 1 = bent knuckle */ rs: number; re: number; tip: boolean; cap?: number; turn?: number; s: number; back?: number; over?: number; col: string; col2: string; core: string; seed: number; k?: number; torn?: number };
/** one phalanx: a strip folded along two lines, the knuckle and the tip bent down */
const segment = (q: Seg): Piece => {
  const f = local(q.o, q.d), r = rng(Math.round(q.seed * 977)), j = (a: number) => (r() - 0.5) * 2 * a;
  const { L, w0, w1 } = q, w = (t: number) => mix(w0, w1, cl(t / L)), k = q.k ?? 0.46, b = q.back ?? 8, ov = q.over ?? 7, C = q.cap ?? 0.93, { rs, re } = q;
  const side = (sg: 1 | -1): Pt[] => {
    const o: Pt[] = [];
    const jb = j(2), je = j(2), jc = j(0.05);
    o.push([mix(-b + jb, -w0 * C, rs), sg * w0 * mix(0.95, 0.42 + jc, rs)], [mix(-b * 0.5, -w0 * C * 0.67, rs), sg * w0 * mix(0.97, 0.83, rs)], [mix(L * 0.06, -w0 * 0.12, rs), sg * w0 * 1.005]);
    o.push([L * (0.34 + j(0.05)), sg * w(L * 0.34) * 0.935], [L * (0.66 + j(0.05)), sg * w(L * 0.66) * 0.94]);
    if (q.tip) o.push([Math.max(L - w1 * 0.36, L * 0.72), sg * w1 * 1.0], [L + w1 * 0.08, sg * w1 * 0.93], [L + w1 * 0.42, sg * w1 * 0.75], [L + w1 * 0.68, sg * w1 * 0.47], [L + w1 * 0.8, sg * w1 * 0.16]);
    else o.push([mix(L * 0.95, L + w1 * 0.12, re), sg * w1 * 1.01], [mix(L + ov * 0.5, L + w1 * 0.62, re), sg * w1 * mix(0.97, 0.83, re)], [mix(L + ov + je, L + w1 * 0.93, re), sg * w1 * mix(0.94, 0.42, re)]);
    return o;
  };
  const A = side(1), B = side(-1).reverse(), g = Math.min(0.5, Math.max(-0.5, (q.z1 - q.z0) / L)), za = (q.z0 + q.z1) / 2 - (g * L) / 2, zb = za + g * L, wm = (w0 + w1) / 2, tw = j(0.05);
  const planes = [f.pl(za, g, tw), f.pl(za + k * wm * 0.36, g, k), f.pl(za + k * wm * (0.3 + j(0.06)), g, -k)];
  if (rs > 0.01) planes.push(f.pl(za + 0.02 * w0 + (1 - rs) * 40 * q.s, 0.62, 0.05));
  if (q.tip) planes.push(f.pl(zb + 0.6 * (L - w1 * 0.12), -0.6, j(0.06)));
  else if (re > 0.01) planes.push(f.pl(zb + 0.62 * (L + 0.02 * w1) + (1 - re) * 40 * q.s, -0.62, 0.05));
  return { poly: [...A, ...B].map(([t, v]) => f.p(t, v)), z: q.z0, planes, col: q.col, col2: q.col2, core: q.core, rag: 1.5, torn: q.torn ?? 2.6, crumple: 2.1, facet: 62, grain: 1, seed: q.seed, at: { o: q.o, a: q.turn ?? Math.atan2(q.d[1], q.d[0]), s: q.s } };
};
/** nail: a small smooth piece glued on the last phalanx */
const nail = (o: Pt, d: Pt, L: number, w: number, z0: number, g: number, col: string, seed: number, s: number, face = 1): Piece => {
  const f = local(o, d), c = L + w * 0.2, h = w * 0.43, l = w * 0.57;
  const pts: Pt[] = Array.from({ length: 28 }, (_, i): Pt => { const a = (i / 28) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), e = x > 0 ? 0.74 : 0.62; return [Math.sign(x) * Math.abs(x) ** e * l, Math.sign(y) * Math.abs(y) ** e * h * (1 - 0.06 * x)]; });
  return { poly: pts.map(([t, v]) => f.p(c + (t - w * 0.24) * face, v)), z: z0, planes: [f.pl(z0 + 2.6, g, 0), f.pl(z0 + 2.6 + 0.05 * w, g, 0.22), f.pl(z0 + 2.6 + 0.05 * w, g, -0.22), f.pl(z0 + 2.6 + 0.3 * c, -0.3 + g, 0)], col, col2: cmix(col, "#fff1e8", 0.22), rag: 0.35, torn: 0, crumple: 0.3, facet: 60, grain: 0.35, seed, at: { o, a: Math.atan2(d[1], d[0]), s } };
};

/** pieces of the hand from back to front, plus the points where the labels are pinned (0-3 fingers, 4 thumb) */
export const foldHand = (h: Pose, at: Place): { pieces: Piece[]; pins: Pt[] } => {
  const S = at.s, M = (x: number, y: number): Pt => [at.x + x * S, at.y + y * S], P = (a: Pt[]) => a.map(([x, y]) => M(x, y));
  /** plane through height z at hand point (x,y) with slopes gx, gy */
  const pl = (x: number, y: number, z: number, gx: number, gy: number): Plane => { const [X, Y] = M(x, y); return [gx, gy, z * S - gx * X - gy * Y]; };
  const back: Piece[] = [], front: Piece[] = [], pins: Pt[] = [];
  const shut = Math.min(...h.curl), n = (x: number) => x * (1 - 0.06 * shut);

  [3, 2, 1, 0].forEach((i) => {
    const f = F[i], k = h.curl[i], r = mix(f.open, f.shut, k) * rad, up: Pt = [Math.sin(r), -Math.cos(r)];
    const ang = [(4 + 67 * k) * f.tight, 0, 0]; ang[1] = ang[0] + (3 + 99 * k) * f.tight; ang[2] = ang[1] + (2 + 22 * k) * f.tight;
    let p = 0, z = 8;
    const O = M(n(f.x), f.y);
    ang.forEach((a, j) => {
      const c = Math.cos(a * rad), p1 = p + f.l[j] * c, z1 = z + f.l[j] * Math.sin(a * rad), sg = c >= 0 ? 1 : -1;
      const d: Pt = [up[0] * sg, up[1] * sg], L = Math.max(1, Math.abs(p1 - p)) * S, o: Pt = [O[0] + up[0] * p * S, O[1] + up[1] * p * S];
      const grow = 1 + ((z + z1) / 2) * 0.0005, w0 = f.w[j] * S * grow, w1 = f.w[j + 1] * S * grow * (j === 2 ? 1 - 0.1 * k : 1), down = sg < 0;
      const zA = (z * ZK + 6 + j * 3) * S, zB = (z1 * ZK + 6 + j * 3) * S;
      const round = 1 - sm(0, 0.55, Math.abs(c)), tone = cmix(j === 1 ? f.col[0] : f.col[1], j === 2 ? f.col[1] : f.col[0], sm(-0.25, 0.25, -c));
      const q: Seg = { o, d, L, w0, w1, z0: zA, z1: zB, rs: down && j === 1 ? 1 : round, re: round, tip: j === 2, cap: j === 2 ? 0.74 : 0.93, turn: r - Math.PI / 2, s: S, back: (j === 0 ? 34 : j === 1 ? 9 : 10) * S, over: 9 * S, col: tone, col2: cmix(tone, SK.e, 0.34), core: SK.core, seed: i * 3.1 + j * 1.7 + 0.6 };
      const dst = down ? front : back;
      dst.push(segment(q));
      if (down && j === 2 && c < -0.14) dst.push(nail(o, d, L, w1, zA, Math.max(-0.5, Math.min(0.5, (zB - zA) / L)), SK.nail, i + 0.3, S, -c));
      p = p1; z = z1;
    });
    // pin: middle phalanx when folded, last joint when open
    const pp = mix(f.l[0] + f.l[1] * 1.1, f.l[0] * Math.cos(ang[0] * rad) - f.l[1] * 0.42, k);
    pins[i] = [O[0] + up[0] * pp * S, O[1] + up[1] * pp * S];
  });

  // ---------- palm: a base sheet and four pads ----------
  const palm: Piece[] = [
    { poly: P([[-98, 330], [-97, 90], [-104, 34], [-130, -10], [-150, -72], [-157, -160], [n(-156), -250], [n(-153), -330], [n(-138), -368], [n(-96), -384], [n(-34), -396], [n(40), -388], [n(100), -364], [n(140), -338], [n(150), -290], [156, -210], [154, -120], [142, -46], [116, 14], [100, 62], [97, 100], [100, 330]]), z: 0, planes: [pl(0, -200, 5, 0, 0.0), pl(-60, 0, 2, 0.3, -0.05), pl(70, 0, 2, -0.34, -0.05), pl(0, 0, 1, 0, -0.26)], col: SK.c, col2: SK.d, core: SK.core, rag: 1.6, torn: 2.6, crumple: 2.6, facet: 84, seed: 5.2 },
    // fold across the wrist
    { poly: P([[-99, 330], [-98, 72], [-66, 40], [-6, 54], [54, 38], [98, 70], [100, 330]]), z: 0, planes: [pl(0, 60, 9, 0.02, -0.2), pl(-54, 60, 9, 0.44, -0.2), pl(50, 60, 9, -0.46, -0.2)], col: SK.b, col2: SK.c, core: SK.core, rag: 1.5, torn: 2.4, crumple: 2.4, facet: 70, seed: 8.4 },
  ];
  const pads: Piece[] = [
    // little-finger side
    { poly: P([[146, -236], [152, -222], [153, -190], [152, -150], [150, -118], [136, -46], [110, 14], [86, 34], [56, 12], [40, -38], [40, -100], [52, -158], [80, -206], [116, -234]]), z: 0, planes: [pl(92, -110, 21, 0.05, 0.02), pl(104, -110, 21, -0.5, 0.05), pl(70, -110, 21, 0.4, 0.02), pl(92, -40, 21, 0, -0.34), pl(92, -190, 21, 0, 0.3)], col: SK.a, col2: SK.b, core: SK.core, rag: 1.6, torn: 3, crumple: 2.6, facet: 70, seed: 11.7 },
    // under the fingers: two overlapping strips
    { poly: P([[n(-6), -394], [n(40), -399], [n(76), -378], [n(112), -372], [n(141), -340], [n(148), -298], [n(151), -250], [112, -244], [62, -254], [14, -276], [-14, -300]]), z: 0, planes: [pl(60, -330, 19, -0.04, 0), pl(60, -290, 19, 0, -0.42), pl(110, -300, 19, -0.45, 0), pl(60, -362, 19, 0, 0.4)], col: SK.b, col2: SK.c, core: SK.core, rag: 1.6, torn: 2.8, crumple: 2.4, facet: 64, seed: 14.3 },
    { poly: P([[n(-151), -322], [n(-144), -368], [n(-110), -394], [n(-72), -386], [n(-34), -407], [n(4), -396], [n(18), -350], [8, -296], [-30, -274], [-88, -262], [n(-150), -254]]), z: 0, planes: [pl(-70, -330, 24, 0.02, 0), pl(-70, -298, 24, 0, -0.42), pl(-116, -300, 24, 0.42, 0), pl(-24, -330, 24, -0.36, 0), pl(-70, -366, 24, 0, 0.4)], col: SK.a, col2: SK.b, core: SK.core, rag: 1.6, torn: 2.8, crumple: 2.4, facet: 68, seed: 17.9 },
  ];

  // ---------- thumb ----------
  const t = h.thumb, heat = h.heat ?? 0, o = h.orange, tc = (s: string, c: string) => cmix(s, c, o);
  const oa = cmix(OR.a, "#e67a3a", heat), ob = cmix(OR.b, "#da6628", heat), oc = cmix(OR.c, "#c35218", heat);
  const m0: Pt = [mix(-160, -122, t), mix(-172, -162, t)], a1 = mix(-124, -19, t) * rad, a2 = mix(-118, 2, t) * rad, l1 = mix(126, 122, t), l2 = mix(98, 96, t);
  const m1: Pt = [m0[0] + Math.cos(a1) * l1, m0[1] + Math.sin(a1) * l1], zt = mix(8, 26, t);
  const mound: Piece = { poly: P([[-90, 70], [-112, 30], [-142, -22], [-162, -84], [mix(-186, -172, t), mix(-150, -136, t)], [mix(-180, -168, t), mix(-190, -160, t)], [mix(-140, -134, t), mix(-200, -144, t)], [mix(-100, -84, t), mix(-184, -126, t)], [mix(-52, -34, t), mix(-150, -122, t)], [-2, -94], [10, -44], [-4, 14], [-40, 56]]), z: 0, planes: [pl(-84, -96, 25, -0.03, -0.02), pl(-104, -96, 25, 0.44, 0.02), pl(-56, -96, 25, -0.42, 0.04), pl(-84, -40, 25, -0.02, -0.4), pl(-84, -168, 25, 0, 0.12)], col: tc(SK.a, cmix(SK.a, "#f0a080", 0.14)), col2: tc(SK.b, cmix(SK.b, "#ea9270", 0.14)), core: SK.core, rag: 1.6, torn: 3, crumple: 2.8, facet: 72, seed: 21.1 };
  const th = (o0: Pt, a: number, L: number, w0: number, w1: number, z0: number, z1: number, end: "flat" | "tip", col: string, col2: string, seed: number) =>
    segment({ o: M(...o0), d: [Math.cos(a), Math.sin(a)], L: L * S, w0: w0 * S, w1: w1 * S, z0: z0 * S, z1: z1 * S, rs: end === "tip" ? 0 : 1, re: 0, tip: end === "tip", s: S, back: 9 * S, over: 9 * S, col, col2, core: o > 0.5 ? OR.core : SK.core, seed, k: 0.5, torn: 3 });
  const T: Piece[] = [
    th(m0, a1, l1, 52, 46, zt - 4, zt + 14, "flat", tc(SK.a, ob), tc(SK.b, oc), 24.2),
    th(m1, a2, l2, 47, 42, zt + 17, zt + 14, "tip", tc(SK.b, oa), tc(SK.c, ob), 27.6),
  ];
  const nv = sm(0.4, 0.9, t);
  if (nv > 0) T.push(nail(M(...m1), [Math.cos(a2), Math.sin(a2)], l2 * S, 42 * S * mix(0.6, 1, nv), (zt + 17) * S, -3 / l2, cmix(tc(SK.nail, OR.nail), ob, sm(0.55, 0.95, h.curl[3])), 30.1, S));
  pins[4] = M(mix(m0[0], m1[0], 0.42), mix(m0[1], m1[1], 0.42));

  // ---------- sleeve ----------
  const sleeve: Piece[] = [
    { poly: P([[-126, 200], [-122, 88], [-58, 74], [8, 86], [70, 70], [122, 86], [134, 420], [-134, 420]]), z: 0, planes: [pl(0, 100, 30, 0.02, -0.1), pl(-44, 100, 30, 0.54, -0.1), pl(40, 100, 30, -0.56, -0.1)], col: "#a5b886", col2: "#91a670", core: "#f2f3e2", rag: 2.4, torn: 6, crumple: 3.2, facet: 70, seed: 36.8 },
  ];
  for (const q of [...palm, ...pads, mound, ...sleeve]) q.at = { o: [at.x, at.y], a: 0, s: S };
  return { pieces: [palm[0], palm[1], ...back, ...pads, T[0], mound, ...T.slice(1), ...front, ...sleeve], pins };
};
