// HUD: date card (+ battle clock), coalition tracker, army counters, legend, source line, logo spot,
// hook text, text cards, title card, CTA. Every block takes an alpha so scenes can fade/slide them.
import { W, H } from "./geo";
import type { Faction, Look } from "./style";
import { FACTION_NAME } from "./style";
import { fmtN, rr, spaced } from "./draw";
import { clamp, easeOut, smooth } from "./time";
import { drawFlagChip, FACTION_FLAG, type FlagId } from "./flags";

export type Counter = { label: string; n: number; range?: string; f: Faction; flags?: FlagId[] };
export type HudData = {
  date: string; week: number; weeks: number; year: number; clock?: string; dateA?: number;
  coalition?: { title: string; members: { f: Faction; a: number }[]; a: number };
  counters?: { title: string; rows: Counter[]; a: number; y?: number };
  legend?: { items: { f: Faction; label?: string; hatch?: Faction }[]; a: number };
  source?: { text: string; a: number };
  hook?: { text: string; a: number };
  logo?: boolean;
};

const panel = (c: CanvasRenderingContext2D, L: Look, x: number, y: number, w: number, h: number) => {
  c.save();
  if (L.dark) { c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 24; }
  else { c.shadowColor = "rgba(40,25,10,0.35)"; c.shadowBlur = 18; c.shadowOffsetY = 4; }
  c.fillStyle = L.ui.panel; rr(c, x, y, w, h, L.id === "warroom" ? 4 : 6); c.fill();
  c.shadowColor = "transparent";
  c.strokeStyle = L.ui.panelEdge; c.lineWidth = L.id === "table" ? 1.5 : 1; c.stroke();
  if (L.id === "table" || L.id === "parchment") { c.globalAlpha *= 0.5; rr(c, x + 5, y + 5, w - 10, h - 10, 4); c.stroke(); }
  c.restore();
};
// slide-in helper: a in 0..1 → alpha and an x/y offset
const slide = (a: number, dist: number) => ({ al: smooth(a), off: (1 - easeOut(a)) * dist });

