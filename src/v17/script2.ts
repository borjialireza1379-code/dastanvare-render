// v17 timeline, part 2: 1806 → 1815 (video 175 s → 810 s).
// Music: Legionnaire from 195 s, Katabasis I from 375 s (Russia), Legionnaire again from 522 s,
// Uprising (from its 115 s, drop lands at 697 s = Waterloo opens) from 685 s, Katabasis tail from 764 s.
import { P } from "../warmap/geo";
import type { Cam } from "../warmap/draw";
import type { BCam } from "../warmap/battle";
import { day, type Key } from "../warmap/time";
import type { BattleSeg, Card, CounterSet, DatedLabel, MapArrow, Track, CoalitionState } from "./script";

const c = (lon: number, lat: number, k: number, r = 0): Cam => { const [x, y] = P(lon, lat); return { x, y, k, r }; };
const E = (k = 0.8): Cam => ({ x: -170, y: -30, k, r: 0 });

export const DATE_KEYS2: Key<number>[] = [
  [178, day("1806-06-05"), "lin"], [183, day("1806-07-12"), "lin"], [187, day("1806-08-06"), "lin"], [194, day("1806-10-08"), "lin"],
  [198, day("1806-10-14T06:00"), "lin"], [240, day("1806-10-14T17:00"), "lin"], [246, day("1806-10-27"), "lin"], [252, day("1806-12-15"), "lin"],
  [256, day("1807-02-07"), "lin"], [261, day("1807-02-09"), "lin"], [266, day("1807-06-14"), "lin"], [270, day("1807-07-09"), "lin"], [274, day("1807-07-10"), "lin"],
  [280, day("1807-11-30"), "lin"], [286, day("1808-05-02"), "lin"], [292, day("1808-07-19"), "lin"], [296, day("1808-07-22"), "lin"],
  [304, day("1808-12-04"), "lin"], [310, day("1809-01-16"), "lin"], [316, day("1809-04-10"), "lin"], [322, day("1809-05-22"), "lin"],
  [326, day("1809-07-05T06:00"), "lin"], [344, day("1809-07-06T18:00"), "lin"], [350, day("1809-10-14"), "lin"], [358, day("1810-07-09"), "lin"],
  [364, day("1810-10-14"), "lin"], [372, day("1811-06-01"), "lin"], [380, day("1812-03-14"), "lin"], [386, day("1812-06-23"), "lin"],
  [390, day("1812-06-24"), "lin"], [398, day("1812-06-28"), "lin"], [406, day("1812-07-28"), "lin"], [414, day("1812-08-17"), "lin"],
  [424, day("1812-09-07T06:00"), "lin"], [432, day("1812-09-07T20:00"), "lin"], [440, day("1812-09-14"), "lin"], [446, day("1812-09-18"), "lin"],
  [452, day("1812-10-19"), "lin"], [458, day("1812-10-24"), "lin"], [466, day("1812-11-03"), "lin"], [474, day("1812-11-09"), "lin"],
  [482, day("1812-11-19"), "lin"], [490, day("1812-11-26"), "lin"], [498, day("1812-11-29"), "lin"], [506, day("1812-12-08"), "lin"],
  [514, day("1812-12-14"), "lin"], [520, day("1812-12-15"), "lin"], [526, day("1813-03-17"), "lin"], [532, day("1813-05-02"), "lin"],
  [536, day("1813-05-21"), "lin"], [540, day("1813-06-21"), "lin"], [546, day("1813-08-12"), "lin"], [552, day("1813-08-27"), "lin"],
  [560, day("1813-10-14"), "lin"], [600, day("1813-10-19T18:00"), "lin"], [606, day("1813-11-10"), "lin"], [612, day("1814-01-01"), "lin"],
  [620, day("1814-02-15"), "lin"], [628, day("1814-03-31"), "lin"], [632, day("1814-04-06"), "lin"], [638, day("1814-05-04"), "lin"],
  [644, day("1815-02-26"), "lin"], [650, day("1815-03-01"), "lin"], [658, day("1815-03-20"), "lin"], [664, day("1815-03-25"), "lin"],
  [672, day("1815-06-15"), "lin"], [678, day("1815-06-16T20:00"), "lin"], [684, day("1815-06-18T09:00"), "lin"], [756, day("1815-06-18T21:30"), "lin"],
  [760, day("1815-06-22"), "lin"], [766, day("1815-07-15"), "lin"], [772, day("1815-10-15"), "lin"], [810, day("1815-10-17"), "lin"],
];

