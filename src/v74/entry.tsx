// v74-only entry (type checks; renders happen on GitHub only — user rule: no local renders or stills)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V74, V74_FPS, V74_FRAMES } from "./Video";

const Root: React.FC = () => (
  <Composition id="V74-Silent" component={V74} durationInFrames={V74_FRAMES} fps={V74_FPS} width={1920} height={1080} defaultProps={{ silent: true }} />
);
registerRoot(Root);