export const drawHud = (c: CanvasRenderingContext2D, L: Look, d: HudData) => {
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.textBaseline = "alphabetic";

  // --- date card (top-left)
  const da = d.dateA ?? 1;
  if (da > 0) {
    c.globalAlpha = da;
    panel(c, L, 48, 40, 420, 132);
    c.fillStyle = L.ui.text; c.textAlign = "left";
    let fs = 46;
    c.font = `600 ${fs}px "${L.title}"`;
    const dw = c.measureText(d.date.toUpperCase()).width + d.date.length * 3;
    if (dw > 360) { fs = Math.floor((fs * 360) / dw); c.font = `600 ${fs}px "${L.title}"`; }
    spaced(c, d.date.toUpperCase(), 72, 104, 3);
    c.font = `600 21px "${L.body}"`; c.fillStyle = L.ui.dim;
    spaced(c, d.clock ? `BATTLE CLOCK  ${d.clock}` : `WEEK ${d.week} OF ${d.weeks}`, 74, 136, 3);
    const bx = 74, bw = 370, by = 152, t = clamp((d.year - 1803) / 12.5);
    c.fillStyle = L.dark ? "rgba(255,255,255,0.15)" : "rgba(60,40,20,0.18)"; c.fillRect(bx, by, bw, 4);
    c.fillStyle = L.ui.accent; c.fillRect(bx, by, bw * t, 4);
    for (let y = 1803; y <= 1815; y++) { const xx = bx + (bw * (y - 1803)) / 12.5; c.fillRect(xx, by - (y % 5 === 0 ? 5 : 2), 1.5, y % 5 === 0 ? 14 : 8); }
    c.beginPath(); c.arc(bx + bw * t, by + 2, 6, 0, 7); c.fill();
    c.globalAlpha = 1;
  }

  // --- logo spot (top-right; off until the channel has a name)
  if (d.logo) {
    const lx = W - 92, ly = 92;
    c.save(); c.globalAlpha = 0.9;
    c.strokeStyle = L.ui.accent; c.lineWidth = 2.5; c.beginPath(); c.arc(lx, ly, 40, 0, 7); c.stroke();
    c.lineWidth = 1; c.beginPath(); c.arc(lx, ly, 34, 0, 7); c.stroke();
    c.restore();
  }

  // --- coalition tracker (left, under the date card)
  if (d.coalition && d.coalition.a > 0) {
    const { al, off } = slide(d.coalition.a, -40);
    const m = d.coalition.members, x = 48 + off, y = 196, w = 300, h = 60 + m.length * 36;
    c.globalAlpha = al;
    panel(c, L, x, y, w, h);
    c.textAlign = "left"; c.fillStyle = L.ui.dim; c.font = `600 19px "${L.body}"`; spaced(c, d.coalition.title.toUpperCase(), x + 22, y + 36, 3);
    m.forEach((mm, i) => {
      const yy = y + 62 + i * 36, ma = mm.a;
      c.globalAlpha = al * smooth(ma);
      const dx = (1 - easeOut(ma)) * -24;
      const fl = FACTION_FLAG[mm.f]; if (fl) drawFlagChip(c, fl, x + 22 + dx, yy - 21, 34); else { c.fillStyle = L.fill[mm.f]; rr(c, x + 22 + dx, yy - 19, 32, 22, 3); c.fill(); } c.fillStyle = L.fill[mm.f]; c.fillRect(x + 22 + dx, yy + 3, 34, 3);
      c.fillStyle = L.ui.text; c.font = `600 24px "${L.body}"`; c.fillText(FACTION_NAME[mm.f], x + 66 + dx, yy);
      if (ma < 1 && ma > 0) { c.strokeStyle = L.ui.accent; c.lineWidth = 2; c.globalAlpha = al * (1 - ma); rr(c, x + 10, yy - 26, w - 20, 34, 4); c.stroke(); }
    });
    c.globalAlpha = 1;
  }

  // --- army counters (bottom-right)
  if (d.counters && d.counters.a > 0) {
    const { al, off } = slide(d.counters.a, 60);
    const cs = d.counters.rows, w = 520, x = W - 48 - w + off, h = 58 + cs.length * 74, y = (d.counters.y ?? H - 64) - h;
    c.globalAlpha = al;
    panel(c, L, x, y, w, h);
    c.textAlign = "left"; c.fillStyle = L.ui.dim; c.font = `600 19px "${L.body}"`; spaced(c, d.counters.title.toUpperCase(), x + 24, y + 36, 3);
    const max = Math.max(1, ...cs.map((q) => q.n));
    cs.forEach((q, i) => {
      const yy = y + 62 + i * 74;
      const fls = q.flags ?? (FACTION_FLAG[q.f] ? [FACTION_FLAG[q.f]!] : []); fls.forEach((fl, j) => drawFlagChip(c, fl, x + 24 + j * 38, yy + 4, 32));
      c.fillStyle = L.ui.text; c.font = `600 24px "${L.body}"`; c.fillText(q.label, x + 24 + fls.length * 38 + (fls.length ? 4 : 0), yy + 22);
      c.textAlign = "right"; c.font = `700 30px "${L.num}"`; c.fillText(fmtN(q.n), x + w - 24, yy + 24);
      if (q.range) { c.font = `500 17px "${L.body}"`; c.fillStyle = L.ui.dim; c.fillText(`est. ${q.range}`, x + w - 24, yy + 46); }
      c.textAlign = "left";
      const bw = (w - 48 - 150) * (q.n / max);
      c.fillStyle = L.dark ? "rgba(255,255,255,0.08)" : "rgba(60,40,20,0.10)"; c.fillRect(x + 24, yy + 36, w - 48 - 150, 10);
      c.fillStyle = L.fill[q.f]; c.fillRect(x + 24, yy + 36, bw, 10);
    });
    c.globalAlpha = 1;
  }

  // --- legend (bottom-left)
  if (d.legend && d.legend.a > 0) {
    const lg = d.legend.items, w = 300, h = 20 + lg.length * 32, x = 48, y = H - 64 - h;
    c.globalAlpha = smooth(d.legend.a);
    panel(c, L, x, y, w, h);
    lg.forEach((e, i) => {
      const yy = y + 32 + i * 32;
      c.fillStyle = L.fill[e.f]; rr(c, x + 20, yy - 17, 30, 20, 2); c.fill();
      if (e.hatch) { c.save(); c.clip(); c.strokeStyle = L.fill[e.hatch]; c.lineWidth = 3; for (let s = -30; s < 40; s += 8) { c.beginPath(); c.moveTo(x + 20 + s, yy + 3); c.lineTo(x + 40 + s, yy - 17); c.stroke(); } c.restore(); }
      c.fillStyle = L.ui.text; c.font = `500 21px "${L.body}"`; c.textAlign = "left"; c.fillText(e.label ?? FACTION_NAME[e.f], x + 62, yy);
    });
    c.globalAlpha = 1;
  }

  // --- source line
  if (d.source && d.source.a > 0) {
    c.globalAlpha = d.source.a; c.textAlign = "center"; c.font = `500 17px "${L.body}"`;
    c.fillStyle = L.dark ? "rgba(240,228,200,0.72)" : "rgba(40,28,16,0.7)";
    c.fillText(d.source.text, W / 2, H - 26); c.globalAlpha = 1;
  }

  // --- hook text
  if (d.hook && d.hook.a > 0) {
    c.globalAlpha = smooth(d.hook.a); c.textAlign = "center";
    const sc = 1 + (1 - easeOut(d.hook.a)) * 0.06;
    c.translate(W / 2, H / 2 + 30); c.scale(sc, sc);
    c.font = `600 78px "${L.title}"`;
    c.shadowColor = L.dark ? "rgba(0,0,0,0.95)" : "rgba(255,245,225,0.95)"; c.shadowBlur = 30;
    c.fillStyle = L.id === "table" ? "#F4DFA6" : L.dark ? "#FFFFFF" : L.ui.text;
    spaced(c, d.hook.text, 0, 0, 1);
    c.setTransform(1, 0, 0, 1, 0, 0); c.shadowBlur = 0; c.globalAlpha = 1;
  }
  c.restore();
};

