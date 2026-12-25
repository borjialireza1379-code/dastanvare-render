// Marbles and the jar. Jar space: origin = middle of the base, y up is negative.
import { K, rng } from "./base";

type C = CanvasRenderingContext2D;
export const JAR = { w: 268, h: 640, r: 42 };
const { w: W, h: H, r: R } = JAR;

export type Marble = { x: number; y: number; r: number; kind: number; rot: number };

/** Lets n marbles fall into the closed jar until they rest. Same result every time. */
const settle = (n: number, seed: number) => {
  const rand = rng(seed), IN = W - 20, CR = 96;
  const p = Array.from({ length: n }, (_, i) => {
    const x = (rand() - 0.5) * 2 * (IN - R), y = -90 - i * 34;
    return { x, y, px: x, py: y, r: R * (0.93 + rand() * 0.12), kind: 0, rot: rand() * 6.28 };
  });
  for (let s = 0; s < 1500; s++) {
    for (const a of p) { const vx = (a.x - a.px) * 0.985, vy = (a.y - a.py) * 0.985; a.px = a.x; a.py = a.y; a.x += vx; a.y += vy + 0.35; }
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = p[i], b = p[j], dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r, d2 = dx * dx + dy * dy;
        if (d2 >= m * m || d2 === 0) continue;
        const d = Math.sqrt(d2), k = (m - d) / d / 2;
        a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
      }
      for (const a of p) {
        a.x = Math.max(-IN + a.r, Math.min(IN - a.r, a.x));
        a.y = Math.min(-22 - a.r, a.y);
        // round corners at the base
        const cx = Math.sign(a.x) * (IN - CR), cy = -22 - CR;
        if (Math.abs(a.x) > IN - CR && a.y > cy) {
          const dx = a.x - cx, dy = a.y - cy, d = Math.hypot(dx, dy), m = CR - a.r;
          if (d > m) { a.x = cx + (dx / d) * m; a.y = cy + (dy / d) * m; }
        }
      }
    }
  }
  // neighbours get different colours
  const out: Marble[] = [];
  for (const a of p) {
    const near = out.filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < R * 2.3).map((b) => b.kind);
    let k = (rand() * 6) | 0;
    for (let t = 0; t < 6 && near.includes(k); t++) k = (k + 1) % 6;
    out.push({ x: a.x, y: a.y, r: a.r, kind: k, rot: a.rot });
  }
  return out;
};
let cache: { front: Marble[]; back: Marble[] } | null = null;
export const marbles = () => (cache ??= { front: settle(41, 4), back: settle(39, 31) });

const KIND: [string, string][] = [
  [K.g4, K.g1], [K.o3, "#fff3ea"], ["#fbfaf6", K.g4], [K.g6, K.g3], [K.o4, K.o1], ["#fbfaf6", K.o3],
];
export const marble = (c: C, m: Marble, o: { shadow?: number; dim?: number } = {}) => {
  const { x, y, r } = m, [base, band] = KIND[m.kind];
  c.save(); c.translate(x, y);
  const disc = new Path2D(); disc.arc(0, 0, r, 0, 7);
  c.save(); c.shadowColor = "rgba(70,52,20,.42)"; c.shadowBlur = (o.shadow ?? 9) * 1.3; c.shadowOffsetX = (o.shadow ?? 9) * 0.35; c.shadowOffsetY = (o.shadow ?? 9) * 0.7;
  c.fillStyle = base; c.fill(disc); c.restore();
  c.clip(disc);
  // paper ribbons inside
  c.save(); c.rotate(m.rot); c.scale(r / 42, r / 42); c.lineCap = "round";
  for (const [d, w, a] of [["M-46 -8 C-20 -36 12 26 48 2", 15, 1], ["M-44 20 C-14 -6 10 46 46 26", 6, 0.8], ["M-40 -28 C-14 -46 14 -4 44 -22", 5, 0.7]] as const) {
    const p = new Path2D(d);
    c.save(); c.globalAlpha = a; c.strokeStyle = band; c.lineWidth = w; c.shadowColor = "rgba(60,44,14,.38)"; c.shadowBlur = 4; c.shadowOffsetY = 2; c.stroke(p); c.restore();
  }
  c.restore();
  // round shading, light from the upper left
  const g = c.createRadialGradient(-r * 0.38, -r * 0.44, r * 0.05, -r * 0.1, -r * 0.12, r * 1.14);
  g.addColorStop(0, "rgba(255,255,255,.62)"); g.addColorStop(0.34, "rgba(255,255,255,.06)"); g.addColorStop(0.66, "rgba(80,50,14,.05)"); g.addColorStop(1, "rgba(80,46,12,.46)");
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2);
  const b = c.createRadialGradient(r * 0.42, r * 0.56, 0, r * 0.42, r * 0.56, r * 0.55);
  b.addColorStop(0, "rgba(255,255,255,.34)"); b.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = b; c.fillRect(-r, -r, r * 2, r * 2);
  c.save(); c.rotate(-0.72); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(0, -r * 0.62, r * 0.25, r * 0.11, 0, 0, 7); c.fill(); c.restore();
  if (o.dim) { c.fillStyle = `rgba(247,244,236,${o.dim})`; c.fillRect(-r, -r, r * 2, r * 2); }
  c.lineWidth = 2.4; c.strokeStyle = "rgba(255,255,255,.55)"; c.beginPath(); c.arc(0, 0, r - 1, 0, 7); c.stroke();
  c.restore();
};

