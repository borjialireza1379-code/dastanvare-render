import { Composition } from "remotion";
import { V61, V61_FPS, V61_FRAMES } from "./v61/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V61-Silent" component={V61} durationInFrames={V61_FRAMES} fps={V61_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
