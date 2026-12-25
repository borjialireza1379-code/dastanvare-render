// Line icons of the labels, drawn in the current stroke colour inside 56×56.
type C = CanvasRenderingContext2D;
const line = (c: C, d: string, w = 5) => { c.lineWidth = w; c.stroke(new Path2D(d)); };
export const ICON: Record<string, (c: C) => void> = {
  bulb: (c) => { line(c, "M-9 12 C-9 4 -18 0 -18 -10 A18 18 0 0 1 18 -10 C18 0 9 4 9 12 Z"); line(c, "M-7 20 H7"); line(c, "M-4 27 H4"); },
  ear: (c) => { line(c, "M-14 -6 C-15 -24 16 -28 16 -7 C16 4 6 6 5 15 C4 27 -11 27 -12 16"); line(c, "M-5 -5 C-5 -14 7 -14 7 -6 C7 -1 1 1 0 6", 4.4); },
  scale: (c) => { line(c, "M0 -24 V22 M-12 23 H12 M-21 -15 H21"); line(c, "M-21 -14 L-29 5 M-21 -14 L-13 5 M21 -14 L13 5 M21 -14 L29 5", 3); c.fill(new Path2D("M-31 5 H-11 A10 9 0 0 1 -31 5 Z M11 5 H31 A10 9 0 0 1 11 5 Z")); },
  calm: (c) => { for (const y of [-14, 1, 16]) line(c, `M-25 ${y} C-17 ${y - 11} -9 ${y - 11} 0 ${y} S17 ${y + 11} 25 ${y}`); },
  bell: (c) => { c.fill(new Path2D("M-20 12 C-13 6 -15 -4 -13 -10 C-11 -20 -5 -23 0 -23 C5 -23 11 -20 13 -10 C15 -4 13 6 20 12 Z")); line(c, "M-6 20 C-4 25 4 25 6 20"); },
};
