// v95-only entry (renders go to GitHub; kept for the cloud Root pattern)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V95, V95_FPS, V95_FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V95" component={V95} durationInFrames={V95_FRAMES} fps={V95_FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V95-Silent" component={V95} durationInFrames={V95_FRAMES} fps={V95_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);