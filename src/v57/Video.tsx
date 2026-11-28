import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import VO from "./vo.json";

// v57 · Dastanvare · «تسوتومو یاماگوچی»: the user's own text + ElevenLabs take, 32 wooden-puppet stills (+ hook still 00)
// with camera moves and 8 Flow clips. Hook = eyes with two clouds → flash-cuts of both blasts → the man between two clouds.
// Code overlays: «۲ بمب اتم», place/date cards, 08:15 and 11:02 clocks, Hiroshima → Nagasaki route, day counter 6 → 9,
// injury chips, the two-bomb recap, 2009 recognition, 1916–2010. Built from v41; self-contained for the GitHub render.
export const V57_FPS = 30;
type Word = { w: string; s: number; e: number };
const LINES = VO.lines as { n: number; text: string; s: number; e: number; words: Word[] }[];
const FPS = V57_FPS;

const FA = "Vazirmatn", SERIF = "Cormorant Garamond";
if (typeof window !== "undefined") {
  const h = delayRender("v57 fonts");
  Promise.all(
    ([
      [FA, "fonts/Vazirmatn-Bold.ttf", { weight: "700" }],
      [FA, "fonts/Vazirmatn-Black.ttf", { weight: "900" }],
      [SERIF, "fonts/CormorantGaramond.ttf", { weight: "300 700" }],
    ] as [string, string, FontFaceDescriptors][]).map(([f, u, d]) =>
      new FontFace(f, `url('${staticFile(u)}')`, d).load().then((ff) => document.fonts.add(ff)),
    ),
  ).then(() => continueRender(h)).catch(() => continueRender(h));
}

const GOLD = "#F5C36B", CREAM = "#FFF4E2", RED = "#E0573F";
const goldText: React.CSSProperties = {
  background: "linear-gradient(180deg,#FFE7B0 0%,#F5C36B 55%,#B07A30 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 4px 10px rgba(0,0,0,.7))",
};
const shadow = "0 2px 4px rgba(0,0,0,.9), 0 4px 24px rgba(0,0,0,.9)";
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const OUT = Easing.bezier(0.2, 0.8, 0.2, 1);
const IO = Easing.bezier(0.45, 0, 0.55, 1);
const fa = (n: number | string) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

/* ---------- timing from the narration ---------- */
const L = (n: number) => LINES[n];
const W = (n: number, i: number) => LINES[n].words[i].s;
const pre = (n: number) => L(n).s - 0.15;
const LAST = L(25).e;
const TOTAL = Math.max(VO.total, LAST + 1.6) + 0.6;
export const V57_FRAMES = Math.ceil(TOTAL * FPS);

