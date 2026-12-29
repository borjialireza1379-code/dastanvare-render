import React from "react";
import { C, Floor, FY, Gem, Pl, Poly, Pool, SH, SW, Shadow, Tufts, Vol, arcP, cl, ell, lerp, limb, proj, rnd, rr, shade, useCam } from "./art";
import { Queen, QueenHead, type F, type QP } from "./cast82";

// v82 sets and props. World units; the floor is y = FY, the main plane is off = 0, walls are farther (off > 0).
export const WALL = "#5A3020", WALL2 = "#4B3A22";

/* ---------- papers ---------- */
const scrib = (y: number, x0: number, x1: number, s: number) => { let d = `M${x0},${y}`; for (let x = x0; x < x1; x += 9) d += ` q${2 + rnd(s + x) * 3},${-4 - rnd(s + x * 1.7) * 9} ${4.5},0 t4.5,0`; return d; };
/* the warrant, centred on (0,0), 420 x 580: lines of ink, her name, the king's signature and the seal */
export const Warrant: React.FC<{ t?: number; burn?: number; back?: boolean }> = ({ t = 0, burn = 0, back }) => {
  const W = 210, H = 290, by = H + 40 - burn * 680;
  let edge = ""; const n = 22;
  for (let i = 0; i <= n; i++) { const x = W + 12 - (i * (2 * W + 24)) / n; edge += ` L${x.toFixed(1)},${(by + 26 * Math.sin(i * 1.3 + 2) + 12 * Math.sin(i * 3.1 + t * 2.1) - Math.abs(x) * 0.16).toFixed(1)}`; }
  const body = `M-${W},-${H} L-60,-${H + 4} L90,-${H - 2} L${W},-${H} L${W + 3},-60 L${W - 2},120 L${W},${H} L40,${H + 3} L-110,${H - 2} L-${W},${H} L-${W + 2},90 L-${W - 2},-100 Z`;
  return (
    <g>
      <clipPath id="wburn"><path d={`M-400,-500 L400,-500 L400,${by - 40}${edge} L-400,${by - 40} Z`} /></clipPath>
      <g clipPath={burn > 0 ? "url(#wburn)" : undefined}>
        <Vol d={body} c={C.paper} dp={9} sh={0.05} line={2}>
          <path d="M-210,-95 L210,-90 M-210,100 L210,96" stroke="#8d6f3c" strokeWidth={5} opacity={0.28} /><path d="M-210,-100 L210,-95 M-210,95 L210,91" stroke="#fff" strokeWidth={4} opacity={0.4} />
          {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={-190 + rnd(i + 3) * 380} cy={-260 + rnd(i + 8) * 520} rx={26 + rnd(i) * 40} ry={18 + rnd(i + 5) * 26} fill="#b98d45" opacity={0.13} />)}
        </Vol>
        {!back && <g>
          <g stroke="#2B170B" strokeWidth={2.6} fill="none" opacity={0.78}>{[-238, -212, -186, -2, 26, 54, 82, 110].map((y, i) => <path key={y} d={scrib(y, -172, i === 2 ? 60 : i === 7 ? -10 : 172, i * 31)} />)}</g>
          <text x={0} y={-72} textAnchor="middle" fontFamily="FellI" fontSize={84} fill="#1d0e06" textLength={352} lengthAdjust="spacingAndGlyphs">Kateryn Parr</text>
          <path d="M-168,-42 C-60,-58 90,-24 176,-54 C120,-26 30,-26 -30,-38" stroke="#1d0e06" strokeWidth={4} fill="none" strokeLinecap="round" />
          <text x={-52} y={206} textAnchor="middle" fontFamily="FellI" fontSize={74} fill="#1d0e06" transform="rotate(-5 -52 206)">Henry R.</text>
          <path d="M-170,228 C-100,206 -10,238 46,204 C10,238 -60,246 -96,232" stroke="#1d0e06" strokeWidth={3.6} fill="none" strokeLinecap="round" />
          <path d="M112,206 L96,292 L118,276 L134,296 L132,206 Z M124,206 L150,288 L160,268 L180,276 L142,206 Z" fill="#7E1420" stroke="#3d070c" strokeWidth={2} />
          <Vol d="M80,196 C76,166 100,150 126,150 C156,148 176,170 174,198 C176,226 152,244 126,242 C100,244 78,224 80,196 Z" c="#A81E2C" dp={5} /><circle cx={127} cy={196} r={29} fill="none" stroke="#5d0c15" strokeWidth={4} /><path d="M112,206 L112,186 L120,196 L127,180 L134,196 L142,186 L142,206 Z" fill="#5d0c15" />
        </g>}
        {burn > 0 && by > -H && <><path d={`M${W + 12},${by - 40}${edge}`} stroke="#120603" strokeWidth={64} fill="none" opacity={0.55} /><path d={`M${W + 12},${by - 40}${edge}`} stroke="#0a0302" strokeWidth={26} fill="none" opacity={0.85} /></>}
      </g>
      {burn > 0.01 && by > -H - 20 && <g>
        <path d={`M${W + 2},${by}${edge}`} stroke="#FF8A24" strokeWidth={7} fill="none" opacity={0.95} />
        <path d={`M${W + 2},${by}${edge}`} stroke="#FFC24A" strokeWidth={46} fill="none" opacity={0.5} filter="url(#b7)" />
        {[0, 1, 2].map((q) => <path key={q} fill={["#E8501A", "#FF9A2E", "#FFE9A0"][q]} opacity={[0.88, 0.92, 0.95][q]} d={Array.from({ length: 15 }, (_, i) => flame(-W - 6 + i * 30.6 + 9 * (rnd(i + q) - 0.5), by + 16 * Math.sin(i * 2.2) - Math.abs(-W + i * 30) * 0.16 + 26 - q * 3, (30 - q * 7) * (0.8 + 0.5 * rnd(i + 3)), (150 - q * 44) * (0.55 + 0.35 * Math.sin(t * 8 + i * 1.9) + 0.4 * rnd(i)), 24 * Math.sin(t * 7 + i * 2.7))).join(" ")} />)}
      </g>}
    </g>
  );
};
/* one tongue of fire: base centre (x, y), half width w, height h, tip swings by s */
const flame = (x: number, y: number, w: number, h: number, s: number) => `M${x - w * 0.55},${y} C${x - w * 1.5},${y - h * 0.32} ${x - w * 0.2 + s * 0.3},${y - h * 0.5} ${x - w * 0.35 + s},${y - h} C${x + w * 0.5 + s * 0.8},${y - h * 0.72} ${x + w * 0.5 + s * 0.2},${y - h * 0.58} ${x + w * 0.95},${y - h * 0.4} C${x + w * 1.35},${y - h * 0.2} ${x + w * 0.9},${y - h * 0.02} ${x + w * 0.5},${y} Q${x},${y + w * 0.5} ${x - w * 0.55},${y} Z`;
export const Shears: React.FC<{ a: number }> = ({ a }) => (
  <g>{[-1, 1].map((s) => <g key={s} transform={`rotate(${s * a})`}><path d={`M${s * 3},0 L${s * 16},-60 L${s * 5},-330 L${-s * 9},-90 Z`} fill="url(#steelG)" stroke="#23282c" strokeWidth={3} strokeLinejoin="round" /><path d={`M${-s * 2},0 C${-s * 18},40 ${-s * 60},50 ${-s * 58},92 C${-s * 52},126 ${-s * 12},112 ${-s * 6},70 Z`} fill="none" stroke="#7d6a3a" strokeWidth={15} /><path d={`M${-s * 2},0 C${-s * 18},40 ${-s * 60},50 ${-s * 58},92 C${-s * 52},126 ${-s * 12},112 ${-s * 6},70 Z`} fill="none" stroke="url(#goldG)" strokeWidth={10} /></g>)}<circle r={9} fill="url(#goldG)" stroke="#3d2408" strokeWidth={2} /></g>
);
/* the headsman's axe, held at (0,0); the butt of the shaft is 540 below the hand */
export const Axe: React.FC<{ gl?: number }> = ({ gl = 0 }) => (
  <g>
    <Vol d={rr(-13, -470, 26, 1010, 8)} c="#6B4122" pat="grain" po={1} dp={4} />
    {[-60, -36, -12, 12, 36].map((y) => <path key={y} d={`M-14,${y} L14,${y + 12}`} stroke="#2a160b" strokeWidth={9} />)}
    <Vol d="M-20,-448 L20,-448 L22,-268 L-20,-268 Z" c="#5b636b" dp={5} />
    <path d="M18,-440 C60,-430 96,-470 122,-540 C214,-470 232,-250 146,-150 C112,-216 70,-262 20,-278 Z" fill="url(#steelG)" stroke="#1c2125" strokeWidth={4} strokeLinejoin="round" />
    <path d="M122,-540 C214,-470 232,-250 146,-150 C178,-250 176,-436 122,-540 Z" fill="#EDF2F5" stroke="#5b636b" strokeWidth={2} />
    <path d="M-20,-410 L-74,-386 L-74,-330 L-20,-306 Z" fill="url(#steelG)" stroke="#1c2125" strokeWidth={4} />
    <path d="M44,-400 C70,-396 92,-404 108,-420 M44,-318 C76,-306 100,-290 118,-262" stroke="#3c4248" strokeWidth={4} fill="none" />
    {gl > 0 && <g opacity={gl}><circle cx={196} cy={-330} r={150} fill="url(#glow)" /><path d="M196,-440 L204,-338 L290,-330 L204,-322 L196,-220 L188,-322 L102,-330 L188,-338 Z" fill="#fff" /></g>}
  </g>
);
export const Candle: React.FC<{ t: number; h?: number; stick?: boolean }> = ({ t, h = 120, stick = true }) => {
  const k = 1 + 0.08 * Math.sin(t * 9) + 0.05 * Math.sin(t * 17 + 1), sw = 3 * Math.sin(t * 6);
  return (
    <g>
      <circle cx={0} cy={-h - 40} r={420 * k} fill="url(#glow)" opacity={0.75} />
      <Vol d={rr(-15, -h, 30, h, 5)} c="#EFE3C2" dp={4} /><path d={`M0,${-h} V${-h - 12}`} stroke="#1c0f08" strokeWidth={3} />
      <path d={`M-13,${-h - 16} C-17,${-h - 40} ${sw},${-h - 56 * k} ${sw * 1.6},${-h - 84 * k} C${sw + 6},${-h - 56} 17,${-h - 40} 13,${-h - 16} Q0,${-h - 4} -13,${-h - 16} Z`} fill="#FFAE3B" /><path d={`M-6,${-h - 16} C-8,${-h - 32} ${sw * 0.6},${-h - 40} ${sw},${-h - 56} C8,${-h - 36} 8,${-h - 28} 6,${-h - 16} Z`} fill="#FFF3C0" />
      {stick && <><Vol d={rr(-30, -8, 60, 16, 7)} c="#B98235" dp={4} /><Vol d={limb(74, 9, 17, 12)} c="#B98235" dp={3} /><Vol d={ell(0, 88, 64, 20)} c="#B98235" dp={5} /></>}
    </g>
  );
};

