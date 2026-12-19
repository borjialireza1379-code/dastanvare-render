import React from "react";
import { Composition } from "remotion";
import { PreviewA, PreviewB, PreviewC } from "./Preview";
import { LOOK_T, V76, V76Look, V76_FPS, V76_FRAMES } from "./Video";

export const V76Root: React.FC = () => (
  <>
    <Composition id="V76" component={V76} durationInFrames={V76_FRAMES} fps={V76_FPS} width={1080} height={1920} />
    <Composition id="V76-Silent" component={V76} durationInFrames={V76_FRAMES} fps={V76_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V76-Look" component={V76Look} durationInFrames={LOOK_T.length} fps={1} width={1080} height={1920} />
    <Composition id="V76-PrevA" component={PreviewA} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="V76-PrevB" component={PreviewB} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="V76-PrevC" component={PreviewC} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