// ---------- the break: one line cuts jar and piece, so they fit together again ----------
const JAG: [number, number][] = [[92, -720], [104, -652], [86, -622], [132, -584], [124, -548], [178, -512], [186, -470], [232, -452], [330, -432]];
const jag = (p: Path2D) => JAG.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
const cut = () => { const p = new Path2D(); jag(p); p.lineTo(420, -432); p.lineTo(420, -760); p.lineTo(92, -760); p.closePath(); return p; };
export const inCut = (x: number, y: number) => {
  if (y > -432) return false;
  for (let i = 1; i < JAG.length; i++) { const [x0, y0] = JAG[i - 1], [x1, y1] = JAG[i]; if (y >= y0 && y <= y1) return x > x0 + ((x1 - x0) * (y - y0)) / (y1 - y0); }
  return false;
};

const body = () => {
  const p = new Path2D();
  p.moveTo(-W, -H + 20); p.lineTo(-W, -104); p.quadraticCurveTo(-W, 0, -W + 104, 0);
  p.lineTo(W - 104, 0); p.quadraticCurveTo(W, 0, W, -104); p.lineTo(W, -H + 20);
  p.closePath();
  return p;
};
const RX = W + 14, RY = 40, LIP = 40;
const layer = (w = 760, h = 860) => { const k = document.createElement("canvas"); k.width = w; k.height = h; const c = k.getContext("2d")!; c.translate(w / 2, h - 60); return c; };
export const LAYER = { ox: 380, oy: 800 };

