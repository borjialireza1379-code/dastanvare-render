import React from "react";

// v82 «ملکه‌ای که حکم بازداشت خودش رو خوند»: the paint box. Everything is vector: soft volume without blur filters
// (stacked crescents clipped to the shape), cloth patterns, fur, and one perspective camera for every plane and floor tile.
export const SW = 1080, SH = 1920, FY = 1640; // FY = floor height in world units
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const io = (x: number) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
export const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const outC = (x: number) => 1 - (1 - cl(x)) ** 3;
export const R = (t: number, a: number, b: number, e: (x: number) => number = sm) => (b <= a ? (t >= a ? 1 : 0) : e(cl((t - a) / (b - a))));
/* keyed value: [[time, value], ...] with smooth easing between the keys */
export const kf = (t: number, ks: [number, number][], e: (x: number) => number = sm) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], e((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
};
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), f = (c: number) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, "0")).join("")}`;
};
const mix = (a: string, b: string, k: number) => { const f = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map((i) => Math.round(f(a, i) + (f(b, i) - f(a, i)) * k).toString(16).padStart(2, "0")).join("")}`; };
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const n1 = (x: number) => x.toFixed(1);

export const C = {
  skin: "#EBC3A2", skinM: "#E0AE8A", line: "#2A160D",
  crimson: "#8E1F2B", wine: "#5B1620", gold: "#C99A45", goldHi: "#F1CE83", ivory: "#EFE3C8", emerald: "#1F7560", emeraldD: "#124B3F",
  fur: "#6E4A2E", ginger: "#B9602A", auburn: "#7C3A1E", black: "#211A1C", steel: "#8D949B", paper: "#E9D6AC", wood: "#5E3820", woodD: "#38200F",
};

