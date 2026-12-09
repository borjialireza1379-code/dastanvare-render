// v71-only entry for local stills: npx remotion render src/v71/entry.tsx V71-Look <out> --sequence --public-dir=<slim>
import React from "react";
import { Composition, registerRoot } from "remotion";
import { V71Sheet, SHEET_PAGES } from "./Sheet";
import { V71, V71_LOOK, FPS, FRAMES } from "./Video";

const Root: React.FC = () => (
  <>
    <Composition id="V71-Sheet" component={V71Sheet} durationInFrames={SHEET_PAGES} fps={30} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V71" component={V71} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{}} />
    <Composition id="V71-Silent" component={V71} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
    <Composition id="V71-Look" component={V71} durationInFrames={V71_LOOK.length} fps={FPS} width={1080} height={1920} defaultProps={{ times: V71_LOOK }} />
  </>
);
registerRoot(Root);
