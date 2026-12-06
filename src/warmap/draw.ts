// v17 canvas renderer: map layers, factions, armies, screen effects. Everything is a pure function of its inputs.
import { W, H, ART, type Geo } from "./geo";
import type { Faction, Look, UnitState } from "./style";
import { drawFlag, FACTION_FLAG, type FlagId } from "./flags";

type LiveState = UnitState & { prev?: UnitState; p?: number; o?: [number, number] };
export type MapSnap = Record<string, LiveState>;
const easeOutQ = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 2);

export type Cam = { x: number; y: number; k: number; r?: number };
export const camMatrix = (cam: Cam) => new DOMMatrix().translate(W / 2, H / 2).rotate(cam.r ?? 0).scale(cam.k).translate(-cam.x, -cam.y);
export const toScreen = (cam: Cam, x: number, y: number) => {
  const p = camMatrix(cam).transformPoint({ x, y });
  return [p.x, p.y] as [number, number];
};

// ---------- seeded textures (built once per tab) ----------
const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const mk = (w: number, h: number) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
const tex: Record<string, HTMLCanvasElement> = {};

export const paperTex = () => {
  if (tex.paper) return tex.paper;
  if (ART.paper) { const im = ART.paper, cv = mk(im.width, im.height); cv.getContext("2d")!.drawImage(im, 0, 0); return (tex.paper = cv); }
  const S = 1024, cv = mk(S, S), c = cv.getContext("2d")!, R = rng(7);
  c.fillStyle = "#808080"; c.fillRect(0, 0, S, S);
  for (let i = 0; i < 260; i++) { // blotches (tiled-safe: draw wrapped copies)
    const x = R() * S, y = R() * S, r = 30 + R() * 160, v = R() < 0.5 ? 0 : 255;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgba(${v},${v},${v},${0.035 + R() * 0.03})`); g.addColorStop(1, `rgba(${v},${v},${v},0)`);
      c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    }
  }
  c.lineCap = "round";
  for (let i = 0; i < 2600; i++) { // fibres
    const x = R() * S, y = R() * S, a = R() * Math.PI, l = 4 + R() * 22, v = R() < 0.5 ? 60 : 200;
    c.strokeStyle = `rgba(${v},${v},${v},${0.05 + R() * 0.08})`; c.lineWidth = 0.6 + R();
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + R() * 4, y + Math.sin(a) * l * 0.5 + R() * 4, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
  }
  const id = c.getImageData(0, 0, S, S), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (R() - 0.5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  c.putImageData(id, 0, 0);
  return (tex.paper = cv);
};
const grainTex = (i: number) => {
  const k = "grain" + i;
  if (tex[k]) return tex[k];
  const S = 512, cv = mk(S, S), c = cv.getContext("2d")!, R = rng(100 + i), id = c.createImageData(S, S), d = id.data;
  for (let j = 0; j < d.length; j += 4) { const v = 128 + (R() + R() + R() - 1.5) * 120; d[j] = d[j + 1] = d[j + 2] = v; d[j + 3] = 255; }
  c.putImageData(id, 0, 0);
  return (tex[k] = cv);
};
const cloudTex = () => {
  if (tex.cloud) return tex.cloud;
  const S = 1024, cv = mk(S, S), c = cv.getContext("2d")!, R = rng(33);
  for (let i = 0; i < 70; i++) {
    const x = R() * S, y = R() * S, r = 60 + R() * 220;
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgba(20,14,8,${0.25 + R() * 0.25})`); g.addColorStop(1, "rgba(20,14,8,0)");
      c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
  return (tex.cloud = cv);
};
const woodTex = () => {
  if (tex.wood) return tex.wood;
  if (ART.wood) { const cv = mk(W, H); const x = cv.getContext("2d")!; x.drawImage(ART.wood, 0, 0, W, H); x.fillStyle = "rgba(10,5,2,0.35)"; x.fillRect(0, 0, W, H); return (tex.wood = cv); }
  const cv = mk(W, H), c = cv.getContext("2d")!, R = rng(5);
  c.fillStyle = "#2A1A0E"; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) {
    const y = R() * H, v = R(), col = v < 0.5 ? `rgba(12,6,2,${0.12 + R() * 0.2})` : `rgba(90,58,30,${0.06 + R() * 0.12})`;
    c.strokeStyle = col; c.lineWidth = 0.5 + R() * 2.5;
    c.beginPath(); c.moveTo(0, y);
    for (let x = 0; x <= W; x += 60) c.lineTo(x, y + Math.sin(x / 300 + i) * 6 + (R() - 0.5) * 2);
    c.stroke();
  }
  return (tex.wood = cv);
};
const hatchPat: Record<string, CanvasPattern> = {};
const hatch = (c: CanvasRenderingContext2D, col: string) => {
  if (hatchPat[col]) return hatchPat[col];
  const cv = mk(16, 16), x = cv.getContext("2d")!;
  x.strokeStyle = col; x.lineWidth = 3.2; x.lineCap = "square";
  for (const o of [-16, 0, 16]) { x.beginPath(); x.moveTo(o, 16); x.lineTo(o + 16, 0); x.stroke(); }
  return (hatchPat[col] = c.createPattern(cv, "repeat")!);
};
let off1: HTMLCanvasElement | null = null, off2: HTMLCanvasElement | null = null;

