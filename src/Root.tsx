import { Composition } from "remotion";
import { V72, V72_FPS, V72_FRAMES } from "./v72/Video";

export const RemotionRoot: React.FC = () => (
  <Composition id="V72-Silent" component={V72} durationInFrames={V72_FRAMES} fps={V72_FPS} width={1080} height={1920} defaultProps={{ silent: true }} />
);
