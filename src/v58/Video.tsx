// v58 · English commentary Short over the user's viral clip ("Can she grab it without her hands")
// Clip = 60 fps JPEG frames in public/v58/f (src time → frame). Narration = public/v58/vo.wav (user's take, untouched).
// Edit = time map (speed / freeze / rewind / replay) + camera zooms + code-drawn meme overlays + word captions.
import React from "react";
import {
  AbsoluteFill, Img, Html5Audio, staticFile, useCurrentFrame, spring, interpolate, Easing,
  delayRender, continueRender,
} from "remotion";
import { WORDS } from "./words";

export const V58_FPS = 30;
const FPS = V58_FPS;
const TOTAL = 40.6;
export const V58_FRAMES = Math.round(TOTAL * FPS);
const NSRC = 1651; // frames in public/v58/f at 60 fps

// ---------- fonts ----------
const fontHandle = typeof document !== "undefined" ? delayRender("v58 fonts") : null;
if (typeof document !== "undefined") {
  Promise.all([
    new FontFace("V58Anton", `url('${staticFile("fonts/Anton-Regular.ttf")}')`).load(),
    new FontFace("V58Mono", `url('${staticFile("fonts/VT323-Regular.ttf")}')`).load(),
    new FontFace("V58Ui", `url('${staticFile("fonts/Inter.ttf")}')`).load(),
  ])
    .then((fs) => fs.forEach((f) => document.fonts.add(f)))
    .catch((e) => console.error(e))
    .finally(() => fontHandle !== null && continueRender(fontHandle));
}
const EMOJI = `"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"`;
const HEAD = `V58Anton, ${EMOJI}`;
const UI = `V58Ui, ${EMOJI}`;
const YEL = "#FFD60A";
const RED = "#FF3B30";
const GRN = "#30D158";

// ---------- time map: [outStart, outEnd, srcStart, srcEnd] (src equal = freeze) ----------
const MAP: [number, number, number, number][] = [
  [0.0, 0.9, 20.0, 20.0], // hook freeze: bottle in mouth
  [0.9, 1.3, 20.0, 0.3], // rewind
  [1.3, 5.2, 0.3, 6.0],
  [5.2, 8.0, 6.0, 9.0],
  [8.0, 9.6, 9.6, 11.0],
  [9.6, 13.6, 11.0, 14.6],
  [13.6, 17.4, 14.6, 17.5],
  [17.4, 19.4, 17.5, 17.9], // near-freeze: head reaches the bottle
  [19.4, 23.5, 17.9, 20.0], // slow-mo
  [23.5, 26.85, 20.0, 22.5],
  [26.85, 29.95, 22.5, 24.2],
  [29.95, 31.2, 24.2, 26.0],
  [31.2, 32.45, 26.0, 26.0], // freeze: result (upright, bottle in mouth)
  [32.45, 35.25, 26.0, 27.5],
  [35.25, 37.85, 5.6, 8.4], // replay: a normal human uses his hand
  [37.85, TOTAL, 20.0, 20.0], // back to the hook frame (loop)
];
const srcAt = (t: number) => {
  const m = MAP.find(([a, b]) => t >= a && t < b) ?? MAP[MAP.length - 1];
  const [a, b, s0, s1] = m;
  return s0 + ((Math.min(t, b) - a) / (b - a)) * (s1 - s0);
};