/* ---------- picture frames ---------- */
export const Frame: React.FC<{ x: number; y: number; w: number; h: number; id: string; bg?: string; r?: number; flip?: number; hang?: number; children?: React.ReactNode; plate?: React.ReactNode }> = ({ x, y, w, h, id, bg = "#2C3A2C", r = 0, flip = 0, hang = 150, children, plate }) => {
  const b = Math.min(w, h) * 0.13, sx = Math.cos(flip * Math.PI), back = sx < 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d={`M${-w * 0.3},${-h / 2} L0,${-h / 2 - hang} L${w * 0.3},${-h / 2}`} fill="none" stroke="#8a6a35" strokeWidth={5} />
      <circle cx={0} cy={-h / 2 - hang} r={11} fill="url(#goldG)" />
      <g transform={`scale(${Math.abs(sx) < 0.02 ? 0.02 : sx} 1)`}>
        <rect x={-w / 2 - b + 16} y={-h / 2 - b + 24} width={w + 2 * b} height={h + 2 * b} rx={8} fill="#000" opacity={0.42} />
        {back ? (
          <g><Vol d={rr(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, 6)} c={C.wood} pat="grain" po={1} dp={8} /><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#A98C5F" stroke="#3a2412" strokeWidth={4} /><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="url(#weave)" opacity={0.9} /><path d={`M0,${-h / 2} V${h / 2} M${-w / 2},0 H${w / 2}`} stroke={C.wood} strokeWidth={w * 0.09} /></g>
        ) : (
          <g>
            <Vol d={rr(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, 6)} c="#B98235" dp={7} />
            {[0, 1].map((k) => <rect key={k} x={-w / 2 - b * (0.8 - k * 0.5)} y={-h / 2 - b * (0.8 - k * 0.5)} width={w + 2 * b * (0.8 - k * 0.5)} height={h + 2 * b * (0.8 - k * 0.5)} fill="none" stroke={k ? "#5d3a10" : "#F3D58F"} strokeWidth={k ? 5 : 3.5} />)}
            <g fill="#F0CF86" stroke="#5d3a10" strokeWidth={1.4}>{[-1, 1].map((s) => <g key={s}>{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={lerp(-w / 2, w / 2, (i + 0.5) / 9)} cy={s * (h / 2 + b * 0.54)} rx={w / 26} ry={b * 0.15} />)}{Array.from({ length: 12 }, (_, i) => <ellipse key={`v${i}`} cy={lerp(-h / 2, h / 2, (i + 0.5) / 12)} cx={s * (w / 2 + b * 0.54)} ry={h / 34} rx={b * 0.15} />)}</g>)}</g>
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, c], i) => <Gem key={i} x={a * (w / 2 + b * 0.52)} y={c * (h / 2 + b * 0.52)} r={b * 0.27} c="#D8A94F" />)}
            <clipPath id={`fr-${id}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
            <g clipPath={`url(#fr-${id})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} /><circle cx={-w * 0.1} cy={-h * 0.12} r={w * 0.62} fill="#fff" opacity={0.07} />{children}<rect x={-w / 2} y={-h / 2} width={w} height={26} fill="#000" opacity={0.3} /><rect x={-w / 2} y={-h / 2} width={18} height={h} fill="#000" opacity={0.25} /></g>
            {plate}
          </g>
        )}
      </g>
    </g>
  );
};
/* the six wives, in order */
export const WIVES: Pick<QP, "gown" | "hair" | "hood" | "under" | "iris">[] = [
  { gown: "#4A2438", hair: "#7a4520", hood: "gable", under: "#B08A4A", iris: "#5F7E8C" },
  { gown: "#2A2530", hair: "#33201a", hood: "french", under: "#8E1F2B", iris: "#4a3018" },
  { gown: "#7E2A26", hair: "#b98a50", hood: "gable", under: "#C9B07A", iris: "#5F7E8C" },
  { gown: "#A8642A", hair: "#8a5a34", hood: "caul", under: "#8E1F2B", iris: "#5a4630" },
  { gown: "#6D3B66", hair: "#a5552a", hood: "french", under: "#C9A25E", iris: "#5a4630" },
  { gown: C.emerald, hair: C.auburn, hood: "french", under: C.gold, iris: "#6B7F4C" },
];
/* a wife painted inside a frame of height h; `drop` 0..1 lets the head fall out of the picture */
export const Bust: React.FC<{ i: number; h: number; f?: F; drop?: number; gray?: number }> = ({ i, h, f = {}, drop = 0, gray = 0 }) => {
  const s = h / 780, w = WIVES[i], y0 = -h * 0.06 + 930 * s;
  return (
    <g>
      <g transform={`translate(0 ${y0}) scale(${s})`}>
        <Queen f={f} {...w} noHead={drop > 0 ? 1 : 0} bust />
        {drop > 0 && <><path d={ell(0, -950, 122, 150)} fill="#0d0603" /><path d={ell(0, -950, 122, 150)} fill="none" stroke="#E9D6AC" strokeWidth={7} strokeDasharray="16 9" /><g transform={`translate(${46 * drop} ${-930 + 900 * drop * drop}) rotate(${58 * drop})`}><QueenHead f={{ ...f, wide: 0.6, brow: 1, open: 0.25 }} gown={w.gown} hair={w.hair} hood={w.hood} iris={w.iris} /></g></>}
      </g>
      {gray > 0 && <rect x={-h} y={-h} width={2 * h} height={2 * h} fill="#171310" opacity={0.6 * gray} />}
    </g>
  );
};
export const Ribbon: React.FC<{ w: number; h: number; k: number }> = ({ w, h, k }) => k <= 0 ? null : <g opacity={cl(k * 3)}><path d={`M${w / 2 + 40},${h / 2 - 170} L${w / 2 - 190},${h / 2 + 60}`} stroke="#0c0808" strokeWidth={46} strokeDasharray={340} strokeDashoffset={340 * (1 - k)} /><path d={`M${w / 2 + 40},${h / 2 - 170} L${w / 2 - 190},${h / 2 + 60}`} stroke="#4a4040" strokeWidth={3} strokeDasharray={340} strokeDashoffset={340 * (1 - k)} transform="translate(-13 -13)" /></g>;

