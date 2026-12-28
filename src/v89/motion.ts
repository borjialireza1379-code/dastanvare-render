// v89: KiJu New Year reel, gray-box. All timing and acting lives here (pure maths, no imports, so Node can check it too).
// Units: KIKO is 2.0 high, a digit DIGIT_H. KIKO is 2.0 high without the leaves. +x = screen right, +z = towards the camera. Angles in degrees.
export type P3 = [number, number, number];
export const FPS = 30, DUR = 10, FRAMES = FPS * DUR;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const ss = (a: number, b: number, t: number) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
export const key = (t: number, ks: [number, number][]) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) if (t < ks[i + 1][0]) return lerp(ks[i][1], ks[i + 1][1], ss(ks[i][0], ks[i + 1][0], t));
  return ks[ks.length - 1][1];
};
const bump = (t: number, a: number, b: number, c: number) => (t < b ? ss(a, b, t) : 1 - ss(b, c, t));
const sin = (d: number) => Math.sin((d * Math.PI) / 180), cos = (d: number) => Math.cos((d * Math.PI) / 180);

// ---------------------------------------------------------------- beats (seconds)
export const LAND = 1.3; // KIKO touches the 26
export const HITS = [2.1, 2.85, 3.6, 4.4]; // four stomps
export const AIR = [0.4, 0.4, 0.4, 0.46], HOP = [0.42, 0.46, 0.5, 0.66];
export const DIGIT_H = 1.4, DIGIT_W = 0.817, DIGIT_D = 0.38;
export const LEVEL = [0, -0.3, -0.7, -1.12, -1.72]; // height of the 26 after each stomp
export const WALK0 = 4.9, WALK1 = 5.8, REACH = 6.2, PULLED = 6.6, DROP0 = 6.45, DROP1 = 7.35, LOOSE = 7.55, FALLEN = 8.42, TURN0 = 8.25, TURN1 = 8.85; // LOOSE → FALLEN: the rope comes loose above the frame and falls onto the snow

// ---------------------------------------------------------------- picture: the scene (plate) is 1440x1920 and never moves, the 9:16 window in it does
export const PLATE = [1440, 1920];
export const view = (t: number) => { const u = ss(4.3, 6.1, t), w = lerp(1009, 1080, u); return { x: lerp(96, 203, u), y: lerp(69, 0, u), w, h: (w * 16) / 9 }; };

// ---------------------------------------------------------------- numbers
export const PITCH = 0.889, X0 = -1.87;
export const DX = [0, 1, 2, 3].map((i) => X0 + i * PITCH), PAIR = (DX[2] + DX[3]) / 2, EDGE = DX[3] + DIGIT_W / 2, HALF = (PITCH + DIGIT_W) / 2; // EDGE: right end of the number, the rope hangs there
export const y26 = (t: number) => {
  let y = -0.025 * bump(t, LAND, LAND + 0.07, LAND + 0.3);
  HITS.forEach((h, i) => {
    const d = t - h;
    if (d > 0) y += (LEVEL[i + 1] - LEVEL[i]) * (1 - Math.exp(-d * 30)) + (i < 3 ? 0.03 * Math.sin(d * 26) * Math.exp(-d * 10) : 0);
  });
  return y;
};
export const roll26 = (t: number) => HITS.reduce((a, h, i) => (t > h ? a + [2.2, -2.6, 2.4, 0][i] * Math.sin((t - h) * 20) * Math.exp(-(t - h) * 6) : a), 0);
export const y27 = (t: number) => {
  if (t < DROP0) return 7.8;
  if (t < DROP1) { const u = (t - DROP0) / (DROP1 - DROP0); return 7.8 * (1 - (0.35 * u + 0.65 * u * u)); }
  const d = t - DROP1;
  return d < 0.17 ? 4 * 0.06 * (d / 0.17) * (1 - d / 0.17) : -0.012 * Math.exp(-(d - 0.17) * 14);
};
export const roll27 = (t: number) => (t < DROP1 ? 5 * Math.sin((t - DROP0) * 7) * (1 - ss(DROP0 + 0.5, DROP1, t)) : 0);
export const jolt20 = (t: number) => (t > DROP1 ? 0.03 * Math.sin((t - DROP1) * 30) * Math.exp(-(t - DROP1) * 9) : 0); // the 20 jumps a little when the 27 lands