type Shot = { t: number; img?: string; clip?: string; from?: number; rate?: number; zoom?: [number, number]; pan?: [number, number]; panX?: [number, number]; rot?: [number, number]; shake?: number; ash?: boolean; flicker?: boolean; cut?: boolean };
// cut times (seconds) → what is on screen until the next cut. cut: hard cut (no dissolve)
const SHOTS: Shot[] = [
  // hook: «این مرد از دو تا بمب اتم جون سالم به در برد… اما چطور ممکنه؟!»
  { t: 0, clip: "00", from: 5.0 },                                         // eyes with two clouds in them
  { t: W(0, 6) + 0.1, clip: "10", from: 0.6, shake: 16, cut: true },        // flash-cut: thrown by the blast
  { t: W(0, 9) - 0.05, clip: "24", from: 2.4, shake: 14, cut: true },       // flash-cut: office windows burst
  { t: W(0, 12) - 0.1, clip: "01", from: 0.3, cut: true },                  // the man between two clouds
  // story
  { t: pre(1), img: "02", zoom: [1.14, 1.02], pan: [30, 0] },               // the engineer
  { t: W(1, 7) - 0.1, clip: "03" },                                         // arriving in Hiroshima
  { t: pre(2), img: "04", zoom: [1.02, 1.16], pan: [0, 40] },               // photo of wife and baby
  { t: pre(3), img: "05", zoom: [1.12, 1.02] },                             // morning of 6 August
  { t: W(3, 14) - 0.1, img: "06", zoom: [1.0, 1.14], pan: [0, 60] },        // the plane
  { t: W(3, 17) - 0.05, img: "07", zoom: [1.04, 1.14] },                    // he looks up
  { t: pre(4), img: "08", zoom: [1.0, 1.1] },                               // the sky turns white
  { t: W(4, 5) - 0.1, clip: "09", shake: 12, cut: true },                   // the first mushroom cloud
  { t: pre(5), clip: "10", shake: 10 },                                     // thrown to the ground
  { t: pre(6), img: "11", zoom: [1.16, 1.04], pan: [0, 30], ash: true },    // burned, ear, eye
  { t: pre(7), clip: "12", from: 1.6 },                                     // «زنده مونده بود!»
  { t: pre(8), img: "13", zoom: [1.02, 1.12], flicker: true },              // night in the shelter
  { t: W(8, 8) - 0.1, img: "14", zoom: [1.12, 1.02] },                      // dawn, determined
  { t: pre(9), img: "15", zoom: [1.12, 1.12], panX: [50, -50] },            // train to Nagasaki
  { t: pre(10), img: "16", zoom: [1.02, 1.12] },                            // relief at the window
  { t: pre(11), img: "17", zoom: [1.0, 1.12], pan: [0, -30] },              // dark clouds over Nagasaki
  { t: pre(12), img: "18", zoom: [1.12, 1.02] },                            // 9 August, to work
  { t: pre(13), img: "19", zoom: [1.02, 1.14] },                            // the bandaged hand
  { t: pre(14), img: "20", zoom: [1.1, 1.02] },                             // telling the boss
  { t: pre(15), img: "21", zoom: [1.02, 1.14] },                            // the boss doesn't believe
  { t: pre(16), img: "22", zoom: [1.0, 1.1] },                              // white light from the windows
  { t: pre(17), clip: "23", shake: 12, cut: true },                         // the second cloud
  { t: pre(18), clip: "24", from: 2.0, shake: 10 },                         // caught in the blast again
  { t: pre(19), img: "25", zoom: [1.14, 1.02], ash: true },                 // the same nightmare twice
  { t: pre(20), img: "26", zoom: [1.02, 1.14], ash: true },                 // alive again
  { t: pre(21), img: "27", zoom: [1.02, 1.12] },                            // back to his family
  { t: pre(22), img: "28", zoom: [1.12, 1.02] },                            // a new life
  { t: W(22, 12) - 0.1, img: "29", zoom: [1.02, 1.1] },                     // back to work
  { t: pre(23), img: "30", zoom: [1.02, 1.12] },                            // official recognition
  { t: pre(24), img: "31", zoom: [1.0, 1.1] },                              // the empty chair
  { t: pre(25), img: "32", zoom: [1.12, 1.0], pan: [0, 20] },               // the old man on the hill
];
const CLIP_LEN = 7.9;
const FADE = 5; // frames of dissolve into each shot

const KB = ({ src, dur, s, at }: { src: string; dur: number; s: Shot; at: number }) => {
  const p = IO(cl(at / Math.max(1, dur)));
  const zoom = s.zoom ?? [1.02, 1.1], pan = s.pan ?? [0, 0], panX = s.panX ?? [0, 0], rot = s.rot ?? [0, 0];
  const z = zoom[0] + (zoom[1] - zoom[0]) * p;
  const k = s.shake ? s.shake * Math.max(0, 1 - at / 22) : 0;
  const sx = k * Math.sin(at * 2.1), sy = k * Math.cos(at * 2.9);
  const fl = s.flicker ? 0.92 + 0.05 * Math.sin(at * 0.9) + 0.03 * Math.sin(at * 2.3 + 1) : 1;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: fl !== 1 ? `brightness(${fl})` : undefined,
        transform: `translate(${panX[0] + (panX[1] - panX[0]) * p + sx}px,${pan[0] + (pan[1] - pan[0]) * p + sy}px) rotate(${rot[0] + (rot[1] - rot[0]) * p}deg) scale(${z})` }} />
    </AbsoluteFill>
  );
};

// grey ash drifting down in front of the ruined stills
const Ash = ({ at }: { at: number }) => {
  const flakes = Array.from({ length: 55 }, (_, i) => {
    const r = (k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const size = 3 + r(1) * 6, speed = 0.8 + r(2) * 1.4 + size * 0.15;
    const y = ((r(3) * 2000 + at * speed * 2) % 2000) - 40;
    const x = r(4) * 1080 + Math.sin(at / 22 + r(5) * 6) * 40;
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size * 0.8, borderRadius: "40%", background: r(7) > 0.8 ? "rgba(255,170,90,.8)" : "rgba(210,200,190,.8)", filter: size > 7 ? "blur(2px)" : "blur(.7px)", opacity: 0.3 + r(6) * 0.45 }} />;
  });
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{flakes}</AbsoluteFill>;
};

