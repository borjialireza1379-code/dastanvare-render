// v17 timeline: everything keyed to video seconds (music: Uprising, drop at 127.0 s).
import { P } from "../warmap/geo";
import type { Cam } from "../warmap/draw";
import type { BCam } from "../warmap/battle";
import type { Faction } from "../warmap/style";
import { day, type Key } from "../warmap/time";
import type { FlagId } from "../warmap/flags";

export const FPS = 30;
const c = (lon: number, lat: number, k: number, r = 0): Cam => { const [x, y] = P(lon, lat); return { x, y, k, r }; };
export const EUROPE_1812: Cam = { x: -150, y: -40, k: 0.74, r: -0.6 };
const EUROPE: Cam = { x: -170, y: -30, k: 0.8, r: 0 };

// ---- calendar (forward part; 13.2–19 s is the rewind, handled in Video.tsx)
export const REWIND: [number, number] = [13.2, 19.0];
export const HOOK_DAY = day("1812-06-24");
export const DATE_KEYS: Key<number>[] = [
  [19.0, day("1803-05-18")], [27.5, day("1803-05-18")],
  [33, day("1803-12-01"), "lin"], [39, day("1804-11-20"), "lin"], [41, day("1804-12-02"), "lin"], [44, day("1804-12-04"), "lin"],
  [50, day("1805-04-11"), "lin"], [55, day("1805-08-26"), "lin"], [64, day("1805-09-25"), "lin"], [78, day("1805-10-14"), "lin"],
  [84, day("1805-10-20"), "lin"], [88, day("1805-10-21T06:00"), "lin"], [104, day("1805-10-21T20:00"), "lin"],
  [107.5, day("1805-11-13"), "lin"], [112.5, day("1805-12-02T06:30"), "lin"],
  [158, day("1805-12-02T17:00"), "lin"], [163, day("1805-12-26"), "lin"], [175, day("1806-03-30"), "lin"],
];

// ---- map camera
export const CAM_KEYS: Key<Cam>[] = [
  [0, { ...EUROPE_1812 }], [13.2, { x: -140, y: -45, k: 0.84, r: -0.2 }],
  [19, { ...EUROPE, k: 0.74 }, "io"], [27.5, { ...EUROPE }], [50, { x: -230, y: -20, k: 0.9, r: 0 }],
  [55, c(3.5, 49.5, 1.25, -0.5)], [64, c(7.5, 49.0, 1.6, 0)], [76, c(10.2, 48.5, 2.6, 0.6)], [86, c(10.0, 48.4, 3.0, 0.4)],
  [90, c(-5.9, 36.5, 7, -0.4), "io"], [93, c(-6.36, 36.3, 52, 0), "in"], [103, c(-6.3, 36.28, 62, 0.3)], [105.2, c(-3.0, 40.5, 1.5, 0), "io"], [107.5, c(15.0, 48.6, 2.0, 0), "io"],
  [110.5, c(16.6, 49.2, 3.2, 0)], [112.5, c(16.78, 49.13, 14, 0), "in"],
  [157, c(16.78, 49.13, 14, 0)], [160.5, c(14.5, 47.5, 1.25, 0), "out"], [175, c(10.0, 48.0, 1.1, -0.4)],
];

// ---- battles (board shown between t0 and t1; dive transitions at both ends)
export type BattleSeg = { id: string; kind?: "board" | "duel"; board: string; board2?: string; t0: number; t1: number; hourKeys: Key<number>[]; camKeys: Key<BCam>[]; cam2Keys?: Key<BCam>[]; title: string; title2?: string; date: string };
export const BATTLES: BattleSeg[] = [
  {
    id: "austerlitz", board: "austerlitz", t0: 112.0, t1: 157.6, title: "Austerlitz", date: "2 December 1805",
    hourKeys: [[112.0, 6.5], [114.5, 6.6], [121.2, 7.6, "lin"], [126.9, 8.95, "lin"], [127.0, 9.0, "lin"], [137, 10.6, "lin"], [145, 13.6, "lin"], [153, 16.5, "lin"], [157.6, 16.8, "lin"]],
    camKeys: [
      [112.0, { x: -1, y: 0, k: 26 }], [114.6, { x: -1.2, y: 0.2, k: 74 }, "out"], [121.2, { x: -2.4, y: 2.8, k: 92, r: -1 }],
      [126.9, { x: -1.6, y: 1.2, k: 98, r: -0.5 }], [133, { x: -0.8, y: -0.1, k: 120, r: 0 }], [138.5, { x: 0.8, y: -2.4, k: 96, r: 0.5 }],
      [145, { x: -0.2, y: -1.6, k: 84, r: 0 }], [151.5, { x: -0.8, y: 3.6, k: 104, r: -0.6 }], [155.8, { x: -0.6, y: 1.2, k: 80 }], [157.6, { x: -0.6, y: 1.2, k: 34 }, "in"],
    ],
  },
];

