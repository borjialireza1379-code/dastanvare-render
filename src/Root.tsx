import { Composition } from "remotion";
import { V80, V80_FPS, V80_FRAMES } from "./v80/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V80-Silent" component={V80} durationInFrames={V80_FRAMES} fps={V80_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);