const ShotLayer = ({ s, dur }: { s: Shot; dur: number }) => {
  const f = useCurrentFrame();
  const fade = s.cut ? 0 : FADE;
  const op = s.cut ? (f >= FADE ? 1 : 0) : cl(f / FADE), at = f - FADE;
  if (s.clip) {
    const from = s.from ?? 0, avail = CLIP_LEN - from - 0.05, need = (dur + fade) / FPS;
    const rate = s.rate ?? (need > avail ? avail / need : 1);
    const k = s.shake ? s.shake * Math.max(0, 1 - Math.max(0, at) / 22) : 0;
    const sx = k * Math.sin(at * 2.1), sy = k * Math.cos(at * 2.9);
    return (
      <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>
        <Sequence from={s.cut ? FADE : 0} layout="none">
          <OffthreadVideo src={staticFile(`v57/clips/${s.clip}.mp4`)} muted startFrom={Math.round(from * FPS)} playbackRate={rate}
            style={{ width: "100%", height: "100%", objectFit: "cover", maxWidth: "none", transform: k ? `translate(${sx}px,${sy}px) scale(1.04)` : undefined }} />
        </Sequence>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <KB src={`v57/shots/${s.img}.jpg`} dur={dur} s={s} at={Math.max(0, at)} />
      {s.ash && <Ash at={f} />}
    </AbsoluteFill>
  );
};

/* ---------- captions ---------- */
const KEY = new Set(["بمب", "اتم", "اتمی", "تسوتومو", "یاماگوچی", "۱۹۴۵", "هیروشیما", "ناگازاکی", "هواپیمای", "آمریکایی", "انفجار", "زنده", "پناهگاهی", "قطار", "سه", "کابوس", "نهم", "باور", "نور", "سفیدی", "دوم", "دومین", "خانواده‌ش", "رسمی", "۲۰۱۰", "۹۳", "مرگ"]);
const bare = (w: string) => w.replace(/[.،,:؛؟?!…«»]/g, "");
type Chunk = { words: Word[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (const l of LINES) {
    let cur: Word[] = [];
    const flush = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur.at(-1)!.e }); cur = []; };
    for (const w of l.words) {
      const len = cur.reduce((a, x) => a + bare(x.w).length, 0) + bare(w.w).length;
      if (cur.length && (cur.length >= 3 || (cur.length >= 2 && len > 13))) flush();
      cur.push(w);
      if (/[.،:؛…!؟]$/.test(w.w)) flush();
    }
    flush();
  }
  return out.map((c, i) => ({ ...c, e: Math.min(out[i + 1]?.s ?? c.e + 0.6, c.e + 0.45) }));
})();

const Captions = ({ t }: { t: number }) => {
  const c = CHUNKS.find((k) => t >= k.s - 0.03 && t < k.e);
  if (!c) return null;
  const k = cl((t - c.s + 0.03) / 0.14);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1235, textAlign: "center", direction: "rtl", fontFamily: FA, fontWeight: 700, fontSize: 70, lineHeight: 1.25, color: CREAM,
      transform: `scale(${0.92 + 0.08 * OUT(k)})`, opacity: k, textShadow: "0 3px 6px rgba(0,0,0,.85), 0 0 22px rgba(0,0,0,.6)" }}>
      {c.words.map((w, i) => {
        const txt = w.w.replace(/[؛]$/, "،");
        const key = KEY.has(bare(w.w));
        return <span key={i} style={key ? { ...goldText, textShadow: "none" } : undefined}>{txt}{i < c.words.length - 1 ? " " : ""}</span>;
      })}
    </div>
  );
};

const PageName = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1370, display: "flex", alignItems: "center", justifyContent: "center", gap: 22, opacity: 0.78 }}>
    <div style={{ width: 70, height: 1, background: "linear-gradient(90deg,transparent,#F3E3C8)" }} />
    <div style={{ fontFamily: SERIF, fontWeight: 400, fontSize: 34, letterSpacing: 7, color: "#F3E3C8", textShadow: "0 2px 6px rgba(0,0,0,.8)" }}>Dastanvare</div>
    <div style={{ width: 70, height: 1, background: "linear-gradient(90deg,#F3E3C8,transparent)" }} />
  </div>
);

