// v66-only entry for quick local stills: npx remotion render src/v66/entry.tsx V66-Look out/look66 --sequence --public-dir=<slim>
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V66, V66_FPS, V66_FRAMES, V66_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V66-Silent" component={V66} durationInFrames={V66_FRAMES} fps={V66_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V66-Look" component={V66} durationInFrames={V66_LOOK.length} fps={V66_FPS} width={1080} height={1920} defaultProps={{ silent: true, times: V66_LOOK }} />
  </>
);
registerRoot(Root);
