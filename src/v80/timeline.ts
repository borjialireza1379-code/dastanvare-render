// v80 sticker stop-motion. One tick = 3 frames (10 pictures per second). `at` = the tick a sticker lands / writing starts.
export type Ev = {
  id: string; box: [number, number, number, number]; at: number; mode: "fly" | "write" | "unroll";
  n?: number; // ticks of flight or writing
  from?: [number, number, number]; // start offset x, y (page px) and rotation
  hops?: number; scale?: number; until: number; // tick at which the photo itself shows it
  doodle?: "drops" | "hearts" | "beats" | "rays" | "stars" | "notes" | "puff" | "ha" | "sparks";
  pen?: "ink" | "gold"; lines?: number[]; shiver?: number;
};

export const EVENTS: Ev[] = [
  { id: "whale", box: [118, 470, 500, 230], at: 13, n: 8, from: [-760, 120, -14], hops: 2, until: 17, mode: "fly", doodle: "drops" },
  { id: "cat", box: [500, 900, 270, 230], at: 28, n: 8, from: [60, 900, 12], hops: 2, until: 32, mode: "fly", doodle: "hearts" },
  { id: "corner", box: [830, 1215, 330, 356], at: 42, n: 5, from: [420, 260, 10], until: 62, mode: "fly", doodle: "puff" },
  { id: "life", box: [780, 1225, 286, 250], at: 46, n: 14, until: 62, mode: "write", pen: "ink", lines: [0, 160, 250] },
  { id: "anxiety", box: [610, 640, 494, 250], at: 75, n: 6, from: [780, -120, 16], until: 84, mode: "fly", doodle: "beats", shiver: 8 },
  { id: "bad", box: [630, 790, 330, 90], at: 86, n: 8, until: 96, mode: "write", pen: "ink", lines: [0, 90] },
  { id: "tom", box: [118, 1150, 410, 420], at: 108, n: 8, from: [-60, 1000, -6], until: 113, mode: "fly", doodle: "puff" },
  { id: "face", box: [130, 650, 230, 330], at: 125, n: 9, from: [260, -1050, 8], until: 130, mode: "fly", doodle: "rays" },
  { id: "mental", box: [560, 480, 545, 160], at: 137, n: 12, until: 151, mode: "write", pen: "gold", lines: [0, 160] },
  { id: "frame", box: [440, 1105, 400, 400], at: 165, n: 5, from: [0, -40, -5], scale: 1.9, until: 186, mode: "fly", doodle: "ha" },
  { id: "cute", box: [820, 940, 280, 190], at: 180, n: 3, from: [0, 0, -14], scale: 0.35, until: 186, mode: "fly", doodle: "hearts" },
  { id: "note", box: [370, 690, 260, 250], at: 197, n: 7, from: [180, 1150, 24], hops: 2, until: 202, mode: "fly", doodle: "notes" },
  { id: "minimal", box: [140, 950, 402, 190], at: 212, n: 6, from: [-700, 0, 0], until: 216, mode: "fly" },
  { id: "lace1", box: [790, 850, 270, 130], at: 224, n: 5, until: 240, mode: "unroll", doodle: "stars" },
  { id: "lace2", box: [800, 1110, 270, 140], at: 231, n: 5, until: 240, mode: "unroll", doodle: "stars" },
  { id: "date", box: [570, 1510, 240, 60], at: 244, n: 7, until: 253, mode: "write", pen: "ink", lines: [0, 60] },
];

// which photo lies on the table from which tick on (7 and 3 are the second takes of 8 and 4)
export const PHOTOS: [number, number][] = [
  [0, 16], [17, 15], [32, 14], [62, 13], [84, 12], [96, 11], [113, 10], [130, 9], [151, 8], [157, 7],
  [186, 6], [202, 5], [216, 4], [220, 3], [240, 2], [253, 1],
];
export const FINALE = 254, TICKS = 290;
