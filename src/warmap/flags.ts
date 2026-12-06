// Period flags drawn in code (simplified for small sizes). Drawn into a cached 120x80 tile, then waved.
export type FlagId = "FR" | "GB" | "RU" | "AT" | "PR" | "ES" | "PT" | "SE" | "DK" | "NL" | "OT" | "IT" | "WA" | "BV" | "SX";
const FW = 120, FH = 80;
const cache: Record<string, HTMLCanvasElement> = {};

const eagle = (c: CanvasRenderingContext2D, cx: number, cy: number, s: number, col: string) => {
  c.save(); c.translate(cx, cy); c.scale(s, s); c.fillStyle = col;
  c.beginPath(); // wings
  c.moveTo(0, -4); c.lineTo(-22, -16); c.lineTo(-18, -6); c.lineTo(-24, -4); c.lineTo(-16, 2); c.lineTo(-20, 6); c.lineTo(-6, 4); c.closePath();
  c.moveTo(0, -4); c.lineTo(22, -16); c.lineTo(18, -6); c.lineTo(24, -4); c.lineTo(16, 2); c.lineTo(20, 6); c.lineTo(6, 4); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(0, 2, 6, 11, 0, 0, 7); c.fill(); // body
  c.beginPath(); c.arc(0, -12, 4.2, 0, 7); c.fill(); // head
  c.beginPath(); c.moveTo(-6, 12); c.lineTo(0, 22); c.lineTo(6, 12); c.closePath(); c.fill(); // tail
  c.restore();
};

const paint = (id: FlagId) => {
  const cv = document.createElement("canvas"); cv.width = FW; cv.height = FH;
  const c = cv.getContext("2d")!;
  const H3 = (a: string, b: string, d: string) => { c.fillStyle = a; c.fillRect(0, 0, FW, FH / 3); c.fillStyle = b; c.fillRect(0, FH / 3, FW, FH / 3); c.fillStyle = d; c.fillRect(0, (2 * FH) / 3, FW, FH / 3 + 1); };
  const V3 = (a: string, b: string, d: string) => { c.fillStyle = a; c.fillRect(0, 0, FW / 3, FH); c.fillStyle = b; c.fillRect(FW / 3, 0, FW / 3, FH); c.fillStyle = d; c.fillRect((2 * FW) / 3, 0, FW / 3 + 1, FH); };
  const nordic = (bg: string, cr: string) => { c.fillStyle = bg; c.fillRect(0, 0, FW, FH); c.fillStyle = cr; c.fillRect(34, 0, 14, FH); c.fillRect(0, 33, FW, 14); };
  switch (id) {
    case "FR": V3("#22408F", "#F4F1E8", "#C8202E"); break;
    case "GB": { // Union Flag (1801)
      c.fillStyle = "#1D2D6B"; c.fillRect(0, 0, FW, FH);
      c.lineCap = "butt";
      c.strokeStyle = "#F4F1E8"; c.lineWidth = 16; c.beginPath(); c.moveTo(0, 0); c.lineTo(FW, FH); c.moveTo(FW, 0); c.lineTo(0, FH); c.stroke();
      c.strokeStyle = "#C8202E"; c.lineWidth = 5;
      c.beginPath(); c.moveTo(0, -3); c.lineTo(FW / 2, FH / 2 - 3); c.moveTo(FW, FH + 3); c.lineTo(FW / 2, FH / 2 + 3); c.moveTo(FW + 3, 0); c.lineTo(FW / 2 + 3, FH / 2); c.moveTo(-3, FH); c.lineTo(FW / 2 - 3, FH / 2); c.stroke();
      c.fillStyle = "#F4F1E8"; c.fillRect(FW / 2 - 13, 0, 26, FH); c.fillRect(0, FH / 2 - 13, FW, 26);
      c.fillStyle = "#C8202E"; c.fillRect(FW / 2 - 8, 0, 16, FH); c.fillRect(0, FH / 2 - 8, FW, 16);
      break;
    }
    case "RU": H3("#F4F1E8", "#2A4FA0", "#C8202E"); break;
    case "AT": c.fillStyle = "#151515"; c.fillRect(0, 0, FW, FH / 2); c.fillStyle = "#E9B930"; c.fillRect(0, FH / 2, FW, FH / 2); break;
    case "PR": c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, FW, FH); eagle(c, FW / 2, FH / 2 + 2, 1.35, "#151515"); break;
    case "ES": c.fillStyle = "#B71C1C"; c.fillRect(0, 0, FW, FH); c.fillStyle = "#F2C230"; c.fillRect(0, FH / 4, FW, FH / 2); break;
    case "PT": c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, FW, FH);
      c.fillStyle = "#C8202E"; c.beginPath(); c.moveTo(44, 22); c.lineTo(76, 22); c.lineTo(76, 46); c.quadraticCurveTo(60, 62, 44, 46); c.closePath(); c.fill();
      c.fillStyle = "#F4F1E8"; c.fillRect(52, 28, 16, 18); c.fillStyle = "#22408F"; c.fillRect(57, 31, 6, 6); c.fillRect(57, 39, 6, 5);
      c.fillStyle = "#E0B030"; c.fillRect(48, 13, 24, 7); break;
    case "SE": nordic("#1F5AA6", "#F2C230"); break;
    case "DK": nordic("#C8202E", "#F4F1E8"); break;
    case "NL": H3("#C8202E", "#F4F1E8", "#22408F"); break;
    case "OT": c.fillStyle = "#C8202E"; c.fillRect(0, 0, FW, FH);
      c.fillStyle = "#F4F1E8"; c.beginPath(); c.arc(56, 40, 20, 0, 7); c.fill(); c.fillStyle = "#C8202E"; c.beginPath(); c.arc(63, 40, 16.5, 0, 7); c.fill(); break;
    case "IT": c.fillStyle = "#C8202E"; c.fillRect(0, 0, FW, FH);
      c.fillStyle = "#F4F1E8"; c.beginPath(); c.moveTo(FW / 2, 4); c.lineTo(FW - 18, FH / 2); c.lineTo(FW / 2, FH - 4); c.lineTo(18, FH / 2); c.closePath(); c.fill();
      c.fillStyle = "#2E7D32"; c.fillRect(FW / 2 - 16, FH / 2 - 16, 32, 32); break;
    case "WA": c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, FW, FH / 2); c.fillStyle = "#C8202E"; c.fillRect(0, FH / 2, FW, FH / 2); break;
    case "BV": { c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, FW, FH); c.fillStyle = "#3D7CC9";
      for (let y = -1; y < 6; y++) for (let x = -1; x < 9; x++) { const px = x * 16 + (y % 2) * 8, py = y * 16; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 8, py + 8); c.lineTo(px, py + 16); c.lineTo(px - 8, py + 8); c.closePath(); c.fill(); }
      break; }
    case "SX": c.fillStyle = "#F4F1E8"; c.fillRect(0, 0, FW, FH / 2); c.fillStyle = "#2E7D32"; c.fillRect(0, FH / 2, FW, FH / 2); break;
  }
  return cv;
};
const tile = (id: FlagId) => (cache[id] ??= paint(id));

