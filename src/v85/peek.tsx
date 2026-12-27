import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CHUNKS, CUT_TIMES, TOTAL, TT, V85Frame } from "./frame";
// ids are made unique per frame, so many frames can sit in one page
export const frame = (t: number) => { const p = `f${Math.round(t * 1000)}_`; return renderToStaticMarkup(<V85Frame t={t} />).replace(/ id="/g, ` id="${p}`).replace(/url\(#/g, `url(#${p}`).replace(/href="#/g, `href="#${p}`); };
export const info = () => ({ total: TOTAL, cuts: CUT_TIMES, T: TT, chunks: CHUNKS.map((c) => `${c.s.toFixed(2)} ${c.words.map((w) => w.w).join(" ")}`) });