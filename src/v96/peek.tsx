import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CUES, LOOK, V96Frame } from "./frame";
export const frame = (t: number) => renderToStaticMarkup(<V96Frame t={t} />);
export const look = LOOK, cues = CUES;