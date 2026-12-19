import { Composition } from "remotion";
import { V76FAST, V76FAST_FPS, V76FAST_FRAMES } from "./v76/Fast";

export const RemotionRoot: React.FC = () => (
  <Composition id="V76FAST-Silent" component={V76FAST} durationInFrames={V76FAST_FRAMES} fps={V76FAST_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
