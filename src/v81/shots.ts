// v81: gray-box previz of «Heimvorteil» episode 1. Camera setups and the cut list (times in audio seconds).
import { PHRASES } from "./data";

export const FPS = 25, INTRO = 3, AUDIO = 350.56, TOTAL = 356;
export const FRAMES = TOTAL * FPS;

export type Setup = "T1" | "T2" | "A1" | "A2" | "A3" | "A4" | "A5" | "S1" | "S2" | "S3" | "S4" | "S5";
export type V3 = [number, number, number];
export type Cam = { pos: V3; tgt: V3; fov: number; push: number };

// solo cameras, written for Amelie (x > 0) and mirrored for Schulze (taller: +0.07 m)
const solo: Record<string, Cam> = {
  "1": { pos: [-0.5, 1.24, 2.3], tgt: [0.52, 1.05, -0.45], fov: 16.8, push: 0.035 }, // Halbnah: waist up with hands
  "2": { pos: [-0.72, 1.23, 1.85], tgt: [0.55, 1.165, -0.5], fov: 12, push: 0.03 }, // Nah: head and shoulders
  "3": { pos: [0.42, 1.24, 2.35], tgt: [0.62, 1.05, -0.45], fov: 15, push: 0.03 }, // frontal, speaks to the listener
  "4": { pos: [-1.15, 1.28, 1.6], tgt: [0.54, 1.12, -0.5], fov: 13.4, push: 0.02 }, // listens, mouth closed
  "5": { pos: [-0.3, 1.22, 1.35], tgt: [0.36, 0.85, -0.24], fov: 13, push: 0.02 }, // hands only
};
const flip = (c: Cam): Cam => ({ ...c, pos: [-c.pos[0], c.pos[1] + 0.03, c.pos[2]], tgt: [-c.tgt[0], c.tgt[1] + 0.05, c.tgt[2]] });
export const CAMS: Record<Setup, Cam> = {
  T1: { pos: [0, 1.42, 4.7], tgt: [0, 1.16, -0.5], fov: 20, push: 0.05 },
  T2: { pos: [0, 4.0, 0.85], tgt: [0, 0.85, -0.42], fov: 28, push: 0.03 },
  A1: solo["1"], A2: solo["2"], A3: solo["3"], A4: solo["4"], A5: solo["5"],
  S1: flip(solo["1"]), S2: flip(solo["2"]), S3: flip(solo["3"]), S4: flip(solo["4"]), S5: { ...flip(solo["5"]), tgt: [-0.36, 0.86, -0.24] },
};

export const NAMES: Record<Setup, [string, string]> = {
  T1: ["Studio wide", "Both hosts, opening and goodbye only"],
  T2: ["Top view", "Both hosts, mouths not visible"],
  A1: ["Amelie, medium", "Speaking, hands in frame"],
  A2: ["Amelie, close-up", "Speaking"],
  A3: ["Amelie, frontal", "Speaking to the listener, looks into the lens"],
  A4: ["Amelie listening", "Mouth closed, Schulze's voice"],
  A5: ["Amelie's hands", "Face not in frame"],
  S1: ["Schulze, medium", "Speaking, hands in frame"],
  S2: ["Schulze, close-up", "Speaking"],
  S3: ["Schulze, frontal", "Speaking to the listener, looks into the lens"],
  S4: ["Schulze listening", "Mouth closed, Amelie's voice"],
  S5: ["Schulze's hands", "Face not in frame"],
};

// [start in audio seconds, setup]; every start sits in a breath unless the cut goes to a listener or to hands
const CUTS: [number, Setup][] = [
  [-3, "T1"], [0.3, "A3"], [6.05, "A1"], [10.32, "S3"], [11.55, "A1"], [18.65, "A2"], [23.8, "S4"], [26.9, "A2"],
  [32.62, "S1"], [39.2, "A1"], [44.0, "A5"], [48.52, "A2"], [54.7, "S1"], [58.36, "S2"], [62.2, "A1"], [69.4, "A5"],
  [73.96, "A2"], [78.6, "S4"], [80.55, "A1"], [84.15, "S1"], [88.48, "S2"], [93.2, "A1"], [95.15, "T2"], [100.8, "A2"],
  [104.4, "A1"], [108.68, "S1"], [114.55, "S5"], [117.8, "S2"], [123.0, "A2"], [128.25, "A1"], [131.7, "S4"], [135.25, "A2"],
  [142.0, "A1"], [145.5, "S1"], [150.72, "S2"], [153.3, "A1"], [159.72, "A5"], [163.1, "A2"], [168.5, "S4"], [170.95, "S1"],
  [175.15, "S2"], [180.68, "A1"], [187.4, "A2"], [193.95, "A1"], [198.62, "A2"], [202.95, "S1"], [208.4, "A2"], [214.5, "A1"],
  [219.5, "S1"], [223.03, "S2"], [226.75, "A4"], [230.18, "T2"], [234.43, "A2"], [237.18, "S1"], [242.7, "S5"], [246.2, "S2"],
  [250.68, "S1"], [254.03, "A1"], [257.4, "A5"], [261.8, "A2"], [266.7, "S4"], [270.0, "A1"], [273.52, "S1"], [280.4, "S2"],
  [284.45, "A2"], [289.85, "A1"], [293.48, "A5"], [297.0, "A2"], [301.5, "S1"], [306.08, "S2"], [309.95, "A3"], [317.42, "A5"],
  [322.42, "A3"], [325.47, "A2"], [332.17, "S1"], [335.4, "S3"], [341.1, "A3"], [347.4, "T1"],
];

export type Shot = { n: number; setup: Setup; from: number; to: number };
export const SHOTS: Shot[] = CUTS.map(([t, setup], i) => ({
  n: i + 1, setup,
  from: Math.round((t + INTRO) * FPS),
  to: i + 1 < CUTS.length ? Math.round((CUTS[i + 1][0] + INTRO) * FPS) : FRAMES,
}));
export const shotAt = (f: number) => SHOTS.find((s) => f < s.to) ?? SHOTS[SHOTS.length - 1];

export const speaking = (who: "A" | "S", t: number) => PHRASES.some(([a, z, w]) => (w === who || w === "B") && t >= a - 0.04 && t <= z + 0.04);
