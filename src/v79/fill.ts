// Which marble lies where, and when. One settled jar holds the whole story: the top ones on the left are the kept promises,
// the four at the right rim roll out, new ones take their places, a last few pile up on top.
import { Marble, inCut, marbles } from "./jar";

const M = marbles(), key = (x: number, y: number) => { const m = M.front.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b)); return m; };
/** line 2 and 3: three kept promises */
export const KEPT = [key(-88, -555), key(-206, -597), key(-127, -628)];
/** line 4: these roll out over the broken rim, in this order */
export const LOST = [key(208, -510), key(145, -557), key(138, -470), key(75, -519)];
export const BASE = M.front.filter((m) => !KEPT.includes(m) && !LOST.includes(m));
export const BACK = M.back.filter((m) => !inCut(m.x + 40, m.y));
/** line 7 and 8: new marbles in the empty places, lowest first */
export const NEW: Marble[] = [LOST[2], LOST[3], LOST[0], LOST[1]].map((m, i) => ({ ...m, kind: [3, 0, 4, 2][i], rot: m.rot + 1.3 + i }));

/** lets one more marble come to rest on those that lie there */
const rest = (x: number, all: Marble[], kind: number, rot: number): Marble => {
  const r = 41, lim = 238 - r; let y = -900;
  for (let s = 0; s < 6000; s++) {
    y += 0.5;
    for (const b of all) { const dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy) || 1, m = r + b.r; if (d < m) { x += (dx / d) * (m - d); y += (dy / d) * (m - d); } }
    x = Math.max(-lim, Math.min(lim, x));
  }
  return { x, y, r, kind, rot };
};
/** the last ones: heaped up in the opening */
export const TOP: Marble[] = [];
for (const [x, k, a] of [[40, 5, 0.7], [205, 1, 2.2], [-30, 4, 4.0], [120, 3, 1.1], [30, 2, 5.2], [-75, 0, 2.9]]) TOP.push(rest(x, [...M.front, ...TOP], k, a));
