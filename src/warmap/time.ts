// Time helpers: calendar days, easing, keyframe interpolation.
export const DAY0 = Date.UTC(1700, 0, 1);
// "1805-12-02" or "1805-12-02T14:30" → days since 1700-01-01 (fractional for hours)
export const day = (iso: string) => {
  const [d, hm] = iso.split("T");
  const [y, m, dd] = d.split("-").map(Number);
  let v = (Date.UTC(y, m - 1, dd) - DAY0) / 864e5;
  if (hm) { const [h, mi] = hm.split(":").map(Number); v += (h + (mi || 0) / 60) / 24; }
  return v;
};
export const dateOf = (v: number) => new Date(DAY0 + v * 864e5);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const fmtDate = (v: number) => { const d = dateOf(v); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const fmtClock = (v: number) => { const m = Math.round(((v % 1) + 1) % 1 * 1440); return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
export const yearFrac = (v: number) => { const d = dateOf(v); const y = d.getUTCFullYear(); return y + (v - day(`${y}-01-01`)) / 365.25; };

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeInOut = (t: number) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = (t: number) => Math.pow(clamp(t), 3);
export const easeOutBack = (t: number) => { t = clamp(t); const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
// 0 → 1 over [a, a+d], then back to 0 over [b-d, b]
export const window01 = (t: number, a: number, b: number, d = 0.5) => Math.min(smooth((t - a) / d), smooth((b - t) / d));

export type Ease = "lin" | "io" | "out" | "in";
const EZ: Record<Ease, (t: number) => number> = { lin: (t) => clamp(t), io: easeInOut, out: easeOut, in: easeIn };

// Piecewise keyframes: [time, value, easeIntoThisKey?]
export type Key<T> = [number, T, Ease?];
export const interpKeys = <T>(keys: Key<T>[], t: number, mix: (a: T, b: T, u: number) => T): T => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    if (t <= t1) { const [t0, v0] = keys[i - 1]; return mix(v0, v1, EZ[e ?? "io"]((t - t0) / Math.max(1e-6, t1 - t0))); }
  }
  return keys[keys.length - 1][1];
};
export const num = (keys: Key<number>[], t: number) => interpKeys(keys, t, lerp);
// inverse of a monotonic linear key list (value → time)
export const invLinear = (keys: Key<number>[], v: number) => {
  if (v <= keys[0][1]) return keys[0][0];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i], [t0, v0] = keys[i - 1];
    if (v <= v1) return v1 === v0 ? t0 : t0 + ((v - v0) / (v1 - v0)) * (t1 - t0);
  }
  return keys[keys.length - 1][0];
};