// ---- armies on the map (by date). n = sourced estimate shown on the block.
export type Track = { id: string; f: Faction; name: string; sub?: string; keys: [string, number, number, number][]; end: string; flags?: FlagId[] };
const T = (id: string, f: Faction, name: string, keys: [string, number, number, number][], end: string, sub?: string): Track => ({ id, f, name, sub, keys, end });
export const TRACKS: Track[] = [
  T("boul", "FR", "Army of England", [["1805-03-01", 1.9, 50.6, 177000], ["1805-08-26", 1.9, 50.6, 177000]], "1805-08-27", "Boulogne"),
  T("ga05", "FR", "Grande Armée", [["1805-08-27", 1.9, 50.6, 200000], ["1805-09-24", 7.9, 49.1, 200000], ["1805-10-07", 10.9, 48.75, 200000], ["1805-10-14", 10.4, 48.55, 200000], ["1805-10-21", 10.6, 48.45, 200000], ["1805-11-13", 16.2, 48.2, 200000]], "1805-11-20", "Napoleon"),
  T("mack", "AT", "Mack", [["1805-09-09", 13.0, 48.3, 72000], ["1805-09-22", 10.0, 48.4, 72000], ["1805-10-19", 10.0, 48.4, 72000]], "1805-10-20"),
  T("na05", "FR", "Napoleon", [["1805-11-20", 16.4, 48.6, 73000], ["1805-12-01", 16.62, 49.15, 73000]], "1805-12-02"),
  { ...T("al05", "RU", "Russia & Austria", [["1805-11-22", 17.25, 49.6, 85000], ["1805-12-01", 16.95, 49.14, 85000]], "1805-12-02", "Kutuzov"), flags: ["RU", "AT"] },
];

// campaign arrows on the map: [date start, date end] grow window
export type MapArrow = { f: Faction; pts: [number, number][]; d0: string; d1: string; fade: string; w?: number };
export const MAP_ARROWS: MapArrow[] = [
  // the seven corps wheel from the Channel and Hanover/Holland to the Danube
  { f: "FR", pts: [[1.9, 50.6], [4.8, 49.6], [7.8, 49.0], [10.4, 48.9], [11.4, 48.8]], d0: "1805-08-27", d1: "1805-10-07", fade: "1805-10-22", w: 11 },
  { f: "FR", pts: [[5.2, 52.0], [8.2, 50.6], [10.6, 49.6], [11.8, 48.9]], d0: "1805-09-01", d1: "1805-10-08", fade: "1805-10-22", w: 9 },
  { f: "FR", pts: [[9.7, 52.4], [10.8, 50.6], [11.6, 49.5], [12.2, 48.8]], d0: "1805-09-05", d1: "1805-10-08", fade: "1805-10-22", w: 9 },
  { f: "FR", pts: [[7.8, 48.6], [8.9, 48.2], [9.6, 47.9]], d0: "1805-09-25", d1: "1805-10-12", fade: "1805-10-22", w: 8 },
  // the march on Vienna
  { f: "FR", pts: [[10.8, 48.5], [12.6, 48.3], [14.3, 48.2], [16.2, 48.2]], d0: "1805-10-26", d1: "1805-11-13", fade: "1805-11-26", w: 10 },
  { f: "FR", pts: [[16.3, 48.3], [16.5, 48.8], [16.62, 49.1]], d0: "1805-11-15", d1: "1805-11-25", fade: "1805-12-02", w: 8 },
  { f: "RU", pts: [[13.3, 48.4], [15.3, 48.4], [16.6, 48.9], [17.25, 49.55]], d0: "1805-10-25", d1: "1805-11-22", fade: "1805-12-02", w: 8 },
];
// the net around Ulm: ring radius in km shrinking between dates
export const ULM_NET = { lon: 10.0, lat: 48.4, d0: day("1805-10-08"), d1: day("1805-10-19"), r0: 90, r1: 18, end: day("1805-10-21") };

