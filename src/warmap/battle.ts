// Tactical battle board: terrain on paper + unit blocks + sweeping arrows + fog/smoke. Coordinates in km
// (x east, y south) around the battle's origin. Everything is a function of the battle hour `h`.
import { W, H } from "./geo";
import type { Faction, Look } from "./style";
import { clamp, smooth } from "./time";
import { paperTex, rr, shade, spaced } from "./draw";
import { drawFlag, FACTION_FLAG, type FlagId } from "./flags";

type Pt = [number, number];
export type Hill = { x: number; y: number; rx: number; ry: number; rot?: number; n?: string };
export type Terrain = {
  hills: Hill[]; streams: Pt[][]; ponds: Pt[][]; roads: Pt[][]; woods?: Pt[][];
  villages: { n: string; x: number; y: number; big?: boolean }[];
};
// unit keyframes: [hour, x, y, strength, rotationDeg]
export type BUnit = { id: string; f: Faction; name: string; keys: [number, number, number, number, number?][]; gone?: number; flag?: FlagId };
export type BArrow = { f: Faction; pts: Pt[]; h0: number; h1: number; w?: number; fade?: number };
export type Battle = { scale?: number; terrain: Terrain; units: BUnit[]; arrows: BArrow[]; fog?: [number, number]; smoke?: { x: number; y: number; h0: number; h1: number; r?: number }[] };
export type BCam = { x: number; y: number; k: number; r?: number }; // k = px per km

const M = (cam: BCam) => new DOMMatrix().translate(W / 2, H / 2).rotate(cam.r ?? 0).scale(cam.k).translate(-cam.x, -cam.y);
export const bScreen = (cam: BCam, x: number, y: number): Pt => { const p = M(cam).transformPoint({ x, y }); return [p.x, p.y]; };

const rng = (seed: number) => { seed = (Math.abs(Math.round(seed)) % 2147483646) + 1; return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; };
const smoothPath = (c: CanvasRenderingContext2D | Path2D, pts: Pt[]) => {
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]);
};

export const unitAt = (u: BUnit, h: number) => {
  const k = u.keys;
  if (h <= k[0][0]) return { x: k[0][1], y: k[0][2], n: k[0][3], r: k[0][4] ?? 0 };
  for (let i = 1; i < k.length; i++) if (h <= k[i][0]) {
    const a = k[i - 1], b = k[i], t = smooth((h - a[0]) / (b[0] - a[0]));
    return { x: a[1] + (b[1] - a[1]) * t, y: a[2] + (b[2] - a[2]) * t, n: a[3] + (b[3] - a[3]) * t, r: (a[4] ?? 0) + ((b[4] ?? 0) - (a[4] ?? 0)) * t };
  }
  const l = k[k.length - 1]; return { x: l[1], y: l[2], n: l[3], r: l[4] ?? 0 };
};

