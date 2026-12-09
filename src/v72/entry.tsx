// v72-only entry (renders go to GitHub; kept for the cloud Root pattern)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V72, FPS, FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V72" component={V72} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V72-Silent" component={V72} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);
