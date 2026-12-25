// Wood grain as a transparent brown print for the paper planks: long fibres, growth rings, a few knots.
import { rng } from "./base";

const PLANK = [0, 74, 172, 296, 440];
let cache: HTMLCanvasElement | null = null;
export const woodGrain = () => {
  if (cache) return cache;
  const w = 1080, h = PLANK[4], k = document.createElement("canvas"); k.width = w; k.height = h;
  const c = k.getContext("2d")!, im = c.createImageData(w, h), G = 256, r = rng(41), g = Float32Array.from({ length: G * G }, () => r());
  const n = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const at = (a: number, b: number) => g[(b & 255) * G + (a & 255)];
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
  const knots = [[820, 0.4, 1], [300, 0.62, 2], [700, 0.5, 3]];
  for (let q = 0; q < 4; q++) {
    const y0 = PLANK[q], ph = PLANK[q + 1] - y0, z = 0.72 + q * 0.16; // nearer planks show larger grain
    for (let y = 0; y < ph; y++) for (let x = 0; x < w; x++) {
      const X = (x - 540) / z + q * 731, Y = y / z + q * 97;
      let bend = n(X / 260, Y / 60) * 62 + n(X / 90, Y / 34) * 12, knot = 0;
      for (const [kx, ky, kq] of knots) if (kq === q) {
        const dx = (x - kx) / (z * 46), dy = (y - ky * ph) / (z * 15), d = Math.sqrt(dx * dx + dy * dy);
        bend += 26 * Math.exp(-d * 0.9); knot = Math.max(knot, Math.exp(-d * d * 2.2));
      }
      const ring = 0.5 + 0.5 * Math.sin((Y + bend) * 0.42), fibre = n(X / 46, Y * 1.5), i = ((y0 + y) * w + x) * 4;
      const v = ring ** 2.4 * 0.5 + (fibre - 0.5) * 0.42 + knot * 0.45;
      im.data[i] = 96; im.data[i + 1] = 52; im.data[i + 2] = 28; im.data[i + 3] = 255 * Math.min(0.72, Math.max(0, v));
    }
  }
  c.putImageData(im, 0, 0);
  return (cache = k);
};