export const CAM_KEYS2: Key<Cam>[] = [
  [182, c(9.5, 50.5, 1.15, -0.3)], [190, c(10.5, 51.0, 1.5, 0)], [195.5, c(11.6, 51.0, 3.2, 0)], [198, c(11.6, 51.0, 9, 0), "in"],
  [239.5, c(11.6, 51.0, 9, 0)], [243, c(13.0, 52.0, 1.8, 0), "out"], [250, c(16.5, 53.0, 1.5, 0.4)], [258, c(20.6, 54.4, 3.0, 0)],
  [262, c(20.0, 54.0, 1.8, 0)], [267, c(21.0, 54.4, 2.6, -0.3)], [274, c(18.0, 53.0, 1.0, 0)],
  [280, c(-6.0, 40.5, 1.7, 0), "io"], [292, c(-4.2, 39.5, 2.4, -0.4)], [298, c(-4.0, 40.2, 1.9, 0)], [310, c(-5.0, 41.6, 1.9, 0.3)],
  [316, c(13.0, 48.5, 1.6, 0), "io"], [322, c(16.4, 48.25, 3.0, 0)], [326, c(16.5, 48.3, 3.6, 0)], [344, c(16.5, 48.3, 3.4, 0)],
  [350, c(14.0, 47.0, 1.4, 0)], [364, E(0.82)], [380, E(0.78)], [386, c(25.0, 54.8, 1.25, 0)],
  [398, c(27.0, 55.0, 1.6, -0.3)], [414, c(30.0, 55.0, 1.8, 0)], [424, c(34.5, 55.3, 2.6, 0)], [432, c(35.6, 55.5, 3.2, 0)],
  [440, c(36.6, 55.6, 2.4, 0.3)], [452, c(35.0, 55.3, 1.9, 0)], [474, c(32.0, 54.8, 1.8, -0.3)], [490, c(28.6, 54.4, 2.6, 0)],
  [498, c(28.4, 54.4, 2.8, 0)], [514, c(26.0, 54.6, 1.7, 0)], [520, c(22.0, 53.5, 1.3, 0)],
  [532, c(12.5, 51.3, 1.6, 0)], [536, c(14.4, 51.2, 1.9, 0)], [540, c(-3.0, 42.5, 1.9, 0), "io"], [546, c(12.0, 50.5, 1.4, 0), "io"],
  [552, c(13.7, 51.05, 2.4, 0)], [560, c(12.4, 51.3, 2.2, 0)], [572, c(12.4, 51.33, 4.6, 0)], [596, c(12.4, 51.33, 5.0, 0.4)], [600, c(11.0, 51.0, 2.0, 0)],
  [612, c(6.0, 49.8, 1.6, 0)], [628, c(3.0, 48.9, 2.6, 0)], [634, c(5.5, 46.0, 1.4, 0)], [638, c(10.3, 42.8, 3.4, 0)],
  [646, c(9.0, 43.5, 2.4, 0)], [658, c(4.5, 46.3, 1.7, -0.3)], [666, E(0.8)], [672, c(4.4, 50.5, 2.6, 0)], [679, c(4.45, 50.62, 5.0, 0)],
  [683.5, c(4.415, 50.672, 16, 0), "in"], [755.5, c(4.415, 50.672, 16, 0)], [759, c(4.0, 50.0, 1.6, 0), "out"], [766, c(-3.0, 48.0, 1.2, 0)],
  [772, E(0.8)], [796, E(0.84)], [810, { x: -170, y: -30, k: 0.88, r: 0.3 }],
];

const H = (t: number, h: number): Key<number> => [t, h, "lin"];
export const BATTLES2: BattleSeg[] = [
  {
    id: "jena", kind: "duel", board: "jena", board2: "auerstedt", t0: 197.6, t1: 240.4, title: "Jena", title2: "Auerstedt", date: "14 October 1806",
    hourKeys: [H(197.6, 6.2), H(203, 7.0), H(213, 9.4), H(224, 12.2), H(234, 14.6), H(240.4, 15.6)],
    camKeys: [[197.6, { x: -2, y: 0, k: 30 }], [200, { x: -1.6, y: 0.2, k: 64 }, "out"], [220, { x: -1.6, y: 0.2, k: 72 }], [240.4, { x: -3.8, y: 0.2, k: 60 }]],
    cam2Keys: [[197.6, { x: -1, y: 0, k: 30 }], [200, { x: -0.6, y: -0.2, k: 74 }, "out"], [220, { x: -0.8, y: -0.2, k: 84 }], [240.4, { x: -2.6, y: -0.2, k: 66 }]],
  },
  {
    id: "waterloo", board: "waterloo", t0: 683.0, t1: 756.0, title: "Waterloo", date: "18 June 1815",
    hourKeys: [H(683, 9.4), H(690.5, 10.8), H(696.9, 11.45), H(697, 11.5), H(705, 13.3), H(711, 13.85), H(716, 14.35), H(723, 16.0), H(729, 16.7), H(735, 18.3), H(741, 19.5), H(747, 20.2), H(753, 21.0), H(756, 21.4)],
    camKeys: [
      [683, { x: 0.5, y: 0.6, k: 63 }], [686, { x: 0.8, y: 0.8, k: 164 }, "out"], [696.9, { x: -0.4, y: 0.4, k: 218, r: -0.6 }], [703, { x: -1.0, y: 0.6, k: 256, r: -0.3 }],
      [711, { x: 0.4, y: 0.4, k: 235, r: 0 }], [717, { x: 0.6, y: 0.2, k: 252 }], [723, { x: -0.2, y: 0.6, k: 227 }], [729, { x: 1.6, y: 1.2, k: 176, r: 0.4 }],
      [735, { x: 0.6, y: 0.6, k: 210 }], [741, { x: 0.0, y: 0.6, k: 248, r: 0 }], [747, { x: 0.8, y: 1.6, k: 168 }], [753, { x: 0.8, y: 2.0, k: 160 }], [756, { x: 0.8, y: 2.0, k: 71 }, "in"],
    ],
  },
];

