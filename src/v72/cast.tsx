import React from "react";
import { K, Ink, Fill, Part, Ticks, Dots, DashRow, Medallion, barbs, rnd } from "./ink70";
import type { Pt } from "./ink70";

// v71 «سکه‌ی برنجی» (Agarlogy): the cast, drawn in code in the v70 hand-inked cel look (user's director prompt).
// Three builds: the RICH MAN is huge (tall black karakul hat, upturned waxed moustache, stacked chins),
// the BEGGAR is thin (long pale beard, patched head-wrap, sits on a straw mat), the DEALER is short
// (bald dome, giant round gold spectacles, brass loupe, red coat). Local box: face centre ≈ (500, 470).
// Every part keeps a fixed seed so it never shimmers between frames or expressions.

export type MouthK = "line" | "smirk" | "frown" | "smile" | "grin" | "open" | "o" | "shout" | "clench";
export type Ex = {
  brow: number; open: number; look: [number, number]; mouth: MouthK;
  jaw?: number; browUp?: number; shock?: boolean; pupil?: number; flare?: number; sad?: number;
};
export const EX: Record<string, Ex> = {
  neutral: { brow: 0, open: 1, look: [0, 0], mouth: "line" },
  blink: { brow: 0, open: 0, look: [0, 0], mouth: "line" },
  smug: { brow: -0.15, open: 0.5, look: [0.5, 0.1], mouth: "smirk", browUp: 0.7 },
  anger: { brow: 1, open: 0.75, look: [0, 0], mouth: "shout", jaw: 0.35, pupil: 0.5, flare: 1 },
  shock: { brow: -0.6, open: 1, look: [0, 0], mouth: "open", jaw: 1, shock: true },
  joy: { brow: -0.35, open: 0.55, look: [0, 0], mouth: "grin", jaw: 0.15 },
  grief: { brow: 0, open: 0.5, look: [0, 0.7], mouth: "frown", sad: 1 },
  fear: { brow: -0.2, open: 1, look: [-0.4, 0], mouth: "clench", sad: 0.8 },
  smile: { brow: -0.2, open: 0.6, look: [0, 0], mouth: "smile" },
  talk: { brow: -0.2, open: 0.85, look: [0, 0], mouth: "o", jaw: 0.25 },
};

const uid = () => React.useId().replace(/[^a-zA-Z0-9]/g, "");
const mir = (p: Pt[]): Pt[] => p.map(([x, y]) => [1000 - x, y] as Pt);
const off = (p: Pt[], dx: number, dy: number): Pt[] => p.map(([x, y]) => [x + dx, y + dy] as Pt);
export const cap = (a: Pt, b: Pt, w: number): Pt[] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, ux = dx / l, uy = dy / l;
  const out: Pt[] = [];
  for (let i = 0; i <= 6; i++) { const g = Math.PI * (i / 6); out.push([a[0] - nx * w * 0.5 * Math.cos(g) - ux * w * 0.5 * Math.sin(g), a[1] - ny * w * 0.5 * Math.cos(g) - uy * w * 0.5 * Math.sin(g)]); }
  for (let i = 0; i <= 6; i++) { const g = Math.PI * (i / 6); out.push([b[0] + nx * w * 0.5 * Math.cos(g) + ux * w * 0.5 * Math.sin(g), b[1] + ny * w * 0.5 * Math.cos(g) + uy * w * 0.5 * Math.sin(g)]); }
  return out;
};
const NAIL = "#6b2a20";
const yOn = (p: Pt[], x: number) => {
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[i + 1];
    if ((x >= x0 && x <= x1) || (x <= x0 && x >= x1)) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
  }
  return p[0][1];
};

