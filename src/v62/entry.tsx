// v62-only entry for quick local stills: npx remotion render src/v62/entry.tsx V62-Look out/look62 --sequence
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V62, V62_FPS, V62_FRAMES, V62_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V62-Silent" component={V62} durationInFrames={V62_FRAMES} fps={V62_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V62-Look" component={V62} durationInFrames={V62_LOOK.length} fps={V62_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V62_LOOK }} />
  </>
);
registerRoot(Root);
