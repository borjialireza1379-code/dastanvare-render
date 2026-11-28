import { Composition } from "remotion";
import { V58, V58_FPS, V58_FRAMES } from "./v58/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V58-Silent" component={V58} durationInFrames={V58_FRAMES} fps={V58_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
