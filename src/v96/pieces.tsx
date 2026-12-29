import React from "react";
import { FA_T, LINE, Pic, cl, goldText } from "./base";

// v96 · polished chess pieces: the men of the harems are gold pawns with a moustache, the women ivory queens.
// Local units: a pawn is 122 high, a tall piece 170; origin = middle of the base.
type Mat = "gold" | "ivory" | "brick" | "dark";
const M: Record<Mat, { c: string[]; h: string[]; e: string }> = {
  gold: { c: ["#6b3d10", "#C98A3F", "#FFEDC4", "#F2B860", "#A8692A", "#5a320c"], h: ["#FFF7E0", "#F6C672", "#B87530", "#5a320c"], e: "#4a2809" },
  ivory: { c: ["#8a7250", "#DCC9A4", "#FFFFFF", "#F6EAD0", "#BFA67C", "#7a6240"], h: ["#FFFFFF", "#FBF1DC", "#D2BC94", "#7f6844"], e: "#6b5434" },
  brick: { c: ["#3f120a", "#9a3c22", "#F0A083", "#C4583A", "#7a2a17", "#320d07"], h: ["#FFD2BF", "#D0643F", "#8a321d", "#320d07"], e: "#2a0a05" },
  dark: { c: ["#140c07", "#4a3320", "#A98A62", "#5d432b", "#2c1c10", "#0f0804"], h: ["#D8BE94", "#6d5034", "#33210f", "#0f0804"], e: "#0a0502" },
};
const mats = Object.keys(M) as Mat[];
const body = (m: Mat, tall: boolean) => {
  const p = { fill: `url(#c-${m})`, stroke: M[m].e, strokeWidth: 1.1, strokeLinejoin: "round" as const };
  return (
    <g>
      <ellipse cx={5} cy={3} rx={50} ry={11} fill="url(#sh96)" />
      <path d="M-33,0 Q-36,-9 -27,-13 L27,-13 Q36,-9 33,0 Q0,9 -33,0Z" {...p} />
      <path d="M-26,-13 Q-28,-20 -18,-24 L18,-24 Q28,-20 26,-13 Q0,-8 -26,-13Z" {...p} />
      {tall ? (
        <>
          <path d="M-18,-24 C-13,-52 -9,-78 -10,-114 L10,-114 C9,-78 13,-52 18,-24 Q0,-19 -18,-24Z" {...p} />
          <ellipse cx={0} cy={-116} rx={23} ry={6} {...p} /><ellipse cx={0} cy={-123} rx={15} ry={4.2} {...p} />
        </>
      ) : (
        <>
          <path d="M-16,-24 C-12,-46 -8,-58 -8,-74 L8,-74 C8,-58 12,-46 16,-24 Q0,-20 -16,-24Z" {...p} />
          <ellipse cx={0} cy={-76} rx={19} ry={5.5} {...p} /><ellipse cx={0} cy={-82} rx={12} ry={3.6} {...p} />
        </>
      )}
    </g>
  );
};
const DRESS = [["#8c2f3f", "#D9778A", "#5e1a28"], ["#2f5d56", "#7FB8A8", "#183a35"], ["#6d3f7c", "#B98BC9", "#41224c"], ["#a4552a", "#EBA06A", "#6a2f12"]];
/** put once on the page: gradients + shared shapes */
export const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <linearGradient id="g96" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE2A6" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#A8692A" /></linearGradient>
      <linearGradient id="vel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9c3526" /><stop offset="1" stopColor="#471009" /></linearGradient>
      <linearGradient id="drape" x1="0" y1="0" x2="1" y2="0">{[0, 1, 2, 3, 4, 5, 6].map((i) => <stop key={i} offset={i / 6} stopColor={i % 2 ? "#a23a28" : "#54140c"} />)}</linearGradient>
      <radialGradient id="sh96"><stop offset="0" stopColor="#000" stopOpacity=".62" /><stop offset=".6" stopColor="#000" stopOpacity=".3" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      {mats.map((m) => (
        <React.Fragment key={m}>
          <linearGradient id={`c-${m}`} x1="0" y1="0" x2="1" y2="0">{M[m].c.map((c, i) => <stop key={i} offset={[0, 0.18, 0.36, 0.52, 0.78, 1][i]} stopColor={c} />)}</linearGradient>
          <radialGradient id={`h-${m}`} cx=".5" cy=".5" r=".56" fx=".34" fy=".28">{M[m].h.map((c, i) => <stop key={i} offset={[0, 0.34, 0.76, 1][i]} stopColor={c} />)}</radialGradient>
          <g id={`pw-${m}`}>{body(m, false)}</g>
          <g id={`tl-${m}`}>{body(m, true)}</g>
          <g id={`hd-${m}`}><circle r={20} fill={`url(#h-${m})`} stroke={M[m].e} strokeWidth={1.1} /><ellipse cx={-7} cy={-9} rx={5.5} ry={3.4} transform="rotate(-32 -7 -9)" fill="rgba(255,255,255,.75)" /></g>
        </React.Fragment>
      ))}
      <path id="mus" d="M0,1 C-3,-5 -11,-6 -15,0 C-17,3 -20,2 -21,-1 C-22,6 -14,9 -8,6 C-4,5 -1,4 0,2 C1,4 4,5 8,6 C14,9 22,6 21,-1 C20,2 17,3 15,0 C11,-6 3,-5 0,1Z" fill="#2a1507" stroke="#120802" strokeWidth={0.8} />
      <g id="crn">
        <path d="M-26,12 L-28,-12 L-13,1 L0,-19 L13,1 L28,-12 L26,12 Z" fill="url(#g96)" stroke="#6b3d10" strokeWidth={2} strokeLinejoin="round" />
        <rect x={-27} y={11} width={54} height={10} rx={3} fill="url(#g96)" stroke="#6b3d10" strokeWidth={2} />
        {[[-28, -12], [0, -19], [28, -12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#FFF3D0" stroke="#6b3d10" strokeWidth={1.5} />)}
        <circle cx={0} cy={16} r={3} fill="#D0643F" />
      </g>
      <path id="spk" d="M0,-12 Q1.6,-1.6 12,0 Q1.6,1.6 0,12 Q-1.6,1.6 -12,0 Q-1.6,-1.6 0,-12Z" fill="#FFF6DD" />
      <g id="coin"><circle r={11} fill="url(#h-gold)" stroke="#6b3d10" strokeWidth={1.4} /><circle r={7} fill="none" stroke="#8a5520" strokeWidth={1.2} /></g>
      {DRESS.map((c, i) => (
        <React.Fragment key={i}>
          <linearGradient id={`dr-${i}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={c[2]} /><stop offset=".35" stopColor={c[1]} /><stop offset=".65" stopColor={c[0]} /><stop offset="1" stopColor={c[2]} /></linearGradient>
          <g id={`scarf-${i}`}><path d="M-24,-100 C-28,-131 28,-131 24,-100 C29,-84 23,-72 15,-68 L-15,-68 C-23,-72 -29,-84 -24,-100Z" fill={`url(#dr-${i})`} stroke={c[2]} strokeWidth={1} /></g>
          <g id={`gown-${i}`}>
            <path d="M-10,-77 C-19,-70 -22,-60 -16,-50 C-25,-34 -40,-14 -44,-1 Q0,13 44,-1 C40,-14 25,-34 16,-50 C22,-60 19,-70 10,-77 Q0,-71 -10,-77Z" fill={`url(#dr-${i})`} stroke={c[2]} strokeWidth={1.2} strokeLinejoin="round" />
            <path d="M-8,-46 Q-16,-22 -22,4 M0,-46 L0,7 M8,-46 Q16,-22 22,4" stroke={c[2]} strokeWidth={1.6} fill="none" opacity={0.6} />
            <path d="M-16,-52 Q0,-46 16,-52 L16,-46 Q0,-40 -16,-46Z" fill="url(#g96)" stroke="#6b3d10" strokeWidth={0.8} />
            <path d="M-43,-4 Q0,10 43,-4" fill="none" stroke="#F2C878" strokeWidth={3} strokeDasharray="4 3" />
          </g>
        </React.Fragment>
      ))}
    </defs>
  </svg>
);

export type PieceP = {
  x: number; y: number; s: number; mat?: Mat; tall?: boolean; mus?: number; gown?: number; gownN?: number; crown?: number; rot?: number; op?: number;
  /** the loose moustache: where it is, relative to the face */ fall?: { x: number; y: number; r: number } | null;
  /** the loose head */ head?: { x: number; y: number; r: number } | null; glint?: number;
};
export const Piece: React.FC<PieceP> = ({ x, y, s, mat = "gold", tall, mus = 0, gown, gownN = 0, crown = 0, rot = 0, op = 1, fall, head, glint = 0 }) => {
  if (op <= 0.01) return null;
  const hy = tall ? -142 : -101, g = gown ?? 0, h = head ?? { x: 0, y: 0, r: 0 }, gy = tall ? -40 : 0;
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`} opacity={op}>
      {g > 0.01 && <g transform={`translate(0 ${gy - (1 - g) * 190})`} opacity={cl(g * 3)}><use href={`#scarf-${gownN}`} /></g>}
      <use href={`#${tall ? "tl" : "pw"}-${mat}`} />
      {g > 0.01 && <g transform={`translate(0 ${gy - (1 - g) * 190})`} opacity={cl(g * 3)}><use href={`#gown-${gownN}`} /></g>}
      <g transform={`translate(${h.x} ${hy + h.y}) rotate(${h.r})`}>
        <use href={`#hd-${mat}`} />
        {g > 0.6 && [-19, 19].map((e) => <circle key={e} cx={e} cy={9} r={3.4} fill="#FFF3D0" stroke="#8a5520" strokeWidth={1} opacity={cl((g - 0.6) * 4)} />)}
        {mus > 0.01 && <use href="#mus" transform={`translate(${fall?.x ?? 0} ${6 + (fall?.y ?? 0)}) rotate(${fall?.r ?? 0}) scale(${mus})`} />}
        {crown > 0.01 && <use href="#crn" transform={`translate(0 ${-27 - (1 - crown) * 40}) scale(${tall ? 0.82 : 0.7})`} opacity={cl(crown * 2)} />}
        {glint > 0.01 && <use href="#spk" transform={`translate(13 -13) scale(${1.3 * glint}) rotate(${glint * 40})`} />}
      </g>
    </g>
  );
};

/** a chess-board floor in perspective, fading out at the back */
export const Floor: React.FC<{ cx: number; y0: number; y1: number; w0: number; w1: number; rows?: number; cols?: number; id: string; a?: number }> = ({ cx, y0, y1, w0, w1, rows = 7, cols = 12, id, a = 1 }) => {
  const Y = (r: number) => y0 + (y1 - y0) * Math.pow(r / rows, 1.6), X = (c: number, y: number) => cx + (c - cols / 2) * (w0 + ((w1 - w0) * (y - y0)) / (y1 - y0));
  const T: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const a0 = Y(r), b0 = Y(r + 1), on = (r + c) % 2 === 0;
    T.push(<path key={r * 50 + c} d={`M${X(c, a0).toFixed(1)},${a0.toFixed(1)}L${X(c + 1, a0).toFixed(1)},${a0.toFixed(1)}L${X(c + 1, b0).toFixed(1)},${b0.toFixed(1)}L${X(c, b0).toFixed(1)},${b0.toFixed(1)}Z`} fill={on ? "#5a3a1c" : "#22140a"} stroke="rgba(242,184,96,.16)" strokeWidth={1} />);
  }
  return (
    <g opacity={a}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".3" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" /></linearGradient>
        <mask id={id}><rect x={cx - 900} y={y0} width={1800} height={y1 - y0} fill={`url(#${id}f)`} /></mask>
      </defs>
      <g mask={`url(#${id})`}>{T}</g>
    </g>
  );
};

export const Throne: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={44} rx={250} ry={26} fill="url(#sh96)" />
    <rect x={-215} y={18} width={430} height={24} rx={5} fill="url(#c-gold)" stroke="#4a2809" /><rect x={-172} y={-6} width={344} height={26} rx={5} fill="url(#c-gold)" stroke="#4a2809" />
    <path d="M-98,-140 L-98,-362 Q-98,-424 -52,-434 Q0,-478 52,-434 Q98,-424 98,-362 L98,-140Z" fill="url(#c-gold)" stroke="#4a2809" strokeWidth={2} />
    <path d="M-78,-140 L-78,-352 Q-78,-400 -43,-409 Q0,-442 43,-409 Q78,-400 78,-352 L78,-140Z" fill="url(#vel)" stroke="#2a0a05" strokeWidth={1.5} />
    <circle cx={0} cy={-452} r={12} fill="url(#h-gold)" stroke="#4a2809" />
    {[-112, 92].map((v) => <rect key={v} x={v} y={-112} width={20} height={108} rx={4} fill="url(#c-gold)" stroke="#4a2809" />)}
    <rect x={-118} y={-158} width={236} height={36} rx={12} fill="url(#vel)" stroke="#2a0a05" /><rect x={-124} y={-128} width={248} height={20} rx={6} fill="url(#c-gold)" stroke="#4a2809" />
    {[-1, 1].map((v) => <g key={v}><rect x={v * 112 - 12} y={-226} width={24} height={104} rx={9} fill="url(#c-gold)" stroke="#4a2809" /><circle cx={v * 112} cy={-230} r={15} fill="url(#h-gold)" stroke="#4a2809" /></g>)}
  </g>
);

/** arched gold frame with a period portrait */
export const Arch: React.FC<{ src?: string; w: number; h?: number; x: number; y: number; k?: number; rot?: number; op?: number; sx?: number; gray?: number; pos?: string; crown?: number; dim?: number; children?: React.ReactNode }> = ({
  src, w, h = (w * 4) / 3, x, y, k = 1, rot = 0, op = 1, sx = 1, gray = 0, pos = "50% 30%", crown = 0, dim = 0, children,
}) => op <= 0.01 ? null : (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `rotate(${rot}deg) scale(${k}) scaleX(${sx})` }}>
    <div style={{
      position: "absolute", inset: 0, borderRadius: `${w / 2}px ${w / 2}px ${w * 0.07}px ${w * 0.07}px`, overflow: "hidden", background: "radial-gradient(circle at 50% 35%, #3d2611 0%, #1c1209 70%)",
      boxShadow: `0 0 0 ${w * 0.014}px rgba(242,184,96,.95), 0 0 0 ${w * 0.04}px rgba(20,12,6,.92), 0 0 0 ${w * 0.047}px rgba(242,184,96,.55), 0 ${w * 0.08}px ${w * 0.16}px rgba(0,0,0,.6)`,
    }}>
      {src ? <Pic src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, display: "block", filter: `sepia(.16) contrast(1.05) saturate(${0.98 * (1 - gray)}) grayscale(${gray}) brightness(${1 - 0.45 * dim})` }} />
        : <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FA_T, fontWeight: 900, fontSize: w * 0.78, color: "rgba(242,184,96,.55)", paddingBottom: w * 0.12 }}>؟</div>}
      {src?.includes("shanyin") && <div style={{ position: "absolute", inset: 0, background: "#E9C98C", mixBlendMode: "multiply" }} />}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(14,8,5,.5) 100%)" }} />
    </div>
    {crown > 0.01 && <svg viewBox="-34 -24 68 48" width={w * 0.5} height={w * 0.36} style={{ position: "absolute", left: w * 0.25, top: -w * 0.31 - (1 - crown) * w * 0.5, opacity: cl(crown * 2), filter: "drop-shadow(0 6px 8px rgba(0,0,0,.6))" }}><use href="#crn" /></svg>}
    {children}
  </div>
);

