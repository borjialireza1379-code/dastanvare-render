// v78 «Das Hand-Hirn-Modell» (KiJu Home): seven scenes in one continuous paper stage, driven by times.json and words.json.
// Smooth 30 fps motion (user: no stop-motion). Thumb = feeling (orange), fingers = thinking. Closed = calm, open = overwhelmed.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Freeze, Img, staticFile, useCurrentFrame } from "remotion";
import { K, useReady } from "./base";
import { ICON } from "./icons";
import { Pose, cmix, foldHand } from "./foldhand";
import { framePieces, roomPieces, wavePieces } from "./foldroom";
import { Layer, Piece, Pt, renderRelief } from "./relief";
import E from "./times.json";
import WORDS from "./words.json";

type C = CanvasRenderingContext2D;
export const V78_FPS = 30;
export const V78_FRAMES = Math.round(E.total * V78_FPS);
const W = WORDS as [number, number][];

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lp = (t: number, a: number, d: number) => cl((t - a) / d);
/** soft at both ends, no sudden start: quintic smoothstep */
const io = (t: number, a: number, d: number) => { const x = lp(t, a, d); return x * x * x * (x * (6 * x - 15) + 10); };
const eo = (t: number, a: number, d: number) => 1 - (1 - lp(t, a, d)) ** 3;
const ei = (t: number, a: number, d: number) => lp(t, a, d) ** 2;
const rot = (x: number, y: number, a: number): Pt => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// ---------- speech bubbles ----------
type Bub = { word: string; x: number; y: number; w: number; r: number; s?: number; tail: -1 | 1; tone: number; z?: number };
const BH = 118, TONE: [string, string, string][] = [["#fbf5ec", "#f3eadd", "#fffdf8"], ["#dcebc8", "#cfe2b6", "#f4f9ea"], ["#c3dc9a", "#b6d28a", "#ecf5da"]];
/** outline of a bubble in its own frame, with a small tail at the lower edge */
const bubbleShape = (w: number, tail: number): Pt[] => {
  const a = w / 2, b = BH / 2, r = 52, o: Pt[] = [];
  const arc = (cx: number, cy: number, a0: number) => { for (let k = 0; k <= 6; k++) { const q = ((a0 + k * 15) * Math.PI) / 180; o.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
  arc(a - r, -b + r, -90); arc(a - r, b - r, 0);
  const tx = tail * (a - r - 34);
  if (tail > 0) o.push([tx + 26, b], [tx + 38, b + 38], [tx - 24, b]); else o.push([tx + 24, b], [tx - 38, b + 38], [tx - 26, b]);
  arc(-a + r, b - r, 90); arc(-a + r, -b + r, 180);
  return o;
};
const bubblePiece = (q: Bub): Piece => {
  const s = q.s ?? 1, [c1, c2, core] = TONE[q.tone];
  return { poly: bubbleShape(q.w, q.tail).map(([x, y]) => { const [a, b] = rot(x * s, y * s, q.r); return [q.x + a, q.y + b]; }), z: q.z ?? -12, rise: [0.55, 9], col: c1, col2: c2, core, rag: 1.4, torn: 3.4, crumple: 1.7, facet: 74, grain: 0.8, print: true, seed: 140 + q.word.length * 1.7 + q.tone, at: { o: [q.x, q.y], a: q.r, s } };
};

/** the pile of the opening: [word, x, y, width, turn, tone, arrives at] */
const PILE: [string, number, number, number, number, number, number][] = [
  ["Erstens …", 296, 706, 288, -0.05, 1, -2], ["Und darum", 786, 700, 316, 0.06, 0, -2], ["Außerdem", 540, 640, 306, -0.02, 2, -2], ["Hör mal zu:", 270, 556, 330, 0.05, 0, -0.75],
  ["Verstehst du?", 782, 546, 372, -0.05, 1, -0.35], ["Zweitens …", 512, 470, 312, 0.04, 0, 0.2], ["Deshalb", 262, 398, 250, -0.07, 2, 0.62], ["Weil …", 782, 392, 230, 0.07, 0, 1.0],
  ["Das ist so:", 520, 308, 306, -0.03, 1, 1.42], ["Und deswegen", 770, 238, 372, 0.05, 0, 1.85], ["Drittens …", 322, 232, 292, 0.05, 1, 2.2],
];
const pileAt = (t: number): Bub[] => {
  if (t > E.pileOut[0] + E.pileOut[1] + 0.3) return [];
  return PILE.map(([word, x, y, w, r, tone, at], i) => {
    const k = eo(t, at, 1.05), out = ei(t, E.pileOut[0] + (PILE.length - i) * 0.012, E.pileOut[1]);
    return { word, x: x + (1 - k) * (x < 540 ? -60 : 60), y: mix(-110, y, k) + 3 * Math.sin(t * 1.3 + i) + out * 1250, w, r: r + (1 - k) * (i % 2 ? 0.22 : -0.22) + out * (i % 2 ? 0.16 : -0.14), tail: x < 540 ? -1 : 1, tone, z: -34 + i * 2.2 };
  });
};
/** scene 5: a bubble comes down, finds nothing to hold it, slides through behind the open fingers and falls */
const FALL: [string, number, number, number, number, 1 | -1][] = [ // word, width, tone, x of the gap, turn, side
  ["Weil …", 230, 0, 468, 0.05, -1], ["Außerdem", 306, 1, 640, -0.05, 1], ["Deshalb", 250, 2, 548, 0.06, -1], ["Erstens …", 288, 0, 660, -0.05, 1], ["Verstehst du?", 372, 1, 500, 0.04, -1],
];
const fallAt = (t: number): Bub[] => FALL.flatMap(([word, w, tone, gx, r, side], i): Bub[] => {
  const s = t - E.drop[i];
  if (s < 0 || s > 2.6) return [];
  // comes down, slows at the fingertips, then slips: one smooth height curve
  const a = eo(s, 0, 0.95), b = ei(s, 0.8, 1.45), y = mix(-120, 306, a) + b * 1330, tip = io(s, 0.72, 1.0);
  return [{ word, w, tone, x: gx + side * (tip * 34 + io(s, 0.95, 1.2) * 250), y, r: r + side * tip * 0.34 + side * b * 0.3, tail: side > 0 ? 1 : -1, s: 0.94, z: -16 }];
});

// ---------- labels ----------
type Tag = { word: string; icon: string; x: number; y: number; w: number; rot: number };
const TAGS: Tag[] = [
  { word: "denkt", icon: "bulb", x: 212, y: 448, w: 206, rot: -0.035 },
  { word: "hört zu", icon: "ear", x: 392, y: 236, w: 246, rot: 0.02 },
  { word: "wägt ab", icon: "scale", x: 694, y: 232, w: 262, rot: -0.02 },
  { word: "beruhigt", icon: "calm", x: 828, y: 408, w: 276, rot: 0.03 },
  { word: "fühlt", icon: "bell", x: 206, y: 968, w: 206, rot: -0.03 },
];
/** k = 0 hidden … 1 there: first the pin, then the thread runs out, then the card opens */
const tagState = (t: number, i: number) => {
  const on = i === 4 ? E.feel : E.tags[i], out = i === 4 ? E.feelOut : E.tagsOut + i * 0.1;
  const k = lp(t, on, 0.95) * (1 - lp(t, out, 0.8));
  return { pin: io(k, 0, 0.35), run: io(k, 0.12, 0.6), card: io(k, 0.45, 0.55), off: i === 4 ? 0 : io(t, E.pale[0] + i * 0.12, E.pale[1]) };
};
const tagPieces = (g: Tag, to: Pt, z: number, i: number, q: ReturnType<typeof tagState>): Piece[] => {
  if (q.pin <= 0.02) return [];
  const o = i === 4, c1 = o ? "#d2652a" : cmix("#6f9640", "#b3bea2", q.off), c2 = o ? "#c0551d" : cmix("#5f8533", "#a6b194", q.off);
  const out: Piece[] = [], m: Pt = [mix(g.x, to[0], 0.75), mix(g.y, to[1], 0.3)], n = 18;
  if (q.run > 0.03) {
    const L: Pt[] = [], R: Pt[] = [];
    for (let k = 0; k <= n; k++) {
      const u = 1 - q.run * (1 - k / n), x = (1 - u) ** 2 * g.x + 2 * u * (1 - u) * m[0] + u * u * to[0], y = (1 - u) ** 2 * g.y + 2 * u * (1 - u) * m[1] + u * u * to[1];
      const dx = 2 * (1 - u) * (m[0] - g.x) + 2 * u * (to[0] - m[0]), dy = 2 * (1 - u) * (m[1] - g.y) + 2 * u * (to[1] - m[1]), l = Math.hypot(dx, dy) || 1;
      L.push([x - (dy / l) * 2.6, y + (dx / l) * 2.6]); R.push([x + (dy / l) * 2.6, y - (dx / l) * 2.6]);
    }
    out.push({ poly: [...L, ...R.reverse()], z: z + 8, rise: [1, 3], col: c1, col2: c2, rag: 0.3, crumple: 0, grain: 0.6, cast: false, seed: 90 + i, at: { o: to, a: 0, s: 1 } });
  }
  const disc = (r: number): Pt[] => Array.from({ length: 16 }, (_, k): Pt => [to[0] + r * q.pin * Math.cos((k / 16) * 6.2832), to[1] + r * q.pin * Math.sin((k / 16) * 6.2832)]);
  out.push({ poly: disc(15), z: z + 6, rise: [0.8, 5], col: "#fbf4ea", col2: "#f0e5d7", rag: 0.4, crumple: 0.2, grain: 0.5, seed: 95 + i, at: { o: to, a: 0, s: 1 } });
  out.push({ poly: disc(8), z: z + 10, rise: [0.8, 4], col: c1, col2: c2, rag: 0.3, crumple: 0.2, grain: 0.5, seed: 100 + i, at: { o: to, a: 0, s: 1 } });
  if (q.card > 0.03) {
    const s = q.card, at = { o: [g.x, g.y] as Pt, a: g.rot, s };
    const card = (w: number, h: number, c: number): Pt[] => ([[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]] as Pt[]).map(([x, y]) => { const [a, b] = rot(x * s, y * s, g.rot); return [g.x + a, g.y + b]; });
    out.push({ poly: card(g.w + 20, 100, 13), z: 16, col: "#fbf3e8", col2: "#f1e5d6", core: "#fffdf8", rag: 2, torn: 4, crumple: 1.6, facet: 70, seed: 105 + i, at });
    out.push({ poly: card(g.w, 80, 9), z: 23, col: c1, col2: c2, core: o ? "#fbd9bf" : "#e6efcf", rag: 1.3, torn: 2.2, crumple: 1.8, facet: 60, print: true, seed: 110 + i, at });
  }
  return out;
};

// ---------- the feeling spreads: torn sheets behind the hand ----------
const heatPieces = (t: number, k: number, x: number, y: number): Piece[] => k <= 0.01 ? [] : [[520, "#fbdccf", "#f6cdbb"], [418, "#efaa82", "#e99b70"], [318, "#e58350", "#dc7440"]].map(([r, a, b], i): Piece => {
  const R = (r as number) * Math.min(1, k * (1 + 0.1 * i)) * (1 + 0.018 * Math.sin(t * 2.1 - i * 0.9)), n = 60;
  const poly = Array.from({ length: n }, (_, j): Pt => { const u = (j / n) * Math.PI * 2, w = 1 + 0.045 * Math.sin(u * 5 + i * 2 + t * 0.35) + 0.03 * Math.sin(u * 8 - i - t * 0.28); return [x + Math.cos(u) * R * w * 0.86, y + Math.sin(u) * R * w]; });
  return { poly, z: -28 + i * 5, col: a as string, col2: b as string, core: "#fdeadd", rag: 1.8, torn: 5, crumple: 2, facet: 90, seed: 200 + i * 3, at: { o: [x, y], a: 0, s: 1 } };
});

// ---------- words ----------
type Cap = { i: number; text: string; end: number };
const CAPS: Cap[] = [
  { i: 6, text: "Die Antwort liegt|in deiner Hand.", end: 6.55 },
  { i: 12, text: "Leg den Daumen|in die Handfläche.", end: 9.1 },
  { i: 18, text: "Das ist der Gefühlsteil|im Gehirn.", end: 11.4 },
  { i: 24, text: "Hier geht|der Alarm los.", end: 13.45 },
  { i: 29, text: "Jetzt leg die vier|Finger darüber.", end: 15.78 },
  { i: 35, text: "Das ist der Teil,|der denkt.", end: 17.5 },
  { i: 41, text: "Er hört zu,|wägt ab", end: 19.44 },
  { i: 46, text: "und beruhigt|die Gefühle.", end: 21.3 },
  { i: 50, text: "Aber starker|Stress", end: 23.02 },
  { i: 53, text: "schwächt genau|diesen Teil.", end: 24.95 },
  { i: 57, text: "Die Finger|gehen hoch,", end: 26.44 },
  { i: 61, text: "und das Gefühl|übernimmt das Steuer.", end: 28.75 },
  { i: 67, text: "Um deine Erklärung|zu verstehen,", end: 30.68 },
  { i: 72, text: "braucht dein Kind|genau diese Finger.", end: 33.08 },
  { i: 78, text: "Und die sind|gerade nicht da.", end: 35.1 },
  { i: 84, text: "Hilf ihm also erst,|ruhig zu werden.", end: 37.9 },
  { i: 91, text: "Bleib bei ihm.", end: 39.3 },
  { i: 94, text: "Ruhige Stimme,|wenige Worte.", end: 42.2 },
  { i: 98, text: "Wenn die Finger|wieder unten sind,", end: 44.18 },
  { i: 104, text: "dann rede.", end: 45.48 },
  { i: 106, text: "Dieselbe Erklärung|kommt jetzt an.", end: 99 },
];
const INK = K.navy; // #273B57, the KiJu navy
let print: HTMLCanvasElement | null = null;
const spaced = (c: C, v: string) => { (c as unknown as { letterSpacing: string }).letterSpacing = v; };
/** flat print of this moment: only pieces marked `print` show it */
const decal = (t: number, bubs: Bub[], tags: ReturnType<typeof tagState>[], panel: number) => {
  const p = (print ??= document.createElement("canvas"));
  if (p.width !== 2160) { p.width = 2160; p.height = 3840; }
  const c = p.getContext("2d")! as C; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 1080, 1920); c.textBaseline = "middle"; c.globalAlpha = 1;
  for (const b of bubs) {
    c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.scale(b.s ?? 1, b.s ?? 1);
    c.globalCompositeOperation = "destination-out"; c.beginPath(); bubbleShape(b.w, b.tail).forEach(([x, y]) => c.lineTo(x, y)); c.fill();
    c.globalCompositeOperation = "source-over"; c.font = "640 52px Fraunces78"; spaced(c, "-0.6px"); c.textAlign = "center"; c.fillStyle = INK; c.fillText(b.word, 0, 2); c.restore();
  }
  TAGS.forEach((g, i) => {
    const q = tags[i]; if (q.card <= 0.03) return;
    c.save(); c.translate(g.x, g.y); c.rotate(g.rot); c.scale(q.card, q.card);
    c.globalCompositeOperation = "destination-out"; c.fillRect(-g.w / 2, -40, g.w, 80); c.globalCompositeOperation = "source-over";
    c.font = "640 46px Fraunces78"; c.textAlign = "left"; c.fillStyle = c.strokeStyle = "#fffaf2"; c.lineCap = c.lineJoin = "round"; spaced(c, "-0.4px");
    const w = c.measureText(g.word).width, x0 = -(w + 64) / 2; c.fillText(g.word, x0 + 64, 1);
    c.translate(x0 + 24, 0); c.scale(0.84, 0.84);
    // the alarm bell swings softly
    if (i === 4) { let a = 0; for (const h of E.alarm) { const s = t - h; if (s > 0) a += 0.3 * Math.sin(s * 9.5) * Math.exp(-s * 2.2) * Math.min(1, s * 6); } c.translate(0, -22); c.rotate(a); c.translate(0, 22); }
    ICON[g.icon](c); c.restore();
  });
  // the wavy sheet covers everything printed behind it
  c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); wavePieces(panel)[1].poly.forEach(([x, y]) => c.lineTo(x, y - 7)); c.closePath(); c.fill(); c.restore();
  return p;
};
/** question and subtitles: printed flat on the finished picture, so the navy stays exactly the KiJu navy in every light */
const words = (c: C, t: number, panel: number, zoom: number) => {
  c.save(); c.translate(540, 860); c.scale(zoom, zoom); c.translate(-540, -860); c.textBaseline = "middle";
  c.textAlign = "left"; c.fillStyle = INK;
  const lines = (rows: string[], cy: number, size: number, lead: number, i0: number, draw: (w: string, x: number, y: number, n: number) => void) => {
    c.font = `640 ${size}px Fraunces78`; spaced(c, `${-size * 0.02}px`);
    const big = Math.max(...rows.map((l) => c.measureText(l).width)), f = Math.min(1, 850 / big), sz = size * f; c.font = `640 ${sz}px Fraunces78`; spaced(c, `${-sz * 0.02}px`);
    let n = i0; rows.forEach((l, j) => { let x = 540 - c.measureText(l).width / 2; const y = cy + (j - (rows.length - 1) / 2) * lead; for (const w of l.split(" ")) { draw(w, x, y, n++); x += c.measureText(`${w} `).width; } });
  };
  // the question stands there from the first frame; the spoken word is lit
  const q = 1 - io(t, E.panelDown[0] - 0.05, 0.45);
  if (q > 0) lines(["Warum hilft", "Erklären im", "Wutanfall", "nicht?"], 1676 + panel, 148, 150, 0, (w, x, y, n) => { c.globalAlpha = q; c.fillStyle = n === 2 ? K.g5 : n === 4 ? "#dc5a1a" : INK; c.fillText(w, x, y); });
  c.fillStyle = INK;
  for (const k of CAPS) {
    const s0 = W[k.i][0]; if (t < s0 - 0.14 || t > k.end) continue;
    const out = 1 - io(t, k.end - 0.2, 0.2), cy = 1504 - (k.i === 106 ? 46 : 0);
    lines(k.text.split("|"), cy, 84, 94, k.i, (w, x, y, n) => { const e = eo(t, W[n][0] - 0.12, 0.34); if (e <= 0) return; c.globalAlpha = Math.min(1, e * 1.5) * out; c.fillText(w, x, y + (1 - e) * 16); });
  }
  c.restore();
};

