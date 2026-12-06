// Territory over time. Each unit has a history of [isoDate, state, origin?]. The renderer gets, per unit,
// the current state, the previous one and a reveal progress (new colour spreads from `origin`).
import type { Snapshot, UnitState } from "./style";
import { day } from "./time";

export type Change = [string, UnitState, [number, number]?]; // origin in world px
export type Histories = Record<string, Change[]>;
export type Live = UnitState & { prev?: UnitState; p: number; o?: [number, number] };
export type LiveSnap = Record<string, Live>;

type Compiled = Record<string, { d: number; s: UnitState; o?: [number, number] }[]>;
const compiled = new WeakMap<Histories, Compiled>();
const compile = (h: Histories) => {
  let c = compiled.get(h);
  if (!c) {
    c = {};
    for (const [u, list] of Object.entries(h)) c[u] = list.map(([iso, s, o]) => ({ d: day(iso), s, o })).sort((a, b) => a.d - b.d);
    compiled.set(h, c);
  }
  return c;
};

// `tOfDay` maps a date to video seconds (forward segment); null = no animation (instant, e.g. during a rewind).
export const liveAt = (h: Histories, d: number, t: number, tOfDay: ((d: number) => number) | null, dur = 0.9): LiveSnap => {
  const c = compile(h), out: LiveSnap = {};
  for (const [u, list] of Object.entries(c)) {
    let i = -1;
    for (let j = 0; j < list.length; j++) if (list[j].d <= d) i = j; else break;
    if (i < 0) continue;
    const cur = list[i];
    let p = 1;
    if (tOfDay && i > 0) p = Math.max(0, Math.min(1, (t - tOfDay(cur.d)) / dur));
    out[u] = { ...cur.s, prev: i > 0 ? list[i - 1].s : undefined, p, o: cur.o };
  }
  return out;
};

export const toSnapshot = (l: LiveSnap): Snapshot => Object.fromEntries(Object.entries(l).map(([u, s]) => [u, { f: s.f, hatch: s.hatch }]));