// ---------- camera: [outStart, outEnd, scale0, scale1, originX, originY] ----------
const CAM: [number, number, number, number, number, number][] = [
  [0.0, 0.9, 1.0, 1.14, 540, 1250],
  [0.9, 1.3, 1.14, 1.0, 540, 1250],
  [1.3, 5.2, 1.0, 1.07, 540, 700],
  [5.2, 8.0, 1.0, 1.04, 540, 900],
  [8.0, 9.6, 1.0, 1.05, 540, 800], // focus: magnifier lens instead (her face sits at the very top)
  [9.6, 13.6, 1.06, 1.0, 540, 800],
  [13.6, 17.4, 1.0, 1.06, 540, 900],
  [17.4, 19.4, 1.0, 1.5, 500, 1250],
  [19.4, 23.5, 1.18, 1.28, 520, 1200],
  [23.5, 26.85, 1.12, 1.12, 540, 1150],
  [26.85, 29.95, 1.06, 1.0, 540, 1000],
  [29.95, 31.2, 1.0, 1.0, 540, 900],
  [31.2, 32.45, 1.0, 1.12, 600, 300],
  [32.45, 35.25, 1.04, 1.0, 540, 800],
  [35.25, 37.85, 1.0, 1.08, 600, 1000],
  [37.85, TOTAL, 1.14, 1.0, 540, 1250],
];
const ease = Easing.inOut(Easing.cubic);
const camAt = (t: number) => {
  const c = CAM.find(([a, b]) => t >= a && t < b) ?? CAM[CAM.length - 1];
  const [a, b, s0, s1, x, y] = c;
  const p = ease(Math.min(1, Math.max(0, (t - a) / (b - a))));
  return { s: s0 + (s1 - s0) * p, x, y };
};
// short screen shakes on the hits
const SHAKES: [number, number, number][] = [[3.98, 0.35, 14], [12.3, 0.3, 10], [16.62, 0.2, 10], [16.96, 0.2, 10], [21.5, 0.3, 10], [31.8, 0.35, 18], [38.45, 0.2, 8]];
const shakeAt = (t: number) => {
  let x = 0, y = 0;
  for (const [a, d, amp] of SHAKES) {
    if (t >= a && t < a + d) {
      const k = (1 - (t - a) / d) * amp;
      x += Math.sin(t * 97) * k;
      y += Math.cos(t * 83) * k;
    }
  }
  if (t >= 23.5 && t < 26.85) { x += Math.sin(t * 41) * 4; y += Math.cos(t * 37) * 4; } // struggle tremble
  return { x, y };
};

// ---------- helpers ----------
const sp = (t: number, a: number, damping = 11, stiffness = 220) =>
  t < a ? 0 : spring({ frame: (t - a) * FPS, fps: FPS, config: { damping, stiffness, mass: 0.6 } });
const vis = (t: number, a: number, b: number, out = 0.15) =>
  t < a || t >= b ? 0 : interpolate(t, [b - out, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const outline = (w: number, c = "#000") => {
  const s: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    s.push(`${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`);
  }
  s.push(`0 ${w * 1.6}px ${w * 2}px rgba(0,0,0,.55)`);
  return s.join(",");
};
const Box: React.FC<{ x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, children, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, ...style }}>{children}</div>
);
const card: React.CSSProperties = {
  background: "rgba(14,14,16,.88)", borderRadius: 26, border: "3px solid rgba(255,255,255,.14)",
  boxShadow: "0 18px 50px rgba(0,0,0,.5)", color: "#fff", fontFamily: UI,
};
const Bar: React.FC<{ v: number; color: string; h?: number }> = ({ v, color, h = 30 }) => (
  <div style={{ height: h, borderRadius: h / 2, background: "rgba(255,255,255,.14)", overflow: "hidden" }}>
    <div style={{ width: `${Math.max(0, Math.min(1, v)) * 100}%`, height: "100%", background: color, borderRadius: h / 2 }} />
  </div>
);

