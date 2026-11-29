import { Composition } from "remotion";
import { V62, V62_FPS, V62_FRAMES } from "./v62/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V62-Silent" component={V62} durationInFrames={V62_FRAMES} fps={V62_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
