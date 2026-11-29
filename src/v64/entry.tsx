// v64-only entry for quick local stills: npx remotion render src/v64/entry.tsx V64-Look out/look64 --sequence --public-dir=<slim>
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V64, V64_FPS, V64_FRAMES, V64_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V64-Silent" component={V64} durationInFrames={V64_FRAMES} fps={V64_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V64-Look" component={V64} durationInFrames={V64_LOOK.length} fps={V64_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V64_LOOK }} />
  </>
);
registerRoot(Root);