/* ---------- titles and overlays ---------- */
const Title = ({ t, from, to, top = 230, children }: { t: number; from: number; to: number; top?: number; children: React.ReactNode }) => {
  if (t < from - 0.1 || t > to + 0.3) return null;
  const a = cl((t - from) / 0.4), b = cl((to - t) / 0.3);
  return <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: Math.min(a, b), transform: `translateY(${(1 - OUT(a)) * 18}px) scale(${1 + 0.1 * (1 - OUT(cl((t - from) / 0.25)))})` }}>{children}</div>;
};
const Place = ({ name, sub }: { name: string; sub: string }) => (
  <>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 64, letterSpacing: 12, color: CREAM, textShadow: shadow }}>{name}</div>
    <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 36, letterSpacing: 8, color: GOLD, marginTop: 6, textShadow: shadow }}>{sub}</div>
  </>
);
const Big = ({ children, size = 110 }: { children: React.ReactNode; size?: number }) => (
  <div style={{ direction: "rtl", fontFamily: FA, fontWeight: 900, fontSize: size, lineHeight: 1.15, ...goldText }}>{children}</div>
);
const Clock = ({ time }: { time: string }) => (
  <div style={{ display: "inline-block", fontFamily: SERIF, fontWeight: 700, fontSize: 96, letterSpacing: 8, color: CREAM, textShadow: shadow, padding: "0 30px", borderTop: `2px solid ${GOLD}`, borderBottom: `2px solid ${GOLD}` }}>{time}</div>
);

// Hiroshima → Nagasaki with a dot moving along a dashed line
const Route = ({ t, from, to, sub }: { t: number; from: number; to: number; sub: string }) => {
  if (t < from - 0.1 || t > to + 0.3) return null;
  const a = cl((t - from) / 0.5), b = cl((to - t) / 0.4), p = IO(cl((t - from - 0.2) / (to - from - 0.4)));
  const x0 = 910, x1 = 170, x = x0 + (x1 - x0) * p; // east (right) → west (left), like the map
  return (
    <div style={{ position: "absolute", left: 0, top: 215, width: 1080, height: 170, opacity: Math.min(a, b) }}>
      <svg width="1080" height="170" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <line x1={x1} y1={92} x2={x0} y2={92} stroke="rgba(255,244,226,.45)" strokeWidth={3} strokeDasharray="10 12" />
        <line x1={x0} y1={92} x2={x} y2={92} stroke={GOLD} strokeWidth={4} />
        <circle cx={x0} cy={92} r={9} fill={GOLD} /><circle cx={x1} cy={92} r={9} fill="none" stroke={GOLD} strokeWidth={3} />
        <circle cx={x} cy={92} r={13} fill={CREAM} stroke={GOLD} strokeWidth={3} style={{ filter: "drop-shadow(0 0 8px rgba(245,195,107,.9))" }} />
      </svg>
      <div style={{ position: "absolute", left: x0 - 150, width: 300, top: 0, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 40, letterSpacing: 6, color: CREAM, textShadow: shadow }}>HIROSHIMA</div>
      <div style={{ position: "absolute", left: x1 - 150, width: 300, top: 0, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 40, letterSpacing: 6, color: CREAM, textShadow: shadow }}>NAGASAKI</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 118, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 32, letterSpacing: 8, color: GOLD, textShadow: shadow }}>{sub}</div>
    </div>
  );
};

// injury chips, popping in as they are named
const Injuries = ({ t }: { t: number }) => {
  const from = W(6, 1) - 0.1, to = pre(7) - 0.1;
  if (t < from - 0.1 || t > to + 0.3) return null;
  const b = cl((to - t) / 0.3);
  const items: [string, number][] = [["سوختگی شدید", W(6, 1) - 0.1], ["پرده‌ی گوش", W(6, 4) - 0.1], ["بینایی یک چشم", W(6, 11) - 0.1]];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 215, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: b, direction: "rtl" }}>
      {items.map(([txt, at], i) => {
        const a = cl((t - at) / 0.3);
        if (a <= 0) return null;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, opacity: a, transform: `translateY(${(1 - OUT(a)) * 20}px) scale(${1 + 0.12 * Math.sin(Math.PI * a)})`,
            background: "rgba(20,10,6,.62)", border: `2px solid ${i === 0 ? RED : "rgba(245,195,107,.7)"}`, borderRadius: 14, padding: "8px 30px" }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: RED, boxShadow: "0 0 12px rgba(224,87,63,.9)" }} />
            <div style={{ fontFamily: FA, fontWeight: 700, fontSize: 52, color: CREAM }}>{txt}</div>
          </div>
        );
      })}
    </div>
  );
};

