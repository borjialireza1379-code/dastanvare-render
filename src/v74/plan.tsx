import React from "react";
import { FA, FA_T, FA_UI, GOLD, INK, SH, SW, cl, lerp, ramp, rnd, IO, SOFT, LIN, Sparkle } from "./base";

// The code-drawn crime-scene plan of the Karkachcha cave (Dalton 1905, p. 2): top-down like a police file.
// Bandits round the blanket, the treasure in small leather packets spread over the floor, four men wounded,
// the gold sheath cut up, a lantern; Burton and two orderlies come in towards midnight; a parley; part of the
// spoil leaves with Burton. Every element appears on its own cue (narration words).
export type PlanCues = {
  in?: number;            // plan fades in
  bandits?: number;       // bandit markers
  gold?: number;          // gold pile + packets
  cut?: number;           // the sheath is cut (pieces drift apart)
  wounded?: number[];     // four red marks
  enter?: number; arrive?: number;   // Burton + 2 walk in from the entrance
  approach?: [number, number];       // only the dots far outside, walking closer (hook: «سه نفر دارن نزدیک می‌شن»)
  versus?: number;        // «۳» vs «؟» counts
  film?: [number, number];           // imagined gunfire lines (if this were a film)
  talk?: [number, number];           // speech bubbles back and forth
  take?: [number, number];           // part of the gold moves to Burton
  exit?: number;          // Burton's group leaves with it
  hiItems?: [number, string][];      // highlight words: [time, item] item ∈ bandits|gold|sheath|wounded|burton
  zoom?: [number, number, number, number, number]; // [t0, t1, s1, cx, cy] slow push
};

const CAVE = "M430,560 C430,470 470,380 560,330 C660,270 780,250 900,240 C1030,228 1160,236 1280,262 C1400,288 1490,340 1540,420 C1590,500 1590,600 1550,690 C1505,790 1420,850 1300,880 C1170,912 1010,920 870,905 C740,892 620,860 540,800 C480,755 440,700 432,640";
const BANDITS: [number, number][] = [[800, 440], [930, 400], [1080, 405], [1215, 455], [1255, 600], [1160, 735], [1000, 760], [845, 720], [760, 595]];
const WOUND = [1, 4, 6, 8]; // which bandit markers are the wounded
const BLANKET = { x: 870, y: 500, w: 330, h: 200 };
const ENTRY: [number, number][] = [[120, 600], [300, 600], [432, 600], [560, 590], [660, 575]];
const MEN: [number, number][] = [[660, 575], [610, 530], [610, 625]];