// ---------------------------------------------------------------- snow surface
const hash = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b) * 2 - 1;
};
export const snowBase = (x: number, z: number) => {
  const far = ss(1, 2.2, Math.hypot(x / 2.9, z / 1.5)); // the stage around the numbers stays flat
  return 0.022 * noise(x * 2.1, z * 2.1) + far * (0.17 * noise(x * 0.55 + 7, z * 0.55 + 3) + 0.05 * noise(x * 1.4, z * 1.4)) + 0.5 * ss(-3, -14, z) + far * 0.16 * ss(1.6, 4.5, Math.abs(x));
};
const row = (x: number, a: number, b: number) => ss(a - 0.18, a + 0.05, x) * (1 - ss(b - 0.05, b + 0.18, x));
let PRINTS: { t: number; x: number; z: number }[] = [];
export const snowMove = (x: number, z: number, t: number) => {
  if (Math.abs(x) > 3.2 || Math.abs(z) > 1.8) return 0;
  const near = Math.exp(-((z / 0.3) ** 2)), all = DX[0] - DIGIT_W / 2, mid = PAIR - HALF, end = PAIR + HALF;
  let k = 0;
  HITS.forEach((h, i) => { k += ss(h, h + 0.12, t) * [0.14, 0.2, 0.26, 0.4][i]; });
  const fill = ss(DROP1, DROP1 + 0.12, t), e = Math.hypot((x - PAIR) / (1.19 * HALF), z / 0.37);
  const open = 1 - ss(EDGE, EDGE + 0.25, x); // no snow rim on KIKO's side, he stands there with both feet
  let y = 0.055 * near * (row(x, all, mid - 0.04) + row(x, mid, end) * (1 - k)); // snow piled against the digits
  y += k * (-0.1 * (1 - ss(0.7, 1.08, e)) * (1 - 0.55 * fill) + 0.075 * open * Math.exp(-(((e - 1.28) / 0.2) ** 2))); // trench and rim left by the 26
  y += fill * 0.05 * open * Math.exp(-(((e - 1.4) / 0.25) ** 2));
  let dent = 0;
  for (const p of PRINTS) if (t > p.t) dent = Math.max(dent, 0.05 * ss(p.t, p.t + 0.06, t) * Math.exp(-((x - p.x) ** 2 + (z - p.z) ** 2) / 0.021));
  return y - dent;
};
export const snowH = (x: number, z: number, t: number) => snowBase(x, z) + snowMove(x, z, t);

// ---------------------------------------------------------------- KIKO: path. He always faces the rope and walks around it in an arc.
const R = (t: number) => key(t, [[WALK0, 0.79], [WALK1, 0.79]]); // body axis to rope
const YAW_A = 58.5, YAW_B = -52;
const airOf = (t: number) => { for (let i = 0; i < 4; i++) { const a = HITS[i] - AIR[i]; if (t >= a && t < HITS[i]) return { i, u: (t - a) / AIR[i] }; } return null; };
const arcYaw = (t: number) => key(t, [[WALK0, YAW_A], [WALK1, YAW_B]]);
const holdX = (t: number) => key(t, [[0, EDGE + 0.02], [LAND, EDGE - 0.085], [WALK0, EDGE - 0.085], [WALK1, EDGE + 0.04]]); // while sliding down KIKO swings a little towards the middle of the 26
export const hold = (t: number): [number, number] => [
  holdX(t) + 0.07 * Math.sin(t * 4.2 + 0.7) * (1 - ss(0.8, LAND, t)),
  key(t, [[WALK0, 0.4], [WALK1, 0.42]]),
];
export const rootXZ = (t: number): [number, number] => { const h = hold(t), a = arcYaw(t); return [h[0] - R(t) * sin(a), h[1] - R(t) * cos(a)]; };
export const bodyYaw = (t: number) => (t < TURN0 ? arcYaw(t) : key(t, [[TURN0, YAW_B], [TURN1, -14]]));