// ---------- map ----------
export type MapOpts = { t: number; seed?: number; cloudDrift?: number };

const groupBy = (snap: MapSnap) => {
  const m = new Map<Faction, string[]>();
  for (const [u, s] of Object.entries(snap)) { if (!m.has(s.f)) m.set(s.f, []); m.get(s.f)!.push(u); }
  return m;
};

export const drawMap = (c: CanvasRenderingContext2D, L: Look, g: Geo, cam: Cam, snap: MapSnap, o: MapOpts) => {
  const M = camMatrix(cam), k = cam.k;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  // background
  if (L.id === "table") c.drawImage(woodTex(), 0, 0);
  else { c.fillStyle = L.bg; c.fillRect(0, 0, W, H); }

  c.setTransform(M);
  // sheet (table look: the map is a paper sheet lying on the table)
  const sheet = [-1250, -800, 2180, 1560] as const;
  if (L.id === "table") {
    c.save(); c.shadowColor = "rgba(0,0,0,0.75)"; c.shadowBlur = 60 * k; c.shadowOffsetX = 18 * k; c.shadowOffsetY = 26 * k;
    c.fillStyle = L.sea; c.fillRect(...sheet); c.restore();
  } else {
    c.fillStyle = L.sea; c.fillRect(-4000, -3000, 8000, 6000);
  }
  // coast ripples (engraved water lines)
  c.lineJoin = "round";
  const ripples = L.id === "warroom" ? [[22, 0.10], [12, 0.16], [5, 0.3]] : [[26, 0.10], [16, 0.16], [8, 0.24], [3, 0.4]];
  for (const [w, a] of ripples) { c.strokeStyle = L.sea2; c.globalAlpha = a; c.lineWidth = w / Math.sqrt(k); c.stroke(g.land); }
  c.globalAlpha = 1;
  // land base
  c.fillStyle = L.land; c.fill(g.land);
  // faction fills (a changing unit: old state, then the new one spreading from its origin)
  const paint = (s: UnitState, p: Path2D) => {
    if (s.f !== "N" && s.f !== "OT") { c.globalAlpha = L.fillAlpha; c.fillStyle = L.fill[s.f]; c.fill(p); }
    if (s.hatch) {
      const pat = hatch(c, L.fill[s.hatch]);
      pat.setTransform(new DOMMatrix().scale(1 / k));
      c.globalAlpha = L.dark ? 0.55 : 0.5; c.fillStyle = pat; c.fill(p);
    }
    c.globalAlpha = 1;
  };
  for (const [u, s] of Object.entries(snap) as [string, LiveState][]) {
    const p = g.units[u]; if (!p) continue;
    const pr = s.p ?? 1;
    if (pr >= 1 || !s.prev) { paint(s, p); continue; }
    paint(s.prev, p);
    const b = g.unitBox[u];
    const [ox, oy] = s.o ?? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    const R = Math.max(Math.hypot(b[0] - ox, b[1] - oy), Math.hypot(b[2] - ox, b[1] - oy), Math.hypot(b[0] - ox, b[3] - oy), Math.hypot(b[2] - ox, b[3] - oy));
    const r = R * easeOutQ(pr);
    c.save(); c.clip(p);
    c.beginPath(); c.arc(ox, oy, Math.max(0.1, r), 0, 7); c.clip();
    paint(s, p);
    c.restore();
    // ink front of the spreading colour
    c.save(); c.clip(p);
    c.beginPath(); c.arc(ox, oy, Math.max(0.1, r), 0, 7);
    c.strokeStyle = L.id === "table" ? "rgba(255,214,140,0.9)" : L.dark ? "rgba(255,255,255,0.8)" : "rgba(60,40,20,0.7)";
    c.globalAlpha = (1 - pr) * 0.9; c.lineWidth = 3.5 / k; c.stroke();
    c.restore(); c.globalAlpha = 1;
  }
  // relief (overlay keeps mid-grey neutral)
  const rm = g.reliefMeta;
  c.globalCompositeOperation = L.dark ? "soft-light" : "overlay";
  c.globalAlpha = L.relief;
  c.save(); c.clip(g.land);
  c.drawImage(g.relief, rm.x0, rm.y0, rm.w / rm.s, rm.h / rm.s);
  c.restore();
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  // lakes
  c.fillStyle = L.sea; c.fill(g.lakes);
  c.strokeStyle = L.sea2; c.lineWidth = 0.8 / k; c.globalAlpha = 0.6; c.stroke(g.lakes); c.globalAlpha = 1;
  // rivers
  c.strokeStyle = L.river; c.lineCap = "round";
  for (const r of g.rivers) {
    const w = r.r <= 3 ? 1.6 : r.r <= 5 ? 1.1 : 0.7;
    c.lineWidth = (w * Math.min(1.8, Math.sqrt(k))) / k; c.globalAlpha = r.r <= 5 ? 0.85 : 0.55; c.stroke(r.path);
  }
  c.globalAlpha = 1;
  // province lines (faint)
  c.strokeStyle = L.ink; c.lineWidth = 0.6 / k; c.globalAlpha = L.dark ? 0.18 : 0.22;
  for (const u of Object.keys(snap)) { const p = g.units[u]; if (p) c.stroke(p); }
  c.globalAlpha = 1;
  // coastline
  c.strokeStyle = L.dark ? L.ink : L.ink; c.globalAlpha = L.dark ? 0.35 : 0.75; c.lineWidth = (L.id === "atlas" ? 1.3 : 1.0) / k; c.stroke(g.land); c.globalAlpha = 1;

  // faction edge bands / glows (outer borders of each faction group only)
  if (L.band > 0 || L.glow > 0) factionEdges(c, L, g, M, snap);

  // paper texture over land and sea
  if (L.paper > 0) {
    const pat = c.createPattern(paperTex(), "repeat")!;
    pat.setTransform(new DOMMatrix().scale(1 / Math.sqrt(k)));
    c.globalCompositeOperation = "overlay"; c.globalAlpha = L.paper; c.fillStyle = pat;
    if (L.id === "table") c.fillRect(...sheet); else c.fillRect(-4000, -3000, 8000, 6000);
    c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  }
  if (L.id === "table") { // sheet edge
    c.strokeStyle = "rgba(60,40,20,0.6)"; c.lineWidth = 3 / k; c.strokeRect(...sheet);
  }
  // cloud shadows (parallax: drift + slightly larger scale than the map)
  if (L.clouds > 0) {
    c.setTransform(new DOMMatrix().translate(W / 2, H / 2).scale(k * 1.25).translate(-cam.x * 0.92 + (o.cloudDrift ?? o.t * 6), -cam.y * 0.92));
    const pat = c.createPattern(cloudTex(), "repeat")!;
    c.globalAlpha = L.clouds; c.fillStyle = pat; c.fillRect(-6000, -4000, 12000, 8000); c.globalAlpha = 1;
  }
  c.restore();
};