export const drawBoard = (c: CanvasRenderingContext2D, L: Look, B: Battle, h: number, cam: BCam, t: number) => {
  const T = B.terrain, k = cam.k;
  c.save(); c.setTransform(M(cam));
  c.fillStyle = shade(L.land, -0.07); c.fillRect(-60, -60, 120, 120);
  // ground tone: large soft patches so the board never looks flat
  const R = rng(11);
  for (let i = 0; i < 40; i++) {
    const x = -16 + R() * 32, y = -12 + R() * 24, r = 1.5 + R() * 3.5;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const col = R() < 0.55 ? "90,105,55" : "120,90,45";
    g.addColorStop(0, `rgba(${col},0.10)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  // hills: shaded relief (light from the north-west) + engraved contour lines
  for (const hl of T.hills) {
    c.save(); c.translate(hl.x, hl.y); c.rotate(((hl.rot ?? 0) * Math.PI) / 180);
    const m = Math.max(hl.rx, hl.ry);
    const sh = c.createRadialGradient(hl.rx * 0.25, hl.ry * 0.3, 0, hl.rx * 0.1, hl.ry * 0.1, m * 1.1);
    sh.addColorStop(0, "rgba(60,40,18,0.30)"); sh.addColorStop(0.75, "rgba(60,40,18,0.12)"); sh.addColorStop(1, "rgba(60,40,18,0)");
    c.fillStyle = sh; c.beginPath(); c.ellipse(0, 0, hl.rx * 1.08, hl.ry * 1.08, 0, 0, 7); c.fill();
    const hi = c.createRadialGradient(-hl.rx * 0.3, -hl.ry * 0.35, 0, -hl.rx * 0.3, -hl.ry * 0.35, m * 0.7);
    hi.addColorStop(0, "rgba(255,240,205,0.28)"); hi.addColorStop(1, "rgba(255,240,205,0)");
    c.fillStyle = hi; c.beginPath(); c.ellipse(0, 0, hl.rx, hl.ry, 0, 0, 7); c.fill();
    c.strokeStyle = L.ink; c.lineWidth = 1 / k;
    const Rh = rng(hl.x * 100 + hl.y * 7 + 3);
    for (let ring = 0; ring < 5; ring++) {
      const f = 1 - ring * 0.18;
      c.globalAlpha = 0.16 + ring * 0.05;
      c.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.12) {
        const wob = 1 + Math.sin(a * 3 + ring + hl.x) * 0.05 + (Rh() - 0.5) * 0.02;
        const px = Math.cos(a) * hl.rx * f * wob, py = Math.sin(a) * hl.ry * f * wob;
        if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    }
    c.globalAlpha = 1; c.restore();
  }
  // woods
  for (const wd of T.woods ?? []) {
    c.fillStyle = "rgba(60,80,40,0.28)"; c.beginPath(); smoothPath(c, wd); c.closePath(); c.fill();
    const Rw = rng(Math.round(wd[0][0] * 50) + 9);
    c.fillStyle = "rgba(40,55,25,0.5)";
    const xs = wd.map((p) => p[0]), ys = wd.map((p) => p[1]);
    for (let i = 0; i < 60; i++) { const x = Math.min(...xs) + Rw() * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + Rw() * (Math.max(...ys) - Math.min(...ys)); c.beginPath(); c.arc(x, y, 0.06, 0, 7); c.fill(); }
  }
  // roads
  c.strokeStyle = "rgba(90,62,30,0.7)"; c.lineWidth = 2.2 / k; c.setLineDash([9 / k, 5 / k]);
  for (const r of T.roads) { c.beginPath(); smoothPath(c, r); c.stroke(); }
  c.setLineDash([]);
  // ponds & streams
  for (const p of T.ponds) {
    c.fillStyle = L.sea; c.beginPath(); smoothPath(c, p); c.closePath(); c.fill();
    c.strokeStyle = L.sea2; c.lineWidth = 1.4 / k; c.stroke();
    c.save(); c.clip(); c.globalAlpha = 0.35; c.lineWidth = 1 / k;
    const ys = p.map((q) => q[1]), xs = p.map((q) => q[0]);
    for (let y = Math.min(...ys); y < Math.max(...ys); y += 0.12) { c.beginPath(); c.moveTo(Math.min(...xs), y); c.lineTo(Math.max(...xs), y); c.stroke(); }
    c.restore(); c.globalAlpha = 1;
  }
  c.strokeStyle = L.river; c.lineCap = "round"; c.lineWidth = 3.2 / k;
  for (const s of T.streams) { c.beginPath(); smoothPath(c, s); c.stroke(); }
  // villages
  for (const v of T.villages) {
    const Rv = rng(Math.round(v.x * 97 + v.y * 31) + 5);
    c.fillStyle = "rgba(55,35,20,0.85)";
    for (let i = 0; i < (v.big ? 22 : 11); i++) { c.save(); c.translate(v.x + (Rv() - 0.5) * (v.big ? 0.9 : 0.5), v.y + (Rv() - 0.5) * (v.big ? 0.7 : 0.4)); c.rotate(Rv()); c.fillRect(-0.04, -0.03, 0.08, 0.06); c.restore(); }
  }
  // paper grain over the terrain (moves with the board)
  const pat = c.createPattern(paperTex(), "repeat")!;
  pat.setTransform(new DOMMatrix().scale(1 / k));
  c.globalCompositeOperation = "overlay"; c.globalAlpha = L.paper; c.fillStyle = pat; c.fillRect(-60, -60, 120, 120);
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  c.restore();
  // village names (screen space, constant size)
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.font = `italic 600 ${v17Size(k, 20)}px "Cormorant Garamond Italic"`; c.textAlign = "center"; c.textBaseline = "top";
  for (const v of T.villages) { const [x, y] = bScreen(cam, v.x, v.y + 0.35); c.lineWidth = 4; c.strokeStyle = "rgba(240,228,200,0.75)"; c.strokeText(v.n, x, y); c.fillStyle = L.ink; c.fillText(v.n, x, y); }
  c.font = `600 ${v17Size(k, 22)}px "${L.title}"`;
  for (const hl of T.hills) if (hl.n) { const [x, y] = bScreen(cam, hl.x, hl.y); c.globalAlpha = 0.75; c.fillStyle = L.ink; spaced(c, hl.n.toUpperCase(), x, y - 10, 4); c.globalAlpha = 1; }
  c.restore();

  // arrows under units
  for (const a of B.arrows) drawSweep(c, L, cam, { ...a, w: (a.w ?? 0.5) * (B.scale ?? 1) }, h);
  // units
  for (const u of B.units) {
    const fadeOut = u.gone ? 1 - clamp((h - u.gone) / 0.6) : 1;
    if (fadeOut <= 0) continue;
    const s = unitAt(u, h);
    drawBlock(c, L, cam, u, s, fadeOut, t, B.scale ?? 1);
  }
  // smoke
  for (const sm of B.smoke ?? []) {
    const a = Math.min(smooth((h - sm.h0) / 0.3), 1 - smooth((h - sm.h1) / 0.5));
    if (a <= 0) continue;
    const Rs = rng(Math.round(sm.x * 1000 + sm.y * 37) + 1);
    c.save(); c.setTransform(M(cam));
    for (let i = 0; i < 9; i++) {
      const ph = Rs() * 10, dx = (Rs() - 0.5) * (sm.r ?? 0.8) + Math.sin(t * 0.4 + ph) * 0.08 + ((t * 0.05 + ph) % 1) * 0.3, dy = (Rs() - 0.5) * (sm.r ?? 0.8) * 0.6;
      const rad = (0.25 + Rs() * 0.35) * (sm.r ?? 0.8) * (B.scale ?? 1);
      const g = c.createRadialGradient(sm.x + dx, sm.y + dy, 0, sm.x + dx, sm.y + dy, rad);
      g.addColorStop(0, `rgba(235,230,220,${0.55 * a})`); g.addColorStop(1, "rgba(235,230,220,0)");
      c.fillStyle = g; c.beginPath(); c.arc(sm.x + dx, sm.y + dy, rad, 0, 7); c.fill();
    }
    // muzzle flashes
    for (let i = 0; i < 4; i++) {
      const on = Math.sin(t * 9 + i * 2.3 + sm.x) > 0.85;
      if (!on) continue;
      const fx = sm.x + (Rs() - 0.5) * (sm.r ?? 0.8), fy = sm.y + (Rs() - 0.5) * 0.3;
      const g = c.createRadialGradient(fx, fy, 0, fx, fy, 0.12);
      g.addColorStop(0, `rgba(255,210,120,${0.9 * a})`); g.addColorStop(1, "rgba(255,160,60,0)");
      c.fillStyle = g; c.beginPath(); c.arc(fx, fy, 0.12, 0, 7); c.fill();
    }
    c.restore();
  }
  // fog
  if (B.fog) {
    const fa = 1 - smooth((h - B.fog[0]) / (B.fog[1] - B.fog[0]));
    if (fa > 0) {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      const Rf = rng(77);
      for (let i = 0; i < 26; i++) {
        const x = ((Rf() * W * 1.4 + t * (12 + Rf() * 10)) % (W * 1.4)) - W * 0.2, y = H * (0.25 + Rf() * 0.75), r = 220 + Rf() * 320;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(238,234,225,${0.42 * fa})`); g.addColorStop(1, "rgba(238,234,225,0)");
        c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      c.restore();
    }
  }
};
const v17Size = (k: number, base: number) => Math.round(Math.max(14, Math.min(28, base * Math.sqrt(k / 100))));