// ---- coalition tracker
export type CoalitionState = { title: string; members: Faction[] };
export const COALITION: [string, CoalitionState][] = [
  ["1803-05-18", { title: "At war with France", members: ["GB"] }],
  ["1805-04-11", { title: "Third Coalition", members: ["GB", "RU"] }],
  ["1805-08-09", { title: "Third Coalition", members: ["GB", "RU", "AT"] }],
  ["1805-12-26", { title: "At war with France", members: ["GB", "RU"] }],
  ["1806-10-09", { title: "Fourth Coalition", members: ["GB", "RU", "PR"] }],
  ["1807-07-09", { title: "At war with France", members: ["GB"] }],
  ["1812-06-24", { title: "At war with France", members: ["GB", "RU", "ES", "PT"] }],
];
export const HOOK_COALITION: CoalitionState = { title: "At war with France", members: ["GB", "RU", "ES", "PT"] };

// ---- region names (by date)
export type DatedLabel = { t: string; lon: number; lat: number; s: number; r?: number; from?: string; to?: string };
export const LABELS: DatedLabel[] = [
  { t: "FRENCH REPUBLIC", lon: 2.0, lat: 46.6, s: 34, r: -4, to: "1804-05-18" },
  { t: "FRENCH EMPIRE", lon: 2.0, lat: 46.6, s: 34, r: -4, from: "1804-05-18", to: "1814-04-06" },
  { t: "FRANCE", lon: 2.0, lat: 46.6, s: 34, r: -4, from: "1814-04-06" },
  { t: "RUSSIAN EMPIRE", lon: 34, lat: 57.8, s: 40, r: -6 },
  { t: "HABSBURG\nMONARCHY", lon: 19.5, lat: 47.6, s: 26, r: 2, to: "1804-08-11" },
  { t: "AUSTRIAN\nEMPIRE", lon: 19.5, lat: 47.6, s: 26, r: 2, from: "1804-08-11" },
  { t: "PRUSSIA", lon: 15.5, lat: 53.2, s: 22, r: -6 },
  { t: "UNITED\nKINGDOM", lon: -2.0, lat: 53.2, s: 22 },
  { t: "SPAIN", lon: -4.2, lat: 39.3, s: 28, r: -3 },
  { t: "PORTUGAL", lon: -8.0, lat: 39.6, s: 13, r: -80 },
  { t: "SWEDEN", lon: 15.5, lat: 62.0, s: 24, r: -60 },
  { t: "OTTOMAN EMPIRE", lon: 26.5, lat: 42.6, s: 26, r: -4 },
  { t: "HOLY ROMAN\nEMPIRE", lon: 10.0, lat: 50.2, s: 17, r: -4, to: "1806-08-06" },
  { t: "CONFEDERATION\nOF THE RHINE", lon: 10.0, lat: 50.0, s: 15, r: -4, from: "1806-07-12", to: "1813-11-01" },
  { t: "ITALIAN\nREPUBLIC", lon: 10.4, lat: 45.2, s: 13, to: "1805-03-17" },
  { t: "KINGDOM\nOF ITALY", lon: 11.6, lat: 45.4, s: 14, from: "1805-03-17", to: "1814-04-23" },
  { t: "NAPLES", lon: 16.0, lat: 40.6, s: 15, r: -40 },
  { t: "DUCHY OF\nWARSAW", lon: 19.6, lat: 51.8, s: 16, r: -4, from: "1807-07-09", to: "1813-02-08" },
];

// ---- text cards [t0, t1, title, sub?]
export type Card = { t0: number; t1: number; title: string; sub?: string; pos?: "low" | "mid" };
export const CARDS: Card[] = [
  { t0: 28.6, t1: 32.6, title: "18 May 1803", sub: "Britain declares war on France. The Peace of Amiens is over." },
  { t0: 39.6, t1: 44.6, title: "2 December 1804", sub: "Napoleon crowns himself Emperor of the French." },
  { t0: 50.0, t1: 54.4, title: "The Third Coalition", sub: "Britain and Russia ally against France. Austria joins in August 1805." },
  { t0: 56.0, t1: 60.6, title: "The Army of England turns east", sub: "About 200,000 men march from the Channel to the Rhine (est.)." },
  { t0: 78.6, t1: 84.0, title: "The net closes", sub: "Mack is cut off at Ulm." },
  { t0: 84.2, t1: 88.0, title: "20 October 1805", sub: "Mack surrenders at Ulm. About 60,000 Austrians captured in the campaign (est.)." },
  { t0: 92.0, t1: 97.0, title: "21 October 1805 · Trafalgar", sub: "Nelson's 27 ships of the line attack 33 French and Spanish ships." },
  { t0: 100.2, t1: 105.4, title: "Nelson is killed. Britain keeps the sea.", sub: "18 French and Spanish ships captured or destroyed, no British ship lost." },
  { t0: 107.6, t1: 111.6, title: "13 November 1805", sub: "Vienna falls without a fight." },
  { t0: 114.8, t1: 120.4, title: "Austerlitz · Battle of the Three Emperors", sub: "Napoleon against Tsar Alexander I and Emperor Francis I." },
  { t0: 121.6, t1: 126.6, title: "07:00 · Fog in the valley", sub: "The Allies march down from the heights to hit the French right." },
  { t0: 127.2, t1: 132.6, title: "09:00 · The sun of Austerlitz", sub: "Soult's men storm the Pratzen Heights, the Allied centre is gone." },
  { t0: 140.0, t1: 144.6, title: "13:00 · The Russian Guard charges", sub: "Napoleon's Guard cavalry throws it back." },
  { t0: 146.0, t1: 151.0, title: "14:00 · The trap closes", sub: "The Allied left is caught between Soult and Davout." },
  { t0: 160.6, t1: 165.0, title: "26 December 1805 · Treaty of Pressburg", sub: "Austria gives up Venetia, Tyrol and Dalmatia." },
];
export const HOOK_TEXT: [number, number] = [5.4, 12.6];
export const TITLE: [number, number] = [19.4, 27.0];
export const CTA1: [number, number] = [166.0, 170.0];