const stand = (t: number) => Math.max(DIGIT_H + y26(t) - 0.02, snowBase(PAIR, 0) + snowMove(PAIR, 0, t) - 0.03);
const feetY = (t: number) => {
  if (t < LAND) return stand(LAND) + 3.72 * (1 - t / LAND) ** 1.5;
  const a = airOf(t);
  if (a) return lerp(stand(HITS[a.i] - AIR[a.i]), stand(HITS[a.i]), a.u) + 4 * HOP[a.i] * a.u * (1 - a.u);
  return stand(t);
};

type Step = { f: 0 | 1; t0: number; d: number; x: number; z: number };
const plant = (f: 0 | 1, t: number, spread: number, yaw: number): [number, number] => { const r = rootXZ(t), s = (f ? 0.5 : -0.5) * spread; return [r[0] + s * cos(yaw), r[1] - s * sin(yaw)]; };
const STEPS: Step[] = [];
for (let i = 0; i < 6; i++) {
  const f = (i % 2 ? 0 : 1) as 0 | 1, t0 = WALK0 + i * 0.15, at = i > 3 ? WALK1 + 0.2 : t0 + 0.24, p = plant(f, at, 0.48, arcYaw(at) * 0.55);
  STEPS.push({ f, t0, d: 0.19, x: p[0], z: p[1] });
}
([[1, TURN0 + 0.05], [0, TURN0 + 0.27]] as [0 | 1, number][]).forEach(([f, t0]) => { const p = plant(f, 9, 0.5, -8); STEPS.push({ f, t0, d: 0.22, x: p[0], z: p[1] }); });
PRINTS = STEPS.map((s) => ({ t: s.t0 + s.d, x: s.x, z: s.z }));

export const foot = (f: 0 | 1, t: number): P3 => {
  const side = f ? 1 : -1;
  const before = (q: number): P3 => {
    const r = rootXZ(q), spread = key(q, [[0.65, 0.44], [1.2, 0.8], [4.4, 0.8], [4.75, 0.6]]), dangle = 1 - ss(0.8, 1.25, q);
    return [r[0] + (side * spread) / 2, feetY(q) + dangle * (f ? 0.05 : 0) + 0.03 * dangle * Math.sin(q * 9 + f * 2), r[1] + dangle * 0.1 * Math.sin(q * 7 + f * 2.4)];
  };
  if (t < WALK0) return before(t);
  let p = before(WALK0), moving = 0;
  for (const s of STEPS) if (s.f === f && t >= s.t0) {
    const u = ss(s.t0, s.t0 + s.d, t);
    p = [lerp(p[0], s.x, u), 0, lerp(p[2], s.z, u)];
    moving = t < s.t0 + s.d ? Math.sin(Math.PI * clamp((t - s.t0) / s.d)) : 0;
  }
  return [p[0], snowH(p[0], p[2], t) - 0.015 + 0.13 * moving, p[2]];
};
export const rootY = (t: number) => {
  if (t < WALK0) return feetY(t);
  const a = foot(0, t), b = foot(1, t), low = Math.min(a[1], b[1]), bob = t < WALK1 + 0.15 ? 0.035 * Math.abs(Math.sin(((t - WALK0) / 0.15) * Math.PI)) : 0;
  return lerp(feetY(WALK0), low + 0.08 + bob, ss(WALK0, WALK0 + 0.2, t));
};