const drawBlock = (c: CanvasRenderingContext2D, L: Look, cam: BCam, u: BUnit, s: { x: number; y: number; n: number; r: number }, a: number, t: number, sc = 1) => {
  const k = cam.k, wKm = 0.42 * sc * Math.sqrt(s.n / 1000), hKm = Math.max(0.22 * sc, wKm * 0.34);
  const [sx, sy] = bScreen(cam, s.x, s.y);
  const w = wKm * k, h = hKm * k, col = L.fill[u.f];
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.translate(sx, sy); c.rotate(((s.r + (cam.r ?? 0)) * Math.PI) / 180);
  const d = Math.max(3, h * 0.22);
  c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 10; c.shadowOffsetX = d * 0.5; c.shadowOffsetY = d;
  c.fillStyle = shade(col, -0.4); rr(c, -w / 2, -h / 2 + d * 0.45, w, h, 3); c.fill();
  c.shadowColor = "transparent";
  const gr = c.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, shade(col, 0.2)); gr.addColorStop(1, shade(col, -0.1));
  c.fillStyle = gr; rr(c, -w / 2, -h / 2, w, h, 3); c.fill();
  c.strokeStyle = L.id === "table" ? "rgba(217,168,69,0.85)" : "rgba(255,255,255,0.5)"; c.lineWidth = 1.2; rr(c, -w / 2 + 2.5, -h / 2 + 2.5, w - 5, h - 5, 2); c.stroke();
  // NATO-ish cross for infantry look
  c.beginPath(); c.moveTo(-w / 2 + 4, -h / 2 + 4); c.lineTo(w / 2 - 4, h / 2 - 4); c.moveTo(w / 2 - 4, -h / 2 + 4); c.lineTo(-w / 2 + 4, h / 2 - 4);
  c.strokeStyle = "rgba(255,246,226,0.28)"; c.lineWidth = 1; c.stroke();
  c.rotate(-((s.r + (cam.r ?? 0)) * Math.PI) / 180);
  const fs = v17Size(k, 19);
  c.font = `600 ${fs}px "${L.body}"`; c.textAlign = "center"; c.textBaseline = "bottom";
  const label = u.name, tw = c.measureText(label).width + 12;
  c.fillStyle = L.ui.panel; rr(c, -tw / 2, -h / 2 - fs - 12, tw, fs + 8, 3); c.fill();
  c.fillStyle = L.ui.text; c.fillText(label, 0, -h / 2 - 7);
  c.font = `700 ${Math.round(fs * 0.95)}px "${L.num}"`; c.textBaseline = "middle"; c.fillStyle = "#FFF6E2";
  if (h > fs * 0.9) c.fillText(`${Math.round(s.n / 1000)}K`, 0, 1);
  const fl = u.flag ?? FACTION_FLAG[u.f];
  const fW = Math.max(18, Math.min(30, fs * 1.3)); if (fl) drawFlag(c, fl, w / 2 - 6, -h / 2 - fW * 1.4 + 2, fW, t, true, s.x + s.y);
  c.restore();
};

