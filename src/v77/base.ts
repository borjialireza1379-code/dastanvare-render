// Shared bits: KiJu colours (greens and oranges checked against logo.svg), fonts, seeded random, paper texture.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

export const K = {
  green: "#9ac654", // logo green
  orange: "#e09426", // logo orange
  mint: "#d7e8c2",
  navy: "#273b57", // text only
  // working shades: the orange family leans red so nothing reads as yellow
  o1: "#f6c3a0", o2: "#f0a068", o3: "#e98540", o4: "#de7022", o5: "#c85a18",
  g1: "#e6f0d8", g2: "#c9e0a6", g3: "#b0d37c", g4: "#8dbb45", g5: "#6fa032", g6: "#5a8a28",
  paper: "#fbfaf6",
};

const FACES: [string, string, FontFaceDescriptors][] = [
  ["Fraunces77", "v77/fonts/Fraunces.ttf", { weight: "100 900" }],
  ["Geist77", "v77/fonts/Geist.ttf", { weight: "100 900" }],
  ["Archivo77", "v77/fonts/Archivo.ttf", { weight: "100 900", stretch: "62% 125%" }],
  ["InstrIt77", "v77/fonts/InstrumentSerif-Italic.ttf", {}],
  ["Instr77", "v77/fonts/InstrumentSerif-Regular.ttf", {}],
];
let fontsP: Promise<unknown> | null = null;
export const loadFonts = () =>
  (fontsP ??= Promise.all(
    FACES.map(async ([name, file, d]) => {
      const f = new FontFace(name, `url(${staticFile(file)})`, d);
      await f.load();
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
    }),
  ));