/* ---------- patterns ---------- */
const OGEE = "M80,4 C118,42 142,66 142,110 C142,154 118,178 80,216 C42,178 18,154 18,110 C18,66 42,42 80,4 Z";
const LEAF = "M80,46 C98,66 108,84 106,104 C100,96 92,92 86,92 C94,104 96,120 80,140 C64,120 66,104 74,92 C68,92 60,96 54,104 C52,84 62,66 80,46 Z";
export const Defs: React.FC = () => (
  <defs>
    <pattern id="damask" width={160} height={220} patternUnits="userSpaceOnUse">
      <g fill="none" stroke="#fff" strokeWidth={5} opacity={0.5}><path d={OGEE} /></g>
      <path d={LEAF} fill="#fff" opacity={0.55} />
      <path d="M80,146 L80,186 M80,160 C66,150 58,152 52,162 M80,160 C94,150 102,152 108,162" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
      <g transform="translate(-80 110)"><path d={LEAF} fill="#fff" opacity={0.4} /></g><g transform="translate(80 110)"><path d={LEAF} fill="#fff" opacity={0.4} /></g>
      <g transform="translate(-80 -110)"><path d={LEAF} fill="#fff" opacity={0.4} /></g><g transform="translate(80 -110)"><path d={LEAF} fill="#fff" opacity={0.4} /></g>
    </pattern>
    <pattern id="brocade" width={64} height={84} patternUnits="userSpaceOnUse">
      <g fill="none" stroke="#fff" strokeWidth={2.4} opacity={0.6}><path d="M32,2 C46,18 58,28 58,42 C58,56 46,66 32,82 C18,66 6,56 6,42 C6,28 18,18 32,2 Z" /></g>
      <path d="M32,20 C40,30 42,38 38,46 C44,44 48,46 50,50 C42,52 38,56 32,66 C26,56 22,52 14,50 C16,46 20,44 26,46 C22,38 24,30 32,20 Z" fill="#fff" opacity={0.6} />
      <circle cx={0} cy={0} r={6} fill="#fff" opacity={0.5} /><circle cx={64} cy={0} r={6} fill="#fff" opacity={0.5} /><circle cx={0} cy={84} r={6} fill="#fff" opacity={0.5} /><circle cx={64} cy={84} r={6} fill="#fff" opacity={0.5} />
    </pattern>
    <pattern id="weave" width={7} height={7} patternUnits="userSpaceOnUse">
      <path d="M0,1.4 H7 M0,4.9 H7" stroke="#000" strokeWidth={1.1} opacity={0.28} /><path d="M1.4,0 V7 M4.9,0 V7" stroke="#fff" strokeWidth={0.9} opacity={0.2} />
    </pattern>
    <pattern id="grain" width={420} height={120} patternUnits="userSpaceOnUse">
      {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M0,${i * 8 + 3} C100,${i * 8 + 3 + (rnd(i) - 0.5) * 10} 300,${i * 8 + 3 + (rnd(i + 50) - 0.5) * 10} 420,${i * 8 + 3}`} stroke={i % 3 ? "#000" : "#fff"} strokeWidth={0.8 + rnd(i + 9) * 1.8} fill="none" opacity={i % 3 ? 0.24 : 0.12} />)}
    </pattern>
    <pattern id="lead" width={62} height={92} patternUnits="userSpaceOnUse"><path d="M31,0 L62,46 L31,92 L0,46 Z M0,0 L0,0" fill="none" stroke="#1b1510" strokeWidth={5} /></pattern>
    <pattern id="rug" width={150} height={150} patternUnits="userSpaceOnUse">
      <rect width={150} height={150} fill="#6E1C22" /><path d="M75,14 L136,75 L75,136 L14,75 Z" fill="#20333B" stroke="#D9A650" strokeWidth={5} /><path d="M75,44 L106,75 L75,106 L44,75 Z" fill="#B5402F" stroke="#F0D7A0" strokeWidth={4} /><circle cx={75} cy={75} r={10} fill="#E9C06B" />
      {[[0, 0], [150, 0], [0, 150], [150, 150]].map(([x, y], i) => <path key={i} d={`M${x},${y - 26} L${x + 26},${y} L${x},${y + 26} L${x - 26},${y} Z`} fill="#D9A650" />)}
    </pattern>
    <linearGradient id="wallLight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.55} /><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.35} /></linearGradient>
    <linearGradient id="goldG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6DB98" /><stop offset="0.45" stopColor="#B98235" /><stop offset="0.7" stopColor="#E7BE6C" /><stop offset="1" stopColor="#6F4517" /></linearGradient>
    <linearGradient id="steelG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5b636b" /><stop offset="0.35" stopColor="#dfe5ea" /><stop offset="0.6" stopColor="#8a929a" /><stop offset="1" stopColor="#3c4248" /></linearGradient>
    <radialGradient id="cheek"><stop offset="0" stopColor="#D8553F" stopOpacity={0.55} /><stop offset="1" stopColor="#D8553F" stopOpacity={0} /></radialGradient>
    <radialGradient id="glow"><stop offset="0" stopColor="#FFD58A" stopOpacity={0.85} /><stop offset="0.35" stopColor="#FFB254" stopOpacity={0.32} /><stop offset="1" stopColor="#FF9A3A" stopOpacity={0} /></radialGradient>
    <radialGradient id="softSh"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset="0.55" stopColor="#000" stopOpacity={0.32} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
    <radialGradient id="vig" cx="0.5" cy="0.46" r="0.78"><stop offset="0.42" stopColor="#0A0402" stopOpacity={0} /><stop offset="0.78" stopColor="#0A0402" stopOpacity={0.42} /><stop offset="1" stopColor="#0A0402" stopOpacity={0.86} /></radialGradient>
    <linearGradient id="capSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0402" stopOpacity={0} /><stop offset="0.5" stopColor="#0A0402" stopOpacity={0.45} /><stop offset="1" stopColor="#0A0402" stopOpacity={0} /></linearGradient>
    <linearGradient id="skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141c2e" /><stop offset="1" stopColor="#33425c" /></linearGradient>
    <linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3E7C4" /><stop offset="1" stopColor="#D9C48E" /></linearGradient>
    <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9FB2B0" /><stop offset="0.6" stopColor="#D9D3B4" /><stop offset="1" stopColor="#EBD9A9" /></linearGradient>
    {[3, 7, 14].map((b) => <filter key={b} id={`b${b}`} filterUnits="userSpaceOnUse" x={-60} y={-60} width={1200} height={2040}><feGaussianBlur stdDeviation={b} /></filter>)}
  </defs>
);

/* ---------- volume: base colour + cloth pattern + a soft crescent of shadow bottom-right and light top-left ---------- */
const BIG = "M-6000,-6000H6000V6000H-6000Z ";
export type VolP = { d: string; c: string; pat?: string; po?: number; dp?: number; sh?: number; hi?: number; line?: number | null; lx?: number; ly?: number; children?: React.ReactNode };
export const Vol: React.FC<VolP> = ({ d, c, pat, po = 0.2, dp = 10, sh = 0.13, hi = 0.07, line = 2.2, lx = 1, ly = 0.8, children }) => {
  const id = "k" + hash(d);
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={c} />
      <g clipPath={`url(#${id})`}>
        {pat && <path d={d} fill={`url(#${pat})`} opacity={po} />}
        {[0.5, 1.1, 1.9, 2.9, 4.2].map((k) => <path key={k} d={BIG + d} fillRule="evenodd" fill="#160604" opacity={sh} transform={`translate(${-dp * k * lx} ${-dp * k * ly})`} />)}
        {hi > 0 && [0.4, 0.9, 1.6].map((k) => <path key={k} d={BIG + d} fillRule="evenodd" fill="#FFE9C0" opacity={hi} transform={`translate(${dp * k * lx} ${dp * k * ly})`} />)}
        {children}
      </g>
      {line != null && <path d={d} fill="none" stroke={shade(c, -0.72)} strokeWidth={line} strokeLinejoin="round" />}
    </g>
  );
};

/* a limb pointing down from (0,0): widths at the top, the middle and the bottom */
export const limb = (L: number, w0: number, wm: number, w1: number) =>
  `M${-w0},0 C${n1(-wm)},${n1(L * 0.28)} ${n1(-wm)},${n1(L * 0.72)} ${-w1},${L} C${n1(-w1 * 0.9)},${n1(L + w1 * 0.7)} ${n1(w1 * 0.9)},${n1(L + w1 * 0.7)} ${w1},${L} C${n1(wm)},${n1(L * 0.72)} ${n1(wm)},${n1(L * 0.28)} ${w0},0 C${w0},${n1(-w0 * 0.95)} ${-w0},${n1(-w0 * 0.95)} ${-w0},0 Z`;
export const rr = (x: number, y: number, w: number, h: number, r: number) => `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
export const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx},${cy} A${rx},${ry} 0 1 1 ${cx + rx},${cy} A${rx},${ry} 0 1 1 ${cx - rx},${cy} Z`;

/* fur or hair: tufts along a polyline, merged into one path per tone (3 tones) */
export const Tufts: React.FC<{ pts: [number, number][]; w: number; c: string; n?: number; len?: number; dir?: [number, number]; seed?: number; sw?: number }> = ({ pts, w, c, n = 90, len = 34, dir = [0, 1], seed = 1, sw = 3 }) => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const tot = segs.reduce((a, b) => a + b, 0);
  const out = ["", "", ""];
  for (let i = 0; i < n; i++) {
    let q = ((i + rnd(seed + i)) / n) * tot, k = 0;
    while (k < segs.length - 1 && q > segs[k]) { q -= segs[k]; k++; }
    const u = q / segs[k], a = pts[k], b = pts[k + 1], tx = (b[0] - a[0]) / segs[k], ty = (b[1] - a[1]) / segs[k];
    const off = (rnd(seed + i * 3.1) - 0.5) * w, x = lerp(a[0], b[0], u) - ty * off, y = lerp(a[1], b[1], u) + tx * off;
    const L = len * (0.6 + 0.7 * rnd(seed + i * 5.3)), jx = (rnd(seed + i * 7.7) - 0.5) * 0.9;
    const dx = (dir[0] + jx + tx * 0.35) * L, dy = (dir[1] + ty * 0.35) * L;
    out[i % 3] += `M${n1(x)},${n1(y)} q${n1(dx * 0.2 - dy * 0.12)},${n1(dy * 0.5)} ${n1(dx)},${n1(dy)} `;
  }
  return <g fill="none" strokeLinecap="round">{out.map((d, i) => <path key={i} d={d} stroke={[shade(c, -0.45), shade(c, 0.28), shade(c, -0.15)][i]} strokeWidth={[sw * 1.2, sw * 0.8, sw][i]} />)}</g>;
};