/** gold headline; the padding keeps the tails of گ / ق / ی inside the clipped gradient */
export const Gold: React.FC<{ fs: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ fs, children, style }) => (
  <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: fs, lineHeight: 1.2, whiteSpace: "nowrap", ...goldText, padding: "0 .14em .3em", margin: "0 -.14em -.3em", ...style }}>{children}</div>
);

/** the falling-hair road sign */
export const Warning: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 196, textAlign: "center", opacity: cl(k), transform: `translateY(${(1 - k) * -70}px)` }}>
    <svg viewBox="-110 -104 220 196" width={286} height={255} style={{ display: "block", margin: "0 auto", filter: "drop-shadow(0 14px 22px rgba(0,0,0,.6))" }}>
      <path d="M0,-88 L94,76 L-94,76Z" fill="url(#g96)" stroke="url(#g96)" strokeWidth={26} strokeLinejoin="round" /><path d="M0,-80 L87,72 L-87,72Z" fill="#FFE9BC" stroke="#B2402A" strokeWidth={13} strokeLinejoin="round" />
      <path d="M-62,58 L-62,-6 L-46,14 L-36,58Z" fill="#2a1507" />
      {[[-16, -14, 0], [10, 14, 0.33], [32, 40, 0.66]].map(([x, y, p], i) => { const u = (t * 0.9 + p) % 1; return <use key={i} href="#mus" transform={`translate(${x} ${y - 10 + 22 * u}) rotate(${-24 + 48 * u}) scale(${0.95})`} opacity={Math.sin(Math.PI * u)} />; })}
    </svg>
    <div style={{ display: "inline-block", marginTop: -6 }}><Gold fs={84}>خطر ریزش پشم!</Gold></div>
  </div>
);
export const LineArt = LINE;
