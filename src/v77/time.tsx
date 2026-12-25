// Shared clock of both versions: word times from the voice, events, easings, captions.
import React from "react";
import E from "./times.json";
import WORDS from "./words.json";

export { E };
export const FPS = 30;
export const FRAMES = Math.round(E.total * FPS);
export const W = WORDS as [number, number][];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** linear progress of t from a over d seconds */
export const lp = (t: number, a: number, d: number) => clamp((t - a) / d);
const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
export const io = (t: number, a: number, d: number) => eio(lp(t, a, d));
export const eo = (t: number, a: number, d: number) => 1 - (1 - lp(t, a, d)) ** 3;
export const ei = (t: number, a: number, d: number) => lp(t, a, d) ** 2.2;
/** in at a, out at b */
export const win = (t: number, a: number, b: number, di = 0.5, dо = 0.4) => io(t, a, di) * (1 - io(t, b, dо));
export const sm = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

/** hour of the day shown by the clock and the light */
export const hourAt = (t: number) => {
  let h = 17.5;
  h = mix(h, 7, io(t, E.rewind[0], E.rewind[1] - E.rewind[0]));
  const to = [7.25, 10.5, 13.4, 16];
  E.drops.forEach((d, i) => { h = mix(h, to[i], io(t, d.in, d.land - d.in + 0.2)); });
  h = mix(h, 17.5, io(t, E.brim, 2.4));
  return mix(h, 18, io(t, E.wait, 1.5));
};
/** how restless the water is */
export const restless = (t: number) => {
  let a = 0;
  const hit = (at: number, amp: number, tau: number) => { if (t >= at) a += amp * Math.exp(-(t - at) / tau) * sm(0, 0.09, t - at); };
  hit(E.land0, 0.55, 0.45);
  for (const d of E.drops) hit(d.land, 1, 0.5);
  hit(E.landLast, 2.1, 1.5);
  for (const k of E.knocks) hit(k, 0.42, 0.3);
  a += 0.28 * win(t, E.brim, E.unseen, 0.4, 0.5);
  return a;
};
/** damped tilt of the picture after the slam, ends crooked */
export const pictureTilt = (t: number) => {
  const s = t - E.slam;
  return s <= 0 ? 0 : 1 - Math.exp(-s * 4.2) * Math.cos(s * 8.5);
};
/** door: 1 = wide open, 0 = shut */
export const doorOpen = (t: number) => {
  if (t < E.slam) return mix(1, 0, lp(t, E.slam - 0.62, 0.62) ** 2.4);
  return 0.52 * io(t, E.open, 1.25);
};

export type Cap = { i: number; text: string; end: number; big?: boolean };
export const CAPS: Cap[] = [
  { i: 0, text: "Du hast nur gesagt:", end: 2.5 },
  { i: 6, text: "Und die Tür knallt zu.", end: 5.2 },
  { i: 11, text: "So viel Wut für ein einziges Nein?", end: 8.6 },
  { i: 18, text: "Das fing schon heute Morgen an.", end: 10.95 },
  { i: 24, text: "Jedes Kind hat ein Stressglas.", end: 13.6 },
  { i: 29, text: "Und alles, was es belastet, ist ein Tropfen.", end: 16.85 },
  { i: 37, text: "Schlecht geschlafen.", end: 18.35 },
  { i: 39, text: "In Mathe keine gute Note.", end: 20.45 },
  { i: 44, text: "Der beste Freund redet nicht mehr mit ihm.", end: 22.85 },
  { i: 52, text: "Und seit heute Mittag nichts gegessen.", end: 25.55 },
  { i: 58, text: "Jetzt ist das Glas randvoll.", end: 27.95 },
  { i: 63, text: "Nur sieht das keiner.", end: 30.1 },
  { i: 67, text: "Dann sagst du:", end: 32.75 },
  { i: 72, text: "Der letzte Tropfen.", end: 34.45, big: true },
  { i: 75, text: "Die Wut gilt nicht dir, sondern dem ganzen Tag.", end: 37.75 },
  { i: 84, text: "Dein Nein darf bleiben.", end: 40.15 },
  { i: 88, text: "Warte, bis es ruhiger wird.", end: 41.95 },
  { i: 93, text: "Dann klopf an und frag:", end: 45.6 },
];

/** Words that rise softly as they are spoken. */
export const Words: React.FC<{ t: number; i: number; text: string; end: number; style?: React.CSSProperties; word?: (w: string, k: number) => React.CSSProperties }> = ({ t, i, text, end, style, word }) => {
  const s0 = W[i][0];
  if (t < s0 - 0.12 || t > end + 0.05) return null;
  const out = io(t, end - 0.22, 0.22);
  return (
    <div style={{ ...style, opacity: 1 - out }}>
      {text.split(" ").map((w, k) => {
        const p = eo(t, W[i + k][0] - 0.1, 0.32);
        return (
          <React.Fragment key={k}>
            <span style={{ display: "inline-block", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 16}px)`, ...word?.(w, k) }}>{w}</span>{" "}
          </React.Fragment>
        );
      })}
    </div>
  );
};