export const Plan: React.FC<{ t: number; c: PlanCues }> = ({ t, c }) => {
  const a = ramp(t, c.in ?? -1, (c.in ?? -1) + 0.6, SOFT);
  const kG = ramp(t, c.gold ?? 1e9, (c.gold ?? 1e9) + 0.8);
  const kCut = ramp(t, c.cut ?? 1e9, (c.cut ?? 1e9) + 1.2, SOFT);
  const film = c.film ? Math.min(ramp(t, c.film[0], c.film[0] + 0.5), 1 - ramp(t, c.film[1] - 0.4, c.film[1], IO)) : 0;
  const talk = c.talk ? Math.min(ramp(t, c.talk[0], c.talk[0] + 0.4), 1 - ramp(t, c.talk[1] - 0.3, c.talk[1], IO)) : 0;
  const take = c.take ? ramp(t, c.take[0], c.take[1], IO) : 0;
  const exit = ramp(t, c.exit ?? 1e9, (c.exit ?? 1e9) + 3, IO);
  const walk = ramp(t, c.enter ?? 1e9, c.arrive ?? 1e9, LIN);
  const ap = c.approach ? ramp(t, c.approach[0], c.approach[1], LIN) : 0;
  const hi = (item: string) => (c.hiItems ?? []).reduce((m, [tt, it]) => (it === item ? Math.max(m, Math.min(ramp(t, tt - 0.05, tt + 0.3), 1 - ramp(t, tt + 1.6, tt + 2.2))) : m), 0);
  const [z0, z1, zs, zx, zy] = c.zoom ?? [0, 1, 1, SW / 2, SH / 2];
  const zk = ramp(t, z0, z1, SOFT), sc = lerp(1, zs, zk);
  const flick = 0.85 + 0.15 * Math.sin(t * 9.1) * Math.sin(t * 3.7 + 1);

  // path position of the three men (entrance → inside), or the "approach" from far outside
  const pathAt = (u: number): [number, number] => {
    const L = ENTRY.slice(1).map((p, i) => Math.hypot(p[0] - ENTRY[i][0], p[1] - ENTRY[i][1]));
    let d = (L.reduce((x, y) => x + y, 0)) * cl(u);
    for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const f = d / L[i]; return [lerp(ENTRY[i][0], ENTRY[i + 1][0], f), lerp(ENTRY[i][1], ENTRY[i + 1][1], f)]; } d -= L[i]; }
    return ENTRY[ENTRY.length - 1];
  };
  const showMen = walk > 0 || ap > 0;
  const lead = c.approach && walk === 0 ? pathAt(ap * 0.42) : pathAt(walk);
  const exitDx = -exit * 640;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: a, background: "radial-gradient(ellipse 90% 85% at 50% 50%, #241709 0%, #120a05 70%, #070403 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})`, transformOrigin: `${zx}px ${zy}px` }}>
        <svg width={SW} height={SH} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id="pg" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48,0 L0,0 0,48" fill="none" stroke="rgba(242,184,96,.08)" strokeWidth={1} /></pattern>
            <radialGradient id="lamp"><stop offset="0" stopColor="rgba(255,200,110,.55)" /><stop offset=".5" stopColor="rgba(255,170,80,.16)" /><stop offset="1" stopColor="rgba(255,170,80,0)" /></radialGradient>
            <linearGradient id="pgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE7B0" /><stop offset=".55" stopColor="#F2B860" /><stop offset="1" stopColor="#9A5E22" /></linearGradient>
          </defs>
          <rect width={SW} height={SH} fill="url(#pg)" />
          {/* cave wall: rock edge + hatching outside */}
          <path d={CAVE} fill="rgba(60,40,22,.55)" stroke="rgba(242,184,96,.85)" strokeWidth={4} />
          {Array.from({ length: 70 }, (_, i) => {
            const ang = (i / 70) * Math.PI * 2, rx = 590, ry = 350;
            const x = 990 + Math.cos(ang) * rx, y = 575 + Math.sin(ang) * ry;
            if (x < 470 && Math.abs(y - 600) < 60) return null; // the entrance
            const dx = Math.cos(ang) * 26, dy = Math.sin(ang) * 26;
            return <line key={i} x1={x} y1={y} x2={x + dx + 8 * rnd(i)} y2={y + dy} stroke="rgba(242,184,96,.28)" strokeWidth={2} />;
          })}
          {/* the entrance gap */}
          <path d="M380,560 L470,560 M380,640 L470,640" stroke="rgba(242,184,96,.85)" strokeWidth={4} />
          <text x={340} y={700} fill="rgba(251,235,203,.75)" fontFamily={FA_UI} fontWeight={700} fontSize={28} textAnchor="middle" direction="rtl">ورودی غار</text>
          {/* lantern */}
          <circle cx={1330} cy={420} r={260 * flick} fill="url(#lamp)" />
          <rect x={1318} y={404} width={24} height={30} rx={5} fill="#3a2410" stroke="rgba(255,214,140,.9)" strokeWidth={2.5} />
          <circle cx={1330} cy={419} r={6} fill="#FFE2A0" opacity={0.6 + 0.4 * flick} />
          {/* blanket */}
          <g opacity={kG}>
            <rect x={BLANKET.x} y={BLANKET.y} width={BLANKET.w} height={BLANKET.h} rx={10} fill="rgba(120,70,40,.55)" stroke="rgba(251,235,203,.45)" strokeWidth={2} strokeDasharray="10 6" transform={`rotate(-4 ${BLANKET.x + BLANKET.w / 2} ${BLANKET.y + BLANKET.h / 2})`} />
            {/* leather packets, some cut open */}
            {[[840, 520], [1225, 530], [1215, 660], [860, 680], [990, 470], [1120, 712], [905, 760]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x},${y}) rotate(${(rnd(i + 3) - 0.5) * 50})`}>
                <rect x={-22} y={-14} width={44} height={28} rx={8} fill="#6a3c1c" stroke="#C98A4A" strokeWidth={2} />
                {i % 2 === 0 && <path d="M-14,-4 l6,6 l6,-6 l6,6 l6,-6" fill="none" stroke="#2a160a" strokeWidth={2.5} />}
              </g>
            ))}
            {/* gold pile: coins, plaques, armlets — part of it leaves with Burton */}
            {Array.from({ length: 26 }, (_, i) => {
              const x0 = BLANKET.x + 40 + rnd(i * 5) * (BLANKET.w - 80), y0 = BLANKET.y + 34 + rnd(i * 9 + 2) * (BLANKET.h - 68);
              const goes = i % 4 !== 0; // three quarters go back with Burton (Dalton: ≈ three-quarters recovered in the end)
              const tx = goes ? lerp(x0, 640 + 30 * rnd(i), take) + exitDx * (goes ? 1 : 0) : x0;
              const ty = goes ? lerp(y0, 560 + 70 * rnd(i + 1), take) : y0;
              const kind = i % 3;
              const hiG = hi("gold");
              return (
                <g key={i} transform={`translate(${tx},${ty})`} opacity={goes && exit > 0.95 ? 0 : 1}>
                  {kind === 0 && <circle r={9} fill="url(#pgold)" stroke="#7a4a14" strokeWidth={1.2} />}
                  {kind === 1 && <rect x={-9} y={-12} width={18} height={24} rx={2} fill="url(#pgold)" stroke="#7a4a14" strokeWidth={1.2} />}
                  {kind === 2 && <ellipse rx={13} ry={10} fill="none" stroke="url(#pgold)" strokeWidth={5} />}
                  {hiG > 0 && <circle r={18} fill="none" stroke={`rgba(255,226,160,${0.8 * hiG})`} strokeWidth={2} />}
                </g>
              );
            })}
            {/* the gold sheath, cut into four */}
            {[0, 1, 2, 3].map((k) => {
              const gap = kCut * 16;
              return (
                <g key={k} transform={`translate(${960 + k * (46 + gap) - 1.5 * gap},${612 + (k % 2 ? 1 : -1) * kCut * 6}) rotate(${(k - 1.5) * kCut * 6})`}>
                  <path d={k === 3 ? "M0,-9 L38,-6 L52,0 L38,6 L0,9 Z" : "M0,-9 L46,-9 L46,9 L0,9 Z"} fill="url(#pgold)" stroke="#7a4a14" strokeWidth={1.5} />
                  <path d="M6,-4 L40,-4 M6,4 L40,4" stroke="rgba(122,74,20,.7)" strokeWidth={1.2} />
                </g>
              );
            })}
            {hi("sheath") > 0 && <rect x={935} y={588} width={260} height={50} rx={10} fill="none" stroke={`rgba(255,226,160,${hi("sheath")})`} strokeWidth={3} strokeDasharray="8 6" />}
            {kCut > 0 && [0, 1, 2].map((k) => <line key={k} x1={1004 + k * 62 + 2} y1={590} x2={1004 + k * 62 + 8} y2={636} stroke={`rgba(255,120,100,${0.9 * kCut})`} strokeWidth={2.5} strokeDasharray="5 4" />)}
            {Array.from({ length: 6 }, (_, i) => <Sparkle key={i} x={BLANKET.x + 50 + rnd(i * 13) * (BLANKET.w - 100)} y={BLANKET.y + 40 + rnd(i * 17) * (BLANKET.h - 80)} r={9} a={kG * Math.max(0, Math.sin(t * 1.6 + i * 1.3)) * 0.9} />)}
          </g>
          {/* bandits */}
          {BANDITS.map(([x, y], i) => {
            const k = ramp(t, (c.bandits ?? 1e9) + i * 0.06, (c.bandits ?? 1e9) + i * 0.06 + 0.4);
            if (k <= 0) return null;
            const wi = WOUND.indexOf(i), wt = wi >= 0 && c.wounded ? c.wounded[wi] : 1e9;
            const kw = ramp(t, wt, wt + 0.35);
            const hiB = hi("bandits");
            return (
              <g key={i} opacity={k}>
                <circle cx={x} cy={y} r={26} fill="#1a110a" stroke={`rgba(251,235,203,${0.75 + 0.25 * hiB})`} strokeWidth={hiB > 0 ? 4 : 2.5} />
                <text x={x} y={y + 9} textAnchor="middle" fontFamily={FA_T} fontWeight={900} fontSize={26} fill="rgba(251,235,203,.85)">ر</text>
                {kw > 0 && (
                  <g opacity={kw} transform={`translate(${x},${y}) scale(${1.4 - 0.4 * kw})`}>
                    <path d="M-20,-20 L20,20 M20,-20 L-20,20" stroke="#E0483A" strokeWidth={6} strokeLinecap="round" />
                    <circle r={34} fill="none" stroke="rgba(224,72,58,.6)" strokeWidth={2} />
                  </g>
                )}
              </g>
            );
          })}
          {/* imagined gunfire (if this were a film) */}
          {film > 0.01 && BANDITS.filter((_, i) => !WOUND.includes(i)).map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={lead[0] + exitDx} y2={lead[1]} stroke={`rgba(224,72,58,${0.75 * film})`} strokeWidth={3} strokeDasharray="16 12" strokeDashoffset={-t * 120} />
          ))}
          {/* Burton + two orderlies */}
          {showMen && MEN.map(([mx, my], i) => {
            const off: [number, number] = [mx - MEN[0][0], my - MEN[0][1]];
            const lag = i * 0.05;
            const p = c.approach && walk === 0 ? pathAt(Math.max(0, ap * 0.42 - lag)) : pathAt(Math.max(0, walk - lag));
            const x = p[0] + off[0] * cl(walk * 2) + exitDx, y = p[1] + off[1] * cl(walk * 2);
            const hiM = hi("burton");
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={i === 0 ? 24 : 19} fill={i === 0 ? "url(#pgold)" : "#C98A3F"} stroke="#FFF1D0" strokeWidth={hiM > 0 && i === 0 ? 4 : 2} style={{ filter: "drop-shadow(0 0 10px rgba(255,200,110,.8))" }} />
                {i === 0 && <text x={x} y={y - 38} textAnchor="middle" fontFamily={FA_UI} fontWeight={900} fontSize={30} fill={GOLD} direction="rtl">برتن</text>}
              </g>
            );
          })}
          {/* footprints behind them */}
          {showMen && Array.from({ length: 16 }, (_, i) => {
            const u = (i / 16) * (c.approach && walk === 0 ? ap * 0.42 : walk);
            const p = pathAt(u);
            return <ellipse key={i} cx={p[0] + exitDx} cy={p[1] + (i % 2 ? 7 : -7)} rx={6} ry={3.5} fill="rgba(242,184,96,.35)" />;
          })}
          {/* speech bubbles: parley */}
          {talk > 0.01 && [0, 1, 2, 3].map((k) => {
            const on = Math.max(0, Math.sin((t - (c.talk?.[0] ?? 0)) * 2.2 - k * 1.57));
            const left = k % 2 === 0;
            const bx = left ? lead[0] + 40 + exitDx : 820, by = left ? lead[1] - 90 : 470;
            return (
              <g key={k} opacity={talk * (0.25 + 0.75 * on)} transform={`translate(${bx},${by})`}>
                <rect x={-46} y={-30} width={92} height={54} rx={18} fill="#FFF6E4" stroke="#2a1a0e" strokeWidth={3} />
                <path d={left ? "M-18,22 L-30,40 L-4,22" : "M18,22 L30,40 L4,22"} fill="#FFF6E4" stroke="#2a1a0e" strokeWidth={3} />
                {[-18, 0, 18].map((dx) => <circle key={dx} cx={dx} cy={-3} r={5} fill="#2a1a0e" />)}
              </g>
            );
          })}
        </svg>
        {/* the "if this were a film" frame */}
        {film > 0.01 && (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110 * film, background: "#000" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110 * film, background: "#000" }} />
          </>
        )}
      </div>
      {/* file header + clock */}
      <div dir="rtl" style={{ position: "absolute", right: 60, top: 44, display: "flex", gap: 18, alignItems: "center" }}>
        <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 34, color: "#1A0F06", background: "linear-gradient(180deg,#FFE2A6,#F2B860 60%,#C98A3F)", padding: "2px 26px 8px", borderRadius: 999 }}>پلان صحنه</div>
        <div style={{ fontFamily: FA_UI, fontWeight: 700, fontSize: 30, color: INK, opacity: 0.85 }}>غار کارکَچه · {FA("۱۸۸۰")}</div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 44, display: "flex", alignItems: "center", gap: 16 }}>
        <svg width={64} height={64}><circle cx={32} cy={32} r={28} fill="none" stroke={GOLD} strokeWidth={3} /><line x1={32} y1={32} x2={32} y2={10} stroke={GOLD} strokeWidth={4} strokeLinecap="round" /><line x1={32} y1={32} x2={33} y2={16} stroke={INK} strokeWidth={3} strokeLinecap="round" /></svg>
        <div dir="rtl" style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 40, color: GOLD }}>نیمه‌شب</div>
      </div>
      {/* 3 vs ? */}
      {c.versus !== undefined && ramp(t, c.versus, c.versus + 0.5) > 0 && (
        <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center", gap: 60, alignItems: "center", opacity: ramp(t, c.versus, c.versus + 0.5) }}>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 92, color: GOLD, textShadow: "0 6px 20px rgba(0,0,0,.8)" }}>{FA(3)} نفر</div>
          <div style={{ fontFamily: FA_UI, fontWeight: 900, fontSize: 44, color: INK, opacity: 0.8 }}>در برابر</div>
          <div style={{ fontFamily: FA_T, fontWeight: 900, fontSize: 92, color: "#FF8A74", textShadow: "0 6px 20px rgba(0,0,0,.8)" }}>یه دسته</div>
        </div>
      )}
    </div>
  );
};