/** glass behind the marbles: milky sheet, back half of the rim */
const backGlass = (c: C) => {
  c.fillStyle = "rgba(255,254,250,.8)"; c.fill(body());
  const g = c.createLinearGradient(-W, 0, W, 0);
  g.addColorStop(0, "rgba(141,187,69,.34)"); g.addColorStop(0.14, "rgba(141,187,69,.04)"); g.addColorStop(0.84, "rgba(141,187,69,.05)"); g.addColorStop(1, "rgba(111,160,50,.4)");
  c.fillStyle = g; c.fill(body());
  c.beginPath(); c.ellipse(0, -H, RX, RY, 0, 0, 7); c.fillStyle = "rgba(255,255,255,.72)"; c.fill();
  c.beginPath(); c.ellipse(0, -H + 5, RX - 24, RY - 13, 0, 0, 7);
  const i = c.createLinearGradient(0, -H - 30, 0, -H + 30); i.addColorStop(0, "rgba(111,160,50,.42)"); i.addColorStop(1, "rgba(201,224,166,.3)");
  c.fillStyle = i; c.fill();
};
/** glass in front of the marbles: walls, thick base, highlights, front half of the rim */
const frontGlass = (c: C) => {
  const b = body();
  c.save(); c.clip(b);
  c.strokeStyle = "rgba(255,255,255,.86)"; c.lineWidth = 34; c.stroke(b);
  c.strokeStyle = "rgba(111,160,50,.36)"; c.lineWidth = 9; c.stroke(b);
  c.fillStyle = "rgba(255,255,255,.38)"; const hl = new Path2D(); hl.roundRect(-W * 0.82, -H + 92, W * 0.16, H - 218, 22); hl.roundRect(-W * 0.6, -H + 92, W * 0.06, H - 300, 8); hl.roundRect(W * 0.8, -H + 92, W * 0.09, H - 218, 12); c.fill(hl);
  c.restore();
  // rim: front half of a thick ring
  const lip = new Path2D();
  lip.moveTo(-RX, -H); lip.bezierCurveTo(-RX, -H + RY * 1.33, RX, -H + RY * 1.33, RX, -H);
  lip.lineTo(RX, -H + LIP - 8); lip.quadraticCurveTo(RX, -H + LIP, RX - 8, -H + LIP + 4);
  lip.bezierCurveTo(RX - 30, -H + LIP + RY * 1.36, -RX + 30, -H + LIP + RY * 1.36, -RX + 8, -H + LIP + 4);
  lip.quadraticCurveTo(-RX, -H + LIP, -RX, -H + LIP - 8); lip.closePath();
  c.save(); c.shadowColor = "rgba(60,84,24,.38)"; c.shadowBlur = 10; c.shadowOffsetY = 6; c.fillStyle = "rgba(255,255,255,.9)"; c.fill(lip); c.restore();
  c.save(); c.clip(lip);
  const g = c.createLinearGradient(-RX, 0, RX, 0);
  g.addColorStop(0, "rgba(111,160,50,.5)"); g.addColorStop(0.1, "rgba(201,224,166,.35)"); g.addColorStop(0.24, "rgba(255,255,255,.5)"); g.addColorStop(0.6, "rgba(201,224,166,.4)"); g.addColorStop(0.9, "rgba(176,211,124,.45)"); g.addColorStop(1, "rgba(111,160,50,.55)");
  c.fillStyle = g; c.fillRect(-RX, -H - 60, RX * 2, 200);
  c.restore();
  c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 4;
  c.beginPath(); c.ellipse(0, -H, RX - 2, RY - 1, 0, 0, 7); c.stroke();
  c.strokeStyle = "rgba(90,138,40,.45)"; c.lineWidth = 2.4;
  c.beginPath(); c.ellipse(0, -H + 5, RX - 24, RY - 13, 0, 0, 7); c.stroke();
};
/** thick broken edge, only where there is glass */
const brokenEdge = (c: C, side: 1 | -1) => {
  c.save(); c.globalCompositeOperation = "source-atop"; c.lineJoin = "miter";
  const p = new Path2D(); jag(p);
  c.strokeStyle = K.g5; c.lineWidth = 30; c.globalAlpha = 0.5; c.stroke(p);
  c.globalAlpha = 1; c.strokeStyle = "#ffffff"; c.lineWidth = 19; c.stroke(p);
  c.strokeStyle = K.g6; c.globalAlpha = 0.75; c.lineWidth = 4; c.stroke(p);
  c.restore(); void side;
};
let parts: Record<"back" | "front" | "piece", HTMLCanvasElement> | null = null;
/** the jar as three pictures: back, front (both with the corner missing) and the corner itself */
export const jarParts = () => {
  if (parts) return parts;
  const b = layer(), f = layer(), s = layer();
  backGlass(b); frontGlass(f); backGlass(s); frontGlass(s);
  for (const c of [b, f]) { c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; c.fill(cut()); c.globalCompositeOperation = "source-over"; }
  s.globalCompositeOperation = "destination-in"; s.fillStyle = "#000"; s.fill(cut()); s.globalCompositeOperation = "source-over";
  brokenEdge(f, 1); brokenEdge(b, 1); brokenEdge(s, -1);
  // fine cracks that run on into the wall
  f.lineCap = f.lineJoin = "round";
  for (const d of ["M124 -548 L84 -520 L70 -476 L38 -452", "M186 -470 L170 -426 L184 -392 L172 -356", "M84 -520 L58 -524"]) {
    const p = new Path2D(d);
    f.strokeStyle = "rgba(255,255,255,.95)"; f.lineWidth = 7; f.stroke(p); f.strokeStyle = "rgba(74,112,32,.8)"; f.lineWidth = 2.6; f.stroke(p);
  }
  return (parts = { back: b.canvas, front: f.canvas, piece: s.canvas });
};