// Classic battle-map arrow: a tapered band that grows along its path between h0 and h1, then fades.
export const drawSweep = (c: CanvasRenderingContext2D, L: Look, cam: BCam, a: BArrow, h: number) => {
  const grow = clamp((h - a.h0) / (a.h1 - a.h0));
  const fade = a.fade === undefined ? 1 : 1 - smooth((h - a.fade) / 0.8);
  if (grow <= 0 || fade <= 0) return;
  // densify
  const pts: Pt[] = [];
  for (let i = 0; i < a.pts.length - 1; i++) {
    const p0 = a.pts[Math.max(0, i - 1)], p1 = a.pts[i], p2 = a.pts[i + 1], p3 = a.pts[Math.min(a.pts.length - 1, i + 2)];
    for (let s = 0; s < 1; s += 0.05) { // catmull-rom
      const s2 = s * s, s3 = s2 * s;
      pts.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * s + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * s2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * s3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * s + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * s2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * s3)]);
    }
  }
  pts.push(a.pts[a.pts.length - 1]);
  const n = Math.max(2, Math.floor(pts.length * smooth(grow)));
  const q = pts.slice(0, n).map(([x, y]) => bScreen(cam, x, y));
  const wMax = (a.w ?? 0.5) * cam.k;
  const left: Pt[] = [], right: Pt[] = [];
  for (let i = 0; i < q.length; i++) {
    const [x0, y0] = q[Math.max(0, i - 1)], [x1, y1] = q[Math.min(q.length - 1, i + 1)];
    const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, ww = wMax * (0.35 + 0.65 * (i / q.length)) * 0.5;
    left.push([q[i][0] + Math.cos(ang) * ww, q[i][1] + Math.sin(ang) * ww]); right.push([q[i][0] - Math.cos(ang) * ww, q[i][1] - Math.sin(ang) * ww]);
  }
  const [hx, hy] = q[q.length - 1], [px, py] = q[Math.max(0, q.length - 4)], ang = Math.atan2(hy - py, hx - px);
  const hw = wMax * 0.95, hl = wMax * 1.1;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = fade * 0.88;
  c.beginPath();
  left.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineTo(hx + Math.cos(ang + Math.PI / 2) * hw, hy + Math.sin(ang + Math.PI / 2) * hw);
  c.lineTo(hx + Math.cos(ang) * hl, hy + Math.sin(ang) * hl);
  c.lineTo(hx - Math.cos(ang + Math.PI / 2) * hw, hy - Math.sin(ang + Math.PI / 2) * hw);
  for (let i = right.length - 1; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
  c.closePath();
  const col = L.fill[a.f];
  const g = c.createLinearGradient(q[0][0], q[0][1], hx, hy); g.addColorStop(0, `${col}10`); g.addColorStop(0.5, `${col}AA`); g.addColorStop(1, `${col}F0`);
  c.fillStyle = g; c.fill();
  c.strokeStyle = shade(col, -0.45); c.lineWidth = 1.6; c.globalAlpha = fade * 0.7; c.stroke();
  c.restore();
};
