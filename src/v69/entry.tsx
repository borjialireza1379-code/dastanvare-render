// v69-only entry for local stills/renders: npx remotion render src/v69/entry.tsx V69-Hook-Look out/look69 --sequence --public-dir=<slim>
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V69Hook, FPS, HOOK_FRAMES, HOOK_LOOK } from "./Hook";

const Root: React.FC = () => (
  <>
    <Composition id="V69-Hook" component={V69Hook} durationInFrames={HOOK_FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V69-Hook-Look" component={V69Hook} durationInFrames={HOOK_LOOK.length} fps={FPS} width={1080} height={1920} defaultProps={{ times: HOOK_LOOK }} />
  </>
);
registerRoot(Root);
