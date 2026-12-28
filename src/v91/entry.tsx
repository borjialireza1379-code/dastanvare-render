// v91-only entry (renders go to GitHub; kept for the cloud Root pattern)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V91, V91_FPS, V91_FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V91" component={V91} durationInFrames={V91_FRAMES} fps={V91_FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V91-Silent" component={V91} durationInFrames={V91_FRAMES} fps={V91_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);
