// Who holds each map unit, 1803–1815 (approximate; see videos/17/SOURCES.md).
// Convention: {f} = owner colour; hatch "FR" = occupied by France / forced ally of France.
import type { Snapshot, UnitState } from "../warmap/style";
import type { Histories } from "../warmap/territory";
import { liveAt, toSnapshot } from "../warmap/territory";
import { day } from "../warmap/time";
import { P } from "../warmap/geo";

const S = (f: UnitState["f"], hatch?: UnitState["hatch"]): UnitState => (hatch ? { f, hatch } : { f });
const o = (lon: number, lat: number) => P(lon, lat);
const START = "1803-05-18";
const same = (ids: string[], list: Histories[string]): Histories => Object.fromEntries(ids.map((i) => [i, list]));

const VIENNA = o(16.37, 48.21), BERLIN = o(13.4, 52.52), MADRID = o(-3.7, 40.42), LISBON = o(-9.14, 38.72), WARSAW = o(21.0, 52.2);
const RHINE = o(7.6, 50.4), PARIS = o(2.35, 48.86), MILAN = o(9.19, 45.46), MUNICH = o(11.58, 48.14);

export const HIST: Histories = {
  ...same(["GB", "MALTA"], [[START, S("GB")]]),
  FRANCE: [[START, S("FR")]],
  BELG: [[START, S("FR")], ["1814-02-01", S("NL"), o(4.4, 51.2)]],
  LBANK: [[START, S("FR")], ["1814-01-10", S("PR"), RHINE]],
  HOLL: [[START, S("FS")], ["1810-07-09", S("FR"), PARIS], ["1813-11-20", S("NL"), o(4.9, 52.37)]],
  HANOVER: [[START, S("GB")], ["1803-06-03", S("GB", "FR"), o(8.8, 52.6)], ["1806-04-01", S("PR"), BERLIN], ["1806-10-28", S("PR", "FR")], ["1807-08-18", S("FS")], ["1811-01-01", S("FR")], ["1813-11-04", S("GB"), o(10.5, 52.2)]],
  HOLSTEIN: [[START, S("DK")], ["1807-10-31", S("FS")], ["1814-01-14", S("DK")]],
  DENMARK: [[START, S("DK")], ["1807-10-31", S("FS")], ["1814-01-14", S("DK")]],
  NORWAY: [[START, S("DK")], ["1807-10-31", S("FS")], ["1814-08-14", S("SE"), o(11.0, 59.3)]],
  SWEDEN: [[START, S("SE")]],
  FINLAND: [[START, S("SE")], ["1808-03-01", S("RU"), o(28.5, 60.6)]],
  SWPOM: [[START, S("SE")], ["1807-08-20", S("SE", "FR")], ["1810-01-06", S("SE")], ["1812-01-27", S("SE", "FR")], ["1813-03-18", S("SE")]],
  ...same(["RUSSIA"], [[START, S("RU")]]),
  BESSAR: [[START, S("OT")], ["1812-05-28", S("RU"), o(28.8, 47.0)]],
  BIALY: [[START, S("PR")], ["1807-07-09", S("RU"), o(23.2, 53.1)]],
  BRAND: [[START, S("PR")], ["1806-10-26", S("PR", "FR"), o(12.0, 52.0)], ["1808-12-05", S("PR")], ["1812-02-24", S("PR", "FR")], ["1813-03-17", S("PR")]],
  PPOM: [[START, S("PR")], ["1806-11-05", S("PR", "FR"), o(14.5, 52.8)], ["1808-12-05", S("PR")], ["1812-02-24", S("PR", "FR")], ["1813-03-17", S("PR")]],
  WPRUS: [[START, S("PR")], ["1806-11-20", S("PR", "FR"), o(17.0, 53.0)], ["1808-12-05", S("PR")], ["1812-02-24", S("PR", "FR")], ["1813-03-17", S("PR")]],
  SILES: [[START, S("PR")], ["1807-01-07", S("PR", "FR"), o(17.0, 51.1)], ["1808-12-05", S("PR")], ["1812-02-24", S("PR", "FR")], ["1813-03-17", S("PR")]],
  EPRUS: [[START, S("PR")], ["1807-06-16", S("PR", "FR"), o(20.5, 54.7)], ["1808-12-05", S("PR")], ["1812-02-24", S("PR", "FR")], ["1813-01-05", S("PR")]],
  MAGDEB: [[START, S("PR")], ["1806-10-20", S("PR", "FR"), o(11.6, 51.5)], ["1807-08-18", S("FS")], ["1813-10-26", S("PR"), o(12.4, 51.3)]],
  POSEN: [[START, S("PR")], ["1806-11-08", S("PR", "FR"), o(16.9, 52.4)], ["1807-07-09", S("FS"), WARSAW], ["1813-02-08", S("RU"), WARSAW]],
  MASOV: [[START, S("PR")], ["1806-11-28", S("PR", "FR"), WARSAW], ["1807-07-09", S("FS"), WARSAW], ["1813-02-08", S("RU"), o(22.5, 52.6)]],
  WGAL: [[START, S("AT")], ["1809-10-14", S("FS"), WARSAW], ["1813-02-08", S("RU"), o(22.5, 51.3)]],
  ...same(["EGAL", "HUNG", "BOHEM"], [[START, S("AT")], ["1812-03-14", S("AT", "FR")], ["1813-08-12", S("AT")]]),
  AUSTRIA: [[START, S("AT")], ["1805-11-13", S("AT", "FR"), VIENNA], ["1806-01-12", S("AT")], ["1809-05-13", S("AT", "FR"), VIENNA], ["1809-11-20", S("AT")], ["1812-03-14", S("AT", "FR")], ["1813-08-12", S("AT")]],
  SALZB: [[START, S("AT")], ["1809-10-14", S("FS"), MUNICH], ["1813-10-08", S("GE")]],
  TYROL: [[START, S("AT")], ["1805-12-26", S("FS"), MUNICH], ["1813-10-08", S("GE")], ["1814-06-03", S("AT"), o(11.4, 47.3)]],
  VENET: [[START, S("AT")], ["1805-12-26", S("FS"), MILAN], ["1814-04-23", S("AT"), o(13.0, 46.0)]],
  DALM: [[START, S("AT")], ["1805-12-26", S("FS"), o(15.2, 44.1)], ["1809-10-14", S("FR")], ["1813-11-01", S("AT"), o(15.9, 45.1)]],
  CARNIOLA: [[START, S("AT")], ["1809-10-14", S("FR"), o(13.8, 45.7)], ["1813-10-01", S("AT"), o(15.5, 46.2)]],
  ...same(["LOMB", "EMIL"], [[START, S("FS")], ["1814-04-23", S("AT"), o(11.0, 45.4)]]),
  MARCHE: [[START, S("N")], ["1808-04-02", S("FS"), o(12.6, 44.0)], ["1814-04-23", S("N")]],
  ROME: [[START, S("N")], ["1808-02-02", S("N", "FR"), o(12.5, 41.9)], ["1809-05-17", S("FR")], ["1814-03-15", S("N")]],
  TUSC: [[START, S("FS")], ["1807-12-10", S("FR")], ["1814-04-23", S("N")]],
  ...same(["PIED", "SAVOY"], [[START, S("FR")], ["1814-05-20", S("N")]]),
  LIGUR: [[START, S("FS")], ["1805-06-04", S("FR"), o(8.9, 44.4)], ["1814-05-20", S("N")]],
  VALAIS: [[START, S("FS")], ["1810-11-12", S("FR")], ["1814-01-01", S("N")]],
  SWISS: [[START, S("FS")], ["1813-12-29", S("N")]],
  BAVARIA: [[START, S("N")], ["1805-08-25", S("FS"), MUNICH], ["1813-10-08", S("GE"), MUNICH]],
  BW: [[START, S("N")], ["1805-10-05", S("FS"), o(9.2, 48.8)], ["1813-11-02", S("GE"), o(9.2, 48.8)]],
  HESSE: [[START, S("N")], ["1806-07-12", S("FS")], ["1813-11-02", S("GE"), o(8.7, 50.1)]],
  BERG: [[START, S("N")], ["1806-03-15", S("FS"), o(7.1, 51.2)], ["1813-11-10", S("GE")]],
  SAXONY: [[START, S("N")], ["1806-10-14", S("N", "FR"), o(11.6, 50.9)], ["1806-12-11", S("FS")], ["1813-10-19", S("GE"), o(12.4, 51.3)]],
  MECK: [[START, S("N")], ["1808-02-22", S("FS")], ["1813-03-14", S("GE"), o(11.4, 53.6)]],
  NAPLES: [[START, S("N")], ["1806-02-14", S("FS"), o(14.3, 40.9)], ["1814-01-11", S("N")], ["1815-03-15", S("FS")], ["1815-05-20", S("N"), o(14.3, 40.9)]],
  ...same(["SICILY", "SARD"], [[START, S("N")]]),
  SP_NE: [[START, S("ES")], ["1808-02-16", S("ES", "FR"), o(-1.6, 42.8)], ["1813-07-10", S("ES"), o(-1.6, 42.8)]],
  SP_CAT: [[START, S("ES")], ["1808-02-29", S("ES", "FR"), o(2.17, 41.39)], ["1812-01-26", S("FR")], ["1814-03-24", S("ES")]],
  SP_C: [[START, S("ES")], ["1808-03-23", S("ES", "FR"), MADRID], ["1808-08-01", S("ES")], ["1808-12-04", S("ES", "FR"), MADRID], ["1812-08-12", S("ES"), MADRID], ["1812-11-02", S("ES", "FR"), MADRID], ["1813-05-27", S("ES"), MADRID]],
  SP_CYL: [[START, S("ES")], ["1808-03-15", S("ES", "FR"), o(-3.7, 42.3)], ["1808-08-01", S("ES")], ["1808-11-10", S("ES", "FR"), o(-3.7, 42.3)], ["1813-06-21", S("ES"), o(-5.7, 41.0)]],
  SP_GAL: [[START, S("ES")], ["1809-01-16", S("ES", "FR"), o(-8.4, 43.4)], ["1809-06-22", S("ES")]],
  SP_AND: [[START, S("ES")], ["1810-02-01", S("ES", "FR"), o(-5.98, 37.39)], ["1812-08-25", S("ES"), o(-6.29, 36.53)]],
  SP_EXT: [[START, S("ES")], ["1811-03-11", S("ES", "FR"), o(-6.97, 38.88)], ["1812-04-07", S("ES"), o(-6.97, 38.88)]],
  SP_VAL: [[START, S("ES")], ["1812-01-09", S("ES", "FR"), o(-0.38, 39.47)], ["1813-07-05", S("ES")]],
  SP_BAL: [[START, S("ES")]],
  ...same(["PT_S"], [[START, S("PT")], ["1807-11-30", S("PT", "FR"), LISBON], ["1808-08-30", S("PT"), LISBON]]),
  PT_N: [[START, S("PT")], ["1807-11-30", S("PT", "FR"), LISBON], ["1808-08-30", S("PT")], ["1809-03-29", S("PT", "FR"), o(-8.6, 41.15)], ["1809-05-12", S("PT"), o(-8.6, 41.15)]],
  PT_C: [[START, S("PT")], ["1807-11-30", S("PT", "FR"), LISBON], ["1808-08-30", S("PT")], ["1810-09-01", S("PT", "FR"), o(-6.95, 40.6)], ["1811-04-05", S("PT"), o(-9.0, 39.3)]],
  OTTO: [[START, S("OT")]],
  DANUB: [[START, S("OT")], ["1806-11-22", S("OT", "RU"), o(28.0, 46.5)], ["1812-05-28", S("OT")]],
  OTHER: [[START, S("N")]],
};

export const snapAt = (iso: string): Snapshot => toSnapshot(liveAt(HIST, day(iso), 0, null));
export const SNAP_1812 = snapAt("1812-06-24");
