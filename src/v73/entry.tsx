// v73-only entry (renders go to GitHub; kept for the cloud Root pattern)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V73, FPS, FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V73" component={V73} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V73-Silent" component={V73} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);
