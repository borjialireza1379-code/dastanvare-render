// v94-only entry (renders go to GitHub; kept for the cloud Root pattern)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V94, V94_FPS, V94_FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V94" component={V94} durationInFrames={V94_FRAMES} fps={V94_FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V94-Silent" component={V94} durationInFrames={V94_FRAMES} fps={V94_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);
