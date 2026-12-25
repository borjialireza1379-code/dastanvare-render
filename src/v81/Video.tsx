// v81: gray-box previz of the KiJu podcast «Heimvorteil», episode 1. labels=true adds shot name, camera plan and shot strip;
// labels=false is the clean picture (reference for the AI video tools).
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { makeWorld } from "./scene";
import { CAMS, FPS, FRAMES, NAMES, SHOTS, shotAt, Setup } from "./shots";

export const V81_FPS = FPS, V81_FRAMES = FRAMES;
const W = 1920, H = 1080, GREEN = "#9ac654", ORANGE = "#e09426";
const kind = (s: Setup) => (s[0] === "T" ? "#ffffff" : s[1] === "4" || s[1] === "5" ? "#bdbdbd" : s[0] === "A" ? ORANGE : GREEN);

const loadFonts = () => Promise.all([["400", "Regular"], ["700", "Bold"]].map(async ([weight, n]) => {
  const f = new FontFace("Vazir81", `url(${staticFile(`v81/Vazirmatn-${n}.ttf`)})`, { weight });
  await f.load();
  (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
}));

const Plan: React.FC<{ setup: Setup }> = ({ setup }) => {
  const c = CAMS[setup], X = (x: number) => 130 + x * 52, Z = (z: number) => 62 + z * 27.5, top = setup === "T2";
  const px = X(c.pos[0]), pz = top ? Z(-0.35) : Z(c.pos[2]), a = Math.atan2(X(c.tgt[0]) - px, -(Z(c.tgt[2]) - pz)), r = 175, hw = ((c.fov * 16) / 9 / 2 / 57.3) * 1.05;
  const seat = (s: number, col: string) => (
    <g transform={`translate(${X(s * 0.68)} ${Z(-0.56) - 8}) rotate(${s * 45})`}>
      <rect x={-13} y={-14} width={26} height={7} rx={3} fill="#777" />
      <circle r={9} fill={col} />
      <path d="M-5 11 L0 18 L5 11 Z" fill={col} />
    </g>
  );
  return (
    <svg width={260} height={214} viewBox="0 0 260 214" style={{ display: "block" }}>
      {top ? <rect x={X(-1.5)} y={18} width={X(1.5) - X(-1.5)} height={62} rx={6} fill="#ffffff" opacity={0.2} /> : (
        <path d={`M${px} ${pz} L${px + r * Math.sin(a - hw)} ${pz - r * Math.cos(a - hw)} L${px + r * Math.sin(a + hw)} ${pz - r * Math.cos(a + hw)} Z`} fill="#fff" opacity={0.2} />
      )}
      <path d={`M${X(-1.5)} ${Z(-0.2)} H${X(1.5)} V${Z(0.32)} Q${X(0)} ${Z(0.95)} ${X(-1.5)} ${Z(0.32)} Z`} fill="#b9b9b9" />
      {seat(-1, GREEN)}{seat(1, ORANGE)}
      {top ? <g transform={`translate(${X(0)} ${Z(0.1)})`}><circle r={13} fill="none" stroke="#fff" strokeWidth={3} /><circle r={4} fill="#fff" /></g> : (
        <g transform={`translate(${px} ${pz}) rotate(${(a * 180) / Math.PI})`}><rect x={-9} y={-2} width={18} height={20} rx={3} fill="#fff" /><path d="M-6 -2 L-9 -11 H9 L6 -2 Z" fill="#fff" /></g>
      )}
    </svg>
  );
};

export const Labels: React.FC<{ frame: number }> = ({ frame }) => {
  const s = shotAt(frame), [name, note] = NAMES[s.setup], card: React.CSSProperties = { position: "absolute", background: "rgba(24,24,24,0.82)", borderRadius: 14, color: "#fff" };
  return (
    <AbsoluteFill style={{ fontFamily: "Vazir81", direction: "ltr" }}>
      <div style={{ ...card, left: 36, top: 32, padding: "12px 26px 14px 20px", display: "flex", gap: 20, alignItems: "center" }}>
        <div style={{ fontWeight: 700, fontSize: 44, lineHeight: 1, minWidth: 54, textAlign: "center", color: kind(s.setup) }}>{s.n}</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 30, lineHeight: 1.45 }}>{name}</div>
          <div style={{ fontSize: 22, lineHeight: 1.45, color: "#d6d6d6" }}>{note}</div>
        </div>
      </div>
      <div style={{ ...card, right: 36, top: 32, padding: 6 }}><Plan setup={s.setup} /></div>
      <svg width={W} height={14} style={{ position: "absolute", left: 0, bottom: 0 }}>
        <rect width={W} height={14} fill="#181818" />
        {SHOTS.map((q) => <rect key={q.n} x={(q.from / FRAMES) * W + 1} y={3} width={((q.to - q.from) / FRAMES) * W - 2} height={8} fill={kind(q.setup)} opacity={q.n === s.n ? 1 : 0.5} />)}
        <rect x={(frame / FRAMES) * W - 1.5} width={3} height={14} fill="#fff" />
      </svg>
    </AbsoluteFill>
  );
};

export const V81: React.FC<{ labels?: boolean }> = ({ labels = true }) => {
  const frame = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), world = useRef<ReturnType<typeof makeWorld> | null>(null);
  const [handle] = useState(() => delayRender("fonts")), [ready, set] = useState(false);
  useEffect(() => { loadFonts().then(() => { set(true); continueRender(handle); }).catch(cancelRender); }, [handle]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    world.current ??= makeWorld(ref.current, W, H);
    world.current.draw(frame);
  }, [frame]);
  return (
    <AbsoluteFill style={{ background: "#8c8c8c" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} />
      {labels && ready ? <Labels frame={frame} /> : null}
    </AbsoluteFill>
  );
};