export const squash = (t: number) => {
  let s = 1 - 0.09 * bump(t, LAND - 0.02, LAND + 0.08, LAND + 0.32);
  HITS.forEach((h, i) => {
    const a = h - AIR[i];
    s -= 0.13 * bump(t, a - 0.2, a - 0.06, a + 0.03);
    s += 0.06 * bump(t, a, a + 0.1, h - 0.02);
    s -= [0.15, 0.17, 0.18, 0.22][i] * bump(t, h - 0.01, h + 0.06, h + (i === 3 ? 0.42 : 0.3));
  });
  s *= key(t, [[WALK1, 1], [REACH, 1.05], [PULLED, 0.86], [6.8, 0.87], [7.15, 1]]);
  s -= 0.07 * bump(t, DROP1, DROP1 + 0.07, DROP1 + 0.35);
  return s + 0.007 * Math.sin(t * 3.1) * ss(8.4, 9, t);
};
export const lift = (t: number) => { const a = airOf(t); return a ? 0.07 * Math.sin(Math.PI * a.u) : t < LAND ? 0.05 * (1 - ss(1, LAND, t)) : 0; }; // legs stretch while hanging or in the air
export const lean = (t: number) => key(t, [[0, -7], [4.6, -7], [WALK0, -5], [WALK1, -5], [REACH, -5], [PULLED, -16], [6.8, -15], [7.2, -6], [TURN0, -5], [TURN1, 0]]);
export const roll = (t: number) => {
  const walk = ss(WALK0, WALK0 + 0.1, t) * (1 - ss(WALK1, WALK1 + 0.15, t));
  return 3 * (1 - ss(4.5, WALK0, t)) + 5 * walk * Math.sin(((t - WALK0) / 0.3) * Math.PI * 2);
};

// ---------------------------------------------------------------- KIKO: head and face
export const head = (t: number) => ({
  yaw: key(t, [[0, 18], [4.7, 20], [5.3, 6], [WALK1, -22], [REACH, -18], [7.35, -30], [TURN0, -32], [TURN1, 0]]), // in the world
  pitch: key(t, [[0, 14], [LAND, 15], [4.5, 15], [5.2, 2], [WALK1, -4], [REACH, -17], [6.7, -15], [6.95, -13], [7.35, 9], [7.52, 8], [7.8, -11], [8.32, 11], [TURN1, 0]]),
  roll: key(t, [[0, 13], [LAND, 8], [4.6, 7], [5.3, 0], [TURN0 + 0.4, 0], [TURN1 + 0.4, -6]]),
});
export const eyes = (t: number) => {
  let open = 1;
  for (const h of HITS) open = Math.min(open, 1 - 0.75 * bump(t, h - 0.08, h + 0.03, h + 0.22));
  open = Math.min(open, 1 - 0.45 * bump(t, REACH, PULLED, 6.85), 1 - 0.95 * bump(t, DROP1 - 0.06, DROP1 + 0.04, DROP1 + 0.32), 1 - 0.97 * bump(t, 9.36, 9.43, 9.52), 1 - 0.97 * bump(t, 0.72, 0.79, 0.88));
  return {
    open,
    x: key(t, [[0, 0.15], [4.6, 0.15], [5.2, 0.4], [WALK1, -0.3], [7.35, -0.5], [TURN0, -0.5], [TURN0 + 0.35, 0]]),
    y: key(t, [[0, -0.7], [4.5, -0.7], [5.2, 0], [REACH, 0.8], [6.9, 0.8], [7.35, -0.5], [7.54, -0.4], [7.74, 0.85], [8.34, -0.8], [TURN0 + 0.4, 0]]),
  };
};
// mouth stays closed all the time: half width (degrees on the head) and smile (degrees the corners rise)
export const mouth = (t: number) => ({
  w: key(t, [[0, 10.5], [LAND, 11], [4.5, 11], [5, 11.5], [REACH, 10], [6.8, 10], [7.5, 11], [TURN0 + 0.1, 11], [TURN1 + 0.05, 12.5]]),
  c: key(t, [[0, 8], [LAND, 9], [4.4, 9], [4.9, 10], [WALK1, 9], [REACH, 7], [6.8, 7], [7.5, 9], [TURN0 + 0.1, 9], [TURN1 + 0.05, 11]]),
});
export const brow = (t: number) => ({
  up: key(t, [[0, 0.5], [LAND, 0.4], [4.5, 0.4], [REACH, 0.6], [PULLED, 0.2], [6.9, 0.8], [7.35, 0.2], [7.55, 0.3], [7.75, 1], [8.35, 0.6], [TURN1, 0.5]]),
  angry: key(t, [[REACH, 0], [PULLED, 0.25], [6.9, 0]]),
});

