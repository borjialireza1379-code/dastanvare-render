import { Composition } from "remotion";
import { V93, V93_FPS, V93_FRAMES } from "./v93/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V93-Silent" component={V93} durationInFrames={V93_FRAMES} fps={V93_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