export const Gem: React.FC<{ x: number; y: number; r?: number; c?: string; sq?: boolean }> = ({ x, y, r = 9, c = "#A3182A", sq }) => (
  <g transform={`translate(${x} ${y})`}>
    {sq ? <rect x={-r * 1.35} y={-r * 1.35} width={r * 2.7} height={r * 2.7} rx={3} fill="url(#goldG)" stroke="#3d2408" strokeWidth={1.4} /> : <circle r={r * 1.5} fill="url(#goldG)" stroke="#3d2408" strokeWidth={1.4} />}
    {sq ? <rect x={-r * 0.8} y={-r * 0.8} width={r * 1.6} height={r * 1.6} rx={2} fill={c} /> : <circle r={r * 0.92} fill={c} />}
    <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.32} ry={r * 0.2} fill="#fff" opacity={0.75} />
  </g>
);
export const Pearls: React.FC<{ pts: [number, number][]; r?: number }> = ({ pts, r = 6 }) => <g>{pts.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={r} fill="#F2EADA" stroke="#6b5638" strokeWidth={1.1} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#fff" /></g>)}</g>;
export const arcP = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number): [number, number][] => Array.from({ length: n }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });

/* ---------- the camera: the main plane sits at distance 1 for zoom 1; a plane `off` is that much farther ---------- */
export type Cam = { x: number; y: number; z: number; r?: number };
const CamCtx = React.createContext<Cam>({ x: 540, y: 960, z: 1 });
export const useCam = () => React.useContext(CamCtx);
export const depth = (c: Cam, off: number) => 1 / c.z + off;
export const proj = (c: Cam, X: number, Y: number, off: number): [number, number] => { const s = 1 / depth(c, off); return [540 + (X - c.x) * s, 960 + (Y - c.y) * s]; };
/* film lighting: one key light per scene (screen position 0..1). It darkens the set outside a pool, puts a soft shadow on the far
   side of every figure, a bright edge on it (`rim`: the key colour, or a second light such as the moon), and grades the whole picture. */
