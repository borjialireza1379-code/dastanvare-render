// v85-only entry (renders go to GitHub; kept for the cloud Root pattern)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V85, V85_FPS, V85_FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V85" component={V85} durationInFrames={V85_FRAMES} fps={V85_FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V85-Silent" component={V85} durationInFrames={V85_FRAMES} fps={V85_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);
