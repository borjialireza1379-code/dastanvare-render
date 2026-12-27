import { Composition } from "remotion";
import { V88, V88_FPS, V88_FRAMES } from "./v88/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V88-Silent" component={V88} durationInFrames={V88_FRAMES} fps={V88_FPS} width={1080} height={1920} defaultProps={{ silent: true, samples: 16 }} />
);