// Sample frame of v78 in real paper relief. at = 0 closed … 1 open, 2 = plain open hand without labels.
import React from "react";
import { AbsoluteFill } from "remotion";
import { K, useCanvas } from "./base";
import { ICON } from "./icons";
import { Pose, cmix, foldHand } from "./foldhand";
import { frontPieces, roomPieces } from "./foldroom";
import { Piece, Pt, renderRelief } from "./relief";

type C = CanvasRenderingContext2D;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (v: number) => Math.min(1, Math.max(0, v));
const e = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const FONT = "640 46px Fraunces78";

type Tag = { word: string; icon: string; x: number; y: number; w: number; rot: number };
const TAGS: Tag[] = [
  { word: "denkt", icon: "bulb", x: 212, y: 448, w: 206, rot: -0.035 },
  { word: "hört zu", icon: "ear", x: 392, y: 236, w: 246, rot: 0.02 },
  { word: "wägt ab", icon: "scale", x: 694, y: 232, w: 262, rot: -0.02 },
  { word: "beruhigt", icon: "calm", x: 828, y: 408, w: 276, rot: 0.03 },
  { word: "fühlt", icon: "bell", x: 206, y: 968, w: 206, rot: -0.03 },
];
/** a label: thread, pin, torn cream card, coloured card. Words and icons go to the flat print layer. */
const tagPieces = (t: Tag, to: Pt, z: number, i: number, off: number): Piece[] => {
  // the thinking labels lose colour while the fingers are up
  const o = i === 4, c1 = o ? "#d2652a" : cmix("#6f9640", "#a8b792", off), c2 = o ? "#c0551d" : cmix("#5f8533", "#9aab84", off), co = Math.cos(t.rot), si = Math.sin(t.rot);
  const R = (x: number, y: number): Pt => [t.x + x * co - y * si, t.y + x * si + y * co];
  const card = (w: number, h: number, c: number): Pt[] => [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]].map(([x, y]) => R(x, y));
  const m: Pt = [mix(t.x, to[0], 0.75), mix(t.y, to[1], 0.3)], n = 22, L: Pt[] = [], Q: Pt[] = [];
  for (let k = 0; k <= n; k++) {
    const u = k / n, x = (1 - u) ** 2 * t.x + 2 * u * (1 - u) * m[0] + u * u * to[0], y = (1 - u) ** 2 * t.y + 2 * u * (1 - u) * m[1] + u * u * to[1];
    const dx = 2 * (1 - u) * (m[0] - t.x) + 2 * u * (to[0] - m[0]), dy = 2 * (1 - u) * (m[1] - t.y) + 2 * u * (to[1] - m[1]), l = Math.hypot(dx, dy) || 1;
    L.push([x - (dy / l) * 2.6, y + (dx / l) * 2.6]); Q.push([x + (dy / l) * 2.6, y - (dx / l) * 2.6]);
  }
  const disc = (r: number): Pt[] => Array.from({ length: 16 }, (_, k): Pt => [to[0] + r * Math.cos((k / 16) * 6.2832), to[1] + r * Math.sin((k / 16) * 6.2832)]);
  return [
    { poly: [...L, ...Q.reverse()], z: z + 8, rise: [1, 3], col: c1, col2: c2, rag: 0.3, crumple: 0, grain: 0.6, cast: false, seed: 90 + i },
    { poly: disc(15), z: z + 6, rise: [0.8, 5], col: "#fbf4ea", col2: "#f0e5d7", rag: 0.4, crumple: 0.2, grain: 0.5, seed: 95 + i },
    { poly: disc(8), z: z + 10, rise: [0.8, 4], col: c1, col2: c2, rag: 0.3, crumple: 0.2, grain: 0.5, seed: 100 + i },
    { poly: card(t.w + 20, 100, 13), z: 16, col: "#fbf3e8", col2: "#f1e5d6", core: "#fffdf8", rag: 2, torn: 4, crumple: 1.6, facet: 70, seed: 105 + i },
    { poly: card(t.w, 80, 9), z: 23, col: c1, col2: c2, core: o ? "#fbd9bf" : "#e6efcf", rag: 1.3, torn: 2.2, crumple: 1.8, facet: 60, print: true, seed: 110 + i },
  ];
};

/** flat print: caption and label words */
let print: HTMLCanvasElement | null = null;
const decal = (lines: string[], tags: boolean) => {
  const p = (print ??= document.createElement("canvas")); p.width = 2160; p.height = 3840;
  const c = p.getContext("2d")! as C; c.scale(2, 2); c.textBaseline = "middle";
  p.style.fontVariationSettings = '"SOFT" 100, "WONK" 0, "opsz" 144';
  c.fillStyle = "#1d2f4c"; // navy, a touch deeper because the sun lies on it
   c.textAlign = "center"; c.font = "640 84px Fraunces78"; (c as unknown as { letterSpacing: string }).letterSpacing = "-1.7px";
  lines.forEach((l, i) => c.fillText(l, 540, 1504 + (i - (lines.length - 1) / 2) * 94));
  if (tags) for (const t of TAGS) {
    c.save(); c.translate(t.x, t.y); c.rotate(t.rot);
    c.font = FONT; c.textAlign = "left"; c.fillStyle = c.strokeStyle = "#fffaf2"; c.lineCap = c.lineJoin = "round"; (c as unknown as { letterSpacing: string }).letterSpacing = "-0.4px";
    const w = c.measureText(t.word).width, x0 = -(w + 64) / 2; c.fillText(t.word, x0 + 64, 1);
    c.translate(x0 + 24, 0); c.scale(0.84, 0.84); ICON[t.icon](c); c.restore();
  }
  return p;
};

export const drawRelief = (c: C, at: number, S: number) => {
  const a = Math.min(1, at), plain = at >= 2, s = mix(1.36, 1.08, a);
  const pose: Pose = { curl: [0, 1, 2, 3].map((i) => 1 - e(cl(a * 1.45 - i * 0.15))) as Pose["curl"], thumb: plain ? 0 : 1, orange: plain ? 0 : 1, heat: plain ? 0 : a };
  const h = foldHand(pose, { x: 540 + 6 * s, y: mix(1128, 1142, a), s });
  const tags = plain ? [] : TAGS.flatMap((t, i) => tagPieces(t, h.pins[i], i === 4 ? 40 * s : mix(82, 20, a) * s, i, 0.62 * a));
  const caption = plain ? ["Die Antwort liegt", "in deiner Hand."] : a < 0.5 ? ["Das ist der Teil,", "der denkt."] : ["Die Finger", "gehen hoch."];
  c.drawImage(renderRelief([{ key: "room", pieces: roomPieces() }, [...h.pieces, ...tags], { key: "front", pieces: frontPieces() }], decal(caption, !plain), 1080, 1920, S, { lamp: [540 + 6 * s - 20 * s, mix(1128, 1142, a) - 185 * s, 235 * s, plain ? 0 : mix(0.12, 0.26, a)] }), 0, 0);
};

export const ReliefHand: React.FC<{ at?: number; ss?: number }> = ({ at = 0, ss = 2 }) => {
  const ref = useCanvas((c) => { const t = performance.now(); drawRelief(c, at, ss); console.log(`relief ${at}: ${Math.round(performance.now() - t)} ms`); }, [at, ss]);
  return <AbsoluteFill style={{ background: K.g2 }}><canvas ref={ref} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} /></AbsoluteFill>;
};
