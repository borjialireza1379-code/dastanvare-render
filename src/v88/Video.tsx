// v88: KiJu Home New Year reel 2027. Handprints build 2027 in one line; below it a big hand with a tiny one inside; logo.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadTextures } from "./load";
import { FPS, FRAMES } from "./plan";
import { makeScene } from "./scene";

export const V88_FPS = FPS, V88_FRAMES = FRAMES;

export const V88: React.FC<{ samples?: number; silent?: boolean }> = ({ samples = 16 }) => {
  const frame = useCurrentFrame(), { width: W, height: H } = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null);
  const [world, setWorld] = useState<ReturnType<typeof makeScene> | null>(null), [handle] = useState(() => delayRender("v88 scene", { timeoutInMilliseconds: 280000 }));
  useEffect(() => { loadTextures((f) => staticFile(`v88/${f}`)).then((tex) => { if (ref.current) setWorld(makeScene(ref.current, W, H, tex)); }).catch(cancelRender); }, [W, H]);
  useLayoutEffect(() => {
    if (!world) return;
    world.draw(frame, FPS, samples);
    const g = world.gl.getContext(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); // waits until the picture is really finished
    continueRender(handle);
  }, [frame, world, samples, handle]);
  return <AbsoluteFill style={{ background: "#efeae0" }}><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} /></AbsoluteFill>;
};