// ---------------------------------------------------------------- hands. On the number 1 is the upper hand; while walking around the rope they change places,
// so the arm behind the face goes up and the face stays free. When the rope comes loose both hands open wide, then sink to the sides during the turn.
// Free hands move on an arc around the body axis, so they never cut through the belly.
const upper = (t: number) => key(t, [[0, 1.3], [WALK0, 1.3], [WALK1, 1.24], [REACH, 1.62], [PULLED, 0.84], [6.8, 0.84], [7.2, 1.16]]);
const lower = (t: number) => upper(t) - key(t, [[0, 0.33], [REACH, 0.33], [PULLED, 0.29], [7.2, 0.33]]);
const GRIP = 0.055;
export const hand = (f: 0 | 1, t: number): P3 => {
  const h = hold(t), a = bodyYaw(t), y = rootY(t), w = ss(5.3, 5.75, t), away = f ? 0 : 0.16 * Math.sin(Math.PI * w);
  const on: P3 = [h[0] - GRIP * sin(a) - away * cos(a), y + lerp(f ? upper(t) : lower(t), f ? lower(t) : upper(t), w), h[1] - GRIP * cos(a) + away * sin(a)];
  if (t < LOOSE) return on;
  const r = rootXZ(t), open = ss(LOOSE, LOOSE + 0.28, t), turn = ss(TURN0, TURN0 + (f ? 0.6 : 0.35), t), down = ss(TURN0 + (f ? 0 : 0.2), TURN1 + 0.15, t); // hand 0 first swings to the front, clear of the 7, then sinks
  const ang = lerp(lerp(YAW_B, f ? 34 : -95, open), f ? a + 74 : -46, turn), far = lerp(lerp(R(t) - GRIP, f ? 0.93 : 0.85, open), f ? 0.728 : 0.76, turn);
  return [r[0] + far * sin(ang), y + lerp(lerp(on[1] - y, f ? 1 : 1.64, ss(LOOSE, LOOSE + (f ? 0.28 : 0.1), t)), 0.43 * squash(t), down), r[1] + far * cos(ang)];
};
export const grip = (_f: 0 | 1, t: number) => 1 - ss(LOOSE, LOOSE + 0.12, t);