export type Light = { x: number; y: number; key?: string; shade?: string; rim?: string; k?: number; amb?: number; pool?: [number, number, number]; fl?: number };
const LightCtx = React.createContext<{ L: Light; id: string } | null>(null);
const MUL: React.CSSProperties = { mixBlendMode: "multiply" }, SCR: React.CSSProperties = { mixBlendMode: "screen" }, SOFT: React.CSSProperties = { mixBlendMode: "soft-light" };
export const Pool: React.FC = () => {
  const q = React.useContext(LightCtx);
  return q ? <rect width={SW} height={SH} fill={`url(#${q.id}p)`} opacity={q.L.amb ?? 0.8} style={MUL} /> : null;
};
export const Stage: React.FC<{ cam: Cam; light?: Light; children: React.ReactNode; dark?: string; bare?: boolean }> = ({ cam, light: L, children, dark = "#0E0704", bare }) => {
  const id = L ? "L" + hash(JSON.stringify([L.x, L.y, L.key, L.shade, L.rim])) : "", key = L?.key ?? "#FFC778", sh = L?.shade ?? "#1C0A10", s = L && L.x < 0.5 ? 1 : -1, k = (L?.k ?? 1) * (L?.fl ?? 1);
  const back = !!L?.rim, pool = L?.pool ?? [0.5, 0.42, 0.62];
  return (
    <CamCtx.Provider value={cam}><LightCtx.Provider value={L ? { L, id } : null}>
      {L && <defs>
        <radialGradient id={`${id}p`} gradientUnits="userSpaceOnUse" cx={pool[0] * SW} cy={pool[1] * SH} r={pool[2] * SH}><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor={mix("#ffffff", sh, 0.25)} /><stop offset="0.75" stopColor={mix("#ffffff", sh, 0.74)} /><stop offset="1" stopColor={mix("#ffffff", sh, 0.9)} /></radialGradient>
        <linearGradient id={`${id}d`} x1={s > 0 ? 0 : 1} y1={0.1} x2={s > 0 ? 1 : 0} y2={0.75}><stop offset="0" stopColor="#fff" /><stop offset="0.42" stopColor={mix("#ffffff", sh, 0.12)} /><stop offset="1" stopColor={mix("#ffffff", sh, 0.72)} /></linearGradient>
        <radialGradient id={`${id}k`} gradientUnits="userSpaceOnUse" cx={L.x * SW} cy={L.y * SH} r={1250}><stop offset="0" stopColor={key} stopOpacity={0.95} /><stop offset="0.4" stopColor={key} stopOpacity={0.4} /><stop offset="1" stopColor={key} stopOpacity={0} /></radialGradient>
        <filter id={`${id}f`} filterUnits="userSpaceOnUse" x={-90} y={-90} width={1260} height={2100} colorInterpolationFilters="sRGB">
          <feOffset in="SourceAlpha" dx={-64 * s} dy={-16} result="o" /><feGaussianBlur in="o" stdDeviation={30} result="ob" /><feComposite in="SourceAlpha" in2="ob" operator="out" result="sm" />
          <feFlood floodColor={sh} floodOpacity={0.86} /><feComposite in2="sm" operator="in" result="shade" />
          <feOffset in="SourceAlpha" dx={(back ? -7 : 7) * s} dy={6} result="r" /><feComposite in="SourceAlpha" in2="r" operator="out" result="rm" /><feGaussianBlur in="rm" stdDeviation={2.2} result="rb" />
          <feFlood floodColor={L.rim ?? key} floodOpacity={0.95} /><feComposite in2="rb" operator="in" result="rim" />
          <feComposite in="shade" in2="SourceGraphic" operator="atop" result="a" /><feComposite in="rim" in2="a" operator="atop" />
        </filter>
      </defs>}
      <rect width={SW} height={SH} fill={dark} /><g transform={cam.r ? `rotate(${cam.r} 540 960)` : undefined}>{children}</g>
      {L && !bare && <g><rect width={SW} height={SH} fill={`url(#${id}d)`} opacity={0.7} style={MUL} /><rect width={SW} height={SH} fill={`url(#${id}k)`} opacity={0.75 * k} style={SOFT} /><rect width={SW} height={SH} fill={`url(#${id}k)`} opacity={0.2 * k} style={SCR} /></g>}
    </LightCtx.Provider></CamCtx.Provider>
  );
};
/* shafts of light with drifting dust, screen space */
export const Shafts: React.FC<{ t: number; x?: number; o?: number; c?: string }> = ({ t, x = 1180, o = 0.3, c = "#FFDB97" }) => (
  <g style={SCR} opacity={o}>
    <linearGradient id="shG" x1="0.8" y1="0" x2="0.2" y2="1"><stop offset="0" stopColor={c} stopOpacity={0.95} /><stop offset="0.55" stopColor={c} stopOpacity={0.35} /><stop offset="1" stopColor={c} stopOpacity={0} /></linearGradient>
    {[[0, 150], [230, 210], [520, 120]].map(([a, w], i) => <path key={i} d={`M${x + a},-60 L${x + a + w},-60 L${x + a + w * 1.7 - 1050},1960 L${x + a - 1050},1960 Z`} fill="url(#shG)" opacity={0.7 + 0.2 * Math.sin(t * 0.8 + i * 2)} filter="url(#b14)" />)}
    {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={((rnd(i) * 1300 + t * (14 + 20 * rnd(i + 3))) % 1300) - 100} cy={(rnd(i + 20) * 1900 + 26 * Math.sin(t * 0.7 + i)) % 1900} r={1.6 + 3 * rnd(i + 7)} fill="#FFEBC2" opacity={0.35 + 0.6 * Math.abs(Math.sin(t * 0.9 + i))} />)}
  </g>
);
/* the window's shape thrown on a wall (world units, put it inside the wall) */
export const Gobo: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#FFD58C", o = 0.3 }) => (
  <g transform={`translate(${x} ${y}) skewX(-16) rotate(-5) scale(${s})`} opacity={o} style={SCR}>{[0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => <rect key={`${i}${j}`} x={i * 150} y={j * 190} width={126} height={164} rx={5} fill={c} opacity={1 - j * 0.12} />))}</g>
);
export const Pl: React.FC<{ off?: number; blur?: 0 | 3 | 7 | 14; o?: number; lit?: boolean; children: React.ReactNode }> = ({ off = 0, blur = 0, o = 1, lit, children }) => {
  const c = useCam(), d = depth(c, off), li = React.useContext(LightCtx);
  const near = off < 0 ? sm((d - 0.14) / 0.2) : 1, q = o * near; // a plane fades before the camera passes through it
  if (d < 0.06 || q <= 0.003) return null;
  const s = 1 / d;
  return <g filter={blur ? `url(#b${blur})` : lit && li ? `url(#${li.id}f)` : undefined} opacity={q < 1 ? q : undefined}><g transform={`translate(${n1(540 - c.x * s)} ${n1(960 - c.y * s)}) scale(${s.toFixed(4)})`}>{children}</g></g>;
};
/* a polygon in world space: [X, Y, off] corners */
export const Poly: React.FC<{ p: [number, number, number][]; f: string; o?: number; st?: string; sw?: number }> = ({ p, f, o, st, sw }) => {
  const c = useCam();
  if (p.some((q) => depth(c, q[2]) < 0.05)) return null;
  return <path d={"M" + p.map((q) => proj(c, q[0], q[1], q[2]).map(n1).join(",")).join("L") + "Z"} fill={f} opacity={o} stroke={st} strokeWidth={sw} />;
};
export const Floor: React.FC<{ a?: string; b?: string; x0?: number; x1?: number; o0?: number; o1?: number; step?: number; dz?: number; y?: number }> = ({ a = "#7A4A2A", b = "#2E1A10", x0 = -1200, x1 = 2300, o0 = -0.6, o1 = 1.2, step = 175, dz = 0.15, y = FY }) => {
  const c = useCam(), A: string[] = [], B: string[] = [];
  const near = 0.07 - 1 / c.z;
  for (let j = 0, z = o0; z < o1 - 1e-6; z += dz, j++) {
    const z0 = Math.max(z, near), z1 = z + dz;
    if (z1 <= z0) continue;
    for (let i = 0, x = x0; x < x1; x += step, i++) {
      const q = [[x, z0], [x + step, z0], [x + step, z1], [x, z1]].map(([X, Z]) => proj(c, X, y, Z));
      if (Math.max(...q.map((p) => p[0])) < -20 || Math.min(...q.map((p) => p[0])) > SW + 20) continue;
      ((i + j) % 2 ? A : B).push("M" + q.map((p) => p.map(n1).join(",")).join("L") + "Z");
    }
  }
  return <g><path d={A.join("")} fill={a} stroke={a} /><path d={B.join("")} fill={b} stroke={b} /></g>;
};
export const Shadow: React.FC<{ x: number; y: number; rx: number; ry: number; o?: number }> = ({ x, y, rx, ry, o = 1 }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#softSh)" opacity={o} />;