const T = (id: string, f: Track["f"], name: string, keys: Track["keys"], end: string, sub?: string, flags?: Track["flags"]): Track => ({ id, f, name, sub, keys, end, flags });
export const TRACKS2: Track[] = [
  T("ga06", "FR", "Grande Armée", [["1806-09-25", 10.2, 49.9, 180000], ["1806-10-10", 11.4, 50.6, 180000]], "1806-10-13", "Napoleon"),
  T("pr06", "PR", "Prussia & Saxony", [["1806-09-25", 12.6, 51.4, 150000], ["1806-10-10", 11.6, 51.0, 150000]], "1806-10-13", undefined, ["PR", "SX"]),
  T("ey", "FR", "Napoleon", [["1807-01-25", 20.0, 53.8, 75000], ["1807-02-07", 20.55, 54.33, 75000]], "1807-02-09"),
  T("ey2", "RU", "Bennigsen", [["1807-01-25", 21.2, 54.6, 76000], ["1807-02-07", 20.75, 54.42, 76000]], "1807-02-09", undefined, ["RU", "PR"]),
  T("fr07", "FR", "Napoleon", [["1807-06-01", 20.4, 54.0, 80000], ["1807-06-14", 20.9, 54.4, 80000]], "1807-06-16"),
  T("ru07", "RU", "Bennigsen", [["1807-06-01", 21.3, 54.6, 60000], ["1807-06-14", 21.05, 54.47, 60000]], "1807-06-16"),
  T("junot", "FR", "Junot", [["1807-10-18", 1.5, 43.4, 25000], ["1807-11-30", -9.0, 38.8, 25000]], "1808-02-01"),
  T("dupont", "FR", "Dupont", [["1808-06-01", -3.7, 40.4, 20000], ["1808-07-15", -3.8, 38.1, 20000]], "1808-07-20"),
  T("castanos", "ES", "Castaños", [["1808-06-20", -5.5, 37.6, 30000], ["1808-07-15", -3.75, 37.95, 30000]], "1808-07-21"),
  T("ns08", "FR", "Napoleon in Spain", [["1808-11-01", -1.8, 42.8, 244000], ["1808-12-04", -3.7, 40.5, 244000]], "1809-01-20", "Napoleon"),
  T("wel", "GB", "Wellington", [["1809-04-22", -9.1, 38.7, 31000], ["1810-10-14", -9.2, 39.0, 31000], ["1812-07-22", -5.6, 40.9, 31000], ["1813-06-21", -2.7, 42.8, 81000], ["1813-10-07", -1.8, 43.35, 81000]], "1814-04-12", "Britain & Portugal", ["GB", "PT"]),
  T("na09", "FR", "Napoleon", [["1809-04-15", 11.5, 48.6, 172000], ["1809-05-13", 16.2, 48.2, 172000]], "1809-07-04"),
  T("ch09", "AT", "Archduke Charles", [["1809-04-10", 13.0, 48.6, 136000], ["1809-05-15", 16.5, 48.32, 136000]], "1809-07-04"),
  T("mas", "FR", "Masséna", [["1810-07-10", -6.8, 40.6, 65000], ["1810-10-14", -9.0, 39.15, 65000]], "1811-03-05"),
  T("ga12", "FR", "Grande Armée", [["1812-03-14", 17.0, 52.5, 422000], ["1812-06-20", 23.6, 54.9, 422000]], "1812-06-24", "Napoleon"),
  T("ru12", "RU", "Russian armies", [["1812-06-10", 26.0, 54.7, 200000], ["1812-06-28", 27.5, 55.2, 200000], ["1812-08-17", 33.5, 54.9, 160000], ["1812-09-07", 35.9, 55.55, 125000], ["1812-09-14", 38.0, 55.3, 120000]], "1812-10-19", "Kutuzov"),
  T("blu13", "PR", "Blücher", [["1813-03-20", 15.5, 51.6, 95000], ["1813-10-14", 12.2, 51.6, 95000]], "1813-10-16", "Army of Silesia", ["PR", "RU"]),
  T("sch13", "AT", "Schwarzenberg", [["1813-08-15", 14.4, 50.3, 230000], ["1813-10-14", 12.5, 51.1, 230000]], "1813-10-16", "Army of Bohemia", ["AT", "RU", "PR"]),
  T("ber13", "SE", "Bernadotte", [["1813-08-15", 13.0, 52.6, 110000], ["1813-10-14", 12.5, 51.7, 110000]], "1813-10-16", "Army of the North", ["SE", "PR", "RU"]),
  T("na13", "FR", "Napoleon", [["1813-04-20", 11.5, 51.2, 195000], ["1813-08-27", 13.74, 51.05, 195000], ["1813-10-14", 12.37, 51.34, 195000]], "1813-10-16"),
  T("na14", "FR", "Napoleon", [["1814-01-25", 4.6, 48.6, 80000], ["1814-03-20", 4.0, 48.5, 80000]], "1814-04-01"),
  T("co14", "RU", "Coalition armies", [["1814-01-01", 7.8, 49.0, 400000], ["1814-03-31", 2.45, 48.9, 400000]], "1814-04-08", undefined, ["RU", "AT", "PR"]),
  T("na15", "FR", "Napoleon", [["1815-03-01", 7.08, 43.57, 1000], ["1815-03-07", 5.7, 45.2, 6000], ["1815-03-20", 2.35, 48.86, 20000], ["1815-06-10", 4.0, 50.0, 73000], ["1815-06-17", 4.4, 50.6, 73000]], "1815-06-18"),
  T("wel15", "GB", "Wellington", [["1815-05-01", 4.2, 50.8, 68000], ["1815-06-17", 4.4, 50.7, 68000]], "1815-06-18", undefined, ["GB", "NL"]),
  T("blu15", "PR", "Blücher", [["1815-05-01", 5.0, 50.6, 120000], ["1815-06-17", 4.6, 50.72, 84000]], "1815-06-18"),
];