// ---------------------------------------------------------------- rope: hangs still from above the frame down to the snow, KIKO slides on it
export const ROPE_R = 0.042;
export const payout = (t: number) => 0.78 * ss(REACH + 0.03, PULLED, t); // how much rope the pull brings down
const shake = (t: number) => { let v = 0; for (const h of [LAND, ...HITS, PULLED + 0.05]) if (t > h) v += 0.035 * Math.sin((t - h) * 19) * Math.exp(-(t - h) * 6); return v; };
const ROPE_TOP = 7.4, HOLD: [number, number] = [EDGE + 0.04, 0.42]; // the upper end, out of frame
const tailOn = (gx: number, gz: number, len: number, t: number) => { // the piece that lies on the snow, from the loose end to the hanging rope
  const n = 14, out: P3[] = [];
  let x = gx, z = gz;
  for (let i = 1; i <= n; i++) { const s = (i / n) * len, th = 1.5 - 1.35 * s; x += (Math.cos(th) * len) / n; z += (Math.sin(th) * len) / n; out.push([x, snowH(x, z, t) + ROPE_R * 0.7, z]); }
  return out.reverse();
};
// The fallen rope: loops laid one after the other. Every new point rests on the snow or on the rope below it, so nothing cuts through anything.
let pileCache: { tail: P3[]; p: P3[]; s: number[]; len: number } | null = null;
const pile = () => {
  if (pileCache) return pileCache;
  const T = 9.9, tail = tailOn(HOLD[0], HOLD[1], 0.5 + payout(T), T), y0 = snowH(HOLD[0], HOLD[1], T) + ROPE_R, len = ROPE_TOP - y0, C = [EDGE + 0.13, 0.82], p: P3[] = [[HOLD[0], y0, HOLD[1]]], s = [0];
  let ph = Math.atan2((HOLD[1] - C[1]) / 0.9, HOLD[0] - C[0]), q = 0;
  while (q < len) {
    const r = key(q, [[0, Math.hypot(HOLD[0] - C[0], (HOLD[1] - C[1]) / 0.9)], [0.8, 0.31], [2.9, 0.2], [4.6, 0.37], [6.2, 0.26], [6.8, 0.34], [7.4, 0.56]]), k = p[p.length - 1], wob = ss(0, 0.8, q) * 0.05;
    ph += 0.045 / r;
    const x = C[0] + r * Math.cos(ph) + wob * Math.sin(q * 1.3), z = C[1] + 0.9 * r * Math.sin(ph) + wob * Math.cos(q * 1.7);
    let y = snowH(x, z, T) + ROPE_R * 0.7;
    const under = (o: P3) => { const d = Math.hypot(o[0] - x, o[2] - z); if (d < 2 * ROPE_R) y = Math.max(y, o[1] + Math.sqrt(4 * ROPE_R * ROPE_R - d * d) * 0.92); };
    tail.forEach((o, i) => { under(o); if (i) under([(o[0] + tail[i - 1][0]) / 2, (o[1] + tail[i - 1][1]) / 2, (o[2] + tail[i - 1][2]) / 2]); });
    for (let i = 0; i < p.length - 6; i++) under(p[i]);
    q += Math.hypot(x - k[0], z - k[2]); p.push([x, y, z]); s.push(q);
  }
  for (let n = 0; n < 12; n++) for (let i = 1; i < p.length - 1; i++) p[i][1] = Math.max(p[i][1], (p[i - 1][1] + p[i + 1][1]) / 2 - 0.0015); // a rope bridges the gaps, it does not follow every step
  return (pileCache = { tail, p, s, len: q });
};
const fallen = (t: number) => { const u = clamp((t - LOOSE) / (FALLEN - LOOSE)); return pile().len * u * u; }; // free fall: this much rope has reached the snow
export const ropeLaid = (t: number): P3[] => { // only what lies on the snow (casts the shadow)
  if (t < LOOSE) { const h = hold(t - 0.12); return [...tailOn(h[0], h[1], 0.5 + payout(t), t), [h[0], snowH(h[0], h[1], t) + ROPE_R, h[1]]]; }
  const { tail, p, s } = pile(), c = fallen(t), out: P3[] = [...tail];
  let i = 0;
  for (; i < p.length && s[i] <= c; i++) out.push(p[i]);
  if (i < p.length && c - s[i - 1] > 0.015) { const u = (c - s[i - 1]) / (s[i] - s[i - 1]); out.push([lerp(p[i - 1][0], p[i][0], u), lerp(p[i - 1][1], p[i][1], u), lerp(p[i - 1][2], p[i][2], u)]); }
  return out;
};
const falling = (t: number): P3[] => {
  const out = ropeLaid(t), b = out[out.length - 1], left = pile().len - fallen(t), d = t - LOOSE, n = Math.ceil(left / 0.22), drift = ss(0, 0.6, d);
  for (let i = 1; i <= n && left > 0.03; i++) {
    const k = (i / n) * left, y = b[1] + k, near = ss(0, 0.9, k), wave = 0.075 * ss(0, 0.45, d) * ss(0.2, 1.4, k);
    out.push([lerp(b[0], lerp(HOLD[0], EDGE - 0.04, ss(1.2, 9, y)) - 0.05 * drift, near) + wave * (Math.sin(y * 2 + d * 8) - 0.6 * near), y, lerp(b[2], HOLD[1] + 0.2 * drift, near) + wave * Math.cos(y * 1.6 + d * 6)]);
  }
  return out;
};
export const ropePath = (t: number): P3[] => { // from the loose end on the snow up to the top
  if (t >= LOOSE) return falling(t);
  const h = hold(t), q = t - 0.12, g: [number, number] = [holdX(q), key(q, [[WALK0, 0.4], [WALK1, 0.42]])];
  const hs = [hand(0, t)[1], grip(1, t) > 0.5 ? hand(1, t)[1] : hand(0, t)[1] - 0.2], hi = Math.max(...hs), lo = Math.min(...hs);
  const y0 = snowH(g[0], g[1], t) + ROPE_R, out: P3[] = tailOn(g[0], g[1], 0.5 + payout(t), t);
  out.push([g[0], y0 + 0.07, g[1] + 0.005]);
  const mid = Math.max(0, Math.floor((lo - y0 - 0.25) / 0.25));
  for (let i = 0; i <= mid; i++) { const u = mid ? i / (mid + 1) : 0, k = ss(0, 1, u); out.push([lerp(g[0], h[0], k) + shake(t) * 0.5 * Math.sin(Math.PI * u), lerp(y0 + 0.25, lo, u), lerp(g[1], h[1], k)]); }
  out.push([h[0], lo, h[1]], [h[0], hi, h[1]]);
  for (let i = 1; i <= 16; i++) { const u = i / 16; out.push([lerp(h[0], EDGE - 0.04, ss(0, 0.8, u)) + shake(t) * Math.sin(Math.PI * Math.min(1, u * 1.8)), lerp(hi, 11, u), lerp(h[1], 0.41, u)]); }
  return out;
};
// ---------------------------------------------------------------- leaves follow the body with a small delay (simulated once)
let leafCache: [number, number][] | null = null;
export const leaves = (frame: number) => { // [droop, sway] in radians
  if (!leafCache) {
    leafCache = [];
    const SUB = 10, dt = 1 / (FPS * SUB), hy = (t: number) => rootY(Math.max(0, t)) + 1.9 * squash(Math.max(0, t)), hx = (t: number) => rootXZ(Math.max(0, t))[0] - 1.6 * sin(roll(Math.max(0, t)));
    let d = 0, dv = 0, s = 0, sv = 0;
    for (let n = -30; n < FRAMES * SUB; n++) {
      const t = n * dt, e = 0.012, ay = clamp((hy(t + e) - 2 * hy(t) + hy(t - e)) / (e * e), -45, 70), ax = clamp((hx(t + e) - 2 * hx(t) + hx(t - e)) / (e * e), -20, 20);
      dv += (-260 * d - 13 * dv + 2.4 * ay) * dt; d += dv * dt;
      sv += (-190 * s - 11 * sv + 2.6 * ax) * dt; s += sv * dt;
      if (n >= 0 && n % SUB === 0) leafCache.push([clamp(d, -0.45, 0.6), clamp(s, -0.4, 0.4)]);
    }
  }
  return leafCache[clamp(Math.round(frame), 0, FRAMES - 1)];
};

