import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Defs } from "./art";
import { Defs85 } from "./sets";
import { Guard, Horse, Khan, KhanBack, Kid, Pers, SHAH, Shah, Toy, hilt } from "./cast";

const G: React.FC<{ x: number; y: number; s?: number; children: React.ReactNode }> = ({ x, y, s = 1, children }) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>;
export const cast = () => renderToStaticMarkup(
  <svg width={1800} height={1250} viewBox="0 0 3600 2500">
    <Defs /><Defs85 /><rect width={3600} height={2500} fill="#7A4E30" /><rect width={3600} height={2500} fill="url(#khatai)" opacity={0.16} />
    <G x={330} y={1230}><Khan f={{ brow: 0.4 }} /></G>
    <G x={900} y={1230}><Khan f={{ wide: 0.6, brow: 1 }} dagger={0.6} hR={hilt(0.6)} kR="grip" /></G>
    <G x={1470} y={1230}><Shah f={{ frown: 0.7 }} hL={[-160, -520]} /></G>
    <G x={2130} y={1230}><KhanBack t={0} gl={0.6} /></G>
    <G x={2620} y={1230}><Kid f={{}} /></G>
    <G x={2990} y={1230}><Kid f={{ wide: 0.5, brow: 0.7 }} pose="sit" pR={<G x={0} y={30} s={0.7}><Toy /></G>} hR={[60, -200]} /></G>
    <G x={3380} y={1230}><Kid f={{ smile: 0.6 }} hat="royal" vest="#9A2230" age={1} /></G>
    <G x={330} y={2440}><Guard f={{}} v={0} spear /></G>
    <G x={860} y={2440}><Guard f={{}} v={1} spear /></G>
    <G x={1400} y={2440}><Guard f={{}} v={3} hat="felt" /></G>
    <G x={2000} y={2200}><Pers f={{ smile: 0.2 }} {...SHAH} hat="shah" beard="shah" robe="#B5622A" coat={null} seated hL={[-110, -470]} hR={[110, -470]} /></G>
    <G x={2900} y={2400}><Horse p={0.8} /></G>
  </svg>,
);