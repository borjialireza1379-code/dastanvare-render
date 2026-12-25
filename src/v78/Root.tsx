import React from "react";
import { Composition } from "remotion";
import { ReliefHand } from "./ReliefHand";
import { V78, V78Look, V78Sheet, V78_FPS, V78_FRAMES } from "./Video";

const S = { durationInFrames: 1, fps: 30, width: 1080, height: 1920 } as const;

export const V78Root: React.FC = () => (
  <>
    <Composition id="V78" component={V78} durationInFrames={V78_FRAMES} fps={V78_FPS} width={1080} height={1920} />
    {/* one moment of the video: at = seconds */}
    <Composition id="V78-Look" component={V78Look} {...S} defaultProps={{ at: 0, ss: 2 }} />
    {/* many moments in one picture: at = "3.5_4_4.5" */}
    <Composition id="V78-Sheet" component={V78Sheet} durationInFrames={1} fps={30} width={2160} height={1920} defaultProps={{ at: "" }} />
    {/* sample frame: 0 = closed hand, 1 = open hand, 2 = plain open hand */}
    <Composition id="V78-Relief" component={ReliefHand} {...S} defaultProps={{ at: 0, ss: 2 }} />
  </>
);