/* ---------- architecture ---------- */
export const Wall: React.FC<{ off: number; c?: string; x0?: number; x1?: number; wains?: number; top?: number; blur?: 0 | 3 | 7; children?: React.ReactNode }> = ({ off, c = WALL, x0 = -1800, x1 = 2900, wains = 520, top = -1900, blur = 0, children }) => (
  <><Pl off={off} blur={blur}>
    <rect x={x0} y={top} width={x1 - x0} height={FY - top} fill={c} /><rect x={x0} y={top} width={x1 - x0} height={FY - top} fill="url(#damask)" opacity={0.17} />
    {wains > 0 && <g><rect x={x0} y={FY - wains} width={x1 - x0} height={wains} fill={C.wood} /><rect x={x0} y={FY - wains} width={x1 - x0} height={wains} fill="url(#grain)" />
      {Array.from({ length: Math.ceil((x1 - x0) / 230) }, (_, i) => <g key={i}><rect x={x0 + i * 230 + 22} y={FY - wains + 60} width={186} height={wains - 130} fill="#000" opacity={0.26} /><rect x={x0 + i * 230 + 30} y={FY - wains + 70} width={176} height={wains - 148} fill={shade(C.wood, 0.05)} />{[48, 82, 116, 150, 184].map((x) => <path key={x} d={`M${x0 + i * 230 + x + 2},${FY - wains + 84} v${wains - 176}`} stroke="#24120a" strokeWidth={6} opacity={0.5} />)}</g>)}
      <rect x={x0} y={FY - wains - 26} width={x1 - x0} height={40} fill="#7A4A28" /><rect x={x0} y={FY - wains - 26} width={x1 - x0} height={7} fill="#C08A4C" opacity={0.7} /><rect x={x0} y={FY - 46} width={x1 - x0} height={46} fill="#2b160b" /></g>}
    {children}
  </Pl><Pool /></>
);
export const WIN = { x: 380, y: -760, w: 1060, h: 1230 };
/* the big leaded window used by the day room and the night chamber (same place in both: the camera hides the cut in it) */
export const Window: React.FC<{ night: number }> = ({ night }) => {
  const { x, y, w, h } = WIN;
  return (
    <g>
      <rect x={x - 50} y={y - 50} width={w + 100} height={h + 100} fill="#A98F68" /><rect x={x - 50} y={y - 50} width={w + 100} height={h + 100} fill="#160a04" opacity={0.25 + night * 0.45} />
      <rect x={x} y={y} width={w} height={h} fill="url(#skyD)" /><rect x={x} y={y} width={w} height={h} fill="url(#skyN)" opacity={night} />
      <g opacity={night}><circle cx={x + 300} cy={y + 330} r={78} fill="#F3EBCB" /><circle cx={x + 334} cy={y + 312} r={70} fill="#25304a" opacity={0.92} />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={x + rnd(i) * w} cy={y + rnd(i + 40) * h * 0.8} r={2 + rnd(i + 9) * 3.4} fill="#F4EBCF" opacity={0.8} />)}</g>
      <path d={`M${x},${y + h - 170} C${x + 180},${y + h - 300} ${x + 330},${y + h - 200} ${x + 480},${y + h - 260} C${x + 700},${y + h - 340} ${x + 860},${y + h - 180} ${x + w},${y + h - 280} L${x + w},${y + h} L${x},${y + h} Z`} fill={night > 0.5 ? "#0e1522" : "#8A9A62"} opacity={0.85} />
      <rect x={x} y={y} width={w} height={h} fill="url(#lead)" opacity={0.85} />
      {[1, 2].map((i) => <rect key={i} x={x + (w * i) / 3 - 19} y={y} width={38} height={h} fill={night > 0.5 ? "#4d3f30" : "#B39A72"} stroke="#1b120a" strokeWidth={3} />)}
      {[1, 2].map((i) => <rect key={i} x={x} y={y + (h * i) / 3 - 17} width={w} height={34} fill={night > 0.5 ? "#4d3f30" : "#B39A72"} stroke="#1b120a" strokeWidth={3} />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M${x + (w * i) / 3},${y + 220} V${y} H${x + (w * (i + 1)) / 3} V${y + 220} C${x + (w * (i + 1)) / 3 - 20},${y + 90} ${x + (w * (i + 0.5)) / 3 + 40},${y + 30} ${x + (w * (i + 0.5)) / 3},${y + 10} C${x + (w * (i + 0.5)) / 3 - 40},${y + 30} ${x + (w * i) / 3 + 20},${y + 90} ${x + (w * i) / 3},${y + 220} Z`} fill={night > 0.5 ? "#4d3f30" : "#B39A72"} stroke="#1b120a" strokeWidth={3} />)}
    </g>
  );
};
/* a long gallery in true perspective: tiled floor, panelled left wall, windows on the right */
export const Corridor: React.FC<{ night?: number; far?: number }> = ({ night = 0, far = 4.2 }) => {
  const xl = -230, xr = 1310, yt = -260, N = 9, dz = (far + 0.6) / N;
  const cam = useCam(), near = 0.08 - 1 / cam.z;
  const cells: React.ReactNode[] = [];
  for (let i = N - 1; i >= 0; i--) {
    const a = Math.max(-0.6 + i * dz, near), b = -0.6 + (i + 1) * dz;
    if (b <= a) continue;
    const at = (u: number) => lerp(a, b, u), sh = cl(0.16 + i * 0.055, 0, 0.7);
    cells.push(<g key={i}>
      <Poly p={[[xl, yt, a], [xl, yt, b], [xl, FY, b], [xl, FY, a]]} f="#6B3A24" /><Poly p={[[xl, yt + 130, at(0.12)], [xl, yt + 130, at(0.88)], [xl, 760, at(0.88)], [xl, 760, at(0.12)]]} f="#7E4730" st="#2b150b" sw={2} />
      {i % 2 === 0 && <><Poly p={[[xl + 6, 60, at(0.22)], [xl + 6, 60, at(0.78)], [xl + 6, 640, at(0.78)], [xl + 6, 640, at(0.22)]]} f="#B98235" st="#3d2408" sw={2} /><Poly p={[[xl + 8, 110, at(0.29)], [xl + 8, 110, at(0.71)], [xl + 8, 590, at(0.71)], [xl + 8, 590, at(0.29)]]} f="#26302a" /></>}
      <Poly p={[[xl, 850, a], [xl, 850, b], [xl, FY, b], [xl, FY, a]]} f={C.wood} /><Poly p={[[xl, 920, at(0.12)], [xl, 920, at(0.88)], [xl, 1540, at(0.88)], [xl, 1540, at(0.12)]]} f="#4a2a18" st="#24120a" sw={2} />
      <Poly p={[[xr, yt, a], [xr, yt, b], [xr, FY, b], [xr, FY, a]]} f="#7A4B30" /><Poly p={[[xr, 930, at(0.1)], [xr, 930, at(0.9)], [xr, 1550, at(0.9)], [xr, 1550, at(0.1)]]} f="#4a2a18" st="#24120a" sw={2} />
      <Poly p={[[xr, -90, at(0.16)], [xr, -90, at(0.84)], [xr, 820, at(0.84)], [xr, 820, at(0.16)]]} f={night > 0.5 ? "#2A3650" : "#E9D8A6"} st="#2b1a0d" sw={4} />
      {[0.33, 0.5, 0.67].map((u) => <Poly key={u} p={[[xr, -90, at(u - 0.012)], [xr, -90, at(u + 0.012)], [xr, 820, at(u + 0.012)], [xr, 820, at(u - 0.012)]]} f="#3a2413" />)}{[140, 370, 600].map((y) => <Poly key={y} p={[[xr, y - 9, at(0.16)], [xr, y - 9, at(0.84)], [xr, y + 9, at(0.84)], [xr, y + 9, at(0.16)]]} f="#3a2413" />)}
      <Poly p={[[xl, yt, a], [xr, yt, a], [xr, yt, b], [xl, yt, b]]} f="#3E2415" /><Poly p={[[xl, yt, a], [xr, yt, a], [xr, yt, at(0.16)], [xl, yt, at(0.16)]]} f="#6b4224" />
      {night < 0.5 && <Poly p={[[xr - 60, FY, at(0.16)], [xr - 60, FY, at(0.84)], [xr - 620, FY, at(0.95)], [xr - 620, FY, at(0.27)]]} f="#FFE2A0" o={0.17} />}
      <Poly p={[[xl, yt, a], [xl, yt, b], [xl, FY, b], [xl, FY, a]]} f="#0a0402" o={sh} /><Poly p={[[xr, yt, a], [xr, yt, b], [xr, FY, b], [xr, FY, a]]} f="#0a0402" o={sh * 0.8} /><Poly p={[[xl, yt, a], [xr, yt, a], [xr, yt, b], [xl, yt, b]]} f="#0a0402" o={sh} />
    </g>);
  }
  return (
    <g>
      <Poly p={[[xl, yt, far], [xr, yt, far], [xr, FY, far], [xl, FY, far]]} f="#3d2113" /><Poly p={[[300, 300, far], [780, 300, far], [780, FY, far], [300, FY, far]]} f="#1b0d06" st="#B98235" sw={3} />
      <Floor x0={xl} x1={xr} o1={far} step={154} dz={0.14} />
      {cells}
      {night > 0 && <rect width={SW} height={SH} fill="#060a18" opacity={0.32 * night} />}<Pool />
    </g>
  );
};
export const Tapestry: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} fill="#7A2A1E" stroke="#2b120a" strokeWidth={5} /><rect x={22} y={22} width={w - 44} height={h - 44} fill="none" stroke="url(#goldG)" strokeWidth={12} /><rect x={48} y={48} width={w - 96} height={h - 96} fill="#3B4A33" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${80 + (i * (w - 160)) / 8},${h - 60} C${70 + (i * (w - 160)) / 8 + rnd(i) * 60},${h * 0.6} ${60 + (i * (w - 160)) / 8},${h * 0.4} ${90 + (i * (w - 160)) / 8 - rnd(i) * 50},${h * 0.16}`} stroke="#5d4526" strokeWidth={9} fill="none" />)}
    {Array.from({ length: 90 }, (_, i) => <ellipse key={i} cx={66 + rnd(i) * (w - 132)} cy={66 + rnd(i + 99) * (h * 0.72)} rx={17} ry={8} transform={`rotate(${rnd(i + 5) * 180} ${66 + rnd(i) * (w - 132)} ${66 + rnd(i + 99) * (h * 0.72)})`} fill={["#6B7D45", "#51683C", "#8B8A4B", "#C08A3E"][i % 4]} />)}
    {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={70 + rnd(i + 7) * (w - 140)} cy={80 + rnd(i + 57) * (h * 0.7)} r={10} fill={i % 2 ? "#B5402F" : "#E3BE6B"} />)}
    <rect width={w} height={h} fill="url(#weave)" />
  </g>
);
export const Book: React.FC = () => (
  <g>
    <Vol d="M-250,20 L250,20 L268,64 L-268,64 Z" c="#6E1C22" dp={5} />
    {[-1, 1].map((s) => <g key={s}><Vol d={`M0,-150 C${s * 70},-186 ${s * 170},-176 ${s * 232},-150 L${s * 250},36 C${s * 180},14 ${s * 70},8 0,44 Z`} c="#EBDCB6" dp={6} sh={0.06} lx={s > 0 ? 1 : 0.2} /><g stroke="#3a2412" strokeWidth={3.4} opacity={0.7}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${s * (32 + i)},${-136 + i * 17} L${s * (206 + i * 2 - (i % 3) * 16)},${-140 + i * 17}`} />)}</g><rect x={s > 0 ? 36 : -92} y={-138} width={54} height={50} fill={s > 0 ? "#A3182A" : "#1E5E74"} stroke="url(#goldG)" strokeWidth={5} /></g>)}
    <path d="M0,-150 V44" stroke="#8b6b3a" strokeWidth={5} /><path d="M10,-150 C18,-40 6,40 22,120" stroke="#A3182A" strokeWidth={12} fill="none" />
  </g>
);

/* ---------- foreground wipes (screen space) ---------- */
export const Curtain: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={0} y={-20} width={1500} height={SH + 40} fill="#5B1620" />
    <rect x={0} y={-20} width={1500} height={SH + 40} fill="url(#damask)" opacity={0.12} />
    {Array.from({ length: 13 }, (_, i) => <g key={i}><rect x={i * 118} y={-20} width={54} height={SH + 40} fill="#1a0308" opacity={0.42} /><rect x={i * 118 + 18} y={-20} width={20} height={SH + 40} fill="#1a0308" opacity={0.4} /><rect x={i * 118 + 78} y={-20} width={18} height={SH + 40} fill="#ff9d86" opacity={0.12} /></g>)}
    {[0, 1500].map((X) => <g key={X}><rect x={X - 75} y={-20} width={150} height={SH + 40} fill={C.fur} /><Tufts pts={[[X, -40], [X, SH]]} w={170} c={C.fur} n={330} len={120} dir={[0.1, 1]} seed={X + 3} sw={9} /></g>)}
  </g>
);
export const Pillar: React.FC<{ x: number; w?: number; t: number }> = ({ x, w = 1500, t }) => (
  <g transform={`translate(${x} 0)`}>
    <rect y={-20} width={w} height={SH + 40} fill="#2A150B" /><rect y={-20} width={w} height={SH + 40} fill="url(#grain)" />
    {[0, w - 90].map((X) => <g key={X}><rect x={X} y={-20} width={90} height={SH + 40} fill="#5E3820" /><rect x={X + 12} y={-20} width={10} height={SH + 40} fill="#C08A4C" opacity={0.5} /><rect x={X + 60} y={-20} width={20} height={SH + 40} fill="#000" opacity={0.35} /></g>)}
    <g transform={`translate(${w / 2} 1060) scale(1.5)`}><Candle t={t} /></g>
  </g>
);
/* two heavy doors that shut (k 0→1) and open again (1→0) */
export const Doors: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : <g>{[0, 1].map((s) => <g key={s} transform={`translate(${s ? 540 + (1 - k) * 600 : -(1 - k) * 600} 0)`}>
  <rect y={-20} width={542} height={SH + 40} fill={C.wood} /><rect y={-20} width={542} height={SH + 40} fill="url(#grain)" />
  {[100, 700, 1300].map((y) => <g key={y}><rect x={60} y={y} width={420} height={500} fill="#24120a" opacity={0.6} /><rect x={78} y={y + 18} width={384} height={464} fill="#6B4226" /><rect x={78} y={y + 18} width={384} height={464} fill="url(#grain)" /><path d={`M270,${y + 50} L430,${y + 250} L270,${y + 450} L110,${y + 250} Z`} fill="none" stroke="#2b160b" strokeWidth={14} /><path d={`M270,${y + 50} L430,${y + 250} L270,${y + 450} L110,${y + 250} Z`} fill="none" stroke="#A8713C" strokeWidth={4} /></g>)}
  <rect x={s ? 0 : 520} y={-20} width={22} height={SH + 40} fill="#160a04" opacity={0.7} /><circle cx={s ? 62 : 480} cy={980} r={44} fill="none" stroke="#6d4615" strokeWidth={20} /><circle cx={s ? 62 : 480} cy={980} r={44} fill="none" stroke="url(#goldG)" strokeWidth={13} />
</g>)}</g>;

/* ---------- the viewer's own hands holding the warrant (first person), centred on the paper ---------- */
export const PovHands: React.FC<{ spread?: number; children?: React.ReactNode }> = ({ spread = 215, children }) => (
  <g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * (spread + 34)} 150) scale(${s} 1)`}>
        <g transform="rotate(-14)"><Vol d={limb(620, 62, 92, 130)} c="#EFE6D2" dp={10}>{[-60, -20, 20, 60].map((x) => <path key={x} d={`M${x * 0.6},60 L${x * 1.5},620`} stroke="#b3a27d" strokeWidth={4} />)}</Vol><Vol d="M-120,300 C-60,262 60,262 120,300 C190,420 220,600 230,760 L-230,760 C-220,600 -190,420 -120,300 Z" c={C.gold} pat="brocade" po={0.5} dp={14} /><path d="M-120,300 C-60,262 60,262 120,300" stroke="url(#goldG)" strokeWidth={20} fill="none" /></g>
        <Vol d="M-96,40 C-104,-40 -70,-92 -20,-96 C34,-96 66,-50 62,30 C58,120 40,170 10,196 L-70,196 C-92,150 -96,96 -96,40 Z" c={C.skin} dp={8} sh={0.07} />
      </g>
    ))}
    {children}
    {[-1, 1].map((s) => <g key={s} transform={`translate(${s * (spread + 26)} 96) scale(${s} 1) rotate(112)`}><Vol d={limb(104, 30, 29, 21)} c={C.skin} dp={6} sh={0.07} /><path d="M-13,88 Q0,72 13,88 L12,112 Q0,122 -12,112 Z" fill="#F3D3BC" stroke={shade(C.skin, -0.4)} strokeWidth={2} /></g>)}
  </g>
);
export const Hedge: React.FC<{ x0: number; x1: number; y: number; h: number; seed?: number; roses?: boolean }> = ({ x0, x1, y, h, seed = 1, roses }) => {
  const n = Math.round((x1 - x0) / 34);
  const L = ["", "", ""];
  for (let i = 0; i < n * 5; i++) { const x = lerp(x0, x1, rnd(seed + i)), yy = y - h + rnd(seed + i * 2.3) * h, r = 13 + rnd(seed + i * 1.9) * 13; L[i % 3] += `M${(x - r).toFixed(0)},${yy.toFixed(0)} q${r.toFixed(0)},${(-r).toFixed(0)} ${(2 * r).toFixed(0)},0 q${(-r).toFixed(0)},${r.toFixed(0)} ${(-2 * r).toFixed(0)},0 Z `; }
  return <g><rect x={x0} y={y - h} width={x1 - x0} height={h + 60} rx={20} fill="#2E4426" /><path d={L[0]} fill="#233820" /><path d={L[1]} fill="#56743A" /><path d={L[2]} fill="#3F5C2E" />{roses && Array.from({ length: Math.round(n / 2.4) }, (_, i) => { const x = lerp(x0, x1, (i + rnd(i)) / (n / 2.4)), yy = y - h * (0.2 + 0.75 * rnd(i + 33)); return <g key={i} transform={`translate(${x} ${yy})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={13 * Math.cos((a * Math.PI) / 180)} cy={13 * Math.sin((a * Math.PI) / 180)} r={12} fill={i % 3 ? "#A81E2C" : "#F1E4D0"} stroke="#3d070c" strokeWidth={1.4} />)}<circle r={9} fill={i % 3 ? "#F1E4D0" : "#E0B45A"} /></g>; })}</g>;
};
export const Palace: React.FC = () => (
  <g>
    <rect x={-900} y={760} width={2900} height={760} fill="#A65F43" /><rect x={-900} y={760} width={2900} height={760} fill="url(#weave)" opacity={0.7} />
    {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 100} y={716} width={58} height={48} fill="#C9A77C" />)}
    {[-560, 100, 700, 1360].map((x, k) => <g key={x}><rect x={x} y={k % 3 ? 380 : 540} width={230} height={1140} fill="#9A553B" stroke="#5f3322" strokeWidth={5} />{[0, 1, 2, 3].map((i) => <rect key={i} x={x - 10 + i * 66} y={(k % 3 ? 380 : 540) - 44} width={42} height={48} fill="#C9A77C" />)}<path d={`M${x + 20},${k % 3 ? 340 : 500} L${x + 36},${k % 3 ? 200 : 360} L${x + 52},${k % 3 ? 340 : 500} Z M${x + 178},${k % 3 ? 340 : 500} L${x + 194},${k % 3 ? 200 : 360} L${x + 210},${k % 3 ? 340 : 500} Z`} fill="#C9A77C" />{[0, 1, 2].map((i) => <rect key={`w${i}`} x={x + 80} y={(k % 3 ? 440 : 600) + i * 190} width={70} height={116} fill="#4a4a3a" stroke="#D9BE90" strokeWidth={10} />)}</g>)}
    {Array.from({ length: 14 }, (_, i) => <rect key={`n${i}`} x={-820 + i * 196} y={900} width={80} height={150} fill="#4a4a3a" stroke="#D9BE90" strokeWidth={10} />)}
    <rect x={-900} y={200} width={2900} height={1400} fill="#E8D3A0" opacity={0.3} />
  </g>
);
