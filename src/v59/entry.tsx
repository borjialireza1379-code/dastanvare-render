// v59-only entry for quick local stills: npx remotion still src/v59/entry.tsx V59-Look out.png --frame=N
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V59, V59_FPS, V59_FRAMES, V59_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V59-Silent" component={V59} durationInFrames={V59_FRAMES} fps={V59_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V59-Look" component={V59} durationInFrames={V59_LOOK.length} fps={V59_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V59_LOOK }} />
  </>
);
registerRoot(Root);