// ---------- overlays ----------
const HoldUp: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 0.06, 0.95);
  if (!o) return null;
  const p = sp(t, 0.06, 9, 260);
  return (
    <Box x={0} y={640} w={1080} style={{ textAlign: "center", opacity: o, transform: `scale(${0.4 + 0.6 * p}) rotate(-6deg)` }}>
      <div style={{ fontFamily: HEAD, fontSize: 200, color: "#fff", textShadow: outline(9), lineHeight: 1 }}>HOLD UP ✋</div>
    </Box>
  );
};
const Rewind: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0.9 || t >= 1.3) return null;
  const j = Math.sin(t * 200) * 6;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 2px, transparent 2px 6px)", transform: `translateX(${j}px)` }} />
      <Box x={70} y={250} style={{ fontFamily: `V58Mono`, fontSize: 110, color: "#fff", textShadow: "4px 4px 0 rgba(0,0,0,.8)" }}>◀◀ REWIND</Box>
    </AbsoluteFill>
  );
};
const ZeroHands: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 2.84, 3.96, 0.08);
  if (!o) return null;
  const p = sp(t, 2.84);
  return (
    <Box x={0} y={1150} w={1080} style={{ display: "flex", justifyContent: "center", opacity: o, transform: `scale(${0.5 + 0.5 * p})` }}>
      <div style={{ ...card, display: "flex", alignItems: "center", gap: 26, padding: "18px 40px" }}>
        <div style={{ position: "relative", width: 110, height: 110, fontSize: 84, lineHeight: "110px", textAlign: "center", fontFamily: EMOJI }}>
          🙌
          <svg width={110} height={110} style={{ position: "absolute", left: 0, top: 0 }}>
            <circle cx={55} cy={55} r={48} fill="none" stroke={RED} strokeWidth={9} />
            <line x1={22} y1={88} x2={88} y2={22} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ fontFamily: HEAD, fontSize: 92, letterSpacing: 1 }}>
          HANDS: <span style={{ color: RED }}>0</span>
        </div>
      </div>
    </Box>
  );
};
const NoWay: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 3.96, 5.2);
  if (!o) return null;
  const p = sp(t, 3.96, 8, 300);
  return (
    <Box x={0} y={1120} w={1080} style={{ textAlign: "center", opacity: o, transform: `scale(${0.3 + 0.7 * p}) rotate(4deg)` }}>
      <div style={{ fontFamily: HEAD, fontSize: 170, color: YEL, textShadow: outline(9), lineHeight: 1 }}>NO WAY 💀</div>
    </Box>
  );
};
const GroupChat: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 5.3, 7.95);
  if (!o) return null;
  const p = sp(t, 5.3, 14, 180);
  const m1 = sp(t, 5.45), m2 = sp(t, 6.54);
  return (
    <Box x={40} y={560} w={600} style={{ opacity: o, transform: `translateX(${(1 - p) * -640}px)` }}>
      <div style={{ ...card, padding: "22px 30px 26px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 34, fontWeight: 700, paddingBottom: 14, borderBottom: "2px solid rgba(255,255,255,.12)" }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: "#5E5CE6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>👥</div>
          the group chat
          <span style={{ marginLeft: "auto", fontSize: 26, color: "rgba(255,255,255,.5)", fontWeight: 500 }}>3 members</span>
        </div>
        <div style={{ marginTop: 18, opacity: m1, transform: `scale(${0.85 + 0.15 * m1})`, transformOrigin: "left center" }}>
          <div style={{ fontSize: 24, color: "#64D2FF", fontWeight: 700, marginBottom: 6 }}>Gravity</div>
          <div style={{ display: "inline-block", background: "#2C2C2E", borderRadius: 22, padding: "14px 22px", fontSize: 34 }}>she's not serious 💀</div>
        </div>
        <div style={{ marginTop: 18, textAlign: "center", opacity: m2, transform: `scale(${0.7 + 0.3 * m2})` }}>
          <span style={{ background: "rgba(255,59,48,.2)", color: "#FF6961", borderRadius: 18, padding: "8px 20px", fontSize: 30, fontWeight: 700 }}>
            Physics left the group
          </span>
        </div>
      </div>
    </Box>
  );
};
// magnifier lens on her face (face sits at the very top of the clip here, ~ (510,150) in source pixels)
const Focus: React.FC<{ t: number; idx: number }> = ({ t, idx }) => {
  const o = vis(t, 8.7, 9.6);
  if (!o) return null;
  const p = sp(t, 8.7, 12, 200);
  const R = 230, Z = 2.3, cx = 540, cy = 640, fx = 540, fy = 150;
  return (
    <div style={{ opacity: o }}>
      <Box x={cx - R} y={cy - R} w={2 * R} style={{ height: 2 * R, borderRadius: R, overflow: "hidden", border: `10px solid ${YEL}`,
        boxShadow: "0 20px 60px rgba(0,0,0,.6)", transform: `scale(${p})` }}>
        <Img src={staticFile(`v58/f/${String(idx).padStart(5, "0")}.jpg`)}
          style={{ position: "absolute", maxWidth: "none", maxHeight: "none", width: 1080 * Z, height: 1920 * Z, left: R - 10 - fx * Z, top: R - 10 - fy * Z }} />
      </Box>
      <Box x={0} y={cy + R + 30} w={1080} style={{ textAlign: "center", opacity: p }}>
        <span style={{ fontFamily: HEAD, fontSize: 80, color: YEL, textShadow: outline(6) }}>LOCKED IN 🎯</span>
      </Box>
    </div>
  );
};
const Stats: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 9.95, 13.6);
  if (!o) return null;
  const p = sp(t, 9.95, 14, 180);
  const e = interpolate(t, [10.2, 11.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const lShow = sp(t, 11.82);
  const l = interpolate(t, [11.85, 12.15, 12.3, 12.75], [0, 0.45, 0.45, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const row = (label: string, v: number, color: string, pct: string, a = 1) => (
    <div style={{ opacity: a, marginTop: 14 }}>
      <div style={{ display: "flex", fontFamily: HEAD, fontSize: 46, marginBottom: 10 }}>
        <span>{label}</span><span style={{ marginLeft: "auto", color }}>{pct}</span>
      </div>
      <Bar v={v} color={color} />
    </div>
  );
  return (
    <Box x={90} y={1130} w={900} style={{ opacity: o, transform: `translateY(${(1 - p) * 120}px)` }}>
      <div style={{ ...card, padding: "16px 34px 30px" }}>
        {row("MAIN CHARACTER ENERGY", e, GRN, `${Math.round(e * 100)}%`)}
        {row("LOGIC", l, RED, `${Math.round(l * 100)}%`, lShow)}
      </div>
    </Box>
  );
};
const SideQuest: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 14.55, 16.05);
  if (!o) return null;
  const p = sp(t, 14.55);
  return (
    <Box x={50} y={250} w={500} style={{ opacity: o, transform: `translateX(${(1 - p) * -420}px)` }}>
      <div style={{ ...card, padding: "22px 28px", border: `3px solid ${YEL}` }}>
        <div style={{ fontFamily: HEAD, fontSize: 44, color: YEL }}>⚔️ NEW SIDE QUEST</div>
        <div style={{ fontSize: 34, fontWeight: 700, marginTop: 10 }}>Grab the bottle</div>
        <div style={{ fontSize: 28, marginTop: 8, color: "rgba(255,255,255,.75)" }}>
          Hands: <span style={{ color: RED, fontWeight: 700 }}>NOT ALLOWED</span>
        </div>
      </div>
    </Box>
  );
};
const GravityBoss: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 16.0, 17.45);
  if (!o) return null;
  const p = sp(t, 16.0, 14, 200);
  return (
    <Box x={90} y={250} w={900} style={{ opacity: o * p }}>
      <div style={{ fontFamily: HEAD, fontSize: 54, color: "#fff", textShadow: outline(5), display: "flex", alignItems: "baseline" }}>
        GRAVITY <span style={{ fontSize: 34, color: RED, marginLeft: 18 }}>BOSS · throwing hands 👊</span>
      </div>
      <div style={{ marginTop: 10, border: "4px solid #000", borderRadius: 10 }}>
        <Bar v={1} color={RED} h={34} />
      </div>
    </Box>
  );
};
const WhoCooked: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 17.95, 19.4);
  if (!o) return null;
  const p = sp(t, 17.95, 9, 260);
  return (
    <Box x={0} y={300} w={1080} style={{ textAlign: "center", opacity: o, transform: `scale(${0.4 + 0.6 * p}) rotate(-4deg)` }}>
      <div style={{ fontFamily: HEAD, fontSize: 120, color: "#fff", textShadow: outline(8), lineHeight: 1.05 }}>
        WHO COOKED<br />THIS? 👨‍🍳
      </div>
    </Box>
  );
};
const IQ: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 19.9, 23.45);
  if (!o) return null;
  const a = sp(t, 19.9), b = sp(t, 21.45);
  const iq1 = Math.round(interpolate(t, [19.95, 20.75], [100, 200], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const iq2 = Math.round(interpolate(t, [21.5, 22.6], [200, -50], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) }));
  const glitch = t > 22.2 && t < 22.5 ? Math.sin(t * 300) * 8 : 0;
  const one = (label: string, v: number, color: string, k: number, x: number, dx = 0) => (
    <Box x={x} y={250} w={450} style={{ opacity: k, transform: `scale(${0.6 + 0.4 * k}) translateX(${dx}px)` }}>
      <div style={{ ...card, padding: "18px 26px", textAlign: "center", border: `3px solid ${color}` }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: "rgba(255,255,255,.75)", letterSpacing: 2 }}>{label}</div>
        <div style={{ fontFamily: HEAD, fontSize: 120, color, lineHeight: 1.1 }}>IQ {v}</div>
      </div>
    </Box>
  );
  return (
    <div style={{ opacity: o }}>
      {one("CONFIDENCE", iq1, GRN, a, 60)}
      {b > 0 && one("EXECUTION", iq2, RED, b, 570, glitch)}
    </div>
  );
};
const Struggle: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 23.85, 26.85);
  if (!o) return null;
  const p = sp(t, 23.85, 14, 200);
  const v = 0.9 + 0.08 * Math.sin(t * 22);
  const pulse = 0.35 + 0.2 * Math.sin(t * 9);
  return (
    <>
      <AbsoluteFill style={{ opacity: o * pulse, background: "radial-gradient(ellipse at center, transparent 55%, rgba(255,40,30,.55) 100%)" }} />
      <Box x={90} y={250} w={900} style={{ opacity: o * p }}>
        <div style={{ fontFamily: HEAD, fontSize: 54, color: "#fff", textShadow: outline(5), display: "flex" }}>
          STRUGGLE METER <span style={{ marginLeft: "auto", color: RED }}>MAX</span>
        </div>
        <div style={{ marginTop: 10, border: "4px solid #000", borderRadius: 10 }}>
          <Bar v={v} color={RED} h={34} />
        </div>
      </Box>
    </>
  );
};
const Manual: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 27.7, 29.95);
  if (!o) return null;
  const p = sp(t, 27.7, 10, 240);
  const strike = interpolate(t, [29.06, 29.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Box x={0} y={280} w={1080} style={{ textAlign: "center", opacity: o, transform: `scale(${0.5 + 0.5 * p})` }}>
      <div style={{ fontFamily: HEAD, fontSize: 130, color: "#fff", textShadow: outline(8), lineHeight: 1.05 }}>
        <span style={{ position: "relative", display: "inline-block", color: strike > 0 ? "#bbb" : "#fff" }}>
          MANUAL
          <span style={{ position: "absolute", left: -10, top: "52%", height: 16, width: `${strike * 104}%`, background: RED, borderRadius: 8, transform: "rotate(-4deg)" }} />
        </span>{" "}
        <span style={{ color: YEL }}>LABOR</span>
      </div>
    </Box>
  );
};
const Result: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 30.4, 32.45);
  if (!o) return null;
  const r = sp(t, 30.4, 14, 200), st = sp(t, 31.76, 9, 320);
  return (
    <div style={{ opacity: o }}>
      <Box x={0} y={740} w={1080} style={{ textAlign: "center", opacity: r }}>
        <span style={{ fontFamily: HEAD, fontSize: 90, color: "#fff", textShadow: outline(6) }}>RESULT:</span>
      </Box>
      {t >= 31.76 && (
        <Box x={0} y={900} w={1080} style={{ display: "flex", justifyContent: "center", opacity: Math.min(1, st * 1.5), transform: `scale(${2.2 - 1.2 * st}) rotate(-8deg)` }}>
          <div style={{ border: `12px solid ${RED}`, borderRadius: 20, padding: "6px 34px", fontFamily: HEAD, fontSize: 130, color: RED, background: "rgba(255,255,255,.88)", lineHeight: 1.1 }}>
            HANDS USED: 0
          </div>
        </Box>
      )}
    </div>
  );
};
const LifeLost: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 32.5, 35.25);
  if (!o) return null;
  const p = sp(t, 32.5, 14, 200);
  const k = interpolate(t, [32.94, 33.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const secs = Math.round(k * 30);
  return (
    <Box x={560} y={1220} w={440} style={{ opacity: o, transform: `translateX(${(1 - p) * 500}px)` }}>
      <div style={{ ...card, padding: "18px 26px" }}>
        <div style={{ display: "flex", fontFamily: HEAD, fontSize: 44 }}>
          <span>❤️ YOUR LIFE</span><span style={{ marginLeft: "auto", color: RED }}>-0:{String(secs).padStart(2, "0")}</span>
        </div>
        <div style={{ marginTop: 12 }}><Bar v={1 - 0.3 * k} color={RED} /></div>
      </div>
    </Box>
  );
};
const NormalHuman: React.FC<{ t: number }> = ({ t }) => {
  const o = vis(t, 35.3, 37.85);
  if (!o) return null;
  const p = sp(t, 35.3), a = sp(t, 36.44);
  return (
    <div style={{ opacity: o }}>
      <Box x={470} y={250} w={570} style={{ transform: `translateX(${(1 - p) * 600}px)` }}>
        <div style={{ ...card, padding: "16px 26px", fontFamily: HEAD, fontSize: 52 }}>
          MEANWHILE, A <span style={{ color: GRN }}>NORMAL HUMAN</span>:
        </div>
      </Box>
      {a > 0 && (
        <Box x={700} y={1090} style={{ opacity: a, transform: `scale(${0.5 + 0.5 * a})`, transformOrigin: "left top" }}>
          <div style={{ fontFamily: HEAD, fontSize: 64, color: GRN, textShadow: outline(6), lineHeight: 1 }}>✅ USES HAND</div>
        </Box>
      )}
    </div>
  );
};
const Subscribe: React.FC<{ t: number }> = ({ t }) => {
  if (t < 37.9) return null;
  const p = sp(t, 37.9, 10, 240);
  const clicked = t >= 38.42;
  const press = t >= 38.42 && t < 38.55 ? 0.92 : 1;
  const cx = interpolate(t, [37.95, 38.4], [1000, 640], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const cy = interpolate(t, [37.95, 38.4], [1200, 800], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const c = sp(t, 39.28, 13, 200);
  const typed = "zero hands 😳".slice(0, Math.max(0, Math.floor((t - 39.6) * 14)));
  const blink = Math.floor(t * 3) % 2 === 0;
  const out = interpolate(t, [40.3, TOTAL], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ opacity: out }}>
      <Box x={0} y={700} w={1080} style={{ display: "flex", justifyContent: "center", transform: `scale(${(0.4 + 0.6 * p) * press})` }}>
        <div style={{ background: clicked ? "#3A3A3C" : "#FF0000", color: "#fff", borderRadius: 70, padding: "26px 64px", fontFamily: UI, fontWeight: 800, fontSize: 64, boxShadow: "0 18px 50px rgba(0,0,0,.5)", display: "flex", gap: 20, alignItems: "center" }}>
          {clicked ? "SUBSCRIBED ✓" : "SUBSCRIBE"} <span style={{ fontSize: 54 }}>🔔</span>
        </div>
      </Box>
      <Box x={cx} y={cy} style={{ transform: `scale(${press})` }}>
        <svg width={90} height={110} viewBox="0 0 24 30">
          <path d="M2 1 L2 24 L8 18 L12 28 L16 26 L12 17 L20 17 Z" fill="#fff" stroke="#000" strokeWidth={1.6} strokeLinejoin="round" />
        </svg>
      </Box>
      {c > 0 && (
        <Box x={110} y={900} w={860} style={{ opacity: c, transform: `translateY(${(1 - c) * 60}px)` }}>
          <div style={{ ...card, padding: "22px 30px", display: "flex", alignItems: "center", gap: 20 }}>
            <span style={{ fontSize: 46 }}>💬</span>
            <span style={{ fontSize: 40, color: typed ? "#fff" : "rgba(255,255,255,.5)" }}>
              {typed || "Add a comment..."}{blink ? "|" : ""}
            </span>
          </div>
        </Box>
      )}
    </div>
  );
};

// ---------- captions (word by word, from the narration) ----------
type Page = { w: [string, number, number][]; a: number; b: number };
const PAGES: Page[] = (() => {
  const pages: Page[] = [];
  let cur: [string, number, number][] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const nxt = WORDS[i + 1];
    const brk = !nxt || /[.?!,:]$/.test(w[0]) || cur.length >= 3 || nxt[1] - w[2] > 0.35;
    if (brk) { pages.push({ w: cur, a: cur[0][1] - 0.06, b: 0 }); cur = []; }
  });
  pages.forEach((p, i) => (p.b = i + 1 < pages.length ? Math.min(pages[i + 1].a, p.w[p.w.length - 1][2] + 0.5) : p.w[p.w.length - 1][2] + 0.5));
  return pages;
})();
const KEY = /^(zero|hands|physics|focus|hundred|percent|logic|gravity|cooked|IQ|negative|fifty|life|manual|zero\.|absolute|thirty|subscribe|comment|normal)/i;
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const pg = PAGES.find((p) => t >= p.a && t < p.b);
  if (!pg) return null;
  return (
    <Box x={40} y={1560} w={1000} style={{ textAlign: "center" }}>
      {pg.w.map(([txt, a], i) => {
        const on = t >= a - 0.03;
        const isCur = on && !(pg.w[i + 1] && t >= pg.w[i + 1][1] - 0.03);
        const k = sp(t, a - 0.03, 12, 300);
        const clean = txt.replace(/[.,:]$/, "");
        return (
          <span key={i} style={{
            display: "inline-block", margin: "0 12px", fontFamily: HEAD, fontSize: 92, lineHeight: 1.05,
            color: isCur || KEY.test(clean) && on ? YEL : "#fff", opacity: on ? 1 : 0.35,
            textShadow: outline(7), transform: `scale(${on ? 0.85 + 0.15 * k + (isCur ? 0.06 : 0) : 0.85})`,
          }}>{clean.toUpperCase()}</span>
        );
      })}
    </Box>
  );
};