const factionEdges = (c: CanvasRenderingContext2D, L: Look, g: Geo, M: DOMMatrix, snap: MapSnap) => {
  const S = 0.5, w = W * S, h = H * S;
  off1 ??= mk(w, h); off2 ??= mk(w, h);
  const a = off1.getContext("2d")!, b = off2.getContext("2d")!;
  const SM = new DOMMatrix().scale(S).multiply(M);
  for (const [f, units] of groupBy(snap)) {
    if (f === "N" || f === "OT") continue;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "source-over"; a.clearRect(0, 0, w, h);
    a.setTransform(SM); a.fillStyle = "#000";
    for (const u of units) { const p = g.units[u]; if (p) a.fill(p); }
    a.setTransform(1, 0, 0, 1, 0, 0);
    b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, w, h);
    b.filter = `blur(${L.band > 0 ? 5 : 7}px)`; b.drawImage(off1, 0, 0); b.filter = "none";
    if (L.band > 0) { // inner band: A * (1 - blur(A))
      a.globalCompositeOperation = "destination-out"; a.drawImage(off2, 0, 0);
      a.globalCompositeOperation = "source-in"; a.fillStyle = L.fill[f]; a.fillRect(0, 0, w, h);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = L.band * 0.95; c.drawImage(off1, 0, 0, W, H); c.restore();
    } else { // glow: inner rim + soft outer halo, additive
      a.globalCompositeOperation = "destination-out"; a.drawImage(off2, 0, 0);
      a.globalCompositeOperation = "source-in"; a.fillStyle = L.fill[f]; a.fillRect(0, 0, w, h);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "lighter"; c.globalAlpha = L.glow; c.drawImage(off1, 0, 0, W, H); c.restore();
    }
  }
};