// 6 → 9 August, landing on 9 in red
const DayCounter = ({ t }: { t: number }) => {
  const from = W(11, 3) - 0.1, to = pre(12) - 0.1, land = W(11, 7);
  if (t < from - 0.1 || t > to + 0.3) return null;
  const a = cl((t - from) / 0.3), b = cl((to - t) / 0.3);
  const n = Math.min(9, 6 + Math.floor(4 * cl((t - from) / (land - from))));
  const hit = cl((t - land) / 0.35);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 215, textAlign: "center", opacity: Math.min(a, b) }}>
      <div style={{ fontFamily: FA, fontWeight: 700, fontSize: 46, color: CREAM, direction: "rtl", textShadow: shadow }}>فقط سه روز بعد</div>
      <div style={{ transform: `scale(${1 + 0.14 * Math.sin(Math.PI * hit)})`, direction: "rtl", fontFamily: FA, fontWeight: 900, fontSize: 140, lineHeight: 1.15,
        ...(n === 9 ? { color: RED, textShadow: "0 4px 24px rgba(0,0,0,.8)" } : goldText) }}>{fa(n)} آگوست</div>
    </div>
  );
};

// two-bomb recap: 6 August Hiroshima / 9 August Nagasaki
const TwoBombs = ({ t }: { t: number }) => {
  const from = W(19, 2) - 0.1, to = pre(20) - 0.1;
  if (t < from - 0.1 || t > to + 0.3) return null;
  const b = cl((to - t) / 0.3);
  const rows: [string, string, number][] = [["۶ آگوست", "هیروشیما", from], ["۹ آگوست", "ناگازاکی", W(19, 14) - 0.1]];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 205, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: b, direction: "rtl" }}>
      {rows.map(([d, c, at], i) => {
        const a = cl((t - at) / 0.35);
        return (
          <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 26, opacity: a, transform: `translateX(${(1 - OUT(a)) * -40}px)` }}>
            <div style={{ fontFamily: FA, fontWeight: 900, fontSize: 78, ...goldText }}>{d}</div>
            <div style={{ fontFamily: FA, fontWeight: 700, fontSize: 60, color: CREAM, textShadow: shadow }}>{c}</div>
            <div style={{ fontFamily: FA, fontWeight: 900, fontSize: 60, color: "#7BD389", textShadow: shadow, opacity: cl((t - at - 0.35) / 0.3) }}>✓</div>
          </div>
        );
      })}
    </div>
  );
};

// warm-white blast flashes (only on the bomb moments), and the slow white of the sky / office windows
const FLASHES = [W(0, 6) + 0.1, W(0, 9) - 0.05, W(0, 9) + 0.5, W(4, 5) - 0.1, pre(17), pre(18) + 0.95];
const Light = ({ t }: { t: number }) => {
  let o = 0;
  for (const f of FLASHES) if (t >= f) o = Math.max(o, 0.55 * Math.exp(-(t - f) / 0.16));
  // shot 08: the sky turns white over «آسمون هیروشیما»
  if (t >= pre(4) && t < W(4, 5) - 0.1) o = Math.max(o, 0.45 * IO(cl((t - W(4, 2)) / (W(4, 5) - 0.1 - W(4, 2)))));
  // shot 22: white light pours in on «ناگهان نور سفیدی»
  if (t >= W(16, 4) - 0.2 && t < pre(17)) o = Math.max(o, 0.62 * IO(cl((t - W(16, 4) + 0.2) / 1.2)));
  if (o <= 0.002) return null;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #FFFDF5 0%, #FFF1D6 60%, #FFE2B0 100%)", opacity: o, mixBlendMode: "screen" }} />;
};

const Grain = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.16, pointerEvents: "none" }}>
      <svg width="1080" height="1920">
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 30} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="1080" height="1920" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

