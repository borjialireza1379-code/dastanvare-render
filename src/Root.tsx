import { Composition } from "remotion";
import { V94, V94_FPS, V94_FRAMES } from "./v94/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V94-Silent" component={V94} durationInFrames={V94_FRAMES} fps={V94_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