export const MAP_ARROWS2: MapArrow[] = [
  { f: "FR", pts: [[10.0, 50.0], [11.0, 50.4], [11.6, 50.9]], d0: "1806-10-01", d1: "1806-10-12", fade: "1806-10-15", w: 10 },
  { f: "FR", pts: [[11.6, 51.0], [12.4, 51.6], [13.4, 52.5]], d0: "1806-10-15", d1: "1806-10-27", fade: "1806-11-20", w: 10 },
  { f: "FR", pts: [[13.4, 52.5], [16.9, 52.4], [21.0, 52.2]], d0: "1806-11-01", d1: "1806-11-28", fade: "1806-12-20", w: 9 },
  { f: "FR", pts: [[1.5, 43.4], [-3.6, 41.6], [-7.0, 40.0], [-9.0, 38.8]], d0: "1807-10-18", d1: "1807-11-30", fade: "1808-01-10", w: 8 },
  { f: "FR", pts: [[-1.6, 43.0], [-3.0, 41.6], [-3.7, 40.4]], d0: "1808-11-01", d1: "1808-12-04", fade: "1809-01-01", w: 10 },
  { f: "GB", pts: [[-3.7, 40.6], [-6.0, 42.2], [-8.4, 43.36]], d0: "1808-12-24", d1: "1809-01-16", fade: "1809-02-10", w: 7 },
  { f: "FR", pts: [[11.0, 48.7], [13.6, 48.3], [16.3, 48.2]], d0: "1809-04-17", d1: "1809-05-13", fade: "1809-06-01", w: 10 },
  { f: "FR", pts: [[-6.8, 40.6], [-8.2, 40.2], [-9.0, 39.2]], d0: "1810-07-10", d1: "1810-10-14", fade: "1811-03-10", w: 8 },
  { f: "FR", pts: [[-9.0, 39.2], [-7.8, 40.0], [-6.6, 40.8]], d0: "1811-03-05", d1: "1811-04-05", fade: "1811-05-10", w: 7 },
  { f: "GB", pts: [[-6.6, 40.8], [-5.6, 41.4], [-4.0, 42.3], [-2.7, 42.85], [-1.8, 43.35]], d0: "1813-05-22", d1: "1813-10-07", fade: "1813-11-15", w: 9 },
  { f: "RU", pts: [[15.6, 51.7], [13.8, 51.6], [12.6, 51.4]], d0: "1813-10-01", d1: "1813-10-16", fade: "1813-10-21", w: 10 },
  { f: "AT", pts: [[14.4, 50.3], [13.2, 50.7], [12.45, 51.2]], d0: "1813-10-01", d1: "1813-10-16", fade: "1813-10-21", w: 12 },
  { f: "SE", pts: [[13.0, 52.6], [12.7, 52.0], [12.45, 51.45]], d0: "1813-10-01", d1: "1813-10-16", fade: "1813-10-21", w: 9 },
  { f: "RU", pts: [[15.5, 50.9], [13.6, 51.0], [12.55, 51.25]], d0: "1813-10-10", d1: "1813-10-18", fade: "1813-10-21", w: 8 },
  { f: "FR", pts: [[12.3, 51.3], [11.0, 51.0], [9.0, 50.5], [8.3, 50.0]], d0: "1813-10-19", d1: "1813-11-02", fade: "1813-11-20", w: 9 },
  { f: "RU", pts: [[8.0, 49.4], [6.0, 49.0], [4.0, 48.8], [2.6, 48.9]], d0: "1814-01-01", d1: "1814-03-31", fade: "1814-04-15", w: 12 },
  { f: "FR", pts: [[7.08, 43.57], [6.2, 44.4], [5.7, 45.2], [4.8, 46.8], [3.4, 47.9], [2.4, 48.86]], d0: "1815-03-01", d1: "1815-03-20", fade: "1815-04-10", w: 9 },
  { f: "FR", pts: [[2.4, 48.9], [3.5, 49.8], [4.4, 50.4]], d0: "1815-06-08", d1: "1815-06-16", fade: "1815-06-19", w: 9 },
];