/* =============================== face parts =============================== */
export const Eye: React.FC<{ cx: number; cy: number; ex: Ex; s: number; rx0?: number; bags?: number; lash?: number; wc?: string; iris?: string }> = ({ cx, cy, ex, s, rx0 = 24, bags = 2, lash = 7, wc = K.lilac, iris }) => {
  const id = uid();
  const shock = !!ex.shock;
  const rx = shock ? rx0 + 9 : rx0, ry = (shock ? rx0 + 5 : rx0 * 0.6) * ex.open;
  const pr = shock ? 3.4 : rx0 * 0.32 * (ex.pupil ?? 1);
  const by = cy + Math.max(ry, 5);
  return (
    <g>
      {ex.open > 0.12 ? (
        <>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={wc} />
          <clipPath id={`e${id}`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
          {iris && <circle cx={cx + ex.look[0] * rx * 0.45} cy={cy + ex.look[1] * ry * 0.45} r={shock ? 9 : rx0 * 0.62} fill={iris} clipPath={`url(#e${id})`} />}
          <circle cx={cx + ex.look[0] * rx * 0.45} cy={cy + ex.look[1] * ry * 0.45} r={pr} fill={K.ink} clipPath={`url(#e${id})`} />
          {!shock && <circle cx={cx + ex.look[0] * rx * 0.45 + pr * 0.35} cy={cy + ex.look[1] * ry * 0.45 - pr * 0.4} r={pr * 0.28} fill={wc} clipPath={`url(#e${id})`} />}
          <Ink p={[[cx - rx, cy + 1], [cx, cy + ry], [cx + rx, cy + 1]]} w={2} s={s + 4} c={K.fine} />
          <Ink p={[[cx - rx - 6, cy + 3], [cx - rx * 0.5, cy - ry - 2], [cx + rx * 0.4, cy - ry - 3], [cx + rx + 6, cy]]} w={shock ? 4.5 : lash} s={s + 2} taper={0.3} />
        </>
      ) : (
        <Ink p={[[cx - rx - 6, cy + 1], [cx, cy + 7], [cx + rx + 6, cy]]} w={lash} s={s + 2} taper={0.3} />
      )}
      {/* the hooded fold above and the stacked bags below */}
      {!shock && <Ink p={[[cx - rx + 2, cy - ry - 12], [cx + 3, cy - ry - 18], [cx + rx, cy - ry - 10]]} w={2.4} s={s + 6} c={K.fine} />}
      {Array.from({ length: bags }, (_, i) => (
        <Ink key={i} p={[[cx - rx + 6 + i * 3, by + 8 + i * 10], [cx + 2, by + 14 + i * 11], [cx + rx - 5 - i * 3, by + 7 + i * 10]]} w={2.2} s={s + 10 + i} c={K.fine} />
      ))}
    </g>
  );
};

export const Brow: React.FC<{ cx: number; y: number; side: 1 | -1; ex: Ex; s: number; L?: number; w?: number; c?: string; pale?: boolean }> = ({ cx, y, side, ex, s, L = 40, w = 16, c = K.beard, pale }) => {
  const sad = ex.sad ?? 0, up = (side === 1 ? ex.browUp ?? 0 : 0) * 22, sh = ex.shock ? 1 : 0;
  const inner: Pt = [cx - side * L, y + 10 + ex.brow * 18 - sad * 20 - up];
  const mid: Pt = [cx - side * L * 0.1, y - 6 + ex.brow * 5 - up * 1.2 - sh * 16];
  const outer: Pt = [cx + side * L, y + 2 - ex.brow * 8 - up * 0.6 - sh * 12 + sad * 8];
  const p = [inner, mid, outer];
  return pale ? (
    <g>
      <Ink p={p} w={w + 5} s={s} c={K.fine} taper={0.32} press={0.2} />
      <Ink p={p} w={w} s={s} c={c} taper={0.32} press={0.2} />
    </g>
  ) : (
    <g>
      <Ink p={p} w={w} s={s} c={c} taper={0.32} press={0.3} />
      <Ticks x={Math.min(inner[0], outer[0])} y={Math.min(inner[1], outer[1]) - 8} w={L * 2} h={12} n={7} s={s + 20} len={10} ang={side === -1 ? -2.6 : -0.5} c={c} wd={2.2} />
    </g>
  );
};

/* lips, dark interior, tongue, both rows of individual teeth, gums in a grin */
export const Mouth: React.FC<{ x?: number; y?: number; w?: number; ex: Ex; s: number; lip?: string }> = ({ x = 500, y = 660, w = 48, ex, s, lip = K.skinD }) => {
  const id = uid();
  const k = ex.mouth, jaw = ex.jaw ?? 0;
  if (k === "line") return <g><Ink p={[[x - w, y + 2], [x, y], [x + w, y + 3]]} w={5} s={s} /><Ink p={[[x - w * 0.4, y + 14], [x + w * 0.4, y + 14]]} w={2.2} s={s + 1} c={K.fine} /></g>;
  if (k === "frown") return <g><Ink p={[[x - w, y + 14], [x - w * 0.4, y + 1], [x + w * 0.4, y + 1], [x + w, y + 15]]} w={5} s={s} /><Ink p={[[x - w * 0.35, y + 16], [x + w * 0.35, y + 16]]} w={2.2} s={s + 1} c={K.fine} /></g>;
  if (k === "smirk") return <g><Ink p={[[x - w, y + 4], [x - w * 0.1, y + 2], [x + w * 0.7, y - 6], [x + w * 1.1, y - 20]]} w={5} s={s} /><Ink p={[[x + w * 1.05, y - 26], [x + w * 1.2, y - 12]]} w={2.4} s={s + 2} c={K.fine} /><Ink p={[[x - w * 0.3, y + 16], [x + w * 0.4, y + 13]]} w={2.2} s={s + 1} c={K.fine} /></g>;
  if (k === "smile") return <g><Ink p={[[x - w * 1.05, y - 10], [x - w * 0.5, y + 4], [x + w * 0.5, y + 4], [x + w * 1.05, y - 10]]} w={5} s={s} /><Ink p={[[x - w * 0.35, y + 18], [x + w * 0.35, y + 18]]} w={2.2} s={s + 1} c={K.fine} /></g>;
  // open shapes: T = top edge (left → right), B = bottom edge (right → left)
  let T: Pt[], B: Pt[];
  if (k === "grin") {
    const h = 34 + jaw * 20;
    T = [[x - w * 1.15, y - 14], [x - w * 0.55, y - 2], [x + w * 0.55, y - 2], [x + w * 1.15, y - 14]];
    B = [[x + w * 0.95, y + h * 0.45], [x, y + h], [x - w * 0.95, y + h * 0.45]];
  } else if (k === "shout") {
    const h = 34 + jaw * 40;
    T = [[x - w * 1.1, y - 2], [x - w * 0.5, y - 10], [x + w * 0.5, y - 10], [x + w * 1.1, y - 2]];
    B = [[x + w * 0.95, y + h], [x, y + h + 8], [x - w * 0.95, y + h]];
  } else if (k === "clench") {
    T = [[x - w, y - 4], [x - w * 0.4, y - 9], [x + w * 0.4, y - 9], [x + w, y - 4]];
    B = [[x + w * 0.95, y + 16], [x, y + 21], [x - w * 0.95, y + 16]];
  } else {
    const ww = k === "o" ? w * 0.6 : w * 0.85, h = k === "o" ? 26 + jaw * 26 : 40 + jaw * 56;
    T = [[x - ww, y + 2], [x - ww * 0.55, y - 10], [x + ww * 0.55, y - 10], [x + ww, y + 2]];
    B = [[x + ww * 0.9, y + h * 0.6], [x, y + h], [x - ww * 0.9, y + h * 0.6]];
  }
  const O = [...T, ...B];
  const bot: Pt[] = [T[T.length - 1], ...B, T[0]].reverse(); // left → right along the bottom
  const xl = Math.min(...O.map((p) => p[0])), xr = Math.max(...O.map((p) => p[0]));
  const top = (q: number) => yOn(T, q), low = (q: number) => yOn(bot, q);
  const gum = k === "grin" ? 7 : 0, th = k === "clench" ? 11 : k === "grin" ? 14 : 11;
  const nT = Math.max(5, Math.round((xr - xl) / 15)), lowRow = k !== "o";
  const tw = (xr - xl) / nT;
  return (
    <g>
      {/* lower lip */}
      <Fill p={[...bot.map(([px, py]) => [px, py + 3] as Pt), ...bot.slice().reverse().map(([px, py]) => [px, py + 12 - Math.abs(px - x) / w * 6] as Pt)]} c={lip} s={s + 40} />
      <clipPath id={`m${id}`}><path d={`M${O.map((p) => p.join(",")).join("L")}Z`} /></clipPath>
      <g clipPath={`url(#m${id})`}>
        <Fill p={O} c="#3a0d0a" s={s} jit={0} />
        {k !== "clench" && <ellipse cx={x} cy={low(x) - 6} rx={w * 0.55} ry={10 + jaw * 8} fill="#c8505a" />}
        {gum > 0 && <Fill p={[...T.map(([px, py]) => [px, py - 4] as Pt), ...T.slice().reverse().map(([px, py]) => [px, py + gum] as Pt)]} c="#e8838a" s={s + 2} jit={0} />}
        <Fill p={[...T.map(([px, py]) => [px, py + gum - 2] as Pt), ...T.slice().reverse().map(([px, py]) => [px, py + gum + th] as Pt)]} c={K.cream} s={s + 3} jit={0} />
        {lowRow && <Fill p={[...bot.map(([px, py]) => [px, py + 4] as Pt), ...bot.slice().reverse().map(([px, py]) => [px, py - th + 2] as Pt)]} c={K.cream} s={s + 4} jit={0} />}
        {Array.from({ length: nT - 1 }, (_, i) => {
          const qx = xl + tw * (i + 1), ty = top(qx) + gum;
          return <Ink key={`u${i}`} p={[[qx, ty], [qx + 0.5, ty + th - 1]]} w={1.7} s={s + 10 + i} c={K.fine} taper={0.4} wob={0.1} />;
        })}
        {lowRow && Array.from({ length: nT - 1 }, (_, i) => {
          const qx = xl + tw * (i + 0.5) + tw * 0.5, by = low(qx);
          return <Ink key={`l${i}`} p={[[qx, by - th + 3], [qx, by]]} w={1.7} s={s + 30 + i} c={K.fine} taper={0.4} wob={0.1} />;
        })}
      </g>
      <Ink p={O} w={4.6} s={s + 5} closed />
    </g>
  );
};

/* =============================== hands =============================== */
// wrist at (0,0), fingers toward +y, thumb on the +x side (flip mirrors it). ~84 wide, ~165 long.
export type HandK = "relax" | "fist" | "open" | "pinch" | "point" | "hold";
/* a round-ended tube along a polyline (fingers, thumbs) */
export const tube = (P: Pt[], w: number): Pt[] => {
  const n = P.length, L: Pt[] = [], R: Pt[] = [];
  const tan = (i: number): Pt => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  for (let i = 0; i < n; i++) { const [tx, ty] = tan(i); L.push([P[i][0] - ty * w / 2, P[i][1] + tx * w / 2]); R.push([P[i][0] + ty * w / 2, P[i][1] - tx * w / 2]); }
  const capAt = (i: number, sgn: number): Pt[] => { const [tx, ty] = tan(i), out: Pt[] = []; for (let k = 1; k < 6; k++) { const g = (Math.PI * k) / 6; out.push([P[i][0] + sgn * (tx * Math.sin(g)) * w / 2 + (sgn > 0 ? -ty : ty) * Math.cos(g) * w / 2, P[i][1] + sgn * (ty * Math.sin(g)) * w / 2 + (sgn > 0 ? tx : -tx) * Math.cos(g) * w / 2]); } return out; };
  return [...L, ...capAt(n - 1, 1), ...R.reverse(), ...capAt(0, -1)];
};
const Finger: React.FC<{ P: Pt[]; w: number; c: string; s: number; nail?: boolean; ring?: boolean }> = ({ P, w, c, s, nail = true, ring }) => {
  const a = P[P.length - 2], b = P[P.length - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const j = P.length > 2 ? P[1] : [(P[0][0] + b[0]) / 2, (P[0][1] + b[1]) / 2] as Pt;
  const q = [P[1][0] - P[0][0], P[1][1] - P[0][1]], ql = Math.hypot(q[0], q[1]) || 1, rx = -q[1] / ql, ry = q[0] / ql;
  const at = (u: number, v: number): Pt => [P[0][0] + q[0] * u + rx * v, P[0][1] + q[1] * u + ry * v];
  const tc: Pt = [b[0] + ux * w * 0.5, b[1] + uy * w * 0.5];
  return (
    <g>
      <Part p={tube(P, w)} c={c} s={s} w={3} />
      {/* padded joint: a crease tick and a knuckle bump */}
      <Ink p={[[j[0] - nx * w * 0.3, j[1] - ny * w * 0.3], [j[0] + ux * 3, j[1] + uy * 3], [j[0] + nx * w * 0.3, j[1] + ny * w * 0.3]]} w={1.7} s={s + 3} c={K.fine} taper={0.35} />
      {ring && <Part p={[at(0.45, -w * 0.56), at(0.45, w * 0.56), at(0.62, w * 0.56), at(0.62, -w * 0.56)]} c={K.gold} s={s + 6} w={2.2} />}
      {ring && <path d={`M${at(0.53, w * 0.25).join(" ")} l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 z`} fill="#fff" opacity={0.9} />}
      {nail && <Fill p={[[tc[0] - ux * w * 0.62 + nx * w * 0.25, tc[1] - uy * w * 0.62 + ny * w * 0.25], [tc[0] - ux * w * 0.12 + nx * w * 0.27, tc[1] - uy * w * 0.12 + ny * w * 0.27], [tc[0] - ux * w * 0.04, tc[1] - uy * w * 0.04], [tc[0] - ux * w * 0.12 - nx * w * 0.27, tc[1] - uy * w * 0.12 - ny * w * 0.27], [tc[0] - ux * w * 0.62 - nx * w * 0.25, tc[1] - uy * w * 0.62 - ny * w * 0.25]]} c={NAIL} s={s + 8} jit={0.2} />}
    </g>
  );
};
/* a finger curled into the palm, seen from the front: the middle bone with a crease */
const Curl: React.FC<{ x: number; y: number; w: number; c: string; s: number; h?: number }> = ({ x, y, w, c, s, h = 40 }) => (
  <g>
    <Part p={[[x - w / 2, y], [x - w / 2 - 1, y + h * 0.7], [x - w * 0.3, y + h], [x + w * 0.3, y + h], [x + w / 2 + 1, y + h * 0.7], [x + w / 2, y]]} c={c} s={s} w={3} />
    <Ink p={[[x - w * 0.32, y + h * 0.45], [x, y + h * 0.52], [x + w * 0.32, y + h * 0.45]]} w={1.7} s={s + 2} c={K.fine} taper={0.35} />
  </g>
);
const fp = (b: Pt, a1: number, l1: number, a2: number, l2: number): Pt[] => {
  const d = (deg: number): Pt => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const j: Pt = [b[0] + d(a1)[0] * l1, b[1] + d(a1)[1] * l1];
  return [b, j, [j[0] + d(a2)[0] * l2, j[1] + d(a2)[1] * l2]];
};
export const Hand: React.FC<{ k: HandK; c?: string; s: number; ring?: boolean; flip?: boolean; prop?: React.ReactNode; sc?: number }> = ({ k, c = K.skin, s, ring, flip, prop, sc = 1 }) => {
  const shut = k === "fist" || k === "hold" || k === "point";
  const palm: Pt[] = shut
    ? [[-26, 0], [-38, 24], [-46, 56], [-46, 82], [44, 84], [48, 58], [42, 24], [28, 0]]
    : [[-26, 0], [-38, 26], [-44, 62], [-38, 84], [-14, 92], [14, 92], [36, 86], [46, 62], [42, 24], [28, 0]];
  const palmLine = <><Ink p={[[-26, 44], [-2, 56], [24, 48]]} w={1.7} s={s + 51} c={K.fine} taper={0.4} /><Ink p={[[-20, 68], [12, 72]]} w={1.5} s={s + 52} c={K.fine} taper={0.4} /></>;
  let body: React.ReactNode;
  if (k === "open" || k === "relax") {
    const o = k === "open";
    const F: Pt[][] = o
      ? [fp([-31, 80], -10, 34, -12, 28), fp([-11, 86], -3, 38, -3, 32), fp([9, 86], 3, 37, 4, 30), fp([29, 80], 11, 30, 13, 24)]
      : [fp([-30, 80], -4, 32, 8, 22), fp([-11, 86], -1, 36, 9, 25), fp([9, 86], 2, 35, 10, 24), fp([28, 80], 6, 28, 12, 20)];
    const W = [17, 18, 18, 15];
    body = (
      <>
        {F.map((P, i) => <Finger key={i} P={P} w={W[i]} c={c} s={s + i * 10} ring={ring && i === 2} />)}
        <Finger P={o ? fp([34, 30], 50, 36, 30, 30) : fp([34, 30], 30, 34, 10, 26)} w={21} c={c} s={s + 41} />
        <Part p={palm} c={c} s={s + 45} w={3.4} />
        {palmLine}
      </>
    );
  } else if (k === "pinch") {
    body = (
      <>
        {prop && <g transform="translate(-3 162)">{prop}</g>}
        {[-10, 9, 28].map((x, i) => <Curl key={i} x={x} y={74} w={18} c={c} s={s + 60 + i * 5} />)}
        <Part p={palm} c={c} s={s + 45} w={3.4} />
        {palmLine}
        <Finger P={fp([-31, 80], -2, 34, 32, 30)} w={17} c={c} s={s} />
        <Finger P={fp([36, 34], 0, 62, -36, 44)} w={21} c={c} s={s + 41} />
      </>
    );
  } else {
    // fist / hold / point: the curled fingers in a row over the palm, the thumb laid across them
    const xs = k === "point" ? [-10, 10, 30] : [-31, -10, 10, 30];
    body = (
      <>
        <Part p={palm} c={c} s={s + 45} w={3.4} />
        {k === "hold" && prop && <g transform="translate(0 84)">{prop}</g>}
        {xs.map((x, i) => <Curl key={i} x={x} y={62} w={21} c={c} s={s + 60 + i * 5} h={50} />)}
        {k === "point" && <Finger P={fp([-31, 66], -1, 44, -2, 40)} w={18} c={c} s={s} />}
        {ring && <Part p={[[x2(xs), 98], [x2(xs) + 12, 98], [x2(xs) + 12, 108], [x2(xs), 108]]} c={K.gold} s={s + 70} w={2.2} />}
        <Finger P={[[40, 28], [34, 60], [8, 74]]} w={22} c={c} s={s + 41} />
      </>
    );
  }
  return <g transform={`scale(${(flip ? -1 : 1) * sc} ${sc})`}>{body}</g>;
};
const x2 = (xs: number[]) => xs[xs.length - 2] - 6;

/* a posable arm: shoulder + two angles in degrees (0 = straight down, 90 = to the viewer's right, 180 = up) */
export type ArmPose = [number, number, HandK?];
const dir = (deg: number): Pt => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
export const Arm: React.FC<{ sh: Pt; pose: ArmPose; c: string; cuff?: string; skin?: string; s: number; l1?: number; l2?: number; w?: number; prop?: React.ReactNode; flip?: boolean; ring?: boolean; hs?: number; furCuff?: boolean }> = ({ sh, pose, c, cuff, skin = K.skin, s, l1 = 230, l2 = 210, w = 96, prop, flip, ring, hs = 1, furCuff }) => {
  const [a1, a2, hand = "relax"] = pose;
  const d1 = dir(a1), d2 = dir(a1 + a2);
  const el: Pt = [sh[0] + d1[0] * l1, sh[1] + d1[1] * l1], wr: Pt = [el[0] + d2[0] * l2, el[1] + d2[1] * l2];
  const ang = (Math.atan2(d2[1], d2[0]) * 180) / Math.PI - 90;
  const cb: Pt = [wr[0] - d2[0] * 34, wr[1] - d2[1] * 34];
  return (
    <g>
      <Part p={cap(sh, el, w)} c={c} s={s} w={4.5} />
      <Part p={cap(el, wr, w * 0.88)} c={c} s={s + 3} w={4.5} />
      <Ink p={[[el[0] - d1[0] * 30 - d2[0] * 4, el[1] - d1[1] * 30], [el[0] + (d2[0] - d1[0]) * 14, el[1] + (d2[1] - d1[1]) * 14]]} w={2.4} s={s + 5} c={K.fine} />
      {cuff && <Part p={cap(cb, wr, w * 0.98)} c={cuff} s={s + 7} w={4} />}
      {cuff && furCuff && <Ticks x={Math.min(cb[0], wr[0]) - w * 0.4} y={Math.min(cb[1], wr[1]) - 10} w={Math.abs(cb[0] - wr[0]) + w * 0.8} h={Math.abs(cb[1] - wr[1]) + 20} n={10} s={s + 9} len={12} ang={1.2} c="#8f84ad" wd={2} />}
      <g transform={`translate(${wr[0] + d2[0] * 4} ${wr[1] + d2[1] * 4}) rotate(${ang})`}>
        <Hand k={hand} c={skin} s={s + 100} ring={ring} flip={flip} prop={prop} sc={hs} />
      </g>
    </g>
  );
};

/* =============================== THE RICH MAN (huge) =============================== */
const jawMap = (jaw: number, y0 = 590, k = 56) => (p: Pt[]): Pt[] => p.map(([x, y]) => [x, y > y0 ? y + jaw * k * Math.min(1, (y - y0) / 130) : y] as Pt);
const R_FACE: Pt[] = [[322, 300], [300, 370], [288, 450], [292, 530], [306, 600], [332, 664], [372, 712], [430, 744], [500, 756], [570, 744], [628, 712], [668, 664], [694, 600], [708, 530], [712, 450], [700, 370], [678, 300], [600, 282], [500, 276], [400, 282]];
const R_JOWL: Pt[] = [[312, 584], [280, 650], [290, 722], [334, 772], [394, 790], [440, 752], [372, 712], [332, 664]];
const R_CHIN2: Pt[] = [[396, 740], [426, 806], [500, 828], [574, 806], [604, 740], [560, 742], [500, 746], [440, 742]];
const R_CHIN3: Pt[] = [[418, 786], [448, 852], [500, 866], [552, 852], [582, 786], [540, 792], [500, 796], [460, 792]];
const R_EAR: Pt[] = [[300, 428], [262, 414], [244, 468], [252, 528], [284, 552], [302, 540]];
const R_NOSE: Pt[] = [[486, 440], [480, 500], [456, 538], [446, 570], [470, 596], [500, 602], [530, 596], [554, 570], [544, 538], [520, 500], [514, 440]];
const R_HAT: Pt[] = [[318, 330], [314, 230], [326, 140], [344, 60], [420, 40], [500, 34], [580, 40], [656, 60], [674, 140], [686, 230], [682, 330], [600, 312], [500, 306], [400, 312]];
export const RichHead: React.FC<{ ex: Ex }> = ({ ex }) => {
  const jaw = ex.jaw ?? 0, J = jawMap(jaw), fl = 1 + (ex.flare ?? 0) * 0.14;
  const lift = ex.mouth === "grin" ? -8 : ex.mouth === "shout" ? -4 : 0;
  const stTop: Pt[] = [[500, 600], [462, 594], [420, 598], [384, 594], [356, 578], [340, 554], [342, 530], [358, 518]];
  const stBot = barbs([[352, 530], [352, 566], [376, 604], [420, 622], [462, 626], [500, 618]], 16, 8, 1291);
  const stacheL: Pt[] = [...stTop, ...stBot];
  const stache: Pt[] = [...stacheL, ...mir(stacheL).reverse()];
  return (
    <g>
      <Part p={R_EAR} c={K.skinD} s={1201} />
      <Part p={mir(R_EAR)} c={K.skin} s={1203} />
      <Ink p={[[288, 446], [268, 470], [280, 506]]} w={2.6} s={1205} c={K.fine} />
      <Ink p={[[712, 446], [732, 470], [720, 506]]} w={2.6} s={1206} c={K.fine} />
      {/* stacked chins and hanging jowls, all riding the jaw */}
      <Part p={J(R_CHIN3)} c={K.skinD} s={1211} w={4.2} />
      <Dots x={440} y={810 + jaw * 50} w={120} h={40} n={18} s={1213} r={1.4} />
      <Part p={J(R_CHIN2)} c={K.skin} s={1215} w={4.4} />
      <Fill p={J([[440, 770], [500, 776], [560, 770], [574, 806], [500, 828], [426, 806]])} c={K.skinD} s={1217} op={0.55} />
      <Part p={J(R_JOWL)} c={K.skinD} s={1221} w={4.6} />
      <Part p={J(mir(R_JOWL))} c={K.skin} s={1223} w={4.6} />
      <Fill p={J(R_FACE)} c={K.skin} s={1231} />
      <Fill p={J([[322, 300], [300, 370], [288, 450], [292, 530], [306, 600], [332, 664], [360, 600], [352, 500], [372, 380], [404, 300]])} c={K.skinD} s={1233} />
      <Fill p={[[612, 508], [664, 496], [680, 540], [630, 556]]} c={K.skinL} s={1235} />
      <Fill p={[[452, 318], [540, 310], [560, 344], [470, 350]]} c={K.skinL} s={1237} op={0.8} />
      <Dots x={380} y={520} w={240} h={70} n={30} s={1239} r={1.5} />
      <Ink p={J(R_FACE)} w={5} s={1232} closed />
      {/* deep nose-to-jowl folds, cheek creases, forehead folds */}
      <Ink p={J([[452, 590], [424, 630], [408, 680], [404, 716]])} w={4} s={1241} />
      <Ink p={J([[548, 590], [576, 630], [592, 680], [596, 716]])} w={4} s={1243} />
      <Ink p={J([[372, 640], [352, 700]])} w={2.4} s={1245} c={K.fine} />
      <Ink p={J([[628, 640], [648, 700]])} w={2.4} s={1246} c={K.fine} />
      {[0, 1].map((i) => <Ink key={i} p={[[420, 366 + i * 16], [500, 358 + i * 16], [580, 366 + i * 16]]} w={2.2} s={1247 + i} c={K.fine} />)}
      {/* nose (nostrils flare in anger) */}
      <g transform={`translate(500 560) scale(${fl} 1) translate(-500 -560)`}>
        <Part p={R_NOSE} c={K.skin} s={1251} w={4.2} />
        <Fill p={[[522, 480], [544, 530], [554, 566], [534, 572], [518, 520]]} c={K.skinD} s={1253} />
        <Fill p={[[486, 540], [510, 534], [516, 560], [492, 566]]} c={K.skinL} s={1255} />
        <Ink p={[[458, 572], [472, 582], [486, 574]]} w={3 + (ex.flare ?? 0) * 2} s={1257} />
        <Ink p={[[514, 574], [528, 582], [542, 572]]} w={3 + (ex.flare ?? 0) * 2} s={1258} />
        <Dots x={470} y={520} w={60} h={50} n={10} s={1259} r={1.3} />
      </g>
      <Eye cx={446} cy={462} ex={ex} s={1261} rx0={22} bags={3} />
      <Eye cx={554} cy={462} ex={ex} s={1281} rx0={22} bags={3} />
      <Brow cx={440} y={414} side={-1} ex={ex} s={1301} L={38} w={17} c="#2a1a1c" />
      <Brow cx={560} y={414} side={1} ex={ex} s={1303} L={38} w={17} c="#2a1a1c" />
      <Mouth x={500} y={664} w={50} ex={ex} s={1311} />
      {/* the upturned, waxed moustache */}
      <g transform={`translate(0 ${lift})`}>
        <Fill p={stache} c="#22130e" s={1321} jit={1.2} />
        <Ink p={stache} w={2.6} s={1323} closed c={K.ink} />
        <Ticks x={380} y={596} w={240} h={26} n={18} s={1325} len={12} ang={0.3} c="#4a2a1a" wd={2} />
      </g>
      {/* greying sideburns and the tall black karakul hat */}
      <Fill p={barbs([[318, 320], [306, 400], [312, 470]], 8, 10, 1331).concat([[336, 440], [340, 330]] as Pt[])} c="#3c2c2c" s={1333} />
      <Fill p={mir(barbs([[318, 320], [306, 400], [312, 470]], 8, 10, 1335).concat([[336, 440], [340, 330]] as Pt[]))} c="#3c2c2c" s={1337} />
      <Part p={R_HAT} c="#2b1d24" s={1341} w={5.5} />
      <Fill p={[[600, 312], [682, 330], [686, 230], [674, 140], [656, 60], [612, 50], [630, 140], [636, 260]]} c="#3f2d36" s={1343} />
      {Array.from({ length: 45 }, (_, i) => {
        const cx = 346 + (i % 9) * 38 + (Math.floor(i / 9) % 2) * 18 + (rnd(1350 + i) - 0.5) * 10, cy = 70 + Math.floor(i / 9) * 50 + (rnd(1400 + i) - 0.5) * 12;
        return <Ink key={i} p={[[cx - 10, cy + 6], [cx - 8, cy - 6], [cx + 4, cy - 8], [cx + 8, cy + 2]]} w={2.4} s={1450 + i} c="#5c4450" taper={0.35} />;
      })}
      <Ink p={[[318, 326], [500, 302], [682, 326]]} w={3} s={1347} c="#5c4450" />
    </g>
  );
};
export type RichP = { ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; lean?: number; frontR?: boolean; walk?: number; sink?: number };
export const R_FOOT = 1890;
export const RichMan: React.FC<RichP> = ({ ex, armL = [-14, 10, "relax"], armR = [14, -10, "relax"], propL, propR, tilt = 0, breath = 0, lean = 0, frontR, walk = 0, sink = 0 }) => {
  const bob = walk ? -Math.abs(Math.sin(walk * Math.PI * 2)) * 14 : 0;
  const b = 1 + breath * 0.012;
  const cloakL: Pt[] = [[470, 790], [340, 800], [240, 850], [176, 960], [128, 1150], [100, 1380], [116, 1580], [160, 1690], [420, 1704], [396, 1300], [418, 1000]];
  const panel: Pt[] = [[450, 790], [404, 950], [356, 1150], [346, 1350], [380, 1640], [620, 1640], [654, 1350], [644, 1150], [596, 950], [550, 790]];
  const slipper = (x: number, d: 1 | -1): Pt[] => {
    const P: Pt[] = [[x - 62, 1806], [x - 66, 1886], [x + 60, 1890], [x + 150, 1888], [x + 180, 1846], [x + 150, 1862], [x + 120, 1842], [x + 62, 1806]];
    return d === 1 ? P : P.map(([px, py]) => [2 * x - px, py] as Pt);
  };
  const armRN = <Arm sh={[752, 884]} pose={armR} c={K.cobalt} cuff={K.lilac} furCuff s={1701} l1={220} l2={200} w={118} prop={propR} flip ring />;
  return (
    <g transform={`rotate(${lean} 500 1890)`}>
      {[[410, -1], [590, 1]].map(([x, d], i) => (
        <g key={i} transform={walk ? `rotate(${Math.sin(walk * Math.PI * 2 + i * Math.PI) * 9} ${x} 1600)` : undefined}>
          <Part p={[[x - 56, 1620], [x - 52, 1820], [x + 52, 1820], [x + 56, 1620]]} c={K.cobaltD} s={1601 + i * 9} w={4.5} />
          <Part p={slipper(x, d as 1 | -1)} c={K.red} s={1605 + i * 9} w={4.5} />
          <DashRow a={[x - 50, 1846]} b={[x + d * 120, 1860]} n={5} s={1607 + i * 9} c={K.gold} />
        </g>
      ))}
      <g transform={`translate(0 ${bob}) translate(500 1700) scale(${b} ${1 + breath * 0.006 - sink * 0.04}) translate(-500 -1700)`}>
        {/* inner cream robe over the huge belly, with a tiny floral print */}
        <Part p={panel} c={K.cream} s={1611} w={5} />
        {Array.from({ length: 26 }, (_, i) => { const x = 380 + (i % 6) * 48 + (Math.floor(i / 6) % 2) * 24, y = 900 + Math.floor(i / 6) * 150; return <g key={i}><circle cx={x} cy={y} r={7} fill={K.red} opacity={0.75} /><Dots x={x - 12} y={y - 12} w={24} h={24} n={4} s={1620 + i} r={2} c={K.gold} /></g>; })}
        <Fill p={[[404, 950], [356, 1150], [346, 1350], [380, 1640], [430, 1640], [410, 1350], [420, 1100]]} c={K.creamD} s={1613} />
        {/* the gold sash around the belly */}
        <Part p={[[344, 1240], [500, 1262], [656, 1240], [664, 1320], [500, 1342], [336, 1320]]} c={K.gold} s={1615} w={4.5} />
        <DashRow a={[352, 1296]} b={[648, 1296]} n={12} s={1617} c={K.goldD} />
        <path d="M600 1270 l4 -14 l4 14 l14 4 l-14 4 l-4 14 l-4 -14 l-14 -4 z" fill="#fff" opacity={0.85} />
        {/* the cobalt brocade cloak with fur trim */}
        <Part p={cloakL} c={K.cobaltD} s={1631} w={5} />
        <Part p={mir(cloakL)} c={K.cobalt} s={1633} w={5} />
        {[[260, 980], [210, 1260], [330, 1180], [180, 1500], [300, 1450], [740, 980], [790, 1260], [670, 1180], [820, 1500], [700, 1450]].map(([x, y], i) => <Medallion key={i} x={x} y={y} r={24} s={1640 + i * 7} c={K.gold} />)}
        {[0, 1].map((i) => {
          const edge: Pt[] = i ? [[530, 790], [582, 1000], [604, 1300], [580, 1704]] : [[470, 790], [418, 1000], [396, 1300], [420, 1704]];
          return <g key={i}><path d={`M${edge.map((p) => p.join(",")).join("L")}`} fill="none" /><Ink p={edge} w={38} s={1660 + i} c={K.lilac} taper={0.02} wob={2.5} /><Ticks x={Math.min(...edge.map((p) => p[0])) - 18} y={800} w={Math.abs(edge[0][0] - edge[3][0]) + 36} h={890} n={34} s={1662 + i * 3} len={14} ang={1.35} c="#8f84ad" wd={2.2} /></g>;
        })}
        <Ink p={[[160, 1690], [300, 1704], [420, 1704]]} w={30} s={1667} c={K.lilac} taper={0.05} />
        <Ink p={[[580, 1704], [700, 1704], [840, 1690]]} w={30} s={1668} c={K.lilac} taper={0.05} />
        <Part p={[[300, 846], [360, 790], [430, 770], [500, 790], [570, 770], [640, 790], [700, 846], [640, 880], [560, 846], [500, 866], [440, 846], [360, 880]]} c={K.lilac} s={1671} w={4.5} />
        <Ticks x={300} y={776} w={400} h={96} n={40} s={1673} len={14} ang={1.3} c="#8f84ad" wd={2.2} />
        <Arm sh={[248, 884]} pose={armL} c={K.cobaltD} cuff={K.lilac} furCuff skin={K.skinD} s={1681} l1={220} l2={200} w={118} prop={propL} />
        {!frontR && armRN}
      </g>
      <g transform={`translate(0 ${bob + sink * 44}) rotate(${tilt} 500 780)`}><RichHead ex={ex} /></g>
      {frontR && <g transform={`translate(0 ${bob})`}>{armRN}</g>}
    </g>
  );
};

/* =============================== THE BEGGAR (thin) =============================== */
const B_FACE: Pt[] = [[404, 300], [384, 380], [378, 470], [388, 560], [406, 640], [436, 706], [468, 744], [500, 754], [532, 744], [564, 706], [594, 640], [612, 560], [622, 470], [616, 380], [596, 300], [550, 270], [500, 262], [450, 270]];
const B_EAR: Pt[] = [[384, 440], [352, 420], [338, 480], [348, 540], [374, 560], [386, 540]];
const B_NOSE: Pt[] = [[490, 400], [496, 470], [512, 530], [532, 572], [514, 592], [496, 586], [478, 592], [468, 574], [482, 530]];
const B_WRAP: Pt[] = [[376, 372], [372, 290], [398, 224], [456, 188], [520, 184], [586, 204], [624, 262], [630, 340], [622, 374], [560, 354], [500, 348], [440, 354]];
const PALE = "#ece5dc", PALE_D = "#b9afa4";
export const BeggarHead: React.FC<{ ex: Ex }> = ({ ex }) => {
  const jaw = ex.jaw ?? 0, J = jawMap(jaw, 600, 50), fl = 1 + (ex.flare ?? 0) * 0.14;
  const beardOut = J(barbs([[394, 556], [392, 650], [420, 760], [456, 860], [500, 936], [544, 860], [580, 760], [608, 650], [606, 556]], 30, 20, 2101));
  const beardTop: Pt[] = J([[606, 556], [600, 604], [566, 622], [532, 612], [500, 618], [468, 612], [434, 622], [400, 604], [394, 556]]);
  const stache: Pt[] = [[500, 600], [466, 594], [436, 604], [414, 630], [404, 676], [420, 668], [440, 632], [470, 620], [500, 624], [530, 620], [560, 632], [580, 668], [596, 676], [586, 630], [564, 604], [534, 594]];
  return (
    <g>
      <Part p={B_EAR} c={K.skinD} s={2001} />
      <Part p={mir(B_EAR)} c={K.skin} s={2003} />
      <Ink p={[[372, 460], [356, 486], [366, 516]]} w={2.4} s={2005} c={K.fine} />
      <Ink p={[[628, 460], [644, 486], [634, 516]]} w={2.4} s={2006} c={K.fine} />
      <Fill p={J(B_FACE)} c={K.skin} s={2011} />
      <Fill p={J([[404, 300], [384, 380], [378, 470], [388, 560], [406, 640], [422, 560], [412, 450], [432, 330]])} c={K.skinD} s={2013} />
      {/* sunken cheeks under raised cheekbones */}
      <Fill p={[[398, 520], [424, 548], [436, 612], [406, 600]]} c={K.skinD} s={2015} />
      <Fill p={[[602, 520], [576, 548], [564, 612], [594, 600]]} c={K.skinD} s={2017} />
      <Fill p={[[418, 492], [458, 504], [446, 528], [414, 516]]} c={K.skinL} s={2019} />
      <Fill p={[[582, 492], [542, 504], [554, 528], [586, 516]]} c={K.skinL} s={2021} />
      <Dots x={420} y={520} w={160} h={60} n={16} s={2023} r={1.3} />
      <Ink p={J(B_FACE)} w={4.6} s={2012} closed />
      {[0, 1, 2].map((i) => <Ink key={i} p={[[430, 372 + i * 14], [500, 366 + i * 15], [570, 372 + i * 14]]} w={2} s={2031 + i} c={K.fine} />)}
      <Ink p={J([[468, 576], [446, 628], [438, 684]])} w={3.4} s={2035} />
      <Ink p={J([[532, 576], [554, 628], [562, 684]])} w={3.4} s={2036} />
      {[[402, 466, -1], [598, 466, 1]].map(([x, y, d], i) => [0, 1, 2].map((k) => <Ink key={`${i}${k}`} p={[[x + d * 4, y + k * 9 - 6], [x + d * 22, y + k * 12 - 10]]} w={1.8} s={2041 + i * 5 + k} c={K.fine} taper={0.45} />))}
      <g transform={`translate(500 560) scale(${fl} 1) translate(-500 -560)`}>
        <Part p={B_NOSE} c={K.skin} s={2051} w={4} />
        <Fill p={[[496, 470], [512, 530], [532, 572], [516, 576], [500, 520]]} c={K.skinD} s={2053} />
        <Ink p={[[474, 580], [484, 586], [494, 580]]} w={2.8} s={2055} />
        <Ink p={[[506, 580], [516, 586], [528, 578]]} w={2.8} s={2056} />
      </g>
      <Eye cx={452} cy={470} ex={ex} s={2061} rx0={20} bags={2} lash={6} />
      <Eye cx={548} cy={470} ex={ex} s={2081} rx0={20} bags={2} lash={6} />
      <Brow cx={448} y={426} side={-1} ex={ex} s={2101} L={34} w={11} c={PALE} pale />
      <Brow cx={552} y={426} side={1} ex={ex} s={2103} L={34} w={11} c={PALE} pale />
      {/* the long pale beard (a solid pale shape with barbed edges) and drooping moustache */}
      <Fill p={[...beardOut, ...beardTop]} c={PALE} s={2111} jit={1.5} />
      <Ink p={[...beardOut, ...beardTop]} w={2.4} s={2113} closed c={K.fine} />
      <Ticks x={410} y={640 + jaw * 40} w={180} h={260} n={44} s={2115} len={20} ang={1.5} c={PALE_D} wd={2} />
      <Mouth x={500} y={652} w={36} ex={ex} s={2121} lip={K.skinD} />
      <Fill p={stache} c={PALE} s={2131} jit={1} />
      <Ink p={stache} w={2.2} s={2133} closed c={K.fine} />
      {/* the patched head-wrap with a hanging tail */}
      <Part p={[[612, 300], [664, 344], [684, 444], [664, 528], [644, 446], [622, 364]]} c={K.creamD} s={2141} w={4} />
      <Part p={B_WRAP} c={K.creamD} s={2143} w={5} />
      <Fill p={[[376, 372], [372, 290], [398, 224], [430, 206], [410, 290], [420, 360]]} c="#bba584" s={2145} />
      {[[[392, 330], [470, 240], [560, 200]], [[400, 360], [500, 290], [610, 280]], [[440, 350], [540, 320], [620, 330]]].map((p, i) => <Ink key={i} p={p as Pt[]} w={2.4} s={2147 + i} c={K.fine} />)}
      <Part p={[[440, 232], [492, 224], [498, 272], [446, 280]]} c={K.cobalt} s={2151} w={3} />
      <DashRow a={[444, 236]} b={[490, 228]} n={4} s={2153} c={K.cream} w={2} />
      <DashRow a={[448, 276]} b={[494, 268]} n={4} s={2154} c={K.cream} w={2} />
    </g>
  );
};
export type BegP = { ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; stand?: boolean; mat?: boolean; bowl?: React.ReactNode };
export const B_SEAT = 1700, B_FOOT = 1880;
export const Beggar: React.FC<BegP> = ({ ex, armL, armR, propL, propR, tilt = 0, breath = 0, stand, mat = true, bowl }) => {
  const robe = "#c9ad86", robeD = "#a98d68";
  const torso: Pt[] = stand
    ? [[440, 760], [346, 806], [306, 900], [296, 1100], [282, 1400], [268, 1790], [732, 1790], [718, 1400], [704, 1100], [694, 900], [654, 806], [560, 760]]
    : [[440, 760], [346, 806], [306, 900], [296, 1100], [286, 1300], [300, 1450], [700, 1450], [714, 1300], [704, 1100], [694, 900], [654, 806], [560, 760]];
  const aL: ArmPose = armL ?? (stand ? [-8, 6, "relax"] : [-16, 52, "relax"]);
  const aR: ArmPose = armR ?? (stand ? [8, -6, "relax"] : [16, -52, "relax"]);
  return (
    <g>
      {!stand && mat && (
        <g>
          <Part p={[[80, 1640], [920, 1640], [980, 1760], [20, 1760]]} c="#d8b878" s={2201} w={4.5} />
          {Array.from({ length: 5 }, (_, r) => <DashRow key={r} a={[70 - r * 10, 1660 + r * 22]} b={[930 + r * 10, 1660 + r * 22]} n={22} s={2203 + r} c="#8a6a3a" w={2.6} />)}
          <Ink p={[[20, 1760], [0, 1784]]} w={3} s={2209} c={K.fine} /><Ink p={[[980, 1760], [1000, 1786]]} w={3} s={2210} c={K.fine} />
        </g>
      )}
      {stand && [[440, -1], [560, 1]].map(([x, d], i) => (
        <g key={i}>
          <Part p={[[x - 26, 1760], [x - 24, 1852], [x + 24, 1852], [x + 26, 1760]]} c={i ? K.skin : K.skinD} s={2221 + i * 5} w={3.6} />
          <Part p={[[x - 30, 1844], [x - 34, 1882], [x + d * 70, 1884], [x + d * 66, 1856], [x + 24, 1844]]} c={i ? K.skin : K.skinD} s={2223 + i * 5} w={3.6} />
          {[0, 1, 2].map((k) => <Ink key={k} p={[[x + d * (30 + k * 14), 1866], [x + d * (32 + k * 14), 1882]]} w={1.6} s={2230 + i * 5 + k} c={K.fine} />)}
        </g>
      ))}
      <g transform={`translate(500 1450) scale(${1 + breath * 0.012} ${1 + breath * 0.008}) translate(-500 -1450)`}>
        <Part p={torso} c={robe} s={2241} w={5} />
        <Fill p={[[346, 806], [306, 900], [296, 1100], [286, 1300], [300, stand ? 1790 : 1450], [380, stand ? 1790 : 1450], [360, 1100], [380, 860]]} c={robeD} s={2243} />
        {/* patches with running stitches */}
        <Part p={[[322, 1010], [404, 1000], [410, 1080], [326, 1090]]} c={K.cobalt} s={2251} w={3.5} />
        <DashRow a={[330, 1012]} b={[402, 1004]} n={5} s={2253} c={K.cream} w={2} /><DashRow a={[330, 1084]} b={[404, 1076]} n={5} s={2254} c={K.cream} w={2} />
        <Part p={[[600, 1180], [676, 1170], [684, 1252], [606, 1262]]} c={K.red} s={2255} w={3.5} />
        <DashRow a={[606, 1182]} b={[674, 1174]} n={5} s={2257} c={K.cream} w={2} /><DashRow a={[608, 1256]} b={[680, 1248]} n={5} s={2258} c={K.cream} w={2} />
        {[[[420, 830], [400, 1100], [380, 1400]], [[580, 830], [610, 1100], [630, 1400]], [[500, 900], [500, 1300]]].map((p, i) => <Ink key={i} p={p as Pt[]} w={2.6} s={2261 + i} c={K.fine} />)}
        {/* the rope belt */}
        <Ink p={[[298, 1330], [500, 1350], [702, 1330]]} w={16} s={2271} c="#7a5a32" taper={0.04} />
        <Ticks x={300} y={1322} w={400} h={20} n={18} s={2273} len={10} ang={-0.9} c="#3e2a14" wd={2} />
        <Ink p={[[560, 1346], [570, 1420], [556, 1470]]} w={10} s={2275} c="#7a5a32" taper={0.2} />
        {/* collar opening: a sliver of bony chest */}
        <Fill p={[[452, 770], [500, 860], [548, 770]]} c={K.skinD} s={2277} />
        <Ink p={[[452, 770], [500, 860], [548, 770]]} w={3} s={2279} />
        {!stand && (
          <g>
            {/* crossed legs under the robe and two bare feet */}
            <Part p={[[262, 1410], [176, 1490], [164, 1600], [236, 1690], [500, 1712], [764, 1690], [836, 1600], [824, 1490], [738, 1410]]} c={robe} s={2281} w={5} />
            <Fill p={[[262, 1410], [176, 1490], [164, 1600], [236, 1690], [380, 1704], [300, 1600], [300, 1480]]} c={robeD} s={2283} />
            {[[[240, 1480], [330, 1560], [460, 1600]], [[760, 1480], [670, 1560], [540, 1600]]].map((p, i) => <Ink key={i} p={p as Pt[]} w={2.6} s={2285 + i} c={K.fine} />)}
            <Part p={[[206, 1618], [290, 1596], [378, 1622], [384, 1668], [300, 1690], [222, 1674]]} c={K.skinD} s={2291} w={3.8} />
            {[0, 1, 2, 3].map((k) => <Ink key={k} p={[[214 + k * 4, 1630 + k * 11], [230 + k * 4, 1632 + k * 11]]} w={1.8} s={2293 + k} c={K.fine} />)}
            <Part p={[[640, 1630], [730, 1612], [806, 1628], [812, 1668], [740, 1690], [650, 1676]]} c={K.skin} s={2301} w={3.8} />
            {[0, 1, 2, 3, 4].map((k) => <Ink key={k} p={[[766 + k * 9, 1622], [770 + k * 9, 1640]]} w={1.8} s={2303 + k} c={K.fine} />)}
          </g>
        )}
        {bowl}
        <Arm sh={[332, 872]} pose={aL} c={robeD} skin={K.skinD} s={2401} l1={210} l2={196} w={70} prop={propL} />
        <Arm sh={[668, 872]} pose={aR} c={robe} s={2421} l1={210} l2={196} w={70} prop={propR} flip />
      </g>
      <g transform={`rotate(${tilt} 500 780)`}><BeggarHead ex={ex} /></g>
    </g>
  );
};

/* =============================== THE DEALER (short) =============================== */
const D_FACE: Pt[] = [[330, 380], [308, 460], [312, 550], [336, 630], [380, 690], [440, 726], [500, 736], [560, 726], [620, 690], [664, 630], [688, 550], [692, 460], [670, 380], [640, 262], [580, 192], [500, 172], [420, 192], [360, 262]];
const D_EAR: Pt[] = [[318, 462], [276, 442], [262, 502], [272, 562], [300, 582], [318, 562]];
const D_NOSE: Pt[] = [[488, 456], [480, 520], [456, 560], [466, 596], [500, 606], [534, 596], [544, 560], [520, 520], [512, 456]];
export const DealerHead: React.FC<{ ex: Ex; glint?: number }> = ({ ex, glint = 0 }) => {
  const jaw = ex.jaw ?? 0, J = jawMap(jaw, 610, 48), fl = 1 + (ex.flare ?? 0) * 0.14;
  const tuft = (seed: number): Pt[] => barbs([[336, 360], [300, 380], [286, 430], [298, 470], [318, 484]], 12, 12, seed).concat([[334, 440], [340, 390]] as Pt[]);
  const goatee = J(barbs([[470, 694], [486, 750], [500, 790], [514, 750], [530, 694]], 10, 10, 3071).concat([[500, 706]] as Pt[]));
  const stacheL = barbs([[500, 612], [470, 608], [440, 618], [424, 640]], 8, 7, 3081).concat([[446, 630], [476, 622], [500, 624]] as Pt[]);
  return (
    <g>
      <Part p={D_EAR} c={K.skinD} s={3001} />
      <Part p={mir(D_EAR)} c={K.skin} s={3003} />
      <Ink p={[[304, 484], [286, 512], [298, 544]]} w={2.4} s={3005} c={K.fine} />
      <Ink p={[[696, 484], [714, 512], [702, 544]]} w={2.4} s={3006} c={K.fine} />
      <Fill p={J(D_FACE)} c={K.skin} s={3011} />
      <Fill p={J([[330, 380], [308, 460], [312, 550], [336, 630], [380, 690], [372, 600], [360, 480], [380, 340], [420, 230], [360, 262]])} c={K.skinD} s={3013} />
      {/* the shiny bald dome */}
      <Fill p={[[520, 206], [600, 222], [630, 280], [580, 270], [530, 240]]} c={K.skinL} s={3015} />
      <path d="M592 236 l5 -18 l5 18 l18 5 l-18 5 l-5 18 l-5 -18 l-18 -5 z" fill="#fff" opacity={0.85} />
      <Dots x={400} y={560} w={200} h={60} n={18} s={3017} r={1.4} />
      <Ink p={J(D_FACE)} w={5} s={3012} closed />
      {[0, 1, 2].map((i) => <Ink key={i} p={[[410, 312 + i * 18], [500, 302 + i * 18], [590, 312 + i * 18]]} w={2.2} s={3021 + i} c={K.fine} />)}
      <Ink p={J([[456, 590], [432, 640], [430, 690]])} w={3.2} s={3025} />
      <Ink p={J([[544, 590], [568, 640], [570, 690]])} w={3.2} s={3026} />
      {/* white side tufts */}
      <Fill p={tuft(3031)} c={PALE} s={3033} />
      <Ink p={tuft(3031)} w={2.2} s={3034} closed c={K.fine} />
      <Fill p={mir(tuft(3035))} c={PALE} s={3037} />
      <Ink p={mir(tuft(3035))} w={2.2} s={3038} closed c={K.fine} />
      <Eye cx={430} cy={484} ex={ex} s={3041} rx0={27} bags={1} />
      <Eye cx={570} cy={484} ex={ex} s={3061} rx0={27} bags={1} />
      <Brow cx={426} y={402} side={-1} ex={ex} s={3101} L={42} w={14} c={PALE} pale />
      <Brow cx={574} y={402} side={1} ex={ex} s={3103} L={42} w={14} c={PALE} pale />
      <g transform={`translate(500 570) scale(${fl} 1) translate(-500 -570)`}>
        <Part p={D_NOSE} c={K.skin} s={3111} w={4.2} />
        <Fill p={[[466, 566], [500, 576], [534, 566], [534, 596], [500, 606], [466, 596]]} c="#e0605a" s={3113} op={0.75} />
        <Fill p={[[490, 520], [512, 518], [516, 550], [494, 552]]} c={K.skinL} s={3115} />
        <Ink p={[[468, 590], [480, 598], [490, 592]]} w={2.8} s={3117} />
        <Ink p={[[510, 592], [520, 598], [532, 590]]} w={2.8} s={3118} />
      </g>
      <Mouth x={500} y={660} w={40} ex={ex} s={3121} />
      <Fill p={goatee} c={PALE} s={3131} /><Ink p={goatee} w={2.2} s={3133} closed c={K.fine} />
      <Fill p={stacheL} c={PALE} s={3135} /><Ink p={stacheL} w={2} s={3136} closed c={K.fine} />
      <Fill p={mir(stacheL)} c={PALE} s={3137} /><Ink p={mir(stacheL)} w={2} s={3138} closed c={K.fine} />
      {/* the giant round gold spectacles */}
      {[430, 570].map((x, i) => {
        const ring: Pt[] = Array.from({ length: 16 }, (_, k) => [x + Math.cos((k / 16) * Math.PI * 2) * 66, 484 + Math.sin((k / 16) * Math.PI * 2) * 64] as Pt);
        return (
          <g key={i}>
            <circle cx={x} cy={484} r={64} fill={K.cream} opacity={0.16} />
            <Ink p={ring} w={11} s={3141 + i * 3} closed c={K.ink} />
            <Ink p={ring} w={6} s={3142 + i * 3} closed c={K.gold} />
            <Ink p={[[x + 18, 440], [x + 38, 456]]} w={4} s={3150 + i} c="#fff" op={0.7} />
            <Ink p={[[x + 30, 432], [x + 44, 444]]} w={2.6} s={3152 + i} c="#fff" op={0.6} />
          </g>
        );
      })}
      <Ink p={[[488, 478], [500, 466], [512, 478]]} w={6} s={3161} c={K.goldD} />
      <Ink p={[[364, 476], [318, 468]]} w={5} s={3162} c={K.goldD} />
      <Ink p={[[636, 476], [682, 468]]} w={5} s={3163} c={K.goldD} />
      {glint > 0 && <path d={`M600 430 l${6 * glint} -${24 * glint} l${6 * glint} ${24 * glint} l${24 * glint} ${6 * glint} l-${24 * glint} ${6 * glint} l-${6 * glint} ${24 * glint} l-${6 * glint} -${24 * glint} l-${24 * glint} -${6 * glint} z`} fill="#fff" />}
    </g>
  );
};
export type DealP = { ex: Ex; armL?: ArmPose; armR?: ArmPose; propL?: React.ReactNode; propR?: React.ReactNode; tilt?: number; breath?: number; walk?: number; glint?: number; frontR?: boolean; noPurse?: boolean };
export const D_FOOT = 1540;
export const Dealer: React.FC<DealP> = ({ ex, armL = [-12, 8, "relax"], armR = [12, -8, "relax"], propL, propR, tilt = 0, breath = 0, walk = 0, glint, frontR, noPurse }) => {
  const coat: Pt[] = [[430, 742], [340, 770], [282, 840], [256, 980], [244, 1140], [210, 1380], [500, 1400], [790, 1380], [756, 1140], [744, 980], [718, 840], [660, 770], [570, 742]];
  const armRN = <Arm sh={[706, 836]} pose={armR} c={K.red} cuff={K.cream} s={3401} l1={170} l2={160} w={84} prop={propR} flip />;
  return (
    <g>
      {[[430, -1], [570, 1]].map(([x, d], i) => {
        const sw = Math.sin(walk * Math.PI * 2 + i * Math.PI) * 14;
        return (
          <g key={i} transform={`rotate(${sw} ${x} 1380)`}>
            <Part p={[[x - 48, 1370], [x - 44, 1500], [x + 44, 1500], [x + 48, 1370]]} c={K.cobaltD} s={3301 + i * 9} w={4.5} />
            <Part p={[[x - 50, 1490], [x - 54, 1536], [x + d * 96, 1540], [x + d * 90, 1508], [x + 48, 1490]]} c={K.black} s={3305 + i * 9} w={4.5} />
          </g>
        );
      })}
      <g transform={`translate(500 1400) scale(${1 + breath * 0.012} ${1 + breath * 0.008}) translate(-500 -1400)`}>
        <Part p={coat} c={K.red} s={3311} w={5} />
        <Fill p={[[340, 770], [282, 840], [256, 980], [244, 1140], [210, 1380], [330, 1392], [330, 1140], [360, 900]]} c={K.redD} s={3313} />
        {[[[380, 1200], [360, 1390]], [[460, 1210], [454, 1396]], [[540, 1210], [546, 1396]], [[620, 1200], [640, 1390]]].map((p, i) => <Ink key={i} p={p as Pt[]} w={2.6} s={3315 + i} c={K.ink} />)}
        <Part p={[[440, 750], [500, 800], [560, 750], [550, 1120], [450, 1120]]} c={K.cobalt} s={3321} w={4} />
        {[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><circle cx={500} cy={826 + i * 52} r={10} fill={K.gold} /><circle cx={500} cy={826 + i * 52} r={10} fill="none" stroke="none" /><Ink p={[[492, 826 + i * 52], [500, 818 + i * 52], [508, 826 + i * 52], [500, 834 + i * 52]]} w={2} s={3323 + i} closed c={K.ink} /></g>)}
        <Part p={[[246, 1126], [500, 1150], [754, 1126], [756, 1192], [500, 1216], [244, 1192]]} c={K.cobalt} s={3331} w={4.5} />
        <DashRow a={[256, 1170]} b={[744, 1170]} n={14} s={3333} c={K.gold} />
        {/* the leather purse on his belt */}
        {!noPurse && (
          <g>
            <Ink p={[[640, 1180], [664, 1240]]} w={6} s={3341} c="#3e2414" />
            <Part p={[[612, 1236], [700, 1232], [736, 1300], [716, 1360], [660, 1380], [604, 1356], [588, 1296]]} c="#7a4a2a" s={3343} w={4.5} />
            <Ink p={[[612, 1252], [660, 1262], [702, 1250]]} w={3.4} s={3345} c="#3e2414" />
            <Ticks x={604} y={1270} w={120} h={90} n={12} s={3347} len={10} ang={1.2} c="#4e2e18" wd={2} />
            <circle cx={656} cy={1240} r={10} fill={K.gold} /><circle cx={676} cy={1236} r={8} fill={K.gold} />
          </g>
        )}
        <Part p={[[360, 760], [430, 740], [500, 770], [570, 740], [640, 760], [620, 800], [500, 790], [380, 800]]} c={K.cream} s={3351} w={4} />
        <Arm sh={[294, 836]} pose={armL} c={K.redD} cuff={K.cream} skin={K.skinD} s={3381} l1={170} l2={160} w={84} prop={propL} />
        {!frontR && armRN}
      </g>
      <g transform={`rotate(${tilt} 500 760)`}><DealerHead ex={ex} glint={glint} /></g>
      {frontR && armRN}
    </g>
  );
};

/* =============================== props =============================== */
/* the worn yellow brass coin (centre 0,0): dull, rubbed, a green patina, an old lion-and-sun stamp */
export const BrassCoin: React.FC<{ r?: number; s?: number; shine?: number; tilt?: number }> = ({ r = 40, s = 5001, shine = 0, tilt = 1 }) => {
  const ring: Pt[] = Array.from({ length: 14 }, (_, k) => [Math.cos((k / 14) * Math.PI * 2) * r, Math.sin((k / 14) * Math.PI * 2) * r * tilt] as Pt);
  const inner: Pt[] = ring.map(([x, y]) => [x * 0.78, y * 0.78] as Pt);
  return (
    <g>
      <Fill p={ring.map(([x, y]) => [x, y + r * 0.12] as Pt)} c="#7d5c1c" s={s} />
      <Fill p={ring} c="#c99d3c" s={s + 1} />
      <Fill p={inner} c="#b88b2e" s={s + 2} />
      <Ink p={ring} w={Math.max(2, r * 0.08)} s={s + 3} closed />
      <Ink p={inner} w={Math.max(1.4, r * 0.04)} s={s + 4} closed c={K.fine} />
      {/* the stamp: a little lion with the sun behind */}
      <g transform={`scale(${r / 40} ${(r / 40) * tilt})`}>
        <circle cx={6} cy={-10} r={8} fill="none" />
        <Ink p={[[-14, 10], [-10, 0], [4, -2], [12, 4], [14, 12]]} w={2.6} s={s + 5} c="#5a3e10" />
        <Ink p={[[10, 0], [16, -8], [12, -14]]} w={2.2} s={s + 6} c="#5a3e10" />
        {Array.from({ length: 7 }, (_, k) => { const a = -Math.PI + (k / 6) * Math.PI; return <Ink key={k} p={[[6 + Math.cos(a) * 9, -14 + Math.sin(a) * 9], [6 + Math.cos(a) * 15, -14 + Math.sin(a) * 15]]} w={1.6} s={s + 10 + k} c="#5a3e10" />; })}
      </g>
      <Dots x={-r * 0.7} y={-r * 0.5 * tilt} w={r * 1.3} h={r * tilt} n={8} s={s + 20} r={r * 0.05} c="#5e7a4c" />
      <Ink p={[[-r * 0.6, -r * 0.4 * tilt], [-r * 0.3, -r * 0.62 * tilt]]} w={r * 0.08} s={s + 21} c="#f0d488" op={0.8} />
      {shine > 0 && <path d={`M${r * 0.4} ${-r * 0.5} l${5 * shine} ${-22 * shine} l${5 * shine} ${22 * shine} l${22 * shine} ${5 * shine} l${-22 * shine} ${5 * shine} l${-5 * shine} ${22 * shine} l${-5 * shine} ${-22 * shine} l${-22 * shine} ${-5 * shine} z`} fill="#fff" />}
    </g>
  );
};
export const GoldCoin: React.FC<{ r?: number; s?: number; tilt?: number; spark?: boolean }> = ({ r = 30, s = 5101, tilt = 1, spark }) => {
  const ring: Pt[] = Array.from({ length: 12 }, (_, k) => [Math.cos((k / 12) * Math.PI * 2) * r, Math.sin((k / 12) * Math.PI * 2) * r * tilt] as Pt);
  return (
    <g>
      <Fill p={ring.map(([x, y]) => [x, y + r * 0.14] as Pt)} c={K.goldD} s={s} />
      <Fill p={ring} c={K.gold} s={s + 1} />
      <Fill p={ring.map(([x, y]) => [x * 0.7, y * 0.7] as Pt)} c="#f6cf6a" s={s + 2} />
      <Ink p={ring} w={Math.max(2, r * 0.08)} s={s + 3} closed />
      <Ink p={[[-r * 0.5, -r * 0.3 * tilt], [-r * 0.2, -r * 0.55 * tilt]]} w={r * 0.1} s={s + 4} c="#fff4cf" />
      {spark && <path d={`M${r * 0.3} ${-r * 0.6} l4 -16 l4 16 l16 4 l-16 4 l-4 16 l-4 -16 l-16 -4 z`} fill="#fff" />}
    </g>
  );
};
/* the dealer's sack of pure gold (centre-bottom at 0,0) */
export const GoldSack: React.FC<{ s?: number; open?: number; spill?: number }> = ({ s = 5201, open = 1, spill = 1 }) => (
  <g>
    <Part p={[[-120, 0], [-150, -90], [-130, -200], [-70, -250], [70, -250], [130, -200], [150, -90], [120, 0]]} c="#7a4a2a" s={s} w={5} />
    <Fill p={[[-120, 0], [-150, -90], [-130, -200], [-70, -250], [-40, -200], [-70, -80]]} c="#5c341c" s={s + 1} />
    <Ticks x={-130} y={-230} w={260} h={220} n={24} s={s + 2} len={14} ang={1.2} c="#3e2414" wd={2.2} />
    {/* the neck and the drawstring */}
    <Part p={[[-70, -250], [-50, -290], [-80, -330], [80, -330], [50, -290], [70, -250]]} c="#8a5a34" s={s + 3} w={4.5} />
    <Ink p={[[-66, -262], [0, -272], [66, -262]]} w={7} s={s + 4} c="#3e2414" />
    <Ink p={[[40, -268], [70, -230], [60, -190]]} w={5} s={s + 5} c="#3e2414" />
    {open > 0 && <Fill p={[[-76, -326], [0, -346], [76, -326], [0, -312]]} c="#2a140a" s={s + 6} />}
    {open > 0 && [[-40, -334], [0, -344], [36, -334], [-14, -326], [18, -326]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><GoldCoin r={18} s={s + 10 + i * 5} tilt={0.5} /></g>)}
    {spill > 0 && [[150, -10, 22], [190, 6, 18], [110, 10, 20], [230, -2, 16], [-160, 6, 18]].map(([x, y, r], i) => <g key={`s${i}`} transform={`translate(${x} ${y})`} opacity={spill}><GoldCoin r={r} s={s + 40 + i * 5} tilt={0.45} spark={i === 0} /></g>)}
  </g>
);
/* the beggar's wooden bowl (centre-bottom at 0,0) with a few dark copper coins */
export const Bowl: React.FC<{ s?: number; coins?: number; brass?: React.ReactNode }> = ({ s = 5301, coins = 3, brass }) => (
  <g>
    <Part p={[[-120, -60], [-110, -20], [-70, 10], [70, 10], [110, -20], [120, -60]]} c="#8a5634" s={s} w={5} />
    <Fill p={[[-120, -60], [-110, -20], [-70, 10], [-30, 10], [-80, -30]]} c="#653a22" s={s + 1} />
    {[0, 1, 2].map((k) => <Ink key={k} p={[[-90 + k * 50, -40], [-80 + k * 50, -10]]} w={2} s={s + 2 + k} c="#3e2414" />)}
    <ellipse cx={0} cy={-60} rx={120} ry={26} fill="#2e1a10" />
    <Ink p={Array.from({ length: 14 }, (_, k) => [Math.cos((k / 14) * Math.PI * 2) * 120, -60 + Math.sin((k / 14) * Math.PI * 2) * 26] as Pt)} w={5} s={s + 6} closed />
    {Array.from({ length: coins }, (_, i) => <ellipse key={i} cx={-50 + i * 40} cy={-58 + (i % 2) * 6} rx={14} ry={6} fill="#8a4a2a" stroke={K.ink} strokeWidth={0} />)}
    {brass && <g transform="translate(26 -64)">{brass}</g>}
  </g>
);
/* the dealer's brass loupe (handle end at 0,0, glass up the -y axis) */
export const Loupe: React.FC<{ s?: number }> = ({ s = 5401 }) => (
  <g>
    <Part p={cap([0, 30], [0, -70], 22)} c="#6b3f24" s={s} w={3.6} />
    <circle cx={0} cy={-130} r={56} fill={K.lilac} opacity={0.35} />
    <Ink p={Array.from({ length: 16 }, (_, k) => [Math.cos((k / 16) * Math.PI * 2) * 58, -130 + Math.sin((k / 16) * Math.PI * 2) * 58] as Pt)} w={14} s={s + 1} closed c={K.ink} />
    <Ink p={Array.from({ length: 16 }, (_, k) => [Math.cos((k / 16) * Math.PI * 2) * 58, -130 + Math.sin((k / 16) * Math.PI * 2) * 58] as Pt)} w={8} s={s + 2} closed c={K.gold} />
    <Ink p={[[16, -160], [34, -144]]} w={5} s={s + 3} c="#fff" op={0.8} />
  </g>
);
