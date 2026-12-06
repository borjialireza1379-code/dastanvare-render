import { Composition } from "remotion";
import { V17, V17_FPS, V17_FRAMES } from "./v17/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V17-Silent" component={V17} durationInFrames={V17_FRAMES} fps={V17_FPS} width={1920} height={1080} defaultProps={{ silent: true }} />
);
