// v67-only entry for quick local stills: npx remotion render src/v67/entry.tsx V67-Look out/look67 --sequence --public-dir=<slim>
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V67, V67_FPS, V67_FRAMES, V67_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V67-Silent" component={V67} durationInFrames={V67_FRAMES} fps={V67_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V67-Look" component={V67} durationInFrames={V67_LOOK.length} fps={V67_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V67_LOOK }} />
  </>
);
registerRoot(Root);
