// v75-only entry (renders go to GitHub; kept for the cloud Root pattern)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V75, V75_FPS, V75_FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V75" component={V75} durationInFrames={V75_FRAMES} fps={V75_FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V75-Silent" component={V75} durationInFrames={V75_FRAMES} fps={V75_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);