export const COALITION2: [string, CoalitionState][] = [
  ["1808-05-02", { title: "At war with France", members: ["GB", "ES", "PT"] }],
  ["1809-04-10", { title: "Fifth Coalition", members: ["GB", "AT", "ES", "PT"] }],
  ["1809-10-14", { title: "At war with France", members: ["GB", "ES", "PT"] }],
  ["1813-03-17", { title: "Sixth Coalition", members: ["GB", "RU", "PR", "ES", "PT", "SE"] }],
  ["1813-08-12", { title: "Sixth Coalition", members: ["GB", "RU", "PR", "AT", "ES", "PT", "SE"] }],
  ["1814-04-06", { title: "Peace in Europe", members: [] }],
  ["1815-03-25", { title: "Seventh Coalition", members: ["GB", "PR", "AT", "RU", "NL", "SE", "ES", "PT"] }],
  ["1815-06-22", { title: "Peace in Europe", members: [] }],
];

export const LABELS2: DatedLabel[] = [
  { t: "KINGDOM OF\nWESTPHALIA", lon: 10.4, lat: 51.9, s: 13, from: "1807-08-18", to: "1813-10-26" },
  { t: "ILLYRIAN\nPROVINCES", lon: 15.2, lat: 45.0, s: 12, r: -30, from: "1809-10-14", to: "1813-11-01" },
  { t: "KINGDOM OF\nHOLLAND", lon: 5.6, lat: 52.3, s: 12, from: "1806-06-05", to: "1810-07-09" },
];

