import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { K, FinishDefs, FinishTop } from "./ink70";
import { GoldCoin } from "./cast";
import type { Ex } from "./cast";
import { Ariobarzan, AriobarzanHead, Youtab, YoutabHead, Alexander, AlexanderHead, Shepherd, ShepherdHead, Hoplite, PersianSoldier, Boulder, Arrow, Akinakes, Bow, Banner, Spear } from "./cast75";

// v75 cast design sheet (3 pages × 1 s): full bodies, expression heads, extras + props. Rendered on GitHub only.
export const V75SHEET_FPS = 30, V75SHEET_FRAMES = 90;
const FA = "Vazirmatn";
if (typeof window !== "undefined") {
  const h = delayRender("v75 sheet font");
  new FontFace(FA, `url('${staticFile("fonts/Vazirmatn-Bold.ttf")}')`, { weight: "700" }).load().then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}

const X: Record<string, Ex> = {
  neutral: { brow: 0.15, open: 0.9, look: [0, 0], mouth: "line" },
  anger: { brow: 1, open: 0.75, look: [0, 0], mouth: "shout", jaw: 0.5, pupil: 0.5, flare: 1 },
  shock: { brow: -0.6, open: 1, look: [0, 0], mouth: "open", jaw: 1, shock: true },
  smug: { brow: -0.15, open: 0.5, look: [0.5, 0.1], mouth: "smirk", browUp: 0.7 },
  grin: { brow: -0.25, open: 0.5, look: [0.6, 0], mouth: "grin", jaw: 0.15 },
  resolve: { brow: 0.55, open: 0.85, look: [0, 0], mouth: "clench" },
};
const Lbl: React.FC<{ x: number; y: number; t: string; size?: number }> = ({ x, y, t, size = 40 }) => (
  <div style={{ position: "absolute", left: x - 200, top: y, width: 400, textAlign: "center", direction: "rtl", fontFamily: FA, fontWeight: 700, fontSize: size, color: K.ink }}>{t}</div>
);
const At: React.FC<{ x: number; y: number; s: number; m?: number; children: React.ReactNode }> = ({ x, y, s, m = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s * m} ${s}) translate(-500 -1890)`}>{children}</g>
);
const Head: React.FC<{ x: number; y: number; s: number; children: React.ReactNode }> = ({ x, y, s, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-500 -470)`}>{children}</g>
);

export const V75SHEET: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, page = Math.min(2, Math.floor(f / 30));
  const br = Math.sin(t * 1.9);
  let body: React.ReactNode = null;
  let labels: React.ReactNode = null;
  if (page === 0) {
    body = (
      <>
        <At x={270} y={900} s={0.42}><Ariobarzan ex={X.anger} armR={[150, 20, "hold"]} propR={<g transform="rotate(90)"><Akinakes glint={1} /></g>} armL={[-20, 20, "hold"]} propL={<g transform="rotate(-90)"><Spear /></g>} breath={br} wind={1} t={t} sheathed={false} /></At>
        <At x={810} y={900} s={0.44}><Youtab ex={X.resolve} armL={[-70, -10, "hold"]} propL={<g transform="rotate(90)"><Bow /></g>} breath={br} wind={1} t={t} /></At>
        <At x={270} y={1840} s={0.4}><Alexander ex={X.smug} armR={[24, -70, "fist"]} breath={br} t={t} /></At>
        <At x={760} y={1840} s={0.42}><Shepherd ex={X.grin} breath={br} /></At>
      </>
    );
    labels = <><Lbl x={270} y={905} t="آریوبرزن" /><Lbl x={810} y={905} t="یوتاب" /><Lbl x={270} y={1845} t="اسکندر" /><Lbl x={760} y={1845} t="چوپان" /></>;
  } else if (page === 1) {
    const cols: [string, Ex][] = [["عادی", X.neutral], ["خشم", X.anger], ["شوک", X.shock], ["پوزخند", X.smug]];
    const rows = [
      (e: Ex) => <AriobarzanHead ex={e} />, (e: Ex) => <YoutabHead ex={e} braid={0} />,
      (e: Ex) => <g transform="rotate(-7 500 800)"><AlexanderHead ex={e} /></g>, (e: Ex) => <ShepherdHead ex={e} />,
    ];
    body = rows.map((r, j) => cols.map(([, e], i) => <Head key={`${j}${i}`} x={945 - i * 270} y={270 + j * 450} s={0.4}>{r(e)}</Head>));
    labels = <>{cols.map(([n], i) => <Lbl key={i} x={945 - i * 270} y={14} t={n} size={34} />)}</>;
  } else {
    body = (
      <>
        <At x={170} y={860} s={0.36}><Hoplite s={9101} t={t} walk={1} /></At>
        <At x={420} y={860} s={0.36}><Hoplite s={9131} t={t} back /></At>
        <At x={700} y={860} s={0.36}><Hoplite s={9161} fall={0.4} pike={false} /></At>
        <At x={180} y={1700} s={0.36}><PersianSoldier s={9201} t={t} /></At>
        <At x={430} y={1700} s={0.36}><PersianSoldier s={9231} t={t} bow /></At>
        <g transform="translate(900 1520) scale(0.7)"><Banner t={t} /></g>
        <g transform="translate(700 1100)"><Boulder s={9301} r={120} spin={t * 40} /></g>
        <g transform="translate(700 1350) rotate(-20)"><Arrow s={9311} /></g>
        <g transform="translate(560 1500) scale(0.8)"><Akinakes glint={0.8} /></g>
        <g transform="translate(640 1760) scale(0.5)"><Bow /></g>
        <g transform="translate(860 1780)"><GoldCoin r={34} spark /></g>
      </>
    );
    labels = <><Lbl x={420} y={870} t="سرباز مقدونی" size={34} /><Lbl x={300} y={1710} t="سرباز پارسی" size={34} /></>;
  }
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <FinishDefs seed={7 + (f % 3)} />
        <rect width={1080} height={1920} fill="#efe0c2" />
        <g filter="url(#cel)">{body}</g>
        <FinishTop t={t} w={1080} h={1920} />
      </svg>
      {labels}
    </AbsoluteFill>
  );
};