// ---------- main ----------
export const V58: React.FC<{ silent?: boolean; times?: number[] }> = ({ silent, times }) => {
  const frame = useCurrentFrame();
  const t = times ? times[frame] ?? 0 : frame / FPS;
  const src = srcAt(t);
  const idx = Math.max(1, Math.min(NSRC, Math.round(src * 60) + 1));
  const cam = camAt(t);
  const sh = shakeAt(t);
  const rewind = t >= 0.9 && t < 1.3;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {!silent && !times && <Html5Audio src={staticFile("v58/mix-norm.wav")} />}
      <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) scale(${cam.s})`, transformOrigin: `${cam.x}px ${cam.y}px` }}>
        <Img src={staticFile(`v58/f/${String(idx).padStart(5, "0")}.jpg`)} style={{ width: 1080, height: 1920, filter: rewind ? "saturate(.6) contrast(1.2) hue-rotate(-12deg)" : undefined }} />
      </AbsoluteFill>
      {/* soft top/bottom shade so white text reads */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.28) 0%, transparent 22%, transparent 74%, rgba(0,0,0,.35) 100%)" }} />
      <Rewind t={t} />
      <HoldUp t={t} />
      <ZeroHands t={t} />
      <NoWay t={t} />
      <GroupChat t={t} />
      <Focus t={t} idx={idx} />
      <Stats t={t} />
      <SideQuest t={t} />
      <GravityBoss t={t} />
      <WhoCooked t={t} />
      <IQ t={t} />
      <Struggle t={t} />
      <Manual t={t} />
      <Result t={t} />
      <LifeLost t={t} />
      <NormalHuman t={t} />
      <Subscribe t={t} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};

// key frames to check before the full render
export const V58_LOOK = [0.0, 0.5, 1.1, 3.2, 4.3, 6.8, 9.3, 11.0, 12.6, 15.0, 16.7, 18.6, 20.4, 22.4, 25.0, 29.4, 32.0, 33.8, 36.8, 38.3, 39.9, 40.55];