// Lower-third text card: gold rule, title (date / headline), one line of context.
export const drawCard = (c: CanvasRenderingContext2D, L: Look, title: string, sub: string | undefined, a: number, y = 300, cx = W / 2) => {
  c.save(); c.translate(cx - W / 2, 0);
  if (a <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const al = smooth(a), off = (1 - easeOut(a)) * 26;
  c.font = `600 40px "${L.title}"`;
  const tw = c.measureText(title.toUpperCase()).width + title.length * 3;
  c.font = `500 30px "${L.body}"`;
  const sw = sub ? c.measureText(sub).width : 0;
  const w = Math.max(tw, sw) + 90, h = sub ? 122 : 78, x = W / 2 - w / 2, yy = y - h / 2 + off;
  c.globalAlpha = al;
  // soft dark plate for legibility
  c.save(); c.translate(W / 2, yy + h / 2); c.scale(1, (h + 90) / (w + 160));
  const g = c.createRadialGradient(0, 0, 10, 0, 0, (w + 160) / 2);
  g.addColorStop(0, "rgba(15,9,4,0.66)"); g.addColorStop(0.55, "rgba(15,9,4,0.45)"); g.addColorStop(1, "rgba(15,9,4,0)");
  c.fillStyle = g; c.fillRect(-(w + 160) / 2, -(w + 160) / 2, w + 160, w + 160);
  c.restore();
  void x;
  c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.fillStyle = L.id === "table" ? "#F4DFA6" : L.ui.text; c.font = `600 40px "${L.title}"`;
  c.shadowColor = "rgba(0,0,0,0.8)"; c.shadowBlur = 12;
  spaced(c, title.toUpperCase(), W / 2, yy + 46, 3);
  c.shadowBlur = 0;
  const rw = Math.min(w - 40, 120 + (w - 160) * easeOut(a));
  c.fillStyle = L.ui.accent; c.fillRect(W / 2 - rw / 2, yy + 62, rw, 1.6);
  c.beginPath(); c.moveTo(W / 2, yy + 56); c.lineTo(W / 2 + 6, yy + 62.8); c.lineTo(W / 2, yy + 69.6); c.lineTo(W / 2 - 6, yy + 62.8); c.fill();
  if (sub) { c.font = `500 30px "${L.body}"`; c.fillStyle = "#F1E2BE"; c.shadowColor = "rgba(0,0,0,0.8)"; c.shadowBlur = 10; c.fillText(sub, W / 2, yy + 106); }
  c.restore(); c.restore();
};

// Opening title.
export const drawTitle = (c: CanvasRenderingContext2D, L: Look, a: number, t: number) => {
  if (a <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const al = smooth(a);
  const g = c.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, W * 0.55);
  g.addColorStop(0, `rgba(12,7,3,${0.72 * al})`); g.addColorStop(1, `rgba(12,7,3,${0.25 * al})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = al; c.textAlign = "center"; c.textBaseline = "alphabetic";
  const track = 14 + (1 - easeOut(a)) * 30 + t * 0.4;
  c.font = `700 112px "Cinzel"`; c.fillStyle = "#F4DFA6"; c.shadowColor = "rgba(0,0,0,0.9)"; c.shadowBlur = 30;
  spaced(c, "THE NAPOLEONIC WARS", W / 2 + track * 0.5, H / 2 - 10, track);
  c.shadowBlur = 0;
  const rw = 760 * easeOut(a);
  c.fillStyle = L.ui.accent; c.fillRect(W / 2 - rw / 2, H / 2 + 22, rw, 2);
  c.font = `italic 500 42px "Cormorant Garamond Italic"`; c.fillStyle = "#F1E2BE";
  c.fillText("Every week · with army sizes", W / 2, H / 2 + 84);
  c.font = `600 22px "${L.body}"`; c.fillStyle = L.ui.dim;
  spaced(c, "1803 — 1815", W / 2 + 4, H / 2 + 132, 8);
  c.restore();
};

// Subscribe CTA: small wax seal + ribbon in the lower-left (where the legend sits), 3–4 s, silent.
export const drawCTA = (c: CanvasRenderingContext2D, L: Look, a: number, t: number) => {
  if (a <= 0) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  const al = smooth(a), pop = 0.7 + 0.3 * easeOut(a);
  const cx = 110, cy = H - 132;
  c.globalAlpha = al;
  // ribbon
  const rw = 470 * easeOut(clamp(a * 1.2)), ry = cy - 30;
  if (rw > 4) {
    c.fillStyle = "rgba(26,17,9,0.9)"; rr(c, cx, ry, rw, 60, 6); c.fill();
    c.strokeStyle = L.ui.panelEdge; c.lineWidth = 1.5; c.stroke();
    c.save(); c.beginPath(); c.rect(cx, ry, rw, 60); c.clip();
    c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#F4DFA6"; c.font = `600 25px "${L.title}"`;
    spaced(c, "SUBSCRIBE", cx + 66, cy - 6, 3);
    c.font = `italic 500 21px "Cormorant Garamond Italic"`; c.fillStyle = "#E9D8B0";
    c.fillText("for every war, every week", cx + 66, cy + 17);
    // thumbs-up glyph
    const tx = cx + 412, ty = cy;
    c.strokeStyle = "#D9A845"; c.lineWidth = 2.2; c.lineJoin = "round";
    c.beginPath(); c.rect(tx - 14, ty - 2, 7, 16); c.moveTo(tx - 5, ty - 2); c.lineTo(tx + 1, ty - 14); c.quadraticCurveTo(tx + 6, ty - 18, tx + 6, ty - 10); c.lineTo(tx + 4, ty - 4); c.lineTo(tx + 14, ty - 4); c.quadraticCurveTo(tx + 18, ty - 2, tx + 15, ty + 3); c.lineTo(tx + 12, ty + 14); c.lineTo(tx - 5, ty + 14); c.stroke();
    c.restore();
  }
  // wax seal
  c.translate(cx, cy); c.scale(pop, pop); c.rotate(Math.sin(t * 2) * 0.03);
  c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 14; c.shadowOffsetY = 4;
  c.fillStyle = "#8E2626"; c.beginPath();
  for (let i = 0; i <= 24; i++) { const an = (i / 24) * Math.PI * 2, r = 46 + Math.sin(i * 2.7) * 3; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
  c.fill(); c.shadowColor = "transparent";
  c.strokeStyle = "rgba(255,200,180,0.35)"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.stroke();
  c.fillStyle = "#F2D6C0"; c.beginPath(); c.moveTo(-9, -13); c.lineTo(14, 0); c.lineTo(-9, 13); c.closePath(); c.fill();
  c.restore();
};