export const V57: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent, times }) => {
  const frame = useCurrentFrame();
  const t = times ? times[frame] ?? 0 : frame / FPS;
  const fr = Math.round(t * FPS);
  return (
    <AbsoluteFill style={{ background: "#0b0806" }}>
      {!silent && !times && <Html5Audio src={staticFile("v57/mix-norm.wav")} />}
      {SHOTS.map((s, i) => {
        const a = Math.round(s.t * FPS), b = Math.round((SHOTS[i + 1]?.t ?? TOTAL) * FPS);
        if (fr < a - FADE || fr >= b) return null;
        if (times) return fr >= a || i === 0 ? <FrozenShot key={i} s={s} at={fr - a} dur={b - a} /> : null;
        return (
          <Sequence key={i} from={a - FADE} durationInFrames={b - a + FADE} layout="none">
            <ShotLayer s={s} dur={b - a} />
          </Sequence>
        );
      })}
      <Light t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.42) 0%,rgba(0,0,0,0) 24%,rgba(0,0,0,0) 55%,rgba(0,0,0,.45) 72%,rgba(0,0,0,.25) 100%)" }} />
      {/* hook */}
      <Title t={t} from={W(0, 3) - 0.1} to={W(0, 12) - 0.15}><Big size={140}>{fa(2)} بمب اتم</Big></Title>
      <Title t={t} from={W(0, 12) - 0.1} to={pre(1) - 0.05}><Big size={140}>{fa(1)} بازمانده</Big></Title>
      {/* Hiroshima */}
      <Title t={t} from={W(1, 1) - 0.05} to={W(1, 7) - 0.2}><Place name="TSUTOMU YAMAGUCHI" sub="29 · SHIP ENGINEER" /></Title>
      <Title t={t} from={W(1, 8) - 0.05} to={pre(2) - 0.1}><Place name="HIROSHIMA" sub="1945" /></Title>
      <Route t={t} from={pre(2) + 0.1} to={pre(3) - 0.1} sub="HOME" />
      <Title t={t} from={W(3, 1) - 0.05} to={W(3, 13)}><Place name="06 · 08 · 1945" sub="HIROSHIMA" /></Title>
      <Title t={t} from={W(3, 14) - 0.05} to={pre(4) - 0.1}><Clock time="08:15" /></Title>
      <Injuries t={t} />
      {/* to Nagasaki */}
      <Route t={t} from={pre(9) + 0.1} to={pre(10) - 0.1} sub="07 · 08 · 1945" />
      <DayCounter t={t} />
      <Title t={t} from={W(12, 0) - 0.05} to={pre(13) - 0.1}><Place name="NAGASAKI" sub="09 · 08 · 1945" /></Title>
      <Title t={t} from={W(16, 4) - 0.1} to={pre(17) - 0.05}><Clock time="11:02" /></Title>
      <TwoBombs t={t} />
      {/* later life */}
      <Title t={t} from={W(23, 3) - 0.05} to={pre(24) - 0.1}><Place name="2009" sub="OFFICIAL SURVIVOR OF BOTH BOMBS" /></Title>
      <Title t={t} from={W(24, 1) - 0.05} to={pre(25) - 0.1}><Place name="TSUTOMU YAMAGUCHI" sub="1916 – 2010" /></Title>
      <Title t={t} from={LAST + 0.2} to={TOTAL + 1}><Place name="TSUTOMU YAMAGUCHI" sub="HIROSHIMA · NAGASAKI" /></Title>
      <Grain />
      <Captions t={t} />
      <PageName />
    </AbsoluteFill>
  );
};

// for the Look sheet: render a shot at a given local frame without a running Sequence clock
const FrozenShot = ({ s, at, dur }: { s: Shot; at: number; dur: number }) => {
  const img = s.clip ?? s.img!; // a clip's own start image
  return (
    <AbsoluteFill>
      <KB src={`v57/shots/${img}.jpg`} dur={dur} s={s.clip ? { ...s, zoom: [1, 1] } : s} at={at} />
      {s.ash && <Ash at={at} />}
    </AbsoluteFill>
  );
};

// Look frames: one moment from each part of the story
export const V57_LOOK = [0.3, W(0, 7), W(0, 13), W(1, 3), W(2, 6), W(3, 15), W(4, 4), W(6, 14), W(9, 8), W(11, 8), W(12, 4), W(16, 9), W(19, 16), W(23, 12), W(24, 8), LAST + 1.0];
