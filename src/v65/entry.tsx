// local key-frame checks only (slim bundle): npx remotion render src/v65/entry.tsx V65-Look ... --public-dir=<fonts + v65>
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V65, V65_FPS, V65_FRAMES, V65_LOOK } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V65-Look" component={V65} durationInFrames={V65_LOOK.length} fps={V65_FPS} width={1920} height={1080} defaultProps={{ silent: true, times: V65_LOOK }} />
    <Composition id="V65-Silent" component={V65} durationInFrames={V65_FRAMES} fps={V65_FPS} width={1920} height={1080} defaultProps={{ silent: true }} />
  </>
);
registerRoot(Root);