export const CARDS2: Card[] = [
  { t0: 176.0, t1: 180.4, title: "1806 · Napoleon's family on Europe's thrones", sub: "Joseph becomes King of Naples, Louis King of Holland." },
  { t0: 181.6, t1: 186.0, title: "12 July 1806", sub: "The Confederation of the Rhine: sixteen German states join Napoleon." },
  { t0: 186.6, t1: 191.0, title: "6 August 1806", sub: "The Holy Roman Empire ends after more than 800 years." },
  { t0: 191.6, t1: 196.0, title: "The Fourth Coalition", sub: "Prussia declares war on France, 9 October 1806." },
  { t0: 200.4, t1: 205.6, title: "Two battles, one day", sub: "Napoleon at Jena. Twenty kilometres north, Marshal Davout at Auerstedt." },
  { t0: 214.0, t1: 219.2, title: "Davout's 27,000 against the main Prussian army", sub: "The Duke of Brunswick is mortally wounded." },
  { t0: 229.0, t1: 234.2, title: "The Prussian army collapses", sub: "In one afternoon, both Prussian armies are broken." },
  { t0: 243.6, t1: 247.6, title: "27 October 1806", sub: "Napoleon enters Berlin." },
  { t0: 256.0, t1: 261.0, title: "Eylau · 7–8 February 1807", sub: "A bloody draw in a snowstorm." },
  { t0: 264.6, t1: 268.8, title: "Friedland · 14 June 1807", sub: "The Russian army is beaten. The Tsar asks for peace." },
  { t0: 269.4, t1: 274.0, title: "Treaties of Tilsit · July 1807", sub: "Napoleon and Alexander I meet on a raft on the Niemen. Prussia loses half its land." },
  { t0: 276.0, t1: 280.6, title: "The Continental System", sub: "Napoleon closes Europe's ports to British trade. Portugal refuses." },
  { t0: 280.8, t1: 285.0, title: "30 November 1807", sub: "General Junot takes Lisbon. The Portuguese royal family sails to Brazil." },
  { t0: 286.0, t1: 290.4, title: "2 May 1808", sub: "Madrid rises against the French. Joseph Bonaparte becomes King of Spain." },
  { t0: 292.0, t1: 296.4, title: "Bailén · 19 July 1808", sub: "A whole French corps, about 17,000–18,000 men, surrenders to Spain." },
  { t0: 298.0, t1: 302.6, title: "Napoleon goes to Spain himself", sub: "French troops in Spain: about 244,000 by November 1808 (est.)." },
  { t0: 306.6, t1: 311.0, title: "Corunna · 16 January 1809", sub: "The British army escapes by sea. General Moore is killed." },
  { t0: 312.0, t1: 316.4, title: "The Spanish ulcer", sub: "Guerrilla war ties down hundreds of thousands of French soldiers." },
  { t0: 316.6, t1: 320.8, title: "The Fifth Coalition", sub: "Austria attacks again, 10 April 1809. Vienna falls on 13 May." },
  { t0: 321.0, t1: 325.6, title: "Aspern-Essling · 21–22 May 1809", sub: "Napoleon's first defeat in over ten years." },
  { t0: 337.0, t1: 343.4, title: "Wagram · 5–6 July 1809", sub: "Over 300,000 men on one battlefield. Austria loses again." },
  { t0: 345.4, t1: 349.8, title: "Treaty of Schönbrunn", sub: "Austria loses Salzburg, Galicia and its Adriatic coast." },
  { t0: 352.0, t1: 356.6, title: "April 1810", sub: "Napoleon marries Marie-Louise, the Austrian Emperor's daughter." },
  { t0: 359.0, t1: 363.6, title: "The Lines of Torres Vedras", sub: "Masséna's invasion of Portugal stops before Lisbon, October 1810." },
  { t0: 366.0, t1: 371.0, title: "1811 · The empire at its peak", sub: "From the Baltic to Rome, Napoleon rules or controls most of Europe." },
  { t0: 380.0, t1: 385.0, title: "Russia leaves the Continental System", sub: "Napoleon gathers the largest army Europe has ever seen." },
  { t0: 389.2, t1: 394.6, title: "24 June 1812", sub: "The Grande Armée crosses the Niemen into Russia." },
  { t0: 399.0, t1: 403.8, title: "The Russians retreat", sub: "No decisive battle. Heat, hunger and desertion thin the army." },
  { t0: 410.0, t1: 414.6, title: "Smolensk · 17 August 1812", sub: "The city burns. The Russians keep falling back." },
  { t0: 424.6, t1: 431.0, title: "Borodino · 7 September 1812", sub: "The bloodiest day of the campaign. About 70,000 casualties in one day." },
  { t0: 438.6, t1: 444.0, title: "14 September 1812", sub: "Napoleon enters Moscow. The city is set on fire." },
  { t0: 448.4, t1: 453.4, title: "19 October 1812", sub: "No peace offer comes. Napoleon leaves Moscow." },
  { t0: 466.0, t1: 471.0, title: "Winter", sub: "Temperatures in Minard's chart fall to −30 °Réaumur (about −37 °C)." },
  { t0: 490.4, t1: 496.6, title: "The Berezina · 26–29 November 1812", sub: "The army escapes across two bridges. Tens of thousands do not." },
  { t0: 508.0, t1: 515.6, title: "14 December 1812", sub: "Of the 422,000 men in Minard's main columns, about 10,000 return." },
  { t0: 521.0, t1: 525.4, title: "1813 · Prussia changes sides", sub: "Prussia declares war on France on 17 March." },
  { t0: 528.0, t1: 532.4, title: "Lützen and Bautzen · May 1813", sub: "Napoleon wins twice, but cannot finish his enemies." },
  { t0: 537.0, t1: 541.8, title: "Vitoria · 21 June 1813", sub: "Wellington drives Joseph Bonaparte out of Spain." },
  { t0: 543.0, t1: 547.4, title: "12 August 1813", sub: "Austria joins the Sixth Coalition." },
  { t0: 548.4, t1: 553.0, title: "Dresden · 26–27 August 1813", sub: "Napoleon's last great victory in Germany." },
  { t0: 561.0, t1: 566.4, title: "Leipzig · Battle of the Nations", sub: "16–19 October 1813. Four Allied armies close in." },
  { t0: 584.0, t1: 589.4, title: "18 October", sub: "The Saxons change sides in the middle of the battle." },
  { t0: 592.0, t1: 597.4, title: "19 October", sub: "The bridge over the Elster is blown too early. Thousands are trapped." },
  { t0: 606.0, t1: 610.4, title: "1 January 1814", sub: "The Allies cross the Rhine into France." },
  { t0: 614.0, t1: 618.6, title: "The Six Days' Campaign", sub: "Napoleon wins four battles in a week. It is not enough." },
  { t0: 624.0, t1: 628.6, title: "31 March 1814", sub: "Paris surrenders. The Allies march into the city." },
  { t0: 630.0, t1: 634.6, title: "6 April 1814", sub: "Napoleon abdicates. France returns to its old borders." },
  { t0: 635.6, t1: 640.0, title: "4 May 1814", sub: "Napoleon arrives in exile on the island of Elba." },
  { t0: 642.0, t1: 646.4, title: "26 February 1815", sub: "He escapes from Elba with about 1,000 men." },
  { t0: 652.0, t1: 657.6, title: "20 March 1815", sub: "The troops sent to stop him join him. He enters Paris without a shot." },
  { t0: 660.0, t1: 664.6, title: "The Hundred Days", sub: "The Seventh Coalition: all of Europe against France." },
  { t0: 673.0, t1: 678.0, title: "16 June 1815", sub: "Napoleon beats the Prussians at Ligny. Wellington holds at Quatre Bras." },
  { t0: 686.4, t1: 692.4, title: "Waterloo · 18 June 1815", sub: "Rain delays the French attack. Blücher's Prussians are marching." },
  { t0: 697.4, t1: 702.6, title: "11:30 · Hougoumont", sub: "The battle opens with an attack on the château on Wellington's right." },
  { t0: 710.6, t1: 715.6, title: "13:30 · d'Erlon attacks", sub: "British heavy cavalry throws back the French infantry." },
  { t0: 723.2, t1: 728.6, title: "16:00 · Ney's cavalry charges", sub: "Again and again, against the British squares." },
  { t0: 729.2, t1: 734.4, title: "16:30 · The Prussians arrive", sub: "Bülow's corps attacks Plancenoit, behind the French right." },
  { t0: 735.0, t1: 740.4, title: "18:30 · La Haye Sainte falls", sub: "Wellington's centre is close to breaking." },
  { t0: 741.0, t1: 746.4, title: "19:30 · The Imperial Guard attacks", sub: "For the first time, the Guard is thrown back." },
  { t0: 747.0, t1: 752.6, title: "20:00 · The French army breaks", sub: "Wellington and Blücher meet at La Belle Alliance." },
  { t0: 757.6, t1: 762.0, title: "22 June 1815", sub: "Napoleon abdicates for the second time." },
  { t0: 762.8, t1: 767.4, title: "15 July 1815", sub: "He surrenders to the British aboard HMS Bellerophon." },
  { t0: 768.4, t1: 775.6, title: "October 1815 · Saint Helena", sub: "Exiled to a small island in the South Atlantic. He dies there in 1821." },
  { t0: 777.0, t1: 784.6, title: "631 weeks", sub: "From the first shot of 1803 to Waterloo." },
];