// ---------- the moment ----------
export const drawAt = (c: C, t: number, S: number) => {
  // hand: fingers one after another, never all at once
  const curl = [0, 1, 2, 3].map((i) => {
    let k = io(t, E.close[0] + i * E.close[2], E.close[1]);
    k = mix(k, 0, io(t, E.open[0] + i * E.open[2], E.open[1]));
    k = mix(k, 0.3 - i * 0.03, io(t, E.back[0] + i * 0.12, E.back[1]));
    k = mix(k, 1, io(t, E.close2[0] + (3 - i) * E.close2[2], E.close2[1]));
    return cl(k + (0.012 + 0.006 * Math.sin(t * 1.15 + i * 0.7)) * (1 - k)); // it never stands quite still
  }) as Pose["curl"];
  const shut = (curl[0] + curl[1] + curl[2] + curl[3]) / 4, thumb = io(t, E.thumb[0], E.thumb[1]);
  const stress = io(t, E.stress[0], E.stress[1]) * (1 - io(t, E.ease[0], E.ease[1])), over = io(t, E.takeover[0], E.takeover[1]) * (1 - io(t, E.ease[0], E.ease[1]));
  const alarm = E.alarm.reduce((a, h) => { const s = t - h; return s <= 0 ? a : a + (s / 0.3) * Math.exp(1 - s / 0.3) * 0.5; }, 0);
  const heat = cl(0.25 * thumb * (1 - io(t, E.calm[0], E.calm[1])) + 0.5 * stress + 0.5 * over + 0.3 * alarm);
  const rise = 1 - eo(t, E.handIn[0], E.handIn[1]) ** 1.0, s = mix(1.08, 1.33, io(shut, 0, 1)) * (1 + 0.004 * Math.sin(t * 1.5) * (1 - stress));
  const nod = (() => { const q = t - (E.land[0] + E.land[1] - 0.25); return q > 0 ? 11 * (q / 0.4) * Math.exp(1 - q / 0.4) : 0; })();
  const x = 540 + 6 * s, y = mix(1142, 1132, shut) + rise * 1080 + 2.5 * Math.sin(t * 0.9) + nod;
  const hand = foldHand({ curl, thumb, orange: io(t, E.thumb[0] + 0.1, 1.25), heat }, { x, y, s });
  const glow = 0.1 * thumb + 0.09 * thumb * (1 - shut) + 0.3 * alarm + stress * 0.12 + over * (0.34 + 0.07 * Math.sin((t - E.takeover[0]) * 4.2));

  // paper that speaks
  const pile = pileAt(t), fall = t > E.drop[0] && t < 35 ? fallAt(t) : [], near: Bub[] = [], rest: Bub[] = [];
  if (t > E.here && t < E.hereOut + 1) { const a = eo(t, E.here, 1.5), b = io(t, E.hereOut, 0.9); near.push({ word: "Ich bin da.", w: 306, tone: 0, tail: -1, x: mix(1260, 866, a) + b * 420, y: 1006 + (1 - a) * 50 + 4 * Math.sin(t * 1.2) - b * 30, r: 0.03 + (1 - a) * 0.12, s: 0.84, z: 62 }); }
  if (t > E.land[0]) { const a = eo(t, E.land[0], E.land[1]); rest.push({ word: "Weil …", w: 270, tone: 0, tail: 1, x: 540 + (1 - a) * 90 + 2, y: mix(-150, 440, a) + nod + 2.5 * Math.sin(t * 0.9) * a, r: mix(0.16, -0.015, a), s: 1.34, z: 8 }); }
  const st = TAGS.map((_, i) => tagState(t, i));
  const tags = TAGS.flatMap((g, i) => tagPieces(g, hand.pins[i], i === 4 ? 40 * s : (mix(20, 88, curl[i]) + 62 * Math.sin(Math.PI * cl(curl[i]))) * s, i, st[i]));
  const lift = 1 - io(t, E.panelDown[0], E.panelDown[1]), panel = -536 * lift, still = lift <= 0;
  const layers: Layer[] = [
    { key: "room", pieces: roomPieces() },
    [...heatPieces(t, Math.min(1, 0.5 * stress + 0.5 * over + 1.15 * alarm), x - 20 * s, y - 185 * s), ...pile.map(bubblePiece), ...fall.map(bubblePiece), ...rest.map(bubblePiece), ...(rise < 1 && t > E.handIn[0] ? hand.pieces : []), ...tags, ...near.map(bubblePiece), ...(still ? [] : wavePieces(panel, -536 * (1 - io(t, E.panelDown[0] + 0.08, E.panelDown[1])) - 6 * lift))],
    ...(still ? [{ key: "wave", pieces: wavePieces() }] : []),
    { key: "frame", pieces: framePieces() },
  ];
  const zoom = 1 + 0.022 * io(t, 6, 10) + 0.034 * io(t, E.stress[0], 5.5) - 0.044 * io(t, E.ease[0], 6);
  c.drawImage(renderRelief(layers, decal(t, [...pile, ...fall, ...rest, ...near], st, panel), 1080, 1920, S, { lamp: [x - 20 * s, y - 185 * s, 235 * s * (1 + 0.35 * over), glow], mood: 0.75 * stress, cam: [540, 860, zoom] }), 0, 0);
  words(c, t, panel, zoom);
};