// ---------------------------------------------------------------- snow bursts
export type Burst = { t: number; x: number; w: number; y: number; z: number; n: number; v: number; puff: number };
export const BURSTS: Burst[] = [
  { t: LAND, x: PAIR, w: 0.78, y: DIGIT_H, z: 0.05, n: 40, v: 0.8, puff: 0 },
  { t: HITS[0], x: PAIR, w: 0.87, y: 0.02, z: 0.1, n: 90, v: 1.5, puff: 0.7 },
  { t: HITS[1], x: PAIR, w: 0.89, y: 0.02, z: 0.1, n: 110, v: 1.7, puff: 0.8 },
  { t: HITS[2], x: PAIR, w: 0.92, y: 0.02, z: 0.1, n: 130, v: 1.9, puff: 0.9 },
  { t: HITS[3], x: PAIR, w: 0.96, y: 0, z: 0.1, n: 190, v: 2.3, puff: 1.15 },
  { t: DROP1, x: PAIR, w: 0.96, y: 0, z: 0.1, n: 230, v: 2.6, puff: 1.3 },
  { t: LOOSE + 0.45, x: EDGE + 0.14, w: 0.34, y: 0.03, z: 0.85, n: 30, v: 0.8, puff: 0 },
  { t: FALLEN - 0.03, x: EDGE + 0.14, w: 0.42, y: 0.03, z: 0.85, n: 60, v: 1.1, puff: 0 },
];
export const SHOTS: [number, string][] = [[0, "slides down on the rope"], [LAND, "stands on the 26"], [HITS[0], "stomp 1"], [HITS[1], "stomp 2"], [HITS[2], "stomp 3"], [HITS[3], "stomp 4, 26 is gone"], [WALK0, "walks around the rope"], [WALK1, "reaches up"], [REACH, "pulls"], [DROP1, "27 lands"], [LOOSE, "rope comes loose, both hands open"], [FALLEN, "rope lies in loops on the snow"], [TURN0, "turns to the camera"], [TURN1, "smiles, holds still"]];