export const COUNTERS2: CounterSet[] = [
  { t0: 192, t1: 197.4, title: "Jena campaign · army sizes", rows: [{ label: "Grande Armée", n: 180000, f: "FR" }, { label: "Prussia & Saxony", n: 150000, f: "PR", flags: ["PR", "SX"] }] },
  { t0: 256, t1: 261, title: "Eylau · army sizes", rows: [{ label: "France", n: 75000, f: "FR" }, { label: "Russia & Prussia", n: 76000, range: "76,000–83,000", f: "RU", flags: ["RU", "PR"] }] },
  { t0: 264.6, t1: 268.8, title: "Friedland · army sizes", rows: [{ label: "France", n: 80000, f: "FR" }, { label: "Russia", n: 60000, range: "46,000–60,000", f: "RU" }] },
  { t0: 292, t1: 296.4, title: "Bailén · army sizes", rows: [{ label: "Dupont's French", n: 20000, range: "20,000–24,000", f: "FR" }, { label: "Spain (Castaños)", n: 30000, range: "29,800–30,000", f: "ES" }] },
  { t0: 316.6, t1: 325.6, title: "1809 · army sizes", rows: [{ label: "Napoleon (at Wagram)", n: 172000, range: "154,000–172,000", f: "FR" }, { label: "Archduke Charles", n: 136000, f: "AT" }] },
  { t0: 359, t1: 363.6, title: "Torres Vedras · army sizes", rows: [{ label: "Masséna", n: 65000, f: "FR" }] },
  { t0: 388, t1: 404, title: "Invasion of Russia · army sizes", rows: [{ label: "Grande Armée (Minard)", n: 422000, range: "400,000–450,000 first wave", f: "FR" }, { label: "Russian armies (first line)", n: 200000, range: "180,000–220,000", f: "RU" }] },
  { t0: 424.6, t1: 431, title: "Borodino · army sizes", rows: [{ label: "France", n: 130000, range: "103,000–135,000", f: "FR" }, { label: "Russia", n: 125000, range: "120,000–155,000", f: "RU" }] },
  { t0: 548.4, t1: 553, title: "Dresden · army sizes", rows: [{ label: "France", n: 120000, range: "100,000–135,000", f: "FR" }, { label: "Coalition", n: 210000, range: "200,000–215,000", f: "AT", flags: ["AT", "RU", "PR"] }] },
  { t0: 561, t1: 583, title: "Leipzig 16 Oct · army sizes", rows: [{ label: "France & allies", n: 177000, f: "FR" }, { label: "Coalition", n: 257000, f: "RU", flags: ["RU", "AT", "PR", "SE"] }] },
  { t0: 583, t1: 599, title: "Leipzig 18 Oct · army sizes", rows: [{ label: "France & allies", n: 195000, range: "up to 225,000", f: "FR" }, { label: "Coalition", n: 360000, range: "~360,000–380,000", f: "RU", flags: ["RU", "AT", "PR", "SE"] }] },
  { t0: 606, t1: 628, title: "1814 · army sizes", rows: [{ label: "Napoleon", n: 80000, range: "fewer than 80,000", f: "FR" }, { label: "Coalition", n: 390000, range: "370,000–405,000", f: "RU", flags: ["RU", "AT", "PR"] }] },
  { t0: 660, t1: 672, title: "1815 · army sizes", rows: [{ label: "France", n: 280000, f: "FR" }, { label: "Seventh Coalition", n: 900000, range: "800,000–1,000,000 planned", f: "GB", flags: ["GB", "PR", "AT", "RU"] }] },
  { t0: 686, t1: 750, title: "Waterloo · army sizes", rows: [
    { label: "France", n: 72000, range: "72,000–73,000", f: "FR" },
    { label: "Wellington", n: 68000, range: "~68,000", f: "GB", flags: ["GB", "NL"] },
    { label: "Blücher (engaged)", n: 48000, range: "~48,000–50,000", f: "PR" }] },
];
export const LOSSES2: CounterSet[] = [
  { t0: 234.6, t1: 240, title: "14 October 1806 · losses (est.)", rows: [{ label: "France", n: 12600, f: "FR" }, { label: "Prussia & Saxony", n: 41000, f: "PR", flags: ["PR", "SX"] }] },
  { t0: 431.2, t1: 437.4, title: "Borodino · losses (est.)", rows: [{ label: "France", n: 35000, range: "30,000–42,000", f: "FR" }, { label: "Russia", n: 45000, range: "40,000–53,000", f: "RU" }] },
  { t0: 596.4, t1: 602, title: "Leipzig · losses (est.)", rows: [{ label: "France & allies", n: 70000, range: "60,000–79,000", f: "FR" }, { label: "Coalition", n: 65000, range: "54,000–80,000", f: "RU", flags: ["RU", "AT", "PR", "SE"] }] },
  { t0: 750.4, t1: 756, title: "Waterloo · losses (est.)", rows: [{ label: "France", n: 33000, range: "~25,000 + 8,000 captured", f: "FR" }, { label: "Wellington", n: 17000, f: "GB", flags: ["GB", "NL"] }, { label: "Blücher", n: 7000, range: "6,600–7,000", f: "PR" }] },
];

