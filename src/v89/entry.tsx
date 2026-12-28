// v89 gray-box entry. Props: look "gray" | "color"; times = list of film frames (test stills), empty = whole film. See videos/89/render.mjs.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { FPS, FRAMES } from "./motion";
import { Look, makeWorld } from "./scene";

type Props = { look: Look; times: number[] };
const V89: React.FC<Props> = ({ look, times }) => {
  const f = useCurrentFrame(), frame = times.length ? times[Math.min(f, times.length - 1)] : f, ref = useRef<HTMLCanvasElement>(null), world = useRef<ReturnType<typeof makeWorld> | null>(null);
  useLayoutEffect(() => {
    if (!ref.current) return;
    world.current ??= makeWorld(ref.current, 1080, 1920, look);
    world.current.draw(frame);
  }, [frame, look]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} style={{ width: 1080, height: 1920 }} /></AbsoluteFill>;
};
registerRoot(() => (
  <Composition id="V89" component={V89} fps={FPS} width={1080} height={1920} durationInFrames={FRAMES} defaultProps={{ look: "gray", times: [] } as Props}
    calculateMetadata={({ props }) => ({ durationInFrames: props.times.length || FRAMES })} />
));
