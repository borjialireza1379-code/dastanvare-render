import { Composition } from "remotion";
import { V60, V60_FPS, V60_FRAMES } from "./v60/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V60-Silent" component={V60} durationInFrames={V60_FRAMES} fps={V60_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