export const SOURCE_LINES2: [number, number, string][] = [
  [175, 197.6, "Borders approximate · Army sizes est.: Petre 1914; Chandler 1966"],
  [197.6, 241, "Positions simplified · Numbers est.: Chandler 1966; Bodart 1908; Connelly 2006"],
  [241, 386, "Borders approximate · Army sizes est.: Chandler 1966; Bodart 1908; Clodfelter 2017; Gates 1986; Gill 2010"],
  [386, 521, "Army size est.: Minard 1869 (via Tufte 2001); Riehn 1990; Mikaberidze 2007; Zamoyski 2004"],
  [521, 683, "Borders approximate · Army sizes est.: Chandler 1966; Bodart 1908; Leggiere 2015; Smith 1998; Maude 1911"],
  [683, 757, "Positions simplified · Numbers est.: Clodfelter 2017; Barbero 2005; Hofschröer 1999"],
  [757, 796, "Borders approximate (base map: Natural Earth) · Full sources in the description"],
];

// special scenes
export const SNOW: [number, number][] = [[255, 262], [462, 520]];
export const GUERRILLA: [number, number] = [300, 318];
export const WAGRAM: [number, number] = [326, 344];
export const MINARD: [number, number] = [386, 521];
export const LEIPZIG: [number, number] = [560, 601];
export const STHELENA: [number, number] = [767.6, 777];
export const CTA2: [number, number] = [786.0, 790.4];
export const ENDSCREEN: [number, number] = [795, 810];
export const MOSCOW_FIRE: [number, number] = [440, 452];
export const BORODINO_SMOKE: [number, number] = [423, 433];
export const SCENE_CAMS: Record<string, BCam> = {};