const Stage: React.FC<{ t: number; ss?: number }> = ({ t, ss = 2 }) => {
  const ref = useRef<HTMLCanvasElement>(null), ok = useReady();
  useLayoutEffect(() => { const c = ref.current?.getContext("2d"); if (c && ok) { const a = performance.now(); drawAt(c, t, ss); console.log(`relief ${t.toFixed(2)}: ${Math.round(performance.now() - a)} ms`); } }, [t, ok, ss]);
  const l = io(t, E.logo, 0.8);
  return (
    <AbsoluteFill style={{ background: K.g2 }}>
      <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />
      {l > 0 && <Img src={staticFile("v78/logo.svg")} style={{ position: "absolute", left: 420, width: 240, top: 1574, opacity: l, transform: `translateY(${(1 - l) * 12}px)` }} />}
    </AbsoluteFill>
  );
};

/** always silent: voice and mix stay on this PC (finish.ps1 joins them) */
export const V78: React.FC<{ silent?: boolean }> = () => <Stage t={useCurrentFrame() / V78_FPS} />;
/** speed test for the render server */
export const V78TEST_FPS = 30, V78TEST_FRAMES = 16;
export const V78TEST: React.FC<{ silent?: boolean }> = () => <Stage t={26 + useCurrentFrame() / V78_FPS} />;
export const V78Look: React.FC<{ at?: number; ss?: number }> = ({ at = 0, ss = 2 }) => <Freeze frame={0}><Stage t={at} ss={ss} /></Freeze>;

/** contact sheet for checks: 12 moments, 6 × 2 */
export const V78Sheet: React.FC<{ at?: string }> = ({ at = "" }) => {
  const ref = useRef<HTMLCanvasElement>(null), ok = useReady();
  useLayoutEffect(() => {
    const c = ref.current?.getContext("2d"); if (!c || !ok) return;
    const one = document.createElement("canvas"); one.width = 1080; one.height = 1920; const o = one.getContext("2d")!;
    String(at).split("_").filter(Boolean).forEach((v, i) => { drawAt(o, Number(v), 1); const x = (i % 6) * 360, y = Math.floor(i / 6) * 640; c.imageSmoothingQuality = "high"; c.drawImage(one, x, y, 360, 640); c.fillStyle = "#fff"; c.fillRect(x, y, 78, 28); c.fillStyle = "#000"; c.font = "22px sans-serif"; c.fillText(v, x + 6, y + 21); });
  }, [ok, at]);
  return <canvas ref={ref} width={2160} height={1920} />;
};