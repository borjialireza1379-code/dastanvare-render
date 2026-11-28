// v56-only entry for quick local stills: npx remotion still src/v56/entry.tsx V56-Look out.png --frame=N
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V56, V56_FPS, V56_FRAMES, V56_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V56-Silent" component={V56} durationInFrames={V56_FRAMES} fps={V56_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V56-Look" component={V56} durationInFrames={V56_LOOK.length} fps={V56_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V56_LOOK }} />
  </>
);
registerRoot(Root);