// ---------- screen effects ----------
export const drawFx = (c: CanvasRenderingContext2D, L: Look, frame: number) => {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  if (L.id === "table") { // warm candle light from upper left
    const g = c.createRadialGradient(W * 0.32, H * 0.25, 50, W * 0.4, H * 0.4, W * 0.85);
    g.addColorStop(0, "rgba(255,190,110,0.16)"); g.addColorStop(1, "rgba(255,170,90,0)");
    c.globalCompositeOperation = "soft-light"; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over";
  }
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(${L.dark ? "0,0,0" : "40,25,10"},${L.vignette})`);
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  if (L.grain > 0) {
    // static grain: same texture every frame (animated grain cost most of the file size)
    void frame;
    const R = rng(1), gt = grainTex(0);
    const pat = c.createPattern(gt, "repeat")!;
    pat.setTransform(new DOMMatrix().translate(R() * 512, R() * 512));
    c.globalCompositeOperation = "overlay"; c.globalAlpha = L.grain * 2.2; c.fillStyle = pat; c.fillRect(0, 0, W, H);
  }
  c.restore();
};

// ---------- places & region names ----------
export type City = { n: string; x: number; y: number; rank: 1 | 2 | 3; cap?: boolean; dx?: number; dy?: number };
export type RegionLabel = { t: string; x: number; y: number; s: number; r?: number; a?: number };

// rank 1 always, rank 2 from zoom 1.1, rank 3 only when listed in `show`.
export const drawCities = (c: CanvasRenderingContext2D, L: Look, cam: Cam, cities: City[], show: string[] = [], a = 1) => {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a;
  for (const ct of cities) {
    if (ct.rank === 2 && cam.k < 1.1 && !show.includes(ct.n)) continue;
    if (ct.rank === 3 && !show.includes(ct.n)) continue;
    const [x, y] = toScreen(cam, ct.x, ct.y);
    if (x < -50 || y < -50 || x > W + 50 || y > H + 50) continue;
    const r = ct.cap ? 6 : 4.5;
    c.beginPath();
    if (ct.cap) { c.arc(x, y, r, 0, 7); c.fillStyle = L.dark ? "#E8EEF5" : L.ink; c.fill(); c.beginPath(); c.arc(x, y, r + 3.5, 0, 7); c.strokeStyle = L.dark ? "#E8EEF5" : L.ink; c.lineWidth = 1.4; c.stroke(); }
    else { c.arc(x, y, r, 0, 7); c.fillStyle = L.dark ? "#C9D5E2" : L.ink; c.fill(); }
    const fs = ct.rank === 1 ? 25 : 21;
    c.font = `${L.id === "warroom" ? 600 : 600} ${fs}px "${L.body}"`;
    c.textAlign = "left"; c.textBaseline = "middle";
    const tx = x + 10 + (ct.dx ?? 0), ty = y + (ct.dy ?? 0);
    c.lineWidth = 4; c.lineJoin = "round";
    c.strokeStyle = L.dark ? "rgba(5,8,12,0.85)" : "rgba(244,234,210,0.85)"; c.strokeText(ct.n, tx, ty);
    c.fillStyle = L.dark ? "#E6EEF7" : L.ink; c.fillText(ct.n, tx, ty);
  }
  c.restore();
};

export const drawRegionLabels = (c: CanvasRenderingContext2D, L: Look, cam: Cam, labels: RegionLabel[], a = 1) => {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  for (const lb of labels) {
    const fs = Math.max(13, Math.min(70, lb.s * cam.k));
    const [x, y] = toScreen(cam, lb.x, lb.y);
    c.save(); c.translate(x, y); c.rotate(((lb.r ?? 0) + (cam.r ?? 0)) * (Math.PI / 180));
    c.globalAlpha = a * (lb.a ?? 1) * (L.dark ? 0.55 : 0.62);
    c.font = L.id === "warroom" ? `600 ${fs}px "${L.title}"` : `500 ${fs}px "${L.title}"`;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = L.dark ? "#FFFFFF" : L.ink;
    if (L.id === "table") c.fillStyle = "#2A1A0C";
    lb.t.split("\n").forEach((line, i, arr) => spaced(c, line, 0, (i - (arr.length - 1) / 2) * fs * 1.15, fs * 0.28));
    c.restore();
  }
  c.restore();
};

// ---------- labels & armies ----------
export const spaced = (c: CanvasRenderingContext2D, s: string, x: number, y: number, sp: number) => {
  c.letterSpacing = `${sp}px`; c.fillText(s, x, y); c.letterSpacing = "0px";
};

export type Army = { x: number; y: number; n: number; f: Faction; name: string; sub?: string; flags?: FlagId[]; figs?: string[] };
const FIG: Record<string, string> = { FR: "fr", GB: "gb", RU: "ru", AT: "at", PR: "pr", ES: "es" };
export const armySize = (n: number) => 16 * Math.sqrt(n / 10000);

export const drawArmy = (c: CanvasRenderingContext2D, L: Look, cam: Cam, a: Army, pop = 1, t = 0) => {
  const [sx, sy] = toScreen(cam, a.x, a.y);
  const s = armySize(a.n) * pop, w = s * 1.5, h = s;
  const col = L.fill[a.f];
  c.save(); c.translate(sx, sy);
  // painted miniature(s) standing behind the block
  const figs = a.figs ?? (a.sub === "Napoleon" ? ["napoleon"] : (a.flags ?? [FACTION_FLAG[a.f]]).map((f) => FIG[f ?? ""]).filter(Boolean) as string[]);
  const fh = Math.min(200, s * 1.75), figW = fh * (360 / 540);
  figs.forEach((fk, i) => {
    const im = ART[`fig/${fk}`]; if (!im) return;
    const ox = (i - (figs.length - 1) / 2) * figW * 0.62, scl = fk === "napoleon" ? 1.12 : 1;
    const hh = fh * scl, ww = figW * scl;
    c.save(); c.globalAlpha *= 1;
    const sh = c.createRadialGradient(ox, -h / 2 + 2, 1, ox, -h / 2 + 2, ww * 0.45);
    sh.addColorStop(0, "rgba(0,0,0,0.45)"); sh.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = sh; c.fillRect(ox - ww * 0.5, -h / 2 - ww * 0.2, ww, ww * 0.4);
    c.drawImage(im, ox - ww / 2, -h / 2 + 6 - hh * 0.95, ww, hh);
    c.restore();
  });
  if (L.id === "warroom") {
    c.shadowColor = col; c.shadowBlur = 24;
    c.fillStyle = "rgba(6,10,16,0.85)"; c.fillRect(-w / 2, -h / 2, w, h);
    c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 2.5; c.strokeRect(-w / 2, -h / 2, w, h);
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.moveTo(w / 2, -h / 2); c.lineTo(-w / 2, h / 2); c.globalAlpha = 0.5; c.stroke(); c.globalAlpha = 1;
  } else if (L.id === "atlas") {
    c.fillStyle = col; c.fillRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = L.ink; c.lineWidth = 2; c.strokeRect(-w / 2, -h / 2, w, h);
    c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2, h / 2); c.moveTo(w / 2, -h / 2); c.lineTo(-w / 2, h / 2); c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 1.6; c.stroke();
  } else { // wooden / lacquered block with shadow and bevel
    const d = Math.max(4, s * 0.16);
    c.shadowColor = "rgba(0,0,0,0.55)"; c.shadowBlur = 14; c.shadowOffsetX = d * 0.6; c.shadowOffsetY = d;
    c.fillStyle = shade(col, -0.35); rr(c, -w / 2, -h / 2 + d * 0.5, w, h, s * 0.12); c.fill();
    c.shadowColor = "transparent";
    const gr = c.createLinearGradient(0, -h / 2, 0, h / 2);
    gr.addColorStop(0, shade(col, 0.22)); gr.addColorStop(1, shade(col, -0.12));
    c.fillStyle = gr; rr(c, -w / 2, -h / 2, w, h, s * 0.12); c.fill();
    c.strokeStyle = L.id === "table" ? "rgba(217,168,69,0.9)" : "rgba(255,245,220,0.55)"; c.lineWidth = 1.6; rr(c, -w / 2 + 3, -h / 2 + 3, w - 6, h - 6, s * 0.09); c.stroke();
  }
  // number
  const fs = Math.max(15, Math.min(34, s * 0.34));
  c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `700 ${fs}px "${L.num}"`;
  c.fillStyle = L.id === "atlas" ? "#fff" : L.id === "warroom" ? "#fff" : "#FFF6E2";
  if (L.id === "atlas") { c.lineWidth = 3; c.strokeStyle = L.ink; c.strokeText(fmtK(a.n), 0, 1); }
  c.fillText(fmtK(a.n), 0, 1);
  // name tag
  c.font = `600 ${L.id === "warroom" ? 22 : 21}px "${L.body}"`;
  const tag = a.name + (a.sub ? ` · ${a.sub}` : "");
  const tw = c.measureText(tag).width + 18, ty = h / 2 + 10 + (L.id === "warroom" || L.id === "atlas" ? 0 : 6);
  c.fillStyle = L.ui.panel; rr(c, -tw / 2, ty, tw, 30, 4); c.fill();
  c.strokeStyle = L.ui.panelEdge; c.lineWidth = 1; c.stroke();
  c.fillStyle = L.ui.text; c.fillText(tag, 0, ty + 16);
  // standard(s) planted on the block's left shoulder
  const flags = a.flags ?? (FACTION_FLAG[a.f] ? [FACTION_FLAG[a.f]!] : []);
  const fw = Math.max(26, Math.min(44, s * 0.42));
  flags.forEach((fl, i) => drawFlag(c, fl, -w / 2 + 6 + i * (fw * 0.55), -h / 2 - fw * 1.05 - i * 4, fw, t, true, a.x * 0.01 + i));
  c.restore();
};
export const fmtK = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}K` : `${n}`);
export const fmtN = (n: number) => Math.round(n).toLocaleString("en-US");