// ---- per-section counters (shown in the counters panel)
export type CounterSet = { t0: number; t1: number; title: string; rows: { label: string; n: number; range?: string; f: Faction; flags?: FlagId[] }[] };
export const COUNTERS: CounterSet[] = [
  { t0: 1.2, t1: 13.2, title: "Invasion of Russia · army sizes", rows: [
    { label: "Grande Armée (first wave)", n: 450000, range: "400,000–450,000", f: "FR" },
    { label: "Russian armies (first line)", n: 200000, range: "180,000–220,000", f: "RU" }] },
  { t0: 56, t1: 88, title: "Ulm campaign · army sizes", rows: [
    { label: "Grande Armée", n: 200000, range: "165,000–235,000", f: "FR" },
    { label: "Mack's Austrians", n: 72000, range: "72,000–74,000", f: "AT" }] },
  { t0: 92, t1: 99.6, title: "Trafalgar · ships of the line", rows: [
    { label: "Britain", n: 27, f: "GB" },
    { label: "France & Spain", n: 33, f: "FR", flags: ["FR", "ES"] }] },
  { t0: 100.2, t1: 105.4, title: "Trafalgar · ships captured or destroyed", rows: [
    { label: "Britain", n: 0, f: "GB" },
    { label: "France & Spain", n: 18, f: "FR", flags: ["FR", "ES"] }] },
  { t0: 115, t1: 157, title: "Austerlitz · army sizes", rows: [
    { label: "France", n: 73000, range: "65,000–75,000", f: "FR" },
    { label: "Russia & Austria", n: 85000, range: "73,000–89,000", f: "RU", flags: ["RU", "AT"] }] },
];
export const LOSSES: CounterSet[] = [
  { t0: 151.5, t1: 157.4, title: "Austerlitz · losses (est.)", rows: [
    { label: "France", n: 9000, range: "8,500–9,300", f: "FR" },
    { label: "Russia & Austria", n: 32000, range: "27,000–36,000", f: "RU", flags: ["RU", "AT"] }] },
];
export const SOURCE_LINES: [number, number, string][] = [
  [0, 13.2, "Borders approximate · Army sizes est.: Riehn 1990; Lieven 2009; Clausewitz"],
  [27.5, 112, "Borders approximate · Army sizes est.: Chandler 1966; Clodfelter 2017; Fisher & Fremont-Barnes 2004"],
  [112, 158, "Positions simplified · Numbers est.: Chandler 1966; Bowden 1997; Roberts 2014"],
  [158, 175, "Borders approximate (base map: Natural Earth)"],
];

export const TOTAL = 810;

// ---- part 2 merged (1806 → 1815)
import * as P2 from "./script2";
DATE_KEYS.push(...P2.DATE_KEYS2);
CAM_KEYS.splice(CAM_KEYS.length - 1, 1, ...P2.CAM_KEYS2);
BATTLES.push(...P2.BATTLES2);
TRACKS.push(...P2.TRACKS2);
MAP_ARROWS.push(...P2.MAP_ARROWS2);
COALITION.push(...P2.COALITION2);
LABELS.push(...P2.LABELS2);
CARDS.push(...P2.CARDS2);
COUNTERS.push(...P2.COUNTERS2);
LOSSES.push(...P2.LOSSES2);
SOURCE_LINES.splice(SOURCE_LINES.length - 1, 1, [158, 175, "Borders approximate (base map: Natural Earth)"], ...P2.SOURCE_LINES2);