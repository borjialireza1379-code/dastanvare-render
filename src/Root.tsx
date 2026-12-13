import { Composition } from "remotion";
import { V75, V75_FPS, V75_FRAMES } from "./v75/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V75-Silent" component={V75} durationInFrames={V75_FRAMES} fps={V75_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