export const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
};
export const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return `rgb(${r},${g},${b})`;
};

// Curved campaign arrow in world coords; `p` = drawn fraction.
export const drawArrow = (c: CanvasRenderingContext2D, L: Look, cam: Cam, pts: [number, number][], col: string, p = 1, width = 10) => {
  const sp = pts.map(([x, y]) => toScreen(cam, x, y));
  const path: [number, number][] = [];
  for (let i = 0; i < sp.length - 1; i++) {
    const [x0, y0] = sp[i], [x1, y1] = sp[i + 1];
    for (let t = 0; t <= 1; t += 0.05) path.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
  }
  const n = Math.max(2, Math.floor(path.length * p));
  const q = path.slice(0, n);
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = L.dark ? "rgba(0,0,0,0.6)" : "rgba(40,25,10,0.35)"; c.lineWidth = width + 5; c.stroke();
  c.strokeStyle = col; c.lineWidth = width; c.setLineDash(L.id === "atlas" ? [] : [width * 2.2, width * 1.1]); c.stroke(); c.setLineDash([]);
  const [hx, hy] = q[q.length - 1], [px, py] = q[Math.max(0, q.length - 3)];
  const ang = Math.atan2(hy - py, hx - px), hs = width * 2.4;
  c.translate(hx, hy); c.rotate(ang); c.beginPath(); c.moveTo(hs, 0); c.lineTo(-hs * 0.7, hs * 0.8); c.lineTo(-hs * 0.7, -hs * 0.8); c.closePath();
  c.fillStyle = col; c.fill(); c.strokeStyle = L.dark ? "rgba(0,0,0,0.6)" : "rgba(40,25,10,0.5)"; c.lineWidth = 2; c.stroke();
  c.restore();
};
