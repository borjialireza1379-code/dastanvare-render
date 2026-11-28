import { Composition } from "remotion";
import { V57, V57_FPS, V57_FRAMES } from "./v57/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V57-Silent" component={V57} durationInFrames={V57_FRAMES} fps={V57_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
