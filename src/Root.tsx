import { Composition } from "remotion";
import { V59, V59_FPS, V59_FRAMES } from "./v59/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V59-Silent" component={V59} durationInFrames={V59_FRAMES} fps={V59_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