/** true once fonts (and `more`) are there; the render waits until the first picture after that is drawn */
export const useReady = (more?: () => Promise<unknown>) => {
  const [h] = useState(() => delayRender("assets v77"));
  const [ok, set] = useState(false);
  useEffect(() => {
    Promise.all([loadFonts(), more?.()]).then(() => set(true)).catch((e) => cancelRender(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  return ok;
};

/** Canvas that is drawn once per frame value; the still waits for it. */
export const useCanvas = (draw: (c: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const ok = useReady();
  // drawn inside the commit, so every video frame is complete when it is captured
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !ok) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    draw(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok, ...deps]);
  return ref;
};

export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const mk = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
};

/** Seamless embossed paper grain: grey around 128, meant for "overlay" / "soft-light". */
let texCache: HTMLCanvasElement | null = null;
export const paperTexture = () => {
  if (texCache) return texCache;
  const N = 640, r = rng(77);
  const h = new Float32Array(N * N);
  const add = (cell: number, amp: number) => {
    const m = N / cell, g = Array.from({ length: m * m }, () => r());
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const gx = x / cell, gy = y / cell, x0 = gx | 0, y0 = gy | 0;
      const fx = gx - x0, fy = gy - y0, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const x1 = (x0 + 1) % m, y1 = (y0 + 1) % m;
      h[y * N + x] += amp * ((g[y0 * m + x0] * (1 - u) + g[y0 * m + x1] * u) * (1 - v) + (g[y1 * m + x0] * (1 - u) + g[y1 * m + x1] * u) * v);
    }
  };
  add(64, 3); add(16, 2.2); add(8, 1.6); add(4, 1.5); add(2, 1.1);
  // fibres
  const fc = mk(N, N), f = fc.getContext("2d")!;
  f.lineCap = "round";
  for (let i = 0; i < 900; i++) {
    const x = r() * N, y = r() * N, a = r() * 6.28, l = 10 + r() * 34, b = (r() - 0.5) * 18;
    f.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.3})`;
    f.lineWidth = 0.7 + r() * 1.1;
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      if (x + ox < -60 || x + ox > N + 60 || y + oy < -60 || y + oy > N + 60) continue;
      f.beginPath();
      f.moveTo(x + ox, y + oy);
      f.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5 - Math.sin(a) * b, y + oy + Math.sin(a) * l * 0.5 + Math.cos(a) * b, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l);
      f.stroke();
    }
  }
  const fd = f.getImageData(0, 0, N, N).data;
  for (let i = 0; i < N * N; i++) h[i] += (fd[i * 4 + 3] / 255) * 2.4;
  const out = mk(N, N), o = out.getContext("2d")!, im = o.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    const d = h[i] - h[((y + 1) % N) * N + ((x + 1) % N)];
    const v = 128 + d * 26 + (r() - 0.5) * 12;
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = 255;
  }
  o.putImageData(im, 0, 0);
  return (texCache = out);
};

/** Fine film/print grain, grey around 128. */
let grainCache: HTMLCanvasElement | null = null;
export const grainTexture = () => {
  if (grainCache) return grainCache;
  const N = 720, r = rng(5), out = mk(N, N), o = out.getContext("2d")!, im = o.createImageData(N, N);
  for (let i = 0; i < N * N; i++) {
    const v = 128 + (r() + r() + r() - 1.5) * 105;
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = 255;
  }
  o.putImageData(im, 0, 0);
  return (grainCache = out);
};

export type PaperOpt = {
  fill: string | CanvasGradient;
  /** height above the layer behind: drives shadow offset and softness */
  lift?: number;
  shade?: string; // "r,g,b" of the shadow
  tex?: number;
  edge?: number;
  rule?: CanvasFillRule;
  alpha?: number;
};

/** One sheet of cut paper: soft two-step shadow, fill, embossed grain, lit and shaded cut edge. */
export const sheet = (c: CanvasRenderingContext2D, p: Path2D, o: PaperOpt) => {
  const { fill, lift = 10, shade = "52,74,26", tex = 0.5, edge = 1, rule = "nonzero", alpha = 1 } = o;
  c.save();
  c.fillStyle = fill;
  c.globalAlpha = alpha;
  if (lift > 0) {
    for (const [k, a] of [[2.6, 0.2], [1.1, 0.24], [0.32, 0.26]] as const) {
      c.save();
      c.shadowColor = `rgba(${shade},${a})`;
      c.shadowBlur = lift * k * 1.7;
      c.shadowOffsetX = lift * k * 0.42;
      c.shadowOffsetY = lift * k * 0.8;
      c.fill(p, rule);
      c.restore();
    }
  }
  c.fill(p, rule);
  c.clip(p, rule);
  if (tex > 0) {
    c.globalCompositeOperation = "overlay";
    c.globalAlpha = tex * alpha;
    c.fillStyle = c.createPattern(paperTexture(), "repeat")!;
    const m = c.getTransform();
    c.setTransform(1, 0, 0, 1, m.e % 640, m.f % 640);
    c.fillRect(-1400, -1400, 4200, 4800);
    c.setTransform(m);
  }
  c.globalCompositeOperation = "source-over";
  if (edge > 0) {
    c.lineJoin = "round";
    c.globalAlpha = 0.62 * edge;
    c.strokeStyle = "#fff";
    c.lineWidth = 3.4;
    c.translate(1, 1.6);
    c.stroke(p);
    c.translate(-2.2, -3.4);
    c.globalAlpha = 0.16 * edge;
    c.strokeStyle = `rgb(${shade})`;
    c.stroke(p);
  }
  c.restore();
};

export const rr = (x: number, y: number, w: number, h: number, r: number | number[]) => {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
};
export const poly = (pts: [number, number][]) => {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};
/** Teardrop: round body (cx,cy,r), tip at ty. */
export const dropPath = (cx: number, cy: number, r: number, ty: number) => {
  const p = new Path2D();
  const h = cy - ty;
  p.moveTo(cx, ty);
  p.bezierCurveTo(cx + r * 0.2, ty + h * 0.36, cx + r, cy - r * 0.64, cx + r, cy);
  p.bezierCurveTo(cx + r, cy + r * 0.553, cx + r * 0.553, cy + r, cx, cy + r);
  p.bezierCurveTo(cx - r * 0.553, cy + r, cx - r, cy + r * 0.553, cx - r, cy);
  p.bezierCurveTo(cx - r, cy - r * 0.64, cx - r * 0.2, ty + h * 0.36, cx, ty);
  p.closePath();
  return p;
};
