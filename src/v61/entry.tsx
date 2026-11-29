// v61-only entry for quick local stills: npx remotion still src/v61/entry.tsx V61-Look out.png --frame=N
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V61, V61_FPS, V61_FRAMES, V61_LOOK } from "./Video";
import { V61M, V61M_FPS, V61M_FRAMES, V61M_LOOK } from "./MapVideo";

const Root: React.FC = () => (
  <>
    <Composition id="V61-Silent" component={V61} durationInFrames={V61_FRAMES} fps={V61_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V61-Look" component={V61} durationInFrames={V61_LOOK.length} fps={V61_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V61_LOOK }} />
    <Composition id="V61M-Silent" component={V61M} durationInFrames={V61M_FRAMES} fps={V61M_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V61M-Look" component={V61M} durationInFrames={V61M_LOOK.length} fps={V61M_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V61M_LOOK }} />
  </>
);
registerRoot(Root);