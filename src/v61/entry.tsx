// v61-only entry for quick local stills: npx remotion still src/v61/entry.tsx V61-Look out.png --frame=N
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V61, V61_FPS, V61_FRAMES, V61_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V61-Silent" component={V61} durationInFrames={V61_FRAMES} fps={V61_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V61-Look" component={V61} durationInFrames={V61_LOOK.length} fps={V61_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V61_LOOK }} />
  </>
);
registerRoot(Root);
