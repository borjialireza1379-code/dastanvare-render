// v60-only entry for quick local stills: npx remotion still src/v60/entry.tsx V60-Look out.png --frame=N
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V60, V60_FPS, V60_FRAMES, V60_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V60-Silent" component={V60} durationInFrames={V60_FRAMES} fps={V60_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V60-Look" component={V60} durationInFrames={V60_LOOK.length} fps={V60_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V60_LOOK }} />
  </>
);
registerRoot(Root);