// Waving flag on a pole. (x, y) = top of the pole; w = flag width in px; t = seconds.
export const drawFlag = (c: CanvasRenderingContext2D, id: FlagId, x: number, y: number, w: number, t: number, pole = true, seed = 0) => {
  const h = (w * 2) / 3, src = tile(id), strips = Math.max(6, Math.round(w / 3));
  c.save();
  if (pole) {
    c.strokeStyle = "#2A1A0C"; c.lineWidth = Math.max(1.5, w * 0.06); c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x, y + h * 2.1); c.stroke(); // pole length = 2.1 × flag height
    c.fillStyle = "#D9A845"; c.beginPath(); c.arc(x, y - 3, Math.max(2, w * 0.07), 0, 7); c.fill();
  }
  for (let i = 0; i < strips; i++) {
    const u = i / strips, sw = w / strips;
    const amp = h * 0.09 * u;
    const dy = Math.sin(t * 5.2 - u * 6 + seed) * amp;
    const sx = (i / strips) * FW, ssw = FW / strips + 0.6;
    c.drawImage(src, sx, 0, ssw, FH, x + i * sw, y + dy, sw + 0.6, h);
    const shadeA = Math.cos(t * 5.2 - u * 6 + seed) * 0.16 * u;
    c.fillStyle = shadeA > 0 ? `rgba(255,255,255,${shadeA})` : `rgba(0,0,0,${-shadeA})`;
    c.fillRect(x + i * sw, y + dy, sw + 0.6, h);
  }
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 0.8;
  c.restore();
};

// Flat flag chip (for panels).
export const drawFlagChip = (c: CanvasRenderingContext2D, id: FlagId, x: number, y: number, w: number) => {
  const h = (w * 2) / 3;
  c.save(); c.drawImage(tile(id), x, y, w, h);
  c.strokeStyle = "rgba(0,0,0,0.45)"; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  c.restore();
};

export const FACTION_FLAG: Record<string, FlagId | undefined> = { FR: "FR", FS: "FR", GB: "GB", RU: "RU", AT: "AT", PR: "PR", ES: "ES", PT: "PT", SE: "SE", DK: "DK", NL: "NL", OT: "OT" };
